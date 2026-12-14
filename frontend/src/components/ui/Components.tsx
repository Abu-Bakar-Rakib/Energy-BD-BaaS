import React from 'react';
import { Loader2, X, AlertTriangle } from 'lucide-react';

export const StatusBadge: React.FC<{ status: string }> = ({ status }) => {
  const s = (status || '').toUpperCase();
  let cls = 'bg-slate-100 text-slate-700 border-slate-200';
  if (['ACTIVE', 'AVAILABLE', 'AT_STATION', 'COMPLETED', 'PAID'].includes(s)) {
    cls = 'bg-emerald-50 text-emerald-700 border-emerald-200';
  } else if (['ASSIGNED', 'IN_PROGRESS', 'PENDING', 'OPEN'].includes(s)) {
    cls = 'bg-sky-50 text-sky-700 border-sky-200';
  } else if (['MAINTENANCE', 'UNDER_MAINTENANCE', 'UNASSIGNED'].includes(s)) {
    cls = 'bg-amber-50 text-amber-700 border-amber-200';
  } else if (['BLOCKED', 'EXPIRED', 'SUSPENDED', 'DEACTIVATED', 'CANCELLED', 'FAILED', 'INACTIVE', 'VOID'].includes(s)) {
    cls = 'bg-rose-50 text-rose-700 border-rose-200';
  }

  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${cls}`}>
      {s.replace(/_/g, ' ')}
    </span>
  );
};

export const LoadingSpinner: React.FC<{ label?: string }> = ({ label = 'Loading...' }) => (
  <div className="flex flex-col items-center justify-center py-12 text-slate-500">
    <Loader2 className="w-8 h-8 animate-spin text-[#0F3D2E] mb-2" />
    <span className="text-sm font-medium">{label}</span>
  </div>
);

export const StatCard: React.FC<{
  title: string;
  value: string | number;
  subtitle?: string;
  icon?: React.ReactNode;
  accent?: boolean;
}> = ({ title, value, subtitle, icon, accent }) => (
  <div
    className={`rounded-2xl p-5 border transition-shadow hover:shadow-md ${
      accent
        ? 'bg-[#0F3D2E] text-white border-[#0F3D2E]'
        : 'bg-white text-[#111827] border-slate-200/80'
    }`}
  >
    <div className="flex items-start justify-between gap-3">
      <div>
        <p className={`text-xs font-semibold uppercase tracking-wider ${accent ? 'text-[#A3E635]' : 'text-slate-500'}`}>
          {title}
        </p>
        <p className="text-2xl font-bold mt-1.5 font-display">{value}</p>
        {subtitle && (
          <p className={`text-xs mt-1 ${accent ? 'text-emerald-100/80' : 'text-slate-500'}`}>{subtitle}</p>
        )}
      </div>
      {icon && (
        <div
          className={`p-2.5 rounded-xl ${
            accent ? 'bg-white/10 text-[#A3E635]' : 'bg-[#E6F4EF] text-[#0F3D2E]'
          }`}
        >
          {icon}
        </div>
      )}
    </div>
  </div>
);

export const Modal: React.FC<{
  open: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  maxWidth?: string;
}> = ({ open, onClose, title, children, maxWidth = 'max-w-lg' }) => {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4">
      <div className={`bg-white rounded-2xl shadow-2xl w-full ${maxWidth} max-h-[90vh] flex flex-col overflow-hidden`}>
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
          <h3 className="text-lg font-bold text-[#111827]">{title}</h3>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="p-6 overflow-y-auto">{children}</div>
      </div>
    </div>
  );
};

export const ConfirmDialog: React.FC<{
  open: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  onConfirm: () => void;
  onCancel: () => void;
  loading?: boolean;
}> = ({ open, title, message, confirmLabel = 'Confirm', onConfirm, onCancel, loading }) => {
  if (!open) return null;
  return (
    <Modal open={open} onClose={onCancel} title={title} maxWidth="max-w-md">
      <div className="flex items-start gap-3 mb-6">
        <div className="p-2.5 rounded-full bg-amber-50 text-amber-600 shrink-0">
          <AlertTriangle className="w-5 h-5" />
        </div>
        <p className="text-sm text-slate-600 leading-relaxed">{message}</p>
      </div>
      <div className="flex justify-end gap-3">
        <button
          type="button"
          onClick={onCancel}
          className="px-4 py-2 rounded-xl border border-slate-200 text-sm font-medium text-slate-700 hover:bg-slate-50"
        >
          Cancel
        </button>
        <button
          type="button"
          disabled={loading}
          onClick={onConfirm}
          className="px-4 py-2 rounded-xl bg-rose-600 text-white text-sm font-semibold hover:bg-rose-700 disabled:opacity-50"
        >
          {loading ? 'Processing...' : confirmLabel}
        </button>
      </div>
    </Modal>
  );
};

export const Pagination: React.FC<{
  page: number;
  count: number;
  pageSize?: number;
  onPageChange: (next: number) => void;
}> = ({ page, count, pageSize = 20, onPageChange }) => {
  const totalPages = Math.max(1, Math.ceil(count / pageSize));
  if (totalPages <= 1) return null;
  return (
    <div className="flex items-center justify-between px-4 py-3 border-t border-slate-100 text-sm text-slate-600">
      <span>
        Page {page} of {totalPages} ({count} total)
      </span>
      <div className="flex gap-2">
        <button
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
          className="px-3 py-1 rounded-lg border border-slate-200 disabled:opacity-40 hover:bg-slate-50"
        >
          Previous
        </button>
        <button
          disabled={page >= totalPages}
          onClick={() => onPageChange(page + 1)}
          className="px-3 py-1 rounded-lg border border-slate-200 disabled:opacity-40 hover:bg-slate-50"
        >
          Next
        </button>
      </div>
    </div>
  );
};
