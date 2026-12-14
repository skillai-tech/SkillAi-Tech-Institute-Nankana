import { 
  AdmissionApplication, 
  InstructorProfile, 
  ScheduledClassSession, 
  AutomationLog, 
  AdminRole,
  PortalStudent,
  Course,
  AnnouncementItem
} from '../types';
import { COURSES, INSTITUTE_INFO } from '../data/instituteData';
import { portalStore } from './portalStore';
import { calculateCoursePricing } from './feeCalculator';
import {
  checkRateLimit,
  recordFailedAttempt,
  clearRateLimit,
  verifyPasswordHash,
  hashPasswordPBKDF2,
  createAdminSession,
  clearAdminSession,
  touchAdminSession,
  validatePasswordStrength,
  canPerformAdminAction
} from './securityService';

const APPLICATIONS_STORAGE_KEY = 'skillai_admin_applications_v1';
const INSTRUCTORS_STORAGE_KEY = 'skillai_admin_instructors_v1';
const CLASSES_STORAGE_KEY = 'skillai_admin_classes_v1';
const COURSES_STORAGE_KEY = 'skillai_admin_courses_v1';
const ANNOUNCEMENTS_STORAGE_KEY = 'skillai_admin_announcements_v1';
const AUTOMATION_LOGS_KEY = 'skillai_admin_automation_logs_v1';
const SETTINGS_STORAGE_KEY = 'skillai_admin_settings_v1';
const ADMIN_AUTH_STORAGE_KEY = 'skillai_admin_auth_v1';
const COURSES_PRICING_MIGRATION_KEY = 'skillai_courses_pricing_v2_2026';
const DECEMBER_SPECIAL_MIGRATION_KEY = 'skillai_dec_special_2026_added_v1';

const DEFAULT_ADMIN_EMAILS = ['skillaitechinstitute@gmail.com', 'zeeshan@skillai.pk', 'admin@skillai.pk'];
const DEFAULT_ADMIN_PASSWORD_HASH = 'ebbd2f71e0d0d735cb60b4814b1028f306d4e2a4249c86f00030ec1d673d966a';

// Seed Initial Applications
const DEFAULT_APPLICATIONS: AdmissionApplication[] = [
  {
    id: 'APP-2026-901',
    fullName: 'Hamza Tariq',
    fatherName: 'Tariq Javed',
    whatsapp: '0302-7654321',
    email: 'hamza.tariq@gmail.com',
    city: 'Nankana Sahib',
    education: 'Intermediate / ICS',
    course: 'AI Automation & Agentic AI',
    mode: 'Physical Campus (Lab 1)',
    timing: 'Evening (5:00 PM – 7:00 PM)',
    referralSource: 'Instagram Ads',
    appliedDate: '27 Sep 2026',
    status: 'New',
    notes: 'Very interested in n8n automation and building customer support bots.'
  },
  {
    id: 'APP-2026-902',
    fullName: 'Ayesha Noor',
    fatherName: 'Noor Muhammad',
    whatsapp: '0304-1239876',
    email: 'ayesha.noor@outlook.com',
    city: 'Lahore (Online)',
    education: 'BS Computer Science',
    course: 'Full Stack Web Development',
    mode: 'Online Live (Zoom / Portal)',
    timing: 'Night (7:30 PM – 9:30 PM)',
    referralSource: 'Friend Recommendation',
    appliedDate: '26 Sep 2026',
    status: 'Contacted',
    notes: 'Inquired about weekend project reviews and Zoom recordings.'
  },
  {
    id: 'APP-2026-903',
    fullName: 'Bilal Hassan',
    fatherName: 'Hassan Raza',
    whatsapp: '0300-8889911',
    email: 'bilal.h@yahoo.com',
    city: 'Nankana Sahib',
    education: 'Matriculation',
    course: 'Python Programming',
    mode: 'Physical Campus (Lab 1)',
    timing: 'Morning (10:00 AM – 12:00 PM)',
    referralSource: 'Campus Flyer in Housing Colony',
    appliedDate: '25 Sep 2026',
    status: 'Interview',
    notes: 'Completed entry assessment test. Passed with 88% marks.'
  },
  {
    id: 'APP-2026-904',
    fullName: 'Zainab Fatima',
    fatherName: 'Muhammad Aslam',
    whatsapp: '0305-5554321',
    email: 'zainab.f@gmail.com',
    city: 'Sheikhupura',
    education: 'BS Mathematics',
    course: 'Data Analytics & Power BI',
    mode: 'Online Live (Zoom / Portal)',
    timing: 'Evening (5:00 PM – 7:00 PM)',
    referralSource: 'Facebook Page',
    appliedDate: '24 Sep 2026',
    status: 'Enrolled',
    notes: 'Enrolled in Batch 4. Payment confirmed via JazzCash.'
  }
];

