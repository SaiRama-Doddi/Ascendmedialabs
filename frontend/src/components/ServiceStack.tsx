import React, { useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion, useScroll, useTransform, useReducedMotion, useMotionValue, useSpring, MotionValue } from 'motion/react';
import { ArrowRight, ArrowUpRight, CheckCircle2, Zap, Target, Palette, Smartphone, GraduationCap } from 'lucide-react';
import { WEB_IMAGE, SEO_IMAGE, BRANDING_IMAGE } from '../constants';

/* ---------- small motion helpers ---------- */

// Gentle looping float
const Float = ({ children, className = '', amp = 8, duration = 4.5, delay = 0 }: { children: React.ReactNode; className?: string; amp?: number; duration?: number; delay?: number }) => {
  const reduce = useReducedMotion();
  return (
    <motion.div
      className={className}
      animate={reduce ? undefined : { y: [0, -amp, 0] }}
      transition={{ duration, repeat: Infinity, ease: 'easeInOut', delay }}
    >
      {children}
    </motion.div>
  );
};

// Floating label bubble
const Chip = ({ children, className = '', delay = 0, tone = 'maroon' }: { children: React.ReactNode; className?: string; delay?: number; tone?: 'maroon' | 'green' | 'amber' }) => {
  const dot = tone === 'green' ? 'bg-emerald-500' : tone === 'amber' ? 'bg-amber-400' : 'bg-maroon';
  return (
    <Float className={`absolute z-10 ${className}`} delay={delay} amp={6} duration={4 + delay}>
      <motion.div
        initial={{ opacity: 0, scale: 0.8 }}
        whileInView={{ opacity: 1, scale: 1 }}
        viewport={{ once: true }}
        transition={{ delay: 0.3 + delay * 0.15, type: 'spring', stiffness: 200, damping: 16 }}
        className="flex items-center gap-2 rounded-full bg-white px-3.5 py-2 text-xs font-semibold text-ink shadow-[0_14px_30px_-12px_rgba(26,26,26,0.35)] ring-1 ring-ink/5"
      >
        <span className={`h-2 w-2 rounded-full ${dot}`} />
        {children}
      </motion.div>
    </Float>
  );
};

const stage = 'relative h-full min-h-[300px] w-full overflow-hidden bg-gradient-to-br from-[#FDEEDF] via-[#FBE3CC] to-[#F6D2B3]';
const Dots = () => (
  <div aria-hidden className="pointer-events-none absolute inset-0 opacity-70" style={{ backgroundImage: 'radial-gradient(rgba(143,71,60,0.22) 1px, transparent 1px)', backgroundSize: '22px 22px', maskImage: 'radial-gradient(ellipse at center, black 30%, transparent 85%)', WebkitMaskImage: 'radial-gradient(ellipse at center, black 30%, transparent 85%)' }} />
);
const Glow = () => (
  <>
    <Dots />
    <div className="absolute -top-16 -right-16 h-64 w-64 rounded-full bg-maroon/15 blur-3xl" />
    <div className="absolute -bottom-20 -left-10 h-56 w-56 rounded-full bg-amber-300/30 blur-3xl" />
  </>
);

/* ---------- per-service motion graphics ---------- */

