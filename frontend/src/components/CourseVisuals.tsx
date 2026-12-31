import React from 'react';
import { motion, useReducedMotion } from 'motion/react';
import {
  Server, Database, Cloud, ShieldCheck, Lock, GitBranch, Box, Layers, Cpu, Code2, MousePointer2,
  BarChart3, Brain, Terminal, Palette, Check, Globe, Zap,
} from 'lucide-react';

/* ---------- shared primitives ---------- */

const Stage = ({ children }: { children: React.ReactNode }) => (
  <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[2rem] border border-white/80 bg-gradient-to-br from-[#FDEEDF] via-[#FBE3CC] to-[#F6D2B3] shadow-[0_50px_90px_-45px_rgba(143,71,60,0.7)]">
    <div aria-hidden className="pointer-events-none absolute inset-0 opacity-70" style={{ backgroundImage: 'radial-gradient(rgba(143,71,60,0.22) 1px, transparent 1px)', backgroundSize: '22px 22px', maskImage: 'radial-gradient(ellipse at center, black 30%, transparent 85%)', WebkitMaskImage: 'radial-gradient(ellipse at center, black 30%, transparent 85%)' }} />
    <div aria-hidden className="absolute -right-16 -top-16 h-60 w-60 rounded-full bg-maroon/15 blur-3xl" />
    <div aria-hidden className="absolute -bottom-20 -left-10 h-56 w-56 rounded-full bg-amber-300/30 blur-3xl" />
    {children}
  </div>
);

const Win = ({ title, className = '', children }: { title: string; className?: string; children: React.ReactNode }) => (
  <div className={`overflow-hidden rounded-2xl bg-white shadow-[0_30px_60px_-28px_rgba(143,71,60,0.6)] ring-1 ring-black/5 ${className}`}>
    <div className="flex items-center gap-2 border-b border-ink/5 px-3 py-2">
      <span className="flex gap-1"><i className="h-2 w-2 rounded-full bg-[#FF6058]" /><i className="h-2 w-2 rounded-full bg-[#FFBD2E]" /><i className="h-2 w-2 rounded-full bg-[#27C93F]" /></span>
      <span className="truncate text-[10px] font-medium text-ink/45">{title}</span>
    </div>
    {children}
  </div>
);

const Float = ({ children, className = '', amp = 7, duration = 5, delay = 0 }: { children: React.ReactNode; className?: string; amp?: number; duration?: number; delay?: number }) => {
  const reduce = useReducedMotion();
  return (
    <motion.div className={`absolute z-10 ${className}`} animate={reduce ? undefined : { y: [0, -amp, 0] }} transition={{ duration, repeat: Infinity, ease: 'easeInOut', delay }}>
      {children}
    </motion.div>
  );
};

const Tag = ({ children, className = '', delay = 0, icon }: { children: React.ReactNode; className?: string; delay?: number; icon?: React.ReactNode }) => (
  <Float className={className} delay={delay}>
    <div className="flex items-center gap-2 rounded-full bg-white px-3.5 py-2 text-xs font-semibold text-ink shadow-[0_14px_30px_-12px_rgba(26,26,26,0.35)] ring-1 ring-ink/5">
      {icon ?? <span className="h-2 w-2 rounded-full bg-maroon" />}
      {children}
    </div>
  </Float>
);

const Grad = ({ children, className = '' }: { children: React.ReactNode; className?: string }) => (
  <span className={`flex items-center justify-center bg-gradient-to-br from-[#C9695A] to-[#8F473C] text-white ${className}`}>{children}</span>
);

const Center = ({ children }: { children: React.ReactNode }) => <div className="absolute inset-0 flex items-center justify-center p-6 sm:p-10">{children}</div>;

const appear = (i: number, y = 12) => ({ initial: { opacity: 0, y }, animate: { opacity: 1, y: 0 }, transition: { delay: 0.3 + i * 0.12, duration: 0.5 } });

/* ---------- per-course visuals ---------- */

const FrontendVisual = () => (
  <Stage>
    <Center>
      <Win title="yourbrand.com" className="w-full max-w-md">
        <div className="space-y-3 p-4">
          <div className="flex items-center justify-between"><span className="h-3 w-16 rounded bg-ink/15" /><span className="flex gap-2"><i className="h-2 w-8 rounded bg-ink/10" /><i className="h-2 w-8 rounded bg-ink/10" /><i className="h-2 w-8 rounded bg-ink/10" /></span></div>
          <motion.div {...appear(0)} className="rounded-xl bg-gradient-to-br from-[#C9695A] to-[#8F473C] p-4 text-white"><p className="text-sm font-semibold">Build. Style. Ship.</p><span className="mt-2 block h-2 w-24 rounded bg-white/50" /><span className="mt-3 inline-block rounded-full bg-white px-3 py-1 text-[10px] font-bold text-maroon">Get started</span></motion.div>
          <div className="grid grid-cols-3 gap-2">{[0, 1, 2].map((i) => (<motion.div key={i} {...appear(i + 1)} className="rounded-lg bg-cream p-2"><span className="block h-8 rounded bg-maroon/15" /><span className="mt-2 block h-1.5 w-10 rounded bg-ink/15" /></motion.div>))}</div>
        </div>
      </Win>
    </Center>
    <Tag className="left-4 top-6" delay={0.2} icon={<Code2 size={14} className="text-maroon" />}>HTML5 · CSS3</Tag>
    <Tag className="right-4 top-[38%]" delay={0.9} icon={<Zap size={14} className="text-maroon" />}>React 19</Tag>
    <Tag className="bottom-5 left-8" delay={1.4}>Responsive</Tag>
  </Stage>
);

const BackendVisual = () => {
  const reduce = useReducedMotion();
  return (
    <Stage>
      <Center>
        <div className="w-full max-w-md">
          <div className="flex items-center justify-between">
            {[{ i: <Globe size={22} />, l: 'Client' }, { i: <Server size={22} />, l: 'Express API' }, { i: <Database size={22} />, l: 'Database' }].map((n, k) => (
              <React.Fragment key={n.l}>
                <div className="flex flex-col items-center gap-2"><Grad className="h-14 w-14 rounded-2xl shadow-lg">{n.i}</Grad><span className="text-[11px] font-semibold text-ink/70">{n.l}</span></div>
                {k < 2 && (
                  <div className="relative mx-1 mb-5 h-0.5 flex-1 bg-maroon/25">
                    {!reduce && <motion.span className="absolute -top-[3px] h-2 w-2 rounded-full bg-maroon" animate={{ left: ['0%', '100%'] }} transition={{ duration: 1.8, repeat: Infinity, delay: k * 0.6, ease: 'linear' }} />}
                  </div>
                )}
              </React.Fragment>
            ))}
          </div>
          <motion.div {...appear(2)} className="mt-6 rounded-xl bg-[#131110] p-4 font-mono text-[11px] leading-6 text-white/80">
            <span className="text-[#E49A8B]">GET</span> /api/users <span className="text-emerald-400">200 OK</span><br />
            <span className="text-[#E49A8B]">POST</span> /api/login <span className="text-emerald-400">JWT issued</span><br />
            <span className="text-[#E49A8B]">PUT</span> /api/orders/42 <span className="text-emerald-400">201</span>
          </motion.div>
        </div>
      </Center>
      <Tag className="left-4 top-6" delay={0.3} icon={<Lock size={13} className="text-maroon" />}>JWT Auth</Tag>
      <Tag className="right-4 bottom-6" delay={1}>Node.js</Tag>
    </Stage>
  );
};

const DatabaseVisual = () => (
  <Stage>
    <Center>
      <Win title="orders — PostgreSQL" className="w-full max-w-md">
        <div className="p-3">
          <div className="grid grid-cols-4 gap-1.5 text-[10px] font-semibold text-ink/55">{['id', 'customer', 'product', 'total'].map((h) => <span key={h} className="rounded bg-cream px-2 py-1">{h}</span>)}</div>
          {[0, 1, 2, 3, 4].map((r) => (
            <motion.div key={r} {...appear(r)} className="mt-1.5 grid grid-cols-4 gap-1.5">
              {[0, 1, 2, 3].map((c) => <span key={c} className={`h-5 rounded ${r === 2 ? 'bg-maroon/25' : 'bg-ink/[0.06]'}`} />)}
            </motion.div>
          ))}
          <div className="mt-3 rounded-lg bg-[#131110] px-3 py-2 font-mono text-[10px] text-white/80"><span className="text-[#E49A8B]">SELECT</span> * <span className="text-[#E49A8B]">FROM</span> orders <span className="text-[#E49A8B]">WHERE</span> total {'>'} 500;</div>
        </div>
      </Win>
    </Center>
    <Tag className="left-4 top-6" delay={0.3} icon={<Database size={13} className="text-maroon" />}>SQL · NoSQL</Tag>
    <Tag className="right-4 bottom-6" delay={1}>MongoDB</Tag>
  </Stage>
);

const FullstackVisual = () => (
  <Stage>
    <Center>
      <div className="flex w-full max-w-sm flex-col gap-3">
        {[
          { i: <Code2 size={20} />, t: 'Frontend', s: 'React 19 · Next.js', x: -18 },
          { i: <Server size={20} />, t: 'Backend API', s: 'Node.js · Express', x: 0 },
          { i: <Database size={20} />, t: 'Database', s: 'MongoDB · PostgreSQL', x: 18 },
        ].map((l, i) => (
          <motion.div key={l.t} initial={{ opacity: 0, x: l.x * 2 }} animate={{ opacity: 1, x: l.x }} transition={{ delay: 0.3 + i * 0.15, duration: 0.6 }} className="flex items-center gap-3 rounded-2xl bg-white p-3.5 shadow-[0_24px_44px_-24px_rgba(143,71,60,0.6)] ring-1 ring-black/5">
            <Grad className="h-11 w-11 rounded-xl">{l.i}</Grad>
            <div><p className="text-sm font-semibold text-ink">{l.t}</p><p className="text-[11px] text-ink/50">{l.s}</p></div>
            <Check size={16} className="ml-auto text-emerald-500" />
          </motion.div>
        ))}
      </div>
    </Center>
    <Tag className="right-4 top-6" delay={0.3} icon={<Layers size={13} className="text-maroon" />}>End to end</Tag>
    <Tag className="left-4 bottom-6" delay={1}>Deploy on Vercel & AWS</Tag>
  </Stage>
);

const AiVisual = () => {
  const layers = [3, 4, 4, 2];
  return (
    <Stage>
      <Center>
        <div className="w-full max-w-md rounded-2xl bg-white p-4 shadow-[0_30px_60px_-28px_rgba(143,71,60,0.6)] ring-1 ring-black/5">
          <svg viewBox="0 0 320 170" className="w-full">
            {layers.map((n, li) => layers[li + 1] !== undefined && Array.from({ length: n }).map((_, a) => Array.from({ length: layers[li + 1] }).map((__, b) => (
              <motion.line key={`${li}-${a}-${b}`} x1={40 + li * 80} y1={85 + (a - (n - 1) / 2) * 38} x2={40 + (li + 1) * 80} y2={85 + (b - (layers[li + 1] - 1) / 2) * 38} stroke="#B45F52" strokeWidth="1" initial={{ opacity: 0.1 }} animate={{ opacity: [0.1, 0.55, 0.1] }} transition={{ duration: 2.4, repeat: Infinity, delay: (li + a + b) * 0.15 }} />
            ))))}
            {layers.map((n, li) => Array.from({ length: n }).map((_, a) => (
              <circle key={`n${li}-${a}`} cx={40 + li * 80} cy={85 + (a - (n - 1) / 2) * 38} r="9" fill={li === layers.length - 1 ? '#8F473C' : '#C9695A'} />
            )))}
          </svg>
          <div className="mt-2 flex items-end gap-1.5">{[30, 45, 38, 60, 52, 75, 68, 90].map((h, i) => (<motion.span key={i} className="flex-1 rounded-t bg-gradient-to-t from-maroon to-[#E49A8B]" initial={{ height: 0 }} animate={{ height: h * 0.5 }} transition={{ delay: 0.6 + i * 0.08, duration: 0.6 }} />))}</div>
        </div>
      </Center>
      <Tag className="left-4 top-6" delay={0.3} icon={<Brain size={13} className="text-maroon" />}>Neural networks</Tag>
      <Tag className="right-4 bottom-6" delay={1}>Python · PyTorch</Tag>
    </Stage>
  );
};

const JavaVisual = () => (
  <Stage>
    <Center>
      <div className="relative w-full max-w-sm">
        <div className="grid grid-cols-3 gap-3">
          {['Users', 'Orders', 'Payments', 'Catalog', 'Search', 'Notify'].map((s, i) => (
            <motion.div key={s} {...appear(i, 14)} className="flex flex-col items-center gap-1.5 rounded-2xl bg-white p-3 shadow-[0_20px_40px_-24px_rgba(143,71,60,0.6)] ring-1 ring-black/5">
              <Grad className="h-9 w-9 rounded-lg"><Box size={17} /></Grad>
              <span className="text-[10px] font-semibold text-ink/70">{s}</span>
            </motion.div>
          ))}
        </div>
        <motion.div {...appear(7)} className="mt-3 flex items-center justify-center gap-2 rounded-2xl bg-[#131110] py-3 text-xs font-semibold text-white"><Cpu size={15} className="text-[#E49A8B]" /> API Gateway · Spring Boot 3</motion.div>
      </div>
    </Center>
    <Tag className="left-4 top-6" delay={0.3} icon={<Layers size={13} className="text-maroon" />}>Microservices</Tag>
    <Tag className="right-4 bottom-6" delay={1}>Kafka · Redis</Tag>
  </Stage>
);

const CloudVisual = () => (
  <Stage>
    <Center>
      <div className="w-full max-w-md">
        <div className="flex justify-center">
          <motion.div animate={{ y: [0, -6, 0] }} transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}>
            <Grad className="h-24 w-24 rounded-[1.75rem] shadow-[0_26px_50px_-18px_rgba(143,71,60,0.8)]"><Cloud size={48} strokeWidth={1.6} /></Grad>
          </motion.div>
        </div>
        <div className="mt-5 flex items-center justify-between gap-1.5">
          {[{ t: 'Build', i: <GitBranch size={15} /> }, { t: 'Test', i: <Check size={15} /> }, { t: 'Containerize', i: <Box size={15} /> }, { t: 'Deploy', i: <Zap size={15} /> }].map((s, i) => (
            <React.Fragment key={s.t}>
              <motion.div {...appear(i)} className="flex flex-col items-center gap-1.5 rounded-xl bg-white px-2.5 py-2.5 text-maroon shadow-[0_18px_36px_-22px_rgba(143,71,60,0.6)] ring-1 ring-black/5">{s.i}<span className="text-[10px] font-semibold text-ink/70">{s.t}</span></motion.div>
              {i < 3 && <span className="h-0.5 flex-1 bg-maroon/30" />}
            </React.Fragment>
          ))}
        </div>
      </div>
    </Center>
    <Tag className="left-4 top-6" delay={0.3}>AWS · Terraform</Tag>
    <Tag className="right-4 bottom-6" delay={1} icon={<Box size={13} className="text-maroon" />}>Docker · Kubernetes</Tag>
  </Stage>
);

