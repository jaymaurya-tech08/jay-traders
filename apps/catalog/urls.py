from rest_framework.routers import DefaultRouter

from .views import (
    CategoryViewSet,
    BrandViewSet,
    ProductViewSet,
    AdminProductViewSet,
)

router = DefaultRouter()

router.register(
    "categories",
    CategoryViewSet,
    basename="category",
)

router.register(
    "brands",
    BrandViewSet,
    basename="brand",
)

router.register(
    "products",
    ProductViewSet,
    basename="product",
)

router.register(
    "admin/products",
    AdminProductViewSet,
    basename="admin-product",
)

urlpatterns = router.urls