
import re

from django.utils import timezone

from rest_framework import serializers

from .models import Order, OrderItem, Shipment, TrackingEvent


# =========================================================
# ORDER ITEM SERIALIZER
# =========================================================

class OrderItemSerializer(serializers.ModelSerializer):

    class Meta:
        model = OrderItem

        fields = [
            "id",
            "product",
            "product_name",
            "product_sku",
            "unit_price",
            "quantity",
            "line_total",
        ]

        read_only_fields = fields


# =========================================================
# TRACKING EVENT SERIALIZER
# =========================================================

class TrackingEventSerializer(serializers.ModelSerializer):

    status_label = serializers.CharField(
        source="get_status_display",
        read_only=True,
    )

    class Meta:
        model = TrackingEvent

        fields = [
            "id",
            "status",
            "status_label",
            "description",
            "location",
            "created_at",
        ]

        read_only_fields = fields


# =========================================================
# SHIPMENT SERIALIZER
# =========================================================

class ShipmentSerializer(serializers.ModelSerializer):

    events = TrackingEventSerializer(
        many=True,
        read_only=True,
    )

    event_note = serializers.CharField(
        max_length=500,
        required=False,
        allow_blank=True,
        write_only=True,
    )

    class Meta:
        model = Shipment

        fields = [
            "id",
            "carrier",
            "tracking_number",
            "tracking_url",
            "status",
            "estimated_delivery",
            "shipped_at",
            "delivered_at",
            "events",
            "event_note",
            "created_at",
            "updated_at",
        ]

        read_only_fields = [
            "id",
            "shipped_at",
            "delivered_at",
            "events",
            "created_at",
            "updated_at",
        ]

    def validate(self, attrs):

        status_value = attrs.get(
            "status",
            getattr(
                self.instance,
                "status",
                Shipment.Status.PENDING,
            ),
        )

        tracking_number = attrs.get(
            "tracking_number",
            getattr(
                self.instance,
                "tracking_number",
                "",
            ),
        )

        if status_value in {
            Shipment.Status.SHIPPED,
            Shipment.Status.OUT_FOR_DELIVERY,
            Shipment.Status.DELIVERED,
        } and not tracking_number:

            raise serializers.ValidationError({
                "tracking_number": (
                    "Enter a tracking number before dispatching "
                    "the shipment."
                )
            })

        return attrs

    def create(self, validated_data):

        event_note = validated_data.pop(
            "event_note",
            "",
        )

        shipment = Shipment.objects.create(
            **validated_data
        )

        TrackingEvent.objects.create(
            shipment=shipment,
            status=shipment.status,
            description=(
                event_note
                or "Shipment record created."
            ),
        )

        return shipment

    def update(self, instance, validated_data):

        event_note = validated_data.pop(
            "event_note",
            "",
        )

        old_status = instance.status

        new_status = validated_data.get(
            "status",
            old_status,
        )

        # Update shipment fields.
        for field, value in validated_data.items():
            setattr(instance, field, value)

        # Record dispatch date.
        if (
            new_status == Shipment.Status.SHIPPED
            and not instance.shipped_at
        ):
            instance.shipped_at = timezone.now()

        # Record delivery date.
        if (
            new_status == Shipment.Status.DELIVERED
            and not instance.delivered_at
        ):
            instance.delivered_at = timezone.now()

        instance.save()

        # Create tracking event whenever status changes
        # or an admin adds a tracking note.
        if new_status != old_status or event_note:

            descriptions = {
                Shipment.Status.PENDING:
                    "Shipment is pending.",

                Shipment.Status.PACKED:
                    "Order has been packed.",

                Shipment.Status.SHIPPED:
                    "Order has been dispatched.",

                Shipment.Status.OUT_FOR_DELIVERY:
                    "Order is out for delivery.",

                Shipment.Status.DELIVERED:
                    "Order has been delivered.",

                Shipment.Status.EXCEPTION:
                    "A delivery exception has been reported.",

                Shipment.Status.RETURNED:
                    "Shipment has been returned.",
            }

            TrackingEvent.objects.create(
                shipment=instance,
                status=new_status,
                description=(
                    event_note
                    or descriptions.get(
                        new_status,
                        "Shipment status updated.",
                    )
                ),
            )

        # Synchronize the existing order status.
        order = instance.order

        if new_status == Shipment.Status.SHIPPED:
            order.status = Order.Status.SHIPPED

        elif new_status == Shipment.Status.OUT_FOR_DELIVERY:
            order.status = Order.Status.SHIPPED

        elif new_status == Shipment.Status.DELIVERED:
            order.status = Order.Status.DELIVERED

        elif new_status == Shipment.Status.RETURNED:
            order.status = Order.Status.CANCELLED

        order.save(
            update_fields=[
                "status",
                "updated_at",
            ]
        )

        return instance


