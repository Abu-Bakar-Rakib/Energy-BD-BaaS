from django.contrib.auth import get_user_model
from django.contrib.auth.password_validation import validate_password
from django.core.exceptions import ValidationError as DjangoValidationError
from django.db import transaction
from django.utils import timezone
from rest_framework import serializers
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer

from .models import AuditLog, CustomerProfile, MembershipCard, Notification

User = get_user_model()


class UserSerializer(serializers.ModelSerializer):
    assigned_station_name = serializers.CharField(source='assigned_station.name', read_only=True)
    full_name = serializers.SerializerMethodField()

    class Meta:
        model = User
        fields = [
            'id', 'username', 'email', 'first_name', 'last_name', 'full_name',
            'phone', 'avatar', 'role', 'assigned_station', 'assigned_station_name',
            'is_active', 'date_joined',
        ]
        read_only_fields = ['id', 'date_joined']

    def get_full_name(self, obj):
        return obj.get_full_name() or obj.username


class UserCreateSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, min_length=6)

    class Meta:
        model = User
        fields = [
            'id', 'username', 'email', 'password', 'first_name', 'last_name',
            'phone', 'role', 'assigned_station', 'is_active',
        ]

    def validate_role(self, value):
        if value == User.Role.SUPER_ADMIN and User.objects.filter(role=User.Role.SUPER_ADMIN).exists():
            raise serializers.ValidationError('Only one Super Admin account is allowed in the system.')
        return value

    def create(self, validated_data):
        password = validated_data.pop('password')
        user = User(**validated_data)
        user.set_password(password)
        user.save()
        if user.role == User.Role.CUSTOMER:
            CustomerProfile.objects.get_or_create(user=user)
        return user


class RegisterSerializer(serializers.Serializer):
    username = serializers.CharField(max_length=150)
    email = serializers.EmailField()
    password = serializers.CharField(write_only=True, min_length=6)
    first_name = serializers.CharField(max_length=150)
    last_name = serializers.CharField(max_length=150, required=False, allow_blank=True)
    phone = serializers.CharField(max_length=25)
    address = serializers.CharField(required=False, allow_blank=True)
    city = serializers.CharField(max_length=80, required=False, default='Dhaka')
    nid_number = serializers.CharField(max_length=30, required=False, allow_blank=True)
    vehicle_type = serializers.CharField(max_length=80, required=False, default='Electric Three-Wheeler (Easybike)')
    vehicle_model = serializers.CharField(max_length=100, required=False, allow_blank=True)

    def validate_username(self, value):
        if User.objects.filter(username__iexact=value).exists():
            raise serializers.ValidationError('This username is already taken.')
        return value

    def validate_email(self, value):
        if User.objects.filter(email__iexact=value).exists():
            raise serializers.ValidationError('An account with this email already exists.')
        return value

    def validate_password(self, value):
        try:
            validate_password(value)
        except DjangoValidationError as exc:
            raise serializers.ValidationError(list(exc.messages))
        return value

    @transaction.atomic
    def validate_role(self, value):
        if value == User.Role.SUPER_ADMIN and User.objects.filter(role=User.Role.SUPER_ADMIN).exists():
            raise serializers.ValidationError('Only one Super Admin account is allowed in the system.')
        return value

    def create(self, validated_data):
        user = User.objects.create_user(
            username=validated_data['username'],
            email=validated_data['email'],
            password=validated_data['password'],
            first_name=validated_data['first_name'],
            last_name=validated_data.get('last_name', ''),
            phone=validated_data['phone'],
            role=User.Role.CUSTOMER,
        )
        profile = CustomerProfile.objects.create(
            user=user,
            address=validated_data.get('address', ''),
            city=validated_data.get('city', 'Dhaka'),
            nid_number=validated_data.get('nid_number', ''),
            vehicle_type=validated_data.get('vehicle_type', 'Electric Three-Wheeler (Easybike)'),
            vehicle_model=validated_data.get('vehicle_model', ''),
        )
        Notification.objects.create(
            user=user,
            title='Welcome to Energy BD!',
            message='Your Energy BD account has been created. Subscribe to a plan and collect your membership card to start swapping batteries.',
            notification_type=Notification.Type.INFO,
        )
        return user, profile


