import { useState } from 'react';
import { ChevronDown, HelpCircle, MapPin, Globe, Clock, ArrowRight } from 'lucide-react';
import { INSTITUTE_FAQS, FAQItem } from '../services/seoService';
import { INSTITUTE_INFO } from '../data/instituteData';

interface FAQSectionProps {
  onOpenApplyModal: () => void;
}

export default function FAQSection({ onOpenApplyModal }: FAQSectionProps) {
  const [openId, setOpenId] = useState<string>(INSTITUTE_FAQS[0]?.id || 'faq-1');
  const [selectedCategory, setSelectedCategory] = useState<'All' | FAQItem['category']>('All');

  const categories: Array<'All' | FAQItem['category']> = [
    'All',
    'Admissions',
    'Courses & Fees',
    'Online & Campus',
    'Certification & Careers'
  ];

  const visibleFaqs =
    selectedCategory === 'All'
      ? INSTITUTE_FAQS
      : INSTITUTE_FAQS.filter((item) => item.category === selectedCategory);

  return (
    <section
      id="faq"
      aria-labelledby="faq-heading"
      className="py-20 relative bg-[#020712] border-t border-slate-900 overflow-hidden"
    >
      <div className="absolute top-1/2 left-1/4 w-80 h-80 bg-cyan-600/10 rounded-full blur-[130px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Side: Local GEO Campus & Quick Facts Card */}
          <div className="lg:col-span-4 space-y-5 text-left">
            <div>
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-cyan-400">
                <HelpCircle className="w-3.5 h-3.5" />
                <span>QUICK ANSWERS & CAMPUS INFO</span>
              </span>
              <h2
                id="faq-heading"
                className="text-2xl sm:text-3xl font-extrabold text-white font-display mt-1"
              >
                Frequently Asked Questions
              </h2>
              <p className="text-sm text-slate-400 mt-2 leading-relaxed">
                Clear answers about admissions, AI & Web course fees, Nankana Sahib campus labs, live Zoom batches, and verified certificates.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-gradient-to-br from-[#07172c] to-[#040e1e] border border-cyan-500/25 space-y-3.5 text-xs">
              <h3 className="font-bold text-white text-sm flex items-center gap-2">
                <MapPin className="w-4 h-4 text-amber-400 shrink-0" />
                <span>Nankana Sahib Campus & Online Worldwide</span>
              </h3>

              <div className="space-y-2 text-slate-300">
                <p className="flex items-start gap-2">
                  <MapPin className="w-3.5 h-3.5 text-cyan-400 shrink-0 mt-0.5" />
                  <span>{INSTITUTE_INFO.address}</span>
                </p>
                <p className="flex items-start gap-2">
                  <Globe className="w-3.5 h-3.5 text-cyan-400 shrink-0 mt-0.5" />
                  <span>Serving Nankana Sahib, Lahore, Sheikhupura, Faisalabad & Online Live globally</span>
                </p>
                <p className="flex items-start gap-2">
                  <Clock className="w-3.5 h-3.5 text-cyan-400 shrink-0 mt-0.5" />
                  <span>Mon – Sat · 09:00 AM to 09:30 PM (Morning, Evening, Night & Weekend Batches)</span>
                </p>
              </div>

              <button
                type="button"
                onClick={onOpenApplyModal}
                className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-amber-400 to-yellow-400 hover:from-amber-300 hover:to-yellow-300 text-slate-950 font-bold text-xs inline-flex items-center justify-center gap-1.5 transition-all cursor-pointer shadow-md"
              >
                <span>Ask Advisor or Apply Online</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Right Side: Semantic AEO Accordion */}
          <div className="lg:col-span-8 space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                    selectedCategory === cat
                      ? 'bg-cyan-500 text-slate-950 font-bold shadow-sm'
                      : 'bg-[#071328] border border-slate-800 text-slate-300 hover:border-cyan-500/40'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="space-y-3">
              {visibleFaqs.map((faq) => {
                const isOpen = openId === faq.id;
                return (
                  <article
                    key={faq.id}
                    className={`rounded-2xl border transition-all text-left ${
                      isOpen
                        ? 'bg-[#07172c] border-cyan-400/50 shadow-[0_0_20px_rgba(6,182,212,0.12)]'
                        : 'bg-[#050f20] border-slate-800/90 hover:border-slate-700'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => setOpenId(isOpen ? '' : faq.id)}
                      aria-expanded={isOpen}
                      className="w-full p-4 sm:p-5 flex items-center justify-between gap-4 text-left cursor-pointer"
                    >
                      <div className="space-y-1">
                        <span className="text-[10px] font-mono uppercase tracking-wider text-cyan-400 block">
                          {faq.category}
                        </span>
                        <h3 className="text-sm sm:text-base font-bold text-white leading-snug">
                          {faq.question}
                        </h3>
                      </div>
                      <ChevronDown
                        className={`w-5 h-5 text-cyan-400 shrink-0 transition-transform duration-200 ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                      />
                    </button>

                    {isOpen && (
                      <div className="px-4 sm:px-5 pb-5 pt-1 text-xs sm:text-sm text-slate-300 leading-relaxed border-t border-slate-800/70">
                        <p>{faq.answer}</p>
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