const CyberVisual = () => (
  <Stage>
    <Center>
      <div className="relative flex w-full max-w-md items-center justify-center">
        {[0, 1, 2].map((i) => (
          <motion.span key={i} className="absolute h-28 w-28 rounded-full border border-maroon/40" animate={{ scale: [1, 2.4], opacity: [0.6, 0] }} transition={{ duration: 3, repeat: Infinity, delay: i * 1, ease: 'easeOut' }} />
        ))}
        <Grad className="relative h-28 w-28 rounded-[2rem] shadow-[0_30px_60px_-20px_rgba(143,71,60,0.85)]"><ShieldCheck size={56} strokeWidth={1.5} /></Grad>
      </div>
    </Center>
    <div className="absolute inset-x-6 bottom-5 sm:inset-x-10">
      <motion.div {...appear(1)} className="rounded-xl bg-[#131110] p-3 font-mono text-[10px] leading-5 text-emerald-400">
        $ nmap -sV target.lab<br />
        <span className="text-white/60">scanning ports... 3 open</span><br />
        <span className="text-[#E49A8B]">[!] vulnerability found — patch applied</span>
      </motion.div>
    </div>
    <Tag className="left-4 top-6" delay={0.3} icon={<Lock size={13} className="text-maroon" />}>OWASP Top 10</Tag>
    <Tag className="right-4 top-[30%]" delay={1} icon={<Terminal size={13} className="text-maroon" />}>Ethical hacking</Tag>
  </Stage>
);

