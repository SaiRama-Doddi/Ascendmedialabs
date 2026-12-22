import React from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { ArrowRight, ArrowUpRight, Check, Search, Palette, Code2, Globe, ShieldCheck, Clock, Megaphone, BookOpen, Image as ImageIcon, Smartphone, Sparkles, Rocket, PenTool, MessagesSquare } from 'lucide-react';
import { Link } from 'react-router-dom';
import { SERVICES } from '../constants';
import SectionHeader from '../components/SectionHeader';
import { getServicePath, SERVICE_DETAILS } from '../data/serviceDetails';
import { SERVICE_ICONS } from './ServiceDetail';

const iconMap: Record<string, React.ReactNode> = {
  'web-dev': <Code2 size={22} />,
  'seo': <Search size={22} />,
  'branding': <Palette size={22} />,
  'digital-marketing': <Megaphone size={22} />,
  'mobile-app': <Smartphone size={22} />,
  'education-career': <BookOpen size={22} />,
  'creative-design': <ImageIcon size={22} />,
};

// Bento spans on a 12-col grid (lg): 7+5 / 4+4+4 / 12
const SPANS = ['lg:col-span-7', 'lg:col-span-5', 'lg:col-span-4', 'lg:col-span-4', 'lg:col-span-4', 'lg:col-span-6', 'lg:col-span-6'];


const PROCESS = [
  { icon: <MessagesSquare size={20} />, title: 'Discover', desc: 'We learn your goals, audience and competition.' },
  { icon: <PenTool size={20} />, title: 'Design', desc: 'Clean UI/UX and brand visuals you approve first.' },
  { icon: <Code2 size={20} />, title: 'Build', desc: 'Fast, responsive, SEO-ready development.' },
  { icon: <Rocket size={20} />, title: 'Launch & grow', desc: 'Go live, track results and keep improving.' },
];

const ADDONS = [
  { title: 'Managed Hosting', desc: 'Secure, fast hosting for your website with regular backups.', icon: <Globe size={20} /> },
  { title: 'WhatsApp API', desc: 'Direct customer engagement workflows integrated into your site.', icon: <ShieldCheck size={20} /> },
  { title: 'Custom Admin Panels', desc: 'Tools designed for your specific business and scaling needs.', icon: <Clock size={20} /> },
];

const TICKER = ['Web Development', 'SEO Marketing', 'Meta & Google Ads', 'UI/UX Branding', 'Android & iOS Apps', 'Video Editing', 'Edutech', 'Lead Generation'];

const fadeUp = {
  hidden: { opacity: 0, y: 28 },
  show: (i: number = 0) => ({ opacity: 1, y: 0, transition: { duration: 0.6, delay: i * 0.08, ease: [0.22, 1, 0.36, 1] as const } }),
};

