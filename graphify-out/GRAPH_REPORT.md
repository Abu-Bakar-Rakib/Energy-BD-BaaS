# Graph Report - Energy Battery BD  (2026-12-14)

## Corpus Check
- cluster-only mode — file stats not available

## Summary
- 522 nodes · 1295 edges · 40 communities (23 shown, 17 thin omitted)
- Extraction: 90% EXTRACTED · 10% INFERRED · 0% AMBIGUOUS · INFERRED: 129 edges (avg confidence: 0.95)
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- App.tsx
- package.json
- log_audit
- environment
- batteries/views.py
- operations/views.py
- Payment
- compilerOptions
- SwapTransaction
- django_apps
- django_db
- notify_user
- accounts/views.py
- operations/tests.py
- subscriptions/views.py
- settings.py
- IsOperationsOrSuperAdmin
- CustomerProfileSerializer
- UserViewSet
- urls.py
- SubscriptionViewSet
- CustomerProfile
- NotificationViewSet
- MembershipCard

## God Nodes (most connected - your core abstractions)
1. `App()` - 33 edges
2. `LoadingSpinner()` - 33 edges
3. `StatusBadge()` - 29 edges
4. `log_audit()` - 27 edges
5. `IsOperationsOrSuperAdmin` - 24 edges
6. `react` - 23 edges
7. `CustomerProfile` - 22 edges
8. `Modal()` - 21 edges
9. `Notification` - 19 edges
10. `lucide-react` - 19 edges

## Surprising Connections (you probably didn't know these)
- `AuditLogSerializer` --uses--> `AuditLog`  [INFERRED]
  backend/apps/accounts/serializers.py → backend/apps/accounts/models.py
- `AuditLogViewSet` --uses--> `AuditLogSerializer`  [INFERRED]
  backend/apps/accounts/views.py → backend/apps/accounts/serializers.py
- `MembershipCardSerializer` --uses--> `MembershipCard`  [INFERRED]
  backend/apps/accounts/serializers.py → backend/apps/accounts/models.py
- `CustomerProfileViewSet` --uses--> `CustomerProfile`  [INFERRED]
  backend/apps/accounts/views.py → backend/apps/accounts/models.py
- `CustomerProfileViewSet` --uses--> `MembershipCard`  [INFERRED]
  backend/apps/accounts/views.py → backend/apps/accounts/models.py

## Import Cycles
- None detected.

## Communities (40 total, 17 thin omitted)

### Community 0 - "App.tsx"
Cohesion: 0.11
Nodes (68): App(), ProtectedRoute(), queryClient, stationIcon, StationMap(), StationMapProps, ConfirmDialog(), LoadingSpinner() (+60 more)

### Community 1 - "package.json"
Cohesion: 0.07
Nodes (40): dependencies, axios@^1.22.0, leaflet@^1.9.4, lucide-react@^1.91.0, react@^19.3.1, react-dom@^19.3.1, react-leaflet@^5.0.0, react-router-dom@^7.18.7 (+32 more)

### Community 2 - "log_audit"
Cohesion: 0.08
Nodes (13): get_client_ip(), log_audit(), BatteryAssignmentSerializer, Meta, BatterySerializer, Meta, MaintenanceRecordSerializer, Meta (+5 more)

### Community 3 - "environment"
Cohesion: 0.06
Nodes (33): build, depends_on, environment, ports, environment, image, ports, volumes (+25 more)

### Community 4 - "batteries/views.py"
Cohesion: 0.14
Nodes (12): BatteryAssignment, AssignmentType, Meta, BatteryModel, Meta, MaintenanceRecord, Meta, Status (+4 more)

### Community 5 - "operations/views.py"
Cohesion: 0.18
Nodes (5): IsStaffUser, SwapTransactionViewSet, Station, Meta, Status

### Community 6 - "Payment"
Cohesion: 0.14
Nodes (10): Invoice, Meta, Status, Payment, Meta, Method, Status, InvoiceSerializer (+2 more)

### Community 7 - "compilerOptions"
Cohesion: 0.11
Nodes (17): compilerOptions, allowImportingTsExtensions, isolatedModules, jsx, lib, module, moduleDetection, moduleResolution (+9 more)

### Community 8 - "SwapTransaction"
Cohesion: 0.15
Nodes (9): SwapTransaction, Meta, Status, PaymentSerializer, Meta, SwapTransactionSerializer, Meta, AdminDashboardStatsView (+1 more)

