
from django.urls import include, path
from rest_framework.routers import DefaultRouter

from .views import (
    AdminOrderViewSet,
    CheckoutView,
    CustomerOrderViewSet,
)

router = DefaultRouter()

router.register(
    "admin/orders",
    AdminOrderViewSet,
    basename="admin-orders",
)

router.register(
    "my-orders",
    CustomerOrderViewSet,
    basename="customer-orders",
)

urlpatterns = [
    path("checkout/", CheckoutView.as_view(), name="checkout"),
    path("", include(router.urls)),
]
