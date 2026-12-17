import uuid
from datetime import timedelta
from django.contrib.auth import get_user_model
from django.contrib.auth.password_validation import validate_password
from django.core.exceptions import ValidationError as DjangoValidationError
from django.db import transaction
from django.utils import timezone
from rest_framework import generics, parsers, permissions, status, viewsets
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.throttling import ScopedRateThrottle
from rest_framework.views import APIView
from rest_framework_simplejwt.tokens import RefreshToken
from rest_framework_simplejwt.views import TokenObtainPairView

from .models import AuditLog, CustomerProfile, MembershipCard, Notification
from .permissions import IsOperationsOrSuperAdmin, IsStaffUser, IsSuperAdmin
from .serializers import (
    AuditLogSerializer,
    CustomTokenObtainPairSerializer,
    CustomerProfileSerializer,
    MembershipCardSerializer,
    NotificationSerializer,
    RegisterSerializer,
    UserCreateSerializer,
    UserSerializer,
)
from .utils import log_audit, notify_user

User = get_user_model()


class CustomTokenObtainPairView(TokenObtainPairView):
    serializer_class = CustomTokenObtainPairSerializer
    throttle_classes = [ScopedRateThrottle]
    throttle_scope = 'auth'


class RegisterView(APIView):
    permission_classes = [permissions.AllowAny]
    throttle_classes = [ScopedRateThrottle]
    throttle_scope = 'auth'

    def post(self, request):
        serializer = RegisterSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user, profile = serializer.save()
        log_audit(user, 'CUSTOMER_REGISTERED', 'CustomerProfile', profile.id, {'customer_code': profile.customer_code}, request)
        refresh = RefreshToken.for_user(user)
        user_data = UserSerializer(user).data
        user_data['customer_profile_id'] = profile.id
        user_data['customer_code'] = profile.customer_code
        return Response(
            {
                'access': str(refresh.access_token),
                'refresh': str(refresh),
                'user': user_data,
            },
            status=status.HTTP_201_CREATED,
        )


class MeView(APIView):
    permission_classes = [permissions.IsAuthenticated]
    parser_classes = [parsers.MultiPartParser, parsers.FormParser, parsers.JSONParser]

    def get(self, request):
        user_data = UserSerializer(request.user, context={'request': request}).data
        profile = getattr(request.user, 'customer_profile', None)
        if profile:
            user_data['customer_profile'] = CustomerProfileSerializer(profile).data
        return Response(user_data)

    def patch(self, request):
        user = request.user
        for field in ('first_name', 'last_name', 'phone', 'email'):
            if field in request.data and request.data[field] is not None:
                val = str(request.data[field]).strip()
                if field == 'email' and val and val.lower() != user.email.lower():
                    if User.objects.filter(email__iexact=val).exclude(pk=user.pk).exists():
                        return Response({'detail': 'This email is already in use.'}, status=status.HTTP_400_BAD_REQUEST)
                setattr(user, field, val)

        if request.data.get('remove_avatar') in ('true', '1', True):
            if user.avatar:
                user.avatar.delete(save=False)
            user.avatar = None
        elif 'avatar' in request.FILES:
            uploaded = request.FILES['avatar']
            allowed_types = {'image/jpeg', 'image/png', 'image/webp'}
            allowed_exts = ('.jpg', '.jpeg', '.png', '.webp')
            if uploaded.size > 2 * 1024 * 1024:
                return Response({'detail': 'Profile image must be 2 MB or smaller.'}, status=status.HTTP_400_BAD_REQUEST)
            if uploaded.content_type not in allowed_types or not uploaded.name.lower().endswith(allowed_exts):
                return Response({'detail': 'Only JPG, PNG, or WebP images are allowed.'}, status=status.HTTP_400_BAD_REQUEST)
            if user.avatar:
                user.avatar.delete(save=False)
            user.avatar = uploaded

        if request.data.get('new_password'):
            current_pw = str(request.data.get('current_password', ''))
            new_pw = str(request.data['new_password'])
            confirm_pw = request.data.get('confirm_password')
            if not current_pw or not user.check_password(current_pw):
                return Response({'detail': 'Present password is incorrect.'}, status=status.HTTP_400_BAD_REQUEST)
            try:
                validate_password(new_pw, user=user)
            except DjangoValidationError as exc:
                return Response({'detail': exc.messages[0]}, status=status.HTTP_400_BAD_REQUEST)
            if confirm_pw is not None and str(confirm_pw) != new_pw:
                return Response({'detail': 'New passwords do not match.'}, status=status.HTTP_400_BAD_REQUEST)
            user.set_password(new_pw)

        user.save()

        profile = getattr(user, 'customer_profile', None)
        if profile:
            for field in ('address', 'city', 'nid_number', 'vehicle_type', 'vehicle_model', 'emergency_contact'):
                if field in request.data:
                    setattr(profile, field, request.data[field])
            profile.save()

        log_audit(user, 'PROFILE_UPDATED', 'User', user.id, {}, request)
        user_data = UserSerializer(user, context={'request': request}).data
        if profile:
            user_data['customer_profile'] = CustomerProfileSerializer(profile).data
        return Response(user_data)