const Services = () => {
  const reduce = useReducedMotion();

  const spotlight = (e: React.MouseEvent<HTMLElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty('--mx', `${e.clientX - r.left}px`);
    e.currentTarget.style.setProperty('--my', `${e.clientY - r.top}px`);
  };

  return (
    <div className="overflow-x-clip">
      {/* ───────── Hero ───────── */}
      <section className="relative bg-cream">
        <div
          className="pointer-events-none absolute inset-0 opacity-60"
          style={{ backgroundImage: 'radial-gradient(rgba(26,26,26,0.10) 1px, transparent 1px)', backgroundSize: '26px 26px', maskImage: 'linear-gradient(to bottom, black 50%, transparent)', WebkitMaskImage: 'linear-gradient(to bottom, black 50%, transparent)' }}
        />
        <motion.div aria-hidden className="pointer-events-none absolute -top-24 -left-24 h-96 w-96 rounded-full bg-maroon/25 blur-3xl" animate={reduce ? undefined : { x: [0, 40, 0], y: [0, 30, 0] }} transition={{ duration: 12, repeat: Infinity, ease: 'easeInOut' }} />
        <motion.div aria-hidden className="pointer-events-none absolute top-10 right-0 h-96 w-96 rounded-full bg-[#E49A8B]/30 blur-3xl" animate={reduce ? undefined : { x: [0, -40, 0], y: [0, 40, 0] }} transition={{ duration: 14, repeat: Infinity, ease: 'easeInOut' }} />

        <div className="relative max-w-7xl mx-auto px-6 md:px-12 pt-32 md:pt-36 pb-8 md:pb-10">
          <div className="mx-auto w-full text-center">
            <motion.div variants={fadeUp} initial="hidden" animate="show" className="inline-flex items-center gap-2 rounded-full border border-maroon/20 bg-white/70 backdrop-blur px-4 py-1.5 text-xs font-semibold text-maroon">
              <Sparkles size={14} /> Our Services
            </motion.div>
            <motion.h1 variants={fadeUp} custom={1} initial="hidden" animate="show" className="mt-4 text-3xl sm:text-4xl md:text-[clamp(1.3rem,calc((100vw-7.5rem)/31),3.5rem)] md:whitespace-nowrap font-semibold tracking-tight leading-[1.1] text-ink">
              Everything your brand needs to{' '}
              <span className="bg-gradient-to-r from-[#C9695A] to-[#8F473C] bg-clip-text text-transparent">launch, grow &amp; scale.</span>
            </motion.h1>
            <motion.p variants={fadeUp} custom={2} initial="hidden" animate="show" className="mx-auto mt-4 max-w-2xl text-base md:text-lg text-ink/60 leading-relaxed">
              Seven services, one team. Pick one or combine them all.
            </motion.p>
            <motion.div variants={fadeUp} custom={3} initial="hidden" animate="show" className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <Link to="/contact" className="group inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#C9695A] to-[#8F473C] px-7 py-3.5 text-sm font-semibold text-white shadow-[0_12px_30px_-10px_rgba(143,71,60,0.7)] transition-transform hover:-translate-y-0.5">
                Start your project <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" />
              </Link>
              <Link to="/portfolio" className="inline-flex items-center gap-2 rounded-full border border-ink/15 bg-white/70 backdrop-blur px-7 py-3.5 text-sm font-semibold text-ink transition-colors hover:border-maroon hover:text-maroon">
                View our work
              </Link>
            </motion.div>
          </div>

          {/* All services at a glance */}
          <div className="mt-8 md:mt-10 grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4 xl:grid-cols-7">
            {SERVICE_DETAILS.map((sv, i) => {
              const SIcon = SERVICE_ICONS[sv.id];
              return (
                <motion.div
                  key={sv.id}
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: 0.45 + i * 0.07, ease: [0.22, 1, 0.36, 1] }}
                >
                  <Link
                    to={`/services/${sv.slug}`}
                    className="group relative flex h-full min-h-[150px] flex-col justify-between overflow-hidden rounded-[1.4rem] border border-white/80 bg-white/80 p-4 backdrop-blur-xl shadow-[0_18px_40px_-24px_rgba(143,71,60,0.5)] transition-all duration-500 hover:-translate-y-2 hover:border-transparent hover:bg-gradient-to-br hover:from-[#C9695A] hover:to-[#8F473C] hover:shadow-[0_28px_50px_-20px_rgba(143,71,60,0.75)]"
                  >
                    <span className="pointer-events-none absolute -right-1 -top-3 text-6xl font-semibold leading-none text-maroon/[0.07] transition-colors group-hover:text-white/15">
                      {String(i + 1).padStart(2, '0')}
                    </span>
                    <motion.span
                      className="relative flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-[#C9695A] to-[#8F473C] text-white shadow-lg transition-colors duration-500 group-hover:bg-white group-hover:from-white group-hover:to-white group-hover:text-maroon"
                      animate={reduce ? undefined : { y: [0, -5, 0] }}
                      transition={{ duration: 3 + (i % 3) * 0.6, repeat: Infinity, ease: 'easeInOut', delay: i * 0.25 }}
                    >
                      {SIcon && <SIcon size={22} />}
                    </motion.span>
                    <div className="relative mt-4">
                      <p className="text-[15px] font-semibold leading-snug text-ink transition-colors group-hover:text-white">{sv.navLabel}</p>
                      <p className="mt-1 text-[12.5px] leading-snug text-ink/55 transition-colors group-hover:text-white/80">{sv.navHint}</p>
                    </div>
                  </Link>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ───────── Ticker ───────── */}
      <div className="bg-[#161413] py-4 overflow-hidden">
        <motion.div className="flex w-max gap-10 whitespace-nowrap" animate={reduce ? undefined : { x: ['0%', '-50%'] }} transition={{ duration: 32, repeat: Infinity, ease: 'linear' }}>
          {[...TICKER, ...TICKER, ...TICKER, ...TICKER].map((t, i) => (
            <span key={i} className="flex items-center gap-10 text-xs md:text-sm font-semibold uppercase tracking-[0.22em] text-white/75">
              {t} <span className="text-[#E49A8B]">✦</span>
            </span>
          ))}
        </motion.div>
      </div>

      {/* ───────── Bento services ───────── */}
      <section className="bg-white">
        <div className="max-w-7xl mx-auto px-6 md:px-12 py-8 md:py-12">
          <SectionHeader className="mb-6 md:mb-7" eyebrow="What we do" title="Services built for growth" subtitle="Pick one service or combine them into a complete digital solution." />
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-5 md:gap-6">
            {SERVICES.map((service, i) => {
              const dark = i === 0;
              return (
                <motion.article
                  key={service.id}
                  variants={fadeUp}
                  custom={i % 3}
                  initial="hidden"
                  whileInView="show"
                  viewport={{ once: true, margin: '-60px' }}
                  onMouseMove={spotlight}
                  className={`group relative overflow-hidden rounded-[1.75rem] border p-7 md:p-9 transition-all duration-500 hover:-translate-y-1.5 ${SPANS[i] ?? 'lg:col-span-4'} ${
                    dark
                      ? 'border-transparent bg-[#131110] text-white hover:shadow-[0_30px_60px_-25px_rgba(143,71,60,0.7)]'
                      : 'border-ink/10 bg-[#FFF8F1] text-ink hover:border-maroon/30 hover:shadow-[0_30px_60px_-30px_rgba(180,95,82,0.5)]'
                  }`}
                >
                  {/* cursor spotlight */}
                  <div
                    className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100"
                    style={{ background: `radial-gradient(380px circle at var(--mx,50%) var(--my,50%), ${dark ? 'rgba(201,105,90,0.28)' : 'rgba(201,105,90,0.16)'}, transparent 65%)` }}
                  />
                  <span className={`pointer-events-none absolute -right-2 -top-6 text-[8rem] font-semibold leading-none select-none ${dark ? 'text-white/[0.05]' : 'text-maroon/[0.07]'}`}>
                    {String(i + 1).padStart(2, '0')}
                  </span>

                  <div className="relative">
                    <div className="flex items-start justify-between">
                      <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-[#C9695A] to-[#8F473C] text-white shadow-lg transition-transform duration-500 group-hover:scale-110 group-hover:-rotate-6">
                        {iconMap[service.id] ?? <Globe size={22} />}
                      </div>
                      <Link
                        to={getServicePath(service.id)}
                        aria-label={`View ${service.title}`}
                        className={`flex h-10 w-10 items-center justify-center rounded-full border transition-all duration-300 group-hover:rotate-45 group-hover:bg-maroon group-hover:text-white group-hover:border-maroon ${dark ? 'border-white/20 text-white' : 'border-ink/15 text-ink'}`}
                      >
                        <ArrowUpRight size={18} />
                      </Link>
                    </div>

                    <h3 className="mt-7 text-xl md:text-2xl font-semibold"><Link to={getServicePath(service.id)} className="hover:text-maroon transition-colors before:absolute before:inset-0 before:z-10">{service.title}</Link></h3>
                    <p className={`mt-3 text-sm md:text-[15px] leading-relaxed max-w-xl ${dark ? 'text-white/65' : 'text-ink/60'}`}>{service.description}</p>

                    <ul className="mt-6 flex flex-wrap gap-2">
                      {service.features?.map((f, idx) => (
                        <li key={idx} className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium ${dark ? 'border-white/15 bg-white/5 text-white/85' : 'border-ink/10 bg-white text-ink/75'}`}>
                          <Check size={12} strokeWidth={3} className="text-[#C9695A]" /> {f}
                        </li>
                      ))}
                    </ul>
                  </div>
                </motion.article>
              );
            })}
          </div>
        </div>
      </section>

      {/* ───────── Process ───────── */}
      <section className="bg-cream">
        <div className="max-w-7xl mx-auto px-6 md:px-12 py-8 md:py-12">
          <SectionHeader className="mb-6 md:mb-7" eyebrow="How we work" title="A simple process that delivers" subtitle="Clear steps, regular updates, no surprises." />
          <div className="relative grid gap-5 md:grid-cols-2 lg:grid-cols-4">
            <motion.div
              aria-hidden
              className="hidden lg:block absolute left-0 right-0 top-[3.1rem] h-px origin-left bg-gradient-to-r from-maroon/50 via-maroon/30 to-transparent"
              initial={{ scaleX: 0 }}
              whileInView={{ scaleX: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 1.4, ease: 'easeOut' }}
            />
            {PROCESS.map((p, i) => (
              <motion.div key={p.title} variants={fadeUp} custom={i} initial="hidden" whileInView="show" viewport={{ once: true }} className="relative rounded-[1.5rem] border border-ink/10 bg-white p-6 transition-all duration-300 hover:-translate-y-1 hover:border-maroon/30">
                <div className="flex items-center justify-between">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#FFF8F1] text-maroon">{p.icon}</div>
                  <span className="text-sm font-semibold text-maroon/60">0{i + 1}</span>
                </div>
                <h3 className="mt-6 text-lg font-semibold text-ink">{p.title}</h3>
                <p className="mt-2 text-sm text-ink/60 leading-relaxed">{p.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ───────── Add-ons ───────── */}
      <section className="bg-white">
        <div className="max-w-7xl mx-auto px-6 md:px-12 py-8 md:py-12">
          <SectionHeader className="mb-6 md:mb-7" eyebrow="Add-ons" title="Add-ons & support" subtitle="Extend your digital capabilities with reliable infrastructure and communication tools." />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 md:gap-6">
            {ADDONS.map((item, i) => (
              <motion.div key={item.title} variants={fadeUp} custom={i} initial="hidden" whileInView="show" viewport={{ once: true }} className="flex items-start gap-4 rounded-[1.25rem] border border-ink/10 bg-white p-6 transition-all duration-300 hover:-translate-y-1 hover:border-maroon/30 hover:shadow-[0_20px_40px_-25px_rgba(180,95,82,0.5)]">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#FFF8F1] text-maroon">{item.icon}</div>
                <div>
                  <h4 className="text-base font-semibold text-ink mb-1.5">{item.title}</h4>
                  <p className="text-sm text-ink/60 leading-relaxed">{item.desc}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ───────── CTA ───────── */}
      <section className="bg-white">
        <div className="max-w-7xl mx-auto px-6 md:px-12 pb-8 md:pb-12">
          <motion.div variants={fadeUp} initial="hidden" whileInView="show" viewport={{ once: true }} className="relative overflow-hidden rounded-[2rem] bg-[#131110] px-8 py-10 md:px-12 md:py-12 text-white">
            <motion.div className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-maroon/40 blur-3xl" animate={reduce ? undefined : { scale: [1, 1.2, 1] }} transition={{ duration: 8, repeat: Infinity }} />
            <div className="relative flex flex-col md:flex-row md:items-center md:justify-between gap-8">
              <div className="max-w-2xl">
                <h2 className="text-2xl md:text-4xl font-semibold leading-tight">Ready to elevate your digital presence?</h2>
                <p className="mt-3 text-sm md:text-base text-white/70 leading-relaxed">Websites start from ₹5,000 + domain (optional) + ₹1,000 yearly service fee. Final cost depends on your requirements.</p>
              </div>
              <Link to="/contact" className="group inline-flex shrink-0 items-center gap-2 self-start rounded-full bg-gradient-to-r from-[#C9695A] to-[#8F473C] px-7 py-3.5 text-sm font-semibold text-white">
                Enquiry now <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" />
              </Link>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  );
};

export default Services;
