from django.db import transaction

from rest_framework import status, viewsets
from rest_framework.decorators import action
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

from .models import Address
from .address_serializers import AddressSerializer


class AddressViewSet(viewsets.ModelViewSet):
    serializer_class = AddressSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return Address.objects.filter(
            user=self.request.user
        )

    @transaction.atomic
    def perform_create(self, serializer):
        user = self.request.user

        make_default = serializer.validated_data.get(
            "is_default",
            False,
        )

        has_addresses = Address.objects.filter(
            user=user
        ).exists()

        if not has_addresses:
            make_default = True

        if make_default:
            Address.objects.filter(user=user).update(
                is_default=False
            )

        serializer.save(
            user=user,
            is_default=make_default,
        )

    @transaction.atomic
    def perform_update(self, serializer):
        user = self.request.user

        make_default = serializer.validated_data.get(
            "is_default",
            serializer.instance.is_default,
        )

        if make_default:
            Address.objects.filter(user=user).exclude(
                pk=serializer.instance.pk
            ).update(is_default=False)

        serializer.save(is_default=make_default)

    @transaction.atomic
    def perform_destroy(self, instance):
        user = self.request.user
        was_default = instance.is_default

        instance.delete()

        if was_default:
            next_address = (
                Address.objects
                .filter(user=user)
                .order_by("-created_at")
                .first()
            )

            if next_address:
                next_address.is_default = True
                next_address.save(update_fields=["is_default"])

    @action(
        detail=True,
        methods=["post"],
        url_path="set-default",
    )
    @transaction.atomic
    def set_default(self, request, pk=None):
        address = self.get_object()

        Address.objects.filter(
            user=request.user
        ).update(is_default=False)

        address.is_default = True
        address.save(update_fields=["is_default"])

        return Response(
            AddressSerializer(address).data,
            status=status.HTTP_200_OK,
        )