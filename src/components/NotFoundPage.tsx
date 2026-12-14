import { ArrowLeft, Compass, Sparkles, BookOpen, MessageCircle } from 'lucide-react';
import { INSTITUTE_INFO } from '../data/instituteData';

interface NotFoundPageProps {
  requestedPath: string;
  onNavigateHome: () => void;
  onNavigateDecSpecial: () => void;
  onNavigateCourses: () => void;
}

export default function NotFoundPage({
  requestedPath,
  onNavigateHome,
  onNavigateDecSpecial,
  onNavigateCourses
}: NotFoundPageProps) {
  return (
    <main className="min-h-screen bg-[#030914] text-slate-100 flex items-center justify-center px-4 py-24 relative z-10">
      <div className="max-w-xl w-full rounded-3xl bg-gradient-to-b from-[#081630] to-[#040c1d] border border-cyan-500/25 p-8 sm:p-10 text-center shadow-2xl space-y-6">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 mx-auto">
          <Compass className="w-8 h-8" />
        </div>

        <div className="space-y-2">
          <p className="text-xs font-mono uppercase tracking-[0.2em] text-amber-300">
            Error 404 · Page Not Found
          </p>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-white font-display">
            We couldn’t find that page
          </h1>
          <p className="text-sm text-slate-300 leading-relaxed">
            The link <span className="font-mono text-cyan-300 break-all">{requestedPath}</span> does not exist or may have moved. Explore our live courses or join the December Special 2026 batch below.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
          <button
            type="button"
            onClick={onNavigateHome}
            className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-sm transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Home</span>
          </button>

          <button
            type="button"
            onClick={onNavigateDecSpecial}
            className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-gradient-to-r from-amber-400 to-yellow-400 hover:from-amber-300 hover:to-yellow-300 text-slate-950 font-bold text-sm transition-colors cursor-pointer"
          >
            <Sparkles className="w-4 h-4" />
            <span>December Special 2026</span>
          </button>

          <button
            type="button"
            onClick={onNavigateCourses}
            className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#07152c] hover:bg-[#0c2042] border border-slate-700 text-slate-200 font-semibold text-sm transition-colors cursor-pointer"
          >
            <BookOpen className="w-4 h-4 text-cyan-400" />
            <span>Browse All Courses</span>
          </button>

          <a
            href={INSTITUTE_INFO.whatsappUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/35 text-emerald-300 font-semibold text-sm transition-colors"
          >
            <MessageCircle className="w-4 h-4" />
            <span>WhatsApp Support</span>
          </a>
        </div>
      </div>
    </main>
  );
}
