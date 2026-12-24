import React, { useState, useEffect, lazy, Suspense } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import { ArrowRight, Rocket } from 'lucide-react';
import { Link } from 'react-router-dom';
import { PROJECTS, Project, TRUSTED_BRANDS, Brand } from '../constants';
const GoogleReviews = lazy(() => import('../components/GoogleReviews'));
import SectionHeader from '../components/SectionHeader';
const FAQ = lazy(() => import('../components/FAQ'));
const TeamSection = lazy(() => import('../components/TeamSection'));
const ServiceStack = lazy(() => import('../components/ServiceStack'));
import { portfolioService } from '../services/portfolioService';

// Official Google "G" mark (four brand colours)
const GoogleG = ({ size = 14 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true" className="shrink-0">
    <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
    <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
    <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
    <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
  </svg>
);

const hostOf = (url: string) => {
  try { return new URL(url).hostname.replace(/^www\./, ''); } catch { return url; }
};

// Browser-window frame: the whole screenshot is shown (never cropped) over a blurred copy of itself
const HeroFrame = ({ project }: { project: Project }) => (
  <div className="relative rounded-[1.5rem] bg-white border border-ink/10 overflow-hidden shadow-[0_50px_100px_-40px_rgba(26,26,26,0.55)]">
    <div className="flex items-center gap-3 px-4 py-3 bg-[#F4EFE8] border-b border-ink/5">
      <div className="flex gap-1.5">
        <span className="w-2.5 h-2.5 rounded-full bg-[#FF5F57]" />
        <span className="w-2.5 h-2.5 rounded-full bg-[#FEBC2E]" />
        <span className="w-2.5 h-2.5 rounded-full bg-[#28C840]" />
      </div>
      <div className="flex-1 truncate text-center text-[11px] text-ink/45 bg-white rounded-md py-1 px-3">{hostOf(project.url)}</div>
    </div>
    <div className="relative aspect-[16/10] overflow-hidden bg-cream">
      <img src={project.image} alt="" aria-hidden="true" className="absolute inset-0 w-full h-full object-cover scale-125 blur-2xl opacity-60" referrerPolicy="no-referrer" />
      <img src={project.image} alt={`${project.title} - website by Ascend Media Labs`} className="relative w-full h-full object-contain" referrerPolicy="no-referrer" />
    </div>
    <div className="flex items-center justify-between px-6 py-4 bg-white">
      <div className="min-w-0">
        <p className="text-base font-bold text-ink truncate">{project.title}</p>
        <p className="text-xs text-ink/50 truncate mt-0.5">{project.category}</p>
      </div>
      <a href={project.url} target="_blank" rel="noopener noreferrer" className="shrink-0 flex items-center gap-1.5 text-xs font-semibold text-maroon hover:gap-2.5 transition-all">
        Visit site <ArrowRight size={14} />
      </a>
    </div>
  </div>
);

const Home = () => {
  const [projects, setProjects] = useState<Project[]>(PROJECTS);
  const [brands, setBrands] = useState<Brand[]>(TRUSTED_BRANDS);
  const [isMobile, setIsMobile] = useState(false);
  const reduceMotion = useReducedMotion();

  // Projects shown in the hero showcase; the front frame rotates every few seconds
  const showcase = React.useMemo(() => projects.filter((p) => p.image).slice(0, 6), [projects]);
  // Background wall: 5 staggered columns, each repeated so it loops seamlessly
  const heroColumns = React.useMemo(() => {
    const source = projects.filter((p) => p.image);
    if (source.length === 0) return [] as Project[][];
    return Array.from({ length: 5 }, (_, c) => {
      const col: Project[] = [];
      for (let i = 0; col.length < 6; i++) col.push(source[(c * 2 + i) % source.length]);
      return col;
    });
  }, [projects]);
  // Two marquee rows; each is repeated until one copy is wider than a large screen so the loop never shows a gap
  const fillRow = (list: Brand[]) => {
    if (list.length === 0) return list;
    const out: Brand[] = [];
    while (out.length < 10) out.push(...list);
    return out;
  };
  const brandRow = React.useMemo(() => fillRow(brands), [brands]);
  const [heroIdx, setHeroIdx] = useState(0);
  useEffect(() => {
    if (reduceMotion || showcase.length < 2) return;
    const t = setInterval(() => setHeroIdx((i) => (i + 1) % showcase.length), 4200);
    return () => clearInterval(t);
  }, [reduceMotion, showcase.length]);

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  useEffect(() => {
    let active = true;
    portfolioService.getProjects().then((data) => {
      if (active) {
        setProjects(data);
      }
    });
    portfolioService.getBrands().then((data) => {
      if (active) {
        setBrands(data);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  return (
    <div>
      {/* Hero: clear message on the left, layered live-project showcase on the right */}
      <section className="relative overflow-hidden bg-[#FAF6F0] lg:min-h-[calc(100svh-4.5rem)] flex items-center pt-28 pb-10 md:pt-32 lg:pt-[6.75rem] lg:pb-10">
        {/* Background: tilted wall of portfolio projects drifting slowly, kept soft so the content stays in front */}
        <div className="absolute inset-0 pointer-events-none select-none overflow-hidden" aria-hidden="true">
          <div className="absolute -inset-x-[15%] -inset-y-[30%] flex justify-center gap-6 md:gap-8 rotate-[-9deg]">
            {heroColumns.map((col, ci) => (
              <motion.div
                key={ci}
                className={`flex flex-col gap-6 md:gap-8 w-[240px] md:w-[360px] shrink-0 ${ci > 2 ? 'hidden md:flex' : ''} ${ci % 2 ? 'mt-40' : ''}`}
                animate={reduceMotion ? undefined : { y: ci % 2 ? ['-50%', '0%'] : ['0%', '-50%'] }}
                transition={{ duration: 80 + ci * 10, repeat: Infinity, ease: 'linear' }}
              >
                {[...col, ...col].map((project, i) => (
                  <div key={`${project.id}-${i}`} className="rounded-2xl bg-white p-2 shadow-[0_25px_50px_-25px_rgba(26,26,26,0.4)] ring-1 ring-ink/5">
                    <div className="aspect-[16/10] overflow-hidden rounded-xl bg-cream-dark/20">
                      <img src={project.image} alt="" className="w-full h-full object-cover object-top" loading="lazy" referrerPolicy="no-referrer" />
                    </div>
                    <p className="px-2 pt-2 pb-1 text-xs font-semibold text-ink/70 truncate">{project.title}</p>
                  </div>
                ))}
              </motion.div>
            ))}
          </div>
          {/* soft veil: strongest on the text side so the copy always reads cleanly */}
          <div className="absolute inset-0 bg-[#FAF6F0]/90 lg:bg-[#FAF6F0]/55" />
          <div className="absolute inset-0 hidden lg:block bg-[linear-gradient(90deg,#FAF6F0_0%,rgba(250,246,240,0.92)_32%,rgba(250,246,240,0.35)_62%,rgba(250,246,240,0.1)_100%)]" />
          <div className="absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-[#FAF6F0] to-transparent" />
          <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-[#FAF6F0] to-transparent" />
        </div>

        {/* Fine dot grid + warm glows */}
        <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
          <div className="absolute inset-0 opacity-[0.5] [background-image:radial-gradient(rgba(26,26,26,0.09)_1px,transparent_1px)] [background-size:26px_26px] [mask-image:radial-gradient(ellipse_80%_70%_at_50%_40%,#000_30%,transparent_100%)]" />
          <div className="absolute -top-40 right-[-10%] w-[720px] h-[720px] rounded-full bg-maroon/15 blur-[120px]" />
          <div className="absolute bottom-[-30%] left-[-10%] w-[520px] h-[520px] rounded-full bg-amber-300/20 blur-[120px]" />
        </div>

        <div className="w-full max-w-7xl mx-auto px-6 md:px-12 relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-14 lg:gap-6 items-center">
          {/* Message */}
          <div className="lg:col-span-5 flex flex-col items-start text-left">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              className="inline-flex items-center gap-2.5 mb-5 pl-2 pr-2 sm:pr-4 py-1.5 rounded-full bg-white border border-ink/10 shadow-sm text-xs font-semibold text-ink/70"
            >
              <span className="flex items-center gap-1.5 bg-maroon/10 text-maroon px-2.5 py-0.5 rounded-full">
                <span className="relative flex h-1.5 w-1.5"><span className="absolute inline-flex h-full w-full rounded-full bg-maroon opacity-60 animate-ping" /><span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-maroon" /></span>
                Open for projects
              </span>
              <span className="hidden sm:inline">Web · SEO · Performance Marketing</span>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.08 }}
              className="text-[2.6rem] sm:text-5xl lg:text-[clamp(2.5rem,min(3.6vw,6.6vh),3.5rem)] font-serif leading-[1.08] text-ink tracking-tight mb-5"
            >
              We build{' '}
              <span className="text-maroon italic">digital experiences</span>{' '}
              that scale modern brands.
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.16 }}
              className="text-base md:text-lg text-ink/65 max-w-xl mb-7 leading-relaxed"
            >
              A web development agency delivering fast websites, SEO and performance marketing that grow your business.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.24 }}
              className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 sm:gap-4 w-full sm:w-auto"
            >
              <Link
                to="/contact"
                className="bg-gradient-to-br from-maroon to-[#8F473C] text-white px-8 py-4 rounded-full text-sm font-semibold shadow-[0_14px_30px_-10px_rgba(180,95,82,0.9)] hover:-translate-y-0.5 transition-all flex items-center justify-center gap-2"
              >
                Start your project <ArrowRight size={16} />
              </Link>
              <Link
                to="/portfolio"
                className="bg-white border border-ink/15 text-ink px-8 py-4 rounded-full text-sm font-semibold hover:border-maroon hover:text-maroon transition-all flex items-center justify-center gap-2"
              >
                View our work
              </Link>
            </motion.div>

            {/* Stat cards: medallion + label + detail */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="mt-8 lg:mt-9 w-full max-w-xl grid grid-cols-1 sm:grid-cols-2 gap-3"
            >
              {[
                { value: '80+', label: 'Projects', detail: <>Delivered worldwide</> },
                { value: '5.0', label: 'Google rating', detail: <span className="inline-flex items-center gap-1.5"><GoogleG size={12} /><span className="text-amber-400 tracking-tight">★★★★★</span></span> },
                { value: '100%', label: 'Satisfaction', detail: <>Happy, repeat clients</> },
                { value: '₹4,995', label: 'Starting from', detail: <>Transparent pricing</> }
              ].map((item) => (
                <div
                  key={item.label}
                  className="group flex items-center gap-3 rounded-2xl border border-[#E8D6A2]/70 bg-white/80 backdrop-blur px-3.5 py-3 shadow-[0_10px_30px_-18px_rgba(110,47,39,0.35)] hover:-translate-y-0.5 hover:shadow-[0_16px_36px_-16px_rgba(110,47,39,0.45)] hover:border-[#D9BE76] transition-all duration-300"
                >
                  <div className="shrink-0 h-[3.25rem] w-[3.25rem] rounded-full bg-gradient-to-br from-[#C26F61] via-[#A04F43] to-[#6E2F27] ring-2 ring-[#E3C26B] ring-offset-2 ring-offset-white flex items-center justify-center text-white shadow-[inset_0_2px_6px_rgba(255,255,255,0.25),0_6px_14px_-4px_rgba(110,47,39,0.6)]">
                    <span className={`font-bold leading-none tracking-tight ${item.value.length > 4 ? 'text-xs' : 'text-base'}`}>{item.value}</span>
                  </div>
                  <span className="h-9 w-px bg-ink/10 shrink-0" aria-hidden="true" />
                  <div className="min-w-0">
                    <p className="text-[10px] uppercase tracking-[0.16em] font-bold text-maroon whitespace-nowrap">{item.label}</p>
                    <p className="text-xs text-ink/60 mt-1 leading-snug whitespace-nowrap">{item.detail}</p>
                  </div>
                </div>
              ))}
            </motion.div>
          </div>

          {/* Project showcase: one large browser frame, depth plates behind, thumbnail pager below */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.8 }}
            className="lg:col-span-7 relative w-full max-w-[680px] lg:max-w-none mx-auto"
          >
            {showcase.length > 0 && (
              <div className="relative pt-8 lg:ml-auto lg:max-w-[min(100%,max(500px,calc((100svh-400px)*1.7)))]">
                {/* depth plates */}
                <div className="absolute inset-x-10 top-0 h-[85%] rounded-[1.75rem] bg-white/40 border border-white/70 shadow-sm" />
                <div className="absolute inset-x-5 top-4 h-[88%] rounded-[1.75rem] bg-white/70 border border-white shadow-md" />

                {/* main frame */}
                <div className="relative">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={showcase[heroIdx % showcase.length].id}
                      initial={{ opacity: 0, y: 14, scale: 0.985 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -10 }}
                      transition={{ duration: 0.5, ease: 'easeOut' }}
                    >
                      <HeroFrame project={showcase[heroIdx % showcase.length]} />
                    </motion.div>
                  </AnimatePresence>

                  <motion.div
                    animate={reduceMotion ? undefined : { y: [0, -7, 0] }}
                    transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
                    className="absolute -left-4 md:-left-10 top-12 z-20 bg-white rounded-2xl shadow-[0_20px_40px_-15px_rgba(26,26,26,0.35)] border border-ink/5 px-4 py-3 flex items-center gap-3"
                  >
                    <span className="w-10 h-10 rounded-xl bg-gradient-to-br from-maroon to-[#8F473C] text-white flex items-center justify-center"><Rocket size={17} /></span>
                    <div className="leading-tight">
                      <p className="text-sm font-bold text-ink">80+ Projects</p>
                      <p className="text-[11px] text-ink/50">Delivered worldwide</p>
                    </div>
                  </motion.div>

                  <motion.div
                    animate={reduceMotion ? undefined : { y: [0, 7, 0] }}
                    transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
                    className="absolute -right-3 md:-right-6 top-[58%] z-20 bg-white rounded-2xl shadow-[0_20px_40px_-15px_rgba(26,26,26,0.35)] border border-ink/5 px-4 py-3"
                  >
                    <p className="text-amber-500 text-sm tracking-[0.2em] leading-none">★★★★★</p>
                    <p className="text-xs font-semibold text-ink mt-1.5 flex items-center gap-1.5"><GoogleG size={13} />5.0 on Google</p>
                  </motion.div>
                </div>

                {/* thumbnail pager */}
                <div className="relative mt-5 flex items-center justify-center gap-3">
                  {showcase.map((p, i) => {
                    const active = i === heroIdx % showcase.length;
                    return (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => setHeroIdx(i)}
                        aria-label={`Show ${p.title}`}
                        className={`relative h-11 md:h-14 aspect-[16/10] rounded-lg overflow-hidden bg-white transition-all duration-300 ${active ? 'ring-2 ring-maroon ring-offset-2 ring-offset-[#FAF6F0] shadow-lg -translate-y-0.5' : 'opacity-55 hover:opacity-100 ring-1 ring-ink/10'}`}
                      >
                        <img src={p.image} alt="" className="w-full h-full object-cover object-top" loading="lazy" referrerPolicy="no-referrer" />
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </motion.div>
        </div>
      </section>

      {/* Trusted brands: premium two-row logo marquee */}
      <section className="relative overflow-hidden bg-white pt-10 pb-10 md:pt-12 md:pb-12">
        <div className="max-w-7xl mx-auto px-6 md:px-12">
          <SectionHeader
            eyebrow="Our Clients"
            title="Trusted by growing brands"
            subtitle="From startups to established businesses, teams that trust Ascend with their digital presence."
            className="mb-7 md:mb-8"
          />
        </div>

        <div className="relative">
          <div className="absolute left-0 top-0 bottom-0 w-20 md:w-56 bg-gradient-to-r from-white via-white/80 to-transparent z-10 pointer-events-none" />
          <div className="absolute right-0 top-0 bottom-0 w-20 md:w-56 bg-gradient-to-l from-white via-white/80 to-transparent z-10 pointer-events-none" />

          {[brandRow].map((row, ri) => (
            <motion.div
              key={`${ri}-${isMobile ? 'm' : 'd'}`}
              className="flex gap-4 md:gap-5 w-max py-2"
              animate={reduceMotion ? undefined : { x: ['0%', '-50%'] }}
              transition={{ duration: isMobile ? 40 : 70, repeat: Infinity, ease: 'linear' }}
            >
              {[...row, ...row].map((brand, i) => (
                <div
                  key={`${brand.id || brand.name}-${i}`}
                  className="group shrink-0 w-[190px] h-[130px] md:w-[240px] md:h-[150px] rounded-2xl bg-white border border-ink/10 shadow-[0_14px_34px_-18px_rgba(26,26,26,0.3)] flex flex-col items-center justify-center gap-2.5 px-5 hover:border-maroon/40 hover:shadow-[0_24px_50px_-20px_rgba(180,95,82,0.55)] hover:-translate-y-1.5 transition-all duration-300"
                >
                  <div className="h-[56px] md:h-[76px] w-full flex items-center justify-center">
                    <img
                      src={brand.logo}
                      alt={`${brand.name} - Ascend Media Labs Web Development & Digital Marketing Client`}
                      className="max-h-full max-w-full object-contain transition-transform duration-300 group-hover:scale-105"
                      loading="lazy"
                    />
                  </div>
                  <p className="text-sm font-semibold text-ink/75 group-hover:text-maroon text-center w-full leading-tight line-clamp-1 transition-colors">{brand.name}</p>
                </div>
              ))}
            </motion.div>
          ))}
        </div>
      </section>

      {/* Service keywords: slim ticker (keeps the SEO phrases, without the chip clutter) */}
      <section className="relative overflow-hidden bg-[#161413] py-4" aria-label="Our services">
        <div className="absolute left-0 top-0 bottom-0 w-16 md:w-48 bg-gradient-to-r from-[#161413] to-transparent z-10 pointer-events-none" />
        <div className="absolute right-0 top-0 bottom-0 w-16 md:w-48 bg-gradient-to-l from-[#161413] to-transparent z-10 pointer-events-none" />
        <motion.div
          className="flex w-max items-center"
          animate={reduceMotion ? undefined : { x: ['0%', '-50%'] }}
          transition={{ duration: 80, repeat: Infinity, ease: 'linear' }}
        >
          {[0, 1].map((copy) => (
            <div key={copy} className="flex shrink-0 items-center" aria-hidden={copy === 1}>
              {[
                'High-speed website development',
                'Mobile-responsive web design',
                'UI/UX branding',
                'Targeted lead generation',
                'Maximize advertising ROI',
                'Drive organic traffic',
                'Increase Google rankings',
                'SEO Marketing',
                'Social Media Marketing',
                'Google Ads',
                'Meta Ads',
                'Image Editing',
                'Video Editing',
                'Content Marketing',
                'Linkedin Marketing',
                'Quick Commerce',
                'Android App Development',
                'iOS App Development',
                'Edutech Courses'
              ].map((keyword) => (
                <span key={keyword} className="flex items-center whitespace-nowrap text-[13px] font-medium uppercase tracking-[0.16em] text-white/75">
                  {keyword}
                  <span className="mx-7 text-maroon" aria-hidden="true">✦</span>
                </span>
              ))}
            </div>
          ))}
        </motion.div>
      </section>

      {/* Expertise Section: full-width white band */}
      <section className="bg-white">
       <div className="section-padding">
        <SectionHeader
          eyebrow="Our Expertise"
          title="Tailored digital solutions for modern brands"
          subtitle="Everything you need to launch, grow and scale your brand online."
          action={{ label: 'Explore all services', to: '/services' }}
        />

        <Suspense fallback={<div className="min-h-[40vh]" />}><ServiceStack /></Suspense>
       </div>
      </section>

      {/* Google Reviews */}
      <Suspense fallback={<div className="min-h-[40vh]" />}>
        <GoogleReviews />
        <TeamSection />
        <FAQ />
      </Suspense>

    </div>
  );
};

export default Home;
