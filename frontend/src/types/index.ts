export type UserRole = 'SUPER_ADMIN' | 'OPERATIONS_ADMIN' | 'STATION_OPERATOR' | 'CUSTOMER';

export interface User {
  id: number;
  username: string;
  email: string;
  first_name: string;
  last_name: string;
  full_name: string;
  phone: string;
  avatar?: string | null;
  role: UserRole;
  assigned_station: number | null;
  assigned_station_name?: string | null;
  is_active: boolean;
  date_joined: string;
  customer_profile_id?: number | null;
  customer_code?: string | null;
}

export interface MembershipCard {
  id: number;
  card_number: string;
  customer: number | null;
  customer_name?: string | null;
  customer_code?: string | null;
  status: 'ACTIVE' | 'BLOCKED' | 'EXPIRED' | 'UNASSIGNED';
  issued_at: string | null;
  expires_at: string | null;
  notes: string;
  created_at: string;
}

export interface CustomerProfile {
  id: number;
  user: User;
  customer_code: string;
  address: string;
  city: string;
  nid_number: string;
  vehicle_type: string;
  vehicle_model: string;
  emergency_contact: string;
  account_status: 'ACTIVE' | 'SUSPENDED' | 'DEACTIVATED';
  verification_status: 'PENDING' | 'VERIFIED' | 'REJECTED';
  verified_at?: string | null;
  notes: string;
  membership_cards: MembershipCard[];
  active_card: MembershipCard | null;
  active_subscription: {
    id: number;
    plan_id: number;
    plan_name: string;
    price_bdt: string;
    start_date: string;
    end_date: string;
    swaps_used: number;
    swap_limit: number | null;
    status: string;
    auto_renew: boolean;
  } | null;
  assigned_batteries: {
    id: number;
    battery_code: string;
    serial_number: string;
    model_name: string;
    voltage: string;
    capacity_ah: string;
    status: string;
    cycle_count: number;
  }[];
  total_swaps: number;
  created_at: string;
}

export interface Station {
  id: number;
  name: string;
  code: string;
  address: string;
  city: string;
  area: string;
  phone: string;
  email: string;
  latitude: string;
  longitude: string;
  operating_hours: string;
  capacity: number;
  status: 'ACTIVE' | 'MAINTENANCE' | 'INACTIVE';
  available_batteries_count: number;
  total_batteries_count: number;
  total_swaps_count: number;
}

export interface BatteryModel {
  id: number;
  name: string;
  manufacturer: string;
  chemistry: string;
  voltage: string;
  capacity_ah: string;
  capacity_kwh: string;
  weight_kg: string;
  cycle_life: number;
  compatible_vehicles: string;
  description: string;
  battery_count: number;
}

export interface Battery {
  id: number;
  battery_code: string;
  serial_number: string;
  model: number;
  model_name: string;
  voltage: string;
  capacity_ah: string;
  capacity_kwh: string;
  status: 'AVAILABLE' | 'ASSIGNED' | 'AT_STATION' | 'UNDER_MAINTENANCE' | 'INACTIVE';
  current_station: number | null;
  current_station_name: string | null;
  assigned_customer: number | null;
  assigned_customer_code: string | null;
  assigned_customer_name: string | null;
  cycle_count: number;
  condition_notes: string;
  last_maintenance_at: string | null;
  purchased_at: string | null;
  created_at: string;
}

export interface SubscriptionPlan {
  id: number;
  name: string;
  slug: string;
  description: string;
  price_bdt: string;
  duration_days: number;
  swap_limit: number | null;
  compatible_battery_models: number[];
  compatible_models_detail: BatteryModel[];
  features: string[];
  is_popular: boolean;
  is_active: boolean;
  active_subscribers_count: number;
}

export interface Subscription {
  id: number;
  customer: number;
  customer_code: string;
  customer_name: string;
  plan: number;
  plan_name: string;
  plan_price_bdt: string;
  swap_limit: number | null;
  status: 'ACTIVE' | 'EXPIRED' | 'CANCELLED' | 'PENDING';
  start_date: string;
  end_date: string;
  swaps_used: number;
  auto_renew: boolean;
  created_at: string;
}

