import re

from rest_framework import serializers

from .models import Address


class AddressSerializer(serializers.ModelSerializer):
    class Meta:
        model = Address
        fields = [
            "id",
            "label",
            "full_name",
            "phone",
            "email",
            "address_line1",
            "address_line2",
            "city",
            "state",
            "postal_code",
            "country",
            "is_default",
            "created_at",
            "updated_at",
        ]

        read_only_fields = [
            "id",
            "created_at",
            "updated_at",
        ]

    def validate_phone(self, value):
        value = re.sub(r"[\s-]", "", value)

        if not re.fullmatch(r"(?:\+91)?[6-9]\d{9}", value):
            raise serializers.ValidationError(
                "Enter a valid Indian mobile number."
            )

        return value

    def validate_postal_code(self, value):
        if not re.fullmatch(r"[1-9]\d{5}", value):
            raise serializers.ValidationError(
                "Enter a valid 6-digit Indian PIN code."
            )

        return value

    def validate_country(self, value):
        if value.strip().lower() != "india":
            raise serializers.ValidationError(
                "Currently, delivery is available only in India."
            )

        return "India"