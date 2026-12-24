import React from 'react';
import { motion } from 'motion/react';
import { Play, Heart, Megaphone, Award, GraduationCap, Check, Star, Search, Bell, Zap, MousePointer2, Sparkles } from 'lucide-react';

import desiImg from '../assets/desi.webp';
import khushiImg from '../assets/khushi.webp';
import inizioImg from '../assets/inizio.webp';
import brandKitImg from '../assets/images/branding.webp';
import littleLogo from '../assets/brands/little.webp';
import scynexLogo from '../assets/brands/scynex_.webp';
import { LOGO } from '../constants';

const G = 'bg-gradient-to-br from-[#C9695A] to-[#8F473C]';

// Real project screenshots, cropped to the photo regions
const IMG = {
  desi: { src: desiImg, w: 1895, h: 866 },
  khushi: { src: khushiImg, w: 1896, h: 868 },
  inizio: { src: inizioImg, w: 1888, h: 871 },
  brandkit: { src: brandKitImg, w: 1536, h: 1024 },
};
type ImgKey = keyof typeof IMG;
const crop = (k: ImgKey, x0: number, y0: number, w: number, aspect: number): React.CSSProperties => {
  const { src, w: iw, h: ih } = IMG[k];
  const hf = Math.min(0.999, (1 / aspect) * w * (iw / ih));
  return {
    backgroundImage: `url(${src})`,
    backgroundSize: `${100 / w}% auto`,
    backgroundPosition: `${(x0 / (1 - w)) * 100}% ${(y0 / (1 - hf)) * 100}%`,
    backgroundRepeat: 'no-repeat',
  };
};
const PHOTOS = {
  eggs: (a: number) => crop('desi', 0.141, 0.404, 0.21, a),
  hens: (a: number) => crop('desi', 0.396, 0.404, 0.21, a),
  mutton: (a: number) => crop('desi', 0.652, 0.404, 0.21, a),
  gifts: (a: number) => crop('khushi', 0.5, 0.22, 0.5, a),
  kitchen: (a: number) => crop('inizio', 0.08, 0.537, 0.268, a),
  bedroom: (a: number) => crop('inizio', 0.369, 0.537, 0.269, a),
  wardrobe: (a: number) => crop('inizio', 0.659, 0.537, 0.268, a),
  brandkit: (a: number) => crop('brandkit', 0.2, 0.34, 0.6, a),
};
const Shot = ({ k, reduce, className = '' }: { k: ImgKey; reduce: boolean; className?: string }) => (
  <motion.div
    className={`h-full w-full ${className}`}
    style={{ backgroundImage: `url(${IMG[k].src})`, backgroundSize: '100% auto', backgroundRepeat: 'no-repeat', backgroundPosition: 'top' }}
    animate={reduce ? undefined : { backgroundPositionY: ['0%', '12%', '0%'] }}
    transition={{ duration: 9, repeat: Infinity, ease: 'easeInOut' }}
  />
);

// Floating card shell (absolute, enters with a pop then bobs)
const Card = ({ cls, i = 0, dark = false, reduce, children }: { cls: string; i?: number; dark?: boolean; reduce: boolean; children: React.ReactNode }) => (
  <motion.div
    initial={{ opacity: 0, y: 30, scale: 0.92 }}
    animate={{ opacity: 1, y: 0, scale: 1 }}
    transition={{ duration: 0.7, delay: 0.2 + i * 0.12, ease: [0.22, 1, 0.36, 1] }}
    className={`absolute ${cls}`}
  >
    <motion.div
      className={`h-full w-full overflow-hidden rounded-[1.25rem] border shadow-[0_24px_50px_-20px_rgba(26,26,26,0.4)] ${dark ? 'border-white/10 bg-[#131110] text-white' : 'border-ink/5 bg-white'}`}
      animate={reduce ? undefined : { y: [0, -9, 0] }}
      transition={{ duration: 5 + i * 0.7, repeat: Infinity, ease: 'easeInOut', delay: i * 0.4 }}
    >
      {children}
    </motion.div>
  </motion.div>
);

