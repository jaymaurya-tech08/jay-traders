
from decimal import Decimal, InvalidOperation

from rest_framework import viewsets, filters
from rest_framework.permissions import AllowAny
from rest_framework.exceptions import ValidationError

from .models import Category, Brand, Product
from .serializers import (
    CategorySerializer,
    BrandSerializer,
    ProductSerializer,
)
from .pagination import ProductPagination


class CategoryViewSet(viewsets.ReadOnlyModelViewSet):
    serializer_class = CategorySerializer
    permission_classes = [AllowAny]
    lookup_field = "slug"

    def get_queryset(self):
        return Category.objects.filter(is_active=True)


class BrandViewSet(viewsets.ReadOnlyModelViewSet):
    serializer_class = BrandSerializer
    permission_classes = [AllowAny]
    lookup_field = "slug"

    def get_queryset(self):
        return Brand.objects.filter(is_active=True)


class ProductViewSet(viewsets.ReadOnlyModelViewSet):
    serializer_class = ProductSerializer
    permission_classes = [AllowAny]
    lookup_field = "slug"

    pagination_class = ProductPagination

    filter_backends = [
        filters.SearchFilter,
        filters.OrderingFilter,
    ]

    search_fields = [
        "name",
        "description",
        "short_description",
        "sku",
        "brand__name",
        "category__name",
    ]

    ordering_fields = [
        "price",
        "name",
        "created_at",
    ]

    ordering = ["-created_at"]

    def get_queryset(self):
        queryset = (
            Product.objects
            .filter(
                is_active=True,
                category__is_active=True,
            )
            .select_related("category", "brand")
            .prefetch_related("images", "variants")
        )

        params = self.request.query_params

        category = params.get("category")
        brand = params.get("brand")
        featured = params.get("featured")
        min_price = params.get("min_price")
        max_price = params.get("max_price")

        if category:
            queryset = queryset.filter(
                category__slug=category,
            )

        if brand:
            queryset = queryset.filter(
                brand__slug=brand,
                brand__is_active=True,
            )

        if featured in ["true", "1"]:
            queryset = queryset.filter(is_featured=True)
        elif featured in ["false", "0"]:
            queryset = queryset.filter(is_featured=False)

        def parse_price(value, parameter_name):
            if value in (None, ""):
                return None

            try:
                price = Decimal(value)
                if not price.is_finite() or price < 0:
                    raise InvalidOperation
                return price
            except (InvalidOperation, ValueError):
                raise ValidationError({
                    parameter_name: "Enter a valid non-negative price."
                })

        minimum = parse_price(min_price, "min_price")
        maximum = parse_price(max_price, "max_price")

        if (
            minimum is not None
            and maximum is not None
            and minimum > maximum
        ):
            raise ValidationError({
                "price": "Minimum price cannot exceed maximum price."
            })

        if minimum is not None:
            queryset = queryset.filter(price__gte=minimum)

        if maximum is not None:
            queryset = queryset.filter(price__lte=maximum)

        return queryset
