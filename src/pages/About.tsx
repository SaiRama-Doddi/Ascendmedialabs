import React from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, Lightbulb, Rocket, Sparkles, Handshake } from 'lucide-react';
import { SERVICE_DETAILS } from '../data/serviceDetails';
import { TEAM } from '../data/team';
import { SERVICE_ICONS } from './ServiceDetail';

const fadeUp = {
  hidden: { opacity: 0, y: 26 },
  show: (i: number = 0) => ({ opacity: 1, y: 0, transition: { duration: 0.6, delay: i * 0.08, ease: [0.22, 1, 0.36, 1] as const } }),
};

const STATS = [
  { value: '5+', label: 'Years of experience' },
  { value: '80+', label: 'Projects delivered' },
  { value: '7', label: 'Services' },
  { value: '100%', label: 'Client-first' },
];

const STORY = [
  {
    icon: <Lightbulb size={22} />,
    title: 'The idea',
    text: 'Two full-stack developers, five years of experience each. One day an idea struck us: build digital products the right way, with honest communication.',
  },
  {
    icon: <Handshake size={22} />,
    title: 'The first project',
    text: 'We took on a project for a client, Hemkumar. He helped us along the way and offered to stand behind us from the backend, supporting us as we grew.',
  },
  {
    icon: <Rocket size={22} />,
    title: 'Ascend Media Labs',
    text: 'That support gave us the confidence to start Ascend. Today we support every client properly, from the first conversation through launch and long after.',
  },
];

