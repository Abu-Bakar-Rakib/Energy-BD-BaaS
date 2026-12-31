import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff } from 'lucide-react';
import { EnergyLogo } from '../../components/EnergyLogo';
import { useAuth } from '../../context/AuthContext';
import { extractErrorMessage, extractFieldErrors } from '../../lib/api';
import { FieldError, SubmitButton } from '../../components/ui/Components';
import { useToast } from '../../components/ui/Toast';

export const LoginPage: React.FC = () => {
  const { login } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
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
      <div className="w-full max-w-md bg-white rounded-xl p-6 sm:p-8 border border-[#171717]/10 space-y-6">
        <div className="space-y-2">
          <EnergyLogo theme="light" showText={false} />
          <h1 className="text-2xl font-semibold tracking-tight text-[#171717]">Sign in / সাইন ইন</h1>
          <p className="text-sm text-[#525252]">Access your Easybike driver or station portal</p>
        </div>

        {error && (
          <div className="p-3 rounded-lg bg-[#FEF2F2] border border-[#DC2626]/20 text-[#991B1B] text-xs font-medium">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <div>
            <label htmlFor="login-email" className="block text-xs font-medium text-[#525252] mb-1">
              Email address
            </label>
            <input
              id="login-email"
              required
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3 h-11 rounded-lg border border-[#171717]/10 text-sm focus:outline-none focus:ring-2 focus:ring-[#0F3D2E]"
              placeholder="driver@energybd.com"
            />
            <FieldError message={fieldErrors.email} />
          </div>
          <div>
            <label htmlFor="login-password" className="block text-xs font-medium text-[#525252] mb-1">
              Password
            </label>
            <div className="relative">
              <input
                id="login-password"
                required
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-3 pr-10 h-11 rounded-lg border border-[#171717]/10 text-sm focus:outline-none focus:ring-2 focus:ring-[#0F3D2E]"
                placeholder="Enter password"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#737373] hover:text-[#171717] p-1"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            <FieldError message={fieldErrors.password} />
          </div>

          <SubmitButton loading={loading} label="Sign in" loadingLabel="Signing in..." />
        </form>

        <p className="text-center text-xs text-[#737373]">
          New to Energy BD?{' '}
          <Link to="/register" className="font-medium text-[#0F3D2E] hover:underline">
            Register as a customer
          </Link>
        </p>
      </div>
    </div>
  );
};
