import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Info } from 'lucide-react';
import { EnergyLogo } from '../../components/EnergyLogo';
import { useAuth } from '../../context/AuthContext';
import { extractErrorMessage, extractFieldErrors } from '../../lib/api';
import { FieldError, SubmitButton } from '../../components/ui/Components';
import { useToast } from '../../components/ui/Toast';

export const LoginPage: React.FC = () => {
  const { login } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [mode, setMode] = useState<'email' | 'phone'>('email');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phoneInput, setPhoneInput] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showForgotHelp, setShowForgotHelp] = useState(false);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setFieldErrors({});
    if (!email.trim()) {
      setFieldErrors({ email: 'Please enter your email address.' });
      return;
    }
    if (!password) {
      setFieldErrors({ password: 'Please enter your password.' });
      return;
    }
    setLoading(true);
    try {
      const loggedUser = await login(email.trim(), password);
      showToast('Signed in successfully');
      if (['SUPER_ADMIN', 'OPERATIONS_ADMIN', 'STATION_OPERATOR'].includes(loggedUser.role)) {
        navigate('/admin');
      } else {
        navigate('/customer');
      }
    } catch (err) {
      setFieldErrors(extractFieldErrors(err));
      setError(extractErrorMessage(err, 'Wrong email or password. Please check and try again.'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex items-start justify-center px-4 sm:px-6 py-10">
      <div className="w-full max-w-md bg-white rounded-xl p-6 sm:p-8 border border-[#171717]/12 space-y-6">
        <div className="space-y-2">
          <EnergyLogo theme="light" showText={false} />
          <h1 className="text-2xl font-semibold tracking-tight text-[#171717]">Sign in / সাইন ইন</h1>
          <p className="text-sm text-[#404040]">Access your Easybike driver or station portal</p>
        </div>

        <div className="grid grid-cols-2 p-1 rounded-xl bg-[#F4F4F5] border border-[#171717]/10">
          <button
            type="button"
            onClick={() => setMode('email')}
            className={`h-9 rounded-lg text-xs font-medium transition-colors ${
              mode === 'email' ? 'bg-white text-[#171717] shadow-xs' : 'text-[#404040]'
            }`}
          >
            Email &amp; Password
          </button>
          <button
            type="button"
            onClick={() => setMode('phone')}
            className={`h-9 rounded-lg text-xs font-medium transition-colors ${
              mode === 'phone' ? 'bg-white text-[#171717] shadow-xs' : 'text-[#404040]'
            }`}
          >
            Phone Number / মোবাইল
          </button>
        </div>

        {mode === 'phone' ? (
          <div className="space-y-4">
            <div>
              <label htmlFor="login-phone" className="block text-xs font-medium text-[#262626] mb-1">
                Phone number / মোবাইল নম্বর
              </label>
              <input
                id="login-phone"
                type="tel"
                value={phoneInput}
                onChange={(e) => setPhoneInput(e.target.value)}
                placeholder="01XXXXXXXXX"
                className="w-full px-3 h-11 rounded-lg border border-[#171717]/15 text-sm text-[#171717]"
              />
            </div>
            <div className="p-3.5 rounded-lg bg-[#FFFBEB] border border-[#D97706]/30 text-[#78350F] text-xs space-y-1.5">
              <p className="font-medium flex items-center gap-1.5">
                <Info className="w-4 h-4 shrink-0" /> Phone OTP login coming soon
              </p>
              <p>
                মোবাইল নম্বর ও OTP দিয়ে লগইন সুবিধা শীঘ্রই চালু হচ্ছে। আপাতত আপনার ইমেইল ও পাসওয়ার্ড ব্যবহার করে সাইন ইন করুন।
              </p>
            </div>
            <button
              type="button"
              onClick={() => setMode('email')}
              className="w-full h-11 rounded-lg bg-[#0F3D2E] text-white text-sm font-medium hover:bg-[#165B44]"
            >
              Use Email &amp; Password instead
            </button>
          </div>
        ) : (
          <>
            {error && (
              <div className="p-3 rounded-lg bg-[#FEF2F2] border border-[#DC2626]/25 text-[#991B1B] text-xs font-medium">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} noValidate autoComplete="off" className="space-y-4">
              <div>
                <label htmlFor="login-email" className="block text-xs font-medium text-[#262626] mb-1">
                  Email address
                </label>
                <input
                  id="login-email"
                  required
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3 h-11 rounded-lg border border-[#171717]/15 text-sm text-[#171717] placeholder:text-[#525252] focus:outline-none focus:ring-2 focus:ring-[#0F3D2E]"
                  placeholder="Enter your email"
                />
                <FieldError message={fieldErrors.email} />
              </div>
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label htmlFor="login-password" className="block text-xs font-medium text-[#262626]">
                    Password
                  </label>
                  <button
                    type="button"
                    onClick={() => setShowForgotHelp((v) => !v)}
                    className="text-xs font-medium text-[#0F3D2E] hover:underline"
                  >
                    Forgot password?
                  </button>
                </div>
                <div className="relative">
                  <input
                    id="login-password"
                    required
                    autoComplete="current-password"
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full pl-3 pr-10 h-11 rounded-lg border border-[#171717]/15 text-sm text-[#171717] placeholder:text-[#525252] focus:outline-none focus:ring-2 focus:ring-[#0F3D2E]"
                    placeholder="Enter password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#404040] hover:text-[#171717] p-1"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                <FieldError message={fieldErrors.password} />
              </div>

              {showForgotHelp && (
                <div className="p-3 rounded-lg bg-[#F4F4F5] border border-[#171717]/12 text-xs text-[#262626]">
                  পাসওয়ার্ড ভুলে গেলে Energy BD সাপোর্ট <strong className="font-mono">01400334960</strong>-এ কল করুন অথবা <strong className="font-mono">support@energybd.com</strong>-এ মেইল করুন।
                </div>
              )}

              <SubmitButton loading={loading} label="Sign in" loadingLabel="Signing in..." />
            </form>
          </>
        )}

        <p className="text-center text-xs text-[#404040]">
          New to Energy BD?{' '}
          <Link to="/register" className="font-medium text-[#0F3D2E] hover:underline">
            Register kore shuru korun
          </Link>
        </p>
      </div>
    </div>
  );
};