const DsaVisual = () => {
  const nodes = [
    { x: 160, y: 24, l: '8' }, { x: 90, y: 74, l: '4' }, { x: 230, y: 74, l: '12' },
    { x: 55, y: 124, l: '2' }, { x: 125, y: 124, l: '6' }, { x: 195, y: 124, l: '10' }, { x: 265, y: 124, l: '14' },
  ];
  const edges: [number, number][] = [[0, 1], [0, 2], [1, 3], [1, 4], [2, 5], [2, 6]];
  const path = [0, 1, 4];
  return (
    <Stage>
      <Center>
        <div className="w-full max-w-md rounded-2xl bg-white p-4 shadow-[0_30px_60px_-28px_rgba(143,71,60,0.6)] ring-1 ring-black/5">
          <svg viewBox="0 0 320 150" className="w-full">
            {edges.map(([a, b], i) => <line key={i} x1={nodes[a].x} y1={nodes[a].y} x2={nodes[b].x} y2={nodes[b].y} stroke="#E8D0C6" strokeWidth="2" />)}
            {nodes.map((n, i) => {
              const on = path.includes(i);
              return (
                <g key={i}>
                  <motion.circle cx={n.x} cy={n.y} r="14" fill={on ? '#B45F52' : '#FFF8F1'} stroke="#B45F52" strokeWidth="1.5" animate={on ? { scale: [1, 1.12, 1] } : undefined} transition={{ duration: 1.6, repeat: Infinity, delay: path.indexOf(i) * 0.4 }} style={{ transformOrigin: `${n.x}px ${n.y}px` }} />
                  <text x={n.x} y={n.y + 4} textAnchor="middle" fontSize="11" fontWeight="700" fill={on ? '#fff' : '#8F473C'}>{n.l}</text>
                </g>
              );
            })}
          </svg>
          <div className="mt-1 flex flex-wrap gap-1.5">{['Arrays', 'Trees', 'Graphs', 'DP'].map((t) => <span key={t} className="rounded-full bg-maroon/10 px-2.5 py-1 text-[10px] font-semibold text-maroon">{t}</span>)}</div>
        </div>
      </Center>
      <Tag className="left-4 top-6" delay={0.3}>O(log n)</Tag>
      <Tag className="right-4 bottom-6" delay={1} icon={<Layers size={13} className="text-maroon" />}>System design</Tag>
    </Stage>
  );
};

