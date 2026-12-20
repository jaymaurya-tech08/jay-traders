
from decimal import Decimal

from django.db import transaction
from django.shortcuts import get_object_or_404

from rest_framework import filters, mixins, status, viewsets
from rest_framework.decorators import action
from rest_framework.pagination import PageNumberPagination
from rest_framework.permissions import IsAdminUser, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.cart.models import Cart
from apps.catalog.models import Product

from .models import Order, OrderItem, Shipment, TrackingEvent

from .serializers import (
    AdminOrderSerializer,
    CheckoutSerializer,
    CustomerOrderSerializer,
    ShipmentSerializer,
)


class OrderPagination(PageNumberPagination):
    page_size = 10
    page_size_query_param = "page_size"
    max_page_size = 50


class AdminOrderViewSet(
    mixins.ListModelMixin,
    mixins.RetrieveModelMixin,
    mixins.UpdateModelMixin,
    viewsets.GenericViewSet,
):
    serializer_class = AdminOrderSerializer
    permission_classes = [IsAdminUser]
    pagination_class = OrderPagination

    filter_backends = [
        filters.SearchFilter,
        filters.OrderingFilter,
    ]

    search_fields = [
        "order_number",
        "customer__username",
        "customer__first_name",
        "customer__last_name",
        "customer__email",
    ]

    ordering_fields = ["created_at", "total", "status"]
    ordering = ["-created_at"]

    def get_queryset(self):
        queryset = (
            Order.objects
            .select_related("customer")
            .prefetch_related(
                "items",
                "shipment__events",
            )
            .all()
        )

        status_value = self.request.query_params.get("status")
        payment_status = self.request.query_params.get(
            "payment_status"
        )

        if status_value:
            queryset = queryset.filter(status=status_value)

        if payment_status:
            queryset = queryset.filter(
                payment_status=payment_status
            )

        return queryset

    @action(
        detail=True,
        methods=["get", "patch"],
        url_path="shipment",
    )
    def shipment(self, request, pk=None):
        """
        Retrieve or update shipment information for an order.
        Admin/staff access only.
        """
        order = self.get_object()

        shipment, created = Shipment.objects.get_or_create(
            order=order,
        )

        if created:
            TrackingEvent.objects.create(
                shipment=shipment,
                status=Shipment.Status.PENDING,
                description="Shipment record created.",
            )

        if request.method == "GET":
            return Response(
                ShipmentSerializer(shipment).data
            )

        with transaction.atomic():
            serializer = ShipmentSerializer(
                shipment,
                data=request.data,
                partial=True,
            )

            serializer.is_valid(raise_exception=True)
            serializer.save()

        return Response(serializer.data)


class CheckoutView(APIView):
    permission_classes = [IsAuthenticated]

    SHIPPING_FEE = Decimal("99.00")
    FREE_SHIPPING_THRESHOLD = Decimal("999.00")

    @transaction.atomic
    def post(self, request):
        serializer = CheckoutSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        data = serializer.validated_data

        cart = get_object_or_404(
            Cart.objects.select_for_update(),
            user=request.user,
        )

        cart_items = list(
            cart.items.select_related(
                "product",
                "product__category",
                "variant",
            ).order_by("id")
        )

        if not cart_items:
            return Response(
                {"detail": "Your shopping cart is empty."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        subtotal = Decimal("0.00")
        order_lines = []

        # Lock products and validate availability and stock.
        for cart_item in cart_items:
            product = Product.objects.select_for_update().get(
                pk=cart_item.product_id
            )

            if (
                not product.is_active
                or not product.category.is_active
            ):
                return Response(
                    {
                        "detail": (
                            f"{product.name} is no longer available."
                        )
                    },
                    status=status.HTTP_400_BAD_REQUEST,
                )

            if cart_item.variant_id:
                variant = cart_item.variant

                if not variant.is_active:
                    return Response(
                        {
                            "detail": (
                                f"{product.name}'s selected option "
                                "is no longer available."
                            )
                        },
                        status=status.HTTP_400_BAD_REQUEST,
                    )

                unit_price = (
                    variant.price
                    if variant.price is not None
                    else product.price
                )
            else:
                unit_price = product.price

            if product.stock_quantity < cart_item.quantity:
                return Response(
                    {
                        "detail": (
                            f"Only {product.stock_quantity} unit(s) "
                            f"of {product.name} are available."
                        )
                    },
                    status=status.HTTP_400_BAD_REQUEST,
                )

            line_total = unit_price * cart_item.quantity
            subtotal += line_total

            order_lines.append(
                {
                    "product": product,
                    "product_name": product.name,
                    "product_sku": product.sku,
                    "unit_price": unit_price,
                    "quantity": cart_item.quantity,
                    "line_total": line_total,
                }
            )

        shipping_fee = (
            Decimal("0.00")
            if subtotal >= self.FREE_SHIPPING_THRESHOLD
            else self.SHIPPING_FEE
        )

        total = subtotal + shipping_fee

        address = {
            "full_name": data["full_name"],
            "phone": data["phone"],
            "email": data["email"],
            "address_line1": data["address_line1"],
            "address_line2": data.get("address_line2", ""),
            "city": data["city"],
            "state": data["state"],
            "postal_code": data["postal_code"],
            "country": "India",
        }

        order = Order.objects.create(
            customer=request.user,
            status=Order.Status.PENDING,
            payment_status=Order.PaymentStatus.PENDING,
            payment_method=Order.PaymentMethod.COD,
            subtotal=subtotal,
            shipping_fee=shipping_fee,
            discount=Decimal("0.00"),
            total=total,
            shipping_address=address,
            customer_note=data.get("customer_note", ""),
        )

        # Create the shipment and its initial tracking event.
        shipment = Shipment.objects.create(
            order=order,
            status=Shipment.Status.PENDING,
        )

        TrackingEvent.objects.create(
            shipment=shipment,
            status=Shipment.Status.PENDING,
            description=(
                "Your order has been placed successfully."
            ),
        )

        # Create order items and reduce product stock.
        for line in order_lines:
            OrderItem.objects.create(
                order=order,
                product=line["product"],
                product_name=line["product_name"],
                product_sku=line["product_sku"],
                unit_price=line["unit_price"],
                quantity=line["quantity"],
            )

            line["product"].stock_quantity -= line["quantity"]
            line["product"].save(
                update_fields=["stock_quantity"]
            )

        # Clear cart only after successful order creation.
        cart.items.all().delete()

        return Response(
            {
                "message": "Your order has been placed successfully.",
                "order": CustomerOrderSerializer(order).data,
            },
            status=status.HTTP_201_CREATED,
        )


class CustomerOrderViewSet(
    mixins.ListModelMixin,
    mixins.RetrieveModelMixin,
    viewsets.GenericViewSet,
):
    serializer_class = CustomerOrderSerializer
    permission_classes = [IsAuthenticated]
    pagination_class = OrderPagination
    lookup_field = "order_number"

    def get_queryset(self):
        return (
            Order.objects
            .filter(customer=self.request.user)
            .prefetch_related(
                "items",
                "shipment__events",
            )
            .order_by("-created_at")
        )
