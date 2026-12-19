import { useCallback, useEffect, useRef, useState } from 'react';
import { AlertCircle, CheckCircle2, Loader2, Send } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { PROPERTIES } from '../data/properties';
import type { InquiryFormData } from '../types';
import { TurnstileWidget } from './TurnstileWidget';

interface InquiryFormProps {
  activePropertyId: string;
  focusTimestamp: number;
}

const TURNSTILE_SITE_KEY = (import.meta.env.VITE_TURNSTILE_SITE_KEY as string | undefined)?.trim() ?? '';

const INITIAL_FORM: InquiryFormData = {
  propertyId: PROPERTIES[0].id,
  checkIn: '',
  checkOut: '',
  guests: '2',
  fullName: '',
  email: '',
  phone: '',
  message: '',
  website: '',
};

export function InquiryForm({ activePropertyId, focusTimestamp }: InquiryFormProps) {
  const { language, t } = useLanguage();
  const [form, setForm] = useState<InquiryFormData>({
    ...INITIAL_FORM,
    propertyId: activePropertyId || PROPERTIES[0].id,
  });
  const [turnstileToken, setTurnstileToken] = useState('');
  const [resetTurnstile, setResetTurnstile] = useState(0);
  const [errors, setErrors] = useState<Partial<Record<keyof InquiryFormData | 'turnstile', string>>>({});
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
  const [serverError, setServerError] = useState('');
  const nameInputRef = useRef<HTMLInputElement | null>(null);

  // Sync inquiry property dropdown whenever the active residence changes from header menu
  useEffect(() => {
    if (activePropertyId) {
      const targetProp = PROPERTIES.find((p) => p.id === activePropertyId);
      const maxAllowed = targetProp?.specs.maxGuests ?? 6;
      setForm((prev) => {
        const currentGuests = Number(prev.guests) || 2;
        const clampedGuests = String(Math.min(Math.max(currentGuests, 1), maxAllowed));
        return { ...prev, propertyId: activePropertyId, guests: clampedGuests };
      });
      setStatus((prev) => (prev === 'success' ? 'idle' : prev));
      setErrors((prev) => ({ ...prev, propertyId: undefined }));
    }
  }, [activePropertyId]);

  useEffect(() => {
    if (focusTimestamp > 0) {
      const timer = window.setTimeout(() => {
        nameInputRef.current?.focus({ preventScroll: true });
      }, 600);
      return () => window.clearTimeout(timer);
    }
  }, [focusTimestamp]);

  const handleTurnstileToken = useCallback((token: string) => {
    setTurnstileToken(token);
    if (token) {
      setErrors((prev) => ({ ...prev, turnstile: undefined }));
    }
  }, []);

  const selectedProperty = PROPERTIES.find((p) => p.id === form.propertyId);
  const maxGuestsForSelected = selectedProperty?.specs.maxGuests ?? 6;

  const isValidIsoDate = (value: string): boolean => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
    const [y, m, d] = value.split('-').map(Number);
    if (y < 2024 || y > 2035 || m < 1 || m > 12 || d < 1 || d > 31) return false;
    const parsed = new Date(Date.UTC(y, m - 1, d));
    return parsed.getUTCFullYear() === y && parsed.getUTCMonth() === m - 1 && parsed.getUTCDate() === d;
  };

  const validate = (): boolean => {
    const nextErrors: Partial<Record<keyof InquiryFormData | 'turnstile', string>> = {};

    if (!form.propertyId || !selectedProperty) {
      nextErrors.propertyId = t.inquiry.validation.property;
    }
    if (form.fullName.trim().length < 2 || form.fullName.trim().length > 120) {
      nextErrors.fullName = t.inquiry.validation.name;
    }
    const emailTrimmed = form.email.trim();
    if (emailTrimmed.length > 180 || /\s/.test(emailTrimmed) || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(emailTrimmed)) {
      nextErrors.email = t.inquiry.validation.email;
    }
    const phoneTrimmed = form.phone.trim();
    if (phoneTrimmed) {
      const digits = phoneTrimmed.replace(/\D/g, '').length;
      if (phoneTrimmed.length > 40 || !/^[+\d\s().-]+$/.test(phoneTrimmed) || digits < 7 || digits > 15) {
        nextErrors.phone = t.inquiry.validation.phone;
      }
    }
    if (form.message.trim().length < 10 || form.message.trim().length > 2500) {
      nextErrors.message = t.inquiry.validation.message;
    }
    if ((form.checkIn && !isValidIsoDate(form.checkIn)) || (form.checkOut && !isValidIsoDate(form.checkOut))) {
      nextErrors.checkOut = t.inquiry.validation.dates;
    } else if (form.checkIn && form.checkOut && form.checkOut <= form.checkIn) {
      nextErrors.checkOut = t.inquiry.validation.dates;
    }
    if (TURNSTILE_SITE_KEY && !turnstileToken) {
      nextErrors.turnstile = t.inquiry.turnstileRequired;
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setServerError('');

    if (!validate()) {
      return;
    }

    setStatus('submitting');

    try {
      const response = await fetch('/api/inquiry', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Requested-With': 'fetch',
        },
        body: JSON.stringify({
          ...form,
          language,
          turnstileToken,
        }),
      });

      const payload = (await response.json().catch(() => ({}))) as {
        ok?: boolean;
        error?: string;
      };

      if (!response.ok) {
        if (response.status === 429) {
          setServerError(t.inquiry.errorRateLimit);
        } else if (response.status === 400) {
          setServerError(payload.error || t.inquiry.errorValidation);
        } else {
          setServerError(payload.error || t.inquiry.errorGeneric);
        }
        setStatus('error');
        setResetTurnstile((c) => c + 1);
        return;
      }

      setStatus('success');
      setForm({ ...INITIAL_FORM, propertyId: form.propertyId });
      setTurnstileToken('');
      setResetTurnstile((c) => c + 1);
    } catch {
      setServerError(t.inquiry.errorGeneric);
      setStatus('error');
      setResetTurnstile((c) => c + 1);
    }
  };

  const inputBase =
    'w-full px-3 py-2 sm:px-3.5 sm:py-2.5 text-sm bg-[#FFFFFF] dark:bg-[#0F1C2A] text-[#142536] dark:text-[#F2EFE9] border border-[#DDD7CB] dark:border-[#2A3F54] placeholder:text-[#8A949E] dark:placeholder:text-[#6E8296] focus:outline-none focus:border-[#142536] dark:focus:border-[#C8B79A] transition-colors';

  return (
    <section
      id="inquire"
      className="bg-[#142536] dark:bg-[#09131D] text-[#F7F6F2] scroll-mt-20 transition-colors duration-200"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-8 py-10 sm:py-20 lg:py-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-12 items-start">
          {/* Left Editorial Column */}
          <div className="lg:col-span-5 space-y-3 sm:space-y-6">
            <div>
              <p className="text-[11px] sm:text-xs font-medium uppercase tracking-[0.14em] text-[#C8B79A] mb-2 sm:mb-3">
                {t.inquiry.kicker}
              </p>
              <h2 className="font-display text-2xl sm:text-4xl lg:text-5xl text-[#F7F6F2] font-normal leading-[1.1] mb-2.5 sm:mb-4">
                {t.inquiry.title}
              </h2>
              <p className="text-[13px] sm:text-base text-[#EAE5DC]/85 leading-relaxed">
                {t.inquiry.lead}
              </p>
            </div>

            <div className="pt-2 sm:pt-6 space-y-1.5 sm:space-y-3">
              <h3 className="font-display text-lg sm:text-2xl text-[#F7F6F2] font-normal">
                {t.inquiry.ownerBoxTitle}
              </h3>
              <p className="text-xs sm:text-sm text-[#EAE5DC]/80 leading-relaxed">
                {t.inquiry.ownerBoxBody}
              </p>
            </div>
          </div>

          {/* Right Form Surface */}
          <div className="lg:col-span-7 bg-[#FFFFFF] dark:bg-[#122130] text-[#142536] dark:text-[#F2EFE9] shadow-[0_18px_48px_rgba(0,0,0,0.22)] p-4 sm:p-10 transition-colors duration-200">
            {status === 'success' ? (
              <div className="py-8 sm:py-10 text-center space-y-3 sm:space-y-4">
                <CheckCircle2 className="w-10 h-10 sm:w-11 sm:h-11 text-[#54664E] dark:text-[#95B08C] mx-auto" strokeWidth={1.5} />
                <h3 className="font-display text-2xl sm:text-3xl text-[#142536] dark:text-[#F2EFE9] font-normal">
                  {t.inquiry.successTitle}
                </h3>
                <p className="text-[13px] sm:text-base text-[#4A5866] dark:text-[#B6C0CA] max-w-md mx-auto leading-relaxed">
                  {t.inquiry.successBody}
                </p>
                <button
                  type="button"
                  onClick={() => setStatus('idle')}
                  className="mt-3 sm:mt-4 px-5 py-2.5 text-sm font-medium border border-[#142536] dark:border-[#C8B79A] text-[#142536] dark:text-[#F2EFE9] hover:bg-[#142536] dark:hover:bg-[#C8B79A] hover:text-[#F7F6F2] dark:hover:text-[#0C1722] transition-colors cursor-pointer"
                >
                  {t.inquiry.sendAnother}
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="space-y-3.5 sm:space-y-5">
                {/* Honeypot anti-bot field */}
                <div aria-hidden="true" className="hidden">
                  <label htmlFor="inquiry-website">Website</label>
                  <input
                    id="inquiry-website"
                    name="website"
                    type="text"
                    tabIndex={-1}
                    autoComplete="off"
                    value={form.website}
                    onChange={(e) => setForm((prev) => ({ ...prev, website: e.target.value }))}
                  />
                </div>

                {/* Property Selector (auto-synced to active residence, freely changeable by guest) */}
                <div>
                  <label
                    htmlFor="inquiry-property"
                    className="block text-xs font-semibold uppercase tracking-wider text-[#4A5866] dark:text-[#B6C0CA] mb-1.5"
                  >
                    {t.inquiry.propertyLabel} *
                  </label>
                  <select
                    id="inquiry-property"
                    value={form.propertyId}
                    onChange={(e) => {
                      const nextId = e.target.value;
                      const nextProp = PROPERTIES.find((p) => p.id === nextId);
                      const maxAllowed = nextProp?.specs.maxGuests ?? 6;
                      setForm((prev) => ({
                        ...prev,
                        propertyId: nextId,
                        guests: String(Math.min(Math.max(Number(prev.guests) || 2, 1), maxAllowed)),
                      }));
                      setErrors((prev) => ({ ...prev, propertyId: undefined }));
                    }}
                    className={inputBase}
                  >
                    {PROPERTIES.map((prop) => (
                      <option key={prop.id} value={prop.id}>
                        {prop.title[language]}
                      </option>
                    ))}
                  </select>
                  {selectedProperty && (
                    <p className="mt-1.5 text-xs text-[#6C7884] dark:text-[#93A4B5]">
                      {selectedProperty.locationLabel[language]} · {t.property.upTo}{' '}
                      {selectedProperty.specs.maxGuests} {t.inquiry.guestOption}
                    </p>
                  )}
                  {errors.propertyId && (
                    <p className="mt-1 text-xs text-red-700 dark:text-red-400">{errors.propertyId}</p>
                  )}
                </div>

                {/* Dates + Guests */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
                  <div>
                    <label
                      htmlFor="inquiry-checkin"
                      className="block text-xs font-semibold uppercase tracking-wider text-[#4A5866] dark:text-[#B6C0CA] mb-1.5"
                    >
                      {t.inquiry.checkInLabel}
                    </label>
                    <input
                      id="inquiry-checkin"
                      type="date"
                      value={form.checkIn}
                      onChange={(e) => {
                        setForm((prev) => ({ ...prev, checkIn: e.target.value }));
                        setErrors((prev) => ({ ...prev, checkOut: undefined }));
                      }}
                      className={inputBase}
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="inquiry-checkout"
                      className="block text-xs font-semibold uppercase tracking-wider text-[#4A5866] dark:text-[#B6C0CA] mb-1.5"
                    >
                      {t.inquiry.checkOutLabel}
                    </label>
                    <input
                      id="inquiry-checkout"
                      type="date"
                      value={form.checkOut}
                      min={form.checkIn || undefined}
                      onChange={(e) => {
                        setForm((prev) => ({ ...prev, checkOut: e.target.value }));
                        setErrors((prev) => ({ ...prev, checkOut: undefined }));
                      }}
                      className={inputBase}
                    />
                    {errors.checkOut && (
                      <p className="mt-1 text-xs text-red-700 dark:text-red-400">{errors.checkOut}</p>
                    )}
                  </div>
                  <div>
                    <label
                      htmlFor="inquiry-guests"
                      className="block text-xs font-semibold uppercase tracking-wider text-[#4A5866] dark:text-[#B6C0CA] mb-1.5"
                    >
                      {t.inquiry.guestsLabel}
                    </label>
                    <select
                      id="inquiry-guests"
                      value={form.guests}
                      onChange={(e) => setForm((prev) => ({ ...prev, guests: e.target.value }))}
                      className={inputBase}
                    >
                      {Array.from({ length: maxGuestsForSelected }, (_, i) => i + 1).map((n) => (
                        <option key={n} value={String(n)}>
                          {n} {n === 1 ? t.inquiry.guestOptionSingle : t.inquiry.guestOption}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
                <p className="text-[11px] sm:text-xs text-[#6C7884] dark:text-[#93A4B5] -mt-2 sm:-mt-3">{t.inquiry.datesHint}</p>

                {/* Full Name */}
                <div>
                  <label
                    htmlFor="inquiry-name"
                    className="block text-xs font-semibold uppercase tracking-wider text-[#4A5866] dark:text-[#B6C0CA] mb-1.5"
                  >
                    {t.inquiry.nameLabel} *
                  </label>
                  <input
                    ref={nameInputRef}
                    id="inquiry-name"
                    type="text"
                    required
                    maxLength={120}
                    placeholder={t.inquiry.namePlaceholder}
                    value={form.fullName}
                    onChange={(e) => {
                      setForm((prev) => ({ ...prev, fullName: e.target.value }));
                      setErrors((prev) => ({ ...prev, fullName: undefined }));
                    }}
                    className={inputBase}
                  />
                  {errors.fullName && (
                    <p className="mt-1 text-xs text-red-700 dark:text-red-400">{errors.fullName}</p>
                  )}
                </div>

                {/* Email & Phone */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                  <div>
                    <label
                      htmlFor="inquiry-email"
                      className="block text-xs font-semibold uppercase tracking-wider text-[#4A5866] dark:text-[#B6C0CA] mb-1.5"
                    >
                      {t.inquiry.emailLabel} *
                    </label>
                    <input
                      id="inquiry-email"
                      type="email"
                      required
                      maxLength={180}
                      placeholder={t.inquiry.emailPlaceholder}
                      value={form.email}
                      onChange={(e) => {
                        setForm((prev) => ({ ...prev, email: e.target.value }));
                        setErrors((prev) => ({ ...prev, email: undefined }));
                      }}
                      className={inputBase}
                    />
                    {errors.email && (
                      <p className="mt-1 text-xs text-red-700 dark:text-red-400">{errors.email}</p>
                    )}
                  </div>
                  <div>
                    <label
                      htmlFor="inquiry-phone"
                      className="block text-xs font-medium uppercase tracking-wider text-[#7A8590] dark:text-[#7E90A2] mb-1.5"
                    >
                      {t.inquiry.phoneLabel}
                    </label>
                    <input
                      id="inquiry-phone"
                      type="tel"
                      maxLength={40}
                      placeholder={t.inquiry.phonePlaceholder}
                      value={form.phone}
                      onChange={(e) => {
                        setForm((prev) => ({ ...prev, phone: e.target.value }));
                        setErrors((prev) => ({ ...prev, phone: undefined }));
                      }}
                      className="w-full px-3 py-2 sm:px-3.5 sm:py-2.5 text-sm bg-[#F7F6F2]/75 dark:bg-[#0D1824] text-[#4A5866] dark:text-[#A3B2C1] border border-[#E4DFD5] dark:border-[#213345] placeholder:text-[#9AA3AC] dark:placeholder:text-[#5F7386] focus:outline-none focus:bg-[#FFFFFF] dark:focus:bg-[#0F1C2A] focus:text-[#142536] dark:focus:text-[#F2EFE9] focus:border-[#142536] dark:focus:border-[#C8B79A] transition-colors"
                    />
                    {errors.phone && (
                      <p className="mt-1 text-xs text-red-700 dark:text-red-400">{errors.phone}</p>
                    )}
                  </div>
                </div>

                {/* Message */}
                <div>
                  <label
                    htmlFor="inquiry-message"
                    className="block text-xs font-semibold uppercase tracking-wider text-[#4A5866] dark:text-[#B6C0CA] mb-1.5"
                  >
                    {t.inquiry.messageLabel} *
                  </label>
                  <textarea
                    id="inquiry-message"
                    rows={3}
                    required
                    maxLength={2500}
                    placeholder={t.inquiry.messagePlaceholder}
                    value={form.message}
                    onChange={(e) => {
                      setForm((prev) => ({ ...prev, message: e.target.value }));
                      setErrors((prev) => ({ ...prev, message: undefined }));
                    }}
                    className={`${inputBase} resize-y`}
                  />
                  {errors.message && (
                    <p className="mt-1 text-xs text-red-700 dark:text-red-400">{errors.message}</p>
                  )}
                </div>

                {/* Cloudflare Turnstile */}
                <div>
                  <TurnstileWidget
                    siteKey={TURNSTILE_SITE_KEY}
                    onTokenChange={handleTurnstileToken}
                    resetSignal={resetTurnstile}
                  />
                  {errors.turnstile && (
                    <p className="mt-1 text-xs text-red-700 dark:text-red-400">{errors.turnstile}</p>
                  )}
                </div>

                {/* Server Error Feedback */}
                {status === 'error' && serverError && (
                  <div
                    role="alert"
                    className="flex items-start gap-2.5 px-4 py-3 bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-900 text-sm text-red-800 dark:text-red-200"
                  >
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" strokeWidth={1.75} />
                    <span>{serverError}</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={status === 'submitting'}
                  className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 sm:px-6 sm:py-3.5 text-sm font-medium bg-[#142536] dark:bg-[#C8B79A] text-[#F7F6F2] dark:text-[#0C1722] hover:bg-[#263B50] dark:hover:bg-[#D8C9AF] disabled:opacity-65 disabled:cursor-not-allowed transition-colors cursor-pointer"
                >
                  {status === 'submitting' ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>{t.inquiry.submitting}</span>
                    </>
                  ) : (
                    <>
                      <Send className="w-4 h-4" strokeWidth={1.75} />
                      <span>{t.inquiry.submit}</span>
                    </>
                  )}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