const ImageStage = ({ src, alt, url, children }: { src: string; alt: string; url: string; children?: React.ReactNode }) => {
  const reduce = useReducedMotion();
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const rx = useSpring(useTransform(my, [-0.5, 0.5], [6, -6]), { stiffness: 120, damping: 18 });
  const ry = useSpring(useTransform(mx, [-0.5, 0.5], [-8, 8]), { stiffness: 120, damping: 18 });

  const onMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (reduce) return;
    const r = e.currentTarget.getBoundingClientRect();
    mx.set((e.clientX - r.left) / r.width - 0.5);
    my.set((e.clientY - r.top) / r.height - 0.5);
  };
  const onLeave = () => { mx.set(0); my.set(0); };

  return (
    <div className={stage} onMouseMove={onMove} onMouseLeave={onLeave} style={{ perspective: 1200 }}>
      <Glow />
      <div className="absolute inset-0 flex items-center justify-center p-8 lg:p-12">
        <motion.div
          initial={{ opacity: 0, scale: 0.92, y: 24 }}
          whileInView={{ opacity: 1, scale: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, ease: 'easeOut' }}
          style={{ rotateX: rx, rotateY: ry, transformStyle: 'preserve-3d' }}
          className="flex max-h-full max-w-full flex-col overflow-hidden rounded-2xl bg-white shadow-[0_40px_80px_-30px_rgba(143,71,60,0.65)] ring-1 ring-black/5"
        >
          <div className="flex shrink-0 items-center gap-3 border-b border-ink/5 bg-white px-3.5 py-2">
            <span className="flex gap-1.5"><i className="h-2.5 w-2.5 rounded-full bg-[#FF6058]" /><i className="h-2.5 w-2.5 rounded-full bg-[#FFBD2E]" /><i className="h-2.5 w-2.5 rounded-full bg-[#27C93F]" /></span>
            <span className="flex-1 truncate rounded-md bg-ink/[0.04] px-3 py-0.5 text-center text-[10px] font-medium text-ink/45">{url}</span>
          </div>
          <img src={src} alt={alt} className="min-h-0 max-h-full w-full object-contain" referrerPolicy="no-referrer" />
        </motion.div>
      </div>
      {children}
    </div>
  );
};

const WebVisual = () => (
  <ImageStage url="yourbrand.com" src={WEB_IMAGE} alt="Ascend Media Labs - Web Development Agency High-Speed Website Development">
    <Chip className="left-5 top-8" tone="green">High-speed</Chip>
    <Chip className="right-6 top-[38%]" delay={0.6}>Mobile-responsive</Chip>
    <Chip className="bottom-8 left-[12%]" delay={1.1} tone="amber">Secure & scalable</Chip>
  </ImageStage>
);

const SeoVisual = () => (
  <ImageStage url="google.com/search" src={SEO_IMAGE} alt="Ascend Media Labs - Digital Marketing Services, SEO Marketing and Google Ads">
    <Chip className="left-5 top-10" tone="green">Google rankings</Chip>
    <Chip className="right-6 top-[30%]" delay={0.7}>Organic traffic</Chip>
    {/* drawing trend line */}
    <Float className="absolute bottom-7 right-6 z-10" delay={0.4} amp={5}>
      <div className="rounded-2xl bg-white px-4 py-3 shadow-[0_14px_30px_-12px_rgba(26,26,26,0.35)] ring-1 ring-ink/5">
        <p className="mb-1 text-[10px] font-bold uppercase tracking-[0.18em] text-ink/45">Growth</p>
        <svg width="120" height="40" viewBox="0 0 120 40" fill="none">
          <motion.path
            d="M2 34 C 20 30, 28 22, 44 24 S 72 10, 90 12 S 110 4, 118 3"
            stroke="#B45F52" strokeWidth="3" strokeLinecap="round"
            initial={{ pathLength: 0 }} whileInView={{ pathLength: 1 }} viewport={{ once: true }}
            transition={{ duration: 1.6, delay: 0.5, ease: 'easeOut' }}
          />
          <motion.circle cx="118" cy="3" r="3.5" fill="#B45F52" initial={{ scale: 0 }} whileInView={{ scale: 1 }} viewport={{ once: true }} transition={{ delay: 2 }} />
        </svg>
      </div>
    </Float>
  </ImageStage>
);

