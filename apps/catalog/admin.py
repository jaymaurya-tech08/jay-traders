from django import forms
from cloudinary import uploader
from django.contrib import admin
from .models import (
    Category,
    Brand,
    Product,
    ProductImage,
    ProductVariant,
)

@admin.register(Category)
class CategoryAdmin(admin.ModelAdmin):
    list_display = ("name", "parent", "is_active", "sort_order")
    list_filter = ("is_active",)
    search_fields = ("name", "slug")
    prepopulated_fields = {"slug": ("name",)}

@admin.register(Brand)
class BrandAdmin(admin.ModelAdmin):
    list_display = ("name", "is_active")
    list_filter = ("is_active",)
    search_fields = ("name", "slug")
    prepopulated_fields = {"slug": ("name",)}


class ProductImageAdminForm(forms.ModelForm):
    upload_image = forms.ImageField(
        required=False,
        help_text="Choose an image to upload to Cloudinary."
    )

    class Meta:
        model = ProductImage
        fields = "__all__"

    def save(self, commit=True):
        instance = super().save(commit=False)

        uploaded_image = self.cleaned_data.get("upload_image")

        if uploaded_image:
            result = uploader.upload(
                uploaded_image,
                folder="jay-traders/products",
                resource_type="image",
            )

            instance.image_url = result["secure_url"]

        if commit:
            instance.save()
            self.save_m2m()

        return instance


class ProductImageInline(admin.TabularInline):
    model = ProductImage
    extra = 1

class ProductVariantInline(admin.TabularInline):
    model = ProductVariant
    extra = 1

@admin.register(Product)
class ProductAdmin(admin.ModelAdmin):
    list_display = (
        "name",
        "sku",
        "category",
        "brand",
        "price",
        "is_featured",
        "is_active",
    )
    list_filter = ("category", "brand", "is_featured", "is_active")
    search_fields = ("name", "sku", "description")
    prepopulated_fields = {"slug": ("name",)}
    inlines = [ProductImageInline, ProductVariantInline]

admin.site.register(ProductImage)
admin.site.register(ProductVariant)