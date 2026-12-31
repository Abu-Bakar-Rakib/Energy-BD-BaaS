import React, { useRef, useState } from 'react';
import { Camera, Eye, EyeOff, KeyRound, Trash2, User as UserIcon } from 'lucide-react';
import { api, extractErrorMessage, extractFieldErrors } from '../../lib/api';
import { useAuth } from '../../context/AuthContext';
import { FieldError, SubmitButton } from '../../components/ui/Components';
import { useToast } from '../../components/ui/Toast';

const PasswordInput: React.FC<{
  label: string;
  name: string;
  value: string;
  visible: boolean;
  placeholder: string;
  onToggle: () => void;
  onChange: (val: string) => void;
}> = ({ label, name, value, visible, placeholder, onToggle, onChange }) => (
  <div>
    <label className="block text-xs font-medium text-[#525252] mb-1">{label}</label>
    <div className="relative">
      <input
        required
        name={name}
        autoComplete="off"
        type={visible ? 'text' : 'password'}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full pl-3 pr-10 h-10 rounded-lg border border-[#171717]/10 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#0F3D2E]"
      />
      <button
        type="button"
        onClick={onToggle}
        className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[#737373] hover:text-[#171717]"
        aria-label={visible ? `Hide ${label}` : `Show ${label}`}
      >
        {visible ? <EyeOff className="w-4 h-4" strokeWidth={1.5} /> : <Eye className="w-4 h-4" strokeWidth={1.5} />}
      </button>
    </div>
  </div>
);

export const AdminSettingsPage: React.FC = () => {
  const { user, refreshUser } = useAuth();
  const { showToast } = useToast();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [form, setForm] = useState({
    first_name: user?.first_name || '',
    last_name: user?.last_name || '',
    email: user?.email || '',
    phone: user?.phone || '',
  });
  const [showPasswordSection, setShowPasswordSection] = useState(false);
  const [pwForm, setPwForm] = useState({ current_password: '', new_password: '', confirm_password: '' });
  const [showPw, setShowPw] = useState({ current: false, next: false, confirm: false });
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(user?.avatar || null);
  const [removeAvatar, setRemoveAvatar] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setSelectedFile(file);
    setRemoveAvatar(false);
    setPreviewUrl(URL.createObjectURL(file));
  };

  const handleRemoveImage = () => {
    setSelectedFile(null);
    setPreviewUrl(null);
    setRemoveAvatar(true);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setFieldErrors({});
    if (showPasswordSection) {
      if (!pwForm.current_password) return setError('Please enter your present password.');
      if (pwForm.new_password.length < 6) return setError('New password must be at least 6 characters.');
      if (pwForm.new_password !== pwForm.confirm_password) {
        return setError('New password and retype password do not match.');
      }
    }

    setSaving(true);
    try {
      const fd = new FormData();
      fd.append('first_name', form.first_name);
      fd.append('last_name', form.last_name);
      fd.append('email', form.email);
      fd.append('phone', form.phone);

      const passwordChanged = Boolean(showPasswordSection && pwForm.new_password);
      if (passwordChanged) {
        fd.append('current_password', pwForm.current_password);
        fd.append('new_password', pwForm.new_password);
        fd.append('confirm_password', pwForm.confirm_password);
      }
      if (selectedFile) fd.append('avatar', selectedFile);
      else if (removeAvatar) fd.append('remove_avatar', 'true');

      await api.patch('/auth/me/', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      await refreshUser();
      setPwForm({ current_password: '', new_password: '', confirm_password: '' });
      setShowPasswordSection(false);
      setSelectedFile(null);
      setRemoveAvatar(false);
      showToast(passwordChanged ? 'Profile and password updated' : 'Profile settings updated');
    } catch (err) {
      setFieldErrors(extractFieldErrors(err));
      setError(extractErrorMessage(err, 'Failed to update profile'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-[#171717]">Settings</h1>
        <p className="text-sm text-[#525252] mt-0.5">Manage your staff profile, photo, and password</p>
      </div>

      {error && (
        <div className="p-3 rounded-lg bg-[#FEF2F2] border border-[#DC2626]/20 text-[#991B1B] text-xs font-medium">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate className="bg-white rounded-xl border border-[#171717]/10 p-6 space-y-6">
        <div className="flex items-center gap-5 pb-6 border-b border-[#171717]/8">
          <div className="w-16 h-16 rounded-xl bg-[#F4F4F5] border border-[#171717]/10 overflow-hidden flex items-center justify-center shrink-0">
            {previewUrl ? (
              <img src={previewUrl} alt="Staff profile" className="w-full h-full object-cover" />
            ) : (
              <UserIcon className="w-6 h-6 text-[#737373]" strokeWidth={1.5} />
            )}
          </div>
          <div className="space-y-2">
            <p className="text-sm font-medium text-[#171717]">Profile image</p>
            <div className="flex flex-wrap items-center gap-2">
              <input ref={fileInputRef} type="file" accept="image/*" onChange={handleFileChange} className="hidden" />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="h-9 px-3 inline-flex items-center gap-1.5 rounded-lg border border-[#171717]/10 bg-white text-xs font-medium text-[#171717] hover:bg-[#F4F4F5]"
              >
                <Camera className="w-3.5 h-3.5" /> Upload image
              </button>
              {previewUrl && (
                <button
                  type="button"
                  onClick={handleRemoveImage}
                  className="h-9 px-3 inline-flex items-center gap-1.5 rounded-lg border border-[#171717]/10 bg-white text-xs font-medium text-[#DC2626] hover:bg-[#FEF2F2]"
                >
                  <Trash2 className="w-3.5 h-3.5" /> Remove
                </button>
              )}
            </div>
          </div>
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-[#525252] mb-1">First name *</label>
            <input
              required
              value={form.first_name}
              onChange={(e) => setForm({ ...form, first_name: e.target.value })}
              className="w-full px-3 h-10 rounded-lg border border-[#171717]/10 text-sm"
            />
            <FieldError message={fieldErrors.first_name} />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#525252] mb-1">Last name</label>
            <input
              value={form.last_name}
              onChange={(e) => setForm({ ...form, last_name: e.target.value })}
              className="w-full px-3 h-10 rounded-lg border border-[#171717]/10 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#525252] mb-1">Email *</label>
            <input
              required
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="w-full px-3 h-10 rounded-lg border border-[#171717]/10 text-sm"
            />
            <FieldError message={fieldErrors.email} />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#525252] mb-1">Phone</label>
            <input
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              className="w-full px-3 h-10 rounded-lg border border-[#171717]/10 text-sm"
            />
          </div>
        </div>

        <div className="pt-4 border-t border-[#171717]/8 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-[#171717]">Password</p>
              <p className="text-xs text-[#737373]">Update your account password</p>
            </div>
            <button
              type="button"
              onClick={() => {
                setShowPasswordSection((prev) => !prev);
                setPwForm({ current_password: '', new_password: '', confirm_password: '' });
                setError('');
              }}
              className="h-9 px-3 inline-flex items-center gap-1.5 rounded-lg border border-[#171717]/10 bg-white text-xs font-medium text-[#171717] hover:bg-[#F4F4F5]"
            >
              <KeyRound className="w-3.5 h-3.5" />
              {showPasswordSection ? 'Cancel' : 'Change password'}
            </button>
          </div>

          {showPasswordSection && (
            <div className="space-y-3 rounded-xl bg-[#FAFAFA] border border-[#171717]/8 p-4">
              <PasswordInput
                label="Present password"
                name="ebd_present_pw"
                value={pwForm.current_password}
                visible={showPw.current}
                placeholder="Enter present password"
                onToggle={() => setShowPw({ ...showPw, current: !showPw.current })}
                onChange={(v) => setPwForm({ ...pwForm, current_password: v })}
              />
              <div className="grid sm:grid-cols-2 gap-3">
                <PasswordInput
                  label="New password"
                  name="ebd_new_pw"
                  value={pwForm.new_password}
                  visible={showPw.next}
                  placeholder="Minimum 6 characters"
                  onToggle={() => setShowPw({ ...showPw, next: !showPw.next })}
                  onChange={(v) => setPwForm({ ...pwForm, new_password: v })}
                />
                <PasswordInput
                  label="Retype new password"
                  name="ebd_confirm_pw"
                  value={pwForm.confirm_password}
                  visible={showPw.confirm}
                  placeholder="Retype new password"
                  onToggle={() => setShowPw({ ...showPw, confirm: !showPw.confirm })}
                  onChange={(v) => setPwForm({ ...pwForm, confirm_password: v })}
                />
              </div>
            </div>
          )}
        </div>

        <div className="sm:w-44 sm:ml-auto">
          <SubmitButton loading={saving} label="Save changes" loadingLabel="Saving..." />
        </div>
      </form>
    </div>
  );
};
