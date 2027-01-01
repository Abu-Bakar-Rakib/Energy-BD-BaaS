import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider, useAuth } from './context/AuthContext';
import { LanguageProvider } from './context/LanguageContext';
import { PublicLayout } from './layouts/PublicLayout';
import { DashboardLayout } from './layouts/DashboardLayout';
import { LoadingSpinner } from './components/ui/Components';
import { ScrollToTop } from './components/ScrollToTop';
import { ToastProvider } from './components/ui/Toast';

import { HomePage } from './pages/public/HomePage';
import { AboutPage } from './pages/public/AboutPage';
import { HowItWorksPage } from './pages/public/HowItWorksPage';
import { TechnologyPage } from './pages/public/TechnologyPage';
import { StationsPage } from './pages/public/StationsPage';
import { PricingPage } from './pages/public/PricingPage';
import { FaqPage } from './pages/public/FaqPage';
import { ContactPage } from './pages/public/ContactPage';
import { LoginPage } from './pages/public/LoginPage';
import { RegisterPage } from './pages/public/RegisterPage';
import { AdminLoginPage } from './pages/public/AdminLoginPage';

import { CustomerOverview } from './pages/customer/CustomerOverview';
import { CustomerPlansPage } from './pages/customer/CustomerPlansPage';
import { CustomerStationsPage } from './pages/customer/CustomerStationsPage';
import { CustomerSwapsPage } from './pages/customer/CustomerSwapsPage';
import { CustomerPaymentsPage } from './pages/customer/CustomerPaymentsPage';
import { CustomerNotificationsPage } from './pages/customer/CustomerNotificationsPage';
import { CustomerSupportPage } from './pages/customer/CustomerSupportPage';
import { CustomerProfilePage } from './pages/customer/CustomerProfilePage';

import { AdminOverview } from './pages/admin/AdminOverview';
import { AdminSwapsPage } from './pages/admin/AdminSwapsPage';
import { AdminStationsPage } from './pages/admin/AdminStationsPage';
import { AdminBatteriesPage } from './pages/admin/AdminBatteriesPage';
import { AdminCustomersPage } from './pages/admin/AdminCustomersPage';
import { AdminCardsPage } from './pages/admin/AdminCardsPage';
import { AdminSubscriptionsPage } from './pages/admin/AdminSubscriptionsPage';
import { AdminPaymentsPage } from './pages/admin/AdminPaymentsPage';
import { AdminStaffPage } from './pages/admin/AdminStaffPage';
import { AdminSettingsPage } from './pages/admin/AdminSettingsPage';
import { AdminVerificationPage } from './pages/admin/AdminVerificationPage';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
});

const ProtectedRoute: React.FC<{ children: React.ReactNode; requireStaff?: boolean }> = ({
  children,
  requireStaff = false,
}) => {
  const { user, loading, isStaff } = useAuth();
  if (loading) return <LoadingSpinner label="Authenticating..." />;
  if (!user) return <Navigate to={requireStaff ? '/admin/login' : '/login'} replace />;
  if (requireStaff && !isStaff) return <Navigate to="/customer" replace />;
  if (!requireStaff && isStaff) return <Navigate to="/admin" replace />;
  return <>{children}</>;
};

export function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <LanguageProvider>
        <ToastProvider>
          <AuthProvider>
            <BrowserRouter>
            <ScrollToTop />
            <Routes>
              <Route element={<PublicLayout />}>
                <Route path="/" element={<HomePage />} />
                <Route path="/about" element={<AboutPage />} />
                <Route path="/how-it-works" element={<HowItWorksPage />} />
                <Route path="/technology" element={<TechnologyPage />} />
                <Route path="/stations" element={<StationsPage />} />
                <Route path="/pricing" element={<PricingPage />} />
                <Route path="/faq" element={<FaqPage />} />
                <Route path="/contact" element={<ContactPage />} />
                <Route path="/login" element={<LoginPage />} />
                <Route path="/register" element={<RegisterPage />} />
              </Route>

              <Route
                path="/customer"
                element={
                  <ProtectedRoute>
                    <DashboardLayout mode="customer" />
                  </ProtectedRoute>
                }
              >
                <Route index element={<CustomerOverview />} />
                <Route path="plans" element={<CustomerPlansPage />} />
                <Route path="stations" element={<CustomerStationsPage />} />
                <Route path="swaps" element={<CustomerSwapsPage />} />
                <Route path="payments" element={<CustomerPaymentsPage />} />
                <Route path="notifications" element={<CustomerNotificationsPage />} />
                <Route path="support" element={<CustomerSupportPage />} />
                <Route path="profile" element={<CustomerProfilePage />} />
              </Route>

              <Route path="/admin/login" element={<AdminLoginPage />} />

              <Route
                path="/admin"
                element={
                  <ProtectedRoute requireStaff>
                    <DashboardLayout mode="admin" />
                  </ProtectedRoute>
                }
              >
                <Route index element={<AdminOverview />} />
                <Route path="swaps" element={<AdminSwapsPage />} />
                <Route path="stations" element={<AdminStationsPage />} />
                <Route path="batteries" element={<AdminBatteriesPage />} />
                <Route path="customers" element={<AdminCustomersPage />} />
                <Route path="cards" element={<AdminCardsPage />} />
                <Route path="subscriptions" element={<AdminSubscriptionsPage />} />
                <Route path="payments" element={<AdminPaymentsPage />} />
                <Route path="staff" element={<AdminStaffPage />} />
                <Route path="verification" element={<AdminVerificationPage />} />
                <Route path="settings" element={<AdminSettingsPage />} />
              </Route>

              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </BrowserRouter>
        </AuthProvider>
      </ToastProvider>
      </LanguageProvider>
    </QueryClientProvider>
  );
}

export default App;
