
from rest_framework.routers import DefaultRouter

from .views import (
    CategoryViewSet,
    BrandViewSet,
    ProductViewSet,
    AdminProductViewSet,
    AdminCategoryViewSet,
    AdminBrandViewSet,
)

router = DefaultRouter()

# Public catalog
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

# Administrator management
router.register(
    "admin/categories",
    AdminCategoryViewSet,
    basename="admin-category",
)

router.register(
    "admin/brands",
    AdminBrandViewSet,
    basename="admin-brand",
)

router.register(
    "admin/products",
    AdminProductViewSet,
    basename="admin-product",
)

urlpatterns = router.urls