export interface SwapTransaction {
  id: number;
  transaction_code: string;
  customer: number;
  customer_code: string;
  customer_name: string;
  station: number;
  station_name: string;
  station_code: string;
  returned_battery: number | null;
  returned_battery_code: string | null;
  issued_battery: number;
  issued_battery_code: string;
  issued_battery_model: string;
  subscription: number | null;
  processed_by_name: string;
  status: 'COMPLETED' | 'CANCELLED';
  notes: string;
  swap_time: string;
}

export interface Payment {
  id: number;
  payment_reference: string;
  customer: number;
  customer_code: string;
  customer_name: string;
  subscription: number | null;
  plan_name: string | null;
  amount_bdt: string;
  payment_method: 'BKASH' | 'NAGAD' | 'CARD' | 'CASH' | 'BANK_TRANSFER';
  status: 'PAID' | 'PENDING' | 'FAILED' | 'REFUNDED';
  paid_at: string | null;
  invoice_number: string | null;
  notes: string;
  created_at: string;
}

export interface Invoice {
  id: number;
  invoice_number: string;
  payment: number | null;
  payment_reference: string | null;
  payment_method: string | null;
  customer: number;
  customer_code: string;
  customer_name: string;
  plan_name: string | null;
  amount_bdt: string;
  tax_bdt: string;
  total_bdt: string;
  status: 'PAID' | 'UNPAID' | 'VOID';
  issued_at: string;
  due_date: string | null;
}

export interface MaintenanceRecord {
  id: number;
  battery: number;
  battery_code: string;
  station: number | null;
  station_name: string | null;
  maintenance_type: string;
  description: string;
  cost_bdt: string;
  status: 'OPEN' | 'IN_PROGRESS' | 'COMPLETED';
  performed_by_name: string | null;
  started_at: string;
  completed_at: string | null;
}

export interface Notification {
  id: number;
  title: string;
  message: string;
  notification_type: string;
  is_read: boolean;
  created_at: string;
}

export interface PaginatedResponse<T> {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
}

export interface CustomerAssignedBattery {
  id: number;
  battery_code: string;
  serial_number: string;
  model_name: string;
  voltage: string;
  capacity_ah: string;
  cycle_count: number;
  status: string;
}

export interface CustomerDashboardData {
  customer_code: string;
  city: string;
  account_status: string;
  verification_status: 'PENDING' | 'VERIFIED' | 'REJECTED';
  active_card: {
    id: number;
    card_number: string;
    status: string;
    issued_at: string | null;
    expires_at: string | null;
  } | null;
  active_subscription: {
    id: number;
    plan_id: number;
    plan_name: string;
    price_bdt: number;
    start_date: string;
    end_date: string;
    days_left: number | null;
    swaps_used: number;
    swap_limit: number | null;
    status: string;
  } | null;
  assigned_batteries: CustomerAssignedBattery[];
  total_swaps: number;
  unread_notifications: number;
  recent_swaps: SwapTransaction[];
  recent_payments: Payment[];
}

export interface AdminDashboardData {
  kpis: {
    total_customers: number;
    active_subscriptions: number;
    total_stations: number;
    active_stations: number;
    total_batteries: number;
    available_batteries: number;
    assigned_batteries: number;
    maintenance_batteries: number;
    total_swaps: number;
    total_revenue_bdt: number;
    pending_payments: number;
  };
  monthly_trends: { month: string; revenue: number; swaps: number }[];
  battery_breakdown: { status: string; count: number }[];
  recent_swaps: SwapTransaction[];
}

export interface StationInventoryData {
  station_id: number;
  station_name: string;
  batteries: {
    id: number;
    battery_code: string;
    serial_number: string;
    model_id: number;
    model_name: string;
    voltage: string;
    capacity_ah: string;
    status: string;
    cycle_count: number;
  }[];
}

export interface BatteryAssignmentEntry {
  id: number;
  battery: number;
  battery_code: string;
  assignment_type: string;
  customer: number | null;
  customer_code: string | null;
  station: number | null;
  station_name: string | null;
  assigned_by_name: string | null;
  notes: string;
  created_at: string;
}

export interface BatteryHistoryData {
  assignments: BatteryAssignmentEntry[];
  maintenance: MaintenanceRecord[];
}

export interface RevenueReportData {
  total_revenue_bdt: number;
  by_method: { payment_method: string; total: number; count: number }[];
  by_status: { status: string; total: number; count: number }[];
}

export interface AuditLogEntry {
  id: number;
  actor: number | null;
  actor_name: string;
  action: string;
  entity_type: string;
  entity_id: string;
  created_at: string;
}