const Dots = () => (
  <div className="flex items-center gap-1.5">
    <span className="h-2 w-2 rounded-full bg-[#FF6B6B]" /><span className="h-2 w-2 rounded-full bg-[#FFC857]" /><span className="h-2 w-2 rounded-full bg-[#4CD964]" />
  </div>
);

const Pill = ({ cls, i = 0, reduce, children }: { cls: string; i?: number; reduce: boolean; children: React.ReactNode }) => (
  <motion.span
    className={`absolute z-30 inline-flex items-center gap-1.5 rounded-full bg-white px-3.5 py-2 text-xs font-semibold text-ink shadow-[0_12px_30px_-10px_rgba(26,26,26,0.4)] border border-ink/5 ${cls}`}
    initial={{ opacity: 0, scale: 0.8 }}
    animate={reduce ? { opacity: 1, scale: 1 } : { opacity: 1, scale: 1, y: [0, -7, 0] }}
    transition={{ duration: 4 + i, repeat: Infinity, ease: 'easeInOut', delay: i * 0.4 }}
  >
    {children}
  </motion.span>
);

const line = (w: string, c = 'bg-ink/10') => <div className={`h-1.5 rounded-full ${c}`} style={{ width: w }} />;

/* ───────── Web Development ───────── */
const WebVisual = ({ reduce }: { reduce: boolean }) => (
  <>
    <Card cls="left-0 top-4 h-[192px] w-[320px] z-10" i={0} reduce={reduce}>
      <div className="flex items-center gap-3 px-3 py-2"><Dots /><span className="flex-1 rounded-full bg-ink/5 px-3 py-0.5 text-[10px] text-ink/45">iniziointeriors.com</span></div>
      <div className="h-[150px] overflow-hidden"><Shot k="inizio" reduce={reduce} /></div>
    </Card>
    <Card cls="left-[84px] top-[205px] h-[178px] w-[280px] z-20" i={1} reduce={reduce}>
      <div className="flex items-center gap-3 px-3 py-2"><Dots /><span className="flex-1 rounded-full bg-ink/5 px-3 py-0.5 text-[10px] text-ink/45">khushibox.com</span></div>
      <div className="h-[136px] overflow-hidden"><Shot k="khushi" reduce={reduce} /></div>
    </Card>
    <Card cls="right-0 top-0 h-[118px] w-[190px] z-30" i={2} dark reduce={reduce}>
      <div className="p-3.5 font-mono text-[11px] leading-relaxed">
        <p><span className="text-[#E49A8B]">&lt;Hero</span> title=<span className="text-[#9BE0A8]">"Fast"</span></p>
        <p className="pl-3 text-white/70">responsive seo</p>
        <p><span className="text-[#E49A8B]">/&gt;</span><motion.span className="ml-1 inline-block h-3 w-1.5 bg-white align-middle" animate={{ opacity: [1, 0, 1] }} transition={{ duration: 1, repeat: Infinity }} /></p>
        <p className="mt-1 text-[#9BE0A8]">✓ build passed</p>
      </div>
    </Card>
    <Card cls="right-0 top-[150px] h-[205px] w-[104px] z-30" i={3} reduce={reduce}>
      <div className="mx-auto mt-1.5 h-1 w-8 rounded-full bg-ink/15" />
      <div className="mx-1.5 mt-1.5 h-[78px] rounded-lg" style={PHOTOS.eggs(1.2)} />
      <div className="px-2 pt-1.5"><p className="text-[9px] font-semibold text-ink">Brown Eggs · 12</p><p className="text-[8px] text-ink/45">Free-range</p></div>
      <div className="flex items-center justify-between px-2 pt-1.5"><span className="text-[10px] font-bold text-maroon">₹199</span><span className={`rounded-full ${G} px-2 py-0.5 text-[8px] font-semibold text-white`}>Add</span></div>
    </Card>
    <Pill cls="left-0 bottom-4" i={1} reduce={reduce}><Zap size={12} className="text-[#C9695A]" />98 Performance</Pill>
  </>
);

