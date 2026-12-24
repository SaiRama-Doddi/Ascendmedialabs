import React, { useState } from 'react';
import { Link, useParams, Navigate } from 'react-router-dom';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import {
  ArrowRight, ChevronDown, Clock, BookOpen, Laptop, CheckCircle2, Award, UserCheck, Rocket,
  Target, Briefcase, Wrench, GraduationCap, ChevronRight, Layers, FolderGit2, HelpCircle,
} from 'lucide-react';
import { FaWhatsapp } from 'react-icons/fa';
import { COURSES, CATEGORY_LABEL, getCourse } from '../data/courses';
import { COURSE_DETAILS } from '../data/courseDetails';
import { COURSE_VISUALS } from '../components/CourseVisuals';

const fadeUp = {
  hidden: { opacity: 0, y: 26 },
  show: (i: number = 0) => ({ opacity: 1, y: 0, transition: { duration: 0.6, delay: i * 0.08, ease: [0.22, 1, 0.36, 1] as const } }),
};

const Eyebrow = ({ children }: { children: React.ReactNode }) => (
  <p className="mb-3 flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.25em] text-maroon"><span className="h-px w-8 bg-maroon/50" />{children}</p>
);
const H2 = ({ children }: { children: React.ReactNode }) => (
  <h2 className="text-2xl font-semibold leading-[1.15] tracking-tight text-ink sm:text-3xl md:text-4xl">{children}</h2>
);

const SHARED_FAQS = (mode: string) => [
  { q: 'Will I get a certificate?', a: 'Yes. You receive a course completion certificate from Ascend Edutech, along with guidance on internships.' },
  { q: 'What are the batch timings and fees?', a: 'Batch timings and fee details are shared by our counselor. Register or message us on WhatsApp and we will send the full details.' },
  { q: 'How is the course delivered?', a: `This course runs as: ${mode}. You get live interaction with mentors, practice tasks and doubt support.` },
  { q: 'Do you help with placements?', a: 'We provide placement guidance including resume and portfolio building and interview preparation.' },
];

