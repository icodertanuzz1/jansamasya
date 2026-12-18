import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { ShieldCheck, AlertCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getApiErrorMessage } from '../services/api';

const schema = z.object({
  email: z.string().email('Enter a valid email address'),
  password: z.string().min(1, 'Password is required')
});

const PILOT_ACCOUNTS = [
  { label: 'Citizen (Pilot)', email: 'citizen.pilot@jansamasya.local' },
  { label: 'NNM Officer', email: 'officer.nnm@jansamasya.local' },
  { label: 'Meerut Local Admin', email: 'admin.meerut@jansamasya.local' },
  { label: 'Super Admin', email: 'superadmin@jansamasya.local' }
];

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [serverError, setServerError] = useState('');

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting }
  } = useForm({ resolver: zodResolver(schema) });

  const onSubmit = async (values) => {
    setServerError('');
    try {
      const user = await login(values.email, values.password);
      const from = location.state?.from?.pathname;
      if (from) return navigate(from, { replace: true });
      if (user.role === 'SUPER_ADMIN') navigate('/dashboard/super-admin');
      else if (user.role === 'LOCAL_ADMIN') navigate('/dashboard/local-admin');
      else if (user.role === 'DEPARTMENT_OFFICER') navigate('/dashboard/officer');
      else navigate('/dashboard/citizen');
    } catch (err) {
      setServerError(getApiErrorMessage(err, 'Unable to sign in'));
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-12">
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8">
        <div className="flex items-center gap-2 text-navy-900 mb-2">
          <ShieldCheck className="w-6 h-6 text-civic-teal" />
          <h1 className="text-xl font-bold">Sign In to JanSamasya</h1>
        </div>
        <p className="text-xs text-slate-500 mb-6">
          Access citizen tracking, department grievance desks, or administrative verification portals.
        </p>

        {serverError && (
          <div className="mb-4 p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{serverError}</span>
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-navy-900 mb-1">Email Address</label>
            <input
              type="email"
              {...register('email')}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-civic-teal"
              placeholder="you@example.com"
            />
            {errors.email && <p className="text-xs text-rose-600 mt-1">{errors.email.message}</p>}
          </div>

          <div>
            <label className="block text-xs font-semibold text-navy-900 mb-1">Password</label>
            <input
              type="password"
              {...register('password')}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-civic-teal"
              placeholder="••••••••"
            />
            {errors.password && <p className="text-xs text-rose-600 mt-1">{errors.password.message}</p>}
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-2.5 rounded-lg bg-navy-800 hover:bg-navy-900 text-white font-semibold text-sm transition disabled:opacity-60"
          >
            {isSubmitting ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        <div className="mt-6 pt-5 border-t border-slate-100">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-2">
            Quick Fill Pilot Accounts (Non-Real Test Data)
          </p>
          <div className="grid grid-cols-2 gap-2">
            {PILOT_ACCOUNTS.map((acc) => (
              <button
                key={acc.email}
                type="button"
                onClick={() => {
                  setValue('email', acc.email);
                  setValue('password', 'JanSamasya@2026');
                }}
                className="text-left px-2.5 py-1.5 rounded-lg bg-slate-50 hover:bg-teal-50 border border-slate-200 text-[11px] font-medium text-navy-800"
              >
                {acc.label}
              </button>
            ))}
          </div>
        </div>

        <p className="mt-5 text-center text-xs text-slate-600">
          New citizen?{' '}
          <Link to="/register" className="text-civic-teal font-semibold hover:underline">
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
}