const About = () => {
  const reduce = useReducedMotion();

  return (
    <div className="overflow-x-clip">
      {/* ───────── Hero ───────── */}
      <section className="relative overflow-hidden bg-cream">
        <div
          className="pointer-events-none absolute inset-0 opacity-60"
          style={{ backgroundImage: 'radial-gradient(rgba(26,26,26,0.10) 1px, transparent 1px)', backgroundSize: '26px 26px', maskImage: 'linear-gradient(to bottom, black 50%, transparent)', WebkitMaskImage: 'linear-gradient(to bottom, black 50%, transparent)' }}
        />
        <motion.div aria-hidden className="pointer-events-none absolute -top-24 -left-24 h-96 w-96 rounded-full bg-maroon/25 blur-3xl" animate={reduce ? undefined : { x: [0, 40, 0], y: [0, 30, 0] }} transition={{ duration: 12, repeat: Infinity, ease: 'easeInOut' }} />
        <motion.div aria-hidden className="pointer-events-none absolute -right-24 bottom-0 h-96 w-96 rounded-full bg-[#E49A8B]/30 blur-3xl" animate={reduce ? undefined : { x: [0, -40, 0], y: [0, -30, 0] }} transition={{ duration: 14, repeat: Infinity, ease: 'easeInOut' }} />

        <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-6 pb-12 pt-32 md:px-12 md:pb-16 md:pt-36 lg:grid-cols-12 lg:gap-8">
          {/* Left: copy */}
          <div className="lg:col-span-6">
            <motion.div variants={fadeUp} initial="hidden" animate="show" className="inline-flex items-center gap-2 rounded-full border border-maroon/20 bg-white/70 px-4 py-1.5 text-xs font-semibold text-maroon backdrop-blur">
              <Sparkles size={14} /> About us
            </motion.div>
            <motion.h1 variants={fadeUp} custom={1} initial="hidden" animate="show" className="mt-5 text-4xl font-semibold leading-[1.06] tracking-tight text-ink sm:text-5xl xl:text-[3.4rem]">
              We build digital products that{' '}
              <span className="bg-gradient-to-r from-[#C9695A] to-[#8F473C] bg-clip-text text-transparent">help brands ascend.</span>
            </motion.h1>
            <motion.p variants={fadeUp} custom={2} initial="hidden" animate="show" className="mt-5 max-w-lg text-left text-base leading-relaxed text-ink/60 md:text-lg">
              A web development agency and digital marketing studio. We help businesses launch, grow and scale online, with clear communication and honest pricing at every step.
            </motion.p>
            <motion.div variants={fadeUp} custom={3} initial="hidden" animate="show" className="mt-7 flex flex-wrap gap-3">
              <Link to="/contact" className="group inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#C9695A] to-[#8F473C] px-7 py-3.5 text-sm font-semibold text-white shadow-[0_12px_30px_-10px_rgba(143,71,60,0.7)] transition-transform hover:-translate-y-0.5">
                Start a conversation <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" />
              </Link>
              <Link to="/services" className="inline-flex items-center rounded-full border border-ink/15 bg-white/70 px-7 py-3.5 text-sm font-semibold text-ink backdrop-blur transition-colors hover:border-maroon hover:text-maroon">
                Our services
              </Link>
            </motion.div>
            <motion.div variants={fadeUp} custom={4} initial="hidden" animate="show" className="mt-9 flex flex-wrap items-center gap-x-7 gap-y-4">
              {STATS.map((st, i) => (
                <div key={st.label} className="flex items-center gap-7">
                  {i > 0 && <span className="hidden h-9 w-px bg-ink/15 sm:block" />}
                  <div>
                    <p className="text-2xl font-semibold tracking-tight text-ink md:text-3xl">{st.value}</p>
                    <p className="mt-0.5 text-xs text-ink/55">{st.label}</p>
                  </div>
                </div>
              ))}
            </motion.div>
          </div>

          {/* Right: team collage */}
          <div className="relative lg:col-span-6">
            <div className="grid grid-cols-3 gap-3 sm:gap-4">
              {TEAM.map((m, i) => (
                <motion.div
                  key={m.name}
                  initial={{ opacity: 0, y: 40 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.8, delay: 0.25 + i * 0.12, ease: [0.22, 1, 0.36, 1] }}
                  className={`group ${i === 1 ? 'mt-10 sm:mt-14' : i === 2 ? 'mt-4 sm:mt-6' : ''}`}
                >
                  <div className="relative aspect-[3/4.2] overflow-hidden rounded-[1.5rem] bg-[#131110] shadow-[0_40px_70px_-35px_rgba(60,25,20,0.65)] ring-1 ring-black/5 transition-all duration-500 group-hover:-translate-y-2">
                    <div className="h-full w-full" style={{ transform: `scale(${m.zoom ?? 1})`, transformOrigin: m.origin ?? '50% 0%' }}>
                      <img src={m.image} alt={m.name} className="h-full w-full object-cover transition-transform duration-[900ms] group-hover:scale-[1.06]" style={{ objectPosition: m.position ?? '50% 0%' }} />
                    </div>
                    <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-[#131110]/85 via-transparent to-transparent" />
                    <div className="absolute inset-x-2 bottom-2 rounded-xl border border-white/20 bg-white/15 p-2 backdrop-blur-md sm:inset-x-3 sm:bottom-3 sm:p-2.5">
                      <h3 className="text-[11px] font-semibold leading-snug text-white sm:text-[13px]">{m.name}</h3>
                      <p className="mt-0.5 text-[9px] leading-snug text-white/75 sm:text-[11px]">{m.role}</p>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>

            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={reduce ? { opacity: 1, scale: 1 } : { opacity: 1, scale: 1, y: [0, -8, 0] }}
              transition={{ opacity: { delay: 0.9 }, scale: { delay: 0.9 }, y: { duration: 5, repeat: Infinity, ease: 'easeInOut' } }}
              className="absolute -left-2 bottom-2 hidden items-center gap-3 rounded-2xl border border-white/70 bg-white/90 px-4 py-3 shadow-[0_20px_40px_-20px_rgba(143,71,60,0.5)] backdrop-blur sm:flex md:-left-6"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#C9695A] to-[#8F473C] text-white"><Rocket size={18} /></span>
              <span>
                <span className="block text-sm font-semibold text-ink">80+ projects</span>
                <span className="block text-[11px] text-ink/55">launched for clients</span>
              </span>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ───────── Story ───────── */}
      <section className="bg-white">
        <div className="mx-auto max-w-7xl px-6 py-8 md:px-12 md:py-12">
          <p className="mb-3 flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.25em] text-maroon"><span className="h-px w-8 bg-maroon/50" />Our story</p>
          <h2 className="text-2xl font-semibold leading-[1.15] tracking-tight text-ink sm:text-3xl md:text-4xl">How Ascend Media Labs began</h2>

          <div className="relative mt-7 grid gap-4 md:grid-cols-3 md:gap-5">
            <motion.div aria-hidden className="absolute left-0 right-0 top-[3.1rem] hidden h-px origin-left bg-gradient-to-r from-maroon/50 via-maroon/30 to-transparent md:block" initial={{ scaleX: 0 }} whileInView={{ scaleX: 1 }} viewport={{ once: true }} transition={{ duration: 1.4, ease: 'easeOut' }} />
            {STORY.map((st, i) => (
              <motion.div key={st.title} variants={fadeUp} custom={i} initial="hidden" whileInView="show" viewport={{ once: true, margin: '-40px' }} className="group relative rounded-[1.5rem] border border-ink/10 bg-[#FFF8F1] p-6 transition-all duration-300 hover:-translate-y-1.5 hover:border-maroon/30 hover:shadow-[0_24px_46px_-28px_rgba(180,95,82,0.55)]">
                <div className="flex items-center justify-between">
                  <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-[#C9695A] to-[#8F473C] text-white transition-transform duration-500 group-hover:scale-110 group-hover:-rotate-6">{st.icon}</span>
                  <span className="text-sm font-semibold text-maroon/60">0{i + 1}</span>
                </div>
                <h3 className="mt-5 text-lg font-semibold text-ink">{st.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-ink/60 md:text-[15px]">{st.text}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ───────── What we offer ───────── */}
      <section className="bg-cream">
        <div className="mx-auto max-w-7xl px-6 py-8 md:px-12 md:py-12">
          <p className="mb-3 flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.25em] text-maroon"><span className="h-px w-8 bg-maroon/50" />What we offer</p>
          <h2 className="text-2xl font-semibold leading-[1.15] tracking-tight text-ink sm:text-3xl md:text-4xl">Services under one roof</h2>

          <div className="mt-7 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {SERVICE_DETAILS.map((sv, i) => {
              const Icon = SERVICE_ICONS[sv.id];
              return (
                <motion.div key={sv.id} variants={fadeUp} custom={i % 4} initial="hidden" whileInView="show" viewport={{ once: true, margin: '-30px' }}>
                  <Link to={`/services/${sv.slug}`} className="group flex h-full items-center gap-3.5 rounded-2xl border border-ink/10 bg-white p-4 transition-all duration-300 hover:-translate-y-1 hover:border-maroon/30 hover:shadow-[0_20px_40px_-25px_rgba(180,95,82,0.55)]">
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#FFF1E8] text-maroon transition-colors group-hover:bg-maroon group-hover:text-white">{Icon && <Icon size={20} />}</span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-[15px] font-semibold leading-snug text-ink">{sv.navLabel}</span>
                      <span className="block truncate text-[12.5px] text-ink/50">{sv.navHint}</span>
                    </span>
                    <ArrowUpRight size={16} className="shrink-0 text-ink/35 transition-all group-hover:rotate-45 group-hover:text-maroon" />
                  </Link>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
};

export default About;