const UiuxVisual = () => (
  <Stage>
    <Center>
      <div className="relative w-full max-w-md">
        <Win title="Figma — Landing page" className="w-full">
          <div className="grid grid-cols-5 gap-2 p-3">
            <div className="col-span-3 space-y-2">
              <motion.div {...appear(0)} className="rounded-lg border-2 border-dashed border-maroon/50 p-2"><span className="block h-2 w-16 rounded bg-ink/20" /><span className="mt-1.5 block h-6 rounded bg-gradient-to-r from-[#C9695A] to-[#8F473C]" /></motion.div>
              <div className="grid grid-cols-2 gap-2">{[1, 2].map((i) => <motion.span key={i} {...appear(i)} className="block h-10 rounded-lg bg-cream" />)}</div>
            </div>
            <div className="col-span-2 space-y-2">
              <div className="flex gap-1.5">{['#B45F52', '#E49A8B', '#F2B66D', '#1A1A1A'].map((c) => <span key={c} className="h-6 w-6 rounded-full ring-2 ring-white shadow" style={{ background: c }} />)}</div>
              <span className="block rounded bg-ink/[0.06] px-2 py-1 text-[10px] font-semibold text-ink/55">Aa · Plus Jakarta</span>
              <span className="block rounded bg-ink/[0.06] px-2 py-1 text-[10px] font-semibold text-ink/55">Auto layout</span>
            </div>
          </div>
        </Win>
        <motion.div className="absolute right-8 top-16 text-maroon" animate={{ x: [0, -20, 0], y: [0, 14, 0] }} transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}><MousePointer2 size={26} className="fill-maroon" /></motion.div>
      </div>
    </Center>
    <Tag className="left-4 top-6" delay={0.3} icon={<Palette size={13} className="text-maroon" />}>Design systems</Tag>
    <Tag className="right-4 bottom-6" delay={1}>Prototyping</Tag>
  </Stage>
);

