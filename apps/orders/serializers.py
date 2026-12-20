
from rest_framework import serializers

from .models import Order, OrderItem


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


class AdminOrderSerializer(serializers.ModelSerializer):
    customer_name = serializers.SerializerMethodField()
    customer_email = serializers.EmailField(
        source="customer.email",
        read_only=True,
    )
    items = OrderItemSerializer(many=True, read_only=True)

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
            "created_at",
            "updated_at",
        ]

    def get_customer_name(self, obj):
        return obj.customer.get_full_name() or obj.customer.username

    def validate(self, attrs):
        allowed_fields = {"status", "admin_note"}

        if not set(self.initial_data.keys()).issubset(allowed_fields):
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

import re

from rest_framework import serializers

from .models import Order, OrderItem


class CheckoutSerializer(serializers.Serializer):
    full_name = serializers.CharField(max_length=150)
    phone = serializers.CharField(max_length=15)
    email = serializers.EmailField()
    address_line1 = serializers.CharField(max_length=255)
    address_line2 = serializers.CharField(
        max_length=255, required=False, allow_blank=True
    )
    city = serializers.CharField(max_length=100)
    state = serializers.CharField(max_length=100)
    postal_code = serializers.CharField(max_length=6)
    country = serializers.CharField(max_length=100, default="India")
    customer_note = serializers.CharField(
        required=False, allow_blank=True
    )
    payment_method = serializers.ChoiceField(
        choices=[Order.PaymentMethod.COD],
        default=Order.PaymentMethod.COD,
    )

    def validate_phone(self, value):
        value = re.sub(r"[\s-]", "", value)
        if not re.fullmatch(r"(?:\+91)?[6-9]\d{9}", value):
            raise serializers.ValidationError(
                "Enter a valid Indian mobile number."
            )
        return value

    def validate_postal_code(self, value):
        if not re.fullmatch(r"[1-9]\d{5}", value):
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


class CustomerOrderSerializer(serializers.ModelSerializer):
    items = OrderItemSerializer(many=True, read_only=True)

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
            "created_at",
            "updated_at",
        ]
        read_only_fields = fields
