import React, { useEffect, useState } from 'react';
import { CheckCircle2, ExternalLink, X } from 'lucide-react';
import { CONTACT_INFO } from '../data/contact';
import { BookingFormValues, validateBookingForm } from '../utils/booking';

interface BookingModalProps {
  open: boolean;
  onClose: () => void;
}

const INITIAL_FORM: BookingFormValues = {
  name: '',
  contact: '',
  city: 'Indore',
  projectType: 'Reel Production & Events',
  notes: '',
};

export function BookingModal({ open, onClose }: BookingModalProps) {
  const [form, setForm] = useState<BookingFormValues>(INITIAL_FORM);
  const [errors, setErrors] = useState<Partial<Record<'name' | 'contact' | 'notes', string>>>({});
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validation = validateBookingForm(form);
    if (!validation.valid) {
      setErrors(validation.errors);
      return;
    }
    setErrors({});
    setSubmitted(true);
  };

  const handleResetAndClose = () => {
    setSubmitted(false);
    setForm(INITIAL_FORM);
    setErrors({});
    onClose();
  };

  const whatsappSummaryUrl = `${CONTACT_INFO.whatsappHref}?text=${encodeURIComponent(
    `Hi Clipzo Studio, I'm ${form.name.trim()} (${form.city}). Looking for ${form.projectType}. ${form.notes.trim()}`
  )}`;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="booking-modal-title"
      className="fixed inset-0 z-[75] flex items-center justify-center overflow-y-auto bg-black/68 p-3 sm:p-4"
      onClick={handleResetAndClose}
    >
      <div
        className="glass-panel relative my-auto w-full max-w-lg max-h-[calc(100dvh-1.5rem)] sm:max-h-[calc(100dvh-2rem)] overflow-y-auto p-5 sm:p-8"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={handleResetAndClose}
          aria-label="Close booking modal"
          className="glass-btn-subtle absolute top-4 right-4 flex h-11 w-11 items-center justify-center rounded-full text-white hover:bg-white/[0.2] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60"
        >
          <X className="w-5 h-5" />
        </button>

        {!submitted ? (
          <>
            <p className="text-xs font-medium tracking-widest text-violet-300 uppercase">
              Discovery Session
            </p>
            <h2
              id="booking-modal-title"
              className="mt-1.5 text-2xl sm:text-3xl font-semibold text-white"
            >
              Book a{' '}
              <span className="font-serif italic font-semibold text-violet-300">15-min Call</span>
            </h2>
            <p className="mt-1.5 text-sm text-zinc-400">
              Share your launch timeline or shoot brief. Our directors respond directly within a
              few hours.
            </p>

            <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
              <div>
                <label htmlFor="booking-name" className="block text-xs font-medium text-zinc-300 mb-1.5">
                  Name or Brand
                </label>
                <input
                  id="booking-name"
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                  placeholder="e.g., Aarav Sharma / Lumina Labs"
                  className="h-11 w-full rounded-xl border border-white/15 bg-white/[0.04] px-3.5 text-sm text-white placeholder:text-zinc-500 focus:border-violet-400 focus:outline-none"
                />
                {errors.name && (
                  <p role="alert" className="mt-1 text-xs text-rose-400">
                    {errors.name}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="booking-contact"
                  className="block text-xs font-medium text-zinc-300 mb-1.5"
                >
                  WhatsApp Number or Email
                </label>
                <input
                  id="booking-contact"
                  type="text"
                  value={form.contact}
                  onChange={(e) => setForm((f) => ({ ...f, contact: e.target.value }))}
                  placeholder="+91 98765 43210 or founder@brand.in"
                  className="h-11 w-full rounded-xl border border-white/15 bg-white/[0.04] px-3.5 text-sm text-white placeholder:text-zinc-500 focus:border-violet-400 focus:outline-none"
                />
                {errors.contact && (
                  <p role="alert" className="mt-1 text-xs text-rose-400">
                    {errors.contact}
                  </p>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="booking-city"
                    className="block text-xs font-medium text-zinc-300 mb-1.5"
                  >
                    City / Region
                  </label>
                  <select
                    id="booking-city"
                    value={form.city}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, city: e.target.value as BookingFormValues['city'] }))
                    }
                    className="h-11 w-full rounded-xl border border-white/15 bg-white/[0.06] px-3 text-sm text-white focus:border-white/40 focus:outline-none"
                  >
                    <option value="Indore" className="bg-[#121020] text-white">Indore</option>
                    <option value="Bhopal" className="bg-[#121020] text-white">Bhopal</option>
                    <option value="Pan-India" className="bg-[#121020] text-white">Pan-India</option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="booking-type"
                    className="block text-xs font-medium text-zinc-300 mb-1.5"
                  >
                    Scope
                  </label>
                  <select
                    id="booking-type"
                    value={form.projectType}
                    onChange={(e) =>
                      setForm((f) => ({
                        ...f,
                        projectType: e.target.value as BookingFormValues['projectType'],
                      }))
                    }
                    className="h-11 w-full rounded-xl border border-white/15 bg-white/[0.06] px-3 text-sm text-white focus:border-white/40 focus:outline-none"
                  >
                    <option value="Reel Production & Events" className="bg-[#121020] text-white">Reel Production &amp; Events</option>
                    <option value="Brand Identity & Design" className="bg-[#121020] text-white">Brand Identity &amp; Design</option>
                    <option value="Commercial / UGC Shoot" className="bg-[#121020] text-white">Commercial / UGC Shoot</option>
                    <option value="Web Design & Development" className="bg-[#121020] text-white">Web Design &amp; Development</option>
                  </select>
                </div>
              </div>

              <div>
                <label
                  htmlFor="booking-notes"
                  className="block text-xs font-medium text-zinc-300 mb-1.5"
                >
                  Project Brief (Optional)
                </label>
                <textarea
                  id="booking-notes"
                  rows={3}
                  value={form.notes}
                  onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))}
                  placeholder="Tell us about your shoot date, deliverables, or brand goals..."
                  className="w-full rounded-xl border border-white/15 bg-white/[0.04] p-3 text-sm text-white placeholder:text-zinc-500 focus:border-violet-400 focus:outline-none"
                />
                {errors.notes && (
                  <p role="alert" className="mt-1 text-xs text-rose-400">
                    {errors.notes}
                  </p>
                )}
              </div>

              <div className="pt-2 flex flex-wrap items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={handleResetAndClose}
                  className="glass-btn-subtle h-11 px-5 rounded-full text-sm font-medium text-zinc-200 hover:bg-white/[0.18] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="glass-btn h-11 px-6 rounded-full text-white text-sm font-semibold hover:bg-white/[0.26] transition-colors cursor-pointer"
                >
                  Confirm Discovery Call
                </button>
              </div>
            </form>
          </>
        ) : (
          <div className="py-4 text-center">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full border border-white/25 bg-white/[0.12] text-violet-200">
              <CheckCircle2 className="w-7 h-7" />
            </div>
            <h2 id="booking-modal-title" className="text-2xl font-semibold text-white">
              Request Logged for {form.name}
            </h2>
            <p className="mt-2 text-sm text-zinc-200">
              We’ve prepared your {form.projectType} brief for {form.city}. Krishna &amp; Harsh will
              reach out via <span className="text-white font-medium">{form.contact}</span>.
            </p>

            <div className="mt-6 flex flex-col sm:flex-row items-center justify-center gap-3">
              <a
                href={whatsappSummaryUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="glass-btn inline-flex h-11 px-6 items-center gap-2 rounded-full text-white text-sm font-semibold hover:bg-white/[0.26]"
              >
                <span>Send Instantly on WhatsApp</span>
                <ExternalLink className="w-4 h-4" />
              </a>
              <button
                type="button"
                onClick={handleResetAndClose}
                className="glass-btn-subtle h-11 px-6 rounded-full text-sm font-medium text-white hover:bg-white/[0.18] cursor-pointer"
              >
                Done
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