/* ───────── Digital Marketing ───────── */
const MarketingVisual = ({ reduce }: { reduce: boolean }) => (
  <>
    <Card cls="left-0 top-6 h-[225px] w-[290px] z-10" i={0} reduce={reduce}>
      <div className="flex items-center justify-between px-4 pt-3.5">
        <span className="text-[11px] font-semibold text-ink/50">Campaign performance</span>
        <span className="flex items-center gap-1 rounded-full bg-[#E7F7EC] px-2 py-0.5 text-[10px] font-bold text-[#1E9E52]"><span className="h-1.5 w-1.5 rounded-full bg-[#1E9E52]" />Live</span>
      </div>
      <p className="px-4 pt-1 text-3xl font-bold text-maroon">+248%</p>
      <p className="px-4 text-[11px] text-ink/50">more leads this month</p>
      <div className="mt-3 flex h-[84px] items-end gap-2.5 px-4">
        {[35, 50, 42, 66, 58, 82, 100].map((h, n) => (
          <motion.span key={n} className="flex-1 rounded-t-md bg-gradient-to-t from-[#8F473C] to-[#E49A8B]" initial={{ height: 0 }} animate={{ height: `${h}%` }} transition={{ duration: 1, delay: n * 0.1, repeat: Infinity, repeatDelay: 2.5, repeatType: 'reverse' }} />
        ))}
      </div>
    </Card>
    <Card cls="right-0 top-0 h-[255px] w-[185px] z-20" i={1} reduce={reduce}>
      <div className="flex items-center gap-2 px-3 pt-3">
        <span className={`h-6 w-6 rounded-full ${G}`} /><div><div className="h-1.5 w-14 rounded-full bg-ink/70" /><p className="mt-1 text-[9px] text-ink/40">Sponsored</p></div>
      </div>
      <div className="relative mx-3 mt-2.5 h-[100px] overflow-hidden rounded-xl" style={PHOTOS.hens(1.5)}><span className="absolute left-1.5 top-1.5 flex items-center gap-1 rounded-full bg-white/90 px-2 py-0.5 text-[9px] font-bold text-maroon"><Megaphone size={9} />20% OFF</span></div>
      <div className="mx-3 mt-2.5 space-y-1.5">{line('85%', 'bg-ink/15')}{line('55%', 'bg-ink/10')}</div>
      <div className="mx-3 mt-3 flex items-center justify-between">
        <span className={`rounded-full ${G} px-3.5 py-1.5 text-[10px] font-semibold text-white`}>Shop now</span>
        <motion.span animate={reduce ? undefined : { scale: [1, 1.25, 1] }} transition={{ duration: 1.4, repeat: Infinity }}><Heart size={16} className="fill-[#E4572E] text-[#E4572E]" /></motion.span>
      </div>
    </Card>
    <Card cls="left-8 bottom-0 h-[118px] w-[250px] z-20" i={2} reduce={reduce}>
      <div className="grid h-full grid-cols-3 divide-x divide-ink/5 text-center">
        {[['Reach', '120K'], ['Clicks', '8.4K'], ['Leads', '640']].map(([k, v]) => (
          <div key={k} className="flex flex-col items-center justify-center"><p className="text-lg font-bold text-ink">{v}</p><p className="text-[10px] font-medium text-ink/50">{k}</p></div>
        ))}
      </div>
    </Card>
    <Pill cls="right-4 bottom-10" i={2} reduce={reduce}><Sparkles size={12} className="text-[#C9695A]" />ROAS 4.2x</Pill>
  </>
);

