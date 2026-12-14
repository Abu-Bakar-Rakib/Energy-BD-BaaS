import React, { useRef, useState } from 'react';
import { Camera, Check, Eye, EyeOff, KeyRound, Trash2, User as UserIcon } from 'lucide-react';
import { api, extractErrorMessage } from '../../lib/api';
import { useAuth } from '../../context/AuthContext';

export const AdminSettingsPage: React.FC = () => {
  const { user, refreshUser } = useAuth();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [form, setForm] = useState({
    first_name: user?.first_name || '',
    last_name: user?.last_name || '',
    email: user?.email || '',
    phone: user?.phone || '',
  });

  const [showPasswordSection, setShowPasswordSection] = useState(false);
  const [pwForm, setPwForm] = useState({
    current_password: '',
    new_password: '',
    confirm_password: '',
  });
  const [showPw, setShowPw] = useState({
    current: false,
    next: false,
    confirm: false,
  });

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(user?.avatar || null);
  const [removeAvatar, setRemoveAvatar] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [savedMsg, setSavedMsg] = useState('');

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
    setSavedMsg('');

    if (showPasswordSection) {
      if (!pwForm.current_password) {
        setError('Please enter your present password.');
        return;
      }
      if (pwForm.new_password.length < 6) {
        setError('New password must be at least 6 characters.');
        return;
      }
      if (pwForm.new_password !== pwForm.confirm_password) {
        setError('New password and retype password do not match.');
        return;
      }
    }

    setSaving(true);
    try {
      const fd = new FormData();
      fd.append('first_name', form.first_name);
      fd.append('last_name', form.last_name);
      fd.append('email', form.email);
      fd.append('phone', form.phone);

      if (showPasswordSection && pwForm.new_password) {
        fd.append('current_password', pwForm.current_password);
        fd.append('new_password', pwForm.new_password);
        fd.append('confirm_password', pwForm.confirm_password);
      }
      if (selectedFile) {
        fd.append('avatar', selectedFile);
      } else if (removeAvatar) {
        fd.append('remove_avatar', 'true');
      }

      const passwordChanged = Boolean(showPasswordSection && pwForm.new_password);
      await api.patch('/auth/me/', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      await refreshUser();
      setPwForm({ current_password: '', new_password: '', confirm_password: '' });
      setShowPasswordSection(false);
      setSelectedFile(null);
      setRemoveAvatar(false);
      setSavedMsg(passwordChanged ? 'Profile and password updated. Use your new password on next sign in.' : 'Profile settings updated');
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to update profile'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-medium tracking-tight text-[#171717]">Settings</h1>
        <p className="text-sm text-[#737373] mt-0.5">Manage your admin profile, photo, and password</p>
      </div>

      {error && (
        <div className="p-3 rounded-lg bg-[#FEF2F2] border border-[#DC2626]/20 text-[#991B1B] text-xs font-medium">
          {error}
        </div>
      )}
      {savedMsg && (
        <div className="p-3 rounded-lg bg-[#F0FDF4] border border-[#16A34A]/20 text-[#166534] text-xs font-medium flex items-center gap-2">
          <Check className="w-4 h-4" strokeWidth={1.5} /> {savedMsg}
        </div>
      )}

      <form onSubmit={handleSubmit} className="bg-white rounded-xl border border-[#171717]/8 p-6 space-y-6">
        {/* Profile Image */}
        <div className="flex items-center gap-5 pb-6 border-b border-[#171717]/8">
          <div className="w-16 h-16 rounded-xl bg-[#F4F4F5] border border-[#171717]/10 overflow-hidden flex items-center justify-center shrink-0">
            {previewUrl ? (
              <img src={previewUrl} alt="Admin profile" className="w-full h-full object-cover" />
            ) : (
              <UserIcon className="w-6 h-6 text-[#737373]" strokeWidth={1.5} />
            )}
          </div>
          <div className="space-y-2">
            <p className="text-sm font-medium text-[#171717]">Profile image</p>
            <div className="flex flex-wrap items-center gap-2">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="h-8 px-3 inline-flex items-center gap-1.5 rounded-lg border border-[#171717]/10 bg-white text-xs font-medium text-[#171717] hover:bg-[#F4F4F5] transition-colors duration-150"
              >
                <Camera className="w-3.5 h-3.5" strokeWidth={1.5} /> Upload image
              </button>
              {previewUrl && (
                <button
                  type="button"
                  onClick={handleRemoveImage}
                  className="h-8 px-3 inline-flex items-center gap-1.5 rounded-lg border border-[#171717]/10 bg-white text-xs font-medium text-[#DC2626] hover:bg-[#FEF2F2] transition-colors duration-150"
                >
                  <Trash2 className="w-3.5 h-3.5" strokeWidth={1.5} /> Remove
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Profile Fields */}
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-[#525252] mb-1">First name</label>
            <input
              required
              value={form.first_name}
              onChange={(e) => setForm({ ...form, first_name: e.target.value })}
              className="w-full px-3 h-10 rounded-lg border border-[#171717]/10 text-sm focus:outline-none focus:ring-2 focus:ring-[#0F3D2E]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#525252] mb-1">Last name</label>
            <input
              value={form.last_name}
              onChange={(e) => setForm({ ...form, last_name: e.target.value })}
              className="w-full px-3 h-10 rounded-lg border border-[#171717]/10 text-sm focus:outline-none focus:ring-2 focus:ring-[#0F3D2E]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#525252] mb-1">Email</label>
            <input
              required
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="w-full px-3 h-10 rounded-lg border border-[#171717]/10 text-sm focus:outline-none focus:ring-2 focus:ring-[#0F3D2E]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#525252] mb-1">Phone</label>
            <input
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              className="w-full px-3 h-10 rounded-lg border border-[#171717]/10 text-sm focus:outline-none focus:ring-2 focus:ring-[#0F3D2E]"
            />
          </div>
        </div>

        {/* Change Password Section */}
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
              className="h-8 px-3 inline-flex items-center gap-1.5 rounded-lg border border-[#171717]/10 bg-white text-xs font-medium text-[#171717] hover:bg-[#F4F4F5] transition-colors duration-150"
            >
              <KeyRound className="w-3.5 h-3.5" strokeWidth={1.5} />
              {showPasswordSection ? 'Cancel' : 'Change password'}
            </button>
          </div>

          {showPasswordSection && (
            <div className="space-y-3 rounded-xl bg-[#FAFAFA] border border-[#171717]/8 p-4">
              <div>
                <label className="block text-xs font-medium text-[#525252] mb-1">Present password</label>
                <div className="relative">
                  <input
                    required
                    autoComplete="off"
                    name="ebd_present_pw"
                    type={showPw.current ? 'text' : 'password'}
                    value={pwForm.current_password}
                    onChange={(e) => setPwForm({ ...pwForm, current_password: e.target.value })}
                    placeholder="Enter present password"
                    className="w-full pl-3 pr-10 h-10 rounded-lg border border-[#171717]/10 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#0F3D2E]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPw({ ...showPw, current: !showPw.current })}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[#737373] hover:text-[#171717]"
                    aria-label={showPw.current ? 'Hide present password' : 'Show present password'}
                  >
                    {showPw.current ? <EyeOff className="w-4 h-4" strokeWidth={1.5} /> : <Eye className="w-4 h-4" strokeWidth={1.5} />}
                  </button>
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-[#525252] mb-1">New password</label>
                  <div className="relative">
                    <input
                      required
                      minLength={6}
                      autoComplete="new-password"
                      name="ebd_new_pw"
                      type={showPw.next ? 'text' : 'password'}
                      value={pwForm.new_password}
                      onChange={(e) => setPwForm({ ...pwForm, new_password: e.target.value })}
                      placeholder="Minimum 6 characters"
                      className="w-full pl-3 pr-10 h-10 rounded-lg border border-[#171717]/10 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#0F3D2E]"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPw({ ...showPw, next: !showPw.next })}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[#737373] hover:text-[#171717]"
                      aria-label={showPw.next ? 'Hide new password' : 'Show new password'}
                    >
                      {showPw.next ? <EyeOff className="w-4 h-4" strokeWidth={1.5} /> : <Eye className="w-4 h-4" strokeWidth={1.5} />}
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#525252] mb-1">Retype new password</label>
                  <div className="relative">
                    <input
                      required
                      minLength={6}
                      autoComplete="new-password"
                      name="ebd_confirm_pw"
                      type={showPw.confirm ? 'text' : 'password'}
                      value={pwForm.confirm_password}
                      onChange={(e) => setPwForm({ ...pwForm, confirm_password: e.target.value })}
                      placeholder="Retype new password"
                      className="w-full pl-3 pr-10 h-10 rounded-lg border border-[#171717]/10 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#0F3D2E]"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPw({ ...showPw, confirm: !showPw.confirm })}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[#737373] hover:text-[#171717]"
                      aria-label={showPw.confirm ? 'Hide retyped password' : 'Show retyped password'}
                    >
                      {showPw.confirm ? <EyeOff className="w-4 h-4" strokeWidth={1.5} /> : <Eye className="w-4 h-4" strokeWidth={1.5} />}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="h-10 px-5 rounded-lg bg-[#0F3D2E] text-white text-sm font-medium hover:bg-[#165B44] disabled:opacity-50 transition-colors duration-150"
          >
            {saving ? 'Saving' : 'Save changes'}
          </button>
        </div>
      </form>
    </div>
  );
};
