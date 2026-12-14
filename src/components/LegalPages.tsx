import { ArrowLeft, ShieldCheck, FileText, Mail, MapPin, Phone } from 'lucide-react';
import { INSTITUTE_INFO } from '../data/instituteData';

interface LegalPageProps {
  onBackHome: () => void;
  onNavigateLegal: (path: '/privacy-policy' | '/terms-and-conditions') => void;
}

export function PrivacyPolicyPage({ onBackHome, onNavigateLegal }: LegalPageProps) {
  return (
    <main className="min-h-screen bg-[#030914] text-slate-200 pt-24 pb-20 px-4 sm:px-6 lg:px-8 relative z-10 text-left">
      <div className="max-w-4xl mx-auto space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-6">
          <button
            type="button"
            onClick={onBackHome}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#071328] border border-cyan-500/30 text-cyan-300 hover:text-white text-sm font-semibold transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Home</span>
          </button>

          <button
            type="button"
            onClick={() => onNavigateLegal('/terms-and-conditions')}
            className="text-xs font-semibold text-amber-300 hover:underline cursor-pointer"
          >
            View Terms &amp; Conditions →
          </button>
        </div>

        <header className="space-y-3">
          <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-cyan-400">
            <ShieldCheck className="w-4 h-4" />
            <span>SkillAI Tech Institute Nankana · Legal &amp; Data Protection</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-white font-display">
            Privacy Policy
          </h1>
          <p className="text-sm text-slate-400">
            Effective Date: December 13, 2026 · Last Updated: December 13, 2026
          </p>
        </header>

        <div className="space-y-6 bg-[#061124] border border-slate-800 rounded-2xl p-6 sm:p-8 text-sm leading-relaxed text-slate-300">
          <section className="space-y-2">
            <h2 className="text-lg font-bold text-white">1. Information We Collect</h2>
            <p>
              When you apply for a course (including the December Special 2026 AI Automation &amp; Agentic AI Engineering program), sign in to the Student Portal (LMS), or verify a certificate on SkillAI Tech Institute, we collect only the information needed to process admissions and deliver training:
            </p>
            <ul className="list-disc pl-5 space-y-1 text-slate-300">
              <li>Student identity &amp; contact details: full name, father’s name, WhatsApp number, email address, city, and educational background.</li>
              <li>Enrollment &amp; fee verification details: selected course, mode (Online/Physical), batch timing, paid amount, payment method (JazzCash, EasyPaisa, or UBL Bank), Transaction ID (TID), and uploaded payment receipt (JPG, PNG, or PDF).</li>
              <li>Academic records: attendance logs, assignment submissions, lecture completion status, and verified certificate IDs.</li>
            </ul>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-bold text-white">2. How We Store &amp; Protect Your Data</h2>
            <p>
              Submitted admission applications and fee receipts are transmitted over encrypted HTTPS connections to our secure server backend, recorded in our internal <strong>SkillAI Student Database</strong> (Google Sheets), and fee receipts are archived privately inside a restricted Google Drive folder organized by year, month, and Student ID. Sensitive credentials and webhook keys are never exposed in browser code, and student portal passwords are stored as cryptographic hashes—never plaintext.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-bold text-white">3. Cookies &amp; Analytics</h2>
            <p>
              We use essential browser storage for Student Portal sessions and preference memory. Optional privacy-first usage analytics (page views, course interest, and admission conversion events without selling personal data) are activated only if you click <strong>Accept All</strong> on our Cookie Consent banner. You can change your preference anytime from the footer.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-bold text-white">4. Email &amp; WhatsApp Communications</h2>
            <p>
              We use your email address and WhatsApp number strictly to send admission confirmation notices, payment verification updates, Student Portal (LMS) credentials, class links, and official support messages. We never sell or rent student contact data to third-party advertisers.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-bold text-white">5. Your Rights &amp; Contact Information</h2>
            <p>
              You may request access, correction, or deletion of your personal admission records by contacting our administration office:
            </p>
            <div className="mt-3 p-4 rounded-xl bg-[#030914] border border-slate-800 space-y-1.5 text-xs">
              <p className="flex items-center gap-2"><Mail className="w-3.5 h-3.5 text-cyan-400" /> <span>{INSTITUTE_INFO.email} / skillaitechinstitute@gmail.com</span></p>
              <p className="flex items-center gap-2"><Phone className="w-3.5 h-3.5 text-cyan-400" /> <span>{INSTITUTE_INFO.phone}</span></p>
              <p className="flex items-center gap-2"><MapPin className="w-3.5 h-3.5 text-cyan-400" /> <span>{INSTITUTE_INFO.address}</span></p>
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}

export function TermsConditionsPage({ onBackHome, onNavigateLegal }: LegalPageProps) {
  return (
    <main className="min-h-screen bg-[#030914] text-slate-200 pt-24 pb-20 px-4 sm:px-6 lg:px-8 relative z-10 text-left">
      <div className="max-w-4xl mx-auto space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-6">
          <button
            type="button"
            onClick={onBackHome}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#071328] border border-cyan-500/30 text-cyan-300 hover:text-white text-sm font-semibold transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Home</span>
          </button>

          <button
            type="button"
            onClick={() => onNavigateLegal('/privacy-policy')}
            className="text-xs font-semibold text-cyan-300 hover:underline cursor-pointer"
          >
            View Privacy Policy →
          </button>
        </div>

        <header className="space-y-3">
          <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-amber-400">
            <FileText className="w-4 h-4" />
            <span>SkillAI Tech Institute Nankana · Student Agreement</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-white font-display">
            Terms &amp; Conditions
          </h1>
          <p className="text-sm text-slate-400">
            Effective Date: December 13, 2026 · Applicable to Campus &amp; Online Students
          </p>
        </header>

        <div className="space-y-6 bg-[#061124] border border-slate-800 rounded-2xl p-6 sm:p-8 text-sm leading-relaxed text-slate-300">
          <section className="space-y-2">
            <h2 className="text-lg font-bold text-white">1. Admission &amp; Fee Verification</h2>
            <p>
              All online and physical enrollments remain in <strong>Pending Verification</strong> status until SkillAI Administration verifies the submitted Transaction ID (TID) and fee payment receipt (JazzCash, EasyPaisa, or UBL Bank). Duplicate or fabricated payment proofs are automatically rejected and blocked.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-bold text-white">2. Tuition, Installments &amp; Special Cohorts</h2>
            <p>
              Course fees (including Rs. 10,000 for the 30-day December Special 2026 AI Automation &amp; Agentic AI Engineering cohort and monthly tuition for regular courses) must be cleared according to your agreed schedule. Remaining fee balances must be paid prior to final capstone evaluation and certificate issuance. Fees paid for confirmed seats are generally non-refundable once classes commence, except where SkillAI cancels a batch.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-bold text-white">3. Student Portal (LMS) &amp; Intellectual Property</h2>
            <p>
              Recorded lectures, workflow JSON templates, code boilerplates, and PDF notes inside the Student Portal are licensed exclusively for individual enrolled learners. Sharing portal credentials, redistributing paid recordings publicly, or scraping proprietary courseware is strictly prohibited and may result in account suspension.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-bold text-white">4. Certification &amp; Conduct</h2>
            <p>
              Official SkillAI Tech Institute certificates with verifiable Credential IDs are awarded only to students who complete required coursework, practical assignments, and final capstone projects in good standing. Students are expected to maintain respectful conduct in both physical Nankana Sahib labs and live Zoom classes.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="text-lg font-bold text-white">5. Inquiries</h2>
            <p>
              Questions regarding these Terms &amp; Conditions may be directed to{' '}
              <a href={`mailto:${INSTITUTE_INFO.email}`} className="text-cyan-300 hover:underline">
                {INSTITUTE_INFO.email}
              </a>{' '}
              or WhatsApp{' '}
              <a href={INSTITUTE_INFO.whatsappUrl} target="_blank" rel="noreferrer" className="text-emerald-300 hover:underline">
                {INSTITUTE_INFO.phone}
              </a>.
            </p>
          </section>
        </div>
      </div>
    </main>
  );
}
