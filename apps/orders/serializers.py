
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
