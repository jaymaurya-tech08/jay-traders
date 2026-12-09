
from django.conf import settings
from django.contrib.auth import get_user_model
from django.contrib.auth.tokens import default_token_generator
from django.core.mail import send_mail
from django.core.signing import BadSignature, SignatureExpired, TimestampSigner
from django.utils.encoding import force_bytes, force_str
from django.utils.http import urlsafe_base64_encode, urlsafe_base64_decode

from rest_framework import generics, permissions, status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response

from rest_framework_simplejwt.tokens import RefreshToken
from rest_framework_simplejwt.exceptions import TokenError

from .serializers import RegisterSerializer, LoginSerializer, ProfileSerializer

User = get_user_model()


def send_verification_email(user):
    uid = urlsafe_base64_encode(force_bytes(user.pk))
    token = default_token_generator.make_token(user)

    verification_url = (
        f"{settings.FRONTEND_URL}/verify-email/{uid}/{token}"
    )

    send_mail(
        subject="Verify your JAY TRADERS account",
        message=(
            f"Hello {user.username},\n\n"
            f"Please verify your email address using this link:\n"
            f"{verification_url}\n\n"
            "If you did not create this account, ignore this email."
        ),
        from_email=settings.DEFAULT_FROM_EMAIL,
        recipient_list=[user.email],
        fail_silently=False,
    )


class RegisterView(generics.CreateAPIView):
    serializer_class = RegisterSerializer
    permission_classes = [permissions.AllowAny]

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        user = serializer.save()
        send_verification_email(user)

        return Response(
            {
                "success": True,
                "message": (
                    "Account created. Check your email for "
                    "the verification link."
                ),
            },
            status=status.HTTP_201_CREATED,
        )


@api_view(['POST'])
@permission_classes([permissions.AllowAny])
def login_view(request):
    serializer = LoginSerializer(
        data=request.data,
        context={'request': request}
    )

    serializer.is_valid(raise_exception=True)

    user = serializer.validated_data['user']

    return Response({
        "success": True,
        "message": "Login successful.",
        "access": serializer.validated_data['access'],
        "refresh": serializer.validated_data['refresh'],
        "user": ProfileSerializer(user).data,
    })


@api_view(['POST'])
@permission_classes([permissions.AllowAny])
def verify_email_view(request):
    uid = request.data.get('uid')
    token = request.data.get('token')

    if not uid or not token:
        return Response(
            {"message": "Verification information is missing."},
            status=status.HTTP_400_BAD_REQUEST
        )

    try:
        user_id = force_str(urlsafe_base64_decode(uid))
        user = User.objects.get(pk=user_id)
    except (ValueError, TypeError, OverflowError, User.DoesNotExist):
        return Response(
            {"message": "Invalid verification link."},
            status=status.HTTP_400_BAD_REQUEST
        )

    if user.email_verified and user.is_active:
        return Response({
            "success": True,
            "message": "Email is already verified."
        })

    if not default_token_generator.check_token(user, token):
        return Response(
            {"message": "Verification link is invalid or expired."},
            status=status.HTTP_400_BAD_REQUEST
        )

    user.email_verified = True
    user.is_active = True
    user.save(update_fields=['email_verified', 'is_active'])

    return Response({
        "success": True,
        "message": "Email verified successfully. You can now log in."
    })


@api_view(['POST'])
@permission_classes([permissions.AllowAny])
def resend_verification_view(request):
    email = request.data.get('email', '').strip().lower()

    try:
        user = User.objects.get(email__iexact=email)
        if not user.email_verified and not user.is_active:
            send_verification_email(user)
    except User.DoesNotExist:
        pass

    # Do not reveal whether an email address has an account.
    return Response({
        "success": True,
        "message": "If verification is required, an email has been sent."
    })


@api_view(['GET', 'PATCH'])
def profile_view(request):
    if request.method == 'GET':
        serializer = ProfileSerializer(request.user)
        return Response(serializer.data)

    serializer = ProfileSerializer(
        request.user,
        data=request.data,
        partial=True
    )
    serializer.is_valid(raise_exception=True)
    serializer.save()

    return Response({
        "success": True,
        "message": "Profile updated successfully.",
        "user": serializer.data,
    })


@api_view(['POST'])
@permission_classes([permissions.AllowAny])
def forgot_password_view(request):
    email = request.data.get('email', '').strip().lower()

    try:
        user = User.objects.get(email__iexact=email, is_active=True)

        uid = urlsafe_base64_encode(force_bytes(user.pk))
        token = default_token_generator.make_token(user)

        reset_url = (
            f"{settings.FRONTEND_URL}/reset-password/{uid}/{token}"
        )

        send_mail(
            subject="Reset your JAY TRADERS password",
            message=(
                f"Hello {user.username},\n\n"
                f"Reset your password using this link:\n{reset_url}\n\n"
                "If you did not request this, ignore this email."
            ),
            from_email=settings.DEFAULT_FROM_EMAIL,
            recipient_list=[user.email],
            fail_silently=False,
        )

    except User.DoesNotExist:
        pass

    return Response({
        "success": True,
        "message": (
            "If an active account exists with that email, "
            "password reset instructions have been sent."
        )
    })


@api_view(['POST'])
@permission_classes([permissions.AllowAny])
def reset_password_view(request):
    uid = request.data.get('uid')
    token = request.data.get('token')
    password = request.data.get('password')
    password_confirm = request.data.get('password_confirm')

    if not all([uid, token, password, password_confirm]):
        return Response(
            {"message": "All fields are required."},
            status=status.HTTP_400_BAD_REQUEST
        )

    if password != password_confirm:
        return Response(
            {"message": "Passwords do not match."},
            status=status.HTTP_400_BAD_REQUEST
        )

    try:
        user_id = force_str(urlsafe_base64_decode(uid))
        user = User.objects.get(pk=user_id, is_active=True)
    except (ValueError, TypeError, OverflowError, User.DoesNotExist):
        return Response(
            {"message": "Invalid password reset link."},
            status=status.HTTP_400_BAD_REQUEST
        )

    if not default_token_generator.check_token(user, token):
        return Response(
            {"message": "Password reset link is invalid or expired."},
            status=status.HTTP_400_BAD_REQUEST
        )

    from django.contrib.auth.password_validation import validate_password
    from django.core.exceptions import ValidationError

    try:
        validate_password(password, user=user)
    except ValidationError as exc:
        return Response(
            {"message": list(exc.messages)},
            status=status.HTTP_400_BAD_REQUEST
        )

    user.set_password(password)
    user.save(update_fields=['password'])

    return Response({
        "success": True,
        "message": "Password reset successfully. Please log in."
    })


@api_view(['POST'])
def logout_view(request):
    refresh_token = request.data.get('refresh')

    if not refresh_token:
        return Response(
            {"message": "Refresh token is required."},
            status=status.HTTP_400_BAD_REQUEST
        )

    try:
        token = RefreshToken(refresh_token)
        token.blacklist()
    except TokenError:
        return Response(
            {"message": "Invalid or expired refresh token."},
            status=status.HTTP_400_BAD_REQUEST
        )

    return Response({
        "success": True,
        "message": "Logged out successfully."
    })
