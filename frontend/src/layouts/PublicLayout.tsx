import React, { useEffect, useRef, useState } from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import { ArrowRight, Menu, X } from 'lucide-react';
import { EnergyLogo } from '../components/EnergyLogo';
import { useLanguage } from '../context/LanguageContext';

export const PublicLayout: React.FC = () => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { lang, setLang } = useLanguage();
  const isBn = lang === 'bn';

  const toggleBtnRef = useRef<HTMLButtonElement | null>(null);
  const drawerRef = useRef<HTMLDivElement | null>(null);

  const navLinks = [
    { to: '/stations', label: isBn ? 'স্টেশন' : 'Stations' },
    { to: '/pricing', label: isBn ? 'প্ল্যান ও মূল্য' : 'Pricing' },
    { to: '/how-it-works', label: isBn ? 'কাজের ধাপ' : 'How It Works' },
    { to: '/contact', label: isBn ? 'যোগাযোগ' : 'Contact' },
  ];

  // Auto-close drawer when resizing to desktop/tablet breakpoint (>= 768px)
  useEffect(() => {
    const mq = window.matchMedia('(min-width: 768px)');
    const onChange = (e: MediaQueryListEvent) => {
      if (e.matches) setMobileOpen(false);
    };
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  // Lock body scroll, move initial focus into drawer, and trap Tab inside modal
  useEffect(() => {
    if (!mobileOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const container = drawerRef.current;
    const focusables = container
      ? Array.from(
          container.querySelectorAll<HTMLElement>(
            'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
          )
        )
      : [];
    focusables[0]?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMobileOpen(false);
        toggleBtnRef.current?.focus();
        return;
      }
      if (e.key === 'Tab' && focusables.length > 0) {
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [mobileOpen]);

  return (
    <div className="min-h-screen flex flex-col bg-[#FAFAFA] text-[#171717]">
      <header className="sticky top-0 z-40 bg-white border-b border-[#171717]/12">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-2 md:gap-3">
          <Link to="/" className="shrink-0 inline-flex items-center min-h-[44px]" onClick={() => setMobileOpen(false)}>
            <EnergyLogo theme="light" />
          </Link>

          {/* Desktop & tablet navigation visible >= 768px */}
          <nav
            aria-label="Main navigation"
            className="hidden md:flex items-center gap-0.5 lg:gap-1 p-1 rounded-xl bg-[#F4F4F5] border border-[#171717]/10"
          >
            <NavLink
              to="/"
              end
              className={({ isActive }) =>
                `px-2.5 lg:px-3.5 h-9 inline-flex items-center rounded-lg text-xs lg:text-sm whitespace-nowrap transition-colors ${
                  isActive ? 'bg-white text-[#171717] font-medium shadow-xs' : 'text-[#404040] hover:text-[#171717]'
                }`
              }
            >
              {isBn ? 'হোম' : 'Home'}
            </NavLink>
            {navLinks.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `px-2.5 lg:px-3.5 h-9 inline-flex items-center rounded-lg text-xs lg:text-sm whitespace-nowrap transition-colors ${
                    isActive ? 'bg-white text-[#171717] font-medium shadow-xs' : 'text-[#404040] hover:text-[#171717]'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          {/* Right auth actions + language toggle visible >= 768px */}
          <div className="hidden md:flex items-center gap-1.5 lg:gap-2 shrink-0">
            <div role="group" aria-label="Language switch" className="inline-flex rounded-lg border border-[#171717]/15 bg-[#F4F4F5] p-0.5">
              <button
                type="button"
                onClick={() => setLang('bn')}
                aria-pressed={isBn}
                className={`px-2 h-8 rounded-md text-xs font-medium ${isBn ? 'bg-white text-[#0F3D2E] shadow-xs' : 'text-[#404040]'}`}
              >
                বাংলা
              </button>
              <button
                type="button"
                onClick={() => setLang('en')}
                aria-pressed={!isBn}
                className={`px-2 h-8 rounded-md text-xs font-medium ${!isBn ? 'bg-white text-[#0F3D2E] shadow-xs' : 'text-[#404040]'}`}
              >
                EN
              </button>
            </div>
            <Link
              to="/login"
              className="px-2.5 lg:px-4 h-9 lg:h-10 inline-flex items-center rounded-lg border border-[#171717]/20 bg-white text-xs lg:text-sm font-medium text-[#171717] hover:bg-[#F4F4F5] whitespace-nowrap"
            >
              {isBn ? 'লগইন' : 'Login'}
            </Link>
            <Link
              to="/register"
              className="px-2.5 lg:px-4 h-9 lg:h-10 inline-flex items-center gap-1 rounded-lg bg-[#0F3D2E] text-white text-xs lg:text-sm font-medium hover:bg-[#165B44] whitespace-nowrap"
            >
              {isBn ? 'নিবন্ধন' : 'Register'}
              <ArrowRight className="w-3.5 h-3.5 text-[#A3E635]" strokeWidth={1.75} />
            </Link>
          </div>

          {/* Mobile controls (< 768px) */}
          <div className="md:hidden flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setLang(isBn ? 'en' : 'bn')}
              className="min-h-[44px] px-2.5 rounded-lg border border-[#171717]/15 bg-[#F4F4F5] text-xs font-medium text-[#171717]"
              aria-label={isBn ? 'Switch to English' : 'বাংলায় দেখুন'}
            >
              {isBn ? 'EN' : 'বাংলা'}
            </button>
            <button
              ref={toggleBtnRef}
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-lg text-[#171717] hover:bg-[#F4F4F5]"
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileOpen}
              aria-controls="mobile-menu-dialog"
            >
              {mobileOpen ? <X className="w-5 h-5" strokeWidth={1.75} /> : <Menu className="w-5 h-5" strokeWidth={1.75} />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile overlay drawer (< 768px) — never pushes page content down */}
      {mobileOpen && (
        <div
          id="mobile-menu-dialog"
          ref={drawerRef}
          className="md:hidden fixed inset-0 top-16 z-50"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile menu"
        >
          <div
            className="fixed inset-0 top-16 bg-black/45"
            onClick={() => {
              setMobileOpen(false);
              toggleBtnRef.current?.focus();
            }}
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
                `min-h-[44px] flex items-center px-3.5 rounded-lg text-sm font-medium ${
                  isActive ? 'bg-[#E6F4EF] text-[#0F3D2E]' : 'text-[#262626] hover:bg-[#F4F4F5]'
                }`
              }
            >
              {isBn ? 'হোম' : 'Home'}
            </NavLink>
            {navLinks.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `min-h-[44px] flex items-center px-3.5 rounded-lg text-sm font-medium ${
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
                {isBn ? 'লগইন' : 'Login'}
              </Link>
              <Link
                to="/register"
                onClick={() => setMobileOpen(false)}
                className="min-h-[44px] inline-flex items-center justify-center rounded-lg bg-[#0F3D2E] text-white text-sm font-medium"
              >
                {isBn ? 'নিবন্ধন করুন' : 'Register'}
              </Link>
            </div>
          </nav>
        </div>
      )}

      <main className="flex-1">
        <Outlet />
      </main>

      <footer className="bg-[#141415] text-[#E4E4E7] border-t border-white/12">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-7 sm:py-8 flex flex-col lg:flex-row lg:items-start lg:justify-between gap-6 lg:gap-8">
          <div className="flex flex-col md:flex-row md:items-start gap-6 md:gap-10">
            <div className="space-y-2.5 max-w-xs shrink-0">
              <EnergyLogo theme="dark" />
              <p className="text-sm text-[#D4D4D8] leading-relaxed">
                {isBn
                  ? 'বাংলাদেশের ইজিবাইক ও ইলেকট্রিক যানের জন্য ব্যাটারি শেয়ারিং এবং ২ মিনিটে ব্যাটারি বদলের নেটওয়ার্ক।'
                  : 'Battery-sharing and two-minute swapping network for Easybikes and EVs across Bangladesh.'}
              </p>
            </div>
            <div className="grid grid-cols-2 gap-6 sm:gap-8">
              <div>
                <h3 className="text-white font-medium text-sm mb-2">{isBn ? 'কোম্পানি' : 'Company'}</h3>
                <ul className="text-sm text-[#D4D4D8] space-y-0.5">
                  <li><Link to="/about" className="py-1.5 inline-flex items-center hover:text-white">{isBn ? 'আমাদের সম্পর্কে' : 'About us'}</Link></li>
                  <li><Link to="/how-it-works" className="py-1.5 inline-flex items-center hover:text-white">{isBn ? 'কাজের ধাপ' : 'How it works'}</Link></li>
                  <li><Link to="/technology" className="py-1.5 inline-flex items-center hover:text-white">{isBn ? 'ব্যাটারি প্রযুক্তি' : 'Battery technology'}</Link></li>
                  <li><Link to="/stations" className="py-1.5 inline-flex items-center hover:text-white">{isBn ? 'সোয়্যাপিং স্টেশন' : 'Swapping stations'}</Link></li>
                </ul>
              </div>
              <div>
                <h3 className="text-white font-medium text-sm mb-2">{isBn ? 'সাবস্ক্রিপশন' : 'Subscriptions'}</h3>
                <ul className="text-sm text-[#D4D4D8] space-y-0.5">
                  <li><Link to="/pricing" className="py-1.5 inline-flex items-center hover:text-white">{isBn ? 'প্ল্যান ও মূল্য' : 'Pricing plans'}</Link></li>
                  <li><Link to="/faq" className="py-1.5 inline-flex items-center hover:text-white">{isBn ? 'সাধারণ প্রশ্ন' : 'FAQ'}</Link></li>
                  <li><Link to="/register" className="py-1.5 inline-flex items-center hover:text-white">{isBn ? 'নিবন্ধন করুন' : 'Register'}</Link></li>
                  <li><Link to="/contact" className="py-1.5 inline-flex items-center hover:text-white">{isBn ? 'যোগাযোগ ও সাপোর্ট' : 'Contact support'}</Link></li>
                </ul>
              </div>
            </div>
          </div>

          <div className="lg:min-w-[210px] lg:pl-6 lg:border-l lg:border-white/12 shrink-0">
            <h3 className="text-white font-medium text-sm mb-2">{isBn ? 'ঢাকা অফিস' : 'Dhaka Operations'}</h3>
            <div className="text-sm text-[#D4D4D8] space-y-0.5">
              <p className="py-1">{isBn ? 'ঢাকা, বাংলাদেশ' : 'Dhaka, Bangladesh'}</p>
              <p>
                <a href="tel:+8801400334960" className="py-1.5 inline-flex items-center font-mono text-white hover:underline">
                  01400334960
                </a>
              </p>
              <p>
                <a href="mailto:support@energybd.com" className="py-1.5 inline-flex items-center hover:text-white hover:underline">
                  support@energybd.com
                </a>
              </p>
            </div>
          </div>
        </div>
        <div className="border-t border-white/12 py-3 text-center text-xs text-[#D4D4D8]">
          Energy BD Ltd. All rights reserved.
        </div>
      </footer>
    </div>
  );
};