# =========================================================
# ADMIN ORDER SERIALIZER
# =========================================================

class AdminOrderSerializer(serializers.ModelSerializer):

    customer_name = serializers.SerializerMethodField()

    customer_email = serializers.EmailField(
        source="customer.email",
        read_only=True,
    )

    items = OrderItemSerializer(
        many=True,
        read_only=True,
    )

    shipment = ShipmentSerializer(
        read_only=True,
        required=False,
    )

    class Meta:
        model = Order

        fields = [
            "id",
            "order_number",
            "customer",
            "customer_name",
            "customer_email",
            "status",
            "payment_status",
            "payment_method",
            "payment_reference",
            "subtotal",
            "shipping_fee",
            "discount",
            "total",
            "shipping_address",
            "customer_note",
            "admin_note",
            "items",
            "shipment",
            "created_at",
            "updated_at",
        ]

        read_only_fields = [
            "id",
            "order_number",
            "customer",
            "customer_name",
            "customer_email",
            "payment_status",
            "payment_method",
            "payment_reference",
            "subtotal",
            "shipping_fee",
            "discount",
            "total",
            "shipping_address",
            "customer_note",
            "items",
            "shipment",
            "created_at",
            "updated_at",
        ]

    def get_customer_name(self, obj):

        return (
            obj.customer.get_full_name()
            or obj.customer.username
        )

    def validate(self, attrs):

        allowed_fields = {
            "status",
            "admin_note",
        }

        if not set(self.initial_data.keys()).issubset(
            allowed_fields
        ):
            raise serializers.ValidationError(
                "Only order status and admin note can be updated."
            )

        order = self.instance

        if order and order.status in {
            Order.Status.DELIVERED,
            Order.Status.CANCELLED,
        }:
            raise serializers.ValidationError(
                "Delivered or cancelled orders cannot be changed."
            )

        return attrs


# =========================================================
# CHECKOUT SERIALIZER
# =========================================================

class CheckoutSerializer(serializers.Serializer):

    full_name = serializers.CharField(
        max_length=150,
    )

    phone = serializers.CharField(
        max_length=15,
    )

    email = serializers.EmailField()

    address_line1 = serializers.CharField(
        max_length=255,
    )

    address_line2 = serializers.CharField(
        max_length=255,
        required=False,
        allow_blank=True,
    )

    city = serializers.CharField(
        max_length=100,
    )

    state = serializers.CharField(
        max_length=100,
    )

    postal_code = serializers.CharField(
        max_length=6,
    )

    country = serializers.CharField(
        max_length=100,
        default="India",
    )

    customer_note = serializers.CharField(
        required=False,
        allow_blank=True,
    )

    payment_method = serializers.ChoiceField(
        choices=[Order.PaymentMethod.COD],
        default=Order.PaymentMethod.COD,
    )

    def validate_phone(self, value):

        value = re.sub(
            r"[\s-]",
            "",
            value,
        )

        if not re.fullmatch(
            r"(?:\+91)?[6-9]\d{9}",
            value,
        ):
            raise serializers.ValidationError(
                "Enter a valid Indian mobile number."
            )

        return value

    def validate_postal_code(self, value):

        if not re.fullmatch(
            r"[1-9]\d{5}",
            value,
        ):
            raise serializers.ValidationError(
                "Enter a valid 6-digit Indian PIN code."
            )

        return value

    def validate_country(self, value):

        if value.strip().lower() != "india":
            raise serializers.ValidationError(
                "Currently, delivery is available only in India."
            )

        return "India"


# =========================================================
# CUSTOMER ORDER SERIALIZER
# =========================================================

class CustomerOrderSerializer(serializers.ModelSerializer):

    items = OrderItemSerializer(
        many=True,
        read_only=True,
    )

    shipment = ShipmentSerializer(
        read_only=True,
        required=False,
    )

    class Meta:
        model = Order

        fields = [
            "id",
            "order_number",
            "status",
            "payment_status",
            "payment_method",
            "subtotal",
            "shipping_fee",
            "discount",
            "total",
            "shipping_address",
            "customer_note",
            "items",
            "shipment",
            "created_at",
            "updated_at",
        ]

        read_only_fields = fields