class UserViewSet(viewsets.ModelViewSet):
    queryset = User.objects.select_related('assigned_station').all()
    permission_classes = [IsOperationsOrSuperAdmin]
    filterset_fields = ['role', 'is_active', 'assigned_station']
    search_fields = ['username', 'email', 'first_name', 'last_name', 'phone']

    def get_serializer_class(self):
        if self.action == 'create':
            return UserCreateSerializer
        return UserSerializer

    def get_permissions(self):
        if self.action in ('create', 'update', 'partial_update', 'destroy'):
            return [IsSuperAdmin()]
        return super().get_permissions()


class CustomerProfileViewSet(viewsets.ModelViewSet):
    queryset = CustomerProfile.objects.select_related('user').prefetch_related(
        'membership_cards', 'subscriptions__plan', 'assigned_batteries__model'
    ).all()
    serializer_class = CustomerProfileSerializer
    permission_classes = [IsStaffUser]
    filterset_fields = ['account_status', 'verification_status', 'city', 'vehicle_type']
    search_fields = ['customer_code', 'user__username', 'user__email', 'user__first_name', 'user__last_name', 'user__phone', 'nid_number']

    @action(detail=True, methods=['post'], permission_classes=[IsOperationsOrSuperAdmin])
    def set_status(self, request, pk=None):
        profile = self.get_object()
        new_status = request.data.get('account_status')
        if new_status not in CustomerProfile.AccountStatus.values:
            return Response({'detail': 'Invalid account status.'}, status=status.HTTP_400_BAD_REQUEST)
        profile.account_status = new_status
        profile.save(update_fields=['account_status', 'updated_at'])
        profile.user.is_active = (new_status == CustomerProfile.AccountStatus.ACTIVE)
        profile.user.save(update_fields=['is_active'])
        log_audit(request.user, f'CUSTOMER_STATUS_{new_status}', 'CustomerProfile', profile.id, {}, request)
        notify_user(
            profile.user,
            f'Account Status Updated: {new_status}',
            f'Your Energy BD account status has been set to {new_status}.',
            Notification.Type.ALERT,
        )
        return Response(CustomerProfileSerializer(profile).data)

    @action(detail=True, methods=['post'], permission_classes=[IsOperationsOrSuperAdmin])
    @transaction.atomic
    def assign_card(self, request, pk=None):
        profile = self.get_object()
        card_id = request.data.get('card_id')
        card_number = request.data.get('card_number')

        if card_id:
            card = MembershipCard.objects.select_for_update().filter(id=card_id).first()
            if not card:
                return Response({'detail': 'Membership card not found.'}, status=status.HTTP_404_NOT_FOUND)
        else:
            card = MembershipCard.objects.create(
                card_number=card_number or f'EBD-CARD-{uuid.uuid4().hex[:8].upper()}',
                status=MembershipCard.Status.UNASSIGNED,
            )

        if card.customer and card.customer != profile:
            return Response({'detail': 'Card is already assigned to another customer.'}, status=status.HTTP_400_BAD_REQUEST)

        card.customer = profile
        card.status = MembershipCard.Status.ACTIVE
        card.issued_at = timezone.now()
        if not card.expires_at:
            card.expires_at = (timezone.now() + timedelta(days=365 * 2)).date()
        card.save()

        log_audit(
            request.user,
            'MEMBERSHIP_CARD_ASSIGNED',
            'MembershipCard',
            card.id,
            {'card_number': card.card_number, 'customer_code': profile.customer_code},
            request,
        )
        notify_user(
            profile.user,
            'Membership Card Assigned',
            f'Membership card {card.card_number} has been assigned and activated for your account.',
            Notification.Type.INFO,
        )
        return Response(MembershipCardSerializer(card).data)

    @action(detail=True, methods=['post'], permission_classes=[IsOperationsOrSuperAdmin])
    @transaction.atomic
    def verify(self, request, pk=None):
        profile = self.get_object()
        card_number = (request.data.get('card_number') or '').strip()

        profile.verification_status = CustomerProfile.VerificationStatus.VERIFIED
        profile.verified_at = timezone.now()
        profile.verified_by = request.user
        profile.save(update_fields=['verification_status', 'verified_at', 'verified_by', 'updated_at'])

        card = profile.membership_cards.filter(status=MembershipCard.Status.ACTIVE).first()
        if not card:
            card = MembershipCard.objects.create(
                card_number=card_number or f'EBD-CARD-{uuid.uuid4().hex[:8].upper()}',
                customer=profile,
                status=MembershipCard.Status.ACTIVE,
                issued_at=timezone.now(),
                expires_at=(timezone.now() + timedelta(days=365 * 2)).date(),
            )

        log_audit(
            request.user,
            'CUSTOMER_VERIFIED',
            'CustomerProfile',
            profile.id,
            {'customer_code': profile.customer_code, 'card_number': card.card_number},
            request,
        )
        notify_user(
            profile.user,
            'Account Verified & Card Issued',
            f'Your Energy BD account has been verified and membership card {card.card_number} is now active.',
            Notification.Type.INFO,
        )
        return Response(CustomerProfileSerializer(profile).data)

    @action(detail=True, methods=['post'], permission_classes=[IsOperationsOrSuperAdmin])
    def reject(self, request, pk=None):
        profile = self.get_object()
        reason = request.data.get('reason', 'Verification declined by admin.')
        profile.verification_status = CustomerProfile.VerificationStatus.REJECTED
        profile.notes = reason
        profile.save(update_fields=['verification_status', 'notes', 'updated_at'])
        log_audit(request.user, 'CUSTOMER_VERIFICATION_REJECTED', 'CustomerProfile', profile.id, {'reason': reason}, request)
        notify_user(
            profile.user,
            'Verification Update',
            f'Your account verification was declined: {reason}',
            Notification.Type.ALERT,
        )
        return Response(CustomerProfileSerializer(profile).data)


