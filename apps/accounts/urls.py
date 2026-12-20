
from django.urls import path
from rest_framework_simplejwt.views import TokenRefreshView

from . import views
from .admin_views import AdminCustomerViewSet
from rest_framework.routers import DefaultRouter
from .address_views import AddressViewSet
router = DefaultRouter()
router.register(
    "addresses",
    AddressViewSet,
    basename="customer-addresses",
)
urlpatterns = [
    path('register/', views.RegisterView.as_view(), name='register'),
    path('login/', views.login_view, name='login'),
    path('logout/', views.logout_view, name='logout'),

    path('verify-email/', views.verify_email_view, name='verify-email'),
    path('resend-verification/', views.resend_verification_view, name='resend-verification'),

    path('token/refresh/', TokenRefreshView.as_view(), name='token-refresh'),

    path('profile/', views.profile_view, name='profile'),

    path('forgot-password/', views.forgot_password_view, name='forgot-password'),
    path('reset-password/', views.reset_password_view, name='reset-password'),
    path(
    "admin/customers/",
    AdminCustomerViewSet.as_view({"get": "list"}),
    name="admin-customers",
),
path(
    "admin/customers/<int:pk>/",
    AdminCustomerViewSet.as_view({
        "get": "retrieve",
        "patch": "partial_update",
    }),
    name="admin-customer-detail",
),
]
urlpatterns += router.urls
