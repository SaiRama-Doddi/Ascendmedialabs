import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

type Props = {
  eyebrow: string;
  title: React.ReactNode;
  subtitle?: string;
  action?: { label: string; to: string };
  /** Use on dark / maroon backgrounds */
  light?: boolean;
  className?: string;
};

// One heading style for every section: small label, clear title, short supporting line; always left-aligned.
const SectionHeader = ({ eyebrow, title, subtitle, action, light = false, className = 'mb-10 md:mb-12' }: Props) => (
  <div className={`flex flex-col md:flex-row md:items-end md:justify-between gap-5 ${className}`}>
    <div className="min-w-0">
      <p className={`mb-3 flex items-center gap-3 text-xs uppercase tracking-[0.25em] font-semibold ${light ? 'text-[#FDFBD4]' : 'text-maroon'}`}>
        <span className={`h-px w-8 ${light ? 'bg-[#FDFBD4]/60' : 'bg-maroon/50'}`} />
        {eyebrow}
      </p>
      <h2 className={`text-2xl sm:text-3xl md:text-4xl lg:text-[1.7rem] xl:text-4xl 2xl:text-[2.5rem] font-semibold tracking-tight leading-[1.15] lg:whitespace-nowrap ${light ? 'text-white' : 'text-ink'}`}>
        {title}
      </h2>
      {subtitle && (
        <p className={`mt-3 text-sm md:text-[15px] leading-relaxed max-w-xl ${light ? 'text-white/70' : 'text-ink/60'}`}>{subtitle}</p>
      )}
    </div>

    {action && (
      <Link
        to={action.to}
        className={`group inline-flex items-center gap-2 self-start md:self-auto shrink-0 rounded-full border px-5 py-2.5 text-sm font-semibold transition-all duration-300 ${
          light
            ? 'border-white/30 text-white hover:bg-white hover:text-maroon'
            : 'border-ink/15 text-ink hover:border-maroon hover:bg-maroon hover:text-white'
        }`}
      >
        {action.label}
        <ArrowRight size={15} className="group-hover:translate-x-1 transition-transform" />
      </Link>
    )}
  </div>
);

export default SectionHeader;
