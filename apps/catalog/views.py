
from decimal import Decimal, InvalidOperation

from django.db.models.deletion import ProtectedError

from rest_framework import viewsets, filters, status
from rest_framework.permissions import AllowAny, IsAdminUser
from rest_framework.exceptions import ValidationError
from rest_framework.parsers import (
    MultiPartParser,
    FormParser,
    JSONParser,
)
from rest_framework.decorators import action
from rest_framework.response import Response

from cloudinary import uploader

from .models import Category, Brand, Product
from .serializers import (
    CategorySerializer,
    BrandSerializer,
    AdminCategorySerializer,
    AdminBrandSerializer,
    ProductSerializer,
    AdminProductSerializer,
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
            queryset = queryset.filter(category__slug=category)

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


class AdminCategoryViewSet(viewsets.ModelViewSet):
    serializer_class = AdminCategorySerializer
    permission_classes = [IsAdminUser]
    pagination_class = ProductPagination

    parser_classes = [
        JSONParser,
        MultiPartParser,
        FormParser,
    ]

    filter_backends = [
        filters.SearchFilter,
        filters.OrderingFilter,
    ]

    search_fields = ["name", "slug", "description"]
    ordering_fields = ["name", "sort_order", "created_at"]
    ordering = ["sort_order", "name"]

    def get_queryset(self):
        return Category.objects.select_related("parent").all()

    def destroy(self, request, *args, **kwargs):
        category = self.get_object()

        if category.products.exists():
            return Response(
                {
                    "detail": (
                        "This category contains products. "
                        "Move or remove those products before deleting it."
                    )
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        if category.subcategories.exists():
            return Response(
                {
                    "detail": (
                        "This category contains subcategories. "
                        "Move or delete them before deleting this category."
                    )
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        return super().destroy(request, *args, **kwargs)

    @action(
        detail=False,
        methods=["post"],
        url_path="upload-image",
    )
    def upload_image(self, request):
        image_file = request.FILES.get("image")

        if not image_file:
            return Response(
                {"detail": "Please select an image."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        if image_file.size > 5 * 1024 * 1024:
            return Response(
                {"detail": "Image must be 5 MB or smaller."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        if not image_file.content_type.startswith("image/"):
            return Response(
                {"detail": "Only image files are accepted."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        try:
            result = uploader.upload(
                image_file,
                folder="jay-traders/categories",
                resource_type="image",
            )

            return Response(
                {"image_url": result["secure_url"]},
                status=status.HTTP_201_CREATED,
            )

        except Exception:
            return Response(
                {"detail": "Category image upload failed."},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR,
            )


class AdminBrandViewSet(viewsets.ModelViewSet):
    serializer_class = AdminBrandSerializer
    permission_classes = [IsAdminUser]
    pagination_class = ProductPagination

    parser_classes = [
        JSONParser,
        MultiPartParser,
        FormParser,
    ]

    filter_backends = [
        filters.SearchFilter,
        filters.OrderingFilter,
    ]

    search_fields = ["name", "slug", "description"]
    ordering_fields = ["name", "created_at"]
    ordering = ["name"]

    def get_queryset(self):
        return Brand.objects.all()

    def destroy(self, request, *args, **kwargs):
        brand = self.get_object()

        if brand.products.exists():
            return Response(
                {
                    "detail": (
                        "This brand is assigned to products. "
                        "Reassign those products before deleting the brand."
                    )
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        return super().destroy(request, *args, **kwargs)

    @action(
        detail=False,
        methods=["post"],
        url_path="upload-logo",
    )
    def upload_logo(self, request):
        image_file = request.FILES.get("image")

        if not image_file:
            return Response(
                {"detail": "Please select a logo image."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        if image_file.size > 5 * 1024 * 1024:
            return Response(
                {"detail": "Logo must be 5 MB or smaller."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        if not image_file.content_type.startswith("image/"):
            return Response(
                {"detail": "Only image files are accepted."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        try:
            result = uploader.upload(
                image_file,
                folder="jay-traders/brands",
                resource_type="image",
            )

            return Response(
                {"image_url": result["secure_url"]},
                status=status.HTTP_201_CREATED,
            )

        except Exception:
            return Response(
                {"detail": "Brand logo upload failed."},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR,
            )


class AdminProductViewSet(viewsets.ModelViewSet):
    serializer_class = AdminProductSerializer
    permission_classes = [IsAdminUser]
    pagination_class = ProductPagination

    parser_classes = [
        JSONParser,
        MultiPartParser,
        FormParser,
    ]

    filter_backends = [
        filters.SearchFilter,
        filters.OrderingFilter,
    ]

    search_fields = [
        "name",
        "sku",
        "description",
        "category__name",
        "brand__name",
    ]

    ordering_fields = [
        "name",
        "price",
        "stock_quantity",
        "created_at",
    ]

    ordering = ["-created_at"]

    def get_queryset(self):
        return (
            Product.objects
            .all()
            .select_related("category", "brand")
            .prefetch_related("images", "variants")
        )

    @action(
        detail=False,
        methods=["post"],
        url_path="upload-image",
    )
    def upload_image(self, request):
        image_file = request.FILES.get("image")

        if not image_file:
            return Response(
                {"detail": "Please select an image."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        if image_file.size > 5 * 1024 * 1024:
            return Response(
                {"detail": "Image must be 5 MB or smaller."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        if not image_file.content_type.startswith("image/"):
            return Response(
                {"detail": "Only image files are accepted."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        try:
            result = uploader.upload(
                image_file,
                folder="jay-traders/products",
                resource_type="image",
            )

            return Response(
                {"image_url": result["secure_url"]},
                status=status.HTTP_201_CREATED,
            )

        except Exception:
            return Response(
                {"detail": "Image upload failed. Please try again."},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR,
            )
