import { useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Bot,
  Building2,
  CheckCircle2,
  Layers,
  MessageCircle,
  MessageSquare,
  PhoneCall,
  ShoppingBag,
  Stethoscope,
  Terminal
} from 'lucide-react';
import { Course } from '../types';
import { DECEMBER_SPECIAL_PROGRAM } from '../data/instituteData';
import { adminStore } from '../services/adminStore';
import DecemberCountdown from './DecemberCountdown';

interface DecemberSpecialSectionProps {
  onSelectCourse: (course: Course) => void;
  onOpenApplyModal: (courseTitle: string) => void;
}

const PROJECT_ICONS = [
  Stethoscope,
  Building2,
  MessageSquare,
  PhoneCall,
  ShoppingBag,
  Bot
];

export default function DecemberSpecialSection({
  onSelectCourse,
  onOpenApplyModal
}: DecemberSpecialSectionProps) {
  const [activeWeekIndex, setActiveWeekIndex] = useState(0);
  const activeWeek = DECEMBER_SPECIAL_PROGRAM.roadmap[activeWeekIndex] || DECEMBER_SPECIAL_PROGRAM.roadmap[0];

  const handleViewFullSyllabus = () => {
    const liveCourse = adminStore
      .getCourses()
      .find((c) => c.id === DECEMBER_SPECIAL_PROGRAM.courseId || c.title === DECEMBER_SPECIAL_PROGRAM.title);
    if (liveCourse) {
      onSelectCourse(liveCourse);
    }
  };

  const whatsappUrl = `https://wa.me/923014870303?text=${encodeURIComponent(
    'Assalam o Alaikum SkillAI Institute, I want to reserve a seat for the December Special 2026 batch: AI Automation & Agentic AI Engineering (Rs. 10,000) before the 20 December admission deadline.'
  )}`;

  return (
    <section
      id="december-special"
      className="py-20 relative overflow-hidden bg-[#030a18] border-y border-cyan-500/15"
    >
      {/* Subtle animated ambient aura */}
      <div className="pointer-events-none absolute -top-24 left-1/3 w-96 h-96 rounded-full bg-amber-500/8 blur-[120px] skillai-halo-glow" />
      <div className="pointer-events-none absolute top-1/2 -right-24 w-96 h-96 rounded-full bg-cyan-500/10 blur-[120px] skillai-halo-glow" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-left">
        {/* Animated New Course Launch + Dec 20 Admission Deadline Countdown */}
        <div className="mb-10">
          <DecemberCountdown
            variant="hero"
            onApply={() => onOpenApplyModal(DECEMBER_SPECIAL_PROGRAM.title)}
          />
        </div>

        {/* Top Hero Banner + Program Ledger Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          {/* Left 7 Columns: Positioning, Bilingual Context, Primary CTAs */}
          <div className="lg:col-span-7 space-y-6">
            <div className="space-y-3">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-amber-300">
                New Course · {DECEMBER_SPECIAL_PROGRAM.instituteLabel} · {DECEMBER_SPECIAL_PROGRAM.seatsLabel}
              </p>

              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white font-display tracking-tight leading-[1.12]">
                {DECEMBER_SPECIAL_PROGRAM.title}
              </h2>

              <p className="text-sm sm:text-base font-medium text-cyan-300 tabular-nums">
                {DECEMBER_SPECIAL_PROGRAM.subtitle} · {DECEMBER_SPECIAL_PROGRAM.dailyStructure}
              </p>
            </div>

            <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-2xl">
              Designed to turn learners from basic AI users into <strong className="text-white">AI Automation Developers</strong> and{' '}
              <strong className="text-white">Agentic AI Systems Builders</strong>. Every 2-hour session follows a disciplined{' '}
              <span className="text-cyan-300 font-medium">Concept → Live Practical → Daily Homework</span> workflow.
            </p>

            {/* Urdu Program Summary Block */}
            <div
              dir="rtl"
              lang="ur"
              className="rounded-2xl bg-[#061226] border border-cyan-500/20 p-5 space-y-2 text-right"
            >
              <p className="text-sm sm:text-base font-bold text-amber-300 leading-relaxed">
                {DECEMBER_SPECIAL_PROGRAM.urduHeadline}
              </p>
              <p className="text-xs sm:text-sm text-slate-200 leading-loose">
                {DECEMBER_SPECIAL_PROGRAM.urduPitch}
              </p>
            </div>

            {/* Key Action Controls */}
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => onOpenApplyModal(DECEMBER_SPECIAL_PROGRAM.title)}
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-gradient-to-r from-amber-400 via-amber-300 to-yellow-400 hover:from-amber-300 hover:to-yellow-300 text-slate-950 font-bold text-sm shadow-[0_0_24px_rgba(251,191,36,0.28)] transition-all cursor-pointer"
              >
                <span>Enroll in December Special</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={handleViewFullSyllabus}
                className="inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl bg-[#07162d] hover:bg-[#0b1f3d] border border-cyan-500/35 text-cyan-200 hover:text-white font-semibold text-sm transition-colors cursor-pointer"
              >
                <BookOpen className="w-4 h-4 text-cyan-400" />
                <span>View Full Syllabus</span>
              </button>

              <a
                href={whatsappUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/35 text-emerald-300 font-semibold text-sm transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                <span className="tabular-nums">WhatsApp {DECEMBER_SPECIAL_PROGRAM.whatsapp}</span>
              </a>
            </div>
          </div>

          {/* Right 5 Columns: Crisp Program Specifications Table */}
          <div className="lg:col-span-5 rounded-2xl bg-[#061226] border border-slate-800 overflow-hidden shadow-2xl">
            <div className="px-5 py-4 border-b border-slate-800 flex items-center justify-between bg-[#081730]">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-cyan-400">
                  Program Overview
                </p>
                <h3 className="text-base font-bold text-white">December Special 2026 Specs</h3>
              </div>
              <div className="text-right">
                <span className="block text-[10px] uppercase tracking-wider text-slate-400">Launch Fee</span>
                <span className="text-lg font-extrabold text-amber-300 tabular-nums">Rs. 10,000</span>
              </div>
            </div>

            <div className="divide-y divide-slate-800/80">
              {DECEMBER_SPECIAL_PROGRAM.specs.map((row) => (
                <div
                  key={row.label}
                  className="px-5 py-2.5 flex items-center justify-between gap-4 text-xs sm:text-sm"
                >
                  <span className="text-slate-400 font-medium shrink-0">{row.label}</span>
                  <span className="text-slate-100 font-semibold text-right tabular-nums">
                    {row.value}
                  </span>
                </div>
              ))}
            </div>

            <div className="px-5 py-3 bg-[#040c1b] border-t border-slate-800 text-xs text-slate-300 flex items-center justify-between gap-2">
              <span>{DECEMBER_SPECIAL_PROGRAM.campusLocation}</span>
              <span className="text-amber-300 font-semibold shrink-0">15–20 Seats Max</span>
            </div>
          </div>
        </div>

        {/* 4-Week Interactive Course Roadmap (20 Classes) */}
        <div className="mt-14 pt-12 border-t border-slate-800/80">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-cyan-400">
                Complete Course Roadmap · 20 Classes Across 4 Weeks
              </p>
              <h3 className="text-2xl sm:text-3xl font-bold text-white font-display mt-1">
                Weekly Training Progression
              </h3>
            </div>
            <p className="text-xs sm:text-sm text-slate-400 tabular-nums">
              5 Classes / Week · 2 Hours Daily · 80% Live Practical
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Week Selector Buttons */}
            <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-3">
              {DECEMBER_SPECIAL_PROGRAM.roadmap.map((week, idx) => {
                const isSelected = idx === activeWeekIndex;
                return (
                  <button
                    key={week.weekNumber}
                    type="button"
                    onClick={() => setActiveWeekIndex(idx)}
                    className={`w-full text-left p-4 rounded-xl border transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-[#091d3b] border-cyan-400/60 shadow-[0_8px_24px_rgba(6,182,212,0.12)]'
                        : 'bg-[#061226] border-slate-800 hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-center justify-between text-xs mb-1">
                      <span className={`font-bold uppercase tracking-wider ${isSelected ? 'text-cyan-300' : 'text-slate-400'}`}>
                        {week.weekLabel}
                      </span>
                      <span className="text-amber-300 font-semibold tabular-nums">{week.classesCount}</span>
                    </div>
                    <p className="text-sm sm:text-base font-bold text-white">{week.title}</p>
                    <p className="text-xs text-slate-400 mt-1 line-clamp-1">{week.summary}</p>
                  </button>
                );
              })}
            </div>

            {/* Active Week Detail View */}
            <div className="lg:col-span-7 rounded-2xl bg-[#061226] border border-cyan-500/25 p-6 sm:p-7 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-slate-800">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-cyan-400">
                    {activeWeek.weekLabel} · {activeWeek.classesCount}
                  </p>
                  <h4 className="text-xl sm:text-2xl font-bold text-white mt-1">
                    {activeWeek.title}
                  </h4>
                </div>
                <span className="text-xs font-medium text-amber-300 tabular-nums">
                  10 Hours Live Training
                </span>
              </div>

              <p className="text-sm text-slate-300">
                Focus: <span className="text-white font-medium">{activeWeek.summary}</span>
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {activeWeek.topics.map((topic, tIdx) => (
                  <div
                    key={tIdx}
                    className="flex items-start gap-2.5 p-3.5 rounded-xl bg-[#030b19] border border-slate-800/90 text-xs sm:text-sm text-slate-200"
                  >
                    <CheckCircle2 className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
                    <span>{topic}</span>
                  </div>
                ))}
              </div>

              <div className="pt-3 border-t border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                <span className="text-slate-400">
                  Weekly Build Outcome:{' '}
                  <strong className="text-white">{activeWeek.deliverable}</strong>
                </span>
                <button
                  type="button"
                  onClick={() => onOpenApplyModal(DECEMBER_SPECIAL_PROGRAM.title)}
                  className="text-amber-300 hover:text-amber-200 font-semibold inline-flex items-center gap-1 cursor-pointer self-start sm:self-auto"
                >
                  <span>Reserve December Seat</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Lower Split: What You Learn & Get + 6 Real-World Projects */}
        <div className="mt-14 pt-12 border-t border-slate-800/80 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left 5 Columns: Skills, Outcomes & Tech Stack */}
          <div className="lg:col-span-5 space-y-6">
            <div className="rounded-2xl bg-[#061226] border border-slate-800 p-6 space-y-4">
              <div className="flex items-center gap-2 text-cyan-300 text-xs font-bold uppercase tracking-wider">
                <Layers className="w-4 h-4" />
                <span>What You Will Master</span>
              </div>
              <ul className="space-y-2.5">
                {DECEMBER_SPECIAL_PROGRAM.whatYouWillLearn.map((item) => (
                  <li key={item} className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-200">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-2xl bg-[#061226] border border-slate-800 p-6 space-y-4">
              <div className="flex items-center gap-2 text-amber-300 text-xs font-bold uppercase tracking-wider">
                <Terminal className="w-4 h-4" />
                <span>What You Receive & Technologies</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {DECEMBER_SPECIAL_PROGRAM.whatYouGet.map((benefit) => (
                  <div key={benefit} className="text-xs text-slate-200 flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-300 shrink-0" />
                    <span>{benefit}</span>
                  </div>
                ))}
              </div>

              <div className="pt-3 border-t border-slate-800">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                  Core Stack Covered
                </p>
                <p className="text-xs sm:text-sm font-medium text-cyan-200 leading-relaxed">
                  {DECEMBER_SPECIAL_PROGRAM.technologies.join(' · ')}
                </p>
              </div>
            </div>
          </div>

          {/* Right 7 Columns: 6 Real-World Business Projects */}
          <div className="lg:col-span-7 space-y-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-amber-300">
                Learn by Building Real Projects
              </p>
              <h3 className="text-2xl font-bold text-white font-display mt-1">
                6 Production Systems You Will Build Live
              </h3>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {DECEMBER_SPECIAL_PROGRAM.realProjects.map((project, idx) => {
                const IconComponent = PROJECT_ICONS[idx % PROJECT_ICONS.length];
                return (
                  <div
                    key={project.title}
                    className="p-5 rounded-2xl bg-[#061226] border border-slate-800 hover:border-cyan-500/40 transition-colors space-y-2.5"
                  >
                    <div className="flex items-center justify-between">
                      <div className="w-9 h-9 rounded-lg bg-[#030b19] border border-cyan-500/25 flex items-center justify-center text-cyan-300">
                        <IconComponent className="w-4 h-4" />
                      </div>
                      <span className="text-[11px] font-medium text-slate-400">
                        {project.category}
                      </span>
                    </div>
                    <h4 className="text-sm sm:text-base font-bold text-white">
                      {project.title}
                    </h4>
                    <p className="text-xs text-slate-300 leading-relaxed">
                      {project.detail}
                    </p>
                  </div>
                );
              })}
            </div>

            {/* Bottom Registration Strip */}
            <div className="rounded-2xl bg-[#07162e] border border-amber-400/30 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <p className="text-sm font-bold text-white">
                  December Special 2026 — Only 15–20 Seats Available
                </p>
                <p className="text-xs text-slate-300 mt-0.5">
                  Online + Physical at SkillAI Tech Institute, Nankana Sahib · Rs. 10,000 Full Program
                </p>
              </div>
              <button
                type="button"
                onClick={() => onOpenApplyModal(DECEMBER_SPECIAL_PROGRAM.title)}
                className="shrink-0 inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs transition-colors cursor-pointer"
              >
                <span>Apply Now</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
