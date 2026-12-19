from django.db.models import Q

from rest_framework import filters, mixins, viewsets
from rest_framework.exceptions import ValidationError
from rest_framework.permissions import IsAdminUser
from rest_framework.pagination import PageNumberPagination

from .models import User
from .admin_serializers import AdminCustomerSerializer


class CustomerPagination(PageNumberPagination):
    page_size = 10
    page_size_query_param = "page_size"
    max_page_size = 50


class AdminCustomerViewSet(
    mixins.ListModelMixin,
    mixins.RetrieveModelMixin,
    mixins.UpdateModelMixin,
    viewsets.GenericViewSet,
):
    serializer_class = AdminCustomerSerializer
    permission_classes = [IsAdminUser]
    pagination_class = CustomerPagination

    filter_backends = [
        filters.SearchFilter,
        filters.OrderingFilter,
    ]

    search_fields = [
        "username",
        "first_name",
        "last_name",
        "email",
        "phone_number",
    ]

    ordering_fields = [
        "date_joined",
        "last_login",
        "first_name",
        "email",
    ]

    ordering = ["-date_joined"]

    def get_queryset(self):
        return (
            User.objects
            .filter(is_staff=False, is_superuser=False)
            .order_by("-date_joined")
        )

    def perform_update(self, serializer):
        customer = self.get_object()

        if customer.pk == self.request.user.pk:
            raise ValidationError(
                "You cannot change your own account status here."
            )

        serializer.save()