import React, { useState, useEffect } from 'react';
import { Link as RouterLink, useLocation } from 'react-router-dom';
import { SmartLink as Link } from './SmartLink';
import { Menu, X, ArrowUpRight, ChevronDown, ArrowRight } from 'lucide-react';
import { motion, AnimatePresence, useScroll, useSpring } from 'motion/react';
import { LOGO, EDUTECH_URL, IS_EDUTECH_HOST } from '../constants';
import { SERVICE_DETAILS } from '../data/serviceDetails';
import { SERVICE_ICONS } from '../pages/ServiceDetail';

const navLinks: { name: string; path: string; external?: boolean }[] = [
  { name: 'Home', path: '/' },
  { name: 'Services', path: '/services' },
  { name: 'Edutech', path: EDUTECH_URL, external: true },
  { name: 'Portfolio', path: '/portfolio' },
  { name: 'About', path: '/about' },
  { name: 'Contact', path: '/contact' },
];

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [hoveredPath, setHoveredPath] = useState<string | null>(null);
  const [servicesOpen, setServicesOpen] = useState(false);
  const [mobileServices, setMobileServices] = useState(false);
  const location = useLocation();
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 30, restDelta: 0.001 });

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    setIsOpen(false);
    setServicesOpen(false);
    setMobileServices(false);
  }, [location.pathname]);

  return (
    <header className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${scrolled ? 'pt-2.5' : 'pt-4'}`}>
      <div className="max-w-7xl mx-auto px-6 md:px-12">
        {/* Floating dark glass island */}
        <nav
          className={`relative rounded-full bg-white/35 backdrop-blur-2xl backdrop-saturate-150 border border-white/70 ring-1 ring-ink/5 shadow-[0_8px_32px_-8px_rgba(26,26,26,0.18),inset_0_1px_0_rgba(255,255,255,0.8)] flex items-center justify-between transition-all duration-500 pl-3 pr-2 ${
            scrolled ? 'py-1.5' : 'py-2'
          }`}
        >
          {/* top highlight */}
          <span className="pointer-events-none absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-white to-transparent" />

          {/* Brand */}
          <Link to="/" className="relative flex items-center gap-3.5 group pr-3" aria-label="Ascend Media Labs home">
            <img
              src={LOGO}
              alt="Ascend Media Labs - Web Development Agency & Digital Marketing Services"
              className={`w-auto object-contain transition-all duration-500 group-hover:scale-105 ${scrolled ? 'h-12 md:h-14' : 'h-14 md:h-[4.5rem]'}`}
            />
            <span className={`font-semibold text-ink tracking-tight leading-none whitespace-nowrap transition-all duration-500 ${scrolled ? 'text-xl md:text-[1.4rem]' : 'text-xl md:text-2xl'}`}>
              Ascend <span className="text-maroon italic font-medium">Media Labs</span>
            </span>
          </Link>

          {/* Desktop links */}
          <div className="hidden md:flex items-center gap-0.5 relative" onMouseLeave={() => setHoveredPath(null)}>
            {navLinks.map((link) => {
              const isServices = link.path === '/services';
              const onEdutechHome = IS_EDUTECH_HOST && location.pathname === '/';
              const isActive = onEdutechHome ? link.path === EDUTECH_URL : isServices ? location.pathname.startsWith('/services') : location.pathname === link.path;
              const highlighted = hoveredPath ? hoveredPath === link.path : isActive;
              // On the edutech subdomain the Edutech link just stays here (same tab)
              const edutechHere = IS_EDUTECH_HOST && link.external;
              const LinkTag: any = edutechHere ? RouterLink : link.external ? 'a' : Link;
              const linkProps = edutechHere ? { to: '/' } : link.external ? { href: link.path, target: '_blank', rel: 'noopener noreferrer' } : { to: link.path };
              const linkEl = (
                <LinkTag
                  {...linkProps}
                  onMouseEnter={() => setHoveredPath(link.path)}
                  className={`relative px-4 py-2 text-[14.5px] font-medium rounded-full transition-colors duration-300 inline-flex items-center gap-1 ${
                    isActive || highlighted ? 'text-ink' : 'text-ink/60'
                  }`}
                >
                  {highlighted && (
                    <motion.span
                      layoutId="navPill"
                      className="absolute inset-0 rounded-full bg-white/70 ring-1 ring-white shadow-[0_4px_14px_-6px_rgba(26,26,26,0.2)]"
                      transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                    />
                  )}
                  <span className="relative">{link.name}</span>
                  {isServices && <ChevronDown size={14} className={`relative transition-transform duration-300 ${servicesOpen ? 'rotate-180' : ''}`} />}
                  {isActive && (
                    <span className="absolute left-1/2 -translate-x-1/2 bottom-0.5 h-[3px] w-[3px] rounded-full bg-maroon shadow-[0_0_8px_2px_rgba(180,95,82,0.5)]" />
                  )}
                </LinkTag>
              );
              if (!isServices) return <React.Fragment key={link.name}>{linkEl}</React.Fragment>;
              return (
                <div
                  key={link.name}
                  className="relative"
                  onMouseEnter={() => setServicesOpen(true)}
                  onMouseLeave={() => setServicesOpen(false)}
                >
                  {linkEl}
                  <AnimatePresence>
                    {servicesOpen && (
                      <motion.div
                        initial={{ opacity: 0, y: 8, scale: 0.98 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 8, scale: 0.98 }}
                        transition={{ duration: 0.2 }}
                        className="absolute left-1/2 top-full z-50 -translate-x-1/2 pt-5"
                      >
                        <div className="w-[640px] rounded-3xl border border-ink/10 bg-white p-3 shadow-[0_40px_80px_-20px_rgba(26,26,26,0.4)]">
                          <div className="grid grid-cols-2 gap-1.5">
                            {SERVICE_DETAILS.map((s) => {
                              const SIcon = SERVICE_ICONS[s.id];
                              const active = location.pathname === `/services/${s.slug}`;
                              return (
                                <Link
                                  key={s.id}
                                  to={`/services/${s.slug}`}
                                  className={`group flex items-center gap-3 rounded-2xl p-3 transition-colors ${active ? 'bg-[#FFF1E8]' : 'hover:bg-[#FFF8F1]'}`}
                                >
                                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#FFF1E8] text-maroon transition-all duration-300 group-hover:bg-gradient-to-br group-hover:from-[#C9695A] group-hover:to-[#8F473C] group-hover:text-white">
                                    {SIcon && <SIcon size={20} />}
                                  </span>
                                  <span className="min-w-0">
                                    <span className="block text-[14.5px] font-semibold text-ink">{s.navLabel}</span>
                                    <span className="block text-[12.5px] text-ink/55 truncate">{s.navHint}</span>
                                  </span>
                                </Link>
                              );
                            })}
                            <Link to="/services" className="group col-span-1 flex items-center justify-between rounded-2xl bg-[#131110] p-3 px-4 text-white">
                              <span className="text-[14px] font-semibold">View all services</span>
                              <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" />
                            </Link>
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>

          {/* CTA */}
          <div className="hidden md:block">
            <Link
              to="/contact"
              className="group inline-flex items-center gap-2.5 pl-5 pr-1.5 py-1.5 rounded-full bg-gradient-to-br from-[#C9695A] to-[#8F473C] text-white text-sm font-semibold shadow-[0_8px_22px_-8px_rgba(201,105,90,0.9)] hover:shadow-[0_12px_28px_-8px_rgba(201,105,90,1)] transition-all duration-300"
            >
              Enquiry Now
              <span className="w-8 h-8 rounded-full bg-white text-maroon flex items-center justify-center group-hover:rotate-45 transition-transform duration-300">
                <ArrowUpRight size={16} />
              </span>
            </Link>
          </div>

          {/* Mobile toggle */}
          <button
            className="md:hidden w-10 h-10 rounded-full bg-white/60 border border-white/80 flex items-center justify-center text-ink"
            onClick={() => setIsOpen(!isOpen)}
            aria-label={isOpen ? 'Close menu' : 'Open menu'}
          >
            {isOpen ? <X size={20} /> : <Menu size={20} />}
          </button>

          {/* Scroll progress along the bottom edge */}
          <motion.span
            className="absolute bottom-0 left-6 right-6 h-[2px] origin-left bg-gradient-to-r from-transparent via-maroon to-transparent"
            style={{ scaleX: progress, opacity: scrolled ? 1 : 0 }}
          />
        </nav>

        {/* Mobile menu */}
        <AnimatePresence>
          {isOpen && (
            <motion.div
              initial={{ opacity: 0, y: -10, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.98 }}
              className="md:hidden mt-3 rounded-3xl bg-white/70 backdrop-blur-2xl backdrop-saturate-150 border border-white/80 shadow-[0_30px_60px_-20px_rgba(26,26,26,0.3)] p-3"
            >
              <div className="flex flex-col">
                {navLinks.map((link) => {
                  const isServices = link.path === '/services';
                  const onEdutechHome = IS_EDUTECH_HOST && location.pathname === '/';
              const isActive = onEdutechHome ? link.path === EDUTECH_URL : isServices ? location.pathname.startsWith('/services') : location.pathname === link.path;
                  if (isServices) {
                    return (
                      <div key={link.name}>
                        <button
                          type="button"
                          onClick={() => setMobileServices((v) => !v)}
                          className={`w-full px-4 py-3 rounded-2xl text-base font-medium flex items-center justify-between ${isActive ? 'bg-white/80 text-ink shadow-sm' : 'text-ink/65'}`}
                        >
                          {link.name}
                          <ChevronDown size={18} className={`transition-transform ${mobileServices ? 'rotate-180' : ''}`} />
                        </button>
                        {mobileServices && (
                          <div className="ml-3 mt-1 mb-1 flex flex-col border-l border-maroon/20 pl-3">
                            {SERVICE_DETAILS.map((s) => (
                              <Link key={s.id} to={`/services/${s.slug}`} className="px-3 py-2.5 rounded-xl text-[15px] text-ink/70">
                                {s.navLabel}
                              </Link>
                            ))}
                            <Link to="/services" className="px-3 py-2.5 rounded-xl text-[15px] font-semibold text-maroon">View all services</Link>
                          </div>
                        )}
                      </div>
                    );
                  }
                  const edutechHere = IS_EDUTECH_HOST && link.external;
                  const MTag: any = edutechHere ? RouterLink : link.external ? 'a' : Link;
                  const mProps = edutechHere ? { to: '/' } : link.external ? { href: link.path, target: '_blank', rel: 'noopener noreferrer' } : { to: link.path };
                  return (
                    <MTag
                      key={link.name}
                      {...mProps}
                      className={`px-4 py-3 rounded-2xl text-base font-medium flex items-center justify-between ${
                        isActive ? 'bg-white/80 text-ink shadow-sm' : 'text-ink/65'
                      }`}
                    >
                      {link.name}
                      {link.external && !edutechHere ? <ArrowUpRight size={16} className="text-ink/40" /> : isActive && <span className="h-1.5 w-1.5 rounded-full bg-maroon" />}
                    </MTag>
                  );
                })}
                <Link
                  to="/contact"
                  className="mt-2 bg-gradient-to-br from-[#C9695A] to-[#8F473C] text-white px-6 py-3.5 rounded-2xl text-sm font-semibold text-center"
                >
                  Enquiry Now
                </Link>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </header>
  );
};

export default Navbar;
