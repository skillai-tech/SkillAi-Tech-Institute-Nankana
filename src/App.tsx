/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, lazy, Suspense } from 'react';
import ParticleCanvas from './components/ParticleCanvas';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import DecemberSpecialSection from './components/DecemberSpecialSection';
import CoursesSection from './components/CoursesSection';
import ServicesSection from './components/ServicesSection';
import WhyChooseSection from './components/WhyChooseSection';
import AboutSection from './components/AboutSection';
import ProjectsSection from './components/ProjectsSection';
import StudentTaskVideosSection from './components/StudentTaskVideosSection';
import PathwaysSection from './components/PathwaysSection';
import GallerySection from './components/GallerySection';
import FeesPaymentSection from './components/FeesPaymentSection';
import CertificateVerification from './components/CertificateVerification';
import InstructorSection from './components/InstructorSection';
import TestimonialsSection from './components/TestimonialsSection';
import BlogAdmissionBanner from './components/BlogAdmissionBanner';
import FAQSection from './components/FAQSection';
import Footer from './components/Footer';
import FloatingContactBar from './components/FloatingContactBar';
import CookieConsentBanner from './components/CookieConsentBanner';
import NotFoundPage from './components/NotFoundPage';
import { PrivacyPolicyPage, TermsConditionsPage } from './components/LegalPages';
import { Course } from './types';
import { adminStore } from './services/adminStore';
import { syncDynamicSEOSchema } from './services/seoService';
import { knowledgeBaseService } from './services/knowledgeBaseService';
import { matchSeoRoute } from './data/seoConfig';
import { initOptionalGa4IfConfigured, trackAnalyticsEvent } from './services/analyticsService';

const CourseModal = lazy(() => import('./components/CourseModal'));
const AdmissionModal = lazy(() => import('./components/AdmissionModal'));
const StudentPortal = lazy(() => import('./components/StudentPortal'));
const AdminDashboard = lazy(() => import('./components/AdminDashboard'));
const SearchModal = lazy(() => import('./components/SearchModal'));
const AIChatAssistant = lazy(() => import('./components/AIChatAssistant'));

type ActiveRouteView = 'main' | 'privacy-policy' | 'terms-and-conditions' | 'not-found';

