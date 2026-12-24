import React, { useState, useRef } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { 
  Code2, 
  BrainCircuit, 
  Cloud, 
  ShieldCheck, 
  Cpu, 
  Palette, 
  Database, 
  Search, 
  Clock, 
  Award, 
  CheckCircle2, 
  Send, 
  Sparkles, 
  BookOpen, 
  Laptop, 
  UserCheck, 
  MessageSquare,
  ArrowRight,
  ChevronRight,
  Star,
  ChevronDown,
  Rocket,
  Check,
  Phone,
  MapPin,
  GraduationCap,
  Video
} from 'lucide-react';
import { FaWhatsapp } from 'react-icons/fa';
import { db } from '../firebase';
import { TEAM } from '../data/team';
import { collection, addDoc } from 'firebase/firestore';

interface Course {
  id: string;
  title: string;
  category: 'web' | 'ai' | 'cloud' | 'cyber' | 'core';
  description: string;
  duration: string;
  level: string;
  mode: string;
  icon: React.ReactNode;
  popular?: boolean;
  topics: string[];
}

const COURSES: Course[] = [
  {
    id: 'frontend-web',
    title: 'Frontend Web Engineering',
    category: 'web',
    description: 'Master frontend architecture from scratch. Build pixel-perfect interfaces using HTML5, CSS3, ES6 JavaScript, React 19, and Tailwind CSS.',
    duration: '12 Weeks',
    level: 'Beginner to Intermediate',
    mode: 'Online Live & Classroom',
    icon: <Code2 size={24} className="text-[#4285F4]" />,
    popular: true,
    topics: ['HTML5 Semantic Elements & SEO', 'CSS3 Flexbox, Grid & Animations', 'Modern ES6+ JavaScript & APIs', 'React 19 Hooks & State Management', 'Tailwind CSS & Responsive Layouts', 'Git, GitHub & Netlify/Vercel Deployment']
  },
  {
    id: 'backend-web',
    title: 'Backend Web Engineering',
    category: 'web',
    description: 'Build scalable, secure servers and API gateways. Master Node.js, Express, middleware engineering, JWT authentication, and server setups.',
    duration: '12 Weeks',
    level: 'Intermediate',
    mode: 'Online Live',
    icon: <Cpu size={24} className="text-[#EA4335]" />,
    topics: ['Node.js Event Loop & File Systems', 'Express Server & RESTful APIs', 'JWT & Secure User Authentication', 'Middlewares, Cors & Error Handling', 'Postman Testing & API Documentation', 'Heroku, Render & AWS EC2 Deployments']
  },
  {
    id: 'database-systems',
    title: 'Database Systems & SQL Engineering',
    category: 'core',
    description: 'Master relational and document database architectures. Learn schema design, index optimization, SQL scripting, and MongoDB aggregations.',
    duration: '8 Weeks',
    level: 'Beginner to Intermediate',
    mode: 'Online Live',
    icon: <Database size={24} className="text-[#FBBC05]" />,
    topics: ['Relational DBs (PostgreSQL & MySQL)', 'SQL Queries, Joins & Subqueries', 'NoSQL DBs (MongoDB Document Model)', 'Indexes, Performance Tuning & Views', 'Transactions, ACID Properties & Security', 'Database Backup, Restore & Scaling']
  },
  {
    id: 'fullstack-web',
    title: 'Full-Stack Web Engineering',
    category: 'web',
    description: 'Master modern full-stack development. Integrate client frontends with backend APIs and cloud deployment pipelines in one program.',
    duration: '16 Weeks',
    level: 'Beginner to Advanced',
    mode: 'Online Live & Classroom',
    icon: <Code2 size={24} className="text-[#4285F4]" />,
    popular: true,
    topics: ['React 19 & TypeScript', 'Next.js 15 App Router', 'Node.js & Express API', 'MongoDB & PostgreSQL', 'Tailwind CSS & Motion', 'Vercel & AWS Deployment']
  },
  {
    id: 'python-ai',
    title: 'Python, AI & Data Science',
    category: 'ai',
    description: 'Dive deep into Artificial Intelligence, Machine Learning models, Neural Networks, and Generative AI application development with Python.',
    duration: '16 Weeks',
    level: 'Intermediate',
    mode: 'Online Live',
    icon: <BrainCircuit size={24} className="text-[#34A853]" />,
    popular: true,
    topics: ['Python Data Stack (Pandas/NumPy)', 'Machine Learning Algorithms', 'Deep Learning & PyTorch', 'Generative AI & LLM APIs', 'Computer Vision & NLP', 'Model Deployment & MLOps']
  },
  {
    id: 'java-fullstack',
    title: 'Java Full Stack & Microservices',
    category: 'core',
    description: 'Build enterprise-grade software architecture using Java 21, Spring Boot 3, Microservices, and scalable RESTful API design.',
    duration: '16 Weeks',
    level: 'Intermediate to Advanced',
    mode: 'Classroom & Online',
    icon: <Cpu size={24} className="text-[#EA4335]" />,
    topics: ['Java 21 Core & Multithreading', 'Spring Boot 3 & Spring Security', 'Hibernate & JPA Persistence', 'Microservices & Docker', 'Apache Kafka & Redis', 'System Design & REST APIs']
  },
  {
    id: 'cloud-devops',
    title: 'Cloud Computing & DevOps',
    category: 'cloud',
    description: 'Learn infrastructure as code, container orchestration, and continuous integration/continuous deployment across AWS and Azure cloud.',
    duration: '12 Weeks',
    level: 'Intermediate',
    mode: 'Online Live',
    icon: <Cloud size={24} className="text-[#FBBC05]" />,
    topics: ['AWS Core Services (EC2, S3, RDS)', 'Docker & Containerization', 'Kubernetes Cluster Ops', 'Terraform Infrastructure', 'CI/CD Pipelines (GitHub Actions)', 'Linux Admin & Bash Scripting']
  },
  {
    id: 'cyber-security',
    title: 'Cyber Security & Ethical Hacking',
    category: 'cyber',
    description: 'Master offensive and defensive security strategies, network penetration testing, web app vulnerability assessment, and threat response.',
    duration: '12 Weeks',
    level: 'Beginner to Intermediate',
    mode: 'Classroom & Online',
    icon: <ShieldCheck size={24} className="text-[#4285F4]" />,
    topics: ['Network Security & Wireshark', 'Web App Security (OWASP Top 10)', 'Metasploit & Penetration Testing', 'SOC Operations & Incident Handling', 'Cryptography & Linux Security', 'CEH Exam Preparation']
  },
  {
    id: 'dsa-system-design',
    title: 'Data Structures & Algorithms (DSA)',
    category: 'core',
    description: 'Crack top tech company coding interviews. Master problem solving with DSA patterns and High-Level / Low-Level System Design.',
    duration: '10 Weeks',
    level: 'All Levels',
    mode: 'Online Live',
    icon: <Database size={24} className="text-[#34A853]" />,
    popular: true,
    topics: ['Arrays, HashMaps & Two Pointers', 'Trees, Graphs & BFS/DFS', 'Dynamic Programming Patterns', '300+ LeetCode Solved Problems', 'Low-Level System Design (LLD)', 'High-Level System Design (HLD)']
  },
  {
    id: 'ui-ux-design',
    title: 'UI/UX Design & Frontend Art',
    category: 'web',
    description: 'Learn modern visual design, wireframing, prototyping in Figma, user research, and converting designs into perfect interfaces.',
    duration: '10 Weeks',
    level: 'Beginner',
    mode: 'Classroom & Online',
    icon: <Palette size={24} className="text-[#EA4335]" />,
    topics: ['Figma Design Masterclass', 'Wireframing & User Flows', 'Design Systems & Tokens', 'Micro-Animations & Interaction', 'Responsive UI Layouts', 'HTML5/CSS3 & React Styling']
  },
  {
    id: 'data-analytics',
    title: 'Data Analytics & Business Intelligence',
    category: 'ai',
    description: 'Transform raw data into actionable business insights using Advanced SQL, Power BI, Python for Data Analysis, and Excel modeling.',
    duration: '10 Weeks',
    level: 'Beginner',
    mode: 'Online Live',
    icon: <Database size={24} className="text-[#FBBC05]" />,
    topics: ['Advanced SQL Querying', 'Power BI Dashboarding', 'Python Data Cleaning', 'Excel Data Modeling', 'Statistical Analysis', 'Business Insight Reporting']
  }
];

