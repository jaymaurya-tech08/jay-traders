
from django.db import transaction
from rest_framework import serializers

from .models import (
    Category,
    Brand,
    Product,
    ProductImage,
    ProductVariant,
)


class CategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = Category
        fields = "__all__"


class BrandSerializer(serializers.ModelSerializer):
    class Meta:
        model = Brand
        fields = "__all__"


class AdminCategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = Category
        fields = "__all__"

    def validate_parent(self, parent):
        if parent is None:
            return parent

        instance = self.instance

        if instance and parent.pk == instance.pk:
            raise serializers.ValidationError(
                "A category cannot be its own parent."
            )

        # Prevent assigning a descendant as this category's parent.
        current = parent

        while current is not None:
            if instance and current.pk == instance.pk:
                raise serializers.ValidationError(
                    "This would create a circular category hierarchy."
                )
            current = current.parent

        return parent


class AdminBrandSerializer(serializers.ModelSerializer):
    class Meta:
        model = Brand
        fields = "__all__"


class ProductImageSerializer(serializers.ModelSerializer):
    class Meta:
        model = ProductImage
        fields = "__all__"
        read_only_fields = ["id", "product"]


class ProductVariantSerializer(serializers.ModelSerializer):
    class Meta:
        model = ProductVariant
        fields = "__all__"
        read_only_fields = ["id", "product"]


class ProductSerializer(serializers.ModelSerializer):
    category_name = serializers.CharField(
        source="category.name",
        read_only=True,
    )
    category_slug = serializers.CharField(
        source="category.slug",
        read_only=True,
    )
    brand_name = serializers.CharField(
        source="brand.name",
        read_only=True,
        allow_null=True,
    )
    images = ProductImageSerializer(many=True, read_only=True)
    variants = ProductVariantSerializer(many=True, read_only=True)

    class Meta:
        model = Product
        fields = "__all__"


class AdminProductSerializer(serializers.ModelSerializer):
    images = ProductImageSerializer(many=True, required=False)
    variants = ProductVariantSerializer(many=True, required=False)

    class Meta:
        model = Product
        fields = [
            "id",
            "category",
            "brand",
            "name",
            "slug",
            "sku",
            "short_description",
            "description",
            "price",
            "compare_at_price",
            "stock_quantity",
            "is_featured",
            "is_active",
            "images",
            "variants",
            "created_at",
            "updated_at",
        ]
        read_only_fields = ["id", "created_at", "updated_at"]

    @transaction.atomic
    def create(self, validated_data):
        images_data = validated_data.pop("images", [])
        variants_data = validated_data.pop("variants", [])

        product = Product.objects.create(**validated_data)

        for image_data in images_data:
            ProductImage.objects.create(
                product=product,
                **image_data,
            )

        for variant_data in variants_data:
            ProductVariant.objects.create(
                product=product,
                **variant_data,
            )

        return product

    @transaction.atomic
    def update(self, instance, validated_data):
        images_data = validated_data.pop("images", None)
        variants_data = validated_data.pop("variants", None)

        for attribute, value in validated_data.items():
            setattr(instance, attribute, value)

        instance.save()

        if images_data is not None:
            instance.images.all().delete()

            for image_data in images_data:
                ProductImage.objects.create(
                    product=instance,
                    **image_data,
                )

        if variants_data is not None:
            instance.variants.all().delete()

            for variant_data in variants_data:
                ProductVariant.objects.create(
                    product=instance,
                    **variant_data,
                )

        return instance