export default function App() {
  const [activeView, setActiveView] = useState<ActiveRouteView>(() => {
    if (typeof window === 'undefined') return 'main';
    const route = matchSeoRoute(window.location.pathname || '/');
    if (route.sectionId === 'privacy-policy') return 'privacy-policy';
    if (route.sectionId === 'terms-and-conditions') return 'terms-and-conditions';
    if (route.sectionId === 'not-found') return 'not-found';
    return 'main';
  });
  const [cookieModalForced, setCookieModalForced] = useState(false);
  const [isApplyModalOpen, setIsApplyModalOpen] = useState(false);
  const [isSearchModalOpen, setIsSearchModalOpen] = useState(false);
  const [isStudentPortalOpen, setIsStudentPortalOpen] = useState(false);
  const [isAdminDashboardOpen, setIsAdminDashboardOpen] = useState(false);
  const [selectedCourseForModal, setSelectedCourseForModal] = useState<Course | null>(null);
  const [preSelectedCourseTitle, setPreSelectedCourseTitle] = useState('');
  const [portalPrefillId, setPortalPrefillId] = useState<string | undefined>(undefined);

  useEffect(() => {
    const checkAdminRoute = () => {
      if (window.location.hash === '#admin' || new URLSearchParams(window.location.search).get('admin') === '1') {
        setIsAdminDashboardOpen(true);
      }
    };

    const handleSeoRouteNavigation = () => {
      const pathname = window.location.pathname || '/';
      const route = matchSeoRoute(pathname);
      syncDynamicSEOSchema();
      trackAnalyticsEvent('page_view', { path: pathname, routeSection: route.sectionId });

      if (route.sectionId === 'privacy-policy') {
        setActiveView('privacy-policy');
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }
      if (route.sectionId === 'terms-and-conditions') {
        setActiveView('terms-and-conditions');
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }
      if (route.sectionId === 'not-found') {
        setActiveView('not-found');
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }

      setActiveView('main');

      if (route.path === '/' && !new URLSearchParams(window.location.search).get('q')) {
        return;
      }

      if (new URLSearchParams(window.location.search).get('q')) {
        setIsSearchModalOpen(true);
      }

      window.setTimeout(() => {
        if (route.sectionId === 'december-special') {
          document.getElementById('december-special')?.scrollIntoView({ behavior: 'smooth' });
        } else if (route.sectionId === 'courses') {
          document.getElementById('courses')?.scrollIntoView({ behavior: 'smooth' });
          if (route.courseId) {
            const matched = adminStore.getCourses().find((c) => c.id === route.courseId);
            if (matched) {
              setSelectedCourseForModal(matched);
              trackAnalyticsEvent('course_viewed', { course: matched.title });
            }
          }
        }
      }, 150);
    };

    initOptionalGa4IfConfigured();
    checkAdminRoute();
    handleSeoRouteNavigation();
    const stopAutoTrainer = knowledgeBaseService.initAutoTrainer();

    const syncSeo = () => syncDynamicSEOSchema();
    window.addEventListener('hashchange', checkAdminRoute);
    window.addEventListener('popstate', handleSeoRouteNavigation);
    window.addEventListener('skillai_data_updated', syncSeo);
    return () => {
      stopAutoTrainer();
      window.removeEventListener('hashchange', checkAdminRoute);
      window.removeEventListener('popstate', handleSeoRouteNavigation);
      window.removeEventListener('skillai_data_updated', syncSeo);
    };
  }, []);

  const navigateToPath = (targetPath: string, hashId?: string) => {
    window.history.pushState({}, '', targetPath);
    window.dispatchEvent(new PopStateEvent('popstate'));
    if (hashId) {
      window.setTimeout(() => {
        document.getElementById(hashId)?.scrollIntoView({ behavior: 'smooth' });
      }, 100);
    }
  };

  const handleOpenApplyModal = (courseTitle: string = '') => {
    setPreSelectedCourseTitle(courseTitle);
    setIsApplyModalOpen(true);
  };

  const handleOpenStudentPortal = (studentId?: string) => {
    if (studentId) {
      setPortalPrefillId(studentId);
    }
    setIsStudentPortalOpen(true);
  };

  const handleSelectCourseById = (courseId: string) => {
    const found = adminStore.getCourses().find((c) => c.id === courseId);
    if (found) {
      trackAnalyticsEvent('course_viewed', { course: found.title });
      setSelectedCourseForModal(found);
    }
  };

  const scrollToCourses = () => {
    const el = document.getElementById('courses');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const scrollToAbout = () => {
    const el = document.getElementById('about');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="min-h-screen bg-[#030814] text-slate-100 relative selection:bg-cyan-500 selection:text-black font-sans antialiased overflow-x-hidden">
      {/* 3D Particle Network Canvas */}
      <ParticleCanvas />

      {/* Main Navigation Bar */}
      <Navbar
        onOpenApplyModal={() => handleOpenApplyModal()}
        onOpenSearchModal={() => setIsSearchModalOpen(true)}
        onOpenStudentPortal={() => handleOpenStudentPortal()}
        onSelectCourse={handleSelectCourseById}
      />

      {/* Main Content View: Legal, Custom 404, or Main Portal */}
      {activeView === 'privacy-policy' ? (
        <PrivacyPolicyPage
          onBackHome={() => navigateToPath('/', 'home')}
          onNavigateLegal={(path) => navigateToPath(path)}
        />
      ) : activeView === 'terms-and-conditions' ? (
        <TermsConditionsPage
          onBackHome={() => navigateToPath('/', 'home')}
          onNavigateLegal={(path) => navigateToPath(path)}
        />
      ) : activeView === 'not-found' ? (
        <NotFoundPage
          requestedPath={typeof window !== 'undefined' ? window.location.pathname : '/404'}
          onNavigateHome={() => navigateToPath('/', 'home')}
          onNavigateDecSpecial={() => navigateToPath('/december-special', 'december-special')}
          onNavigateCourses={() => navigateToPath('/', 'courses')}
        />
      ) : (
        <main className="relative z-10">
          {/* 1. Home / Hero Section */}
          <Hero
            onOpenApplyModal={() => handleOpenApplyModal()}
            onExploreCourses={scrollToCourses}
          />

          {/* 1b. Dedicated December Special 2026 Intensive Program Section */}
          <DecemberSpecialSection
            onSelectCourse={(course) => {
              trackAnalyticsEvent('course_viewed', { course: course.title });
              setSelectedCourseForModal(course);
            }}
            onOpenApplyModal={(title) => handleOpenApplyModal(title)}
          />

          {/* 2. Why Choose SkillAI Section */}
          <WhyChooseSection onLearnMore={scrollToAbout} />

          {/* 3. About SkillAI Section & Stats Counter */}
          <AboutSection onOpenApplyModal={() => handleOpenApplyModal()} />

          {/* 4. Categorized Courses Catalog */}
          <CoursesSection
            onSelectCourse={(course) => {
              trackAnalyticsEvent('course_viewed', { course: course.title });
              setSelectedCourseForModal(course);
            }}
            onOpenApplyModalWithCourse={(title) => handleOpenApplyModal(title)}
          />

          {/* 4b. SkillAI Business & AI Services */}
          <ServicesSection />

          {/* 5. Student Projects / Portfolio */}
          <ProjectsSection />

          {/* 5b. Student Task Videos Showcase */}
          <StudentTaskVideosSection />

          {/* 6. Learning Pathways */}
          <PathwaysSection
            onOpenApplyModal={() => handleOpenApplyModal()}
            onExploreCourses={scrollToCourses}
          />

          {/* 7. Campus Life & Learning Environment Gallery */}
          <GallerySection />

          {/* 8. Easy Enrollment & Fees Payment */}
          <FeesPaymentSection onOpenApplyModal={() => handleOpenApplyModal()} />

          {/* 9. Official Certificate Verification System */}
          <CertificateVerification />

          {/* 10. Meet Your Instructor / Founder */}
          <InstructorSection />

          {/* 11. Student Reviews / Testimonials */}
          <TestimonialsSection />

          {/* 12. Blog & Admission Dual Banner */}
          <BlogAdmissionBanner onOpenApplyModal={() => handleOpenApplyModal()} />

          {/* 13. Institute FAQs & Local Nankana Sahib Campus Info (AEO & GEO) */}
          <FAQSection onOpenApplyModal={() => handleOpenApplyModal()} />
        </main>
      )}

      {/* Footer */}
      <Footer
        onOpenApplyModal={() => handleOpenApplyModal()}
        onOpenStudentPortal={() => handleOpenStudentPortal()}
        onOpenAdminDashboard={() => setIsAdminDashboardOpen(true)}
        onSelectCourse={handleSelectCourseById}
        onNavigatePath={(p) => navigateToPath(p)}
        onOpenCookieSettings={() => setCookieModalForced(true)}
      />

      {/* Floating Quick Action Contacts (WhatsApp & Phone) */}
      <FloatingContactBar onOpenApplyModal={() => handleOpenApplyModal()} />

      {/* Cookie & Analytics Consent Banner */}
      <CookieConsentBanner
        onOpenPrivacy={() => navigateToPath('/privacy-policy')}
        onOpenTerms={() => navigateToPath('/terms-and-conditions')}
        forceOpen={cookieModalForced}
        onCloseForceOpen={() => setCookieModalForced(false)}
      />

      {/* Lazy-Loaded Heavy Modals & Assistants for Fast Initial Page Load */}
      <Suspense fallback={null}>
        <AIChatAssistant onOpenApplyModal={handleOpenApplyModal} />

        {isApplyModalOpen && (
          <AdmissionModal
            isOpen={isApplyModalOpen}
            onClose={() => setIsApplyModalOpen(false)}
            preSelectedCourse={preSelectedCourseTitle}
            onOpenStudentPortal={handleOpenStudentPortal}
          />
        )}

        {selectedCourseForModal && (
          <CourseModal
            course={selectedCourseForModal}
            onClose={() => setSelectedCourseForModal(null)}
            onEnroll={(title) => handleOpenApplyModal(title)}
          />
        )}

        {isStudentPortalOpen && (
          <StudentPortal
            isOpen={isStudentPortalOpen}
            onClose={() => setIsStudentPortalOpen(false)}
            prefillStudentId={portalPrefillId}
            onOpenApplyModal={() => {
              setIsStudentPortalOpen(false);
              handleOpenApplyModal();
            }}
          />
        )}

        {isAdminDashboardOpen && (
          <AdminDashboard
            isOpen={isAdminDashboardOpen}
            onClose={() => setIsAdminDashboardOpen(false)}
            onOpenStudentPortal={() => {
              setIsAdminDashboardOpen(false);
              setIsStudentPortalOpen(true);
            }}
          />
        )}

        {isSearchModalOpen && (
          <SearchModal
            isOpen={isSearchModalOpen}
            onClose={() => setIsSearchModalOpen(false)}
            onSelectCourse={(course) => setSelectedCourseForModal(course)}
          />
        )}
      </Suspense>
    </div>
  );
}
