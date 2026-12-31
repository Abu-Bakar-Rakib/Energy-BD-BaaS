import React from 'react';
import {
  Battery,
  BatteryHistoryData,
  BatteryModel,
  Station,
} from '../../types';
import { FieldError, Modal, SubmitButton } from '../../components/ui/Components';

interface RegisterBatteryModalProps {
  open: boolean;
  onClose: () => void;
  form: {
    battery_code: string;
    serial_number: string;
    model: string;
    status: string;
    current_station: string;
  };
  setForm: React.Dispatch<
    React.SetStateAction<{
      battery_code: string;
      serial_number: string;
      model: string;
      status: string;
      current_station: string;
    }>
  >;
  models: BatteryModel[];
  stations: Station[];
  error: string;
  fieldErrors: Record<string, string>;
  loading: boolean;
  onSubmit: () => void;
}

export const RegisterBatteryModal: React.FC<RegisterBatteryModalProps> = ({
  open,
  onClose,
  form,
  setForm,
  models,
  stations,
  error,
  fieldErrors,
  loading,
  onSubmit,
}) => (
  <Modal open={open} onClose={onClose} title="Register New Battery">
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
        <label className="block text-xs font-medium text-[#525252] mb-1">Battery Code *</label>
        <input
          required
          value={form.battery_code}
          onChange={(e) => setForm({ ...form, battery_code: e.target.value })}
          placeholder="EBD-BAT-025"
          className="w-full px-3 h-11 rounded-lg border border-[#171717]/10 text-sm font-mono"
        />
        <FieldError message={fieldErrors.battery_code} />
      </div>
      <div>
        <label className="block text-xs font-medium text-[#525252] mb-1">Serial Number *</label>
        <input
          required
          value={form.serial_number}
          onChange={(e) => setForm({ ...form, serial_number: e.target.value })}
          placeholder="SN-LFP-2026-1025"
          className="w-full px-3 h-11 rounded-lg border border-[#171717]/10 text-sm font-mono"
        />
        <FieldError message={fieldErrors.serial_number} />
      </div>
      <div>
        <label className="block text-xs font-medium text-[#525252] mb-1">Battery Model *</label>
        <select
          required
          value={form.model}
          onChange={(e) => setForm({ ...form, model: e.target.value })}
          className="w-full px-3 h-11 rounded-lg border border-[#171717]/10 text-sm bg-white"
        >
          <option value="">Select model...</option>
          {models.map((m) => (
            <option key={m.id} value={m.id}>
              {m.name} ({m.voltage}V {m.capacity_ah}Ah)
            </option>
          ))}
        </select>
        <FieldError message={fieldErrors.model} />
      </div>
      <div>
        <label className="block text-xs font-medium text-[#525252] mb-1">Assign to Station</label>
        <select
          value={form.current_station}
          onChange={(e) => setForm({ ...form, current_station: e.target.value })}
          className="w-full px-3 h-11 rounded-lg border border-[#171717]/10 text-sm bg-white"
        >
          <option value="">Central Warehouse</option>
          {stations.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name} ({s.code})
            </option>
          ))}
        </select>
      </div>
      <SubmitButton loading={loading} label="Register Battery" loadingLabel="Registering..." />
    </form>
  </Modal>
);

interface SendMaintenanceModalProps {
  battery: Battery | null;
  onClose: () => void;
  form: { maintenance_type: string; description: string; cost_bdt: string };
  setForm: React.Dispatch<
    React.SetStateAction<{ maintenance_type: string; description: string; cost_bdt: string }>
  >;
  loading: boolean;
  onSubmit: () => void;
}

export const SendMaintenanceModal: React.FC<SendMaintenanceModalProps> = ({
  battery,
  onClose,
  form,
  setForm,
  loading,
  onSubmit,
}) => (
  <Modal open={!!battery} onClose={onClose} title={`Send ${battery?.battery_code || ''} to Maintenance`}>
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit();
      }}
      className="space-y-4"
    >
      <div>
        <label className="block text-xs font-medium text-[#525252] mb-1">Maintenance Type *</label>
        <input
          required
          value={form.maintenance_type}
          onChange={(e) => setForm({ ...form, maintenance_type: e.target.value })}
          className="w-full px-3 h-11 rounded-lg border border-[#171717]/10 text-sm"
        />
      </div>
      <div>
        <label className="block text-xs font-medium text-[#525252] mb-1">Description *</label>
        <textarea
          required
          rows={3}
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
          className="w-full p-3 rounded-lg border border-[#171717]/10 text-sm"
        />
      </div>
      <div>
        <label className="block text-xs font-medium text-[#525252] mb-1">Estimated Cost (BDT)</label>
        <input
          type="number"
          value={form.cost_bdt}
          onChange={(e) => setForm({ ...form, cost_bdt: e.target.value })}
          className="w-full px-3 h-11 rounded-lg border border-[#171717]/10 text-sm"
        />
      </div>
      <SubmitButton loading={loading} label="Confirm Maintenance" loadingLabel="Sending..." />
    </form>
  </Modal>
);

export const BatteryHistoryModal: React.FC<{
  battery: Battery | null;
  historyData?: BatteryHistoryData;
  onClose: () => void;
}> = ({ battery, historyData, onClose }) => (
  <Modal
    open={!!battery}
    onClose={onClose}
    title={`History: ${battery?.battery_code || ''}`}
    maxWidth="max-w-2xl"
  >
    <div className="space-y-4 text-sm">
      <h4 className="font-medium text-[#0F3D2E]">Movement &amp; Assignment Log</h4>
      {(historyData?.assignments || []).length === 0 ? (
        <p className="text-xs text-[#737373]">No assignment movements recorded yet.</p>
      ) : (
        <div className="divide-y divide-[#171717]/8 border border-[#171717]/8 rounded-xl overflow-hidden">
          {(historyData?.assignments || []).map((a) => (
            <div key={a.id} className="p-3 flex justify-between gap-3 text-xs">
              <div>
                <span className="font-medium text-[#171717]">{a.assignment_type.replace(/_/g, ' ')}</span>
                <p className="text-[#525252]">
                  {a.customer_code ? `Customer: ${a.customer_code}` : ''}{' '}
                  {a.station_name ? `Station: ${a.station_name}` : ''} · {a.notes}
                </p>
              </div>
              <span className="font-mono text-[#737373] shrink-0">
                {new Date(a.created_at).toLocaleDateString()}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  </Modal>
);
