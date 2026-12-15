import React, { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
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
  Settings,
  BadgeCheck,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { EnergyLogo } from '../components/EnergyLogo';

export const DashboardLayout: React.FC<{ mode: 'customer' | 'admin' }> = ({ mode }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const customerNav = [
    { to: '/customer', label: 'Overview', icon: LayoutDashboard, end: true },
    { to: '/customer/plans', label: 'Plans and renewal', icon: CreditCard },
    { to: '/customer/stations', label: 'Nearby stations', icon: MapPin },
    { to: '/customer/swaps', label: 'Swap history', icon: Repeat },
    { to: '/customer/payments', label: 'Payments and invoices', icon: Receipt },
    { to: '/customer/notifications', label: 'Notifications', icon: Bell },
    { to: '/customer/support', label: 'Guide and support', icon: HelpCircle },
    { to: '/customer/profile', label: 'Account settings', icon: UserCheck },
  ];

  const adminNav = [
    { to: '/admin', label: 'Overview', icon: LayoutDashboard, end: true },
    { to: '/admin/swaps', label: 'Swap transactions', icon: Repeat },
    { to: '/admin/stations', label: 'Stations', icon: MapPin },
    { to: '/admin/batteries', label: 'Batteries', icon: Battery },
    { to: '/admin/customers', label: 'Customers', icon: Users },
    { to: '/admin/cards', label: 'Membership cards', icon: ShieldCheck },
    { to: '/admin/subscriptions', label: 'Plans and subscriptions', icon: CreditCard },
    { to: '/admin/payments', label: 'Payments and revenue', icon: Receipt },
    ...(user?.role === 'SUPER_ADMIN' || user?.role === 'OPERATIONS_ADMIN'
      ? [{ to: '/admin/staff', label: 'Staff and roles', icon: Wrench }]
      : []),
    ...(user?.role === 'SUPER_ADMIN' || user?.role === 'OPERATIONS_ADMIN'
      ? [{ to: '/admin/verification', label: 'Customer verification', icon: BadgeCheck }]
      : []),
    { to: '/admin/settings', label: 'Settings', icon: Settings },
  ];

  const navItems = mode === 'admin' ? adminNav : customerNav;

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const roleLabel = (user?.role || '')
    .replace(/_/g, ' ')
    .toLowerCase()
    .replace(/^\w/, (c) => c.toUpperCase());

  const SidebarContent = () => (
    <div className="flex flex-col h-full bg-[#0F0F10] text-[#EDEDED] border-r border-white/8">
      <div className="h-14 px-4 border-b border-white/8 flex items-center justify-between">
        <Link to="/" className="flex items-center">
          <EnergyLogo theme="dark" size="sm" />
        </Link>
        <button onClick={() => setSidebarOpen(false)} className="lg:hidden text-[#85858B] hover:text-[#EDEDED]">
          <X className="w-4 h-4" strokeWidth={1.5} />
        </button>
      </div>

      <div className="px-4 pt-5 pb-2">
        <p className="text-xs text-[#85858B]">
          {mode === 'admin' ? 'Operations' : 'Member portal'}
        </p>
      </div>

      <nav className="flex-1 px-2.5 space-y-0.5 overflow-y-auto">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-2.5 h-9 px-3 rounded-lg text-sm transition-colors duration-150 ${
                  isActive
                    ? 'bg-[#232325] text-[#EDEDED] font-medium shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]'
                    : 'text-[#A1A1A6] hover:bg-[#19191B] hover:text-[#EDEDED]'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <Icon
                    className={`w-4 h-4 shrink-0 ${isActive ? 'text-[#A3E635]' : 'text-[#85858B]'}`}
                    strokeWidth={1.5}
                  />
                  <span className="truncate">{item.label}</span>
                </>
              )}
            </NavLink>
          );
        })}
      </nav>

      <div className="p-3 border-t border-white/8 space-y-2.5">
        <div className="px-2.5 py-2 rounded-lg bg-[#19191B] border border-white/6 flex items-center gap-2.5">
          {user?.avatar && (
            <img
              src={user.avatar}
              alt={user.full_name || user.username}
              className="w-7 h-7 rounded-md object-cover shrink-0 border border-white/10"
            />
          )}
          <div className="min-w-0">
            <p className="text-xs font-medium text-[#EDEDED] truncate">{user?.full_name || user?.username}</p>
            <p className="text-xs text-[#85858B] mt-0.5">{roleLabel}</p>
          </div>
        </div>
        <div className="flex gap-1.5">
          <Link
            to="/"
            className="flex-1 flex items-center justify-center gap-1.5 h-8 rounded-lg bg-[#19191B] border border-white/8 text-xs text-[#A1A1A6] hover:text-[#EDEDED] transition-colors duration-150"
          >
            <Home className="w-3.5 h-3.5" strokeWidth={1.5} /> Website
          </Link>
          <button
            onClick={handleLogout}
            className="flex-1 flex items-center justify-center gap-1.5 h-8 rounded-lg bg-[#19191B] border border-white/8 text-xs text-[#A1A1A6] hover:text-[#E5484D] transition-colors duration-150"
          >
            <LogOut className="w-3.5 h-3.5" strokeWidth={1.5} /> Sign out
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[#FAFAFA] text-[#171717]">
      <aside className="hidden lg:block w-64 shrink-0 sticky top-0 h-screen">
        <SidebarContent />
      </aside>

      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="w-64 h-full">
            <SidebarContent />
          </div>
          <div className="flex-1 bg-black/40" onClick={() => setSidebarOpen(false)} />
        </div>
      )}

      <div className="flex-1 flex flex-col min-w-0 overflow-x-hidden">
        <header className="h-14 bg-white border-b border-[#171717]/8 px-4 sm:px-6 flex items-center justify-between sticky top-0 z-30">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-1.5 rounded-lg text-[#525252] hover:bg-[#F4F4F5]"
            >
              <Menu className="w-4 h-4" strokeWidth={1.5} />
            </button>
            <span className="text-sm font-medium text-[#525252]">
              {mode === 'admin' ? 'Operations console' : 'Customer portal'}
            </span>
          </div>
          <div className="flex items-center gap-3 text-xs text-[#737373]">
            {user?.assigned_station_name && (
              <span className="font-mono px-2.5 py-1 rounded-md bg-[#F4F4F5] border border-[#171717]/8 text-[#171717]">
                {user.assigned_station_name}
              </span>
            )}
            <span className="hidden sm:inline">{user?.email}</span>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-5 lg:p-6 max-w-[1440px] w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
};
