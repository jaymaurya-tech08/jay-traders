
from django.urls import path

from .views import CartView, CartItemView, ClearCartView

urlpatterns = [
    path("", CartView.as_view(), name="cart"),
    path(
        "items/<int:item_id>/",
        CartItemView.as_view(),
        name="cart-item",
    ),
    path("clear/", ClearCartView.as_view(), name="cart-clear"),
]
