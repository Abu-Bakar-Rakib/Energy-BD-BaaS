import React, { useState } from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import { BatteryCharging, Menu, X, ArrowRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const navLinks = [
  { to: '/', label: 'Home' },
  { to: '/about', label: 'About Us' },
  { to: '/how-it-works', label: 'How It Works' },
  { to: '/technology', label: 'Battery Tech' },
  { to: '/stations', label: 'Our Stations' },
  { to: '/pricing', label: 'Pricing' },
  { to: '/faq', label: 'FAQ' },
  { to: '/contact', label: 'Contact' },
];

export const PublicLayout: React.FC = () => {
  const { user, isStaff } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  const dashboardPath = isStaff ? '/admin' : '/customer';

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAF9]">
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2.5 group">
            <div className="w-10 h-10 rounded-xl bg-[#0F3D2E] flex items-center justify-center text-[#A3E635] shadow-sm group-hover:scale-105 transition-transform">
              <BatteryCharging className="w-6 h-6" />
            </div>
            <div>
              <span className="font-display font-extrabold text-lg tracking-tight text-[#0F3D2E]">
                ENERGY <span className="text-[#65A30D]">BD</span>
              </span>
              <p className="text-[10px] font-semibold uppercase tracking-widest text-slate-400 -mt-1">
                Battery Sharing Network
              </p>
            </div>
          </Link>

          <nav className="hidden lg:flex items-center gap-1">
            {navLinks.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  `px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-[#E6F4EF] text-[#0F3D2E] font-semibold'
                      : 'text-slate-600 hover:text-[#0F3D2E] hover:bg-slate-100/70'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="hidden lg:flex items-center gap-3">
            {user ? (
              <Link
                to={dashboardPath}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#0F3D2E] text-white text-sm font-semibold hover:bg-[#165B44] transition-colors"
              >
                Go to Dashboard <ArrowRight className="w-4 h-4 text-[#A3E635]" />
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  className="px-4 py-2 rounded-xl text-sm font-semibold text-[#0F3D2E] hover:bg-slate-100 transition-colors"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#A3E635] text-[#0F3D2E] text-sm font-bold hover:bg-[#84CC16] transition-colors shadow-xs"
                >
                  Join Now <ArrowRight className="w-4 h-4" />
                </Link>
              </>
            )}
          </div>

          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="lg:hidden p-2 rounded-lg text-slate-700 hover:bg-slate-100"
            aria-label="Toggle Menu"
          >
            {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {mobileOpen && (
          <div className="lg:hidden border-t border-slate-200 bg-white px-4 py-4 space-y-2">
            {navLinks.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `block px-3 py-2 rounded-lg text-sm font-medium ${
                    isActive ? 'bg-[#E6F4EF] text-[#0F3D2E] font-semibold' : 'text-slate-600'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
            <div className="pt-3 border-t border-slate-100 flex flex-col gap-2">
              {user ? (
                <Link
                  to={dashboardPath}
                  onClick={() => setMobileOpen(false)}
                  className="w-full text-center py-2.5 rounded-xl bg-[#0F3D2E] text-white text-sm font-semibold"
                >
                  Go to Dashboard
                </Link>
              ) : (
                <>
                  <Link
                    to="/login"
                    onClick={() => setMobileOpen(false)}
                    className="w-full text-center py-2.5 rounded-xl border border-slate-200 text-sm font-semibold text-[#0F3D2E]"
                  >
                    Sign In
                  </Link>
                  <Link
                    to="/register"
                    onClick={() => setMobileOpen(false)}
                    className="w-full text-center py-2.5 rounded-xl bg-[#A3E635] text-[#0F3D2E] text-sm font-bold"
                  >
                    Join Now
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

      <footer className="bg-[#111827] text-slate-300 border-t border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <div className="w-9 h-9 rounded-lg bg-[#0F3D2E] flex items-center justify-center text-[#A3E635]">
                <BatteryCharging className="w-5 h-5" />
              </div>
              <span className="font-display font-extrabold text-lg text-white">
                ENERGY <span className="text-[#A3E635]">BD</span>
              </span>
            </div>
            <p className="text-sm text-slate-400 leading-relaxed">
              Bangladesh&apos;s premier battery-sharing and battery-swapping network powering clean electric mobility without battery ownership costs.
            </p>
          </div>
          <div>
            <h4 className="text-white font-semibold text-sm mb-3">Company</h4>
            <ul className="space-y-2 text-sm text-slate-400">
              <li><Link to="/about" className="hover:text-[#A3E635]">About Us</Link></li>
              <li><Link to="/how-it-works" className="hover:text-[#A3E635]">How It Works</Link></li>
              <li><Link to="/technology" className="hover:text-[#A3E635]">Battery Technology</Link></li>
              <li><Link to="/stations" className="hover:text-[#A3E635]">Swapping Stations</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="text-white font-semibold text-sm mb-3">Subscriptions</h4>
            <ul className="space-y-2 text-sm text-slate-400">
              <li><Link to="/pricing" className="hover:text-[#A3E635]">Pricing &amp; Plans</Link></li>
              <li><Link to="/faq" className="hover:text-[#A3E635]">FAQ</Link></li>
              <li><Link to="/register" className="hover:text-[#A3E635]">Become a Member</Link></li>
              <li><Link to="/contact" className="hover:text-[#A3E635]">Contact Support</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="text-white font-semibold text-sm mb-3">Dhaka Headquarters</h4>
            <p className="text-sm text-slate-400 leading-relaxed">
              Plot 14, Toyenbee Circular Road<br />
              Motijheel, Dhaka 1000, Bangladesh<br />
              Hotline: +880 1711-000100<br />
              support@energybd.com
            </p>
          </div>
        </div>
        <div className="border-t border-slate-800 py-4 text-center text-xs text-slate-500">
          &copy; {new Date().getFullYear()} Energy BD Ltd. All rights reserved.
        </div>
      </footer>
    </div>
  );
};
