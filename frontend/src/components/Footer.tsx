import React from 'react';
import { SmartLink as Link } from './SmartLink';
import { Instagram, Linkedin, Facebook, Youtube, Phone, Mail, MapPin, Clock, ArrowUpRight } from 'lucide-react';
import { LOGO, EDUTECH_URL } from '../constants';

const PHONE_DISPLAY = '+91 76758 52618';
const PHONE_LINK = '+917675852618';
const EMAIL = 'reachus@ascendmedialabs.com';
// Opens a Gmail compose window addressed to us
const GMAIL_URL = `https://mail.google.com/mail/?view=cm&fs=1&to=${EMAIL}`;
const INSTAGRAM_URL = 'https://www.instagram.com/ascend_media_labs?igsh=aTk0cmU4NzV5N21l';
// An icon whose URL is empty still shows but is not clickable (no fake links)
const LINKEDIN_URL = 'https://www.linkedin.com/company/ascend-media-labs/';
const FACEBOOK_URL = 'https://www.facebook.com/share/1FKd6s98qY/';
const YOUTUBE_URL = 'https://www.youtube.com/@CodewithAscendMediaLabs';
const WHATSAPP_URL = `https://wa.me/${PHONE_LINK.replace('+', '')}?text=${encodeURIComponent('Hi Ascend Media Labs, I would like to discuss a project.')}`;

// WhatsApp glyph: speech bubble with a handset inside (lucide has no brand icon for it)
const WhatsAppIcon = ({ size = 20 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z" />
    <g transform="translate(7.2 7.2) scale(0.4)">
      <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z" fill="currentColor" strokeWidth="2.4" />
    </g>
  </svg>
);

// Each icon keeps its original brand colour
const socials = [
  { label: 'Instagram', href: INSTAGRAM_URL, icon: <Instagram size={19} />, external: true, bg: 'bg-[linear-gradient(45deg,#FEDA75_0%,#FA7E1E_25%,#D62976_50%,#962FBF_75%,#4F5BD5_100%)]', glow: 'hover:shadow-[0_8px_24px_-6px_rgba(214,41,118,0.65)]' },
  { label: 'WhatsApp', href: WHATSAPP_URL, icon: <WhatsAppIcon size={21} />, external: true, bg: 'bg-[#25D366]', glow: 'hover:shadow-[0_8px_24px_-6px_rgba(37,211,102,0.65)]' },
  { label: 'LinkedIn', href: LINKEDIN_URL, icon: <Linkedin size={19} />, external: true, bg: 'bg-[#0A66C2]', glow: 'hover:shadow-[0_8px_24px_-6px_rgba(10,102,194,0.65)]' },
  { label: 'Facebook', href: FACEBOOK_URL, icon: <Facebook size={19} />, external: true, bg: 'bg-[#1877F2]', glow: 'hover:shadow-[0_8px_24px_-6px_rgba(24,119,242,0.65)]' },
  { label: 'YouTube', href: YOUTUBE_URL, icon: <Youtube size={20} />, external: true, bg: 'bg-[#FF0000]', glow: 'hover:shadow-[0_8px_24px_-6px_rgba(255,0,0,0.6)]' },
  { label: 'Email us', href: GMAIL_URL, icon: <Mail size={19} />, external: true, bg: 'bg-[#EA4335]', glow: 'hover:shadow-[0_8px_24px_-6px_rgba(234,67,53,0.65)]' },
];

const expertise = [
  'Web Development',
  'Digital Marketing',
  'SEO Marketing',
  'Image & Video Editing',
  'UI/UX Branding',
  'Android & iOS Apps',
];

const navigation = [
  { name: 'Home', path: '/' },
  { name: 'Services', path: '/services' },
  { name: 'Edutech Courses', path: EDUTECH_URL },
  { name: 'Portfolio', path: '/portfolio' },
  { name: 'About Us', path: '/about' },
  { name: 'Contact', path: '/contact' },
];

const tile = 'rounded-[1.4rem] border border-white/10 bg-white/[0.04] p-5 md:p-6';
const tileTitle = "flex items-center gap-2 text-xs uppercase tracking-[0.2em] font-bold text-white mb-4 before:content-[''] before:h-1.5 before:w-1.5 before:rounded-full before:bg-[#E49A8B]";

// Link with an arrow that slides in on hover
const FooterLink = ({ to, children }: { to: string; children: React.ReactNode }) => {
  const cls = "group inline-flex items-center gap-1 whitespace-nowrap text-sm text-white/75 hover:text-white transition-colors duration-200";
  const inner = (
    <>
      {children}
      <ArrowUpRight size={12} className="text-[#E49A8B] opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-200" />
    </>
  );
  return /^https?:\/\//.test(to) ? (
    <a href={to} target="_blank" rel="noopener noreferrer" className={cls}>{inner}</a>
  ) : (
    <Link to={to} className={cls}>{inner}</Link>
  );
};

