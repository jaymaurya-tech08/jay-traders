
from rest_framework import filters, mixins, viewsets
from rest_framework.permissions import IsAdminUser
from rest_framework.pagination import PageNumberPagination

from .models import Order
from .serializers import AdminOrderSerializer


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

    ordering_fields = [
        "created_at",
        "total",
        "status",
    ]

    ordering = ["-created_at"]

    def get_queryset(self):
        queryset = (
            Order.objects
            .select_related("customer")
            .prefetch_related("items")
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
