
from decimal import Decimal

from rest_framework import serializers

from .models import Cart, CartItem


class CartItemSerializer(serializers.ModelSerializer):
    product_id = serializers.IntegerField(read_only=True)
    variant_id = serializers.IntegerField(read_only=True)

    product_name = serializers.CharField(
        source="product.name",
        read_only=True,
    )
    product_slug = serializers.CharField(
        source="product.slug",
        read_only=True,
    )
    product_sku = serializers.CharField(
        source="product.sku",
        read_only=True,
    )
    product_price = serializers.DecimalField(
        source="product.price",
        max_digits=12,
        decimal_places=2,
        read_only=True,
    )
    product_image = serializers.SerializerMethodField()
    variant_name = serializers.CharField(
        source="variant.name",
        read_only=True,
        allow_null=True,
    )
    unit_price = serializers.SerializerMethodField()
    line_total = serializers.SerializerMethodField()

    class Meta:
        model = CartItem
        fields = [
            "id",
            "product_id",
            "variant_id",
            "product_name",
            "product_slug",
            "product_sku",
            "product_price",
            "product_image",
            "variant_name",
            "quantity",
            "unit_price",
            "line_total",
        ]

    def get_product_image(self, obj):
        image = obj.product.images.first()
        return image.image_url if image else ""

    def get_unit_price(self, obj):
        if obj.variant and obj.variant.price is not None:
            return obj.variant.price
        return obj.product.price

    def get_line_total(self, obj):
        return self.get_unit_price(obj) * obj.quantity


class CartSerializer(serializers.ModelSerializer):
    items = CartItemSerializer(many=True, read_only=True)
    subtotal = serializers.SerializerMethodField()
    total_items = serializers.SerializerMethodField()

    class Meta:
        model = Cart
        fields = [
            "id",
            "items",
            "subtotal",
            "total_items",
            "created_at",
            "updated_at",
        ]

    def get_subtotal(self, obj):
        total = Decimal("0.00")

        for item in obj.items.all():
            price = (
                item.variant.price
                if item.variant and item.variant.price is not None
                else item.product.price
            )
            total += price * item.quantity

        return total

    def get_total_items(self, obj):
        return sum(item.quantity for item in obj.items.all())
