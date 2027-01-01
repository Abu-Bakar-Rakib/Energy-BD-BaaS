import React from 'react';
import { Loader2, X, AlertTriangle, Inbox } from 'lucide-react';

export const StatusBadge: React.FC<{ status: string }> = ({ status }) => {
  const s = (status || '').toUpperCase();
  let dotColor = 'bg-[#525252]';
  let textColor = 'text-[#262626] bg-[#F4F4F5] border-[#171717]/15';

  if (['ACTIVE', 'AVAILABLE', 'AT_STATION', 'COMPLETED', 'PAID', 'VERIFIED'].includes(s)) {
    dotColor = 'bg-[#16A34A]';
    textColor = 'text-[#14532D] bg-[#F0FDF4] border-[#16A34A]/30';
  } else if (['ASSIGNED', 'IN_PROGRESS', 'OPEN'].includes(s)) {
    dotColor = 'bg-[#0F3D2E]';
    textColor = 'text-[#0F3D2E] bg-[#E6F4EF] border-[#0F3D2E]/25';
  } else if (['MAINTENANCE', 'UNDER_MAINTENANCE', 'UNASSIGNED', 'PENDING'].includes(s)) {
    dotColor = 'bg-[#D97706]';
    textColor = 'text-[#78350F] bg-[#FFFBEB] border-[#D97706]/30';
  } else if (['BLOCKED', 'EXPIRED', 'SUSPENDED', 'DEACTIVATED', 'CANCELLED', 'FAILED', 'INACTIVE', 'VOID', 'REJECTED'].includes(s)) {
    dotColor = 'bg-[#DC2626]';
    textColor = 'text-[#7F1D1D] bg-[#FEF2F2] border-[#DC2626]/30';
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
  <div className="flex flex-col items-center justify-center py-12 text-[#404040]">
    <Loader2 className="w-5 h-5 animate-spin text-[#0F3D2E] mb-2" strokeWidth={1.75} />
    <span className="text-sm font-medium">{label}</span>
  </div>
);

export const FieldError: React.FC<{ message?: string }> = ({ message }) => {
  if (!message) return null;
  return <p className="text-xs font-medium text-[#B91C1C] mt-1">{message}</p>;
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
    {loading && <Loader2 className="w-4 h-4 animate-spin" strokeWidth={1.75} />}
    <span>{loading ? loadingLabel : label}</span>
  </button>
);

export const EmptyState: React.FC<{
  title: string;
  description: string;
  action?: React.ReactNode;
  compact?: boolean;
  headingAs?: 'h2' | 'h3';
}> = ({ title, description, action, compact = false, headingAs = 'h3' }) => {
  const Heading = headingAs;
  if (compact) {
    return (
      <div className="bg-white rounded-xl border border-[#171717]/15 px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <Inbox className="w-5 h-5 text-[#0F3D2E] shrink-0 mt-0.5" strokeWidth={1.5} aria-hidden="true" />
          <div className="space-y-0.5">
            <Heading className="text-base font-medium text-[#171717] text-balance">{title}</Heading>
            <p className="text-sm text-[#404040] text-pretty">{description}</p>
          </div>
        </div>
        {action && <div className="flex flex-wrap items-center gap-2 shrink-0">{action}</div>}
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl border border-[#171717]/15 px-5 py-5 text-center space-y-2">
      <Inbox className="w-5 h-5 text-[#404040] mx-auto" strokeWidth={1.5} aria-hidden="true" />
      <div className="space-y-1 max-w-md mx-auto">
        <Heading className="text-base font-medium text-[#171717] text-balance">{title}</Heading>
        <p className="text-sm text-[#404040] text-pretty">{description}</p>
      </div>
      {action && <div className="pt-1 flex flex-wrap items-center justify-center gap-2">{action}</div>}
    </div>
  );
};

export const StatCard: React.FC<{
  title: string;
  value: string | number;
  subtitle?: string;
  accent?: boolean;
  danger?: boolean;
}> = ({ title, value, subtitle, accent, danger }) => (
  <div
    className={`rounded-xl p-5 border ${danger
        ? 'bg-[#FEF2F2] text-[#171717] border-[#DC2626]/35'
        : accent
          ? 'bg-[#0F3D2E] text-white border-[#0F3D2E]'
          : 'bg-white text-[#171717] border-[#171717]/12'
      }`}
  >
    <p className={`text-xs font-medium ${danger ? 'text-[#7F1D1D]' : accent ? 'text-white/90' : 'text-[#404040]'}`}>
      {title}
    </p>
    <p className={`text-[28px] leading-tight font-medium mt-2 tabular-nums tracking-tight ${danger ? 'text-[#B91C1C]' : ''}`}>
      {value}
    </p>
    {subtitle && (
      <p className={`text-xs mt-1.5 ${danger ? 'text-[#7F1D1D]' : accent ? 'text-[#D9F99D]' : 'text-[#404040]'}`}>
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
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4">
      <div className={`bg-white rounded-xl border border-[#171717]/15 shadow-lg w-full ${maxWidth} max-h-[90vh] flex flex-col overflow-hidden`}>
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#171717]/10">
          <h3 className="text-base font-medium text-[#171717]">{title}</h3>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-[#404040] hover:text-[#171717] hover:bg-[#F4F4F5]"
            aria-label="Close modal"
          >
            <X className="w-4 h-4" strokeWidth={1.75} />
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
        <div className="p-2 rounded-lg bg-[#FEF2F2] text-[#B91C1C] shrink-0">
          <AlertTriangle className="w-4 h-4" strokeWidth={1.75} />
        </div>
        <p className="text-sm text-[#262626] leading-relaxed">{message}</p>
      </div>
      <div className="flex justify-end gap-2">
        <button
          type="button"
          onClick={onCancel}
          className="px-4 h-10 rounded-lg border border-[#171717]/15 text-sm font-medium text-[#171717] hover:bg-[#F4F4F5]"
        >
          Cancel
        </button>
        <button
          type="button"
          disabled={loading}
          onClick={onConfirm}
          className="px-4 h-10 rounded-lg bg-[#DC2626] text-white text-sm font-medium hover:bg-[#B91C1C] disabled:opacity-50 inline-flex items-center gap-2"
        >
          {loading && <Loader2 className="w-4 h-4 animate-spin" strokeWidth={1.75} />}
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
    <div className="flex items-center justify-between px-4 py-3 border-t border-[#171717]/10 text-xs text-[#404040]">
      <span className="font-mono tabular-nums">
        Page {page} of {totalPages} ({count} total)
      </span>
      <div className="flex gap-2">
        <button
          type="button"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
          className="px-3 h-9 rounded-lg border border-[#171717]/15 disabled:opacity-40 hover:bg-[#F4F4F5]"
        >
          Previous
        </button>
        <button
          type="button"
          disabled={page >= totalPages}
          onClick={() => onPageChange(page + 1)}
          className="px-3 h-9 rounded-lg border border-[#171717]/15 disabled:opacity-40 hover:bg-[#F4F4F5]"
        >
          Next
        </button>
      </div>
    </div>
  );
};