const fadeUp = {
  hidden: { opacity: 0, y: 26 },
  show: (i: number = 0) => ({ opacity: 1, y: 0, transition: { duration: 0.6, delay: i * 0.08, ease: [0.22, 1, 0.36, 1] as const } }),
};

const CATEGORIES = [
  { id: 'all', label: 'All courses' },
  { id: 'web', label: 'Web Dev & UI' },
  { id: 'ai', label: 'AI & Data' },
  { id: 'cloud', label: 'Cloud & DevOps' },
  { id: 'cyber', label: 'Cyber Security' },
  { id: 'core', label: 'Core CS & Java' },
];

const TECH_TICKER = ['HTML5', 'React 19', 'Next.js 15', 'Node.js', 'PostgreSQL', 'MongoDB', 'Python', 'Machine Learning', 'Generative AI', 'AWS', 'Docker', 'Kubernetes', 'Cyber Security', 'Java 21', 'Spring Boot', 'DSA', 'Figma', 'Power BI'];

const WHY = [
  { icon: <Laptop size={22} />, title: 'Live real-world projects', text: 'Build projects inspired by real client work from our agency, not just tutorials.' },
  { icon: <UserCheck size={22} />, title: '1-on-1 mentor guidance', text: 'Industry developers review your code and clear your doubts personally.' },
  { icon: <Award size={22} />, title: 'Certification & internships', text: 'Earn an industry certificate and get exposure through internship programs.' },
  { icon: <Rocket size={22} />, title: 'Placement guidance', text: 'Resume, portfolio and interview preparation to get you job-ready.' },
];

