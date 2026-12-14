import { useState, useEffect } from 'react';
import { ArrowRight, Sparkles, Laptop, ShieldCheck, Cpu, Code2, Users2, Award, CheckCircle2 } from 'lucide-react';
import TiltCard from './TiltCard';
import heroFounderImage from '../assets/images/skillai_founder_studio.png';
import { websiteStore } from '../services/websiteStore';
import { HeroSectionContent } from '../types';

interface HeroProps {
  onOpenApplyModal: () => void;
  onExploreCourses: () => void;
}

export default function Hero({ onOpenApplyModal, onExploreCourses }: HeroProps) {
  const [hero, setHero] = useState<HeroSectionContent>(() => websiteStore.getHero());
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    const sync = () => {
      setHero(websiteStore.getHero());
      setImgError(false);
    };
    window.addEventListener('skillai_data_updated', sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener('skillai_data_updated', sync);
      window.removeEventListener('storage', sync);
    };
  }, []);

  const getPillarIcon = (iconName: string) => {
    switch (iconName) {
      case 'Code2':
        return Code2;
      case 'Cpu':
        return Cpu;
      case 'Laptop':
        return Laptop;
      case 'Users2':
        return Users2;
      case 'ShieldCheck':
        return ShieldCheck;
      case 'Award':
        return Award;
      default:
        return CheckCircle2;
    }
  };

  return (
    <section id="home" className="relative pt-28 pb-16 lg:pt-36 lg:pb-24 overflow-hidden">
      {/* Background ambient lighting */}
      <div className="absolute top-10 left-1/4 w-96 h-96 bg-cyan-500/15 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute top-32 right-10 w-[30rem] h-[30rem] bg-blue-600/15 rounded-full blur-[140px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          {/* Left Column: Headlines & CTA */}
          <div className="lg:col-span-7 space-y-6 text-left">
            {/* Institute Tagline */}
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-cyan-500/10 border border-cyan-500/25 text-cyan-300 text-xs font-semibold tracking-wider uppercase">
              <span className="w-2 h-2 rounded-full bg-cyan-400 animate-ping" />
              <span>{hero.tagline}</span>
            </div>

            {/* Main Headline */}
            <h1 className="text-4xl sm:text-6xl xl:text-7xl font-extrabold text-white font-display tracking-tight leading-[1.08]">
              {hero.headlineLine1} <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-sky-300 to-blue-500 drop-shadow-[0_0_25px_rgba(6,182,212,0.45)]">
                {hero.headlineHighlight}
              </span>
            </h1>

            {/* Subtitle */}
            <p className="text-lg sm:text-xl text-slate-300 max-w-xl font-normal leading-relaxed">
              {hero.subtitle}
            </p>

            {/* Call to action buttons */}
            <div className="pt-2 flex flex-wrap items-center gap-4">
              <button
                onClick={onExploreCourses}
                className="group inline-flex items-center gap-2.5 bg-gradient-to-r from-amber-400 via-amber-300 to-yellow-400 text-slate-950 font-bold px-7 py-3.5 rounded-full shadow-[0_0_25px_rgba(251,191,36,0.35)] hover:shadow-[0_0_35px_rgba(251,191,36,0.55)] transition-all transform hover:-translate-y-0.5 active:translate-y-0 cursor-pointer"
              >
                <span>{hero.primaryCtaText}</span>
                <ArrowRight className="w-4 h-4 text-slate-950 group-hover:translate-x-1 transition-transform" />
              </button>

              <button
                onClick={onOpenApplyModal}
                className="inline-flex items-center gap-2 bg-[#061226]/80 hover:bg-cyan-500/15 text-cyan-200 hover:text-white font-semibold px-7 py-3.5 rounded-full border border-cyan-500/40 hover:border-cyan-400 transition-all backdrop-blur-md shadow-lg cursor-pointer"
              >
                <span>{hero.secondaryCtaText}</span>
              </button>
            </div>
          </div>

          {/* Right Column: 3D Visual & Calligraphy */}
          <div className="lg:col-span-5 relative">
            <TiltCard maxTilt={10} className="relative z-10">
              <div className="relative rounded-3xl overflow-hidden border border-cyan-500/30 bg-gradient-to-b from-[#091b38] to-[#040d1c] p-2.5 shadow-[0_0_50px_rgba(6,182,212,0.25)]">
                {/* Founder Studio Desk visual */}
                <div className="relative rounded-2xl overflow-hidden aspect-square bg-[#020713]">
                  <img
                    src={!imgError && hero.heroImageUrl ? hero.heroImageUrl : heroFounderImage}
                    alt="Sir Zeeshan Abdul Jabbar - Founder & Lead Instructor at SkillAI Tech Institute"
                    fetchPriority="high"
                    decoding="async"
                    referrerPolicy="no-referrer"
                    onError={() => setImgError(true)}
                    className="w-full h-full object-cover object-top scale-[1.01] hover:scale-105 transition-transform duration-700"
                  />

                  {/* Glowing Overlay gradients */}
                  <div className="absolute inset-0 bg-gradient-to-t from-[#030914]/85 via-transparent to-transparent pointer-events-none" />

                  {/* Official Institute Emblem Badge top left */}
                  <div className="absolute top-4 left-4 bg-[#030914]/90 border border-cyan-400/50 backdrop-blur-md p-1.5 rounded-2xl shadow-[0_0_25px_rgba(6,182,212,0.4)] flex items-center gap-2">
                    <img src="/logo.png" alt="SkillAI Tech Institute Official Emblem" decoding="async" className="w-8 h-8 object-contain rounded-xl" />
                    <span className="text-[11px] font-mono font-bold tracking-wider text-cyan-200 pr-1.5 hidden sm:inline">SKILLAI</span>
                  </div>

                  {/* Founder Badge top right */}
                  <div className="absolute top-4 right-4 bg-cyan-950/80 border border-cyan-400/60 backdrop-blur-md px-3 py-1.5 rounded-xl shadow-[0_0_20px_rgba(6,182,212,0.5)] flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-cyan-300" />
                    <span className="text-xs font-mono font-bold tracking-widest text-cyan-200">{hero.founderBadge}</span>
                  </div>

                  {/* Floating calligraphy badge */}
                  <div className="absolute right-4 bottom-6 text-right select-none pointer-events-none">
                    <div className="font-handwriting text-amber-300 text-3xl sm:text-4xl drop-shadow-[0_2px_12px_rgba(245,158,11,0.6)] leading-none -rotate-6">
                      {hero.calligraphyLine1} <br />
                      <span className="text-amber-200 ml-3">{hero.calligraphyLine2}</span> <br />
                      <span className="text-yellow-400 ml-6">{hero.calligraphyLine3}</span>
                    </div>
                  </div>
                </div>
              </div>
            </TiltCard>

            {/* Glowing circular decorative rings behind */}
            <div className="absolute -top-10 -right-10 w-72 h-72 border border-cyan-500/20 rounded-full pointer-events-none animate-[spin_60s_linear_infinite]" />
            <div className="absolute -bottom-10 -left-10 w-80 h-80 border border-blue-500/20 rounded-full pointer-events-none animate-[spin_40s_linear_infinite_reverse]" />
          </div>
        </div>

        {/* Highlight Pillars Row */}
        <div className="mt-16 pt-8 border-t border-slate-800/80">
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4">
            {hero.pillars.map((item) => {
              const Icon = getPillarIcon(item.icon);
              return (
                <div
                  key={item.id}
                  className="flex items-center gap-3 p-3 rounded-2xl bg-[#071426]/70 border border-cyan-500/15 hover:border-cyan-400/40 hover:bg-[#0b1e38] transition-all duration-300 group"
                >
                  <div className="w-8 h-8 rounded-xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center shrink-0 text-cyan-400 group-hover:scale-110 group-hover:text-cyan-300 transition-all">
                    <Icon className="w-4 h-4" />
                  </div>
                  <span className="text-xs font-medium text-slate-200 group-hover:text-white transition-colors leading-tight">
                    {item.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