/* ───────── SEO ───────── */
const SeoVisual = ({ reduce }: { reduce: boolean }) => (
  <>
    <Card cls="left-0 top-6 h-[290px] w-[320px] z-10" i={0} reduce={reduce}>
      <div className="mx-3.5 mt-3.5 flex items-center gap-2 rounded-full border border-ink/10 px-3 py-2">
        <Search size={14} className="text-ink/40" />
        <motion.span className="overflow-hidden whitespace-nowrap text-xs font-medium text-ink/70" initial={{ width: 0 }} animate={{ width: '9.5rem' }} transition={{ duration: 2, repeat: Infinity, repeatDelay: 3, ease: 'linear' }}>best web agency near me</motion.span>
      </div>
      <div className="mx-3.5 mt-3 rounded-xl border border-maroon/25 bg-[#FFF8F1] p-3">
        <div className="flex items-center justify-between"><span className="text-[10px] text-ink/45">www.yourbrand.com</span><span className="rounded-full bg-[#E7F7EC] px-2 py-0.5 text-[10px] font-bold text-[#1E9E52]">#1</span></div>
        <div className="mt-1 flex gap-2.5">
          <div className="min-w-0 flex-1">
            <p className="text-[13px] font-semibold text-[#1A4FBF]">Best Web Agency | Your Brand</p>
            <div className="mt-1 flex gap-0.5">{[0, 1, 2, 3, 4].map((n) => <Star key={n} size={11} className="fill-[#F5B301] text-[#F5B301]" />)}</div>
            <div className="mt-2 space-y-1.5">{line('90%')}{line('65%')}</div>
          </div>
          <div className="h-14 w-16 shrink-0 rounded-lg" style={PHOTOS.bedroom(1.15)} />
        </div>
      </div>
      {[0, 1].map((n) => (
        <div key={n} className="mx-3.5 mt-2.5 space-y-1.5 px-3">{line('45%', 'bg-ink/15')}{line('80%')}</div>
      ))}
    </Card>
    <Card cls="right-0 top-0 h-[150px] w-[180px] z-20" i={1} reduce={reduce}>
      <div className="px-3.5 pt-3"><p className="text-[10px] font-semibold text-ink/50">Keyword ranking</p>
        <svg viewBox="0 0 150 60" className="mt-2 w-full">
          <motion.path d="M4 54 C28 52 38 40 60 36 S98 22 116 14 S140 6 148 4" fill="none" stroke="#B45F52" strokeWidth="3" strokeLinecap="round" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 2.2, repeat: Infinity, repeatDelay: 1.5 }} />
          <circle cx="148" cy="4" r="4" fill="#B45F52" />
        </svg>
      </div>
    </Card>
    <Card cls="right-2 bottom-0 h-[112px] w-[195px] z-20" i={2} reduce={reduce}>
      <div className="px-4 pt-3"><p className="text-[10px] font-semibold text-ink/50">Organic traffic</p><p className="text-2xl font-bold text-[#1E9E52]">+186%</p><div className="mt-2 h-1.5 overflow-hidden rounded-full bg-ink/5"><motion.div className="h-full rounded-full bg-[#1E9E52]" initial={{ width: 0 }} animate={{ width: '85%' }} transition={{ duration: 1.5, repeat: Infinity, repeatDelay: 2 }} /></div></div>
    </Card>
    <Pill cls="left-4 bottom-8" i={1} reduce={reduce}><span className="text-[#1E9E52]">▲ 12</span>web development</Pill>
    <Pill cls="right-[110px] top-[168px]" i={2} reduce={reduce}><span className="text-[#1E9E52]">▲ 8</span>seo agency</Pill>
  </>
);

