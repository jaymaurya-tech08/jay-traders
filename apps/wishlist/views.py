from django.db import transaction

from rest_framework import status
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.catalog.models import Product
from .models import Wishlist, WishlistItem
from .serializers import (
    AddWishlistItemSerializer,
    WishlistItemSerializer,
)


class WishlistView(APIView):
    permission_classes = [IsAuthenticated]

    def get_wishlist(self):
        wishlist, _ = Wishlist.objects.get_or_create(
            user=self.request.user
        )
        return wishlist

    def get(self, request):
        wishlist = self.get_wishlist()

        items = wishlist.items.select_related(
            "product",
            "product__category",
            "product__brand",
        ).prefetch_related("product__images")

        serializer = WishlistItemSerializer(items, many=True)

        return Response({
            "id": wishlist.id,
            "items": serializer.data,
            "total_items": items.count(),
        })

    @transaction.atomic
    def post(self, request):
        serializer = AddWishlistItemSerializer(
            data=request.data,
        )
        serializer.is_valid(raise_exception=True)

        wishlist = self.get_wishlist()
        product = serializer.context["product"]

        item, created = WishlistItem.objects.get_or_create(
            wishlist=wishlist,
            product=product,
        )

        wishlist.save(update_fields=["updated_at"])

        items = wishlist.items.select_related(
            "product",
            "product__category",
            "product__brand",
        ).prefetch_related("product__images")

        return Response(
            {
                "message": (
                    "Product added to wishlist."
                    if created
                    else "Product is already in your wishlist."
                ),
                "items": WishlistItemSerializer(
                    items,
                    many=True,
                ).data,
                "total_items": items.count(),
            },
            status=status.HTTP_201_CREATED if created else status.HTTP_200_OK,
        )

    @transaction.atomic
    def delete(self, request):
        wishlist = self.get_wishlist()
        wishlist.items.all().delete()

        return Response({
            "message": "Wishlist cleared.",
            "items": [],
            "total_items": 0,
        })


class WishlistItemDeleteView(APIView):
    permission_classes = [IsAuthenticated]

    def delete(self, request, product_id):
        wishlist, _ = Wishlist.objects.get_or_create(
            user=request.user
        )

        deleted_count, _ = wishlist.items.filter(
            product_id=product_id
        ).delete()

        if not deleted_count:
            return Response(
                {"detail": "Product was not found in your wishlist."},
                status=status.HTTP_404_NOT_FOUND,
            )

        items = wishlist.items.select_related(
            "product",
            "product__category",
            "product__brand",
        ).prefetch_related("product__images")

        return Response({
            "message": "Product removed from wishlist.",
            "items": WishlistItemSerializer(
                items,
                many=True,
            ).data,
            "total_items": items.count(),
        })