import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, Globe, Sparkles, Star, Check } from 'lucide-react';
import { PROJECTS, Project } from '../constants';
import { portfolioService } from '../services/portfolioService';

const hostOf = (url: string) => {
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return url.replace(/^https?:\/\//, '').replace(/^www\./, '').replace(/\/$/, '');
  }
};

const fadeUp = {
  hidden: { opacity: 0, y: 26 },
  show: (i: number = 0) => ({ opacity: 1, y: 0, transition: { duration: 0.6, delay: i * 0.07, ease: [0.22, 1, 0.36, 1] as const } }),
};

const BrowserDots = () => (
  <span className="flex items-center gap-1.5">
    <span className="h-2 w-2 rounded-full bg-[#FF6B6B]" />
    <span className="h-2 w-2 rounded-full bg-[#FFC857]" />
    <span className="h-2 w-2 rounded-full bg-[#4CD964]" />
  </span>
);

// Screenshot in a browser frame. Fixed aspect so every card lines up; on hover the page "scrolls".
const Shot = ({ project, ratio = 'aspect-[16/10]' }: { project: Project; ratio?: string }) => (
  <div className="overflow-hidden rounded-[1.1rem] border border-ink/10 bg-white shadow-[0_18px_40px_-24px_rgba(26,26,26,0.45)]">
    <div className="flex items-center gap-3 border-b border-ink/5 bg-[#FAF7F3] px-3.5 py-2.5">
      <BrowserDots />
      <span className="flex min-w-0 flex-1 items-center gap-1.5 rounded-full bg-white px-3 py-1 text-[11px] text-ink/45">
        <Globe size={11} className="shrink-0" />
        <span className="truncate">{hostOf(project.url)}</span>
      </span>
    </div>
    <div className={`relative w-full overflow-hidden bg-[#F3EEE8] ${ratio}`}>
      <img
        src={project.image}
        alt={`${project.title} - website project by Ascend Media Labs`}
        loading="lazy"
        referrerPolicy="no-referrer"
        className="h-full w-full object-cover object-top transition-[object-position,transform] duration-[3500ms] ease-in-out group-hover:object-bottom"
      />
    </div>
  </div>
);

// Tilted, vertically scrolling wall of project screenshots
const WallCard = ({ project }: { project: Project }) => (
  <div className="overflow-hidden rounded-2xl border border-ink/10 bg-white shadow-[0_22px_44px_-24px_rgba(26,26,26,0.55)]">
    <div className="flex items-center gap-2 border-b border-ink/5 bg-[#FAF7F3] px-3 py-2">
      <BrowserDots />
      <span className="truncate text-[10px] text-ink/45">{hostOf(project.url)}</span>
    </div>
    <img src={project.image} alt="" loading="lazy" referrerPolicy="no-referrer" className="aspect-[16/11] w-full object-cover object-top" />
  </div>
);

const WallColumn = ({ items, dir, duration, reduce }: { items: Project[]; dir: 'up' | 'down'; duration: number; reduce: boolean }) => (
  <div className="overflow-hidden">
    <motion.div
      className="flex flex-col gap-4"
      animate={reduce ? undefined : { y: dir === 'up' ? ['0%', '-50%'] : ['-50%', '0%'] }}
      transition={{ duration, repeat: Infinity, ease: 'linear' }}
    >
      {[...items, ...items].map((pr, i) => <WallCard key={pr.id + i} project={pr} />)}
    </motion.div>
  </div>
);