const BrandVisual = () => (
  <ImageStage url="brand-identity.fig" src={BRANDING_IMAGE} alt="Ascend Media Labs - UI/UX Branding, Image Editing and Video Editing">
    <Chip className="left-5 top-8" tone="amber">Logo & identity</Chip>
    <Chip className="right-6 bottom-24" delay={0.8}>UI/UX design</Chip>
    <div className="absolute bottom-7 left-6 z-10 flex gap-2">
      {['#B45F52', '#F2B66D', '#1A1A1A', '#F5E6D3'].map((c, i) => (
        <motion.span
          key={c}
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.5 + i * 0.12 }}
          className="h-8 w-8 rounded-full ring-2 ring-white shadow-md"
          style={{ background: c }}
        />
      ))}
    </div>
  </ImageStage>
);

const Phone = ({ tone, className = '', delay = 0 }: { tone: string; className?: string; delay?: number }) => (
  <Float className={className} delay={delay} amp={10} duration={5}>
    <div className="h-[230px] w-[118px] rounded-[1.9rem] bg-ink p-[6px] shadow-[0_34px_50px_-20px_rgba(26,26,26,0.6)] lg:h-[270px] lg:w-[138px]">
      <div className={`flex h-full w-full flex-col gap-2.5 rounded-[1.5rem] bg-gradient-to-b ${tone} p-3`}>
        <span className="mx-auto h-1 w-9 rounded-full bg-white/40" />
        <motion.span className="h-11 origin-left rounded-xl bg-white/25" initial={{ scaleX: 0.4 }} animate={{ scaleX: [0.4, 1, 0.4] }} transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut', delay }} />
        <span className="h-2.5 w-3/4 rounded-full bg-white/30" />
        <span className="h-2.5 w-1/2 rounded-full bg-white/20" />
        <div className="grid grid-cols-2 gap-2">
          <span className="h-12 rounded-lg bg-white/20" />
          <span className="h-12 rounded-lg bg-white/20" />
        </div>
        <span className="mt-auto h-7 rounded-lg bg-white/90" />
      </div>
    </div>
  </Float>
);

const AppVisual = () => (
  <div className={stage}>
    <Glow />
    <div className="absolute inset-0 flex items-center justify-center gap-5 lg:gap-8">
      <Phone tone="from-[#C9695A] to-[#8F473C]" className="-rotate-6" />
      <Phone tone="from-[#3B3A39] to-[#161413]" className="mt-10 rotate-6" delay={0.8} />
    </div>
    <Chip className="left-6 top-9" tone="green">Android</Chip>
    <Chip className="right-7 top-14" delay={0.5}>iOS</Chip>
    <Chip className="bottom-9 left-[18%]" delay={1} tone="amber">Cross-platform</Chip>
    {/* notification toast */}
    <motion.div
      className="absolute right-6 bottom-12 z-10 flex items-center gap-2.5 rounded-2xl bg-white px-3.5 py-2.5 shadow-[0_14px_30px_-12px_rgba(26,26,26,0.4)]"
      animate={{ opacity: [0, 1, 1, 0], y: [14, 0, 0, -8] }}
      transition={{ duration: 4.5, repeat: Infinity, times: [0, 0.15, 0.8, 1] }}
    >
      <span className="flex h-8 w-8 items-center justify-center rounded-full bg-maroon text-white"><Smartphone size={15} /></span>
      <span className="text-xs font-semibold text-ink">New app update live</span>
    </motion.div>
  </div>
);