const PATH = [
  { title: 'Pick your course', text: 'Choose a track that matches your goal, or talk to a counselor.' },
  { title: 'Learn live', text: 'Interactive sessions online or in the classroom with industry developers.' },
  { title: 'Build real projects', text: 'Ship projects for your portfolio with mentor code reviews.' },
  { title: 'Get certified & placed', text: 'Certification, internships and placement guidance to start your career.' },
];

const Float = ({ children, className = '', amp = 8, duration = 5, delay = 0 }: { children: React.ReactNode; className?: string; amp?: number; duration?: number; delay?: number }) => {
  const reduce = useReducedMotion();
  return (
    <motion.div className={className} animate={reduce ? undefined : { y: [0, -amp, 0] }} transition={{ duration, repeat: Infinity, ease: 'easeInOut', delay }}>
      {children}
    </motion.div>
  );
};

const Edutech = () => {
  const reduce = useReducedMotion();
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});

  // Registration form states
  const [studentName, setStudentName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [selectedCourse, setSelectedCourse] = useState(COURSES[0].title);
  const [qualification, setQualification] = useState('B.Tech / Degree Student');
  const [batchMode, setBatchMode] = useState('Online Live');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const registrationFormRef = useRef<HTMLDivElement>(null);

  const filteredCourses = COURSES.filter((c) => {
    const q = searchQuery.toLowerCase();
    const matchesCat = selectedCategory === 'all' || c.category === selectedCategory;
    const matchesSearch = c.title.toLowerCase().includes(q) || c.description.toLowerCase().includes(q) || c.topics.some((t) => t.toLowerCase().includes(q));
    return matchesCat && matchesSearch;
  });

  const scrollToForm = () => registrationFormRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });

  const handleWhatsAppEnquiry = (courseTitle?: string) => {
    const targetCourse = courseTitle || selectedCourse;
    const whatsappNum = '+917675852618';
    const text = encodeURIComponent(
      `Hi Ascend Media Labs (Edutech), I am interested in joining the "${targetCourse}" course. Please share syllabus, fees, and batch timing details.`
    );
    window.open(`https://wa.me/${whatsappNum}?text=${text}`, '_blank');
  };

  const handleCourseRegisterClick = (courseTitle: string) => {
    setSelectedCourse(courseTitle);
    scrollToForm();
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!studentName || !email || !phone) return;

    setSubmitting(true);
    try {
      await addDoc(collection(db, 'edutech_registrations'), {
        studentName,
        email,
        phone,
        selectedCourse,
        qualification,
        batchMode,
        message,
        createdAt: new Date().toISOString()
      });
    } catch (err) {
      console.warn('Firestore offline fallback:', err);
    }

    setSubmitting(false);
    setSubmitted(true);

    setTimeout(() => {
      setStudentName('');
      setEmail('');
      setPhone('');
      setMessage('');
      setSubmitted(false);
    }, 4000);
  };

  const inputCls = 'w-full rounded-xl border border-ink/10 bg-white px-4 py-3 text-sm text-ink outline-none transition-all placeholder:text-ink/35 hover:border-ink/25 focus:border-maroon focus:ring-4 focus:ring-maroon/10';
  const labelCls = 'mb-1.5 block text-[13px] font-semibold text-ink';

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
          <div className="lg:col-span-6">
            <motion.div variants={fadeUp} initial="hidden" animate="show" className="inline-flex items-center gap-2 rounded-full border border-maroon/20 bg-white/70 px-4 py-1.5 text-xs font-semibold text-maroon backdrop-blur">
              <GraduationCap size={15} /> Ascend Edutech · Computer Science Academy
            </motion.div>
            <motion.h1 variants={fadeUp} custom={1} initial="hidden" animate="show" className="mt-5 text-4xl font-semibold leading-[1.06] tracking-tight text-ink sm:text-5xl xl:text-[3.4rem]">
              Learn the tech skills that{' '}
              <span className="bg-gradient-to-r from-[#C9695A] to-[#8F473C] bg-clip-text text-transparent">get you hired.</span>
            </motion.h1>
            <motion.p variants={fadeUp} custom={2} initial="hidden" animate="show" className="mt-5 max-w-lg text-left text-base leading-relaxed text-ink/60 md:text-lg">
              Computer Science courses and live training by industry developers. Full Stack, AI, Cloud, Cyber Security and DSA, with certification, internships and placement guidance.
            </motion.p>
            <motion.div variants={fadeUp} custom={3} initial="hidden" animate="show" className="mt-7 flex flex-wrap gap-3">
              <button onClick={scrollToForm} className="group inline-flex cursor-pointer items-center gap-2 rounded-full bg-gradient-to-r from-[#C9695A] to-[#8F473C] px-7 py-3.5 text-sm font-semibold text-white shadow-[0_12px_30px_-10px_rgba(143,71,60,0.7)] transition-transform hover:-translate-y-0.5">
                Register for a course <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" />
              </button>
              <button onClick={() => handleWhatsAppEnquiry()} className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#25D366] px-7 py-3.5 text-sm font-semibold text-white shadow-[0_12px_30px_-12px_rgba(37,211,102,0.8)] transition-transform hover:-translate-y-0.5">
                <FaWhatsapp size={18} /> WhatsApp enquiry
              </button>
            </motion.div>
            <motion.div variants={fadeUp} custom={4} initial="hidden" animate="show" className="mt-7 flex flex-wrap gap-2">
              {[
                { i: <BookOpen size={13} />, t: 'Courses' },
                { i: <Video size={13} />, t: 'Live training' },
                { i: <Laptop size={13} />, t: 'Internships' },
                { i: <Award size={13} />, t: 'Certification' },
                { i: <GraduationCap size={13} />, t: 'Placement support' },
              ].map((c) => (
                <span key={c.t} className="inline-flex items-center gap-1.5 rounded-full border border-ink/10 bg-white/80 px-3.5 py-1.5 text-xs font-semibold text-ink/75 backdrop-blur"><span className="text-maroon">{c.i}</span>{c.t}</span>
              ))}
            </motion.div>
            <motion.div variants={fadeUp} custom={5} initial="hidden" animate="show" className="mt-8 flex flex-wrap items-center gap-x-7 gap-y-4">
              {[
                { v: `${COURSES.length}`, l: 'Career-ready courses' },
                { v: '8–16', l: 'Weeks per program' },
                { v: '1-on-1', l: 'Mentor guidance' },
              ].map((s, i) => (
                <div key={s.l} className="flex items-center gap-7">
                  {i > 0 && <span className="hidden h-9 w-px bg-ink/15 sm:block" />}
                  <div>
                    <p className="text-2xl font-semibold tracking-tight text-ink md:text-3xl">{s.v}</p>
                    <p className="mt-0.5 text-xs text-ink/55">{s.l}</p>
                  </div>
                </div>
              ))}
            </motion.div>
          </div>

          {/* Classroom visual */}
          <div className="relative lg:col-span-6">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.9, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
              className="relative mx-auto max-w-xl overflow-hidden rounded-[2rem] border border-white/80 bg-white p-4 shadow-[0_50px_90px_-45px_rgba(143,71,60,0.7)] sm:p-5"
            >
              <div className="flex items-center justify-between px-1 pb-3">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#C9695A] to-[#8F473C] text-white"><GraduationCap size={18} /></span>
                  <div className="leading-tight">
                    <p className="text-sm font-semibold text-ink">Full-Stack Web Engineering</p>
                    <p className="text-[11px] text-ink/50">Live classroom session</p>
                  </div>
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-red-50 px-3 py-1 text-[11px] font-bold text-red-600">
                  <span className="relative flex h-2 w-2"><span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-red-500 opacity-70" /><span className="relative inline-flex h-2 w-2 rounded-full bg-red-500" /></span>
                  LIVE
                </span>
              </div>

              {/* video tiles */}
              <div className="grid grid-cols-3 grid-rows-2 gap-2.5">
                <div className="relative col-span-2 row-span-2 overflow-hidden rounded-2xl bg-[#131110]">
                  <div className="h-full w-full" style={{ transform: `scale(${TEAM[1].zoom ?? 1})`, transformOrigin: TEAM[1].origin ?? '50% 0%' }}>
                    <img src={TEAM[1].image} alt="Mentor teaching a live class" className="aspect-[4/3] h-full w-full object-cover" style={{ objectPosition: TEAM[1].position ?? '50% 0%' }} />
                  </div>
                  <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-[#131110]/70 via-transparent to-transparent" />
                  <span className="absolute bottom-2.5 left-2.5 rounded-lg bg-white/20 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur-md">Mentor</span>
                </div>
                {[
                  { n: 'A', c: 'from-[#C9695A] to-[#8F473C]' },
                  { n: 'R', c: 'from-[#E49A8B] to-[#C9695A]' },
                ].map((st, i) => (
                  <div key={st.n} className={`relative flex items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-br ${st.c}`}>
                    <span className="text-2xl font-semibold text-white/90">{st.n}</span>
                    <span className="absolute bottom-1.5 left-2 text-[10px] font-medium text-white/80">Student {i + 1}</span>
                  </div>
                ))}
              </div>

              {/* lesson progress */}
              <div className="mt-3 rounded-2xl bg-cream p-3.5">
                <div className="mb-2.5 flex items-center justify-between text-[11px] font-semibold text-ink/60">
                  <span className="inline-flex items-center gap-1.5"><BookOpen size={12} className="text-maroon" /> Today's lesson</span>
                  <span className="text-maroon">React Hooks & State</span>
                </div>
                <div className="space-y-2">
                  {[
                    { t: 'HTML5 & CSS3', done: true },
                    { t: 'JavaScript ES6+', done: true },
                    { t: 'React 19', done: false },
                  ].map((m) => (
                    <div key={m.t} className="flex items-center gap-2.5 text-xs font-medium text-ink/75">
                      <span className={`flex h-5 w-5 items-center justify-center rounded-full ${m.done ? 'bg-emerald-500 text-white' : 'border-2 border-maroon/40'}`}>{m.done && <Check size={11} />}</span>
                      <span className="flex-1">{m.t}</span>
                      {!m.done && (
                        <span className="h-1.5 w-20 overflow-hidden rounded-full bg-ink/10"><motion.span className="block h-full rounded-full bg-gradient-to-r from-[#C9695A] to-[#E49A8B]" initial={{ width: 0 }} animate={{ width: '62%' }} transition={{ duration: 1.6, delay: 1.2, ease: 'easeOut' }} /></span>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>

            <Float className="absolute -right-2 -top-4 hidden sm:block md:-right-8" delay={0.3}>
              <div className="flex items-center gap-3 rounded-2xl border border-white/80 bg-white px-4 py-3 shadow-[0_24px_44px_-20px_rgba(143,71,60,0.55)]">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-[#E3C26B] to-[#B8892B] text-white"><Award size={22} /></span>
                <span className="leading-tight"><span className="block text-sm font-semibold text-ink">Certificate</span><span className="block text-[11px] text-ink/50">of completion</span></span>
              </div>
            </Float>
            <Float className="absolute -left-2 top-[42%] hidden sm:block md:-left-8" delay={1} duration={6}>
              <div className="flex items-center gap-2.5 rounded-2xl border border-white/80 bg-white px-4 py-2.5 shadow-[0_24px_44px_-20px_rgba(143,71,60,0.55)]">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#C9695A] to-[#8F473C] text-white"><Laptop size={16} /></span>
                <span className="text-xs font-semibold text-ink">Real projects</span>
              </div>
            </Float>
            <Float className="absolute -bottom-5 right-6 hidden sm:block md:right-12" delay={1.5} duration={5.5}>
              <div className="flex items-center gap-2.5 rounded-2xl border border-white/80 bg-white px-4 py-2.5 shadow-[0_24px_44px_-20px_rgba(143,71,60,0.55)]">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#C9695A] to-[#8F473C] text-white"><Rocket size={16} /></span>
                <span className="text-xs font-semibold text-ink">Placement support</span>
              </div>
            </Float>
          </div>
        </div>
      </section>

      {/* ───────── Tech ticker ───────── */}
      <section className="overflow-hidden bg-[#131110] py-4">
        <motion.div className="flex w-max gap-10 whitespace-nowrap" animate={reduce ? undefined : { x: ['0%', '-50%'] }} transition={{ duration: 40, repeat: Infinity, ease: 'linear' }}>
          {[...TECH_TICKER, ...TECH_TICKER].map((t, i) => (
            <span key={i} className="flex items-center gap-10 text-sm font-semibold text-white/70">
              {t}
              <span className="h-1.5 w-1.5 rounded-full bg-[#C9695A]" />
            </span>
          ))}
        </motion.div>
      </section>

      {/* ───────── Why Ascend Edutech ───────── */}
      <section className="bg-white">
        <div className="mx-auto max-w-7xl px-6 py-10 md:px-12 md:py-14">
          <p className="mb-3 flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.25em] text-maroon"><span className="h-px w-8 bg-maroon/50" />Why Ascend Edutech</p>
          <h2 className="text-2xl font-semibold leading-[1.15] tracking-tight text-ink sm:text-3xl md:text-4xl">Learn from people who build for a living</h2>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {WHY.map((w, i) => (
              <motion.div key={w.title} variants={fadeUp} custom={i} initial="hidden" whileInView="show" viewport={{ once: true, margin: '-40px' }} className="group rounded-[1.5rem] border border-ink/10 bg-[#FFF8F1] p-6 transition-all duration-300 hover:-translate-y-1.5 hover:border-maroon/30 hover:shadow-[0_24px_46px_-28px_rgba(180,95,82,0.55)]">
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-[#C9695A] to-[#8F473C] text-white transition-transform duration-500 group-hover:-rotate-6 group-hover:scale-110">{w.icon}</span>
                <h3 className="mt-5 text-lg font-semibold text-ink">{w.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-ink/60">{w.text}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ───────── Courses ───────── */}
      <section className="relative bg-cream">
        <div className="mx-auto max-w-7xl px-6 py-10 md:px-12 md:py-14">
          <p className="mb-3 flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.25em] text-maroon"><span className="h-px w-8 bg-maroon/50" />Our curriculum</p>
          <h2 className="text-2xl font-semibold leading-[1.15] tracking-tight text-ink sm:text-3xl md:text-4xl">Explore computer science courses</h2>

          <div className="mt-7 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="relative w-full lg:w-96">
              <Search size={16} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-ink/40" />
              <input
                type="text"
                placeholder="Search courses or skills (React, Python...)"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full rounded-full border border-ink/10 bg-white py-3 pl-11 pr-4 text-sm text-ink outline-none transition-all placeholder:text-ink/35 focus:border-maroon focus:ring-4 focus:ring-maroon/10"
              />
            </div>
            <div className="-mx-6 overflow-x-auto px-6 [scrollbar-width:none] md:mx-0 md:px-0 [&::-webkit-scrollbar]:hidden">
              <div className="flex w-max gap-2">
                {CATEGORIES.map((tab) => {
                  const active = selectedCategory === tab.id;
                  return (
                    <button
                      key={tab.id}
                      onClick={() => setSelectedCategory(tab.id)}
                      className={`relative cursor-pointer whitespace-nowrap rounded-full border px-4 py-2 text-sm font-medium transition-colors ${active ? 'border-transparent text-white' : 'border-ink/10 bg-white text-ink/70 hover:border-maroon/40 hover:text-maroon'}`}
                    >
                      {active && <motion.span layoutId="edutechFilter" className="absolute inset-0 rounded-full bg-gradient-to-r from-[#C9695A] to-[#8F473C] shadow-[0_10px_22px_-12px_rgba(143,71,60,0.9)]" transition={{ type: 'spring', stiffness: 380, damping: 32 }} />}
                      <span className="relative">{tab.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {filteredCourses.length === 0 ? (
            <div className="mt-10 rounded-[1.5rem] border border-dashed border-ink/15 bg-white/60 p-10 text-center text-sm text-ink/55">
              No courses match your search. Try another keyword or <button onClick={() => { setSearchQuery(''); setSelectedCategory('all'); }} className="cursor-pointer font-semibold text-maroon underline">reset filters</button>.
            </div>
          ) : (
            <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
              {filteredCourses.map((course, i) => {
                const open = !!expanded[course.id];
                const shown = open ? course.topics : course.topics.slice(0, 3);
                return (
                  <motion.div
                    key={course.id}
                    layout
                    variants={fadeUp}
                    custom={i % 3}
                    initial="hidden"
                    whileInView="show"
                    viewport={{ once: true, margin: '-40px' }}
                    className="group relative flex flex-col overflow-hidden rounded-[1.75rem] border border-ink/10 bg-white p-6 transition-all duration-300 hover:-translate-y-1.5 hover:border-maroon/30 hover:shadow-[0_30px_60px_-34px_rgba(143,71,60,0.6)]"
                  >
                    <div aria-hidden className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full bg-maroon/10 blur-2xl transition-opacity group-hover:opacity-100" />
                    <div className="relative flex items-start justify-between">
                      <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-[#C9695A] to-[#8F473C] text-white shadow-[0_14px_28px_-10px_rgba(143,71,60,0.85)] [&_svg]:!text-white">{course.icon}</span>
                      {course.popular && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-maroon/10 px-3 py-1 text-[11px] font-semibold text-maroon"><Star size={11} className="fill-maroon" /> Popular</span>
                      )}
                    </div>

                    <h3 className="relative mt-5 text-xl font-semibold leading-snug text-ink">{course.title}</h3>
                    <p className="relative mt-2 text-left text-sm leading-relaxed text-ink/60">{course.description}</p>

                    <div className="relative mt-4 flex flex-wrap gap-2">
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-cream px-3 py-1 text-[11px] font-semibold text-ink/70"><Clock size={12} className="text-maroon" />{course.duration}</span>
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-cream px-3 py-1 text-[11px] font-semibold text-ink/70"><BookOpen size={12} className="text-maroon" />{course.level}</span>
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-cream px-3 py-1 text-[11px] font-semibold text-ink/70"><Laptop size={12} className="text-maroon" />{course.mode}</span>
                    </div>

                    <ul className="relative mt-5 space-y-2">
                      {shown.map((topic) => (
                        <li key={topic} className="flex items-start gap-2 text-[13px] text-ink/75">
                          <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-maroon/10 text-maroon"><CheckCircle2 size={11} /></span>
                          {topic}
                        </li>
                      ))}
                    </ul>
                    {course.topics.length > 3 && (
                      <button onClick={() => setExpanded((p) => ({ ...p, [course.id]: !p[course.id] }))} className="relative mt-3 inline-flex w-fit cursor-pointer items-center gap-1 text-xs font-semibold text-maroon">
                        {open ? 'Show less' : `View full syllabus (+${course.topics.length - 3})`}
                        <ChevronDown size={14} className={`transition-transform ${open ? 'rotate-180' : ''}`} />
                      </button>
                    )}

                    <div className="relative mt-auto flex items-center gap-2.5 pt-6">
                      <button onClick={() => handleCourseRegisterClick(course.title)} className="group/btn inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-full bg-gradient-to-r from-[#C9695A] to-[#8F473C] py-3 text-sm font-semibold text-white shadow-[0_12px_26px_-12px_rgba(143,71,60,0.85)] transition-transform hover:-translate-y-0.5">
                        Register <ChevronRight size={15} className="transition-transform group-hover/btn:translate-x-0.5" />
                      </button>
                      <button onClick={() => handleWhatsAppEnquiry(course.title)} title="Enquire on WhatsApp" className="flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-full bg-[#25D366] text-white transition-transform hover:-translate-y-0.5">
                        <FaWhatsapp size={19} />
                      </button>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* ───────── Learning path ───────── */}
      <section className="bg-white">
        <div className="mx-auto max-w-7xl px-6 py-10 md:px-12 md:py-14">
          <p className="mb-3 flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.25em] text-maroon"><span className="h-px w-8 bg-maroon/50" />Your path</p>
          <h2 className="text-2xl font-semibold leading-[1.15] tracking-tight text-ink sm:text-3xl md:text-4xl">From first class to first job</h2>
          <div className="relative mt-8 grid gap-4 md:grid-cols-4">
            <motion.div aria-hidden className="absolute left-0 right-0 top-[2.1rem] hidden h-px origin-left bg-gradient-to-r from-maroon/50 via-maroon/30 to-transparent md:block" initial={{ scaleX: 0 }} whileInView={{ scaleX: 1 }} viewport={{ once: true }} transition={{ duration: 1.4, ease: 'easeOut' }} />
            {PATH.map((p, i) => (
              <motion.div key={p.title} variants={fadeUp} custom={i} initial="hidden" whileInView="show" viewport={{ once: true, margin: '-40px' }} className="relative rounded-[1.5rem] border border-ink/10 bg-[#FFF8F1] p-6">
                <span className="relative flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-[#C9695A] to-[#8F473C] text-sm font-semibold text-white">0{i + 1}</span>
                <h3 className="mt-4 text-lg font-semibold text-ink">{p.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-ink/60">{p.text}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ───────── Registration ───────── */}
      <section ref={registrationFormRef} className="relative scroll-mt-24 bg-cream">
        <div className="mx-auto grid max-w-7xl gap-5 px-6 py-10 md:px-12 md:py-14 lg:grid-cols-12 lg:gap-6">
          <div className="relative overflow-hidden rounded-[1.75rem] bg-[#131110] p-7 text-white md:p-9 lg:col-span-5">
            <motion.div aria-hidden className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-maroon/50 blur-3xl" animate={reduce ? undefined : { scale: [1, 1.15, 1] }} transition={{ duration: 8, repeat: Infinity }} />
            <span className="relative inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-[11px] font-semibold text-white/85"><Sparkles size={12} /> Admission registration</span>
            <h2 className="relative mt-4 text-2xl font-semibold leading-tight md:text-3xl">Start your tech career with Ascend.</h2>
            <p className="relative mt-3 max-w-sm text-sm leading-relaxed text-white/65">Fill in your details to enroll, or get the full syllabus and fee structure from our counselor.</p>

            <ul className="relative mt-6 space-y-3">
              {['Syllabus and fee details on WhatsApp / email', 'Online live, classroom or hybrid batches', 'Counselor call to pick the right course'].map((t) => (
                <li key={t} className="flex items-start gap-3 text-sm text-white/80">
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#C9695A] to-[#8F473C]"><Check size={12} /></span>
                  {t}
                </li>
              ))}
            </ul>

            <div className="relative mt-7 space-y-2.5">
              <a href="tel:+917675852618" className="flex items-center gap-3.5 rounded-2xl border border-white/10 bg-white/[0.06] p-3.5 transition-colors hover:bg-white/[0.12]">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#C9695A] to-[#8F473C]"><Phone size={17} /></span>
                <span><span className="block text-[11px] text-white/50">Call / WhatsApp</span><span className="block text-sm font-semibold">+91 76758 52618</span></span>
              </a>
              <div className="flex items-center gap-3.5 rounded-2xl border border-white/10 bg-white/[0.06] p-3.5">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#C9695A] to-[#8F473C]"><MapPin size={17} /></span>
                <span><span className="block text-[11px] text-white/50">Classroom center</span><span className="block text-sm font-semibold">Visakhapatnam, Andhra Pradesh</span></span>
              </div>
            </div>
          </div>

          <div className="rounded-[1.75rem] border border-ink/10 bg-white p-6 shadow-[0_40px_80px_-50px_rgba(143,71,60,0.5)] md:p-8 lg:col-span-7">
            {submitted ? (
              <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="flex h-full min-h-[320px] flex-col items-center justify-center text-center">
                <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-600"><CheckCircle2 size={34} /></div>
                <h3 className="text-xl font-semibold text-ink md:text-2xl">Registration submitted!</h3>
                <p className="mt-2 max-w-md text-sm leading-relaxed text-ink/65">
                  Thank you, <strong className="text-ink">{studentName}</strong>. Our counselor will reach out on WhatsApp / email shortly with batch schedule details.
                </p>
                <button onClick={() => handleWhatsAppEnquiry()} className="mt-6 inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#25D366] px-6 py-3 text-sm font-semibold text-white transition-transform hover:-translate-y-0.5">
                  <FaWhatsapp size={17} /> Connect instantly on WhatsApp
                </button>
              </motion.div>
            ) : (
              <form onSubmit={handleFormSubmit} className="flex flex-col gap-4">
                <div>
                  <h3 className="text-xl font-semibold text-ink md:text-2xl">Register for tech courses</h3>
                  <p className="mt-1 text-sm text-ink/55">Fields marked <span className="text-maroon">*</span> are required.</p>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className={labelCls}>Full name <span className="text-maroon">*</span></label>
                    <input type="text" required placeholder="e.g. Ramesh Varma" value={studentName} onChange={(e) => setStudentName(e.target.value)} className={inputCls} />
                  </div>
                  <div>
                    <label className={labelCls}>Email <span className="text-maroon">*</span></label>
                    <input type="email" required placeholder="e.g. ramesh@gmail.com" value={email} onChange={(e) => setEmail(e.target.value)} className={inputCls} />
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className={labelCls}>WhatsApp / phone <span className="text-maroon">*</span></label>
                    <input type="tel" required placeholder="e.g. +91 9876543210" value={phone} onChange={(e) => setPhone(e.target.value)} className={inputCls} />
                  </div>
                  <div>
                    <label className={labelCls}>Course <span className="text-maroon">*</span></label>
                    <select value={selectedCourse} onChange={(e) => setSelectedCourse(e.target.value)} className={inputCls}>
                      {COURSES.map((c) => (
                        <option key={c.id} value={c.title}>{c.title} ({c.duration})</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className={labelCls}>Qualification / status</label>
                    <select value={qualification} onChange={(e) => setQualification(e.target.value)} className={inputCls}>
                      <option value="B.Tech / Degree Student">B.Tech / Degree Student</option>
                      <option value="MCA / M.Tech Student">MCA / M.Tech Student</option>
                      <option value="Fresh Graduate (Job Seeking)">Fresh Graduate (Job Seeking)</option>
                      <option value="Working Professional">Working Professional</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>
                  <div>
                    <label className={labelCls}>Preferred batch mode</label>
                    <select value={batchMode} onChange={(e) => setBatchMode(e.target.value)} className={inputCls}>
                      <option value="Online Live">Online Live (interactive sessions)</option>
                      <option value="Classroom Training">Classroom Training (Vizag center)</option>
                      <option value="Hybrid (Classroom + Online)">Hybrid (Classroom + Online)</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className={labelCls}>Message / questions</label>
                  <textarea rows={3} placeholder="Your goals, preferred batch timings, or any questions..." value={message} onChange={(e) => setMessage(e.target.value)} className={`${inputCls} resize-none`} />
                </div>

                <div className="flex flex-col gap-3 pt-1 sm:flex-row">
                  <button type="submit" disabled={submitting} className="group inline-flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#C9695A] to-[#8F473C] px-7 py-4 text-sm font-semibold text-white shadow-[0_16px_34px_-12px_rgba(143,71,60,0.8)] transition-all hover:-translate-y-0.5 disabled:opacity-60">
                    {submitting ? 'Submitting...' : (<>Submit registration <Send size={15} className="transition-transform group-hover:translate-x-1" /></>)}
                  </button>
                  <button type="button" onClick={() => handleWhatsAppEnquiry()} className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-full bg-[#25D366] px-7 py-4 text-sm font-semibold text-white transition-transform hover:-translate-y-0.5">
                    <FaWhatsapp size={18} /> Register via WhatsApp
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </section>
    </div>
  );
};

export default Edutech;
