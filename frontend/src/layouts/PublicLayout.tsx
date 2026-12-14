import React, { useState } from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import { ArrowRight, BatteryCharging, Menu, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const navLinks = [
  { to: '/', label: 'Home' },
  { to: '/how-it-works', label: 'How it works' },
  { to: '/stations', label: 'Stations' },
  { to: '/pricing', label: 'Pricing' },
  { to: '/contact', label: 'Contact' },
];

export const PublicLayout: React.FC = () => {
  const { user, isStaff } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  const dashboardPath = isStaff ? '/admin' : '/customer';

  return (
    <div className="min-h-screen flex flex-col bg-[#FAFAFA] text-[#171717]">
      <header className="sticky top-0 z-40 bg-[#FAFAFA]/90 backdrop-blur-md border-b border-[#171717]/8">
        <div className="max-w-[1280px] mx-auto px-6 h-16 flex items-center justify-between gap-6">
          <Link to="/" className="flex items-center gap-2.5 shrink-0">
            <div className="w-8 h-8 rounded-lg bg-[#0F3D2E] flex items-center justify-center text-[#A3E635]">
              <BatteryCharging className="w-[18px] h-[18px]" strokeWidth={1.5} />
            </div>
            <span className="font-medium text-base tracking-tight text-[#171717]">
              Energy BD
            </span>
          </Link>

          <nav className="hidden lg:flex items-center gap-0.5 p-1 rounded-xl bg-[#F4F4F5] border border-[#171717]/8">
            {navLinks.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  `px-3.5 h-8 inline-flex items-center rounded-lg text-[13px] transition-colors duration-150 ${
                    isActive
                      ? 'bg-white text-[#171717] font-medium shadow-[0_1px_2px_rgba(0,0,0,0.06)]'
                      : 'text-[#525252] hover:text-[#171717]'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="hidden lg:flex items-center gap-2.5 shrink-0">
            {user ? (
              <Link
                to={dashboardPath}
                className="px-4 h-9 inline-flex items-center gap-1.5 rounded-lg bg-[#0F3D2E] text-white text-[13px] font-medium hover:bg-[#165B44] shadow-[inset_0_1px_0_rgba(255,255,255,0.14),0_1px_2px_rgba(0,0,0,0.08)] active:scale-[0.98] transition-[background-color,transform] duration-150 ease-unslop"
              >
                Open portal <ArrowRight className="w-3.5 h-3.5 text-[#A3E635]" strokeWidth={1.5} />
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  className="px-3.5 h-9 inline-flex items-center rounded-lg border border-[#171717]/10 bg-white text-[13px] font-medium text-[#171717] hover:bg-[#F4F4F5] shadow-[0_1px_2px_rgba(0,0,0,0.04)] active:scale-[0.98] transition-[background-color,transform] duration-150 ease-unslop"
                >
                  Sign in
                </Link>
                <Link
                  to="/register"
                  className="px-4 h-9 inline-flex items-center gap-1.5 rounded-lg bg-[#0F3D2E] text-white text-[13px] font-medium hover:bg-[#165B44] shadow-[inset_0_1px_0_rgba(255,255,255,0.14),0_1px_2px_rgba(0,0,0,0.08)] active:scale-[0.98] transition-[background-color,transform] duration-150 ease-unslop"
                >
                  Get membership <ArrowRight className="w-3.5 h-3.5 text-[#A3E635]" strokeWidth={1.5} />
                </Link>
              </>
            )}
          </div>

          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="lg:hidden p-2 rounded-lg text-[#525252] hover:bg-[#F4F4F5]"
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X className="w-[18px] h-[18px]" strokeWidth={1.5} /> : <Menu className="w-[18px] h-[18px]" strokeWidth={1.5} />}
          </button>
        </div>

        {mobileOpen && (
          <div className="lg:hidden border-t border-[#171717]/8 bg-white px-6 py-4 space-y-1">
            {navLinks.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `block px-3 py-2 rounded-lg text-sm ${
                    isActive ? 'bg-[#F4F4F5] text-[#171717] font-medium' : 'text-[#525252]'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
            <div className="pt-3 mt-2 border-t border-[#171717]/8 flex flex-col gap-2">
              {user ? (
                <Link
                  to={dashboardPath}
                  onClick={() => setMobileOpen(false)}
                  className="w-full text-center py-2.5 rounded-lg bg-[#0F3D2E] text-white text-sm font-medium"
                >
                  Open portal
                </Link>
              ) : (
                <>
                  <Link
                    to="/login"
                    onClick={() => setMobileOpen(false)}
                    className="w-full text-center py-2.5 rounded-lg border border-[#171717]/10 text-sm font-medium text-[#171717]"
                  >
                    Sign in
                  </Link>
                  <Link
                    to="/register"
                    onClick={() => setMobileOpen(false)}
                    className="w-full text-center py-2.5 rounded-lg bg-[#0F3D2E] text-white text-sm font-medium"
                  >
                    Get membership
                  </Link>
                </>
              )}
            </div>
          </div>
        )}
      </header>

      <main className="flex-1">
        <Outlet />
      </main>

      <footer className="bg-[#141415] text-[#A1A1A6] border-t border-white/8">
        <div className="max-w-[1280px] mx-auto px-6 py-16 grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="space-y-3">
            <div className="flex items-center gap-2.5">
              <div className="w-7 h-7 rounded-lg bg-[#0F3D2E] flex items-center justify-center text-[#A3E635]">
                <BatteryCharging className="w-4 h-4" strokeWidth={1.5} />
              </div>
              <span className="font-medium text-base text-[#EDEDED]">Energy BD</span>
            </div>
            <p className="text-sm text-[#85858B] leading-relaxed">
              Battery-sharing and station-swapping network for electric three-wheelers and delivery fleets across Bangladesh.
            </p>
          </div>
          <div>
            <h4 className="text-[#EDEDED] font-medium text-sm mb-3">Company</h4>
            <ul className="space-y-2 text-sm">
              <li><Link to="/about" className="hover:text-[#EDEDED] transition-colors duration-150">About us</Link></li>
              <li><Link to="/how-it-works" className="hover:text-[#EDEDED] transition-colors duration-150">How it works</Link></li>
              <li><Link to="/technology" className="hover:text-[#EDEDED] transition-colors duration-150">Battery technology</Link></li>
              <li><Link to="/stations" className="hover:text-[#EDEDED] transition-colors duration-150">Swapping stations</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="text-[#EDEDED] font-medium text-sm mb-3">Subscriptions</h4>
            <ul className="space-y-2 text-sm">
              <li><Link to="/pricing" className="hover:text-[#EDEDED] transition-colors duration-150">Pricing plans</Link></li>
              <li><Link to="/faq" className="hover:text-[#EDEDED] transition-colors duration-150">FAQ</Link></li>
              <li><Link to="/register" className="hover:text-[#EDEDED] transition-colors duration-150">Register</Link></li>
              <li><Link to="/contact" className="hover:text-[#EDEDED] transition-colors duration-150">Contact support</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="text-[#EDEDED] font-medium text-sm mb-3">Dhaka headquarters</h4>
            <p className="text-sm text-[#85858B] leading-relaxed">
              Plot 14, Toyenbee Circular Road<br />
              Motijheel, Dhaka 1000, Bangladesh<br />
              <span className="font-mono text-xs text-[#A1A1A6]">+880 1711-000100</span><br />
              support@energybd.com
            </p>
          </div>
        </div>
        <div className="border-t border-white/8 py-5 text-center text-xs text-[#85858B]">
          Energy BD Ltd. All rights reserved.
        </div>
      </footer>
    </div>
  );
};
