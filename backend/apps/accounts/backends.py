from django.contrib.auth import get_user_model
from django.contrib.auth.backends import ModelBackend

User = get_user_model()


class EmailOrUsernameBackend(ModelBackend):
    """Allow Django Admin and DRF to authenticate with either email or username."""

    def authenticate(self, request, username=None, password=None, **kwargs):
        identifier = username or kwargs.get('email')
        if not identifier or not password:
            return None

        user = User.objects.filter(email__iexact=identifier.strip()).first()
        if not user:
            user = User.objects.filter(username__iexact=identifier.strip()).first()

        if user and user.check_password(password) and self.user_can_authenticate(user):
            return user
        return None
