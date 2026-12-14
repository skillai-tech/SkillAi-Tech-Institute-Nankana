import { useState, useEffect } from 'react';
import { GraduationCap, Cpu, Code2, Bot, MessageCircle, Sparkles, Award } from 'lucide-react';
import founderImage from '../assets/images/founder_portrait_professional.png';
import TiltCard from './TiltCard';
import { websiteStore } from '../services/websiteStore';
import { InstructorSectionContent } from '../types';

export default function InstructorSection() {
  const [founder, setFounder] = useState<InstructorSectionContent>(() => websiteStore.getFounderSection());
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    const sync = () => {
      setFounder(websiteStore.getFounderSection());
      setImgError(false);
    };
    window.addEventListener('skillai_data_updated', sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener('skillai_data_updated', sync);
      window.removeEventListener('storage', sync);
    };
  }, []);

  const getCredIcon = (iconName: string) => {
    switch (iconName) {
      case 'GraduationCap':
        return GraduationCap;
      case 'Cpu':
        return Cpu;
      case 'Bot':
        return Bot;
      case 'Code2':
        return Code2;
      default:
        return Award;
    }
  };

  return (
    <section id="founder" className="py-20 relative bg-[#030914] overflow-hidden">
      {/* Ambient background glow */}
      <div className="absolute top-1/2 left-1/4 w-96 h-96 bg-cyan-600/10 rounded-full blur-[140px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <TiltCard maxTilt={5}>
          <div className="rounded-3xl bg-gradient-to-r from-[#06152b] via-[#091f3d] to-[#06152b] border border-cyan-500/30 p-6 sm:p-10 lg:p-12 shadow-2xl relative overflow-hidden">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-8 lg:gap-10 items-center">
              {/* Left: Founder Portrait */}
              <div className="md:col-span-4 lg:col-span-3 flex justify-center">
                <div className="relative w-48 h-48 sm:w-56 sm:h-56 rounded-2xl overflow-hidden border-2 border-cyan-400/40 p-1.5 bg-[#020713] shadow-[0_0_30px_rgba(6,182,212,0.3)] group">
                  <img
                    src={!imgError && founder.imageUrl ? founder.imageUrl : founderImage}
                    alt={`${founder.name} - ${founder.badgeLabel} at SkillAI Tech Institute`}
                    loading="lazy"
                    decoding="async"
                    referrerPolicy="no-referrer"
                    onError={() => setImgError(true)}
                    className="w-full h-full object-cover object-top rounded-xl group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute bottom-3 left-3 right-3 bg-slate-950/80 backdrop-blur-md px-2 py-1 rounded-lg border border-cyan-500/30 text-center">
                    <span className="text-[10px] font-mono text-cyan-300 font-bold uppercase">
                      {founder.badgeLabel}
                    </span>
                  </div>
                </div>
              </div>

              {/* Center: Name & Credentials */}
              <div className="md:col-span-8 lg:col-span-5 space-y-4 text-left">
                <div>
                  <span className="text-xs font-bold uppercase tracking-widest text-cyan-400 flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5" />
                    {founder.eyebrow}
                  </span>
                  <h3 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-white font-display mt-1">
                    {founder.name}
                  </h3>
                  <p className="text-xs sm:text-sm text-cyan-300/90 font-medium">
                    {founder.role}
                  </p>
                </div>

                <div className="space-y-2 pt-1">
                  {founder.credentials.map((cred) => {
                    const Icon = getCredIcon(cred.icon);
                    return (
                      <div
                        key={cred.id}
                        className="flex items-center gap-2.5 text-xs sm:text-sm text-slate-200"
                      >
                        <div className="w-6 h-6 rounded-lg bg-cyan-500/15 border border-cyan-500/30 flex items-center justify-center shrink-0 text-cyan-400">
                          <Icon className="w-3.5 h-3.5" />
                        </div>
                        <span className="font-medium">{cred.label}</span>
                      </div>
                    );
                  })}
                </div>

                <div className="pt-2">
                  <a
                    href={founder.whatsappUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/40 text-emerald-300 text-xs font-semibold transition-colors"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>Talk Directly on WhatsApp</span>
                  </a>
                </div>
              </div>

              {/* Right: Quote & Calligraphy Signature */}
              <div className="md:col-span-12 lg:col-span-4 border-t lg:border-t-0 lg:border-l border-slate-700/60 pt-6 lg:pt-0 lg:pl-8 flex flex-col justify-between">
                <blockquote className="text-sm sm:text-base text-slate-300 italic font-serif leading-relaxed text-left">
                  "{founder.quote}"
                </blockquote>

                <div className="mt-6 text-right">
                  <div className="font-handwriting text-cyan-300 text-2xl sm:text-3xl select-none tracking-wide -rotate-3">
                    {founder.signatureName}
                  </div>
                  <span className="text-[10px] text-slate-400 uppercase tracking-widest block mt-0.5">
                    Signature
                  </span>
                </div>
              </div>
            </div>
          </div>
        </TiltCard>
      </div>
    </section>
  );
}