class MembershipCardViewSet(viewsets.ModelViewSet):
    queryset = MembershipCard.objects.select_related('customer__user').all()
    serializer_class = MembershipCardSerializer
    permission_classes = [IsOperationsOrSuperAdmin]
    filterset_fields = ['status', 'customer']
    search_fields = ['card_number', 'customer__customer_code', 'customer__user__first_name', 'customer__user__last_name']

    def perform_create(self, serializer):
        card = serializer.save()
        if card.customer and card.status == MembershipCard.Status.UNASSIGNED:
            card.status = MembershipCard.Status.ACTIVE
            card.issued_at = timezone.now()
            card.save()
        log_audit(self.request.user, 'MEMBERSHIP_CARD_CREATED', 'MembershipCard', card.id, {'card_number': card.card_number}, self.request)

    @action(detail=True, methods=['post'])
    def set_status(self, request, pk=None):
        card = self.get_object()
        new_status = request.data.get('status')
        if new_status not in MembershipCard.Status.values:
            return Response({'detail': 'Invalid card status.'}, status=status.HTTP_400_BAD_REQUEST)
        card.status = new_status
        card.save(update_fields=['status', 'updated_at'])
        log_audit(request.user, f'MEMBERSHIP_CARD_{new_status}', 'MembershipCard', card.id, {'card_number': card.card_number}, request)
        if card.customer:
            notify_user(
                card.customer.user,
                f'Membership Card {new_status}',
                f'Your membership card {card.card_number} status is now {new_status}.',
                Notification.Type.ALERT,
            )
        return Response(MembershipCardSerializer(card).data)

    @action(detail=True, methods=['get'])
    def history(self, request, pk=None):
        card = self.get_object()
        logs = AuditLog.objects.filter(entity_type='MembershipCard', entity_id=str(card.id))
        return Response(AuditLogSerializer(logs, many=True).data)


class NotificationViewSet(viewsets.ModelViewSet):
    serializer_class = NotificationSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return Notification.objects.filter(user=self.request.user)

    @action(detail=True, methods=['post'])
    def mark_read(self, request, pk=None):
        notif = self.get_object()
        notif.is_read = True
        notif.save(update_fields=['is_read'])
        return Response(NotificationSerializer(notif).data)

    @action(detail=False, methods=['post'])
    def mark_all_read(self, request):
        self.get_queryset().filter(is_read=False).update(is_read=True)
        return Response({'status': 'ok'})


class AuditLogViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = AuditLog.objects.select_related('actor').all()
    serializer_class = AuditLogSerializer
    permission_classes = [IsOperationsOrSuperAdmin]
    filterset_fields = ['entity_type', 'action']
    search_fields = ['action', 'entity_type', 'entity_id', 'actor__username']
