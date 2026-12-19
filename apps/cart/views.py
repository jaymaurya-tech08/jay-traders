
from django.db import transaction
from django.shortcuts import get_object_or_404

from rest_framework import status
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.catalog.models import Product, ProductVariant

from .models import Cart, CartItem
from .serializers import CartSerializer


def get_user_cart(user):
    cart, _ = Cart.objects.get_or_create(user=user)
    return cart


def cart_response(cart, response_status=status.HTTP_200_OK):
    cart = (
        Cart.objects
        .prefetch_related(
            "items__product__images",
            "items__variant",
        )
        .get(pk=cart.pk)
    )
    return Response(
        CartSerializer(cart).data,
        status=response_status,
    )


class CartView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        cart = get_user_cart(request.user)
        return cart_response(cart)

    @transaction.atomic
    def post(self, request):
        product_id = request.data.get("product_id")
        variant_id = request.data.get("variant_id")
        quantity = request.data.get("quantity", 1)

        try:
            quantity = int(quantity)
        except (TypeError, ValueError):
            return Response(
                {"quantity": "Enter a valid whole number."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        if quantity < 1:
            return Response(
                {"quantity": "Quantity must be at least 1."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        if not product_id:
            return Response(
                {"product_id": "Product ID is required."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        product = get_object_or_404(
            Product.objects.select_for_update(),
            pk=product_id,
            is_active=True,
            category__is_active=True,
        )

        variant = None

        if variant_id not in (None, ""):
            variant = get_object_or_404(
                ProductVariant,
                pk=variant_id,
                product=product,
                is_active=True,
            )

        cart = get_user_cart(request.user)

        item_query = CartItem.objects.filter(
            cart=cart,
            product=product,
        )

        if variant:
            item_query = item_query.filter(variant=variant)
        else:
            item_query = item_query.filter(variant__isnull=True)

        item = item_query.first()
        new_quantity = quantity + (item.quantity if item else 0)

        if product.stock_quantity < new_quantity:
            return Response(
                {
                    "detail": (
                        f"Only {product.stock_quantity} unit(s) "
                        "are currently available."
                    )
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        if item:
            item.quantity = new_quantity
            item.save(update_fields=["quantity", "updated_at"])
        else:
            CartItem.objects.create(
                cart=cart,
                product=product,
                variant=variant,
                quantity=quantity,
            )

        return cart_response(cart, status.HTTP_200_OK)


class CartItemView(APIView):
    permission_classes = [IsAuthenticated]

    def get_item(self, request, item_id):
        cart = get_user_cart(request.user)

        return get_object_or_404(
            CartItem.objects.select_related(
                "product",
                "variant",
            ),
            pk=item_id,
            cart=cart,
        )

    @transaction.atomic
    def patch(self, request, item_id):
        item = self.get_item(request, item_id)

        try:
            quantity = int(request.data.get("quantity"))
        except (TypeError, ValueError):
            return Response(
                {"quantity": "Enter a valid whole number."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        if quantity < 1:
            return Response(
                {"quantity": "Quantity must be at least 1."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        product = Product.objects.select_for_update().get(
            pk=item.product_id
        )

        if (
            not product.is_active
            or not product.category.is_active
        ):
            return Response(
                {"detail": "This product is no longer available."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        if quantity > product.stock_quantity:
            return Response(
                {
                    "detail": (
                        f"Only {product.stock_quantity} unit(s) "
                        "are currently available."
                    )
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        item.quantity = quantity
        item.save(update_fields=["quantity", "updated_at"])

        return cart_response(item.cart)

    def delete(self, request, item_id):
        item = self.get_item(request, item_id)
        cart = item.cart
        item.delete()

        return cart_response(cart)


class ClearCartView(APIView):
    permission_classes = [IsAuthenticated]

    def delete(self, request):
        cart = get_user_cart(request.user)
        cart.items.all().delete()

        return cart_response(cart)