/* ───────── UI/UX Branding ───────── */
const BrandingVisual = ({ reduce }: { reduce: boolean }) => (
  <>
    <Card cls="left-0 top-4 h-[200px] w-[230px] z-10" i={0} reduce={reduce}>
      <div className="flex h-full flex-col items-center justify-center gap-2 px-4">
        <motion.img src={LOGO} alt="Ascend Media Labs logo" className="h-24 w-24 object-contain" animate={reduce ? undefined : { rotate: [0, 4, -4, 0] }} transition={{ duration: 7, repeat: Infinity }} />
        <p className="text-[17px] font-semibold tracking-tight text-ink">Ascend <span className="italic text-maroon">Media Labs</span></p>
        <p className="text-[10px] uppercase tracking-[0.2em] text-ink/45">Logo · Identity</p>
      </div>
    </Card>
    <Card cls="right-0 top-0 h-[125px] w-[200px] z-20" i={1} reduce={reduce}>
      <p className="px-3.5 pt-3 text-[10px] font-semibold text-ink/50">Brand palette</p>
      <div className="mt-2 flex gap-2 px-3.5">
        {[['#B45F52', 'B45F52'], ['#E49A8B', 'E49A8B'], ['#F5F2ED', 'F5F2ED'], ['#1A1A1A', '1A1A1A']].map(([c, h], n) => (
          <div key={c} className="text-center"><motion.span className="block h-11 w-9 rounded-lg border border-ink/10" style={{ background: c }} animate={reduce ? undefined : { y: [0, -5, 0] }} transition={{ duration: 2.2, repeat: Infinity, delay: n * 0.25 }} /><p className="mt-1 text-[7px] text-ink/40">{h}</p></div>
        ))}
      </div>
    </Card>
    <Card cls="right-5 top-[138px] h-[125px] w-[195px] z-20" i={2} reduce={reduce}>
      <div className="relative h-full" style={PHOTOS.gifts(1.56)}><span className="absolute bottom-2 left-2 rounded-full bg-white/95 px-2.5 py-1 text-[10px] font-semibold text-ink">Packaging design</span></div>
    </Card>
    <Card cls="right-0 bottom-0 h-[125px] w-[195px] z-20" i={3} reduce={reduce}>
      <div className="relative h-full" style={PHOTOS.brandkit(1.56)}><span className="absolute bottom-2 left-2 rounded-full bg-white/95 px-2.5 py-1 text-[10px] font-semibold text-ink">Brand kit</span></div>
    </Card>
    <motion.div
      initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0, rotate: -6 }} transition={{ duration: 0.8, delay: 0.6 }}
      className={`absolute bottom-3 left-8 z-20 h-[128px] w-[225px] rounded-2xl ${G} p-4 text-white shadow-[0_24px_50px_-18px_rgba(143,71,60,0.8)]`}
    >
      <div className="flex items-center gap-2"><span className="flex h-9 w-9 items-center justify-center rounded-full bg-white"><img src={LOGO} alt="" className="h-7 w-7 object-contain" /></span><span className="text-[13px] font-semibold">Ascend Media Labs</span></div>
      <p className="mt-5 text-[10px] text-white/80">reachus@ascendmedialabs.com</p>
      <p className="text-[10px] text-white/80">www.ascendmedialabs.com</p>
    </motion.div>
    <Pill cls="left-[120px] top-[208px]" i={1} reduce={reduce}><MousePointer2 size={12} className="text-[#C9695A]" />Designer</Pill>
  </>
);

