import React, { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  BatteryCharging,
  LayoutDashboard,
  MapPin,
  Battery,
  Users,
  CreditCard,
  Repeat,
  Receipt,
  Bell,
  HelpCircle,
  LogOut,
  Menu,
  X,
  ShieldCheck,
  Wrench,
  UserCheck,
  Home,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export const DashboardLayout: React.FC<{ mode: 'customer' | 'admin' }> = ({ mode }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const customerNav = [
    { to: '/customer', label: 'Overview', icon: LayoutDashboard, end: true },
    { to: '/customer/plans', label: 'Plans & Renewal', icon: CreditCard },
    { to: '/customer/stations', label: 'Nearby Stations', icon: MapPin },
    { to: '/customer/swaps', label: 'Swap History', icon: Repeat },
    { to: '/customer/payments', label: 'Payments & Invoices', icon: Receipt },
    { to: '/customer/notifications', label: 'Notifications', icon: Bell },
    { to: '/customer/support', label: 'Guide & Support', icon: HelpCircle },
    { to: '/customer/profile', label: 'Account Settings', icon: UserCheck },
  ];

  const adminNav = [
    { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
    { to: '/admin/swaps', label: 'Swap Transactions', icon: Repeat },
    { to: '/admin/stations', label: 'Stations', icon: MapPin },
    { to: '/admin/batteries', label: 'Batteries & Maintenance', icon: Battery },
    { to: '/admin/customers', label: 'Customers', icon: Users },
    { to: '/admin/cards', label: 'Membership Cards', icon: ShieldCheck },
    { to: '/admin/subscriptions', label: 'Plans & Subscriptions', icon: CreditCard },
    { to: '/admin/payments', label: 'Payments & Revenue', icon: Receipt },
    ...(user?.role === 'SUPER_ADMIN' || user?.role === 'OPERATIONS_ADMIN'
      ? [{ to: '/admin/staff', label: 'Staff & Roles', icon: Wrench }]
      : []),
  ];

  const navItems = mode === 'admin' ? adminNav : customerNav;

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const SidebarContent = () => (
    <div className="flex flex-col h-full bg-[#0F3D2E] text-white">
      <div className="p-5 border-b border-white/10 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-[#A3E635] flex items-center justify-center text-[#0F3D2E]">
            <BatteryCharging className="w-5 h-5" />
          </div>
          <div>
            <span className="font-display font-extrabold text-base tracking-tight">ENERGY BD</span>
            <p className="text-[10px] uppercase tracking-widest text-[#A3E635]">
              {mode === 'admin' ? 'Operations Portal' : 'Member Portal'}
            </p>
          </div>
        </Link>
        <button onClick={() => setSidebarOpen(false)} className="lg:hidden text-white/70 hover:text-white">
          <X className="w-5 h-5" />
        </button>
      </div>

      <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-[#A3E635] text-[#0F3D2E] font-bold shadow-xs'
                    : 'text-emerald-100/80 hover:bg-white/10 hover:text-white'
                }`
              }
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      <div className="p-4 border-t border-white/10 space-y-3">
        <div className="px-3 py-2 rounded-xl bg-white/5">
          <p className="text-xs font-semibold text-white truncate">{user?.full_name || user?.username}</p>
          <p className="text-[11px] text-[#A3E635] font-medium">{user?.role?.replace(/_/g, ' ')}</p>
        </div>
        <div className="flex gap-2">
          <Link
            to="/"
            className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl bg-white/10 text-xs font-medium hover:bg-white/20 transition-colors"
          >
            <Home className="w-3.5 h-3.5" /> Website
          </Link>
          <button
            onClick={handleLogout}
            className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl bg-rose-500/20 text-rose-200 text-xs font-medium hover:bg-rose-500/30 transition-colors"
          >
            <LogOut className="w-3.5 h-3.5" /> Sign Out
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[#F8FAF9]">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 sticky top-0 h-screen">
        <SidebarContent />
      </aside>

      {/* Mobile Sidebar */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="w-64 h-full">
            <SidebarContent />
          </div>
          <div className="flex-1 bg-black/50" onClick={() => setSidebarOpen(false)} />
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-14 bg-white border-b border-slate-200/80 px-4 sm:px-6 flex items-center justify-between sticky top-0 z-30">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-lg text-slate-600 hover:bg-slate-100"
            >
              <Menu className="w-5 h-5" />
            </button>
            <h2 className="text-sm font-semibold text-slate-700">
              {mode === 'admin' ? 'Energy BD Operations & Management' : 'Energy BD Customer Portal'}
            </h2>
          </div>
          <div className="flex items-center gap-3 text-xs text-slate-500">
            {user?.assigned_station_name && (
              <span className="px-2.5 py-1 rounded-full bg-[#E6F4EF] text-[#0F3D2E] font-semibold">
                Station: {user.assigned_station_name}
              </span>
            )}
            <span className="hidden sm:inline font-medium text-slate-700">{user?.email}</span>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
};
