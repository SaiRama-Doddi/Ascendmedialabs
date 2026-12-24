import React from 'react';
import { motion } from 'motion/react';
import { GraduationCap } from 'lucide-react';
import { TEAM } from '../data/team';

const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  show: (i: number = 0) => ({ opacity: 1, y: 0, transition: { duration: 0.7, delay: i * 0.12, ease: [0.22, 1, 0.36, 1] as const } }),
};

const TeamSection = () => (
  <section className="relative overflow-hidden bg-[#F5F2ED]">
    <div
      aria-hidden
      className="pointer-events-none absolute inset-0 opacity-60"
      style={{ backgroundImage: 'radial-gradient(rgba(26,26,26,0.09) 1px, transparent 1px)', backgroundSize: '26px 26px', maskImage: 'radial-gradient(ellipse at center, black 30%, transparent 80%)', WebkitMaskImage: 'radial-gradient(ellipse at center, black 30%, transparent 80%)' }}
    />
    <div aria-hidden className="pointer-events-none absolute -left-24 top-10 h-80 w-80 rounded-full bg-maroon/20 blur-3xl" />
    <div aria-hidden className="pointer-events-none absolute -right-24 bottom-0 h-80 w-80 rounded-full bg-[#E49A8B]/25 blur-3xl" />

    <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-6 py-12 md:px-12 md:py-16 lg:grid-cols-12 lg:gap-12">
      <div className="lg:col-span-4">
        <p className="mb-4 inline-flex items-center gap-2 rounded-full border border-maroon/20 bg-white/70 px-4 py-1.5 text-xs font-semibold text-maroon backdrop-blur">
          <span className="h-1.5 w-1.5 rounded-full bg-maroon" /> Our team
        </p>
        <h2 className="text-3xl font-semibold leading-[1.1] tracking-tight text-ink md:text-4xl lg:text-[2.6rem]">
          The people behind <span className="bg-gradient-to-r from-[#C9695A] to-[#8F473C] bg-clip-text text-transparent">Ascend</span>
        </h2>
        <p className="mt-4 max-w-sm text-sm leading-relaxed text-ink/60 md:text-[15px]">
          Experienced full-stack developers and marketers who support every client from the first call to launch and beyond.
        </p>
        <div className="mt-6 flex items-center gap-3">
          <div className="flex -space-x-2.5">
            {TEAM.map((m) => (
              <img key={m.name} src={m.image} alt="" className="h-9 w-9 rounded-full border-2 border-[#F5F2ED] object-cover object-top" />
            ))}
          </div>
          <span className="text-xs font-medium text-ink/55">5+ years of hands-on experience</span>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-3 sm:gap-5 lg:col-span-8">
        {TEAM.map((m, i) => (
          <motion.div
            key={m.name}
            variants={fadeUp}
            custom={i}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, margin: '-30px' }}
            className={`group ${i === 1 ? 'md:mt-8' : ''}`}
          >
            <div className="relative aspect-[3/4] overflow-hidden rounded-[1.5rem] bg-[#131110] shadow-[0_30px_60px_-30px_rgba(60,25,20,0.55)] ring-1 ring-black/5 transition-all duration-500 group-hover:-translate-y-2 group-hover:shadow-[0_40px_70px_-30px_rgba(143,71,60,0.75)]">
              <div className="h-full w-full" style={{ transform: `scale(${m.zoom ?? 1})`, transformOrigin: m.origin ?? '50% 0%' }}>
                <img src={m.image} alt={m.name} loading="lazy" className="h-full w-full object-cover transition-transform duration-[900ms] ease-out group-hover:scale-[1.06]" style={{ objectPosition: m.position ?? '50% 0%' }} />
              </div>
              <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-[#131110]/85 via-[#131110]/10 to-transparent" />
              <div aria-hidden className="absolute inset-x-0 bottom-0 h-1 origin-left scale-x-0 bg-gradient-to-r from-[#C9695A] to-[#E49A8B] transition-transform duration-500 group-hover:scale-x-100" />

              <div className="absolute inset-x-2 bottom-2 rounded-xl border border-white/20 bg-white/15 p-2.5 backdrop-blur-md sm:inset-x-3 sm:bottom-3 sm:p-3">
                <h3 className="text-[11px] font-semibold leading-snug text-white sm:text-sm md:text-[15px]">{m.name}</h3>
                <p className="mt-0.5 text-[10px] leading-snug text-white/75 sm:text-xs">{m.role}</p>
                <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 border-t border-white/15 pt-1.5">
                  <span className="inline-flex items-center gap-1 rounded-full bg-white/20 px-2 py-0.5 text-[9px] font-semibold text-white sm:text-[10.5px]"><GraduationCap size={11} />{m.qualification}</span>
                  <span className="hidden text-[10.5px] text-white/70 sm:inline">{m.experience}</span>
                </div>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  </section>
);

export default TeamSection;