const CourseDetail = () => {
  const { id } = useParams();
  const reduce = useReducedMotion();
  const course = getCourse(id);
  const detail = id ? COURSE_DETAILS[id] : undefined;
  const [openModule, setOpenModule] = useState(0);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  if (!course || !detail) return <Navigate to="/edutech" replace />;

  const Visual = COURSE_VISUALS[course.id];
  const related = COURSES.filter((c) => c.id !== course.id && c.category === course.category);
  const more = [...related, ...COURSES.filter((c) => c.id !== course.id && c.category !== course.category)].slice(0, 3);
  const faqs = [...detail.faqs, ...SHARED_FAQS(course.mode)];

  const enroll = `/edutech?course=${course.id}`;
  const whatsapp = () => {
    const text = encodeURIComponent(`Hi Ascend Media Labs (Edutech), I am interested in joining the "${course.title}" course. Please share syllabus, fees, and batch timing details.`);
    window.open(`https://wa.me/917675852618?text=${text}`, '_blank');
  };

  return (
    <div className="overflow-x-clip">
      {/* ───────── Hero ───────── */}
      <section className="relative overflow-hidden bg-cream">
        <div className="pointer-events-none absolute inset-0 opacity-60" style={{ backgroundImage: 'radial-gradient(rgba(26,26,26,0.10) 1px, transparent 1px)', backgroundSize: '26px 26px', maskImage: 'linear-gradient(to bottom, black 50%, transparent)', WebkitMaskImage: 'linear-gradient(to bottom, black 50%, transparent)' }} />
        <motion.div aria-hidden className="pointer-events-none absolute -top-24 -left-24 h-96 w-96 rounded-full bg-maroon/25 blur-3xl" animate={reduce ? undefined : { x: [0, 40, 0], y: [0, 30, 0] }} transition={{ duration: 12, repeat: Infinity, ease: 'easeInOut' }} />

        <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-6 pb-10 pt-32 md:px-12 md:pb-14 md:pt-36 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-6">
            <motion.nav variants={fadeUp} initial="hidden" animate="show" className="mb-4 flex flex-wrap items-center gap-1.5 text-xs font-medium text-ink/50">
              <Link to="/edutech" className="hover:text-maroon">Edutech</Link><ChevronRight size={12} />
              <span>{CATEGORY_LABEL[course.category]}</span><ChevronRight size={12} />
              <span className="text-ink/80">{course.title}</span>
            </motion.nav>
            <motion.div variants={fadeUp} custom={1} initial="hidden" animate="show" className="inline-flex items-center gap-2 rounded-full border border-maroon/20 bg-white/70 px-4 py-1.5 text-xs font-semibold text-maroon backdrop-blur">
              <GraduationCap size={14} /> {CATEGORY_LABEL[course.category]}{course.popular ? ' · Popular' : ''}
            </motion.div>
            <motion.h1 variants={fadeUp} custom={2} initial="hidden" animate="show" className="mt-5 text-4xl font-semibold leading-[1.08] tracking-tight text-ink sm:text-5xl xl:text-[3.2rem]">
              {course.title}
            </motion.h1>
            <motion.p variants={fadeUp} custom={3} initial="hidden" animate="show" className="mt-4 max-w-lg text-left text-base leading-relaxed text-ink/60 md:text-lg">{detail.tagline}</motion.p>

            <motion.div variants={fadeUp} custom={4} initial="hidden" animate="show" className="mt-5 flex flex-wrap gap-2">
              {[{ i: <Clock size={13} />, t: course.duration }, { i: <BookOpen size={13} />, t: course.level }, { i: <Laptop size={13} />, t: course.mode }].map((c) => (
                <span key={c.t} className="inline-flex items-center gap-1.5 rounded-full border border-ink/10 bg-white/80 px-3.5 py-1.5 text-xs font-semibold text-ink/75 backdrop-blur"><span className="text-maroon">{c.i}</span>{c.t}</span>
              ))}
            </motion.div>

            <motion.div variants={fadeUp} custom={5} initial="hidden" animate="show" className="mt-7 flex flex-wrap gap-3">
              <Link to={enroll} className="group inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#C9695A] to-[#8F473C] px-7 py-3.5 text-sm font-semibold text-white shadow-[0_12px_30px_-10px_rgba(143,71,60,0.7)] transition-transform hover:-translate-y-0.5">
                Enroll now <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" />
              </Link>
              <button onClick={whatsapp} className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#25D366] px-7 py-3.5 text-sm font-semibold text-white shadow-[0_12px_30px_-12px_rgba(37,211,102,0.8)] transition-transform hover:-translate-y-0.5">
                <FaWhatsapp size={18} /> Ask on WhatsApp
              </button>
            </motion.div>

            <motion.div variants={fadeUp} custom={6} initial="hidden" animate="show" className="mt-8 flex flex-wrap items-center gap-x-7 gap-y-4">
              {[{ v: course.duration.replace(' Weeks', ''), l: 'Weeks of training' }, { v: `${detail.modules.length}`, l: 'Core modules' }, { v: `${detail.projects.length}`, l: 'Hands-on projects' }].map((s, i) => (
                <div key={s.l} className="flex items-center gap-7">
                  {i > 0 && <span className="hidden h-9 w-px bg-ink/15 sm:block" />}
                  <div><p className="text-2xl font-semibold tracking-tight text-ink md:text-3xl">{s.v}</p><p className="mt-0.5 text-xs text-ink/55">{s.l}</p></div>
                </div>
              ))}
            </motion.div>
          </div>

          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, delay: 0.2, ease: [0.22, 1, 0.36, 1] }} className="lg:col-span-6">
            {Visual && <div className="mx-auto max-w-xl"><Visual /></div>}
          </motion.div>
        </div>
      </section>

      {/* ───────── Overview + at a glance ───────── */}
      <section className="bg-white">
        <div className="mx-auto grid max-w-7xl gap-6 px-6 py-8 md:px-12 md:py-12 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-8">
            <Eyebrow>Course overview</Eyebrow>
            <H2>What this course is about</H2>
            <p className="mt-4 text-[15px] leading-relaxed text-ink/65 md:text-base">{detail.overview}</p>

            <h3 className="mt-8 flex items-center gap-2 text-lg font-semibold text-ink"><Target size={18} className="text-maroon" /> What you will learn</h3>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {detail.outcomes.map((o, i) => (
                <motion.div key={o} variants={fadeUp} custom={i % 2} initial="hidden" whileInView="show" viewport={{ once: true, margin: '-30px' }} className="flex items-start gap-3 rounded-2xl border border-ink/10 bg-[#FFF8F1] p-4">
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#C9695A] to-[#8F473C] text-white"><CheckCircle2 size={12} /></span>
                  <span className="text-sm font-medium text-ink/80">{o}</span>
                </motion.div>
              ))}
            </div>

            <div className="mt-8 grid gap-4 sm:grid-cols-2">
              <div className="rounded-[1.5rem] border border-ink/10 p-5">
                <h3 className="flex items-center gap-2 text-base font-semibold text-ink"><UserCheck size={17} className="text-maroon" /> Who is this for</h3>
                <ul className="mt-3 space-y-2">{detail.audience.map((a) => <li key={a} className="flex items-start gap-2 text-sm text-ink/65"><span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-maroon" />{a}</li>)}</ul>
              </div>
              <div className="rounded-[1.5rem] border border-ink/10 p-5">
                <h3 className="flex items-center gap-2 text-base font-semibold text-ink"><BookOpen size={17} className="text-maroon" /> Prerequisites</h3>
                <ul className="mt-3 space-y-2">{detail.prerequisites.map((a) => <li key={a} className="flex items-start gap-2 text-sm text-ink/65"><span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-maroon" />{a}</li>)}</ul>
              </div>
            </div>
          </div>

          {/* sticky summary */}
          <aside className="lg:col-span-4">
            <div className="relative overflow-hidden rounded-[1.75rem] bg-[#131110] p-6 text-white lg:sticky lg:top-28">
              <div aria-hidden className="pointer-events-none absolute -right-14 -top-14 h-48 w-48 rounded-full bg-maroon/50 blur-3xl" />
              <h3 className="relative text-xl font-semibold">Course at a glance</h3>
              <dl className="relative mt-5 space-y-3 text-sm">
                {[
                  ['Duration', course.duration],
                  ['Level', course.level],
                  ['Mode', course.mode],
                  ['Certificate', 'Course completion certificate'],
                  ['Support', '1-on-1 mentor guidance'],
                ].map(([k, v]) => (
                  <div key={k} className="flex items-start justify-between gap-4 border-b border-white/10 pb-3 last:border-0">
                    <dt className="text-white/50">{k}</dt><dd className="text-right font-semibold">{v}</dd>
                  </div>
                ))}
              </dl>
              <Link to={enroll} className="group relative mt-4 flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#C9695A] to-[#8F473C] py-3.5 text-sm font-semibold text-white transition-transform hover:-translate-y-0.5">
                Enroll now <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" />
              </Link>
              <button onClick={whatsapp} className="relative mt-2.5 flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-white/10 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-white/20">
                <FaWhatsapp size={17} /> Get syllabus & fees
              </button>
            </div>
          </aside>
        </div>
      </section>

      {/* ───────── Curriculum ───────── */}
      <section className="bg-cream">
        <div className="mx-auto max-w-7xl px-6 py-8 md:px-12 md:py-12">
          <Eyebrow>Curriculum</Eyebrow>
          <H2>Week-by-week syllabus</H2>
          <div className="mt-7 grid gap-3">
            {detail.modules.map((m, i) => {
              const open = openModule === i;
              return (
                <motion.div key={m.title} variants={fadeUp} custom={i} initial="hidden" whileInView="show" viewport={{ once: true, margin: '-30px' }} className={`overflow-hidden rounded-[1.5rem] border bg-white transition-colors ${open ? 'border-maroon/30 shadow-[0_24px_50px_-34px_rgba(143,71,60,0.6)]' : 'border-ink/10'}`}>
                  <button onClick={() => setOpenModule(open ? -1 : i)} className="flex w-full cursor-pointer items-center gap-4 p-5 text-left">
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#C9695A] to-[#8F473C] text-sm font-semibold text-white">0{i + 1}</span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-base font-semibold text-ink md:text-lg">{m.title}</span>
                      <span className="mt-0.5 block text-xs font-semibold text-maroon">{m.weeks}</span>
                    </span>
                    <ChevronDown size={20} className={`shrink-0 text-ink/40 transition-transform ${open ? 'rotate-180 text-maroon' : ''}`} />
                  </button>
                  <AnimatePresence initial={false}>
                    {open && (
                      <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.3 }} className="overflow-hidden">
                        <ul className="grid gap-2.5 border-t border-ink/5 px-5 pb-5 pt-4 sm:grid-cols-2">
                          {m.topics.map((t) => (
                            <li key={t} className="flex items-start gap-2.5 text-sm text-ink/75"><span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-maroon/10 text-maroon"><CheckCircle2 size={11} /></span>{t}</li>
                          ))}
                        </ul>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ───────── Projects + tools ───────── */}
      <section className="bg-white">
        <div className="mx-auto max-w-7xl px-6 py-8 md:px-12 md:py-12">
          <Eyebrow>Hands-on learning</Eyebrow>
          <H2>Projects you will build</H2>
          <div className="mt-7 grid gap-4 md:grid-cols-3">
            {detail.projects.map((p, i) => (
              <motion.div key={p.title} variants={fadeUp} custom={i} initial="hidden" whileInView="show" viewport={{ once: true, margin: '-30px' }} className="group rounded-[1.5rem] border border-ink/10 bg-[#FFF8F1] p-6 transition-all duration-300 hover:-translate-y-1.5 hover:border-maroon/30 hover:shadow-[0_24px_46px_-28px_rgba(180,95,82,0.55)]">
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-[#C9695A] to-[#8F473C] text-white transition-transform duration-500 group-hover:-rotate-6 group-hover:scale-110"><FolderGit2 size={22} /></span>
                <h3 className="mt-5 text-lg font-semibold text-ink">{p.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-ink/60">{p.desc}</p>
              </motion.div>
            ))}
          </div>

          <div className="mt-8 grid gap-4 lg:grid-cols-2">
            <div className="rounded-[1.5rem] border border-ink/10 p-6">
              <h3 className="flex items-center gap-2 text-lg font-semibold text-ink"><Wrench size={18} className="text-maroon" /> Tools & technologies</h3>
              <div className="mt-4 flex flex-wrap gap-2">{detail.tools.map((t) => <span key={t} className="rounded-full bg-maroon/10 px-3.5 py-1.5 text-xs font-semibold text-maroon">{t}</span>)}</div>
            </div>
            <div className="rounded-[1.5rem] border border-ink/10 p-6">
              <h3 className="flex items-center gap-2 text-lg font-semibold text-ink"><Briefcase size={18} className="text-maroon" /> Career opportunities</h3>
              <div className="mt-4 flex flex-wrap gap-2">{detail.careers.map((t) => <span key={t} className="rounded-full border border-ink/10 bg-cream px-3.5 py-1.5 text-xs font-semibold text-ink/75">{t}</span>)}</div>
            </div>
          </div>
        </div>
      </section>

      {/* ───────── Why Ascend ───────── */}
      <section className="bg-cream">
        <div className="mx-auto max-w-7xl px-6 py-8 md:px-12 md:py-12">
          <Eyebrow>Why learn with us</Eyebrow>
          <H2>More than just lectures</H2>
          <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { i: <Laptop size={22} />, t: 'Real-world projects', d: 'Learn through work inspired by real agency projects.' },
              { i: <UserCheck size={22} />, t: '1-on-1 mentoring', d: 'Industry developers review your work and clear doubts.' },
              { i: <Award size={22} />, t: 'Certificate & internships', d: 'Course certificate with internship exposure.' },
              { i: <Rocket size={22} />, t: 'Placement guidance', d: 'Resume, portfolio and interview preparation.' },
            ].map((w, i) => (
              <motion.div key={w.t} variants={fadeUp} custom={i} initial="hidden" whileInView="show" viewport={{ once: true, margin: '-30px' }} className="rounded-[1.5rem] border border-ink/10 bg-white p-6">
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-[#C9695A] to-[#8F473C] text-white">{w.i}</span>
                <h3 className="mt-4 text-base font-semibold text-ink">{w.t}</h3>
                <p className="mt-1.5 text-sm text-ink/60">{w.d}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ───────── FAQ ───────── */}
      <section className="bg-white">
        <div className="mx-auto grid max-w-7xl gap-8 px-6 py-8 md:px-12 md:py-12 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-4">
            <Eyebrow>FAQ</Eyebrow>
            <H2>Common questions</H2>
            <p className="mt-3 text-sm leading-relaxed text-ink/60">Still unsure about this course? Talk to our counselor and we will help you decide.</p>
            <button onClick={whatsapp} className="mt-5 inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#25D366] px-6 py-3 text-sm font-semibold text-white transition-transform hover:-translate-y-0.5"><FaWhatsapp size={17} /> Chat with a counselor</button>
          </div>
          <div className="space-y-3 lg:col-span-8">
            {faqs.map((f, i) => {
              const open = openFaq === i;
              return (
                <div key={f.q} className={`overflow-hidden rounded-2xl border transition-colors ${open ? 'border-maroon/30 bg-[#FFF8F1]' : 'border-ink/10 bg-white'}`}>
                  <button onClick={() => setOpenFaq(open ? null : i)} className="flex w-full cursor-pointer items-center justify-between gap-4 p-5 text-left">
                    <span className="flex items-center gap-3 text-[15px] font-semibold text-ink"><HelpCircle size={17} className="shrink-0 text-maroon" />{f.q}</span>
                    <ChevronDown size={18} className={`shrink-0 text-ink/40 transition-transform ${open ? 'rotate-180 text-maroon' : ''}`} />
                  </button>
                  <AnimatePresence initial={false}>
                    {open && (
                      <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.25 }} className="overflow-hidden">
                        <p className="px-5 pb-5 pl-[3.25rem] text-sm leading-relaxed text-ink/65">{f.a}</p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ───────── More courses + CTA ───────── */}
      <section className="bg-cream">
        <div className="mx-auto max-w-7xl px-6 py-8 md:px-12 md:py-12">
          <Eyebrow>Keep exploring</Eyebrow>
          <H2>Related courses</H2>
          <div className="mt-7 grid gap-4 md:grid-cols-3">
            {more.map((c) => (
              <Link key={c.id} to={`/edutech/${c.id}`} className="group flex items-center gap-4 rounded-[1.5rem] border border-ink/10 bg-white p-5 transition-all hover:-translate-y-1 hover:border-maroon/30 hover:shadow-[0_24px_46px_-30px_rgba(143,71,60,0.55)]">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#C9695A] to-[#8F473C] text-white [&_svg]:!text-white">{c.icon}</span>
                <span className="min-w-0 flex-1"><span className="block truncate text-sm font-semibold text-ink">{c.title}</span><span className="mt-0.5 block text-xs text-ink/50">{c.duration} · {c.level}</span></span>
                <ChevronRight size={18} className="text-ink/30 transition-all group-hover:translate-x-1 group-hover:text-maroon" />
              </Link>
            ))}
          </div>

          <div className="relative mt-8 overflow-hidden rounded-[2rem] bg-[#131110] p-8 text-center text-white md:p-12">
            <div aria-hidden className="pointer-events-none absolute -left-20 -top-20 h-72 w-72 rounded-full bg-maroon/50 blur-3xl" />
            <div aria-hidden className="pointer-events-none absolute -bottom-24 -right-16 h-72 w-72 rounded-full bg-[#E49A8B]/30 blur-3xl" />
            <Layers size={26} className="relative mx-auto text-[#E49A8B]" />
            <h2 className="relative mt-3 text-2xl font-semibold md:text-3xl">Ready to start {course.title}?</h2>
            <p className="relative mx-auto mt-2 max-w-md text-sm text-white/65">Register now and our counselor will share the syllabus, fees and upcoming batch details.</p>
            <div className="relative mt-6 flex flex-wrap justify-center gap-3">
              <Link to={enroll} className="group inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#C9695A] to-[#8F473C] px-7 py-3.5 text-sm font-semibold text-white transition-transform hover:-translate-y-0.5">Enroll now <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" /></Link>
              <button onClick={whatsapp} className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-white/10 px-7 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-white/20"><FaWhatsapp size={17} /> WhatsApp</button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default CourseDetail;
