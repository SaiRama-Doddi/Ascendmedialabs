import React, { useEffect, useState } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ArrowLeft, ArrowRight, ArrowUpRight, Check, Plus, Sparkles, Search, Palette, Code2, Globe, Megaphone, BookOpen, Image as ImageIcon, Smartphone } from 'lucide-react';
import { SERVICES } from '../constants';
import { SERVICE_DETAILS, getServiceBySlug, getServicePath } from '../data/serviceDetails';
import SectionHeader from '../components/SectionHeader';
import ServiceVisual from '../components/ServiceVisuals';

export const SERVICE_ICONS: Record<string, React.ComponentType<{ size?: number }>> = {
  'web-dev': Code2,
  'seo': Search,
  'branding': Palette,
  'digital-marketing': Megaphone,
  'mobile-app': Smartphone,
  'education-career': BookOpen,
  'creative-design': ImageIcon,
};

const fadeUp = {
  hidden: { opacity: 0, y: 26 },
  show: (i: number = 0) => ({ opacity: 1, y: 0, transition: { duration: 0.6, delay: i * 0.08, ease: [0.22, 1, 0.36, 1] as const } }),
};

const ServiceDetail = () => {
  const { slug } = useParams();
  const detail = getServiceBySlug(slug);
  const reduce = useReducedMotion();
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  useEffect(() => {
    window.scrollTo({ top: 0 });
    setOpenFaq(0);
  }, [slug]);

  if (!detail) return <Navigate to="/services" replace />;

  const base = SERVICES.find((s) => s.id === detail.id);
  const others = SERVICE_DETAILS.filter((s) => s.id !== detail.id);

  return (
    <div className="overflow-x-clip">
      {/* Hero */}
      <section className="relative bg-cream">
        <div
          className="pointer-events-none absolute inset-0 opacity-60"
          style={{ backgroundImage: 'radial-gradient(rgba(26,26,26,0.10) 1px, transparent 1px)', backgroundSize: '26px 26px', maskImage: 'linear-gradient(to bottom, black 40%, transparent)', WebkitMaskImage: 'linear-gradient(to bottom, black 40%, transparent)' }}
        />
        <motion.div aria-hidden className="pointer-events-none absolute -top-24 -left-24 h-96 w-96 rounded-full bg-maroon/25 blur-3xl" animate={reduce ? undefined : { x: [0, 40, 0], y: [0, 30, 0] }} transition={{ duration: 12, repeat: Infinity, ease: 'easeInOut' }} />
        <motion.div aria-hidden className="pointer-events-none absolute top-20 right-0 h-96 w-96 rounded-full bg-[#E49A8B]/30 blur-3xl" animate={reduce ? undefined : { x: [0, -40, 0], y: [0, 40, 0] }} transition={{ duration: 14, repeat: Infinity, ease: 'easeInOut' }} />

        <div className="relative max-w-7xl mx-auto px-6 md:px-12 pt-32 md:pt-36 pb-8 md:pb-12 grid lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-7">
            <motion.div variants={fadeUp} initial="hidden" animate="show">
              <Link to="/services" className="inline-flex items-center gap-2 text-sm font-medium text-ink/60 hover:text-maroon transition-colors">
                <ArrowLeft size={16} /> All services
              </Link>
            </motion.div>
            <motion.div variants={fadeUp} custom={1} initial="hidden" animate="show" className="mt-5 inline-flex items-center gap-2 rounded-full border border-maroon/20 bg-white/70 backdrop-blur px-4 py-1.5 text-xs font-semibold text-maroon">
              <Sparkles size={14} /> {detail.eyebrow ?? detail.navLabel}
            </motion.div>
            <motion.h1 variants={fadeUp} custom={2} initial="hidden" animate="show" className="mt-5 text-4xl sm:text-5xl md:text-[3.4rem] font-semibold tracking-tight leading-[1.08] text-ink">
              {detail.h1 ?? base?.title}
            </motion.h1>
            <motion.p variants={fadeUp} custom={3} initial="hidden" animate="show" className="mt-5 text-lg md:text-xl text-maroon font-medium leading-snug max-w-2xl">
              {detail.tagline}
            </motion.p>
            <motion.p variants={fadeUp} custom={4} initial="hidden" animate="show" className="mt-4 text-base text-ink/60 leading-relaxed max-w-2xl">
              {detail.overview}
            </motion.p>
            <motion.div variants={fadeUp} custom={5} initial="hidden" animate="show" className="mt-8 flex flex-wrap gap-3">
              <Link to="/contact" className="group inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#C9695A] to-[#8F473C] px-7 py-3.5 text-sm font-semibold text-white shadow-[0_12px_30px_-10px_rgba(143,71,60,0.7)] transition-transform hover:-translate-y-0.5">
                Get a free quote <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" />
              </Link>
              <Link to="/portfolio" className="inline-flex items-center gap-2 rounded-full border border-ink/15 bg-white/70 backdrop-blur px-7 py-3.5 text-sm font-semibold text-ink transition-colors hover:border-maroon hover:text-maroon">
                See our work
              </Link>
            </motion.div>
          </div>

          <div className="lg:col-span-5 flex justify-center lg:justify-end">
            <ServiceVisual id={detail.id} reduce={!!reduce} />
          </div>
        </div>
      </section>

      {/* Stats band */}
      <div className="bg-[#161413]">
        <div className="max-w-7xl mx-auto px-6 md:px-12 py-7 grid grid-cols-3 gap-4 text-center">
          {detail.stats.map((s) => (
            <div key={s.label}>
              <p className="text-2xl md:text-4xl font-semibold text-white">{s.value}</p>
              <p className="mt-1 text-[11px] md:text-xs uppercase tracking-[0.18em] text-white/60">{s.label}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Highlights */}
      <section className="bg-white">
        <div className="max-w-7xl mx-auto px-6 md:px-12 py-8 md:py-12">
          <SectionHeader className="mb-6 md:mb-7" eyebrow="What you get" title={`Everything included in ${detail.navLabel}`} subtitle={detail.highlightsSubtitle ?? 'A complete, end-to-end service handled by one experienced team.'} />
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {detail.highlights.map((h, i) => (
              <motion.div
                key={h.title}
                variants={fadeUp}
                custom={i % 3}
                initial="hidden"
                whileInView="show"
                viewport={{ once: true, margin: '-50px' }}
                className="group rounded-[1.5rem] border border-ink/10 bg-[#FFF8F1] p-7 transition-all duration-300 hover:-translate-y-1.5 hover:border-maroon/30 hover:shadow-[0_24px_50px_-28px_rgba(180,95,82,0.55)]"
              >
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-[#C9695A] to-[#8F473C] text-white text-sm font-semibold transition-transform duration-500 group-hover:scale-110 group-hover:-rotate-6">
                  {String(i + 1).padStart(2, '0')}
                </div>
                <h3 className="mt-5 text-lg font-semibold text-ink">{h.title}</h3>
                <p className="mt-2 text-sm md:text-[15px] text-ink/60 leading-relaxed">{h.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Deliverables + tools */}
      <section className="bg-cream">
        <div className="max-w-7xl mx-auto px-6 md:px-12 py-8 md:py-12 grid gap-6 lg:grid-cols-12">
          <motion.div variants={fadeUp} initial="hidden" whileInView="show" viewport={{ once: true }} className="lg:col-span-7 rounded-[1.75rem] border border-ink/10 bg-white p-8 md:p-10">
            <p className="text-xs uppercase tracking-[0.25em] font-semibold text-maroon">Deliverables</p>
            <h3 className="mt-3 text-2xl md:text-3xl font-semibold text-ink">What we deliver</h3>
            <ul className="mt-7 grid gap-3.5 sm:grid-cols-2">
              {detail.deliverables.map((d) => (
                <li key={d} className="flex items-start gap-3 text-sm md:text-[15px] font-medium text-ink/80">
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-maroon/10 text-maroon"><Check size={12} strokeWidth={3} /></span>
                  {d}
                </li>
              ))}
            </ul>
          </motion.div>
          <motion.div variants={fadeUp} custom={1} initial="hidden" whileInView="show" viewport={{ once: true }} className="lg:col-span-5 relative overflow-hidden rounded-[1.75rem] bg-[#131110] p-8 md:p-10 text-white">
            <div className="pointer-events-none absolute -top-16 -right-16 h-52 w-52 rounded-full bg-maroon/40 blur-3xl" />
            <p className="relative text-xs uppercase tracking-[0.25em] font-semibold text-[#E49A8B]">Tools & tech</p>
            <h3 className="relative mt-3 text-2xl md:text-3xl font-semibold">What we work with</h3>
            <div className="relative mt-7 flex flex-wrap gap-2.5">
              {detail.tools.map((t) => (
                <span key={t} className="rounded-full border border-white/15 bg-white/5 px-4 py-2 text-sm font-medium text-white/85">{t}</span>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {detail.packages && (
        <section className="bg-white">
          <div className="max-w-7xl mx-auto px-6 md:px-12 py-8 md:py-12">
            <SectionHeader className="mb-6 md:mb-7" eyebrow="Transparent pricing" title={detail.packages.title} subtitle={detail.packages.intro} />
            <div className="grid gap-5 md:grid-cols-3">
              {detail.packages.plans.map((p) => (
                <div key={p.name} className={`flex flex-col rounded-[1.5rem] border p-7 ${p.popular ? 'border-maroon bg-[#FFF8F1] shadow-[0_24px_50px_-28px_rgba(180,95,82,0.55)]' : 'border-ink/10 bg-white'}`}>
                  <div className="flex items-center justify-between gap-3">
                    <h3 className="text-lg font-semibold text-ink">{p.name}</h3>
                    {p.popular && <span className="rounded-full bg-maroon px-3 py-1 text-[11px] font-semibold text-white">Popular</span>}
                  </div>
                  <p className="mt-4 text-4xl font-semibold text-ink">
                    {p.price ? `₹${p.price.toLocaleString('en-IN')}` : 'Custom Quote'}
                    {p.onwards && <span className="ml-2 text-sm font-medium text-ink/55">onwards</span>}
                  </p>
                  <ul className="mt-6 mb-7 grid gap-3">
                    {p.features.map((f) => (
                      <li key={f} className="flex items-start gap-3 text-sm md:text-[15px] text-ink/75">
                        <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-maroon/10 text-maroon"><Check size={12} strokeWidth={3} /></span>
                        {f}
                      </li>
                    ))}
                  </ul>
                  <Link to="/contact" className={`mt-auto inline-flex items-center justify-center gap-2 rounded-full px-6 py-3 text-sm font-semibold transition-colors ${p.popular ? 'bg-maroon text-white hover:bg-maroon/90' : 'border border-ink/15 text-ink hover:border-maroon hover:text-maroon'}`}>
                    Get started <ArrowRight size={16} />
                  </Link>
                </div>
              ))}
            </div>
            <p className="mt-6 text-center text-sm text-ink/65">
              {detail.packages.note}{' '}
              <Link to="/contact" className="font-semibold text-maroon hover:underline">Get a custom quote →</Link>
            </p>
          </div>
        </section>
      )}

      {/* Process */}
      <section className="bg-white">
        <div className="max-w-7xl mx-auto px-6 md:px-12 py-8 md:py-12">
          <SectionHeader className="mb-6 md:mb-7" eyebrow="Our process" title="How we deliver your project" subtitle={detail.processSubtitle ?? 'Clear steps, regular updates, no surprises.'} />
          <div className="relative grid gap-5 md:grid-cols-2 lg:grid-cols-4">
            <motion.div aria-hidden className="hidden lg:block absolute left-0 right-0 top-[3.1rem] h-px origin-left bg-gradient-to-r from-maroon/50 via-maroon/30 to-transparent" initial={{ scaleX: 0 }} whileInView={{ scaleX: 1 }} viewport={{ once: true }} transition={{ duration: 1.4, ease: 'easeOut' }} />
            {detail.steps.map((s, i) => (
              <motion.div key={s.title} variants={fadeUp} custom={i} initial="hidden" whileInView="show" viewport={{ once: true }} className="relative rounded-[1.5rem] border border-ink/10 bg-white p-6 transition-all duration-300 hover:-translate-y-1 hover:border-maroon/30">
                <div className="flex items-center justify-between">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#FFF8F1] text-maroon font-semibold">{i + 1}</div>
                  <span className="text-sm font-semibold text-maroon/60">0{i + 1}</span>
                </div>
                <h3 className="mt-6 text-lg font-semibold text-ink">{s.title}</h3>
                <p className="mt-2 text-sm text-ink/60 leading-relaxed">{s.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {detail.featured && (
        <section className="bg-white">
          <div className="max-w-7xl mx-auto px-6 md:px-12 pb-8 md:pb-12">
            <SectionHeader className="mb-6 md:mb-7" eyebrow="Recent builds" title={detail.featured.title} subtitle={detail.featured.subtitle} />
            <div className="grid gap-5 lg:grid-cols-12">
              <article className="lg:col-span-8 rounded-[1.5rem] border border-ink/10 bg-[#FFF8F1] p-7 md:p-9">
                <p className="text-xs uppercase tracking-[0.2em] font-semibold text-maroon">{detail.featured.kind}</p>
                <h3 className="mt-3 text-2xl font-semibold text-ink">{detail.featured.name}</h3>
                <p className="mt-3 text-sm md:text-[15px] leading-relaxed text-ink/65">{detail.featured.text}</p>
                <Link to="/portfolio" className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-maroon hover:underline">View Portfolio <ArrowRight size={16} /></Link>
              </article>
              <Link to="/portfolio" className="group lg:col-span-4 flex flex-col justify-between gap-8 rounded-[1.5rem] bg-[#131110] p-7 md:p-9 text-white">
                <p className="text-2xl font-semibold leading-snug">See all 80+ projects</p>
                <span className="flex h-11 w-11 items-center justify-center rounded-full bg-maroon transition-transform group-hover:rotate-45"><ArrowUpRight size={20} /></span>
              </Link>
            </div>
          </div>
        </section>
      )}

      {detail.serviceArea && (
        <section className="bg-white">
          <div className="max-w-7xl mx-auto px-6 md:px-12 pb-8 md:pb-12">
            <div className="rounded-2xl border border-maroon/20 bg-[#FFF8F1] px-6 py-5">
              <p className="text-xs uppercase tracking-[0.25em] font-semibold text-maroon">{detail.serviceArea.eyebrow}</p>
              {detail.serviceArea.title && <h2 className="mt-2 text-xl md:text-2xl font-semibold text-ink">{detail.serviceArea.title}</h2>}
              <p className="mt-2 text-sm leading-relaxed text-ink/70">{detail.serviceArea.text}</p>
              {detail.serviceArea.cities && (
                <div className="mt-4 grid gap-3 md:grid-cols-3">
                  {detail.serviceArea.cities.map((c) => (
                    <div key={c.city} className="rounded-xl border border-ink/10 bg-white p-4">
                      <p className="text-[11px] uppercase tracking-[0.18em] font-semibold text-maroon">{c.state}</p>
                      <h3 className="mt-1 text-base font-semibold text-ink">{c.city}</h3>
                      <p className="mt-1.5 text-sm leading-relaxed text-ink/65">{c.text}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </section>
      )}

      {/* FAQ */}
      <section className="bg-cream">
        <div className="max-w-7xl mx-auto px-6 md:px-12 py-8 md:py-12 grid gap-10 lg:grid-cols-12 lg:gap-14 items-start">
          <div className="lg:col-span-5 lg:sticky lg:top-32">
            <p className="mb-3 flex items-center gap-3 text-xs uppercase tracking-[0.25em] font-semibold text-maroon"><span className="h-px w-8 bg-maroon/50" />FAQ</p>
            <h2 className="text-3xl md:text-4xl font-semibold tracking-tight leading-[1.15] text-ink">Questions about {detail.navLabel}</h2>
            <p className="mt-3 text-sm md:text-[15px] text-ink/60 max-w-md">Can't find your answer? Talk to us and we'll help you right away.</p>
          </div>
          <div className="lg:col-span-7 grid gap-3">
            {detail.faqs.map((f, i) => {
              const open = openFaq === i;
              return (
                <div key={f.q} className={`rounded-2xl border transition-colors duration-300 ${open ? 'border-maroon/30 bg-[#FFF8F1]' : 'border-ink/10 bg-white hover:border-maroon/30'}`}>
                  <button type="button" onClick={() => setOpenFaq(open ? null : i)} aria-expanded={open} className="flex w-full items-center justify-between gap-4 px-5 md:px-6 py-4 md:py-5 text-left">
                    <span className="text-[15px] md:text-base font-semibold text-ink">{f.q}</span>
                    <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full transition-all duration-300 ${open ? 'bg-maroon text-white rotate-45' : 'bg-ink/5 text-ink'}`}><Plus size={16} /></span>
                  </button>
                  <AnimatePresence initial={false}>
                    {open && (
                      <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.3 }} className="overflow-hidden">
                        <p className="px-5 md:px-6 pb-5 text-sm md:text-[15px] leading-relaxed text-ink/65">{f.a}</p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Other services */}
      <section className="bg-white">
        <div className="max-w-7xl mx-auto px-6 md:px-12 py-8 md:py-12">
          <SectionHeader className="mb-6 md:mb-7" eyebrow="Explore more" title="Other services" subtitle="Combine services for a complete digital solution." action={{ label: 'All services', to: '/services' }} />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {others.map((o) => {
              const OIcon = SERVICE_ICONS[o.id] ?? Globe;
              return (
                <Link key={o.id} to={getServicePath(o.id)} className="group flex items-center gap-4 rounded-2xl border border-ink/10 bg-white p-5 transition-all duration-300 hover:-translate-y-1 hover:border-maroon/30 hover:shadow-[0_20px_40px_-25px_rgba(180,95,82,0.5)]">
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#FFF8F1] text-maroon transition-colors group-hover:bg-maroon group-hover:text-white"><OIcon size={22} /></span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[15px] font-semibold text-ink">{o.navLabel}</span>
                    <span className="block text-sm text-ink/55 leading-snug">{o.crossHint ?? o.navHint}</span>
                  </span>
                  <ArrowUpRight size={18} className="text-ink/40 transition-all group-hover:text-maroon group-hover:rotate-45" />
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="bg-white">
        <div className="max-w-7xl mx-auto px-6 md:px-12 pb-8 md:pb-12">
          <div className="relative overflow-hidden rounded-[2rem] bg-[#131110] px-8 py-10 md:px-12 md:py-12 text-white">
            <motion.div className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-maroon/40 blur-3xl" animate={reduce ? undefined : { scale: [1, 1.2, 1] }} transition={{ duration: 8, repeat: Infinity }} />
            <div className="relative flex flex-col md:flex-row md:items-center md:justify-between gap-8">
              <div className="max-w-2xl">
                <h2 className="text-2xl md:text-4xl font-semibold leading-tight">Ready to start with {detail.navLabel}?</h2>
                <p className="mt-3 text-sm md:text-base text-white/70 leading-relaxed">{detail.ctaText ?? 'Tell us about your project and get a clear plan, timeline and quote.'}</p>
              </div>
              <Link to="/contact" className="group inline-flex shrink-0 items-center gap-2 self-start rounded-full bg-gradient-to-r from-[#C9695A] to-[#8F473C] px-7 py-3.5 text-sm font-semibold text-white">
                Enquire now <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default ServiceDetail;
