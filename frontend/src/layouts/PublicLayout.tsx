import React, { useState } from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import { ArrowRight, Menu, X } from 'lucide-react';
import { EnergyLogo } from '../components/EnergyLogo';

const navLinks = [
  { to: '/stations', label: 'Stations' },
  { to: '/pricing', label: 'Pricing' },
  { to: '/how-it-works', label: 'How It Works' },
  { to: '/contact', label: 'Contact' },
];

export const PublicLayout: React.FC = () => {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="min-h-screen flex flex-col bg-[#FAFAFA] text-[#171717]">
      <header className="sticky top-0 z-40 bg-white border-b border-[#171717]/12">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <Link to="/" className="shrink-0" onClick={() => setMobileOpen(false)}>
            <EnergyLogo theme="light" />
          </Link>

          {/* Desktop navigation visible >= 1024px */}
          <nav aria-label="Main navigation" className="hidden lg:flex items-center gap-1 p-1 rounded-xl bg-[#F4F4F5] border border-[#171717]/10">
            <NavLink
              to="/"
              end
              className={({ isActive }) =>
                `px-3.5 h-8 inline-flex items-center rounded-lg text-sm transition-colors duration-150 ${
                  isActive ? 'bg-white text-[#171717] font-medium shadow-xs' : 'text-[#404040] hover:text-[#171717]'
                }`
              }
            >
              Home
            </NavLink>
            {navLinks.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `px-3.5 h-8 inline-flex items-center rounded-lg text-sm transition-colors duration-150 ${
                    isActive ? 'bg-white text-[#171717] font-medium shadow-xs' : 'text-[#404040] hover:text-[#171717]'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="hidden lg:flex items-center gap-2.5 shrink-0">
            <Link
              to="/login"
              className="px-4 h-10 inline-flex items-center rounded-lg border border-[#171717]/20 bg-white text-sm font-medium text-[#171717] hover:bg-[#F4F4F5]"
            >
              Login
            </Link>
            <Link
              to="/register"
              className="px-4 h-10 inline-flex items-center gap-1.5 rounded-lg bg-[#0F3D2E] text-white text-sm font-medium hover:bg-[#165B44]"
            >
              Register <ArrowRight className="w-4 h-4 text-[#A3E635]" strokeWidth={1.75} />
            </Link>
          </div>

          {/* Mobile menu toggle only below 1024px */}
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            className="lg:hidden p-2 rounded-lg text-[#171717] hover:bg-[#F4F4F5]"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="w-5 h-5" strokeWidth={1.75} /> : <Menu className="w-5 h-5" strokeWidth={1.75} />}
          </button>
        </div>
      </header>

      {/* Mobile overlay drawer — never pushes page content down */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 top-16 z-50">
          <div
            className="fixed inset-0 top-16 bg-black/45"
            onClick={() => setMobileOpen(false)}
            aria-hidden="true"
          />
          <nav
            aria-label="Mobile navigation"
            className="relative z-10 bg-white border-b border-[#171717]/15 shadow-lg px-4 py-4 space-y-1 max-h-[calc(100vh-4rem)] overflow-y-auto"
          >
            <NavLink
              to="/"
              end
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                `block px-3.5 py-2.5 rounded-lg text-sm font-medium ${
                  isActive ? 'bg-[#E6F4EF] text-[#0F3D2E]' : 'text-[#262626] hover:bg-[#F4F4F5]'
                }`
              }
            >
              Home
            </NavLink>
            {navLinks.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `block px-3.5 py-2.5 rounded-lg text-sm font-medium ${
                    isActive ? 'bg-[#E6F4EF] text-[#0F3D2E]' : 'text-[#262626] hover:bg-[#F4F4F5]'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
            <div className="pt-3 mt-2 border-t border-[#171717]/10 grid grid-cols-2 gap-2.5">
              <Link
                to="/login"
                onClick={() => setMobileOpen(false)}
                className="min-h-[44px] inline-flex items-center justify-center rounded-lg border border-[#171717]/20 text-sm font-medium text-[#171717]"
              >
                Login
              </Link>
              <Link
                to="/register"
                onClick={() => setMobileOpen(false)}
                className="min-h-[44px] inline-flex items-center justify-center rounded-lg bg-[#0F3D2E] text-white text-sm font-medium"
              >
                Register
              </Link>
            </div>
          </nav>
        </div>
      )}

      <main className="flex-1">
        <Outlet />
      </main>

      <footer className="bg-[#141415] text-[#E4E4E7] border-t border-white/12">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-12 sm:py-14 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          <div className="space-y-3 sm:col-span-2 lg:col-span-1">
            <EnergyLogo theme="dark" />
            <p className="text-sm text-[#D4D4D8] leading-relaxed">
              বাংলাদেশের ইজিবাইক ও ইলেকট্রিক যানের জন্য ব্যাটারি শেয়ারিং এবং ২ মিনিটে ব্যাটারি সোয়্যাপিং নেটওয়ার্ক। Affordable battery swapping for Bangladesh electric fleets.
            </p>
          </div>
          <div>
            <h4 className="text-white font-medium text-sm mb-3">Company</h4>
            <ul className="space-y-2.5 text-sm text-[#D4D4D8]">
              <li><Link to="/about" className="hover:text-white transition-colors">About us</Link></li>
              <li><Link to="/how-it-works" className="hover:text-white transition-colors">How it works</Link></li>
              <li><Link to="/technology" className="hover:text-white transition-colors">Battery technology</Link></li>
              <li><Link to="/stations" className="hover:text-white transition-colors">Swapping stations</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="text-white font-medium text-sm mb-3">Subscriptions</h4>
            <ul className="space-y-2.5 text-sm text-[#D4D4D8]">
              <li><Link to="/pricing" className="hover:text-white transition-colors">Pricing plans</Link></li>
              <li><Link to="/faq" className="hover:text-white transition-colors">FAQ</Link></li>
              <li><Link to="/register" className="hover:text-white transition-colors">Register</Link></li>
              <li><Link to="/contact" className="hover:text-white transition-colors">Contact support</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="text-white font-medium text-sm mb-3">Dhaka Operations</h4>
            <p className="text-sm text-[#D4D4D8] leading-relaxed">
              Dhaka, Bangladesh<br />
              <span className="font-mono text-sm text-white">01400334960</span><br />
              support@energybd.com
            </p>
          </div>
        </div>
        <div className="border-t border-white/12 py-5 text-center text-xs text-[#D4D4D8]">
          Energy BD Ltd. All rights reserved.
        </div>
      </footer>
    </div>
  );
};