class CustomTokenObtainPairSerializer(TokenObtainPairSerializer):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        self.fields[self.username_field].required = False
        self.fields['email'] = serializers.EmailField(required=False)

    def validate(self, attrs):
        email = attrs.get('email')
        username = attrs.get(self.username_field)
        if email and not username:
            matched = User.objects.filter(email__iexact=email.strip()).first()
            if not matched:
                raise serializers.ValidationError({'detail': 'No active account found with the given email and password.'})
            attrs[self.username_field] = matched.username
        if not attrs.get(self.username_field):
            raise serializers.ValidationError({'email': 'Email is required.'})
        data = super().validate(attrs)
        user_data = UserSerializer(self.user).data
        profile = getattr(self.user, 'customer_profile', None)
        user_data['customer_profile_id'] = profile.id if profile else None
        user_data['customer_code'] = profile.customer_code if profile else None
        data['user'] = user_data
        return data


class MembershipCardSerializer(serializers.ModelSerializer):
    customer_name = serializers.SerializerMethodField()
    customer_code = serializers.CharField(source='customer.customer_code', read_only=True)

    class Meta:
        model = MembershipCard
        fields = [
            'id', 'card_number', 'customer', 'customer_name', 'customer_code',
            'status', 'issued_at', 'expires_at', 'notes', 'created_at', 'updated_at',
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']
        extra_kwargs = {
            'card_number': {'required': False, 'allow_blank': True},
        }

    def get_customer_name(self, obj):
        if obj.customer:
            return obj.customer.user.get_full_name() or obj.customer.user.username
        return None


class CustomerProfileSerializer(serializers.ModelSerializer):
    user = UserSerializer(read_only=True)
    membership_cards = MembershipCardSerializer(many=True, read_only=True)
    active_card = serializers.SerializerMethodField()
    active_subscription = serializers.SerializerMethodField()
    assigned_batteries = serializers.SerializerMethodField()
    total_swaps = serializers.SerializerMethodField()

    class Meta:
        model = CustomerProfile
        fields = [
            'id', 'user', 'customer_code', 'address', 'city', 'nid_number',
            'vehicle_type', 'vehicle_model', 'emergency_contact', 'account_status',
            'verification_status', 'verified_at',
            'notes', 'membership_cards', 'active_card', 'active_subscription',
            'assigned_batteries', 'total_swaps', 'created_at', 'updated_at',
        ]
        read_only_fields = ['id', 'customer_code', 'verified_at', 'created_at', 'updated_at']

    def get_active_card(self, obj):
        card = obj.membership_cards.filter(status=MembershipCard.Status.ACTIVE).first()
        if not card:
            card = obj.membership_cards.first()
        return MembershipCardSerializer(card).data if card else None

    def get_active_subscription(self, obj):
        sub = obj.subscriptions.filter(status='ACTIVE').select_related('plan').first()
        if not sub:
            return None
        return {
            'id': sub.id,
            'plan_id': sub.plan_id,
            'plan_name': sub.plan.name,
            'price_bdt': str(sub.plan.price_bdt),
            'start_date': sub.start_date,
            'end_date': sub.end_date,
            'swaps_used': sub.swaps_used,
            'swap_limit': sub.plan.swap_limit,
            'status': sub.status,
            'auto_renew': sub.auto_renew,
        }

    def get_assigned_batteries(self, obj):
        return [
            {
                'id': b.id,
                'battery_code': b.battery_code,
                'serial_number': b.serial_number,
                'model_name': b.model.name,
                'voltage': str(b.model.voltage),
                'capacity_ah': str(b.model.capacity_ah),
                'status': b.status,
                'cycle_count': b.cycle_count,
            }
            for b in obj.assigned_batteries.select_related('model').all()
        ]

    def get_total_swaps(self, obj):
        return obj.swap_transactions.count()


class NotificationSerializer(serializers.ModelSerializer):
    class Meta:
        model = Notification
        fields = ['id', 'user', 'title', 'message', 'notification_type', 'is_read', 'created_at']
        read_only_fields = ['id', 'user', 'created_at']


class AuditLogSerializer(serializers.ModelSerializer):
    actor_name = serializers.SerializerMethodField()

    class Meta:
        model = AuditLog
        fields = ['id', 'actor', 'actor_name', 'action', 'entity_type', 'entity_id', 'details', 'ip_address', 'created_at']

    def get_actor_name(self, obj):
        if obj.actor:
            return obj.actor.get_full_name() or obj.actor.username
        return 'System'
