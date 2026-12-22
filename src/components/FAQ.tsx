import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Plus } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

const FAQS = [
  {
    q: 'What services does Ascend Media Labs offer?',
    a: 'We build websites and Android & iOS apps, run SEO and performance marketing, design UI/UX and branding, edit images and videos, and deliver Edutech solutions for institutions.',
  },
  {
    q: 'How long does it take to build a website?',
    a: 'A typical business website is live in 1–3 weeks. Larger custom projects such as web apps or e-commerce stores take 4–8 weeks, depending on features and how quickly feedback comes in.',
  },
  {
    q: 'How much does a website cost?',
    a: 'Our websites start from ₹4,995. The final price depends on the number of pages, design complexity and features. We share a clear, fixed quote before any work begins.',
  },
  {
    q: 'Will my website work well on mobile and rank on Google?',
    a: 'Yes. Every site is fully mobile-responsive, fast-loading and built with SEO best practices, so it is ready to be found on Google from day one.',
  },
  {
    q: 'Do you provide support after the project is delivered?',
    a: 'Absolutely. We offer post-launch support, maintenance and updates, and we are always available on WhatsApp if you need help.',
  },
  {
    q: 'How do we get started?',
    a: 'Send us an enquiry or message us on WhatsApp. We will understand your goals, share a proposal and timeline, and start building once you approve.',
  },
];

const FAQ = () => {
  const [open, setOpen] = useState<number | null>(0);

  return (
    <section className="bg-white">
      <div className="section-padding">
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-14 items-start">
          {/* Left: heading + help card */}
          <div className="lg:col-span-5 lg:sticky lg:top-32">
            <p className="mb-3 flex items-center gap-3 text-xs uppercase tracking-[0.25em] font-semibold text-maroon">
              <span className="h-px w-8 bg-maroon/50" />
              FAQ
            </p>
            <h2 className="text-3xl md:text-4xl xl:text-[2.5rem] font-semibold tracking-tight leading-[1.15] text-ink">
              Frequently asked questions
            </h2>
            <p className="mt-3 text-sm md:text-[15px] leading-relaxed text-ink/60 max-w-md">
              Quick answers to what clients ask us most.
            </p>

            <div className="mt-8 rounded-[1.5rem] bg-[#131110] p-6 md:p-7 text-white relative overflow-hidden">
              <div className="pointer-events-none absolute -top-16 -right-16 h-48 w-48 rounded-full bg-maroon/40 blur-3xl" />
              <p className="relative text-lg md:text-xl font-semibold">Still have questions?</p>
              <p className="relative mt-2 text-sm text-white/70 leading-relaxed">
                Tell us about your project and we will get back to you with a clear plan and quote.
              </p>
              <Link
                to="/contact"
                className="relative mt-5 inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#C9695A] to-[#8F473C] px-5 py-2.5 text-sm font-semibold text-white"
              >
                Contact us <ArrowRight size={16} />
              </Link>
            </div>
          </div>

          {/* Right: accordion */}
          <div className="lg:col-span-7 grid gap-3">
          {FAQS.map((item, i) => {
            const isOpen = open === i;
            return (
              <div
                key={item.q}
                className={`rounded-2xl border transition-colors duration-300 ${
                  isOpen ? 'border-maroon/30 bg-[#FFF8F1]' : 'border-ink/10 bg-white hover:border-maroon/30'
                }`}
              >
                <button
                  type="button"
                  onClick={() => setOpen(isOpen ? null : i)}
                  aria-expanded={isOpen}
                  className="flex w-full items-center justify-between gap-4 px-5 md:px-6 py-4 md:py-5 text-left"
                >
                  <span className="text-[15px] md:text-base font-semibold text-ink">{item.q}</span>
                  <span
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full transition-all duration-300 ${
                      isOpen ? 'bg-maroon text-white rotate-45' : 'bg-ink/5 text-ink'
                    }`}
                  >
                    <Plus size={16} />
                  </span>
                </button>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.3, ease: 'easeInOut' }}
                      className="overflow-hidden"
                    >
                      <p className="px-5 md:px-6 pb-5 text-sm md:text-[15px] leading-relaxed text-ink/65">{item.a}</p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
          </div>
        </div>
      </div>
    </section>
  );
};

export default FAQ;