// Seed Initial Instructors
const DEFAULT_INSTRUCTORS: InstructorProfile[] = [
  {
    id: 'INS-01',
    name: 'Zeeshan Abdul Jabbar',
    title: 'Lead AI Engineer & Founder',
    qualification: 'MSc IT | Certified AI Automation Architect',
    bio: 'Founder of SkillAI Tech Institute Nankana. Specialized in Agentic AI, Autonomous Workflows, LangGraph, CrewAI, and Modern Web Applications.',
    expertise: ['Agentic AI', 'CrewAI', 'LangChain', 'n8n Automation', 'Full Stack MERN', 'Python'],
    assignedCourses: ['AI Automation & Agentic AI', 'AI Chatbot & Voice Agent', 'Python Programming', 'Full Stack Web Development'],
    phone: '0301-4870303',
    email: 'zeeshan@skillai.pk',
    status: 'Active',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80'
  },
  {
    id: 'INS-02',
    name: 'Engr. Haris Sohail',
    title: 'Senior Full Stack & Cloud Developer',
    qualification: 'BS Software Engineering',
    bio: 'Expert in React 19, Node.js, Next.js, and PostgreSQL deployments with 5+ years of freelance experience.',
    expertise: ['React / Next.js', 'Express API', 'PostgreSQL', 'Docker', 'Tailwind CSS'],
    assignedCourses: ['Full Stack Web Development', 'Mobile App Development (React Native)'],
    phone: '0302-9988776',
    email: 'haris@skillai.pk',
    status: 'Active'
  },
  {
    id: 'INS-03',
    name: 'Maryam Siddiqui',
    title: 'Data Science & BI Specialist',
    qualification: 'M.Phil Data Science',
    bio: 'Hands-on trainer for Python Pandas, Power BI Dashboards, SQL, and Predictive Analytics.',
    expertise: ['Power BI', 'SQL Server', 'Python Pandas', 'Excel Advanced', 'Machine Learning'],
    assignedCourses: ['Data Analytics & Power BI', 'AI for Everyone & Office Productivity'],
    phone: '0303-1122334',
    email: 'maryam@skillai.pk',
    status: 'Active'
  }
];

// Seed Initial Scheduled Classes
const DEFAULT_CLASSES: ScheduledClassSession[] = [
  {
    id: 'CLS-101',
    courseTitle: 'AI Automation & Agentic AI',
    topic: 'Building Autonomous Sales Agents with n8n & Google Sheets Webhooks',
    instructorName: 'Zeeshan Abdul Jabbar',
    date: 'Today, 27 Sep 2026',
    day: 'Today',
    time: '06:30 PM – 08:30 PM',
    classroom: 'Lab 1 (Workstations 1–25)',
    zoomMeetLink: 'https://zoom.us/j/skillai-batch4-live',
    mode: 'Hybrid',
    status: 'Scheduled'
  },
  {
    id: 'CLS-102',
    courseTitle: 'Full Stack Web Development',
    topic: 'RESTful API Design with Express & MongoDB Authentication',
    instructorName: 'Engr. Haris Sohail',
    date: 'Today, 27 Sep 2026',
    day: 'Today',
    time: '05:00 PM – 07:00 PM',
    classroom: 'Lab 2 & Zoom Online',
    zoomMeetLink: 'https://zoom.us/j/skillai-web-batch2',
    mode: 'Hybrid',
    status: 'Scheduled'
  },
  {
    id: 'CLS-103',
    courseTitle: 'Python Programming',
    topic: 'Object Oriented Programming (OOP) & Custom Modules',
    instructorName: 'Zeeshan Abdul Jabbar',
    date: 'Tomorrow, 28 Sep 2026',
    day: 'Monday',
    time: '10:00 AM – 12:00 PM',
    classroom: 'Lab 1',
    zoomMeetLink: 'https://zoom.us/j/skillai-python-morning',
    mode: 'Physical',
    status: 'Scheduled'
  }
];

// Seed Initial Automation Logs
const DEFAULT_AUTOMATION_LOGS: AutomationLog[] = [
  {
    id: 'LOG-501',
    event: 'Website Admission Received',
    source: 'Website Apply Form',
    destination: 'Admin Dashboard & Google Sheets',
    details: 'Student application received for Agentic AI. Synced to SkillAI Google Sheet row #142.',
    timestamp: '10 minutes ago',
    status: 'Success'
  },
  {
    id: 'LOG-502',
    event: 'WhatsApp Notification Dispatched',
    source: 'n8n WhatsApp API Webhook',
    destination: '+92 301 4870303 & Student Mobile',
    details: 'Automated welcome message sent with course curriculum and orientation timing.',
    timestamp: '10 minutes ago',
    status: 'Success'
  },
  {
    id: 'LOG-503',
    event: 'LMS Student Account Provisioned',
    source: 'Admin Store / LMS',
    destination: 'Student Portal LMS v2.4',
    details: 'Created Student ID SKL-2026-00125 with auto-enrolled lectures and assignments.',
    timestamp: '25 minutes ago',
    status: 'Success'
  }
];

class AdminStore {
  private applications: AdmissionApplication[] = [];
  private instructors: InstructorProfile[] = [];
  private scheduledClasses: ScheduledClassSession[] = [];
  private courses: Course[] = [];
  private announcements: AnnouncementItem[] = [];
  private automationLogs: AutomationLog[] = [];
  private activeRole: AdminRole = 'super-admin';
  private instituteSettings = {
    instituteName: 'SkillAI Tech Institute Nankana',
    tagline: 'Build Your Future With AI · Future Skills for Future Leaders',
    ceo: 'Zeeshan Abdul Jabbar',
    phone: '0301-4870303',
    whatsapp: '0301-4870303',
    email: 'skillaitechinstitute@gmail.com',
    address: 'Y/272 Housing Colony, Nankana Sahib, Punjab, Pakistan',
    establishedYear: '2024',
    googleSheetsSyncEnabled: true,
    n8nWebhookUrl: 'https://n8n.skillai.pk/webhook/admission-intake',
    whatsappAutoReplyEnabled: true
  };

