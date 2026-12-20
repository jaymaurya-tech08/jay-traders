from rest_framework import serializers

from apps.catalog.models import Product


class WishlistProductSerializer(serializers.ModelSerializer):
    category_name = serializers.CharField(
        source="category.name",
        read_only=True,
    )
    brand_name = serializers.CharField(
        source="brand.name",
        read_only=True,
        allow_null=True,
    )
    images = serializers.SerializerMethodField()

    class Meta:
        model = Product
        fields = [
            "id",
            "name",
            "slug",
            "sku",
            "price",
            "compare_at_price",
            "stock_quantity",
            "is_active",
            "category_name",
            "brand_name",
            "images",
        ]

    def get_images(self, obj):
        return [
            {
                "id": image.id,
                "image_url": image.image_url,
                "alt_text": image.alt_text,
            }
            for image in obj.images.all()
        ]


class WishlistItemSerializer(serializers.Serializer):
    id = serializers.IntegerField(read_only=True)
    product = WishlistProductSerializer(read_only=True)
    added_at = serializers.DateTimeField(read_only=True)


class AddWishlistItemSerializer(serializers.Serializer):
    product_id = serializers.IntegerField(min_value=1)

    def validate_product_id(self, value):
        try:
            product = Product.objects.select_related(
                "category",
                "brand",
            ).get(
                pk=value,
                is_active=True,
                category__is_active=True,
            )
        except Product.DoesNotExist:
            raise serializers.ValidationError(
                "This product is unavailable."
            )

        self.context["product"] = product
        return value