/* ───────── Mobile Apps ───────── */
const Phone = ({ cls, i, reduce, rot = 0, children }: { cls: string; i: number; reduce: boolean; rot?: number; children: React.ReactNode }) => (
  <motion.div className={`absolute ${cls}`} initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.2 + i * 0.2 }} style={{ rotate: rot }}>
    <motion.div className="relative h-full w-full overflow-hidden rounded-[2rem] border-[5px] border-[#1A1A1A] bg-white shadow-[0_30px_60px_-20px_rgba(26,26,26,0.5)]" animate={reduce ? undefined : { y: [0, -10, 0] }} transition={{ duration: 5 + i, repeat: Infinity, ease: 'easeInOut' }}>
      {children}
    </motion.div>
  </motion.div>
);
const AppVisual = ({ reduce }: { reduce: boolean }) => (
  <>
    <Phone cls="left-14 top-0 h-[345px] w-[180px] z-10" i={0} reduce={reduce}>
      <div className="mx-auto mt-2 h-4 w-16 rounded-full bg-[#1A1A1A]" />
      <div className="flex items-center justify-between px-3 pt-2"><span className="text-[11px] font-bold text-maroon">Desi Originals</span><span className="h-5 w-5 rounded-full bg-maroon/10" /></div>
      <div className="relative mx-3 mt-2 h-[120px] overflow-hidden rounded-xl" style={PHOTOS.mutton(1.3)}><span className="absolute right-1.5 top-1.5 rounded-full bg-maroon px-2 py-0.5 text-[8px] font-bold text-white">Fresh</span></div>
      <div className="px-3 pt-2"><p className="text-[12px] font-semibold text-ink">Desi Mutton (1kg)</p><p className="text-[10px] text-ink/50">Freshly cut · No preservatives</p></div>
      <div className="flex items-center justify-between px-3 pt-2"><span className="text-sm font-bold text-maroon">₹1099</span><span className={`rounded-full ${G} px-3 py-1 text-[10px] font-semibold text-white`}>Add</span></div>
      <div className="mx-3 mt-3 flex items-center gap-2 rounded-xl bg-[#FFF8F1] p-1.5"><div className="h-9 w-9 shrink-0 rounded-lg" style={PHOTOS.eggs(1)} /><div><p className="text-[10px] font-semibold text-ink">Brown Eggs · 12</p><p className="text-[9px] text-maroon">₹199</p></div></div>
    </Phone>
    <Phone cls="right-8 top-12 h-[345px] w-[180px] z-20" i={1} reduce={reduce} rot={6}>
      <div className="mx-auto mt-2 h-2 w-2 rounded-full bg-[#1A1A1A]" />
      <div className="mx-3 mt-2 flex items-center justify-between"><span className="text-[11px] font-bold text-[#8A6B2E]">KhushiBox</span><Heart size={12} className="text-maroon" /></div>
      <div className="relative mx-3 mt-2 h-[105px] overflow-hidden rounded-xl" style={PHOTOS.gifts(1.7)}><span className="absolute bottom-1.5 left-1.5 rounded bg-white/90 px-1.5 py-0.5 text-[8px] font-bold text-ink">THE ART OF GIFTING</span></div>
      <div className="mx-3 mt-3 grid grid-cols-2 gap-2">
        {[PHOTOS.hens(1), PHOTOS.bedroom(1)].map((st, n) => (
          <div key={n}><div className="h-[62px] rounded-lg" style={st} /><div className="mt-1 h-1.5 w-12 rounded-full bg-ink/20" /><div className="mt-1 h-1.5 w-8 rounded-full bg-maroon/30" /></div>
        ))}
      </div>
      <div className="mx-3 mt-3 rounded-full bg-[#131110] py-2 text-center text-[10px] font-semibold text-white">Explore collection</div>
    </Phone>
    <Pill cls="left-0 bottom-8" i={1} reduce={reduce}>App Store</Pill>
    <Pill cls="right-0 bottom-0" i={2} reduce={reduce}>Google Play</Pill>
    <Pill cls="left-2 top-10" i={0} reduce={reduce}><Bell size={12} className="text-[#C9695A]" />New order</Pill>
  </>
);