  constructor() {
    this.loadFromStorage();
  }

  private loadFromStorage() {
    if (typeof window === 'undefined') return;
    try {
      const apps = localStorage.getItem(APPLICATIONS_STORAGE_KEY);
      this.applications = apps ? JSON.parse(apps) : DEFAULT_APPLICATIONS;

      const ins = localStorage.getItem(INSTRUCTORS_STORAGE_KEY);
      this.instructors = ins ? JSON.parse(ins) : DEFAULT_INSTRUCTORS;

      const cls = localStorage.getItem(CLASSES_STORAGE_KEY);
      this.scheduledClasses = cls ? JSON.parse(cls) : DEFAULT_CLASSES;

      const crs = localStorage.getItem(COURSES_STORAGE_KEY);
      if (crs) {
        let parsedCourses: Course[] = JSON.parse(crs);
        const alreadyMigrated = localStorage.getItem(COURSES_PRICING_MIGRATION_KEY) === '1';
        if (!alreadyMigrated && Array.isArray(parsedCourses) && parsedCourses.length > 0) {
          const keptFirstThreeIds = new Set([
            'agentic-ai-automation',
            'ai-chatbot-voice',
            'python-programming',
            'ai-automation-agentic-engineering-dec2026'
          ]);
          parsedCourses = parsedCourses.map((course, idx) => {
            const isFirstThree = idx < 3 && keptFirstThreeIds.has(course.id);
            const isLastCourse = course.id === 'ai-for-everyone';
            const freshTemplate = COURSES.find((c) => c.id === course.id);

            const nextCourse: Course = { ...course };
            if (!isFirstThree && !keptFirstThreeIds.has(course.id)) {
              nextCourse.fee = 'PKR 5,000 / month';
              nextCourse.feePKR = 5000;
            }
            if (isLastCourse) {
              nextCourse.duration = '3 Months';
              if (freshTemplate) {
                nextCourse.description = freshTemplate.description;
                nextCourse.syllabus = freshTemplate.syllabus;
              }
            }
            return nextCourse;
          });
          localStorage.setItem(COURSES_STORAGE_KEY, JSON.stringify(parsedCourses));
          localStorage.setItem(COURSES_PRICING_MIGRATION_KEY, '1');
        }

        const decSpecialMigrated = localStorage.getItem(DECEMBER_SPECIAL_MIGRATION_KEY) === '1';
        if (!decSpecialMigrated && Array.isArray(parsedCourses)) {
          const decTemplate = COURSES.find((c) => c.id === 'ai-automation-agentic-engineering-dec2026');
          const alreadyHasDec = parsedCourses.some((c) => c.id === 'ai-automation-agentic-engineering-dec2026');
          if (decTemplate && !alreadyHasDec) {
            const deepIdx = parsedCourses.findIndex((c) => c.id === 'deep-learning');
            const insertAt = deepIdx >= 0 ? deepIdx + 1 : parsedCourses.length;
            parsedCourses = [
              ...parsedCourses.slice(0, insertAt),
              decTemplate,
              ...parsedCourses.slice(insertAt)
            ];
            localStorage.setItem(COURSES_STORAGE_KEY, JSON.stringify(parsedCourses));
          }
          localStorage.setItem(DECEMBER_SPECIAL_MIGRATION_KEY, '1');
        }

        let normalizedCoursesChanged = false;
        parsedCourses = parsedCourses.map((course) => {
          const pricing = calculateCoursePricing(course);
          if (pricing.isPerMonth && course.fee !== pricing.displayFee) {
            normalizedCoursesChanged = true;
            return { ...course, fee: pricing.displayFee, feePKR: pricing.unitFee };
          }
          return course;
        });
        if (normalizedCoursesChanged) {
          localStorage.setItem(COURSES_STORAGE_KEY, JSON.stringify(parsedCourses));
        }

        this.courses = parsedCourses;
      } else {
        this.courses = COURSES;
        localStorage.setItem(COURSES_PRICING_MIGRATION_KEY, '1');
        localStorage.setItem(DECEMBER_SPECIAL_MIGRATION_KEY, '1');
      }

      const anns = localStorage.getItem(ANNOUNCEMENTS_STORAGE_KEY);
      this.announcements = anns ? JSON.parse(anns) : [
        {
          id: 'ann-1',
          title: 'Orientation & Class Timetable Announcement',
          content: 'All enrolled students are requested to join the onboarding session this Sunday at 04:00 PM in Lab 1.',
          date: 'Today',
          author: 'Zeeshan Abdul Jabbar (SkillAI Administration)',
          priority: 'high'
        },
        {
          id: 'ann-2',
          title: 'Free Weekend Workshop on Agentic AI & n8n Workflows',
          content: 'Live interactive weekend workshop for all enrolled students with recorded access.',
          date: 'Yesterday',
          author: 'Sir Zeeshan',
          priority: 'normal'
        }
      ];

      const logs = localStorage.getItem(AUTOMATION_LOGS_KEY);
      this.automationLogs = logs ? JSON.parse(logs) : DEFAULT_AUTOMATION_LOGS;

      const set = localStorage.getItem(SETTINGS_STORAGE_KEY);
      if (set) {
        this.instituteSettings = { ...this.instituteSettings, ...JSON.parse(set) };
      }
    } catch (e) {
      console.error('Error loading adminStore:', e);
      this.applications = DEFAULT_APPLICATIONS;
      this.instructors = DEFAULT_INSTRUCTORS;
      this.scheduledClasses = DEFAULT_CLASSES;
      this.courses = COURSES;
      this.automationLogs = DEFAULT_AUTOMATION_LOGS;
    }
  }

