
from django.contrib import admin
from django.contrib.auth.admin import UserAdmin

from .models import User


@admin.register(User)
class CustomUserAdmin(UserAdmin):

    list_display = (
        'id',
        'username',
        'email',
        'phone_number',
        'is_staff',
        'is_active',
        'email_verified',
    )

    list_filter = (
        'is_staff',
        'is_active',
        'email_verified',
        'phone_verified',
    )

    search_fields = (
        'username',
        'email',
        'phone_number',
    )

    ordering = ('-date_joined',)

    fieldsets = UserAdmin.fieldsets + (
        ('Additional Information', {
            'fields': (
                'phone_number',
                'email_verified',
                'phone_verified',
            )
        }),
    )

    add_fieldsets = UserAdmin.add_fieldsets + (
        ('Additional Information', {
            'fields': ('email', 'phone_number'),
        }),
    )
admin.site.site_header = "JAY TRADERS Administration"
admin.site.site_title = "JAY TRADERS Admin"
admin.site.index_title = "Business Management Dashboard"