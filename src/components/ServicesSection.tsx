import { useState, useEffect, useMemo } from 'react';
import {
  Bot,
  Cpu,
  Headphones,
  MessageCircle,
  Workflow,
  Globe,
  Smartphone,
  Share2,
  Video,
  Megaphone,
  Check,
  ArrowUpRight,
  Clock,
  X,
  Send,
  CheckCircle2,
  Briefcase
} from 'lucide-react';
import { ServiceItem, ServiceCategory, ServicesSectionContent } from '../types';
import { websiteStore } from '../services/websiteStore';
import { INSTITUTE_INFO } from '../data/instituteData';
import TiltCard from './TiltCard';

const ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  Bot,
  Cpu,
  Headphones,
  MessageCircle,
  Workflow,
  Globe,
  Smartphone,
  Share2,
  Video,
  Megaphone,
  Briefcase
};

const CATEGORY_ACCENT: Record<
  ServiceCategory,
  { iconBox: string; eyebrow: string; hoverBorder: string; actionText: string }
> = {
  'ai-bots': {
    iconBox: 'bg-cyan-500/12 border-cyan-500/30 text-cyan-300',
    eyebrow: 'text-cyan-400',
    hoverBorder: 'hover:border-cyan-400/55',
    actionText: 'text-cyan-300 group-hover:text-amber-300'
  },
  automation: {
    iconBox: 'bg-emerald-500/12 border-emerald-500/30 text-emerald-300',
    eyebrow: 'text-emerald-400',
    hoverBorder: 'hover:border-emerald-400/55',
    actionText: 'text-emerald-300 group-hover:text-amber-300'
  },
  'web-apps': {
    iconBox: 'bg-blue-500/12 border-blue-500/30 text-blue-300',
    eyebrow: 'text-blue-400',
    hoverBorder: 'hover:border-blue-400/55',
    actionText: 'text-blue-300 group-hover:text-amber-300'
  },
  'growth-ads': {
    iconBox: 'bg-amber-500/12 border-amber-500/30 text-amber-300',
    eyebrow: 'text-amber-400',
    hoverBorder: 'hover:border-amber-400/55',
    actionText: 'text-amber-300 group-hover:text-cyan-300'
  }
};

