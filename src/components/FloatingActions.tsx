import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { FaWhatsapp } from 'react-icons/fa';
import { Phone, ArrowUp } from 'lucide-react';

const PHONE = '+917675852618';
const WHATSAPP_URL = `https://wa.me/${PHONE.replace('+', '')}?text=${encodeURIComponent(
  'Hi, would you like to know more about the services for Ascend Media Labs?'
)}`;

// Label that slides out on hover
const Tip = ({ children }: { children: React.ReactNode }) => (
  <span className="pointer-events-none absolute right-full mr-3 top-1/2 -translate-y-1/2 translate-x-2 whitespace-nowrap rounded-lg bg-ink px-3 py-1.5 text-xs font-medium text-white opacity-0 shadow-lg transition-all duration-200 group-hover:translate-x-0 group-hover:opacity-100">
    {children}
  </span>
);

const FloatingActions = () => {
  const [showTop, setShowTop] = useState(false);

  useEffect(() => {
    const onScroll = () => setShowTop(window.scrollY > 500);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <div className="fixed bottom-5 right-5 md:bottom-8 md:right-8 z-50 flex flex-col items-end gap-3">
      {/* Back to top: only after scrolling */}
      <AnimatePresence>
        {showTop && (
          <motion.button
            initial={{ opacity: 0, y: 10, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.9 }}
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            aria-label="Back to top"
            className="group relative h-11 w-11 rounded-full bg-white/90 backdrop-blur-md border border-ink/10 text-ink shadow-[0_10px_30px_-10px_rgba(26,26,26,0.35)] flex items-center justify-center hover:bg-ink hover:text-white transition-colors duration-300 cursor-pointer"
          >
            <ArrowUp size={18} />
            <Tip>Back to top</Tip>
          </motion.button>
        )}
      </AnimatePresence>

      {/* Call */}
      <a
        href={`tel:${PHONE}`}
        aria-label="Call us"
        className="group relative h-12 w-12 rounded-full bg-white border border-ink/10 text-maroon shadow-[0_12px_30px_-10px_rgba(26,26,26,0.4)] flex items-center justify-center hover:bg-maroon hover:text-white hover:-translate-y-0.5 transition-all duration-300"
      >
        <Phone size={19} />
        <Tip>Call +91 76758 52618</Tip>
      </a>

      {/* WhatsApp (primary action) */}
      <a
        href={WHATSAPP_URL}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat on WhatsApp"
        className="group relative h-14 w-14 rounded-full bg-[#25D366] text-white shadow-[0_14px_34px_-10px_rgba(37,211,102,0.8)] flex items-center justify-center hover:-translate-y-0.5 hover:scale-105 transition-all duration-300"
      >
        <span className="absolute inset-0 rounded-full bg-[#25D366] opacity-40 animate-ping [animation-duration:2.8s]" aria-hidden="true" />
        <FaWhatsapp size={28} className="relative" />
        <Tip>Chat on WhatsApp</Tip>
      </a>
    </div>
  );
};

export default FloatingActions;