  private saveToStorage() {
    if (typeof window === 'undefined') return;
    try {
      localStorage.setItem(APPLICATIONS_STORAGE_KEY, JSON.stringify(this.applications));
      localStorage.setItem(INSTRUCTORS_STORAGE_KEY, JSON.stringify(this.instructors));
      localStorage.setItem(CLASSES_STORAGE_KEY, JSON.stringify(this.scheduledClasses));
      localStorage.setItem(COURSES_STORAGE_KEY, JSON.stringify(this.courses));
      localStorage.setItem(ANNOUNCEMENTS_STORAGE_KEY, JSON.stringify(this.announcements));
      localStorage.setItem(AUTOMATION_LOGS_KEY, JSON.stringify(this.automationLogs));
      localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(this.instituteSettings));
      window.dispatchEvent(new CustomEvent('skillai_data_updated'));
    } catch (e) {
      console.error('Error saving adminStore:', e);
    }
  }

  // Active Role Management
  public getActiveRole(): AdminRole {
    return this.activeRole;
  }

  public setActiveRole(role: AdminRole) {
    const prev = this.activeRole;
    this.activeRole = role;
    touchAdminSession(role);
    if (prev !== role) {
      this.addAutomationLog({
        event: 'Admin RBAC Role Switched',
        source: 'Admin Header Role Switcher',
        destination: 'Authorization Engine',
        details: `Active operator view changed from "${prev}" to "${role}".`,
        status: 'Success'
      });
    }
  }

  // Settings
  public getSettings() {
    return this.instituteSettings;
  }

  public updateSettings(updates: Partial<typeof this.instituteSettings>) {
    this.instituteSettings = { ...this.instituteSettings, ...updates };
    this.saveToStorage();
  }

  // --- ADMIN AUTHENTICATION & SESSION ---
  private getStoredAdminAuth(): { adminEmails: string[]; passwordHash: string } {
    if (typeof window !== 'undefined') {
      try {
        const raw = localStorage.getItem(ADMIN_AUTH_STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed.adminEmails) && typeof parsed.passwordHash === 'string') {
            return parsed;
          }
        }
      } catch (e) {
        console.error('Error loading admin auth:', e);
      }
    }
    return {
      adminEmails: DEFAULT_ADMIN_EMAILS,
      passwordHash: DEFAULT_ADMIN_PASSWORD_HASH
    };
  }

  public getPrimaryAdminEmail(): string {
    return this.getStoredAdminAuth().adminEmails[0] || 'skillaitechinstitute@gmail.com';
  }

  public signOutAdmin(): void {
    clearAdminSession();
  }

  public async verifyAdminCredentials(
    identifier: string,
    password: string
  ): Promise<{
    ok: boolean;
    reason?: 'invalid_email' | 'wrong_password' | 'rate_limited';
    retryAfterSec?: number;
    remainingAttempts?: number;
  }> {
    const rate = checkRateLimit('admin_login');
    if (!rate.allowed) {
      return { ok: false, reason: 'rate_limited', retryAfterSec: rate.retryAfterSec };
    }

    const cleanEmail = identifier.trim().toLowerCase();
    const auth = this.getStoredAdminAuth();
    const emailMatches = auth.adminEmails.some(e => e.toLowerCase() === cleanEmail);
    if (!emailMatches) {
      const attempt = recordFailedAttempt('admin_login', 5, 60 * 1000);
      this.addAutomationLog({
        event: 'Blocked Unauthorized Admin Sign-In Attempt',
        source: 'Admin Sign-In Gate',
        destination: 'Security Audit Log',
        details: `Unrecognized email "${cleanEmail}" failed Admin credential check.${attempt.locked ? ' Temporary 60s lockout triggered.' : ''}`,
        status: 'Failed'
      });
      if (attempt.locked) {
        return { ok: false, reason: 'rate_limited', retryAfterSec: attempt.retryAfterSec };
      }
      return { ok: false, reason: 'invalid_email', remainingAttempts: attempt.remainingAttempts };
    }

    const check = await verifyPasswordHash(password, auth.passwordHash);
    if (!check.valid) {
      const attempt = recordFailedAttempt('admin_login', 5, 60 * 1000);
      this.addAutomationLog({
        event: 'Failed Admin Password Verification',
        source: 'Admin Sign-In Gate',
        destination: 'Security Audit Log',
        details: `Invalid password attempt for ${cleanEmail}.${attempt.locked ? ' Temporary 60s lockout triggered.' : ''}`,
        status: 'Failed'
      });
      if (attempt.locked) {
        return { ok: false, reason: 'rate_limited', retryAfterSec: attempt.retryAfterSec };
      }
      return { ok: false, reason: 'wrong_password', remainingAttempts: attempt.remainingAttempts };
    }

    // Upgrade legacy SHA-256 credential transparently to salted PBKDF2-SHA256
    if (check.needsUpgrade && typeof window !== 'undefined') {
      const pbkdf2Hash = await hashPasswordPBKDF2(password);
      localStorage.setItem(
        ADMIN_AUTH_STORAGE_KEY,
        JSON.stringify({ adminEmails: auth.adminEmails, passwordHash: pbkdf2Hash })
      );
    }

    clearRateLimit('admin_login');
    createAdminSession(cleanEmail, this.activeRole);

    this.addAutomationLog({
      event: 'Admin Session Authenticated',
      source: 'Admin Sign-In Gate',
      destination: 'Security Audit Log',
      details: `Verified Admin sign-in for ${cleanEmail} (Role: ${this.activeRole}).`,
      status: 'Success'
    });

    return { ok: true };
  }

  public async updateAdminCredentials(
    currentPassword: string,
    newEmail: string,
    newPassword?: string
  ): Promise<{ ok: boolean; error?: string }> {
    if (!canPerformAdminAction(this.activeRole, 'manage_admin_credentials')) {
      return { ok: false, error: 'Authorization Denied: Only Super Admin can modify Admin login credentials.' };
    }

    const auth = this.getStoredAdminAuth();
    const currentCheck = await verifyPasswordHash(currentPassword, auth.passwordHash);
    if (!currentCheck.valid) {
      return { ok: false, error: 'Current Admin password is incorrect.' };
    }

    const cleanEmail = newEmail.trim().toLowerCase();
    if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      return { ok: false, error: 'Please enter a valid Admin email address.' };
    }

    let nextHash = auth.passwordHash;
    if (newPassword && newPassword.trim().length > 0) {
      const strength = validatePasswordStrength(newPassword.trim(), 8);
      if (!strength.ok) {
        return { ok: false, error: strength.error };
      }
      nextHash = await hashPasswordPBKDF2(newPassword.trim());
    } else if (currentCheck.needsUpgrade) {
      nextHash = await hashPasswordPBKDF2(currentPassword);
    }

    const updatedEmails = [cleanEmail, ...auth.adminEmails.filter(e => e.toLowerCase() !== cleanEmail)];
    if (typeof window !== 'undefined') {
      localStorage.setItem(
        ADMIN_AUTH_STORAGE_KEY,
        JSON.stringify({ adminEmails: updatedEmails, passwordHash: nextHash })
      );
    }

    this.addAutomationLog({
      event: 'Admin Security Credentials Updated',
      source: 'Admin Control Center Settings',
      destination: 'Admin Authentication Store',
      details: `Salted PBKDF2-SHA256 Admin credentials updated for ${cleanEmail}.`,
      status: 'Success'
    });

    return { ok: true };
  }

  // --- ADMISSIONS & APPLICATIONS ---
  public getApplications(): AdmissionApplication[] {
    this.loadFromStorage();
    return this.applications;
  }

  public addApplication(
    data: Omit<AdmissionApplication, 'id' | 'appliedDate' | 'status'> & {
      status?: AdmissionApplication['status'];
    }
  ): AdmissionApplication {
    this.loadFromStorage();
    const status: AdmissionApplication['status'] = data.status || 'New';
    const newApp: AdmissionApplication = {
      id: `APP-2026-${Math.floor(100 + Math.random() * 900)}`,
      ...data,
      appliedDate: 'Today',
      status
    };

    this.applications.unshift(newApp);

    // Record automated integration event
    const proofSummary = newApp.paymentProof
      ? ` Fee Proof: PKR ${newApp.paymentProof.paidAmount.toLocaleString()} via ${newApp.paymentProof.method} (TID: ${newApp.paymentProof.transactionId}).`
      : '';
    this.addAutomationLog({
      event: status === 'Pending Approval' ? 'New Admission & Fee Proof Received' : 'Online Admission Form Submission',
      source: 'SkillAI Website Admission & Payment Window',
      destination: 'Admin Verification Queue & Email Alert',
      details: status === 'Pending Approval'
        ? `Admission & fee proof from ${newApp.fullName} (${newApp.studentId || newApp.whatsapp}) for ${newApp.course}.${proofSummary} Login pending Admin verification.`
        : `New application from ${newApp.fullName} for ${newApp.course}.${proofSummary}`,
      status: 'Success'
    });

    this.saveToStorage();
    return newApp;
  }

  public updateApplicationStatus(appId: string, status: AdmissionApplication['status'], notes?: string) {
    this.loadFromStorage();
    const app = this.applications.find(a => a.id === appId);
    if (!app) return;
    app.status = status;
    if (notes !== undefined) app.notes = notes;

    this.saveToStorage();
  }

  public deleteApplication(appId: string) {
    this.loadFromStorage();
    this.applications = this.applications.filter(a => a.id !== appId);
    this.saveToStorage();
  }

  // Approve either an application ID or a pending student ID
  public approveStudentRequest(appIdOrStudentId: string): PortalStudent | null {
    this.loadFromStorage();
    const app = this.applications.find(a => a.id === appIdOrStudentId || a.studentId === appIdOrStudentId);
    const students = portalStore.getAllStudents();
    let student = students.find(
      s =>
        s.studentId === appIdOrStudentId ||
        (app?.studentId && s.studentId === app.studentId) ||
        (app && (s.whatsapp.replace(/\D/g, '') === app.whatsapp.replace(/\D/g, '') || s.email.toLowerCase() === app.email.toLowerCase()))
    );

    if (student) {
      student = portalStore.approveStudent(student.studentId) || student;
    } else if (app) {
      student = portalStore.enrollStudentFromAdmission(
        {
          fullName: app.fullName,
          fatherName: app.fatherName,
          whatsappNumber: app.whatsapp,
          email: app.email,
          city: app.city,
          education: app.education,
          course: app.course,
          mode: app.mode,
          timing: app.timing,
          paymentProof: app.paymentProof
        },
        { autoApprove: true, preferredStudentId: app.studentId }
      );
    }

    if (app && student) {
      app.status = 'Enrolled';
      app.studentId = student.studentId;
      if (app.paymentProof) {
        app.paymentProof = {
          ...app.paymentProof,
          verificationStatus: 'Verified',
          verifiedAt: new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }),
          verifiedBy: 'SkillAI Admin'
        };
      }
      app.notes = `Fee Verified & Approved by Admin · LMS Login Active (ID: ${student.studentId})`;
    }

    if (student) {
      this.addAutomationLog({
        event: 'Admin Verified Payment & Approved Portal Access',
        source: 'Admin Approval Queue',
        destination: `LMS Portal (${student.studentId})`,
        details: `${student.name} approved for ${student.enrolledCourse}. Fee proof verified and Student Portal login unlocked.`,
        status: 'Success'
      });

      if (typeof fetch !== 'undefined' && student.email) {
        fetch('/api/admissions/notify', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            eventType: 'approved',
            studentId: student.studentId,
            fullName: student.name,
            email: student.email,
            course: student.enrolledCourse,
            mode: student.enrolledCourses?.[0]?.mode || 'Online + Physical',
            timing: student.enrolledCourses?.[0]?.timing || 'Evening',
            paymentProof: student.paymentProof || app?.paymentProof
          })
        }).catch(() => {});
      }
    }

    this.saveToStorage();
    return student || null;
  }

  public rejectStudentRequest(appIdOrStudentId: string) {
    this.loadFromStorage();
    const app = this.applications.find(a => a.id === appIdOrStudentId || a.studentId === appIdOrStudentId);
    const students = portalStore.getAllStudents();
    const student = students.find(
      s =>
        s.studentId === appIdOrStudentId ||
        (app?.studentId && s.studentId === app.studentId)
    );

    if (student) {
      portalStore.rejectStudent(student.studentId);
    }
    if (app) {
      app.status = 'Rejected';
      if (app.paymentProof) {
        app.paymentProof = {
          ...app.paymentProof,
          verificationStatus: 'Rejected'
        };
      }
      app.notes = 'Registration / payment verification rejected by Admin.';
    }

    this.addAutomationLog({
      event: 'Student Sign-Up Request Rejected',
      source: 'Admin Approval Queue',
      destination: 'Student Access Control',
      details: `Rejected sign-up request for ${student?.name || app?.fullName || appIdOrStudentId}.`,
      status: 'Success'
    });

    this.saveToStorage();
  }

  public freezeStudentAccount(studentId: string, reason: string): PortalStudent | null {
    const student = portalStore.freezeStudent(studentId, reason);
    if (student) {
      this.addAutomationLog({
        event: 'Student Account Frozen by Admin',
        source: 'Admin Control Center',
        destination: `LMS Portal (${student.studentId})`,
        details: `${student.name} frozen. Reason: ${student.freezeReason}. Portal login blocked until unfrozen.`,
        status: 'Success'
      });
      this.saveToStorage();
    }
    return student;
  }

  public unfreezeStudentAccount(studentId: string): PortalStudent | null {
    const student = portalStore.unfreezeStudent(studentId);
    if (student) {
      this.addAutomationLog({
        event: 'Student Account Unfrozen / Reactivated',
        source: 'Admin Control Center',
        destination: `LMS Portal (${student.studentId})`,
        details: `${student.name} unfrozen and portal access restored.`,
        status: 'Success'
      });
      this.saveToStorage();
    }
    return student;
  }

  public resetStudentPasswordByAdmin(studentId: string, newPassword: string): PortalStudent | null {
    const student = portalStore.resetStudentPassword(studentId, newPassword);
    if (student) {
      this.addAutomationLog({
        event: 'Student Password Reset by Admin',
        source: 'Admin Control Center',
        destination: `LMS Portal (${student.studentId})`,
        details: `Password reset completed for ${student.name} (${student.studentId}).`,
        status: 'Success'
      });
      this.saveToStorage();
    }
    return student;
  }

  public recordStudentResetRequest(student: PortalStudent, method: 'self-reset' | 'admin-request') {
    this.addAutomationLog({
      event: method === 'self-reset' ? 'Student Self-Reset Password' : 'Student Password Reset Requested',
      source: 'Student Portal Recovery',
      destination: method === 'self-reset' ? `LMS Portal (${student.studentId})` : 'Admin Support Queue',
      details:
        method === 'self-reset'
          ? `${student.name} (${student.studentId}) verified identity and reset their own portal password.`
          : `${student.name} (${student.studentId}) requested Admin assistance to reset forgotten password.`,
      status: 'Success'
    });
  }

  // 1-Click LMS Student Enrollment / Approval from Application
  public enrollApplicationIntoLMS(appId: string): PortalStudent | null {
    return this.approveStudentRequest(appId);
  }

  // --- INSTRUCTORS ---
  public getInstructors(): InstructorProfile[] {
    this.loadFromStorage();
    return this.instructors;
  }

  public addInstructor(data: Omit<InstructorProfile, 'id'>): InstructorProfile {
    const newIns: InstructorProfile = {
      id: `INS-${String(this.instructors.length + 1).padStart(2, '0')}`,
      ...data
    };
    this.instructors.push(newIns);
    this.saveToStorage();
    return newIns;
  }

  public updateInstructor(id: string, updates: Partial<InstructorProfile>) {
    const ins = this.instructors.find(i => i.id === id);
    if (!ins) return;
    Object.assign(ins, updates);
    this.saveToStorage();
  }

  public deleteInstructor(id: string) {
    this.instructors = this.instructors.filter(i => i.id !== id);
    this.saveToStorage();
  }

  // --- CLASSES & SCHEDULE ---
  public getScheduledClasses(): ScheduledClassSession[] {
    this.loadFromStorage();
    return this.scheduledClasses;
  }

  public addClassSession(data: Omit<ScheduledClassSession, 'id'>): ScheduledClassSession {
    const newSession: ScheduledClassSession = {
      id: `CLS-${Math.floor(100 + Math.random() * 900)}`,
      ...data
    };
    this.scheduledClasses.unshift(newSession);

    // Also push to active students of this course in portalStore!
    const students = portalStore.getAllStudents();
    students.forEach(s => {
      if (s.enrolledCourse.toLowerCase().includes(data.courseTitle.toLowerCase().slice(0, 5))) {
        s.schedule.unshift({
          id: newSession.id,
          day: data.day,
          date: data.date,
          time: data.time,
          topic: data.topic,
          status: 'Upcoming',
          instructor: data.instructorName,
          joinLink: data.zoomMeetLink
        });
        s.notifications.unshift({
          id: `notif-cls-${Date.now()}`,
          title: '📅 New Class Scheduled',
          message: `${data.topic} on ${data.date} at ${data.time} (${data.mode}).`,
          timestamp: 'Just now',
          read: false,
          type: 'class'
        });
      }
    });

    this.saveToStorage();
    return newSession;
  }

  public updateClassSession(id: string, updates: Partial<ScheduledClassSession>) {
    const cls = this.scheduledClasses.find(c => c.id === id);
    if (!cls) return;
    Object.assign(cls, updates);
    this.saveToStorage();
  }

  public deleteClassSession(id: string) {
    this.scheduledClasses = this.scheduledClasses.filter(c => c.id !== id);
    this.saveToStorage();
  }

  // --- ATTENDANCE MANAGEMENT ---
  public markBatchAttendance(courseTitle: string, date: string, attendanceMap: Record<string, 'Present' | 'Absent' | 'Leave' | 'Late'>) {
    const students = portalStore.getAllStudents();

    students.forEach(student => {
      if (student.enrolledCourse.toLowerCase() === courseTitle.toLowerCase() || courseTitle === 'All') {
        const status = attendanceMap[student.studentId] || 'Present';
        
        // Add to history
        student.attendance.history.unshift({
          date,
          day: 'Class Session',
          status,
          topic: `${courseTitle} Lecture Attendance`
        });

        // Update counts
        if (status === 'Present') student.attendance.present += 1;
        else if (status === 'Absent') student.attendance.absent += 1;
        else if (status === 'Leave') student.attendance.leave += 1;
        else if (status === 'Late') student.attendance.late += 1;

        student.attendance.totalSessions += 1;
        student.attendance.percentage = Math.round(
          ((student.attendance.present + student.attendance.late * 0.75) / student.attendance.totalSessions) * 100
        );
        student.attendancePercent = student.attendance.percentage;
      }
    });

    this.addAutomationLog({
      event: 'Daily Attendance Marked',
      source: 'Admin Attendance Sheet',
      destination: 'Student Portals & Attendance Analytics',
      details: `Marked attendance for ${courseTitle} (${date}). Updated records for active students.`,
      status: 'Success'
    });
  }

  // --- COURSES & PROGRAMS CRUD ---
  public getCourses(): Course[] {
    this.loadFromStorage();
    return this.courses;
  }

  public addCourse(data: Partial<Course>): Course {
    const id = data.id || `course-${Date.now()}`;
    const duration = data.duration || '3 Months';
    const feePKR = data.feePKR || (typeof data.fee === 'string' ? parseInt(data.fee.replace(/\D/g, '') || '15000', 10) : 15000);
    const pricing = calculateCoursePricing({ fee: data.fee, feePKR, duration });
    const newCourse: Course = {
      id,
      title: data.title || 'New Skill Program',
      tagline: data.tagline || 'Master Future-Ready Skills',
      description: data.description || 'Comprehensive hands-on training with real-world projects.',
      duration,
      level: data.level || 'Beginner to Advanced',
      iconName: data.iconName || 'Bot',
      category: data.category || 'ai',
      categoryLabel: data.categoryLabel || 'AI & Automation',
      color: data.color || 'from-cyan-500 to-blue-600',
      popular: data.popular ?? false,
      mode: data.mode || 'Physical + Online Live',
      fee: pricing.displayFee,
      feePKR,
      theoryPercentage: data.theoryPercentage || 30,
      practicalPercentage: data.practicalPercentage || 70,
      skillsList: data.skillsList && data.skillsList.length > 0 ? data.skillsList : ['Python', 'Practical APIs', 'Portfolio Project'],
      realProjects: data.realProjects && data.realProjects.length > 0 ? data.realProjects : ['Live Capstone Project'],
      syllabus: data.syllabus && data.syllabus.length > 0 ? data.syllabus : [
        { week: 'Week 1-2', title: 'Fundamentals & Setup', topics: ['Environment setup', 'Core concepts'] },
        { week: 'Week 3-6', title: 'Core Practical Skills', topics: ['Hands-on modules', 'API workflows'] },
        { week: 'Week 7-12', title: 'Real-World Project & Launch', topics: ['Portfolio project', 'Client delivery'] }
      ],
      prerequisites: data.prerequisites || 'Basic computer literacy. No coding prerequisite.',
      certification: data.certification || 'SkillAI Institute Verified Completion Certificate'
    };

    this.courses.unshift(newCourse);
    this.addAutomationLog({
      event: 'New Course Program Added',
      source: 'Admin Course Manager',
      destination: 'Course Catalog & Website',
      details: `Created new course "${newCourse.title}" (${newCourse.duration}, ${newCourse.fee}).`,
      status: 'Success'
    });
    this.saveToStorage();
    return newCourse;
  }

  public updateCourse(id: string, updates: Partial<Course>): Course | null {
    const course = this.courses.find(c => c.id === id);
    if (!course) return null;
    if (updates.fee && !updates.feePKR) {
      updates.feePKR = parseInt(updates.fee.replace(/\D/g, '') || '0', 10);
    }
    const merged = { ...course, ...updates };
    const pricing = calculateCoursePricing(merged);
    Object.assign(course, updates, {
      fee: pricing.displayFee,
      feePKR: pricing.unitFee
    });
    this.saveToStorage();
    return course;
  }

  public deleteCourse(id: string): boolean {
    const initialLen = this.courses.length;
    this.courses = this.courses.filter(c => c.id !== id);
    this.addAutomationLog({
      event: 'Course Program Deleted',
      source: 'Admin Course Manager',
      destination: 'Course Catalog',
      details: `Removed course ID ${id} from catalog.`,
      status: 'Success'
    });
    this.saveToStorage();
    return this.courses.length < initialLen;
  }

  // --- ANNOUNCEMENTS CRUD ---
  public getAnnouncements(): AnnouncementItem[] {
    this.loadFromStorage();
    return this.announcements;
  }

  public broadcastAnnouncement(title: string, content: string, priority: 'normal' | 'high' = 'normal', targetCourse?: string): AnnouncementItem {
    const students = portalStore.getAllStudents();
    const newAnn: AnnouncementItem = {
      id: `ann-${Date.now()}`,
      title,
      content,
      date: new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }),
      author: `${this.instituteSettings.ceo} (SkillAI Administration)`,
      priority
    };

    this.announcements.unshift(newAnn);

    students.forEach(s => {
      if (!targetCourse || targetCourse === 'All' || s.enrolledCourse.toLowerCase().includes(targetCourse.toLowerCase())) {
        s.announcements.unshift(newAnn);
        s.notifications.unshift({
          id: `notif-ann-${Date.now()}`,
          title: `📢 Announcement: ${title}`,
          message: content.slice(0, 100) + '...',
          timestamp: 'Just now',
          read: false,
          type: 'announcement'
        });
      }
    });

    this.addAutomationLog({
      event: 'Live Institute Announcement Broadcasted',
      source: 'Admin Announcement Center',
      destination: targetCourse ? `${targetCourse} Students` : 'All Institute Students',
      details: `"${title}" sent to ${students.length} student portals.`,
      status: 'Success'
    });
    this.saveToStorage();
    return newAnn;
  }

  public updateAnnouncement(id: string, updates: Partial<AnnouncementItem>) {
    const ann = this.announcements.find(a => a.id === id);
    if (!ann) return;
    Object.assign(ann, updates);
    this.saveToStorage();
  }

  public deleteAnnouncement(id: string) {
    this.announcements = this.announcements.filter(a => a.id !== id);
    this.saveToStorage();
  }

  // --- AUTOMATION LOGS ---
  public getAutomationLogs(): AutomationLog[] {
    return this.automationLogs;
  }

  public addAutomationLog(log: Omit<AutomationLog, 'id' | 'timestamp'>) {
    this.automationLogs.unshift({
      id: `LOG-${Math.floor(100 + Math.random() * 900)}`,
      timestamp: 'Just now',
      ...log
    });
    if (this.automationLogs.length > 50) this.automationLogs.pop();
    this.saveToStorage();
  }

  // --- FINANCIAL SUMMARY ---
  public getFinancialSummary() {
    const students = portalStore.getAllStudents();
    let totalFees = 0;
    let collectedFees = 0;
    let pendingFees = 0;
    let paidCount = 0;
    let pendingCount = 0;

    students.forEach(s => {
      totalFees += s.feeRecord?.totalFee || 0;
      collectedFees += s.feeRecord?.paidAmount || 0;
      pendingFees += s.feeRecord?.remainingAmount || 0;
      if (s.feeStatus === 'Paid') {
        paidCount++;
      } else {
        pendingCount++;
      }
    });

    return {
      totalFees,
      collectedFees,
      pendingFees,
      paidCount,
      pendingCount,
      totalStudents: students.length,
      averageFeePerStudent: Math.round(totalFees / Math.max(1, students.length))
    };
  }
}

export const adminStore = new AdminStore();