const EduVisual = () => {
  const reduce = useReducedMotion();
  return (
    <div className={stage}>
      <Glow />
      <div className="absolute inset-0 flex items-center justify-center">
        {/* orbit rings */}
        <motion.div
          className="absolute h-[300px] w-[300px] rounded-full border border-dashed border-maroon/30 lg:h-[360px] lg:w-[360px]"
          animate={reduce ? undefined : { rotate: 360 }}
          transition={{ duration: 40, repeat: Infinity, ease: 'linear' }}
        />
        <div className="absolute h-[200px] w-[200px] rounded-full border border-maroon/15 lg:h-[240px] lg:w-[240px]" />
        {/* progress ring + cap */}
        <Float amp={6} duration={5}>
          <div className="relative flex h-32 w-32 items-center justify-center rounded-full bg-white shadow-[0_26px_50px_-18px_rgba(143,71,60,0.65)] lg:h-36 lg:w-36">
            <svg className="absolute inset-0 -rotate-90" viewBox="0 0 100 100" fill="none">
              <circle cx="50" cy="50" r="46" stroke="#F3E0D2" strokeWidth="5" />
              <motion.circle
                cx="50" cy="50" r="46" stroke="#B45F52" strokeWidth="5" strokeLinecap="round"
                initial={{ pathLength: 0 }} whileInView={{ pathLength: 0.78 }} viewport={{ once: true }}
                transition={{ duration: 1.8, delay: 0.4, ease: 'easeOut' }}
              />
            </svg>
            <GraduationCap size={52} strokeWidth={1.6} className="text-maroon" />
          </div>
        </Float>
      </div>
      <Chip className="left-7 top-10" tone="green">Courses</Chip>
      <Chip className="right-8 top-[26%]" delay={0.6}>Internships</Chip>
      <Chip className="bottom-12 left-[10%]" delay={1.1} tone="amber">Career guidance</Chip>
      <Chip className="bottom-9 right-9" delay={0.3}>Training programs</Chip>
    </div>
  );
};

/* ---------- content ---------- */

type Item = {
  title: string;
  desc: string;
  icon: React.ReactNode;
  features: string[];
  visual: React.ReactNode;
  bg: string;
  cta?: { label: string; to: string };
  slug: string;
};

const items: Item[] = [
  {
    title: 'Web Development Agency',
    desc: 'High-speed website development and mobile-responsive web design that prioritize speed, security and scalability for your brand.',
    icon: <Zap size={20} />,
    features: ['High-speed websites', 'Mobile-responsive design', 'React & Next.js', 'E-commerce & quick commerce'],
    visual: <WebVisual />,
    slug: 'web-development',
    bg: 'bg-[#FFF8F1]'
  },
  {
    title: 'Digital Marketing & SEO',
    desc: 'Drive organic traffic, increase Google rankings and maximize advertising ROI through targeted lead generation, Meta Ads and Google Ads.',
    icon: <Target size={20} />,
    features: ['Increase Google rankings', 'Drive organic traffic', 'Meta & Google Ads', 'Targeted lead generation'],
    visual: <SeoVisual />,
    slug: 'digital-marketing',
    bg: 'bg-[#FFF8F1]'
  },
  {
    title: 'UI/UX Branding & Media',
    desc: 'Crafting iconic logos, premium UI/UX branding and creative media, including professional image editing and video editing.',
    icon: <Palette size={20} />,
    features: ['Logo & visual identity', 'UI/UX interface design', 'Image editing', 'Video editing'],
    visual: <BrandVisual />,
    slug: 'ui-ux-branding',
    bg: 'bg-[#FDF3EC]'
  },
  {
    title: 'Android & iOS Applications',
    desc: 'Fast, polished mobile apps for Android and iOS, from idea and UI design to launch, built to keep your customers engaged.',
    icon: <Smartphone size={20} />,
    features: ['Android app development', 'iOS app development', 'Cross-platform apps', 'App UI/UX design'],
    visual: <AppVisual />,
    slug: 'mobile-apps',
    bg: 'bg-[#FBEEE5]'
  },
  {
    title: 'Edutech & Next-Gen Education',
    desc: 'Industry-ready courses, internships and career guidance that prepare students and professionals for the jobs of tomorrow.',
    icon: <GraduationCap size={20} />,
    features: ['Career & learning programs', 'Internship programs', 'Career guidance workshops', 'Training programs'],
    visual: <EduVisual />,
    slug: 'education-career',
    bg: 'bg-[#F9E8DD]',
    cta: { label: 'Explore courses', to: '/edutech' }
  }
];

/* ---------- stacked, scroll-driven cards ---------- */