const CountUp = ({ to, suffix = '', decimals = 0 }: { to: number; suffix?: string; decimals?: number }) => {
  const [v, setV] = useState(0);
  useEffect(() => {
    let raf = 0;
    let start = 0;
    const step = (t: number) => {
      if (!start) start = t;
      const pr = Math.min((t - start) / 1500, 1);
      setV(to * (1 - Math.pow(1 - pr, 3)));
      if (pr < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [to]);
  return <>{v.toFixed(decimals)}{suffix}</>;
};

const Portfolio = () => {
  const reduce = useReducedMotion();
  const [projects, setProjects] = useState<Project[]>(PROJECTS);
  const [filter, setFilter] = useState('All');

  useEffect(() => {
    let active = true;
    portfolioService.getProjects().then((data) => {
      if (active && data?.length) setProjects(data);
    });
    return () => {
      active = false;
    };
  }, []);

  const categories = useMemo(() => {
    const count = new Map<string, number>();
    projects.forEach((p) => p.category && count.set(p.category, (count.get(p.category) || 0) + 1));
    return ['All', ...Array.from(count.entries()).sort((x, y) => y[1] - x[1]).map(([c]) => c)];
  }, [projects]);

  const wallCols = useMemo(() => {
    const pool = projects.slice(0, 18);
    const cols: Project[][] = [[], [], []];
    pool.forEach((pr, i) => cols[i % 3].push(pr));
    return cols.map((c) => (c.length ? c : pool));
  }, [projects]);

  const visible = filter === 'All' ? projects : projects.filter((p) => p.category === filter);

  return (
    <div className="overflow-x-clip">
      {/* ───────── Hero ───────── */}
      <section className="relative overflow-hidden bg-cream">
        <div
          className="pointer-events-none absolute inset-0 opacity-60"
          style={{ backgroundImage: 'radial-gradient(rgba(26,26,26,0.10) 1px, transparent 1px)', backgroundSize: '26px 26px', maskImage: 'linear-gradient(to bottom, black 50%, transparent)', WebkitMaskImage: 'linear-gradient(to bottom, black 50%, transparent)' }}
        />
        <motion.div aria-hidden className="pointer-events-none absolute -top-24 -left-24 h-96 w-96 rounded-full bg-maroon/25 blur-3xl" animate={reduce ? undefined : { x: [0, 40, 0], y: [0, 30, 0] }} transition={{ duration: 12, repeat: Infinity, ease: 'easeInOut' }} />
        

        {/* Copy */}
        <div className="relative z-20 mx-auto grid w-full max-w-7xl items-center gap-10 px-6 pb-10 pt-32 md:px-12 md:pb-14 md:pt-36 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <motion.div variants={fadeUp} initial="hidden" animate="show" className="inline-flex items-center gap-2 rounded-full border border-maroon/20 bg-white/70 px-4 py-1.5 text-xs font-semibold text-maroon backdrop-blur">
              <Sparkles size={14} /> Our Work
            </motion.div>
            <motion.h1 variants={fadeUp} custom={1} initial="hidden" animate="show" className="mt-5 text-3xl font-semibold leading-[1.1] tracking-tight text-ink sm:text-4xl lg:whitespace-nowrap lg:text-[clamp(1.75rem,calc((100vw-7.5rem)*0.024),3rem)]">
              Our work <span className="bg-gradient-to-r from-[#C9695A] to-[#8F473C] bg-clip-text text-transparent">speaks for itself.</span>
            </motion.h1>
            <motion.p variants={fadeUp} custom={2} initial="hidden" animate="show" className="mt-5 max-w-md text-base leading-relaxed text-ink/60 md:text-lg">
              Real websites for real businesses, all live. Click any project to visit it.
            </motion.p>

            <motion.div variants={fadeUp} custom={3} initial="hidden" animate="show" className="mt-8 flex items-center gap-6">
              {[[`${Math.max(projects.length, 80)}+`, 'Projects'], ['100%', 'Live sites'], ['5.0', 'Google rating']].map(([v, l], i) => (
                <div key={l} className={i ? 'border-l border-ink/10 pl-6' : ''}>
                  <p className="text-2xl font-semibold text-ink md:text-3xl">{v}</p>
                  <p className="mt-0.5 text-xs font-medium text-ink/50">{l}</p>
                </div>
              ))}
            </motion.div>

            <motion.div variants={fadeUp} custom={4} initial="hidden" animate="show" className="mt-8 flex flex-wrap gap-3">
              <a href="#projects" className="group inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#C9695A] to-[#8F473C] px-7 py-3.5 text-sm font-semibold text-white shadow-[0_14px_32px_-10px_rgba(143,71,60,0.75)] transition-transform hover:-translate-y-0.5">
                Browse all work <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" />
              </a>
              <Link to="/contact" className="inline-flex items-center rounded-full border border-ink/15 bg-white/70 px-7 py-3.5 text-sm font-semibold text-ink backdrop-blur transition-colors hover:border-maroon hover:text-maroon">
                Start your project
              </Link>
            </motion.div>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="relative h-[380px] overflow-hidden rounded-[2rem] border border-white/70 bg-gradient-to-br from-white/60 to-[#F5E4DB]/70 shadow-[0_40px_80px_-40px_rgba(143,71,60,0.5)] md:h-[520px] lg:col-span-7"
            style={{ maskImage: 'linear-gradient(to bottom, transparent, black 12%, black 88%, transparent)', WebkitMaskImage: 'linear-gradient(to bottom, transparent, black 12%, black 88%, transparent)' }}
          >
            <div className="absolute inset-0 grid grid-cols-2 gap-4 p-4 md:grid-cols-3" style={{ transform: 'perspective(1400px) rotateX(10deg) rotateZ(-5deg) scale(1.18)', transformOrigin: 'center' }}>
              <WallColumn items={wallCols[0]} dir="up" duration={55} reduce={!!reduce} />
              <WallColumn items={wallCols[1]} dir="down" duration={65} reduce={!!reduce} />
              <div className="hidden md:block"><WallColumn items={wallCols[2]} dir="up" duration={60} reduce={!!reduce} /></div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ───────── Projects ───────── */}
      <section id="projects" className="scroll-mt-28 bg-white">
        <div className="mx-auto max-w-7xl px-6 py-8 md:px-12 md:py-12">
          {/* Filters */}
          <div className="relative mb-6 md:mb-8">
            <div className="flex gap-2 overflow-x-auto pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden" style={{ maskImage: 'linear-gradient(to right, black 92%, transparent)', WebkitMaskImage: 'linear-gradient(to right, black 92%, transparent)' }}>
              {categories.map((c) => {
                const active = filter === c;
                return (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setFilter(c)}
                    className={`relative shrink-0 whitespace-nowrap rounded-full border px-4 py-2 text-sm font-medium transition-colors ${active ? 'border-transparent text-white' : 'border-ink/10 bg-white text-ink/65 hover:border-maroon/40 hover:text-maroon'}`}
                  >
                    {active && <motion.span layoutId="portfolioFilter" className="absolute inset-0 rounded-full bg-gradient-to-r from-[#C9695A] to-[#8F473C]" transition={{ type: 'spring', stiffness: 380, damping: 32 }} />}
                    <span className="relative">{c}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <AnimatePresence mode="wait">
            <motion.div key={filter} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}>
              {/* Grid */}
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2 md:gap-6 lg:grid-cols-3">
                {visible.map((project, i) => (
                  <motion.a
                    key={project.id}
                    variants={fadeUp}
                    custom={i % 3}
                    initial="hidden"
                    whileInView="show"
                    viewport={{ once: true, margin: '-40px' }}
                    href={project.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex flex-col rounded-[1.5rem] border border-ink/10 bg-white p-3.5 transition-all duration-500 hover:-translate-y-1.5 hover:border-maroon/30 hover:shadow-[0_28px_50px_-28px_rgba(180,95,82,0.55)]"
                  >
                    <Shot project={project} />
                    <div className="flex items-end justify-between gap-3 px-2 pb-2 pt-4">
                      <div className="min-w-0">
                        <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-maroon">{project.category}</span>
                        <h3 className="mt-1 truncate text-lg font-semibold text-ink transition-colors group-hover:text-maroon md:text-xl">{project.title}</h3>
                        <p className="truncate text-xs text-ink/45">{hostOf(project.url)}</p>
                      </div>
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-ink/15 text-ink transition-all duration-300 group-hover:rotate-45 group-hover:border-maroon group-hover:bg-maroon group-hover:text-white">
                        <ArrowUpRight size={18} />
                      </span>
                    </div>
                  </motion.a>
                ))}
              </div>

              {visible.length === 0 && <p className="py-16 text-center text-ink/50">No projects in this category yet.</p>}
            </motion.div>
          </AnimatePresence>
        </div>
      </section>

      {/* ───────── CTA ───────── */}
      <section className="bg-white">
        <div className="mx-auto max-w-7xl px-6 pb-8 md:px-12 md:pb-12">
          <div className="relative overflow-hidden rounded-[2rem] bg-[#131110] px-8 py-10 text-white md:px-12 md:py-12">
            <motion.div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-maroon/40 blur-3xl" animate={reduce ? undefined : { scale: [1, 1.2, 1] }} transition={{ duration: 8, repeat: Infinity }} />
            <div className="relative flex flex-col gap-8 md:flex-row md:items-center md:justify-between">
              <div className="max-w-2xl">
                <h2 className="text-2xl font-semibold leading-tight md:text-4xl">Have a vision in mind?</h2>
                <p className="mt-3 text-sm leading-relaxed text-white/70 md:text-base">Let's turn your idea into a fast, premium website your customers will love.</p>
              </div>
              <Link to="/contact" className="group inline-flex shrink-0 items-center gap-2 self-start rounded-full bg-gradient-to-r from-[#C9695A] to-[#8F473C] px-7 py-3.5 text-sm font-semibold text-white">
                Enquiry now <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Portfolio;
