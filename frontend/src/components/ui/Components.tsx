import React from 'react';
import { Loader2, X, AlertTriangle, Inbox } from 'lucide-react';

export const StatusBadge: React.FC<{ status: string }> = ({ status }) => {
  const s = (status || '').toUpperCase();
  let dotColor = 'bg-[#737373]';
  let textColor = 'text-[#525252] bg-[#F4F4F5] border-[#171717]/8';

  if (['ACTIVE', 'AVAILABLE', 'AT_STATION', 'COMPLETED', 'PAID', 'VERIFIED'].includes(s)) {
    dotColor = 'bg-[#16A34A]';
    textColor = 'text-[#166534] bg-[#F0FDF4] border-[#16A34A]/20';
  } else if (['ASSIGNED', 'IN_PROGRESS', 'OPEN'].includes(s)) {
    dotColor = 'bg-[#0F3D2E]';
    textColor = 'text-[#0F3D2E] bg-[#E6F4EF] border-[#0F3D2E]/15';
  } else if (['MAINTENANCE', 'UNDER_MAINTENANCE', 'UNASSIGNED', 'PENDING'].includes(s)) {
    dotColor = 'bg-[#D97706]';
    textColor = 'text-[#92400E] bg-[#FFFBEB] border-[#D97706]/20';
  } else if (['BLOCKED', 'EXPIRED', 'SUSPENDED', 'DEACTIVATED', 'CANCELLED', 'FAILED', 'INACTIVE', 'VOID', 'REJECTED'].includes(s)) {
    dotColor = 'bg-[#DC2626]';
    textColor = 'text-[#991B1B] bg-[#FEF2F2] border-[#DC2626]/20';
  }

  const label = s.replace(/_/g, ' ').toLowerCase().replace(/^\w/, (c) => c.toUpperCase());

  return (
    <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md text-xs font-medium border ${textColor}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${dotColor}`} />
      {label}
    </span>
  );
};

export const LoadingSpinner: React.FC<{ label?: string }> = ({ label = 'Loading...' }) => (
  <div className="flex flex-col items-center justify-center py-12 text-[#737373]">
    <Loader2 className="w-5 h-5 animate-spin text-[#0F3D2E] mb-2" strokeWidth={1.5} />
    <span className="text-sm font-normal">{label}</span>
  </div>
);

export const FieldError: React.FC<{ message?: string }> = ({ message }) => {
  if (!message) return null;
  return <p className="text-xs text-[#DC2626] mt-1">{message}</p>;
};

export const SubmitButton: React.FC<{
  loading?: boolean;
  label: string;
  loadingLabel?: string;
  className?: string;
  disabled?: boolean;
}> = ({ loading, label, loadingLabel = 'Please wait...', className = '', disabled }) => (
  <button
    type="submit"
    disabled={loading || disabled}
    className={`w-full h-11 rounded-lg bg-[#0F3D2E] text-white text-sm font-medium hover:bg-[#165B44] disabled:opacity-50 inline-flex items-center justify-center gap-2 transition-colors duration-150 ${className}`}
  >
    {loading && <Loader2 className="w-4 h-4 animate-spin" strokeWidth={1.5} />}
    <span>{loading ? loadingLabel : label}</span>
  </button>
);

export const EmptyState: React.FC<{
  title: string;
  description: string;
  action?: React.ReactNode;
}> = ({ title, description, action }) => (
  <div className="bg-white rounded-xl border border-[#171717]/10 p-8 text-center space-y-3">
    <div className="w-10 h-10 rounded-lg bg-[#F4F4F5] text-[#737373] flex items-center justify-center mx-auto">
      <Inbox className="w-5 h-5" strokeWidth={1.5} />
    </div>
    <div className="space-y-1 max-w-md mx-auto">
      <h3 className="text-base font-medium text-[#171717]">{title}</h3>
      <p className="text-sm text-[#525252]">{description}</p>
    </div>
    {action && <div className="pt-2">{action}</div>}
  </div>
);

export const StatCard: React.FC<{
  title: string;
  value: string | number;
  subtitle?: string;
  accent?: boolean;
  danger?: boolean;
}> = ({ title, value, subtitle, accent, danger }) => (
  <div
    className={`rounded-xl p-5 border ${danger
        ? 'bg-[#FEF2F2] text-[#171717] border-[#DC2626]/30'
        : accent
          ? 'bg-[#0F3D2E] text-white border-[#0F3D2E]'
          : 'bg-white text-[#171717] border-[#171717]/10'
      }`}
  >
    <p className={`text-xs font-medium ${danger ? 'text-[#991B1B]' : accent ? 'text-white/75' : 'text-[#737373]'}`}>
      {title}
    </p>
    <p className={`text-[28px] leading-tight font-medium mt-2 tabular-nums tracking-tight ${danger ? 'text-[#DC2626]' : ''}`}>
      {value}
    </p>
    {subtitle && (
      <p className={`text-xs mt-1.5 ${danger ? 'text-[#991B1B]' : accent ? 'text-[#A3E635]' : 'text-[#525252]'}`}>
        {subtitle}
      </p>
    )}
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
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className={`bg-white rounded-xl border border-[#171717]/10 shadow-[0_8px_24px_rgba(0,0,0,0.08)] w-full ${maxWidth} max-h-[90vh] flex flex-col overflow-hidden`}>
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#171717]/8">
          <h3 className="text-base font-medium text-[#171717]">{title}</h3>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-[#737373] hover:text-[#171717] hover:bg-[#F4F4F5] transition-colors duration-150"
          >
            <X className="w-4 h-4" strokeWidth={1.5} />
          </button>
        </div>
        <div className="p-5 overflow-y-auto">{children}</div>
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
        <div className="p-2 rounded-lg bg-[#FEF2F2] text-[#DC2626] shrink-0">
          <AlertTriangle className="w-4 h-4" strokeWidth={1.5} />
        </div>
        <p className="text-sm text-[#525252] leading-relaxed">{message}</p>
      </div>
      <div className="flex justify-end gap-2">
        <button
          type="button"
          onClick={onCancel}
          className="px-4 h-10 rounded-lg border border-[#171717]/10 text-sm font-medium text-[#171717] hover:bg-[#F4F4F5] transition-colors duration-150"
        >
          Cancel
        </button>
        <button
          type="button"
          disabled={loading}
          onClick={onConfirm}
          className="px-4 h-10 rounded-lg bg-[#DC2626] text-white text-sm font-medium hover:bg-[#B91C1C] disabled:opacity-50 inline-flex items-center gap-2 transition-colors duration-150"
        >
          {loading && <Loader2 className="w-4 h-4 animate-spin" strokeWidth={1.5} />}
          <span>{loading ? 'Processing...' : confirmLabel}</span>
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
    <div className="flex items-center justify-between px-4 py-3 border-t border-[#171717]/8 text-xs text-[#525252]">
      <span className="font-mono tabular-nums">
        Page {page} of {totalPages} ({count} total)
      </span>
      <div className="flex gap-2">
        <button
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
          className="px-3 h-9 rounded-lg border border-[#171717]/10 disabled:opacity-40 hover:bg-[#F4F4F5] transition-colors duration-150"
        >
          Previous
        </button>
        <button
          disabled={page >= totalPages}
          onClick={() => onPageChange(page + 1)}
          className="px-3 h-9 rounded-lg border border-[#171717]/10 disabled:opacity-40 hover:bg-[#F4F4F5] transition-colors duration-150"
        >
          Next
        </button>
      </div>
    </div>
  );
};