### Community 9 - "django_apps"
Cohesion: 0.12
Nodes (5): AccountsConfig, BatteriesConfig, OperationsConfig, StationsConfig, SubscriptionsConfig

### Community 10 - "django_db"
Cohesion: 0.17
Nodes (5): Migration, Migration, Migration, Migration, Migration

### Community 11 - "notify_user"
Cohesion: 0.19
Nodes (7): AuditLogSerializer, Meta, MembershipCardSerializer, Meta, notify_user(), CustomerProfileViewSet, MembershipCardViewSet

### Community 12 - "accounts/views.py"
Cohesion: 0.23
Nodes (5): AuditLog, Meta, Notification, Meta, Type

### Community 13 - "operations/tests.py"
Cohesion: 0.16
Nodes (6): Battery, Meta, Status, api_client(), setup_data(), test_valid_swap_transaction_updates_state()

### Community 14 - "subscriptions/views.py"
Cohesion: 0.23
Nodes (8): Subscription, Meta, Status, SubscriptionPlan, Meta, SubscriptionPlanSerializer, Meta, SubscriptionPlanViewSet

### Community 16 - "IsOperationsOrSuperAdmin"
Cohesion: 0.16
Nodes (3): IsAdminOrReadOnly, IsOperationsOrSuperAdmin, PaymentViewSet

### Community 17 - "CustomerProfileSerializer"
Cohesion: 0.21
Nodes (6): CustomerProfileSerializer, Meta, UserSerializer, Meta, MeView, RegisterView

### Community 18 - "UserViewSet"
Cohesion: 0.17
Nodes (7): User, Meta, Role, IsSuperAdmin, UserCreateSerializer, Meta, UserViewSet

### Community 19 - "urls.py"
Cohesion: 0.18
Nodes (3): CustomTokenObtainPairSerializer, AuditLogViewSet, CustomTokenObtainPairView

### Community 20 - "SubscriptionViewSet"
Cohesion: 0.29
Nodes (3): SubscriptionSerializer, Meta, SubscriptionViewSet

### Community 21 - "CustomerProfile"
Cohesion: 0.20
Nodes (4): CustomerProfile, AccountStatus, Meta, RegisterSerializer

### Community 23 - "NotificationViewSet"
Cohesion: 0.47
Nodes (3): NotificationSerializer, Meta, NotificationViewSet

### Community 24 - "MembershipCard"
Cohesion: 0.40
Nodes (3): MembershipCard, Meta, Status

## Knowledge Gaps
- **17 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `log_audit()` connect `log_audit` to `batteries/views.py`, `operations/views.py`, `notify_user`, `accounts/views.py`, `subscriptions/views.py`, `CustomerProfileSerializer`, `SubscriptionViewSet`?**
  _High betweenness centrality (0.031) - this node is a cross-community bridge._
- **Are the 10 inferred relationships involving `IsOperationsOrSuperAdmin` (e.g. with `AuditLogViewSet` and `CustomerProfileViewSet`) actually correct?**
  _`IsOperationsOrSuperAdmin` has 10 INFERRED edges - model-reasoned connections that need verification._
- **Should `App.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.1051122790253225 - nodes in this community are weakly interconnected._
- **Why does `CustomerProfile` connect `CustomerProfile` to `log_audit`, `batteries/views.py`, `operations/views.py`, `SwapTransaction`, `notify_user`, `accounts/views.py`, `operations/tests.py`, `subscriptions/views.py`, `CustomerProfileSerializer`, `UserViewSet`, `SubscriptionViewSet`?**
  _High betweenness centrality (0.024) - this node is a cross-community bridge._
- **Should `package.json` be split into smaller, more focused modules?**
  _Cohesion score 0.06504065040650407 - nodes in this community are weakly interconnected._
- **Why does `IsOperationsOrSuperAdmin` connect `IsOperationsOrSuperAdmin` to `log_audit`, `batteries/views.py`, `operations/views.py`, `notify_user`, `accounts/views.py`, `subscriptions/views.py`, `UserViewSet`, `urls.py`, `SubscriptionViewSet`?**
  _High betweenness centrality (0.020) - this node is a cross-community bridge._
- **Should `log_audit` be split into smaller, more focused modules?**
  _Cohesion score 0.0796221322537112 - nodes in this community are weakly interconnected._