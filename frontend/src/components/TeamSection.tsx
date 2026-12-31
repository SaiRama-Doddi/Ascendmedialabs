import React from 'react';
import { motion } from 'motion/react';
import { GraduationCap, Briefcase } from 'lucide-react';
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

    <div className="relative mx-auto max-w-7xl px-6 py-10 md:px-12 md:py-12">
      {/* header */}
      <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="mb-4 inline-flex items-center gap-2 rounded-full border border-maroon/20 bg-white/70 px-4 py-1.5 text-xs font-semibold text-maroon backdrop-blur">
            <span className="h-1.5 w-1.5 rounded-full bg-maroon" /> Our team
          </p>
          <h2 className="text-3xl font-semibold leading-[1.1] tracking-tight text-ink md:text-4xl lg:text-[2.6rem]">
            The people behind <span className="bg-gradient-to-r from-[#C9695A] to-[#8F473C] bg-clip-text text-transparent">Ascend</span>
          </h2>
        </div>
        <p className="max-w-md text-left text-sm leading-relaxed text-ink/60 md:text-[15px] lg:text-right">
          Experienced full-stack developers and marketers who support every client from the first call to launch and beyond.
        </p>
      </div>

      {/* three people, one row */}
      <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
        {TEAM.map((m, i) => (
          <motion.article
            key={m.name}
            variants={fadeUp}
            custom={i}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, margin: '-40px' }}
            className="group rounded-[1.9rem] bg-gradient-to-b from-[#E49A8B]/60 via-white to-[#C9695A]/30 p-[1.5px] shadow-[0_34px_70px_-34px_rgba(143,71,60,0.55)] transition-all duration-500 hover:-translate-y-2 hover:shadow-[0_44px_80px_-34px_rgba(143,71,60,0.75)]"
          >
            <div className="flex h-full flex-col overflow-hidden rounded-[1.85rem] bg-white">
              <div className="relative h-80 overflow-hidden bg-[#FFF1E8] lg:h-[clamp(300px,40vh,390px)]">
                <div className="absolute inset-0" style={{ transform: `scale(${m.zoom ?? 1})`, transformOrigin: m.origin ?? '50% 0%' }}>
                  <img src={m.image} alt={m.name} loading="lazy" className="h-full w-full object-cover transition-transform duration-[900ms] ease-out group-hover:scale-[1.05]" style={{ objectPosition: m.position ?? '50% 0%', filter: m.filter }} />
                </div>
                <div aria-hidden className="absolute inset-x-0 bottom-0 h-6 bg-gradient-to-t from-white to-transparent" />
              </div>

              <div className="flex flex-1 flex-col px-5 pb-4 pt-0.5 md:px-6 md:pb-5">
                <h3 className="text-xl font-semibold leading-tight text-ink">{m.name}</h3>
                <p className="mt-1 text-left text-sm font-semibold text-maroon">{m.role}</p>

                <div className="mt-3 space-y-2">
                  <div className="flex items-center gap-3 rounded-2xl bg-[#FFF8F1] p-2.5">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-maroon/10 text-maroon"><GraduationCap size={20} /></span>
                    <div className="min-w-0">
                      <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-ink/40">Qualification</p>
                      <p className="mt-0.5 text-left text-sm font-bold leading-snug text-ink">{m.qualification}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 rounded-2xl bg-[#FFF8F1] p-2.5">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#C9695A] to-[#8F473C] text-white"><Briefcase size={19} /></span>
                    <div className="min-w-0">
                      <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-ink/40">Experience</p>
                      <p className="mt-0.5 text-left text-sm leading-snug text-ink/75"><span className="text-base font-bold text-maroon">{m.years}</span> · {m.focus}</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </motion.article>
        ))}
      </div>
    </div>
  </section>
);

export default TeamSection;
