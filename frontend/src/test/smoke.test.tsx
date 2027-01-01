import React from 'react';
import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, useNavigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { LanguageProvider } from '../context/LanguageContext';
import { ToastProvider } from '../components/ui/Toast';
import { ScrollToTop } from '../components/ScrollToTop';
import { LoginPage } from '../pages/public/LoginPage';
import { PricingPage } from '../pages/public/PricingPage';
import { CustomerOverview } from '../pages/customer/CustomerOverview';
import { AdminOverview } from '../pages/admin/AdminOverview';

const mockGet = vi.fn();
const mockLogin = vi.fn();

vi.mock('../lib/api', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../lib/api')>();
  return {
    ...actual,
    api: {
      get: (...args: unknown[]) => mockGet(...args),
      post: vi.fn(),
      patch: vi.fn(),
    },
  };
});

vi.mock('../context/AuthContext', () => ({
  useAuth: () => ({
    user: {
      id: 1,
      username: 'driver1',
      email: 'driver1@energybd.com',
      first_name: 'Karim',
      last_name: 'Mia',
      full_name: 'Karim Mia',
      phone: '01400334960',
      role: 'CUSTOMER',
      assigned_station: null,
      is_active: true,
      date_joined: '2026-01-01',
    },
    loading: false,
    login: mockLogin,
    register: vi.fn(),
    logout: vi.fn(),
    refreshUser: vi.fn(),
    isStaff: false,
    isAdmin: false,
  }),
}));

function renderWithProviders(ui: React.ReactNode) {
  const qc = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return render(
    <QueryClientProvider client={qc}>
      <LanguageProvider>
        <ToastProvider>
          <MemoryRouter>{ui}</MemoryRouter>
        </ToastProvider>
      </LanguageProvider>
    </QueryClientProvider>
  );
}

describe('Energy BD Smoke Tests', () => {
  it('renders login form empty and shows inline error on empty submit', () => {
    renderWithProviders(<LoginPage />);
    expect(screen.getByRole('heading', { name: /Sign in/i })).toBeInTheDocument();
    expect((screen.getByLabelText(/Email address/i) as HTMLInputElement).value).toBe('');
    expect((screen.getByLabelText(/^Password$/i) as HTMLInputElement).value).toBe('');
    expect(screen.getByRole('button', { name: /Forgot password\?/i })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Sign in/i }));
    expect(screen.getByText(/Please enter your email address/i)).toBeInTheDocument();
  });

  it('renders customer dashboard with expiry, battery, and nearest station cards', async () => {
    mockGet.mockImplementation((url: string) => {
      if (url === '/dashboard/customer/') {
        return Promise.resolve({
          data: {
            customer_code: 'EBD-CUST-0001',
            city: 'Dhaka',
            account_status: 'ACTIVE',
            verification_status: 'VERIFIED',
            active_card: {
              id: 1,
              card_number: 'EBD-CARD-100001',
              status: 'ACTIVE',
              issued_at: '2026-01-01',
              expires_at: '2028-01-01',
            },
            active_subscription: {
              id: 1,
              plan_id: 1,
              plan_name: 'Easybike Pro',
              price_bdt: 4999,
              start_date: '2026-01-01',
              end_date: '2026-01-31',
              days_left: 4,
              swaps_used: 3,
              swap_limit: null,
              status: 'ACTIVE',
            },
            assigned_batteries: [
              {
                id: 1,
                battery_code: 'EBD-BAT-004',
                serial_number: 'SN-004',
                model_name: 'EBD-60V',
                voltage: '60.00',
                capacity_ah: '45.00',
                cycle_count: 12,
                status: 'ASSIGNED',
              },
            ],
            total_swaps: 3,
            unread_notifications: 0,
            recent_swaps: [],
            recent_payments: [],
          },
        });
      }
      if (url === '/stations/') {
        return Promise.resolve({
          data: {
            results: [
              {
                id: 1,
                name: 'Motijheel Hub',
                code: 'EBD-DHK-01',
                city: 'Dhaka',
                status: 'ACTIVE',
                available_batteries_count: 9,
              },
            ],
          },
        });
      }
      return Promise.resolve({ data: {} });
    });

    renderWithProviders(<CustomerOverview />);
    expect(await screen.findByText('4 days left')).toBeInTheDocument();
    expect(screen.getByText('EBD-BAT-004')).toBeInTheDocument();
    expect(screen.getByText('Motijheel Hub')).toBeInTheDocument();
    expect(screen.getByText(/Station khujun/i)).toBeInTheDocument();
  });

  it('renders admin operations overview KPIs', async () => {
    mockGet.mockImplementation((url: string) => {
      if (url === '/dashboard/admin/') {
        return Promise.resolve({
          data: {
            kpis: {
              total_customers: 12,
              active_subscriptions: 9,
              total_stations: 6,
              active_stations: 5,
              total_batteries: 50,
              available_batteries: 30,
              assigned_batteries: 15,
              maintenance_batteries: 5,
              total_swaps: 42,
              total_revenue_bdt: 45000,
              pending_payments: 1,
            },
            monthly_trends: [{ month: 'Jan 2026', revenue: 45000, swaps: 42 }],
            battery_breakdown: [{ status: 'AT_STATION', count: 30 }],
            recent_swaps: [],
          },
        });
      }
      return Promise.resolve({ data: {} });
    });

    renderWithProviders(<AdminOverview />);
    expect(await screen.findByText('Operations overview')).toBeInTheDocument();
    expect(screen.getByText('45,000 BDT')).toBeInTheDocument();
  });

  it('scrolls to top on route navigation via ScrollToTop', () => {
    const scrollSpy = vi.spyOn(window, 'scrollTo').mockImplementation(() => {});
    const NavHarness: React.FC = () => {
      const navigate = useNavigate();
      return (
        <>
          <ScrollToTop />
          <button type="button" onClick={() => navigate('/pricing')}>
            Go pricing
          </button>
        </>
      );
    };

    renderWithProviders(<NavHarness />);
    expect(scrollSpy).toHaveBeenCalledWith(0, 0);
    scrollSpy.mockClear();
    fireEvent.click(screen.getByRole('button', { name: /Go pricing/i }));
    expect(scrollSpy).toHaveBeenCalledWith(0, 0);
    scrollSpy.mockRestore();
  });

  it('renders PricingPage without banned claims and shows launching soon status', async () => {
    mockGet.mockImplementation((url: string) => {
      if (url === '/plans/') {
        return Promise.resolve({
          data: {
            results: [
              {
                id: 2,
                name: 'Easybike Pro',
                slug: 'easybike-pro',
                description: 'Our most popular plan for daily passenger three-wheeler operators.',
                price_bdt: '4999.00',
                duration_days: 30,
                swap_limit: null,
                compatible_battery_models: [2],
                compatible_models_detail: [{ id: 2, name: 'EBD-LFP-60V45', voltage: '60.00' }],
                features: ['Unlimited battery swaps', 'Priority station queue', '24/7 roadside assistance'],
                is_popular: true,
                is_active: true,
              },
            ],
          },
        });
      }
      if (url === '/stations/') {
        return Promise.resolve({ data: { results: [] } });
      }
      return Promise.resolve({ data: {} });
    });

    renderWithProviders(<PricingPage />);
    expect(await screen.findByText('Easybike Pro')).toBeInTheDocument();
    expect(screen.getAllByText(/ঢাকায় শিগগিরই আসছে/).length).toBeGreaterThan(0);
    expect(screen.queryByText(/Unlimited|Priority|24\/7|Chattogram|most popular|ডিপোজিট নেই/i)).toBeNull();
  });
});
