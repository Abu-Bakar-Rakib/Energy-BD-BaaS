import React from 'react';
import { CreditCard, Loader2 } from 'lucide-react';
import { Battery, CustomerAssignedBattery, CustomerProfile, Station } from '../../types';
import { FieldError, Modal, SubmitButton } from '../../components/ui/Components';

export interface SwapFormState {
  customer: string;
  station: string;
  returned_battery: string;
  issued_battery: string;
  notes: string;
}

interface AdminSwapModalProps {
  open: boolean;
  onClose: () => void;
  form: SwapFormState;
  setForm: React.Dispatch<React.SetStateAction<SwapFormState>>;
  cardLookup: string;
  setCardLookup: React.Dispatch<React.SetStateAction<string>>;
  lookupLoading: boolean;
  lookupError: string;
  onCardLookup: () => void;
  selectedCustomer: CustomerProfile | null;
  setMatchedCustomer: React.Dispatch<React.SetStateAction<CustomerProfile | null>>;
  customers: CustomerProfile[];
  stations: Station[];
  customerBatteries: CustomerAssignedBattery[];
  stationAvailableBatteries: Battery[];
  error: string;
  fieldErrors: Record<string, string>;
  loading: boolean;
  onSubmit: () => void;
}

export const AdminSwapModal: React.FC<AdminSwapModalProps> = ({
  open,
  onClose,
  form,
  setForm,
  cardLookup,
  setCardLookup,
  lookupLoading,
  lookupError,
  onCardLookup,
  selectedCustomer,
  setMatchedCustomer,
  customers,
  stations,
  customerBatteries,
  stationAvailableBatteries,
  error,
  fieldErrors,
  loading,
  onSubmit,
}) => (
  <Modal open={open} onClose={onClose} title="Record Battery Swap">
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit();
      }}
      noValidate
      className="space-y-4"
    >
      {error && (
        <div className="p-3 rounded-lg bg-[#FEF2F2] border border-[#DC2626]/20 text-[#991B1B] text-xs font-medium">
          {error}
        </div>
      )}

      <div className="p-3.5 rounded-lg bg-[#F4F4F5] border border-[#171717]/8 space-y-2">
        <label className="block text-xs font-medium text-[#525252]">
          Lookup by Membership Card Number
        </label>
        <div className="flex gap-2">
          <div className="relative flex-1">
            <CreditCard className="w-4 h-4 text-[#737373] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              value={cardLookup}
              onChange={(e) => setCardLookup(e.target.value)}
              placeholder="EBD-CARD-100001"
              className="w-full pl-9 pr-3 h-10 rounded-lg border border-[#171717]/10 bg-white text-sm font-mono"
            />
          </div>
          <button
            type="button"
            disabled={lookupLoading}
            onClick={onCardLookup}
            className="px-3.5 h-10 rounded-lg bg-[#0F3D2E] text-white text-xs font-medium hover:bg-[#165B44] disabled:opacity-50 inline-flex items-center gap-1.5"
          >
            {lookupLoading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
            Find
          </button>
        </div>
        <FieldError message={lookupError} />
        {selectedCustomer && (
          <div className="text-xs text-[#0F3D2E] bg-[#E6F4EF] px-3 py-2 rounded-md">
            <strong>{selectedCustomer.user.full_name}</strong> ({selectedCustomer.customer_code}) ·{' '}
            {selectedCustomer.active_subscription?.plan_name || 'No active plan'} ·{' '}
            {selectedCustomer.verification_status}
          </div>
        )}
      </div>

      <div>
        <label className="block text-xs font-medium text-[#525252] mb-1">Customer *</label>
        <select
          required
          value={form.customer}
          onChange={(e) => {
            const picked = customers.find((c) => String(c.id) === e.target.value) || null;
            setMatchedCustomer(picked);
            setForm({
              ...form,
              customer: e.target.value,
              returned_battery: picked?.assigned_batteries?.[0]?.id
                ? String(picked.assigned_batteries[0].id)
                : '',
            });
          }}
          className="w-full px-3 h-11 rounded-lg border border-[#171717]/10 text-sm bg-white"
        >
          <option value="">Select customer...</option>
          {customers.map((c) => (
            <option key={c.id} value={c.id}>
              {c.customer_code} — {c.user.full_name} ({c.active_subscription?.plan_name || 'No Plan'})
            </option>
          ))}
        </select>
        <FieldError message={fieldErrors.customer} />
      </div>

      <div>
        <label className="block text-xs font-medium text-[#525252] mb-1">Swapping Station *</label>
        <select
          required
          value={form.station}
          onChange={(e) => setForm({ ...form, station: e.target.value, issued_battery: '' })}
          className="w-full px-3 h-11 rounded-lg border border-[#171717]/10 text-sm bg-white"
        >
          <option value="">Select station...</option>
          {stations
            .filter((s) => s.status === 'ACTIVE')
            .map((s) => (
              <option key={s.id} value={s.id}>
                {s.name} ({s.code})
              </option>
            ))}
        </select>
        <FieldError message={fieldErrors.station} />
      </div>

      <div>
        <label className="block text-xs font-medium text-[#525252] mb-1">
          Returned Battery (Optional for initial issue)
        </label>
        <select
          value={form.returned_battery}
          onChange={(e) => setForm({ ...form, returned_battery: e.target.value })}
          className="w-full px-3 h-11 rounded-lg border border-[#171717]/10 text-sm bg-white"
        >
          <option value="">None (Initial Issue)</option>
          {customerBatteries.map((b) => (
            <option key={b.id} value={b.id}>
              {b.battery_code} — {b.model_name}
            </option>
          ))}
        </select>
        <FieldError message={fieldErrors.returned_battery} />
      </div>

      <div>
        <label className="block text-xs font-medium text-[#525252] mb-1">Issued Charged Battery *</label>
        <select
          required
          value={form.issued_battery}
          onChange={(e) => setForm({ ...form, issued_battery: e.target.value })}
          className="w-full px-3 h-11 rounded-lg border border-[#171717]/10 text-sm bg-white"
        >
          <option value="">Select available battery at station...</option>
          {stationAvailableBatteries.map((b) => (
            <option key={b.id} value={b.id}>
              {b.battery_code} — {b.model_name} ({b.voltage}V)
            </option>
          ))}
        </select>
        <FieldError message={fieldErrors.issued_battery} />
      </div>

      <div>
        <label className="block text-xs font-medium text-[#525252] mb-1">Notes</label>
        <input
          value={form.notes}
          onChange={(e) => setForm({ ...form, notes: e.target.value })}
          className="w-full px-3 h-11 rounded-lg border border-[#171717]/10 text-sm"
          placeholder="Optional swap notes"
        />
      </div>

      <SubmitButton loading={loading} label="Complete Swap Transaction" loadingLabel="Recording swap..." />
    </form>
  </Modal>
);