const AnalyticsVisual = () => (
  <Stage>
    <Center>
      <div className="w-full max-w-md rounded-2xl bg-white p-4 shadow-[0_30px_60px_-28px_rgba(143,71,60,0.6)] ring-1 ring-black/5">
        <div className="grid grid-cols-3 gap-2">{[{ l: 'Revenue', v: '▲ 24%' }, { l: 'Orders', v: '▲ 12%' }, { l: 'Churn', v: '▼ 3%' }].map((k, i) => <motion.div key={k.l} {...appear(i)} className="rounded-xl bg-cream p-2.5"><p className="text-[10px] text-ink/50">{k.l}</p><p className="text-sm font-semibold text-maroon">{k.v}</p></motion.div>)}</div>
        <div className="mt-3 flex items-end gap-2">{[40, 62, 48, 78, 66, 92, 74].map((h, i) => (<motion.span key={i} className="flex-1 rounded-t-lg bg-gradient-to-t from-[#8F473C] to-[#E49A8B]" initial={{ height: 0 }} animate={{ height: h * 0.9 }} transition={{ delay: 0.5 + i * 0.09, duration: 0.7 }} />))}</div>
        <div className="mt-2 flex justify-between text-[9px] text-ink/40">{['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d) => <span key={d}>{d}</span>)}</div>
      </div>
    </Center>
    <Tag className="left-4 top-6" delay={0.3} icon={<BarChart3 size={13} className="text-maroon" />}>Power BI</Tag>
    <Tag className="right-4 bottom-6" delay={1}>SQL · Python</Tag>
  </Stage>
);

export const COURSE_VISUALS: Record<string, React.FC> = {
  'frontend-web': FrontendVisual,
  'backend-web': BackendVisual,
  'database-systems': DatabaseVisual,
  'fullstack-web': FullstackVisual,
  'python-ai': AiVisual,
  'java-fullstack': JavaVisual,
  'cloud-devops': CloudVisual,
  'cyber-security': CyberVisual,
  'dsa-system-design': DsaVisual,
  'ui-ux-design': UiuxVisual,
  'data-analytics': AnalyticsVisual,
};