export default function ServicesSection() {
  const [content, setContent] = useState<ServicesSectionContent>(() =>
    websiteStore.getServicesSection()
  );
  const [activeCategory, setActiveCategory] = useState<'all' | ServiceCategory>('all');
  const [selectedService, setSelectedService] = useState<ServiceItem | null>(null);
  const [inquiryForm, setInquiryForm] = useState({
    name: '',
    businessName: '',
    whatsapp: '',
    requirements: ''
  });
  const [inquirySubmitted, setInquirySubmitted] = useState(false);

  useEffect(() => {
    const sync = () => setContent(websiteStore.getServicesSection());
    window.addEventListener('skillai_data_updated', sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener('skillai_data_updated', sync);
      window.removeEventListener('storage', sync);
    };
  }, []);

  const categories: Array<{ id: 'all' | ServiceCategory; label: string; count: number }> = useMemo(
    () => [
      { id: 'all', label: 'All Services', count: content.items.length },
      {
        id: 'ai-bots',
        label: 'AI & Chatbots',
        count: content.items.filter((i) => i.category === 'ai-bots').length
      },
      {
        id: 'automation',
        label: 'Automation',
        count: content.items.filter((i) => i.category === 'automation').length
      },
      {
        id: 'web-apps',
        label: 'Web & Apps',
        count: content.items.filter((i) => i.category === 'web-apps').length
      },
      {
        id: 'growth-ads',
        label: 'Growth & Ads',
        count: content.items.filter((i) => i.category === 'growth-ads').length
      }
    ],
    [content.items]
  );

  const visibleServices = useMemo(() => {
    if (activeCategory === 'all') return content.items;
    return content.items.filter((item) => item.category === activeCategory);
  }, [content.items, activeCategory]);

  const openQuoteModal = (service: ServiceItem) => {
    setSelectedService(service);
    setInquirySubmitted(false);
    setInquiryForm({
      name: '',
      businessName: '',
      whatsapp: '',
      requirements: `Interested in ${service.title} (${service.tagline}).`
    });
  };

  const handleInquirySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedService || !inquiryForm.name.trim() || !inquiryForm.whatsapp.trim()) return;
    try {
      const existingRaw = localStorage.getItem('skillai_service_inquiries_v1');
      const existing = existingRaw ? (JSON.parse(existingRaw) as unknown[]) : [];
      localStorage.setItem(
        'skillai_service_inquiries_v1',
        JSON.stringify([
          {
            id: `srv-inq-${Date.now()}`,
            serviceId: selectedService.id,
            serviceTitle: selectedService.title,
            ...inquiryForm,
            createdAt: new Date().toISOString()
          },
          ...existing
        ])
      );
    } catch {
      // ignore storage errors
    }
    setInquirySubmitted(true);
  };

  const whatsappDirectUrl = selectedService
    ? `${INSTITUTE_INFO.whatsappUrl}?text=${encodeURIComponent(
        `Assalam-o-Alaikum SkillAI Team! I would like to discuss your "${selectedService.title}" service for my business.`
      )}`
    : INSTITUTE_INFO.whatsappUrl;

  return (
    <section
      id="services"
      className="py-20 relative bg-[#030916] overflow-hidden border-t border-slate-900"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-left">
        {/* Header Row */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between mb-10 gap-6">
          <div className="space-y-2.5 max-w-2xl">
            <span className="text-xs font-semibold uppercase tracking-widest text-cyan-400">
              {content.eyebrow}
            </span>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white font-display tracking-tight [text-wrap:balance]">
              {content.headingLine1}{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-amber-400">
                {content.headingHighlight}
              </span>
            </h2>
            <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
              {content.description}
            </p>
          </div>

          <div className="text-xs font-mono text-slate-400 tabular-nums shrink-0">
            {content.items.length} Specialized Business Services
          </div>
        </div>

        {/* Category Filter Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto pb-3 mb-8 no-scrollbar">
          {categories.map((cat) => {
            const active = activeCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setActiveCategory(cat.id)}
                className={`shrink-0 whitespace-nowrap px-4 py-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer inline-flex items-center gap-2 ${
                  active
                    ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-slate-950 font-bold shadow-md shadow-cyan-500/20'
                    : 'bg-[#061226] text-slate-300 hover:text-white border border-slate-800 hover:border-cyan-500/35'
                }`}
              >
                <span>{cat.label}</span>
                <span
                  className={`font-mono text-[11px] tabular-nums ${
                    active ? 'text-slate-900' : 'text-slate-400'
                  }`}
                >
                  {cat.count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Services Bento Grid */}
        {visibleServices.length === 0 ? (
          <div className="p-10 rounded-2xl bg-[#061226] border border-slate-800 text-center space-y-2">
            <p className="text-sm font-semibold text-white">No services found in this category.</p>
            <p className="text-xs text-slate-400">
              Switch filters or add services from Admin Control Center.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {visibleServices.map((service, index) => {
              const Icon = ICON_MAP[service.icon] || Briefcase;
              const style = CATEGORY_ACCENT[service.category] || CATEGORY_ACCENT['ai-bots'];
              const editorialNumber = String(index + 1).padStart(2, '0');
              // Use asymmetric 2-column feature span when viewing All Services on desktop
              const isWideBento =
                activeCategory === 'all' && Boolean(service.featured) && visibleServices.length >= 6;

              return (
                <TiltCard
                  key={service.id}
                  maxTilt={isWideBento ? 3 : 5}
                  className={`h-full ${isWideBento ? 'md:col-span-2' : ''}`}
                >
                  <article
                    onClick={() => openQuoteModal(service)}
                    className={`group h-full cursor-pointer rounded-2xl bg-gradient-to-b from-[#07162b] to-[#040d1d] border border-slate-800/90 ${style.hoverBorder} p-6 flex flex-col justify-between transition-all duration-200 hover:shadow-[0_14px_35px_rgba(6,182,212,0.12)]`}
                  >
                    <div className="space-y-4">
                      {/* Card Top Bar: Icon + Clean Editorial Index & Category Metadata */}
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex items-center gap-3.5 min-w-0">
                          <div
                            className={`w-11 h-11 rounded-xl border flex items-center justify-center shrink-0 transition-transform duration-200 group-hover:scale-105 ${style.iconBox}`}
                          >
                            <Icon className="w-5 h-5" />
                          </div>
                          <div className="min-w-0">
                            <div className={`text-[11px] font-mono truncate ${style.eyebrow}`}>
                              {service.categoryLabel} · {service.tagline}
                            </div>
                            <h3 className="text-lg sm:text-xl font-bold text-white group-hover:text-cyan-200 transition-colors font-display leading-snug">
                              {service.title}
                            </h3>
                          </div>
                        </div>

                        <span className="text-xs font-mono text-slate-400 tabular-nums shrink-0 pt-1">
                          {editorialNumber}
                        </span>
                      </div>

                      {/* Concrete Outcome Description */}
                      <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                        {service.description}
                      </p>

                      {/* Deliverables List (Clean unboxed rows) */}
                      <div
                        className={`pt-1 ${
                          isWideBento
                            ? 'grid grid-cols-1 sm:grid-cols-3 gap-2.5'
                            : 'space-y-2'
                        }`}
                      >
                        {service.deliverables.slice(0, 3).map((item, idx) => (
                          <div
                            key={idx}
                            className="flex items-start gap-2 text-xs text-slate-300/95"
                          >
                            <Check className="w-3.5 h-3.5 text-cyan-400 shrink-0 mt-0.5" />
                            <span className="leading-snug">{item}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Card Footer */}
                    <div className="mt-6 pt-4 border-t border-slate-800/80 flex items-center justify-between gap-3 text-xs">
                      <span className="inline-flex items-center gap-1.5 text-slate-400 font-mono tabular-nums">
                        <Clock className="w-3.5 h-3.5 text-slate-400" />
                        <span>{service.turnaround}</span>
                      </span>

                      <span
                        className={`inline-flex items-center gap-1 font-semibold whitespace-nowrap shrink-0 transition-colors ${style.actionText}`}
                      >
                        <span>Request Service</span>
                        <ArrowUpRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                      </span>
                    </div>
                  </article>
                </TiltCard>
              );
            })}
          </div>
        )}

        {/* Bottom Consultation Strip */}
        <div className="mt-10 p-6 sm:p-8 rounded-2xl bg-gradient-to-r from-[#07162b] via-[#061224] to-[#081a33] border border-cyan-500/25 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-1.5 max-w-2xl">
            <h3 className="text-lg sm:text-xl font-bold text-white font-display">
              {content.ctaTitle}
            </h3>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              {content.ctaSubtitle}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <a
              href={`${INSTITUTE_INFO.whatsappUrl}?text=${encodeURIComponent(
                'Assalam-o-Alaikum SkillAI Team! I want to discuss a custom AI / Automation / Business Software service.'
              )}`}
              target="_blank"
              rel="noreferrer"
              className="px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs sm:text-sm inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0"
            >
              <MessageCircle className="w-4 h-4" />
              <span>Chat on WhatsApp</span>
            </a>
            <button
              type="button"
              onClick={() =>
                openQuoteModal(
                  content.items[0] || {
                    id: 'custom-service',
                    title: 'Custom AI & Business Solution',
                    category: 'ai-bots',
                    categoryLabel: 'AI & Chatbots',
                    tagline: 'Tailored Business Deployment',
                    description: 'Tell us about your workflow, automation, app, or marketing goal.',
                    icon: 'Briefcase',
                    deliverables: ['Custom Architecture & Deployment'],
                    turnaround: 'Custom Timeline'
                  }
                )
              }
              className="px-5 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs sm:text-sm inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <span>Request Custom Quote</span>
              <ArrowUpRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Service Quote / Inquiry Modal */}
      {selectedService && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-150"
          onClick={() => setSelectedService(null)}
        >
          <div
            className="relative w-full max-w-lg rounded-2xl bg-[#071326] border border-cyan-500/35 p-6 text-slate-100 shadow-2xl space-y-5 text-left"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="text-[11px] font-mono text-cyan-400">
                  {selectedService.categoryLabel} · {selectedService.turnaround}
                </div>
                <h3 className="text-xl font-bold text-white font-display mt-0.5">
                  {selectedService.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedService(null)}
                className="p-2 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white cursor-pointer"
                aria-label="Close service inquiry"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {inquirySubmitted ? (
              <div className="p-6 rounded-xl bg-emerald-500/10 border border-emerald-500/35 text-center space-y-3">
                <CheckCircle2 className="w-10 h-10 text-emerald-400 mx-auto" />
                <h4 className="text-base font-bold text-white">Service Request Received</h4>
                <p className="text-xs text-slate-300 leading-relaxed">
                  Thank you, <span className="font-semibold text-white">{inquiryForm.name}</span>. Our
                  SkillAI engineering desk will contact you at{' '}
                  <span className="font-mono text-cyan-300">{inquiryForm.whatsapp}</span> with a
                  tailored proposal for <span className="text-white">{selectedService.title}</span>.
                </p>
                <div className="pt-2 flex flex-wrap justify-center gap-2">
                  <a
                    href={whatsappDirectUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="px-4 py-2 rounded-xl bg-emerald-500 text-slate-950 font-bold text-xs inline-flex items-center gap-1.5"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    <span>Message Directly on WhatsApp</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => setSelectedService(null)}
                    className="px-4 py-2 rounded-xl bg-slate-800 text-slate-200 font-semibold text-xs cursor-pointer"
                  >
                    Close
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleInquirySubmit} className="space-y-3.5">
                <p className="text-xs text-slate-300 leading-relaxed">
                  {selectedService.description}
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-medium text-slate-400 mb-1">
                      Your Full Name *
                    </label>
                    <input
                      required
                      type="text"
                      value={inquiryForm.name}
                      onChange={(e) => setInquiryForm({ ...inquiryForm, name: e.target.value })}
                      placeholder="e.g. Bilal Ahmed"
                      className="w-full bg-[#030914] border border-slate-700 focus:border-cyan-400 outline-none rounded-xl px-3 py-2 text-xs text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-medium text-slate-400 mb-1">
                      WhatsApp Number *
                    </label>
                    <input
                      required
                      type="tel"
                      value={inquiryForm.whatsapp}
                      onChange={(e) => setInquiryForm({ ...inquiryForm, whatsapp: e.target.value })}
                      placeholder="0300-1234567"
                      className="w-full bg-[#030914] border border-slate-700 focus:border-cyan-400 outline-none rounded-xl px-3 py-2 text-xs text-white"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-medium text-slate-400 mb-1">
                    Business / Company Name
                  </label>
                  <input
                    type="text"
                    value={inquiryForm.businessName}
                    onChange={(e) =>
                      setInquiryForm({ ...inquiryForm, businessName: e.target.value })
                    }
                    placeholder="e.g. Al-Noor Clinic / Store / Brand"
                    className="w-full bg-[#030914] border border-slate-700 focus:border-cyan-400 outline-none rounded-xl px-3 py-2 text-xs text-white"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-medium text-slate-400 mb-1">
                    Project Requirements *
                  </label>
                  <textarea
                    required
                    rows={3}
                    value={inquiryForm.requirements}
                    onChange={(e) =>
                      setInquiryForm({ ...inquiryForm, requirements: e.target.value })
                    }
                    className="w-full bg-[#030914] border border-slate-700 focus:border-cyan-400 outline-none rounded-xl px-3 py-2 text-xs text-white"
                  />
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                  <a
                    href={whatsappDirectUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="text-xs text-emerald-400 hover:text-emerald-300 font-semibold inline-flex items-center gap-1.5"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>Or Discuss via WhatsApp</span>
                  </a>

                  <button
                    type="submit"
                    className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 text-slate-950 font-bold text-xs inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>Submit Request</span>
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
