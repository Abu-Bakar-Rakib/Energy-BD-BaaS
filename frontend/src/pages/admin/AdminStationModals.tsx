import React from 'react';
import { Station, StationInventoryData } from '../../types';
import { FieldError, Modal, StatusBadge, SubmitButton } from '../../components/ui/Components';

export interface StationFormState {
  name: string;
  code: string;
  address: string;
  city: string;
  area: string;
  phone: string;
  email: string;
  latitude: string;
  longitude: string;
  operating_hours: string;
  capacity: string;
  status: string;
}

export const AdminStationFormModal: React.FC<{
  open: boolean;
  editing: Station | null;
  onClose: () => void;
  form: StationFormState;
  setForm: React.Dispatch<React.SetStateAction<StationFormState>>;
  error: string;
  fieldErrors: Record<string, string>;
  loading: boolean;
  onSubmit: () => void;
}> = ({ open, editing, onClose, form, setForm, error, fieldErrors, loading, onSubmit }) => (
  <Modal
    open={open}
    onClose={onClose}
    title={editing ? 'Edit Station' : 'Add Swapping Station'}
    maxWidth="max-w-2xl"
  >
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit();
      }}
      noValidate
      className="grid sm:grid-cols-2 gap-4"
    >
      {error && (
        <div className="sm:col-span-2 p-3 rounded-lg bg-[#FEF2F2] border border-[#DC2626]/20 text-[#991B1B] text-xs font-medium">
          {error}
        </div>
      )}
      <div>
        <label className="block text-xs font-medium text-[#525252] mb-1">Station Name *</label>
        <input
          required
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
          className="w-full px-3 h-10 rounded-lg border border-[#171717]/10 text-sm"
        />
        <FieldError message={fieldErrors.name} />
      </div>
      <div>
        <label className="block text-xs font-medium text-[#525252] mb-1">Station Code *</label>
        <input
          required
          value={form.code}
          onChange={(e) => setForm({ ...form, code: e.target.value })}
          className="w-full px-3 h-10 rounded-lg border border-[#171717]/10 text-sm font-mono"
          placeholder="EBD-DHK-05"
        />
        <FieldError message={fieldErrors.code} />
      </div>
      <div className="sm:col-span-2">
        <label className="block text-xs font-medium text-[#525252] mb-1">Address *</label>
        <input
          required
          value={form.address}
          onChange={(e) => setForm({ ...form, address: e.target.value })}
          className="w-full px-3 h-10 rounded-lg border border-[#171717]/10 text-sm"
        />
        <FieldError message={fieldErrors.address} />
      </div>
      <div>
        <label className="block text-xs font-medium text-[#525252] mb-1">City</label>
        <input
          value={form.city}
          onChange={(e) => setForm({ ...form, city: e.target.value })}
          className="w-full px-3 h-10 rounded-lg border border-[#171717]/10 text-sm"
        />
      </div>
      <div>
        <label className="block text-xs font-medium text-[#525252] mb-1">Area</label>
        <input
          value={form.area}
          onChange={(e) => setForm({ ...form, area: e.target.value })}
          className="w-full px-3 h-10 rounded-lg border border-[#171717]/10 text-sm"
        />
      </div>
      <div>
        <label className="block text-xs font-medium text-[#525252] mb-1">Phone *</label>
        <input
          required
          value={form.phone}
          onChange={(e) => setForm({ ...form, phone: e.target.value })}
          className="w-full px-3 h-10 rounded-lg border border-[#171717]/10 text-sm"
        />
        <FieldError message={fieldErrors.phone} />
      </div>
      <div>
        <label className="block text-xs font-medium text-[#525252] mb-1">Status</label>
        <select
          value={form.status}
          onChange={(e) => setForm({ ...form, status: e.target.value })}
          className="w-full px-3 h-10 rounded-lg border border-[#171717]/10 text-sm bg-white"
        >
          <option value="ACTIVE">Active</option>
          <option value="MAINTENANCE">Under Maintenance</option>
          <option value="INACTIVE">Inactive</option>
        </select>
      </div>
      <div>
        <label className="block text-xs font-medium text-[#525252] mb-1">Latitude</label>
        <input
          required
          value={form.latitude}
          onChange={(e) => setForm({ ...form, latitude: e.target.value })}
          className="w-full px-3 h-10 rounded-lg border border-[#171717]/10 text-sm font-mono"
        />
      </div>
      <div>
        <label className="block text-xs font-medium text-[#525252] mb-1">Longitude</label>
        <input
          required
          value={form.longitude}
          onChange={(e) => setForm({ ...form, longitude: e.target.value })}
          className="w-full px-3 h-10 rounded-lg border border-[#171717]/10 text-sm font-mono"
        />
      </div>
      <div>
        <label className="block text-xs font-medium text-[#525252] mb-1">Operating Hours</label>
        <input
          value={form.operating_hours}
          onChange={(e) => setForm({ ...form, operating_hours: e.target.value })}
          className="w-full px-3 h-10 rounded-lg border border-[#171717]/10 text-sm"
        />
      </div>
      <div>
        <label className="block text-xs font-medium text-[#525252] mb-1">Capacity</label>
        <input
          type="number"
          value={form.capacity}
          onChange={(e) => setForm({ ...form, capacity: e.target.value })}
          className="w-full px-3 h-10 rounded-lg border border-[#171717]/10 text-sm"
        />
      </div>
      <div className="sm:col-span-2 pt-2">
        <SubmitButton loading={loading} label="Save Station" loadingLabel="Saving..." />
      </div>
    </form>
  </Modal>
);

export const AdminStationInventoryModal: React.FC<{
  station: Station | null;
  inventory?: StationInventoryData;
  onClose: () => void;
}> = ({ station, inventory, onClose }) => (
  <Modal
    open={!!station}
    onClose={onClose}
    title={`Station Inventory: ${station?.name || ''}`}
    maxWidth="max-w-2xl"
  >
    <div className="space-y-3">
      {(inventory?.batteries || []).length === 0 ? (
        <p className="text-sm text-[#737373]">No batteries currently at this station.</p>
      ) : (
        <div className="divide-y divide-[#171717]/8 border border-[#171717]/8 rounded-xl overflow-hidden">
          {(inventory?.batteries || []).map((b) => (
            <div key={b.id} className="p-3 flex items-center justify-between text-sm">
              <div>
                <p className="font-mono font-medium text-[#171717]">{b.battery_code}</p>
                <p className="text-xs text-[#525252]">
                  {b.model_name} · {b.voltage}V {b.capacity_ah}Ah · {b.cycle_count} cycles
                </p>
              </div>
              <StatusBadge status={b.status} />
            </div>
          ))}
        </div>
      )}
    </div>
  </Modal>
);
