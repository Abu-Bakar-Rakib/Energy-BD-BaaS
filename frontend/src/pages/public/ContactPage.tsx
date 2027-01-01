import React, { useState } from 'react';
import { Check, Mail, MapPin, Phone, Send } from 'lucide-react';
import { FieldError } from '../../components/ui/Components';
import { useToast } from '../../components/ui/Toast';

export const ContactPage: React.FC = () => {
  const { showToast } = useToast();
  const [sent, setSent] = useState(false);
  const [form, setForm] = useState({ name: '', contact: '', message: '' });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors: Record<string, string> = {};
    if (!form.name.trim()) nextErrors.name = 'Please enter your name.';
    if (!form.contact.trim()) nextErrors.contact = 'Please enter your phone number or email.';
    if (form.message.trim().length < 5) nextErrors.message = 'Please write a short message.';
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }
    setErrors({});
    setSent(true);
    showToast('Message received. Our Dhaka team will reply shortly.');
  };

  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-6 pt-6 pb-12 grid md:grid-cols-2 gap-10">
      <div className="space-y-5">
        <p className="text-sm font-medium text-[#0F3D2E]">Contact</p>
        <h1 className="text-3xl sm:text-4xl font-medium tracking-tight text-[#171717]">Get in touch with Energy BD</h1>
        <p className="text-base text-[#404040] leading-relaxed">
          Questions about Easybike plans, fleet partnerships, or station locations? Reach our Dhaka operations team.
        </p>
        <div className="space-y-3 pt-2 text-sm text-[#262626]">
          <div className="flex items-center gap-3">
            <MapPin className="w-4 h-4 text-[#404040]" strokeWidth={1.75} />
            <span>Dhaka, Bangladesh</span>
          </div>
          <div className="flex items-center gap-3">
            <Phone className="w-4 h-4 text-[#404040]" strokeWidth={1.75} />
            <span className="font-mono">01400334960</span>
          </div>
          <div className="flex items-center gap-3">
            <Mail className="w-4 h-4 text-[#404040]" strokeWidth={1.75} />
            <span>support@energybd.com</span>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl p-6 border border-[#171717]/10">
        {sent ? (
          <div className="text-center py-10 space-y-3">
            <Check className="w-8 h-8 text-[#16A34A] mx-auto" strokeWidth={1.5} />
            <h3 className="text-lg font-medium text-[#171717]">Message received</h3>
            <p className="text-sm text-[#525252]">Our support team will respond within 24 hours.</p>
            <button
              type="button"
              onClick={() => {
                setSent(false);
                setForm({ name: '', contact: '', message: '' });
              }}
              className="text-sm font-medium text-[#0F3D2E] hover:underline"
            >
              Send another message
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-[#525252] mb-1">Full name</label>
              <input
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full px-3 h-10 rounded-lg border border-[#171717]/10 text-sm"
                placeholder="Your name"
              />
              <FieldError message={errors.name} />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#525252] mb-1">Phone or email</label>
              <input
                value={form.contact}
                onChange={(e) => setForm({ ...form, contact: e.target.value })}
                className="w-full px-3 h-10 rounded-lg border border-[#171717]/10 text-sm"
                placeholder="01400334960"
              />
              <FieldError message={errors.contact} />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#525252] mb-1">Message</label>
              <textarea
                rows={4}
                value={form.message}
                onChange={(e) => setForm({ ...form, message: e.target.value })}
                className="w-full p-3 rounded-lg border border-[#171717]/10 text-sm"
                placeholder="How can we help"
              />
              <FieldError message={errors.message} />
            </div>
            <button
              type="submit"
              className="w-full h-11 inline-flex items-center justify-center gap-2 rounded-lg bg-[#0F3D2E] text-white font-medium text-sm hover:bg-[#165B44] transition-colors duration-150"
            >
              <Send className="w-4 h-4" strokeWidth={1.5} /> Send message
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
