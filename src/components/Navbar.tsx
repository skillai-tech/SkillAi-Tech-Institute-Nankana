import { useState, useEffect } from 'react';
import { Search, Menu, X, ChevronDown, Sparkles, UserCheck } from 'lucide-react';
import { adminStore } from '../services/adminStore';
import { Course } from '../types';
import { SkillAILogo } from './SkillAILogo';

interface NavbarProps {
  onOpenApplyModal: () => void;
  onOpenSearchModal: () => void;
  onOpenStudentPortal: () => void;
  onSelectCourse: (courseId: string) => void;
}

export default function Navbar({
  onOpenApplyModal,
  onOpenSearchModal,
  onOpenStudentPortal
}: NavbarProps) {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [coursesDropdownOpen, setCoursesDropdownOpen] = useState(false);
  const [courses, setCourses] = useState<Course[]>(() => adminStore.getCourses());

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    const syncCourses = () => setCourses(adminStore.getCourses());
    window.addEventListener('scroll', handleScroll);
    window.addEventListener('skillai_data_updated', syncCourses);
    window.addEventListener('storage', syncCourses);
    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('skillai_data_updated', syncCourses);
      window.removeEventListener('storage', syncCourses);
    };
  }, []);

  const courseCategories = [
    { label: 'AI & Automation', count: `${courses.filter(c => c.category === 'ai').length} Courses` },
    { label: 'Development', count: `${courses.filter(c => c.category === 'development').length} Courses` },
    { label: 'Data & Analytics', count: `${courses.filter(c => c.category === 'data').length} Courses` },
    { label: 'Digital Skills', count: `${courses.filter(c => c.category === 'digital').length} Courses` }
  ];

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        isScrolled
          ? 'bg-[#030914]/95 backdrop-blur-xl border-b border-cyan-500/20 py-2.5 shadow-[0_10px_30px_rgba(0,0,0,0.5)]'
          : 'bg-transparent py-4'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between">
          {/* Official Institute Logo */}
          <a href="#home" className="group focus:outline-none shrink-0" aria-label="SkillAI Institute Home">
            <SkillAILogo size="md" />
          </a>

          {/* Desktop Navigation Links */}
          <nav className="hidden xl:flex items-center gap-5 text-sm font-medium text-slate-300">
            <a href="#home" className="hover:text-cyan-400 transition-colors">Home</a>
            <a
              href="/december-special"
              onClick={(e) => {
                e.preventDefault();
                window.history.pushState({}, '', '/december-special');
                window.dispatchEvent(new PopStateEvent('popstate'));
                document.getElementById('december-special')?.scrollIntoView({ behavior: 'smooth' });
              }}
              className="hover:text-amber-300 text-amber-200 transition-colors whitespace-nowrap"
            >
              Dec Special
            </a>
            <a href="#about" className="hover:text-cyan-400 transition-colors">About</a>

            {/* Courses Dropdown */}
            <div
              className="relative group py-2"
              onMouseEnter={() => setCoursesDropdownOpen(true)}
              onMouseLeave={() => setCoursesDropdownOpen(false)}
            >
              <a
                href="#courses"
                className="flex items-center gap-1 hover:text-cyan-400 transition-colors"
              >
                <span>Courses</span>
                <ChevronDown className="w-3.5 h-3.5 opacity-70 group-hover:rotate-180 transition-transform duration-200" />
              </a>

              {coursesDropdownOpen && (
                <div className="absolute top-full left-0 w-72 rounded-2xl bg-[#071326]/95 border border-cyan-500/25 p-2 shadow-2xl backdrop-blur-xl animate-in fade-in slide-in-from-top-2 duration-150 text-left">
                  <div className="px-3 py-2 text-[11px] font-semibold text-cyan-400 uppercase tracking-wider border-b border-slate-800">
                    Course Categories
                  </div>
                  <div className="mt-1 space-y-1">
                    {courseCategories.map((cat, i) => (
                      <a
                        key={i}
                        href="#courses"
                        onClick={() => setCoursesDropdownOpen(false)}
                        className="w-full text-left px-3 py-2 text-xs rounded-xl hover:bg-cyan-500/10 text-slate-200 hover:text-cyan-300 transition-colors flex items-center justify-between group/item"
                      >
                        <span className="font-medium group-hover/item:translate-x-0.5 transition-transform">
                          {cat.label}
                        </span>
                        <span className="text-[10px] text-slate-400 font-mono">
                          {cat.count}
                        </span>
                      </a>
                    ))}
                  </div>

                  <div className="p-2 border-t border-slate-800/80 mt-1">
                    <a
                      href="#courses"
                      onClick={() => setCoursesDropdownOpen(false)}
                      className="block text-center py-1.5 rounded-lg bg-cyan-950/60 text-cyan-300 hover:text-white text-[11px] font-semibold"
                    >
                      View All {courses.length} Courses →
                    </a>
                  </div>
                </div>
              )}
            </div>

            <a href="#services" className="hover:text-cyan-400 transition-colors whitespace-nowrap">Services</a>
            <a href="#blog" className="hover:text-cyan-400 transition-colors whitespace-nowrap">Blog</a>
            <a href="#contact" className="hover:text-cyan-400 transition-colors whitespace-nowrap">Contact</a>
          </nav>

          {/* Action Buttons Right */}
          <div className="hidden sm:flex items-center gap-3">
            <button
              onClick={onOpenSearchModal}
              aria-label="Search courses"
              className="p-2 rounded-full text-slate-300 hover:text-cyan-400 hover:bg-cyan-500/10 border border-slate-700/60 hover:border-cyan-500/30 transition-all"
            >
              <Search className="w-4 h-4" />
            </button>

            {/* Student Portal Trigger */}
            <button
              onClick={onOpenStudentPortal}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-slate-900 hover:bg-slate-800 border border-cyan-500/30 text-cyan-300 hover:text-white text-xs font-semibold transition-all"
            >
              <UserCheck className="w-3.5 h-3.5 text-cyan-400" />
              <span>Portal</span>
            </button>

            {/* Apply Now Primary CTA */}
            <button
              onClick={onOpenApplyModal}
              className="relative group overflow-hidden bg-gradient-to-r from-amber-400 via-amber-300 to-yellow-400 text-slate-950 font-bold text-xs sm:text-sm px-5 sm:px-6 py-2.5 rounded-full shadow-[0_0_20px_rgba(251,191,36,0.35)] hover:shadow-[0_0_30px_rgba(251,191,36,0.55)] transition-all transform hover:-translate-y-0.5 active:translate-y-0"
            >
              <span className="relative z-10 flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-slate-900" />
                Apply Now
              </span>
              <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300" />
            </button>
          </div>

          {/* Mobile menu trigger */}
          <div className="flex xl:hidden items-center gap-1.5">
            <button
              onClick={onOpenStudentPortal}
              aria-label="Student Portal"
              className="p-2 rounded-lg text-cyan-300 border border-slate-800"
              title="Student LMS"
            >
              <UserCheck className="w-4 h-4" />
            </button>

            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label="Toggle navigation menu"
              className="p-2 rounded-lg text-slate-200 hover:text-cyan-400 border border-slate-800"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="xl:hidden bg-[#050e1f] border-b border-cyan-500/20 px-4 pt-3 pb-6 mt-2 space-y-3 shadow-2xl text-left">
          <div className="flex flex-col space-y-1">
            <a
              href="#home"
              onClick={() => setMobileMenuOpen(false)}
              className="px-3 py-2 text-sm font-medium rounded-lg text-slate-200 hover:bg-cyan-500/10 hover:text-cyan-300"
            >
              Home
            </a>
            <a
              href="/december-special"
              onClick={(e) => {
                e.preventDefault();
                setMobileMenuOpen(false);
                window.history.pushState({}, '', '/december-special');
                window.dispatchEvent(new PopStateEvent('popstate'));
                document.getElementById('december-special')?.scrollIntoView({ behavior: 'smooth' });
              }}
              className="px-3 py-2 text-sm font-semibold rounded-lg text-amber-300 hover:bg-amber-500/10"
            >
              December Special 2026
            </a>
            <a
              href="#about"
              onClick={() => setMobileMenuOpen(false)}
              className="px-3 py-2 text-sm font-medium rounded-lg text-slate-200 hover:bg-cyan-500/10 hover:text-cyan-300"
            >
              About SkillAI
            </a>
            <a
              href="#courses"
              onClick={() => setMobileMenuOpen(false)}
              className="px-3 py-2 text-sm font-medium rounded-lg text-slate-200 hover:bg-cyan-500/10 hover:text-cyan-300"
            >
              Courses (All Categories)
            </a>
            <a
              href="#services"
              onClick={() => setMobileMenuOpen(false)}
              className="px-3 py-2 text-sm font-medium rounded-lg text-slate-200 hover:bg-cyan-500/10 hover:text-cyan-300"
            >
              Business & AI Services
            </a>
            <a
              href="#blog"
              onClick={() => setMobileMenuOpen(false)}
              className="px-3 py-2 text-sm font-medium rounded-lg text-slate-200 hover:bg-cyan-500/10 hover:text-cyan-300"
            >
              AI Knowledge Hub Blog
            </a>
            <a
              href="#contact"
              onClick={() => setMobileMenuOpen(false)}
              className="px-3 py-2 text-sm font-medium rounded-lg text-slate-200 hover:bg-cyan-500/10 hover:text-cyan-300"
            >
              Contact Us
            </a>
          </div>

          <div className="pt-2 border-t border-slate-800 space-y-2">
            <button
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenStudentPortal();
              }}
              className="w-full py-2.5 rounded-xl bg-slate-900 border border-cyan-500/30 text-cyan-300 font-semibold text-xs flex items-center justify-center gap-2"
            >
              <UserCheck className="w-4 h-4" />
              <span>Student Portal / LMS Login</span>
            </button>

            <button
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenApplyModal();
              }}
              className="w-full bg-gradient-to-r from-amber-400 to-yellow-400 text-slate-950 font-bold text-sm py-3 rounded-xl shadow-lg flex items-center justify-center gap-2"
            >
              <Sparkles className="w-4 h-4" />
              Apply for Admission
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