const contactRows = [
  { icon: Mail, text: EMAIL, href: GMAIL_URL, external: true },
  { icon: Phone, text: PHONE_DISPLAY, href: `tel:${PHONE_LINK}`, external: false },
  { icon: MapPin, text: 'Visakhapatnam, Andhra Pradesh', href: undefined, external: false },
  { icon: Clock, text: 'Mon – Sat, 9:00 AM – 7:00 PM', href: undefined, external: false },
];

const Footer = () => {
  return (
    <footer className="px-3 md:px-6 pb-3 md:pb-5 pt-4 md:pt-6">
      <div className="relative overflow-hidden rounded-[1.75rem] md:rounded-[2rem] bg-[#131110] text-white p-2.5 md:p-3">
        <div className="absolute -top-32 right-0 h-80 w-80 rounded-full bg-maroon/20 blur-[110px] pointer-events-none" />

        {/* Bento grid */}
        <div className="relative grid grid-cols-1 lg:grid-cols-12 gap-2.5 md:gap-3">
          {/* Brand + CTA */}
          <div className="lg:col-span-5 relative overflow-hidden rounded-[1.4rem] border border-white/10 bg-gradient-to-br from-white/[0.08] to-white/[0.02] p-6 md:p-7 flex flex-col justify-between gap-6">
            <div className="absolute -top-24 -left-16 h-56 w-56 rounded-full bg-maroon/30 blur-[80px] pointer-events-none" />
            <div className="relative">
              <Link to="/" className="inline-flex items-center gap-4">
                <img src={LOGO} alt="Ascend Media Labs - Web Development Agency & Digital Marketing Services" className="h-[4.5rem] md:h-24 w-auto object-contain" />
                <span className="text-2xl md:text-[1.75rem] font-semibold tracking-tight leading-none">
                  Ascend <span className="italic font-medium text-[#E49A8B]">Media Labs</span>
                </span>
              </Link>
              <p className="mt-5 max-w-sm text-sm leading-relaxed text-white/65">
                Web development, digital marketing, mobile apps and SEO for modern brands.
              </p>
            </div>

            <div className="relative flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-5">
              <p className="text-base font-semibold tracking-tight text-white">Have a project in mind?</p>
              <Link
                to="/contact"
                className="group inline-flex items-center gap-2 rounded-full bg-maroon pl-5 pr-1.5 py-1.5 text-sm font-semibold text-white hover:bg-white hover:text-ink transition-colors duration-300"
              >
                Start a project
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-maroon">
                  <ArrowUpRight size={15} className="group-hover:rotate-45 transition-transform duration-300" />
                </span>
              </Link>
            </div>
          </div>

          {/* Links */}
          <div className={`lg:col-span-4 ${tile}`}>
            <div className="grid grid-cols-2 gap-5">
              <div>
                <h4 className={tileTitle}>Explore</h4>
                <ul className="flex flex-col gap-2.5">
                  {navigation.map((item) => (
                    <li key={item.path}><FooterLink to={item.path}>{item.name}</FooterLink></li>
                  ))}
                </ul>
              </div>
              <div>
                <h4 className={tileTitle}>Services</h4>
                <ul className="flex flex-col gap-2.5">
                  {expertise.map((item) => (
                    <li key={item}><FooterLink to="/services">{item}</FooterLink></li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          {/* Contact + socials */}
          <div className={`lg:col-span-3 flex flex-col justify-between gap-5 ${tile}`}>
            <div>
              <h4 className={tileTitle}>Contact</h4>
              <ul className="flex flex-col gap-3">
                {contactRows.map(({ icon: Icon, text, href, external }) => {
                  const inner = (
                    <>
                      <Icon size={15} className="text-[#E49A8B] mt-0.5 shrink-0" />
                      <span className="break-all">{text}</span>
                    </>
                  );
                  const cls = 'flex items-start gap-2.5 text-sm text-white/75';
                  return (
                    <li key={text}>
                      {href ? (
                        <a href={href} {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})} className={`${cls} hover:text-white transition-colors`}>{inner}</a>
                      ) : (
                        <div className={cls}>{inner}</div>
                      )}
                    </li>
                  );
                })}
              </ul>
            </div>
            <div className="flex flex-wrap gap-2.5">
              {socials.map(({ label, href, icon, external, bg, glow }) => {
                const cls = `w-9 h-9 rounded-lg ${bg} ${glow} flex items-center justify-center text-white hover:-translate-y-0.5 transition-all duration-300`;
                if (!href) return <span key={label} title={label} aria-label={label} className={cls}>{icon}</span>;
                return (
                  <a key={label} href={href} aria-label={label} title={label} {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})} className={cls}>
                    {icon}
                  </a>
                );
              })}
            </div>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="relative flex flex-col sm:flex-row items-center justify-between gap-2 px-3 md:px-4 pt-3.5 pb-1">
          <p className="text-xs text-white/40">© {new Date().getFullYear()} Ascend Media Labs. All rights reserved.</p>
          <p className="text-xs text-white/40">Web Development · SEO · Apps · Edutech</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