/* ───────── Image & Video Editing ───────── */
const CreativeVisual = ({ reduce }: { reduce: boolean }) => (
  <>
    <Card cls="left-0 top-4 h-[278px] w-[345px] z-10" i={0} dark reduce={reduce}>
      <div className="relative m-3 h-[148px] overflow-hidden rounded-xl" style={PHOTOS.bedroom(2.1)}>
        <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent" />
        <motion.span className="absolute left-1/2 top-1/2 flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-maroon" animate={reduce ? undefined : { scale: [1, 1.12, 1] }} transition={{ duration: 2, repeat: Infinity }}><Play size={18} className="fill-maroon" /></motion.span>
        <span className="absolute bottom-2 left-3 text-[11px] font-semibold text-white">Bedroom walkthrough</span>
        <span className="absolute bottom-2 right-3 rounded bg-black/50 px-1.5 py-0.5 font-mono text-[10px] text-white">00:24</span>
      </div>
      <div className="relative mx-3">
        <div className="flex h-9 gap-0.5 overflow-hidden rounded-md">
          {[PHOTOS.kitchen, PHOTOS.bedroom, PHOTOS.wardrobe, PHOTOS.eggs, PHOTOS.gifts].map((f, n) => <div key={n} className="h-full flex-1" style={f(1.2)} />)}
        </div>
        <div className="mt-1.5 flex h-5 items-center gap-[3px] rounded bg-white/5 px-1.5">
          {Array.from({ length: 38 }).map((_, n) => <span key={n} className="w-[3px] rounded-full bg-[#9BE0A8]/80" style={{ height: `${30 + ((n * 37) % 60)}%` }} />)}
        </div>
        <motion.span className="absolute -top-1 -bottom-1 w-0.5 bg-white" animate={reduce ? undefined : { left: ['2%', '97%'] }} transition={{ duration: 6, repeat: Infinity, ease: 'linear' }}><span className="absolute -top-1 -left-1 h-2 w-2.5 rounded-sm bg-white" /></motion.span>
      </div>
    </Card>
    <Card cls="right-0 top-0 h-[215px] w-[122px] z-20" i={1} reduce={reduce}>
      <div className="relative h-full" style={PHOTOS.mutton(0.57)}>
        <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-black/20" />
        <span className="absolute left-2 top-2 rounded bg-black/45 px-1.5 py-0.5 text-[9px] font-bold text-white">REELS</span>
        <motion.span className="absolute bottom-10 right-2.5" animate={reduce ? undefined : { y: [0, -14, 0], opacity: [1, 0.4, 1] }} transition={{ duration: 2, repeat: Infinity }}><Heart size={16} className="fill-white text-white" /></motion.span>
        <span className="absolute bottom-2 left-2 text-[9px] font-semibold text-white">Fresh · Farm to home</span>
      </div>
    </Card>
    <Card cls="right-6 bottom-0 h-[125px] w-[190px] z-20" i={2} reduce={reduce}>
      <div className="relative h-full overflow-hidden">
        <div className="absolute inset-0" style={{ ...PHOTOS.kitchen(1.52), filter: 'grayscale(1) contrast(0.8) brightness(0.8)' }} />
        <motion.div className="absolute inset-y-0 left-0 overflow-hidden" animate={reduce ? undefined : { width: ['25%', '85%', '25%'] }} transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}>
          <div className="h-full w-[190px]" style={{ ...PHOTOS.kitchen(1.52), filter: 'saturate(1.35) contrast(1.1)' }} />
          <span className="absolute right-0 top-0 h-full w-0.5 bg-white" />
        </motion.div>
        <span className="absolute left-2 top-2 rounded bg-white/90 px-1.5 py-0.5 text-[9px] font-bold text-ink">AFTER</span>
        <span className="absolute right-2 top-2 rounded bg-black/55 px-1.5 py-0.5 text-[9px] font-bold text-white">BEFORE</span>
      </div>
    </Card>
    <Pill cls="left-6 bottom-4" i={1} reduce={reduce}>4K · Colour graded</Pill>
  </>
);

