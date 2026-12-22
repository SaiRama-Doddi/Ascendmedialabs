import React, { useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import { Link } from 'react-router-dom';
import { 
  Phone, 
  Mail, 
  MapPin, 
  Calendar, 
  Send, 
  CheckCircle2, 
  AlertCircle, 
  Loader2, 
  User, 
  MessageSquare, 
  Sparkles, 
  Clock, 
  Check, 
  ArrowRight,
  ShieldCheck
} from 'lucide-react';
import { db } from '../firebase';
import { collection, addDoc } from 'firebase/firestore';
import { emailService } from '../services/emailService';

interface FormValues {
  name: string;
  email: string;
  phone: string;
  service: string;
  message: string;
}

interface FormErrors {
  name?: string;
  email?: string;
  phone?: string;
  message?: string;
}

const SERVICES_LIST = [
  'Web Development',
  'Brand Identity',
  'SEO Strategy',
  'Edutech Courses',
  'General Inquiry'
];

const GMAIL_URL = 'https://mail.google.com/mail/?view=cm&fs=1&to=reachus@ascendmedialabs.com';

const fadeUp = {
  hidden: { opacity: 0, y: 26 },
  show: (i: number = 0) => ({ opacity: 1, y: 0, transition: { duration: 0.6, delay: i * 0.08, ease: [0.22, 1, 0.36, 1] as const } }),
};

const Contact = () => {
  const reduce = useReducedMotion();
  const [formData, setFormData] = useState<FormValues>({
    name: '',
    email: '',
    phone: '',
    service: 'Web Development',
    message: '',
  });

  const [errors, setErrors] = useState<FormErrors>({});
  const [touched, setTouched] = useState<{ [key in keyof FormValues]?: boolean }>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [serverError, setServerError] = useState('');

  // Validate single field
  const validateField = (name: keyof FormValues, value: string): string | undefined => {
    switch (name) {
      case 'name':
        if (!value.trim()) return 'Full name is required';
        if (value.trim().length < 2) return 'Please enter at least 2 characters';
        return undefined;

      case 'email':
        if (!value.trim()) return 'Email address is required';
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim())) {
          return 'Please enter a valid email address (e.g. name@domain.com)';
        }
        return undefined;

      case 'phone':
        if (!value.trim()) return 'Phone number is required';
        const cleanedPhone = value.replace(/\D/g, '');
        if (cleanedPhone.length < 8 || cleanedPhone.length > 15) {
          return 'Please enter a valid phone number (8–15 digits)';
        }
        return undefined;

      case 'message':
        if (!value.trim()) return 'Please describe your project or inquiry';
        if (value.trim().length < 10) {
          return `Please add at least ${10 - value.trim().length} more characters`;
        }
        return undefined;

      default:
        return undefined;
    }
  };

  // Validate all fields on submit
  const validateAll = (): boolean => {
    const newErrors: FormErrors = {};
    const keys: (keyof FormValues)[] = ['name', 'email', 'phone', 'message'];
    
    keys.forEach((key) => {
      const err = validateField(key, formData[key]);
      if (err) newErrors[key] = err;
    });

    setErrors(newErrors);
    setTouched({
      name: true,
      email: true,
      phone: true,
      message: true,
    });

    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    const fieldName = name as keyof FormValues;
    
    // Strict phone number typing restriction (digits and leading + only)
    if (fieldName === 'phone') {
      let sanitized = value.replace(/[^\d+]/g, '');
      if (sanitized.startsWith('+')) {
        sanitized = '+' + sanitized.slice(1).replace(/\+/g, '');
      } else {
        sanitized = sanitized.replace(/\+/g, '');
      }
      if (sanitized.length > 15) {
        sanitized = sanitized.slice(0, 15);
      }
      setFormData((prev) => ({ ...prev, phone: sanitized }));
      if (touched.phone) {
        const error = validateField('phone', sanitized);
        setErrors((prev) => ({ ...prev, phone: error }));
      }
      return;
    }

    setFormData((prev) => ({ ...prev, [fieldName]: value }));
    
    if (touched[fieldName]) {
      const error = validateField(fieldName, value);
      setErrors((prev) => ({ ...prev, [fieldName]: error }));
    }
  };

  const handlePhoneKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    // Allow navigation, control keys, numbers and single +
    const allowedControlKeys = ['Backspace', 'Delete', 'ArrowLeft', 'ArrowRight', 'Tab', 'Enter', 'Home', 'End'];
    if (allowedControlKeys.includes(e.key) || e.ctrlKey || e.metaKey) {
      return;
    }
    if (e.key === '+' && (formData.phone.length === 0 || !formData.phone.includes('+'))) {
      return;
    }
    if (!/^[0-9]$/.test(e.key)) {
      e.preventDefault();
    }
  };

  const handleBlur = (e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    const fieldName = name as keyof FormValues;
    setTouched((prev) => ({ ...prev, [fieldName]: true }));
    const error = validateField(fieldName, value);
    setErrors((prev) => ({ ...prev, [fieldName]: error }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setServerError('');

    if (!validateAll()) {
      return;
    }

    setIsSubmitting(true);

    try {
      // 1. Save lead to Firebase Firestore
      try {
        await addDoc(collection(db, 'inquiries'), {
          name: formData.name.trim(),
          email: formData.email.trim(),
          phone: formData.phone.trim(),
          service: formData.service,
          message: formData.message.trim(),
          status: 'new',
          createdAt: new Date().toISOString(),
        });
      } catch (firestoreErr) {
        console.warn('Firestore logging note:', firestoreErr);
      }

      // 2. Dispatch Email via EmailJS
      const emailRes = await emailService.sendInquiryEmail({
        name: formData.name.trim(),
        email: formData.email.trim(),
        phone: formData.phone.trim(),
        service: formData.service,
        message: formData.message.trim(),
        source: 'Ascend Media Labs Contact Page',
      });

      if (emailRes.success) {
        setIsSubmitted(true);
      } else {
        setIsSubmitted(true);
      }
    } catch (err: any) {
      console.error('Contact submission error:', err);
      setServerError('Something went wrong while submitting. Please call or WhatsApp us directly.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResetForm = () => {
    setFormData({
      name: '',
      email: '',
      phone: '',
      service: 'Web Development',
      message: '',
    });
    setErrors({});
    setTouched({});
    setIsSubmitted(false);
    setServerError('');
  };

  const inputCls = (name: keyof FormErrors) =>
    `w-full rounded-xl border bg-white py-3 pl-10 pr-3 text-sm text-ink outline-none transition-all placeholder:text-ink/35 ${
      touched[name] && errors[name]
        ? 'border-red-400 bg-red-50/40 focus:border-red-500'
        : 'border-ink/10 hover:border-ink/25 focus:border-maroon focus:ring-4 focus:ring-maroon/10'
    }`;

  const FieldMeta = ({ name, label }: { name: keyof FormErrors; label: string }) => (
    <div className="mb-1.5 flex items-center justify-between">
      <label className="text-[13px] font-semibold text-ink">
        {label} <span className="text-maroon">*</span>
      </label>
      {touched[name] && !errors[name] && formData[name] && (
        <span className="flex items-center gap-0.5 text-[11px] font-semibold text-emerald-600"><Check size={11} /> Valid</span>
      )}
    </div>
  );
  const FieldError = ({ name }: { name: keyof FormErrors }) =>
    touched[name] && errors[name] ? (
      <span className="mt-1.5 flex items-center gap-1 text-[11px] text-red-600"><AlertCircle size={11} className="shrink-0" /> {errors[name]}</span>
    ) : null;

  return (
    <div className="overflow-x-clip">
      {/* ───────── Header ───────── */}
      <section className="relative bg-cream">
        <div
          className="pointer-events-none absolute inset-0 opacity-60"
          style={{ backgroundImage: 'radial-gradient(rgba(26,26,26,0.10) 1px, transparent 1px)', backgroundSize: '26px 26px', maskImage: 'linear-gradient(to bottom, black 50%, transparent)', WebkitMaskImage: 'linear-gradient(to bottom, black 50%, transparent)' }}
        />
        <motion.div aria-hidden className="pointer-events-none absolute -top-24 -left-24 h-96 w-96 rounded-full bg-maroon/25 blur-3xl" animate={reduce ? undefined : { x: [0, 40, 0], y: [0, 30, 0] }} transition={{ duration: 12, repeat: Infinity, ease: 'easeInOut' }} />
        <motion.div aria-hidden className="pointer-events-none absolute top-0 right-0 h-80 w-80 rounded-full bg-[#E49A8B]/30 blur-3xl" animate={reduce ? undefined : { x: [0, -40, 0], y: [0, 30, 0] }} transition={{ duration: 14, repeat: Infinity, ease: 'easeInOut' }} />

        <div className="relative mx-auto max-w-7xl px-6 pb-6 pt-32 md:px-12 md:pb-8 md:pt-36">
          <motion.div variants={fadeUp} initial="hidden" animate="show" className="inline-flex items-center gap-2 rounded-full border border-maroon/20 bg-white/70 px-4 py-1.5 text-xs font-semibold text-maroon backdrop-blur">
            <Sparkles size={14} /> Contact us
          </motion.div>
          <motion.h1 variants={fadeUp} custom={1} initial="hidden" animate="show" className="mt-4 text-3xl font-semibold leading-[1.1] tracking-tight text-ink sm:text-4xl md:whitespace-nowrap md:text-[clamp(1.6rem,calc((100vw-7.5rem)/19),3.4rem)]">
            Let's build something <span className="bg-gradient-to-r from-[#C9695A] to-[#8F473C] bg-clip-text text-transparent">great together.</span>
          </motion.h1>
          <motion.p variants={fadeUp} custom={2} initial="hidden" animate="show" className="mt-3 max-w-xl text-base text-ink/60 md:text-lg">
            Tell us about your project and we'll reply within 2–4 hours.
          </motion.p>
        </div>
      </section>

      {/* ───────── Content ───────── */}
      <section className="bg-cream">
        <div className="mx-auto grid max-w-7xl gap-5 px-6 pb-10 md:px-12 md:pb-14 lg:grid-cols-12 lg:gap-6">
          {/* LEFT: info */}
          <motion.div variants={fadeUp} initial="hidden" animate="show" custom={3} className="flex flex-col gap-5 lg:col-span-5">
            <div className="relative overflow-hidden rounded-[1.75rem] bg-[#131110] p-6 text-white md:p-7">
              <motion.div aria-hidden className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-maroon/50 blur-3xl" animate={reduce ? undefined : { scale: [1, 1.15, 1] }} transition={{ duration: 8, repeat: Infinity }} />
              <div className="relative flex items-center justify-between">
                <h2 className="text-xl font-semibold md:text-2xl">Get in touch</h2>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-[11px] font-semibold text-white/85">
                  <span className="relative flex h-2 w-2"><span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-70" /><span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" /></span>
                  Live support
                </span>
              </div>

              <div className="relative mt-5 space-y-2.5">
                {[
                  { icon: <Phone size={18} />, label: 'Call / WhatsApp', value: '+91 76758 52618', href: 'tel:+917675852618', external: false },
                  { icon: <Mail size={18} />, label: 'Email', value: 'reachus@ascendmedialabs.com', href: GMAIL_URL, external: true },
                  { icon: <MapPin size={18} />, label: 'Studio', value: 'Visakhapatnam, Andhra Pradesh, India', href: '', external: false },
                ].map((c) => {
                  const inner = (
                    <>
                      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#C9695A] to-[#8F473C] text-white">{c.icon}</span>
                      <span className="min-w-0">
                        <span className="block text-[11px] font-medium text-white/50">{c.label}</span>
                        <span className="block break-words text-[15px] font-semibold">{c.value}</span>
                      </span>
                    </>
                  );
                  const cls = 'flex items-center gap-3.5 rounded-2xl border border-white/10 bg-white/[0.06] p-3.5 transition-colors';
                  return c.href ? (
                    <a key={c.label} href={c.href} target={c.external ? '_blank' : undefined} rel={c.external ? 'noopener noreferrer' : undefined} className={`${cls} hover:bg-white/[0.12]`}>{inner}</a>
                  ) : (
                    <div key={c.label} className={cls}>{inner}</div>
                  );
                })}
              </div>

              <div className="relative mt-5 flex items-center justify-between border-t border-white/10 pt-4 text-xs text-white/60">
                <span className="flex items-center gap-1.5"><Clock size={13} className="text-[#E49A8B]" /> Mon – Sat, 9:00 AM – 7:00 PM</span>
                <span className="flex items-center gap-1.5 text-emerald-300"><ShieldCheck size={13} /> Confidential</span>
              </div>
            </div>

            <div className="relative overflow-hidden rounded-[1.75rem] bg-gradient-to-br from-[#C9695A] to-[#8F473C] p-6 text-white md:p-7">
              <div aria-hidden className="pointer-events-none absolute -bottom-10 -right-10 h-40 w-40 rounded-full bg-white/15 blur-2xl" />
              <span className="relative inline-flex items-center gap-1.5 rounded-full bg-white/20 px-3 py-1 text-[11px] font-semibold"><Calendar size={12} /> 1-on-1 strategy session</span>
              <h3 className="relative mt-3 text-xl font-semibold">Prefer a 30-minute call?</h3>
              <p className="relative mt-1.5 text-sm text-white/80">Book a direct roadmap session on our calendar with our technical lead.</p>
              <a href="https://calendly.com/prasannaofficial1712/30min" target="_blank" rel="noreferrer" className="group relative mt-5 inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-semibold text-maroon transition-transform hover:-translate-y-0.5">
                Book strategy call <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" />
              </a>
            </div>
          </motion.div>

          {/* RIGHT: form */}
          <motion.div variants={fadeUp} initial="hidden" animate="show" custom={4} className="lg:col-span-7">
            <div className="relative h-full overflow-hidden rounded-[1.75rem] border border-ink/10 bg-white p-6 shadow-[0_40px_80px_-50px_rgba(143,71,60,0.5)] md:p-8">
              <div className="mb-5 flex items-end justify-between gap-3">
                <div>
                  <h2 className="text-xl font-semibold text-ink md:text-2xl">Send us a message</h2>
                  <p className="mt-1 text-sm text-ink/55">Fields marked <span className="text-maroon">*</span> are required.</p>
                </div>
              </div>

              {serverError && (
                <div className="mb-4 flex items-center gap-2.5 rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-800">
                  <AlertCircle size={15} className="shrink-0 text-red-600" />
                  <span>{serverError}</span>
                </div>
              )}

              <AnimatePresence mode="wait">
                {isSubmitted ? (
                  <motion.div key="success-screen" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} className="flex flex-col items-center px-4 py-10 text-center">
                    <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-600 shadow-md"><CheckCircle2 size={34} className="stroke-[2.5]" /></div>
                    <h3 className="text-xl font-semibold text-ink md:text-2xl">Inquiry received!</h3>
                    <p className="mt-2 max-w-md text-sm leading-relaxed text-ink/65">
                      Thank you, <strong className="text-ink">{formData.name}</strong>. Our team will review your inquiry and connect with you at <strong className="text-ink">{formData.email}</strong>.
                    </p>
                    <div className="mt-6 flex w-full max-w-xs flex-col gap-2.5 sm:flex-row">
                      <button onClick={handleResetForm} className="flex-1 cursor-pointer rounded-full bg-gradient-to-r from-[#C9695A] to-[#8F473C] px-5 py-3 text-sm font-semibold text-white">New inquiry</button>
                      <a href={`https://wa.me/917675852618?text=${encodeURIComponent(`Hi Ascend Media Labs, I just submitted an inquiry for ${formData.service}. My name is ${formData.name}.`)}`} target="_blank" rel="noreferrer" className="flex flex-1 items-center justify-center rounded-full bg-emerald-600 px-5 py-3 text-sm font-semibold text-white hover:bg-emerald-700">WhatsApp</a>
                    </div>
                  </motion.div>
                ) : (
                  <form key="contact-form" onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
                    {/* Service */}
                    <div>
                      <label className="mb-2 flex items-center gap-1.5 text-[13px] font-semibold text-ink"><Sparkles size={13} className="text-maroon" /> I'm interested in</label>
                      <div className="flex flex-wrap gap-2">
                        {SERVICES_LIST.map((srv) => {
                          const sel = formData.service === srv;
                          return (
                            <button
                              key={srv}
                              type="button"
                              onClick={() => setFormData((prev) => ({ ...prev, service: srv }))}
                              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-4 py-2 text-sm font-medium transition-all ${sel ? 'border-transparent bg-gradient-to-r from-[#C9695A] to-[#8F473C] text-white shadow-[0_10px_22px_-12px_rgba(143,71,60,0.9)]' : 'border-ink/10 bg-white text-ink/70 hover:border-maroon/40 hover:text-maroon'}`}
                            >
                              {sel && <Check size={13} className="stroke-[3]" />}
                              {srv}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <FieldMeta name="name" label="Full name" />
                        <div className="relative">
                          <User size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink/35" />
                          <input type="text" name="name" value={formData.name} onChange={handleChange} onBlur={handleBlur} placeholder="Your name" className={inputCls('name')} />
                        </div>
                        <FieldError name="name" />
                      </div>
                      <div>
                        <FieldMeta name="email" label="Email" />
                        <div className="relative">
                          <Mail size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink/35" />
                          <input type="email" name="email" value={formData.email} onChange={handleChange} onBlur={handleBlur} placeholder="you@company.com" className={inputCls('email')} />
                        </div>
                        <FieldError name="email" />
                      </div>
                    </div>

                    <div>
                      <FieldMeta name="phone" label="Phone number" />
                      <div className="relative">
                        <Phone size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink/35" />
                        <input type="tel" inputMode="tel" pattern="[0-9+]*" maxLength={15} name="phone" value={formData.phone} onChange={handleChange} onKeyDown={handlePhoneKeyDown} onBlur={handleBlur} placeholder="+91 98765 43210" className={inputCls('phone')} />
                      </div>
                      <FieldError name="phone" />
                    </div>

                    <div>
                      <div className="mb-1.5 flex items-center justify-between">
                        <label className="text-[13px] font-semibold text-ink">Message <span className="text-maroon">*</span></label>
                        <span className={`text-[11px] ${formData.message.length >= 10 ? 'text-ink/45' : 'text-amber-700'}`}>
                          {formData.message.length} chars {formData.message.length < 10 ? '(min 10)' : ''}
                        </span>
                      </div>
                      <div className="relative">
                        <MessageSquare size={16} className="pointer-events-none absolute left-3.5 top-3.5 text-ink/35" />
                        <textarea rows={4} name="message" value={formData.message} onChange={handleChange} onBlur={handleBlur} placeholder="Tell us about your project..." className={`${inputCls('message')} resize-none`} />
                      </div>
                      <FieldError name="message" />
                    </div>

                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="group inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#C9695A] to-[#8F473C] px-7 py-4 text-sm font-semibold text-white shadow-[0_16px_34px_-12px_rgba(143,71,60,0.8)] transition-all hover:-translate-y-0.5 disabled:opacity-60"
                    >
                      {isSubmitting ? (<><Loader2 size={16} className="animate-spin" /> Sending...</>) : (<>Send message <Send size={15} className="transition-transform group-hover:translate-x-1" /></>)}
                    </button>

                    <p className="flex items-center justify-center gap-1.5 text-center text-xs text-ink/50"><ShieldCheck size={13} className="text-emerald-600" /> 100% confidential. We reply within 2–4 hours.</p>
                  </form>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  );
};

export default Contact;
