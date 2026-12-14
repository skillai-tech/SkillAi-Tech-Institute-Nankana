import { useState, useEffect } from 'react';
import {
  MapPin,
  Phone,
  Mail,
  MessageCircle,
  ArrowUp,
  Navigation,
  ShieldCheck,
  UserCheck,
  Cookie
} from 'lucide-react';
import { INSTITUTE_INFO } from '../data/instituteData';
import { adminStore } from '../services/adminStore';
import { Course } from '../types';
import { SkillAILogo } from './SkillAILogo';

interface FooterProps {
  onOpenApplyModal: () => void;
  onOpenStudentPortal: () => void;
  onOpenAdminDashboard?: () => void;
  onSelectCourse: (courseId: string) => void;
  onNavigatePath?: (path: string) => void;
  onOpenCookieSettings?: () => void;
}

export default function Footer({
  onOpenStudentPortal,
  onOpenAdminDashboard,
  onSelectCourse,
  onNavigatePath,
  onOpenCookieSettings
}: FooterProps) {
  const [courses, setCourses] = useState<Course[]>(() => adminStore.getCourses());

  useEffect(() => {
    const sync = () => setCourses(adminStore.getCourses());
    window.addEventListener('skillai_data_updated', sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener('skillai_data_updated', sync);
      window.removeEventListener('storage', sync);
    };
  }, []);
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer id="contact" className="bg-[#020611] border-t border-cyan-500/20 pt-16 pb-12 relative text-slate-300 text-left">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 pb-12 border-b border-slate-800/80">
          {/* Brand Info */}
          <div className="lg:col-span-4 space-y-4">
            <SkillAILogo size="md" />

            <p className="text-xs text-slate-400 font-medium tracking-wide">
              {INSTITUTE_INFO.tagline}
            </p>

            <p className="text-xs text-slate-400 leading-relaxed max-w-sm">
              Empowering youth, students, and professionals in Nankana Sahib with hands-on AI engineering, agentic automation, modern programming, and global freelancing capabilities.
            </p>

            {/* Verified Direct Channels */}
            <div className="flex items-center gap-2.5 pt-1">
              <a
                href={INSTITUTE_INFO.whatsappUrl}
                target="_blank"
                rel="noreferrer"
                aria-label="WhatsApp SkillAI Tech Institute"
                title="WhatsApp SkillAI"
                className="w-8 h-8 rounded-lg bg-slate-900 border border-slate-700/60 flex items-center justify-center text-slate-200 hover:text-emerald-400 hover:border-emerald-500/40 transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
              </a>
              <a
                href={`tel:${INSTITUTE_INFO.phone}`}
                aria-label="Call SkillAI Tech Institute"
                title="Call 0301-4870303"
                className="w-8 h-8 rounded-lg bg-slate-900 border border-slate-700/60 flex items-center justify-center text-slate-200 hover:text-cyan-400 hover:border-cyan-500/40 transition-colors"
              >
                <Phone className="w-4 h-4" />
              </a>
              <a
                href={`mailto:${INSTITUTE_INFO.email}`}
                aria-label="Email SkillAI Tech Institute"
                title="Email SkillAI"
                className="w-8 h-8 rounded-lg bg-slate-900 border border-slate-700/60 flex items-center justify-center text-slate-200 hover:text-cyan-400 hover:border-cyan-500/40 transition-colors"
              >
                <Mail className="w-4 h-4" />
              </a>
              <a
                href={INSTITUTE_INFO.mapsUrl}
                target="_blank"
                rel="noreferrer"
                aria-label="SkillAI Campus Google Maps Directions"
                title="Google Maps Location"
                className="w-8 h-8 rounded-lg bg-slate-900 border border-slate-700/60 flex items-center justify-center text-slate-200 hover:text-amber-300 hover:border-amber-400/40 transition-colors"
              >
                <MapPin className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div className="lg:col-span-2 space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-white">
              Quick Links
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <a href="#home" className="hover:text-cyan-400 transition-colors">Home</a>
              </li>
              <li>
                <a
                  href="/december-special"
                  onClick={(e) => {
                    e.preventDefault();
                    window.history.pushState({}, '', '/december-special');
                    window.dispatchEvent(new PopStateEvent('popstate'));
                    document.getElementById('december-special')?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className="hover:text-amber-300 text-amber-200/90 transition-colors font-semibold"
                >
                  December Special 2026
                </a>
              </li>
              <li>
                <a href="#about" className="hover:text-cyan-400 transition-colors">About Us</a>
              </li>
              <li>
                <a href="#courses" className="hover:text-cyan-400 transition-colors">Courses Catalog</a>
              </li>
              <li>
                <a href="#services" className="hover:text-cyan-400 transition-colors">Business & AI Services</a>
              </li>
              <li>
                <a href="#projects" className="hover:text-cyan-400 transition-colors">Student Portfolio</a>
              </li>
              <li>
                <a href="#task-videos" className="hover:text-cyan-400 transition-colors">Student Task Videos</a>
              </li>
              <li>
                <a href="#fees" className="hover:text-cyan-400 transition-colors">Fees & Payments</a>
              </li>
              <li>
                <a href="#faq" className="hover:text-cyan-400 transition-colors">FAQs & Campus Info</a>
              </li>
              <li>
                <a href="#verify-cert" className="hover:text-cyan-400 transition-colors flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-cyan-400" />
                  <span>Verify Certificate</span>
                </a>
              </li>
              <li>
                <button
                  onClick={onOpenStudentPortal}
                  className="hover:text-cyan-400 transition-colors flex items-center gap-1 text-left"
                >
                  <UserCheck className="w-3.5 h-3.5 text-cyan-400" />
                  <span>Student Portal (LMS)</span>
                </button>
              </li>
              {onOpenAdminDashboard && (
                <li>
                  <button
                    onClick={onOpenAdminDashboard}
                    className="hover:text-amber-400 text-amber-300/90 transition-colors flex items-center gap-1 text-left font-semibold"
                  >
                    <ShieldCheck className="w-3.5 h-3.5 text-amber-400" />
                    <span>Admin Control Center</span>
                  </button>
                </li>
              )}
            </ul>
          </div>

          {/* Course Specializations */}
          <div className="lg:col-span-2 space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-white">
              Key Programs
            </h4>
            <ul className="space-y-2 text-xs">
              {courses.slice(0, 5).map((course) => (
                <li key={course.id}>
                  <button
                    onClick={() => onSelectCourse(course.id)}
                    className="hover:text-cyan-400 transition-colors text-left"
                  >
                    {course.title}
                  </button>
                </li>
              ))}
              <li>
                <a href="#courses" className="text-cyan-400 font-semibold hover:underline">
                  All {courses.length} Courses →
                </a>
              </li>
            </ul>
          </div>

          {/* Contact Details & Action Buttons */}
          <div className="lg:col-span-4 space-y-4">
            <h4 className="text-xs font-bold uppercase tracking-wider text-white">
              Visit SkillAI
            </h4>

            <div className="space-y-2.5 text-xs text-slate-300">
              <div className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
                <address className="not-italic">{INSTITUTE_INFO.address}</address>
              </div>
              <div className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-cyan-400 shrink-0" />
                <a href={`tel:${INSTITUTE_INFO.phone}`} className="hover:text-cyan-400 transition-colors font-mono">
                  {INSTITUTE_INFO.phone}
                </a>
              </div>
              <div className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-cyan-400 shrink-0" />
                <a href={`mailto:${INSTITUTE_INFO.email}`} className="hover:text-cyan-400 transition-colors truncate">
                  {INSTITUTE_INFO.email}
                </a>
              </div>
            </div>

            {/* WhatsApp Us, Call Now, Get Directions */}
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <a
                href={INSTITUTE_INFO.whatsappUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-full bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs shadow-lg transition-all"
              >
                <MessageCircle className="w-3.5 h-3.5" />
                <span>WhatsApp Us</span>
              </a>

              <a
                href={`tel:${INSTITUTE_INFO.phone}`}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-full bg-[#051124] hover:bg-cyan-500/20 border border-cyan-500/40 text-cyan-300 text-xs font-semibold transition-all"
              >
                <Phone className="w-3.5 h-3.5" />
                <span>Call Now</span>
              </a>

              <a
                href={INSTITUTE_INFO.mapsUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-full bg-[#051124] hover:bg-cyan-500/20 border border-cyan-500/40 text-cyan-300 text-xs font-semibold transition-all"
              >
                <Navigation className="w-3.5 h-3.5" />
                <span>Get Directions</span>
              </a>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
          <p>© 2026 SkillAI Tech Institute Nankana. All Rights Reserved.</p>

          <div className="flex flex-wrap items-center justify-center gap-4 sm:gap-6">
            <a
              href="/privacy-policy"
              onClick={(e) => {
                if (onNavigatePath) {
                  e.preventDefault();
                  onNavigatePath('/privacy-policy');
                }
              }}
              className="hover:text-cyan-300 transition-colors"
            >
              Privacy Policy
            </a>
            <a
              href="/terms-and-conditions"
              onClick={(e) => {
                if (onNavigatePath) {
                  e.preventDefault();
                  onNavigatePath('/terms-and-conditions');
                }
              }}
              className="hover:text-cyan-300 transition-colors"
            >
              Terms &amp; Conditions
            </a>
            {onOpenCookieSettings && (
              <button
                type="button"
                onClick={onOpenCookieSettings}
                className="inline-flex items-center gap-1 hover:text-cyan-300 transition-colors cursor-pointer"
              >
                <Cookie className="w-3.5 h-3.5 text-amber-300" />
                <span>Cookie Settings</span>
              </button>
            )}

            {/* Back to top button */}
            <button
              type="button"
              onClick={scrollToTop}
              aria-label="Scroll to top"
              className="w-8 h-8 rounded-full bg-cyan-950/60 border border-cyan-500/40 flex items-center justify-center text-cyan-400 hover:text-white hover:bg-cyan-500/30 transition-all cursor-pointer"
            >
              <ArrowUp className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
