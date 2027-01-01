from django.contrib.auth import get_user_model
from django.utils import timezone
from rest_framework import parsers, permissions, status, viewsets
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
from .services import (
    assign_membership_card,
    lookup_customer_by_card,
    reject_customer,
    set_customer_account_status,
    set_membership_card_status,
    update_own_profile,
    verify_customer,
)
from .utils import log_audit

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
        user, profile = update_own_profile(request.user, request.data, request.FILES, request=request)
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
    search_fields = [
        'customer_code',
        'user__username',
        'user__email',
        'user__first_name',
        'user__last_name',
        'user__phone',
        'nid_number',
    ]

    def get_permissions(self):
        if self.action in ('create', 'update', 'partial_update', 'destroy'):
            return [IsOperationsOrSuperAdmin()]
        return super().get_permissions()

    @action(detail=True, methods=['post'], permission_classes=[IsOperationsOrSuperAdmin])
    def set_status(self, request, pk=None):
        profile = set_customer_account_status(
            self.get_object(),
            request.data.get('account_status'),
            request.user,
            request=request,
        )
        return Response(CustomerProfileSerializer(profile).data)

    @action(detail=True, methods=['post'], permission_classes=[IsOperationsOrSuperAdmin])
    def assign_card(self, request, pk=None):
        card = assign_membership_card(
            self.get_object(),
            request.user,
            card_id=request.data.get('card_id'),
            card_number=request.data.get('card_number', ''),
            request=request,
        )
        return Response(MembershipCardSerializer(card).data)

    @action(detail=True, methods=['post'], permission_classes=[IsOperationsOrSuperAdmin])
    def verify(self, request, pk=None):
        profile = verify_customer(
            self.get_object(),
            request.user,
            card_number=request.data.get('card_number', ''),
            request=request,
        )
        return Response(CustomerProfileSerializer(profile).data)

    @action(detail=True, methods=['post'], permission_classes=[IsOperationsOrSuperAdmin])
    def reject(self, request, pk=None):
        profile = reject_customer(
            self.get_object(),
            request.user,
            reason=request.data.get('reason', 'Verification declined by admin.'),
            request=request,
        )
        return Response(CustomerProfileSerializer(profile).data)

    @action(detail=False, methods=['get'], permission_classes=[IsStaffUser])
    def pending_count(self, request):
        count = CustomerProfile.objects.filter(
            verification_status=CustomerProfile.VerificationStatus.PENDING
        ).count()
        return Response({'pending_count': count})

    @action(detail=False, methods=['get'], permission_classes=[IsStaffUser])
    def by_card(self, request):
        customer = lookup_customer_by_card(request.query_params.get('card_number'))
        return Response(CustomerProfileSerializer(customer).data)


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
        card = set_membership_card_status(
            self.get_object(),
            request.data.get('status'),
            request.user,
            request=request,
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