const StackCard = ({ item, index, total, progress }: { item: Item; index: number; total: number; progress: MotionValue<number> }) => {
  // as later cards slide over, earlier ones recede slightly
  const scale = useTransform(progress, [index / total, 1], [1, 1 - (total - index) * 0.03]);
  const isLast = index === total - 1;
  const number = String(index + 1).padStart(2, '0');

  return (
    <div
      className="mb-6 lg:mb-10 last:mb-0 lg:sticky"
      style={{ top: `calc(6.5rem + ${index * 0.7}rem)` }}
    >
      <motion.article
        style={isLast ? undefined : { scale, transformOrigin: 'top center' }}
        className={`${item.bg} relative grid grid-cols-1 overflow-hidden rounded-[1.75rem] border border-white/80 shadow-[0_40px_90px_-40px_rgba(143,71,60,0.55),inset_0_1px_0_rgba(255,255,255,0.9)] lg:grid-cols-12 lg:rounded-[2.25rem] lg:h-[min(540px,calc(100svh-10.5rem))]`}
      >
        {/* text */}
        <div className="relative flex flex-col justify-center p-7 sm:p-9 lg:col-span-5 lg:p-12">
          <span className="pointer-events-none absolute right-5 top-0 select-none bg-gradient-to-b from-maroon/25 to-transparent bg-clip-text text-[7rem] font-bold leading-none tracking-tighter text-transparent lg:text-[9rem]">{number}</span>

          <div className="relative mb-5 flex items-center gap-3">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-[#C9695A] to-[#8F473C] text-white shadow-[0_14px_28px_-10px_rgba(143,71,60,0.9)]">{item.icon}</span>
            <span className="text-xs font-bold tracking-[0.22em] text-maroon">{number} <span className="text-ink/30">/ {String(total).padStart(2, '0')}</span></span>
          </div>

          <h3 className="relative text-3xl font-semibold leading-[1.1] tracking-tight text-ink lg:text-[2.35rem]">{item.title}</h3>
          <p className="relative mt-4 max-w-md text-[15px] leading-relaxed text-ink/65">{item.desc}</p>

          <ul className="relative mt-6 grid grid-cols-1 gap-x-4 gap-y-2.5 sm:grid-cols-2">
            {item.features.map((f, i) => (
              <motion.li
                key={f}
                initial={{ opacity: 0, x: -12 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.15 + i * 0.08 }}
                className="flex items-center gap-2 text-sm font-medium text-ink/80"
              >
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-maroon/10 text-maroon"><CheckCircle2 size={13} /></span>
                {f}
              </motion.li>
            ))}
          </ul>

          <div className="relative mt-7 flex flex-wrap items-center gap-3">
            <Link
              to={item.cta?.to ?? '/contact'}
              className="group inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#C9695A] to-[#8F473C] px-6 py-3 text-sm font-semibold text-white shadow-[0_14px_30px_-12px_rgba(143,71,60,0.85)] transition-transform duration-300 hover:-translate-y-0.5"
            >
              {item.cta?.label ?? 'Discuss this service'}
              <ArrowRight size={15} className="transition-transform group-hover:translate-x-1" />
            </Link>
            <Link
              to={`/services/${item.slug}`}
              className="group inline-flex items-center gap-1.5 rounded-full border border-ink/10 bg-white/70 px-5 py-3 text-sm font-semibold text-ink transition-colors hover:border-maroon hover:text-maroon"
            >
              Learn more
              <ArrowUpRight size={15} className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </Link>
          </div>
        </div>

        {/* visual */}
        <div className="relative lg:col-span-7">{item.visual}</div>
      </motion.article>
    </div>
  );
};

const ServiceStack = () => {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] });

  return (
    <div ref={ref} className="relative">
      {items.map((item, i) => (
        <StackCard key={item.title} item={item} index={i} total={items.length} progress={scrollYProgress} />
      ))}
    </div>
  );
};

export default ServiceStack;
