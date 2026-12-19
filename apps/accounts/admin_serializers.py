from rest_framework import serializers

from .models import User


class AdminCustomerSerializer(serializers.ModelSerializer):
    full_name = serializers.SerializerMethodField()

    class Meta:
        model = User
        fields = [
            "id",
            "username",
            "first_name",
            "last_name",
            "full_name",
            "email",
            "phone_number",
            "email_verified",
            "phone_verified",
            "is_active",
            "date_joined",
            "created_at",
            "last_login",
        ]

        read_only_fields = [
            "id",
            "username",
            "first_name",
            "last_name",
            "full_name",
            "email",
            "phone_number",
            "email_verified",
            "phone_verified",
            "date_joined",
            "created_at",
            "last_login",
        ]

    def get_full_name(self, obj):
        return obj.get_full_name() or obj.username

    def validate(self, attrs):
        # Only account activation status may be changed here.
        if set(self.initial_data.keys()) != {"is_active"}:
            raise serializers.ValidationError(
                "Only the account status can be changed here."
            )

        return attrs