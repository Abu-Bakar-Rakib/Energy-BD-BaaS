import React from 'react';
import { SubscriptionPlan } from '../../types';
import { FieldError, Modal, SubmitButton } from '../../components/ui/Components';

export interface PlanFormState {
  name: string;
  slug: string;
  description: string;
  price_bdt: string;
  duration_days: string;
  swap_limit: string;
  is_popular: boolean;
  is_active: boolean;
}

export const AdminSubscriptionModal: React.FC<{
  open: boolean;
  editingPlan: SubscriptionPlan | null;
  onClose: () => void;
  form: PlanFormState;
  setForm: React.Dispatch<React.SetStateAction<PlanFormState>>;
  error: string;
  fieldErrors: Record<string, string>;
  loading: boolean;
  onSubmit: () => void;
}> = ({ open, editingPlan, onClose, form, setForm, error, fieldErrors, loading, onSubmit }) => (
  <Modal
    open={open}
    onClose={onClose}
    title={editingPlan ? 'Edit Plan' : 'Create Subscription Plan'}
  >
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
      <div>
        <label className="block text-xs font-medium text-[#525252] mb-1">Plan Name *</label>
        <input
          required
          value={form.name}
          onChange={(e) =>
            setForm({
              ...form,
              name: e.target.value,
              slug: editingPlan ? form.slug : e.target.value.toLowerCase().replace(/\s+/g, '-'),
            })
          }
          className="w-full px-3 h-10 rounded-lg border border-[#171717]/10 text-sm"
        />
        <FieldError message={fieldErrors.name} />
      </div>
      <div>
        <label className="block text-xs font-medium text-[#525252] mb-1">Slug *</label>
        <input
          required
          value={form.slug}
          onChange={(e) => setForm({ ...form, slug: e.target.value })}
          className="w-full px-3 h-10 rounded-lg border border-[#171717]/10 text-sm font-mono"
        />
        <FieldError message={fieldErrors.slug} />
      </div>
      <div>
        <label className="block text-xs font-medium text-[#525252] mb-1">Description *</label>
        <textarea
          required
          rows={2}
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
          className="w-full p-3 rounded-lg border border-[#171717]/10 text-sm"
        />
        <FieldError message={fieldErrors.description} />
      </div>
      <div className="grid grid-cols-3 gap-3">
        <div>
          <label className="block text-xs font-medium text-[#525252] mb-1">Price (BDT) *</label>
          <input
            required
            type="number"
            value={form.price_bdt}
            onChange={(e) => setForm({ ...form, price_bdt: e.target.value })}
            className="w-full px-3 h-10 rounded-lg border border-[#171717]/10 text-sm"
          />
          <FieldError message={fieldErrors.price_bdt} />
        </div>
        <div>
          <label className="block text-xs font-medium text-[#525252] mb-1">Duration (Days)</label>
          <input
            required
            type="number"
            value={form.duration_days}
            onChange={(e) => setForm({ ...form, duration_days: e.target.value })}
            className="w-full px-3 h-10 rounded-lg border border-[#171717]/10 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-[#525252] mb-1">Swap Limit</label>
          <input
            type="number"
            placeholder="Unlimited"
            value={form.swap_limit}
            onChange={(e) => setForm({ ...form, swap_limit: e.target.value })}
            className="w-full px-3 h-10 rounded-lg border border-[#171717]/10 text-sm"
          />
        </div>
      </div>
      <SubmitButton loading={loading} label="Save Plan" loadingLabel="Saving..." />
    </form>
  </Modal>
);