/* ───────── Education / Careers ───────── */
const EduVisual = ({ reduce }: { reduce: boolean }) => (
  <>
    <Card cls="left-0 top-4 h-[200px] w-[262px] z-10" i={0} reduce={reduce}>
      <div className="flex items-center gap-3 p-4">
        <div className="relative shrink-0">
          <svg viewBox="0 0 80 80" className="h-[72px] w-[72px] -rotate-90"><circle cx="40" cy="40" r="32" fill="none" stroke="#FBE3D6" strokeWidth="9" /><motion.circle cx="40" cy="40" r="32" fill="none" stroke="#B45F52" strokeWidth="9" strokeLinecap="round" initial={{ pathLength: 0 }} animate={{ pathLength: 0.72 }} transition={{ duration: 1.6, repeat: Infinity, repeatDelay: 2 }} /></svg>
          <span className="absolute inset-0 flex items-center justify-center text-sm font-bold text-ink">72%</span>
        </div>
        <div className="min-w-0"><p className="text-[10px] font-semibold text-maroon">COURSE</p><p className="text-[13px] font-semibold leading-tight text-ink">Full-Stack<br />Development</p><p className="mt-0.5 text-[11px] text-ink/50">Module 6 of 8</p></div>
      </div>
      <div className="space-y-2 px-4">
        {['HTML & CSS', 'JavaScript', 'React'].map((m, n) => (
          <div key={m} className="flex items-center gap-2 text-xs font-medium text-ink/75"><span className="flex h-4 w-4 items-center justify-center rounded-full bg-[#E7F7EC] text-[#1E9E52]"><Check size={10} strokeWidth={3} /></span>{m}{n === 2 && <span className="ml-auto text-[10px] text-maroon">In progress</span>}</div>
        ))}
      </div>
    </Card>
    <Card cls="right-0 top-0 h-[140px] w-[190px] z-20" i={1} reduce={reduce}>
      <div className="flex h-full flex-col items-center justify-center gap-1.5 bg-gradient-to-br from-[#FFF8F1] to-[#FBE3D6] px-3 text-center">
        <img src={LOGO} alt="" className="h-9 w-9 object-contain" />
        <p className="text-[9px] uppercase tracking-[0.2em] text-ink/50">Certificate of</p>
        <p className="text-sm font-semibold text-ink">Completion</p>
        <div className="flex items-center gap-1.5"><Award size={14} className="text-[#C9A227]" />{line('70px', 'bg-maroon/30')}</div>
      </div>
    </Card>
    <Card cls="right-2 top-[158px] h-[168px] w-[150px] z-20" i={2} reduce={reduce}>
      <div className="flex h-full flex-col items-center justify-center gap-1.5 px-3">
        <img src={littleLogo} alt="Little Scholars International Preschool" className="h-[104px] w-auto object-contain" />
        <p className="text-[10px] font-semibold text-[#2E3192]">Inspiring Future Leaders</p>
      </div>
    </Card>
    <Card cls="left-4 top-[222px] h-[122px] w-[200px] z-20" i={3} reduce={reduce}>
      <div className="flex h-full flex-col items-center justify-center gap-1 px-3">
        <img src={scynexLogo} alt="Scynex Conferences" className="h-[78px] w-auto object-contain" />
        <p className="text-[10px] font-semibold text-ink/60">Conferences & learning events</p>
      </div>
    </Card>
    <Pill cls="left-0 bottom-2" i={1} reduce={reduce}><span className="h-2 w-2 rounded-full bg-[#E4572E]" />Live class · 24 learners</Pill>
    <Pill cls="right-6 bottom-8" i={0} reduce={reduce}><GraduationCap size={13} className="text-[#C9695A]" />Internships</Pill>
  </>
);

const MAP: Record<string, React.FC<{ reduce: boolean }>> = {
  'web-dev': WebVisual,
  'digital-marketing': MarketingVisual,
  'seo': SeoVisual,
  'branding': BrandingVisual,
  'mobile-app': AppVisual,
  'creative-design': CreativeVisual,
  'education-career': EduVisual,
};

const ServiceVisual = ({ id, reduce }: { id: string; reduce: boolean }) => {
  const V = MAP[id] ?? WebVisual;
  return (
    <div className="relative h-[400px] w-[460px] origin-center scale-[0.7] sm:scale-90 lg:scale-[0.8] xl:scale-100 -my-14 sm:my-0 lg:-my-8 xl:my-0">
      <motion.div aria-hidden className="absolute inset-4 rounded-[3rem] bg-gradient-to-br from-[#C9695A]/20 to-[#E49A8B]/10 blur-2xl" animate={reduce ? undefined : { scale: [1, 1.06, 1] }} transition={{ duration: 7, repeat: Infinity }} />
      <V reduce={reduce} />
    </div>
  );
};

export default ServiceVisual;
