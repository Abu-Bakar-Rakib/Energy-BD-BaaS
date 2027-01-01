import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff } from 'lucide-react';
import { EnergyLogo } from '../../components/EnergyLogo';
import { useAuth } from '../../context/AuthContext';
import { extractErrorMessage, extractFieldErrors } from '../../lib/api';
import { FieldError, SubmitButton } from '../../components/ui/Components';
import { useToast } from '../../components/ui/Toast';

export const AdminLoginPage: React.FC = () => {
  const { login, logout } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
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
      setFieldErrors({ email: 'Please enter your staff email.' });
      return;
    }
    if (!password) {
      setFieldErrors({ password: 'Please enter your password.' });
      return;
    }
    setLoading(true);
    try {
      const loggedUser = await login(email.trim(), password);
      if (!['SUPER_ADMIN', 'OPERATIONS_ADMIN', 'STATION_OPERATOR'].includes(loggedUser.role)) {
        logout();
        setError('This portal is restricted to Admin and Station Operator accounts.');
        return;
      }
      showToast('Signed in to Operations Console');
      navigate('/admin');
    } catch (err) {
      setFieldErrors(extractFieldErrors(err));
      setError(extractErrorMessage(err, 'Invalid staff email or password.'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#FAFAFA] px-4 sm:px-6 py-12">
      <div className="w-full max-w-md bg-white rounded-xl p-6 sm:p-8 border border-[#171717]/12 space-y-6">
        <div className="space-y-2">
          <EnergyLogo theme="light" showText={false} />
          <h1 className="text-2xl font-semibold tracking-tight text-[#171717]">Energy BD Admin Console</h1>
          <p className="text-sm text-[#404040]">Sign in with a staff or station operator email</p>
        </div>

        {error && (
          <div className="p-3 rounded-lg bg-[#FEF2F2] border border-[#DC2626]/25 text-[#991B1B] text-xs font-medium">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate autoComplete="off" className="space-y-4">
          <div>
            <label htmlFor="admin-email" className="block text-xs font-medium text-[#262626] mb-1">
              Admin email
            </label>
            <input
              id="admin-email"
              required
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3 h-11 rounded-lg border border-[#171717]/15 text-sm text-[#171717] placeholder:text-[#525252] focus:outline-none focus:ring-2 focus:ring-[#0F3D2E]"
              placeholder="Enter admin email"
            />
            <FieldError message={fieldErrors.email} />
          </div>
          <div>
            <div className="flex items-center justify-between mb-1">
              <label htmlFor="admin-password" className="block text-xs font-medium text-[#262626]">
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
                id="admin-password"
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
              Staff password resets are handled by the Super Admin via Django Admin or server management CLI (<code className="font-mono">changepassword</code>).
            </div>
          )}

          <SubmitButton loading={loading} label="Sign in to Admin" loadingLabel="Signing in..." />
        </form>

        <div className="pt-3 border-t border-[#171717]/10 flex items-center justify-between text-xs text-[#404040]">
          <Link to="/" className="hover:text-[#171717]">
            Back to website
          </Link>
          <a
            href="/admin/"
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-[#0F3D2E] hover:underline"
          >
            Django Admin Portal
          </a>
        </div>
      </div>
    </div>
  );
};
