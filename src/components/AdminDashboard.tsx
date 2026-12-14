import React, { useState, useEffect } from 'react';
import { 
  Users, 
  BookOpen, 
  GraduationCap, 
  Calendar, 
  Clock, 
  CreditCard, 
  Award, 
  TrendingUp, 
  Inbox, 
  Megaphone, 
  Globe, 
  Bot, 
  BarChart3, 
  Bell, 
  Cpu, 
  Settings, 
  Plus, 
  Search, 
  Trash2, 
  Edit3, 
  CheckCircle2, 
  XCircle, 
  Send, 
  ExternalLink, 
  Eye, 
  RefreshCw,
  Phone,
  Mail,
  MapPin,
  Sparkles,
  ChevronRight,
  Filter,
  Snowflake,
  Unlock,
  KeyRound,
  Shield,
  Lock,
  AlertCircle,
  FileText,
  X,
  Database,
  Video
} from 'lucide-react';
import { SkillAILogo } from './SkillAILogo';
import { AdminHeader } from './admin/AdminHeader';
import { AdminSidebar, AdminTab } from './admin/AdminSidebar';
import { AdminDashboardOverview } from './admin/AdminDashboardOverview';
import { WebsiteCMSManager } from './admin/WebsiteCMSManager';
import { WhatsAppBaileysPanel } from './admin/WhatsAppBaileysPanel';
import { 
  AddStudentModal,
  EditStudentModal, 
  RecordFeeModal, 
  MarkAttendanceModal,
  AddCourseModal,
  EditCourseModal,
  AddInstructorModal,
  EditInstructorModal,
  AddClassSessionModal,
  EditClassSessionModal,
  CreateAssignmentModal,
  EditFeePackageModal,
  ConfirmDeleteModal,
  FreezeStudentModal,
  ResetStudentPasswordModal,
  AddEditBlogModal
} from './admin/AdminModals';
import {
  portalStore,
  TeacherUploadedLecture,
  TeacherAssignedProject,
  TeacherUploadedResource
} from '../services/portalStore';
import { adminStore } from '../services/adminStore';
import { websiteStore } from '../services/websiteStore';
import { knowledgeBaseService } from '../services/knowledgeBaseService';
import { calculateCoursePricing } from '../services/feeCalculator';
import {
  canAccessAdminTab,
  canPerformAdminAction,
  validateAdminSession,
  touchAdminSession,
  sanitizeExternalUrl,
  sanitizeReceiptUrl
} from '../services/securityService';
import { 
  PortalStudent, 
  AdminRole, 
  AdmissionApplication, 
  InstructorProfile, 
  ScheduledClassSession, 
  AutomationLog,
  Course,
  AnnouncementItem,
  BlogPost,
  KnowledgeSyncState,
  FeePaymentProof
} from '../types';
import { INSTITUTE_INFO } from '../data/instituteData';

interface AdminDashboardProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenStudentPortal: () => void;
}

export default function AdminDashboard({
  isOpen,
  onClose,
  onOpenStudentPortal
}: AdminDashboardProps) {
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState(false);
  const [adminEmailInput, setAdminEmailInput] = useState('');
  const [adminPasswordInput, setAdminPasswordInput] = useState('');
  const [adminAuthError, setAdminAuthError] = useState('');
  const [isVerifyingAdmin, setIsVerifyingAdmin] = useState(false);
  const [adminServerToken, setAdminServerToken] = useState('');

  const [settingsEmail, setSettingsEmail] = useState(() => adminStore.getPrimaryAdminEmail());
  const [settingsCurrentPassword, setSettingsCurrentPassword] = useState('');
  const [settingsNewPassword, setSettingsNewPassword] = useState('');
  const [settingsConfirmPassword, setSettingsConfirmPassword] = useState('');
  const [settingsSecurityNotice, setSettingsSecurityNotice] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const [activeTab, setActiveTab] = useState<AdminTab>('dashboard');
  const [activeRole, setActiveRole] = useState<AdminRole>(adminStore.getActiveRole());
  const [searchQuery, setSearchQuery] = useState('');
  const [courseCategoryFilter, setCourseCategoryFilter] = useState('All');
  const [feeStatusFilter, setFeeStatusFilter] = useState('All');
  const [studentApprovalFilter, setStudentApprovalFilter] = useState<'all' | 'pending' | 'approved' | 'frozen'>('all');

  // Live store data
  const [students, setStudents] = useState<PortalStudent[]>(portalStore.getAllStudents());
  const [courses, setCourses] = useState<Course[]>(adminStore.getCourses());
  const [applications, setApplications] = useState<AdmissionApplication[]>(adminStore.getApplications());
  const [instructors, setInstructors] = useState<InstructorProfile[]>(adminStore.getInstructors());
  const [classes, setClasses] = useState<ScheduledClassSession[]>(adminStore.getScheduledClasses());
  const [announcements, setAnnouncements] = useState<AnnouncementItem[]>(adminStore.getAnnouncements());
  const [blogs, setBlogs] = useState<BlogPost[]>(() => websiteStore.getBlogs());
  const [automationLogs, setAutomationLogs] = useState<AutomationLog[]>(adminStore.getAutomationLogs());
  const [financials, setFinancials] = useState(adminStore.getFinancialSummary());

  // Modals state
  const [isAddStudentOpen, setIsAddStudentOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState<PortalStudent | null>(null);
  const [freezingStudent, setFreezingStudent] = useState<PortalStudent | null>(null);
  const [resetPasswordStudent, setResetPasswordStudent] = useState<PortalStudent | null>(null);
  const [isRecordFeeOpen, setIsRecordFeeOpen] = useState(false);
  const [feeStudentPreselected, setFeeStudentPreselected] = useState<string | undefined>(undefined);
  const [editingFeePackageStudent, setEditingFeePackageStudent] = useState<PortalStudent | null>(null);
  const [isMarkAttendanceOpen, setIsMarkAttendanceOpen] = useState(false);
  const [selectedStudentForDetail, setSelectedStudentForDetail] = useState<PortalStudent | null>(null);

  const [isAddCourseOpen, setIsAddCourseOpen] = useState(false);
  const [editingCourse, setEditingCourse] = useState<Course | null>(null);

  const [isAddInstructorOpen, setIsAddInstructorOpen] = useState(false);
  const [editingInstructor, setEditingInstructor] = useState<InstructorProfile | null>(null);

  const [isAddClassOpen, setIsAddClassOpen] = useState(false);
  const [editingClass, setEditingClass] = useState<ScheduledClassSession | null>(null);

  const [isCreateAssignmentOpen, setIsCreateAssignmentOpen] = useState(false);

  const [blogModalState, setBlogModalState] = useState<{ isOpen: boolean; blog: BlogPost | null }>({
    isOpen: false,
    blog: null
  });
  const [previewingBlog, setPreviewingBlog] = useState<BlogPost | null>(null);
  const [blogCategoryFilter, setBlogCategoryFilter] = useState('All');

  // Generic Confirm Delete Modal state
  const [deleteConfirmation, setDeleteConfirmation] = useState<{
    isOpen: boolean;
    title: string;
    message: string;
    onConfirm: () => void;
  } | null>(null);

  // Fee Payment Slip Inspection Modal state
  const [inspectingSlip, setInspectingSlip] = useState<{
    targetId: string;
    studentName: string;
    studentId?: string;
    course: string;
    proof: FeePaymentProof;
    canApprove: boolean;
  } | null>(null);

  // New item forms inline
  const [newAnnouncement, setNewAnnouncement] = useState({ title: '', content: '', priority: 'normal' as 'normal' | 'high', target: 'All' });
  const [gradingModal, setGradingModal] = useState<{ student: PortalStudent; assignmentId: string; title: string } | null>(null);
  const [gradingScore, setGradingScore] = useState('95/100');
  const [gradingFeedback, setGradingFeedback] = useState('Excellent work with proper formatting and structure.');
  const [feeFilter, setFeeFilter] = useState<'All' | 'Paid' | 'Pending'>('All');
  const [certStudentId, setCertStudentId] = useState('');
  const [teacherLectures, setTeacherLectures] = useState<TeacherUploadedLecture[]>(portalStore.getTeacherLectures());
  const [teacherProjects, setTeacherProjects] = useState<TeacherAssignedProject[]>(portalStore.getTeacherProjects());
  const [teacherResources, setTeacherResources] = useState<TeacherUploadedResource[]>(portalStore.getTeacherResources());
  const [newLecture, setNewLecture] = useState({
    courseTitle: '',
    batchTiming: 'Evening (5:00 PM – 7:00 PM)',
    weekNumber: 1,
    title: '',
    duration: '1 hr 30 min',
    videoUrl: '',
    notesTitle: ''
  });
  const [newResource, setNewResource] = useState({
    courseTitle: '',
    batchTiming: 'Evening (5:00 PM – 7:00 PM)',
    title: '',
    category: 'Lecture Notes',
    type: 'pdf' as 'pdf' | 'zip' | 'link' | 'code',
    size: '',
    downloadUrl: ''
  });
  const [newProject, setNewProject] = useState({
    courseTitle: '',
    batchTiming: 'Evening (5:00 PM – 7:00 PM)',
    title: '',
    description: ''
  });

  // Refresh data from stores
  const refreshAll = () => {
    setStudents([...portalStore.getAllStudents()]);
    setCourses([...adminStore.getCourses()]);
    setApplications([...adminStore.getApplications()]);
    setInstructors([...adminStore.getInstructors()]);
    setClasses([...adminStore.getScheduledClasses()]);
    setAnnouncements([...adminStore.getAnnouncements()]);
    setBlogs([...websiteStore.getBlogs()]);
    setAutomationLogs([...adminStore.getAutomationLogs()]);
    setFinancials(adminStore.getFinancialSummary());
    setTeacherLectures([...portalStore.getTeacherLectures()]);
    setTeacherProjects([...portalStore.getTeacherProjects()]);
    setTeacherResources([...portalStore.getTeacherResources()]);
  };

  useEffect(() => {
    if (isOpen && isAdminAuthenticated) {
      refreshAll();
    }
    if (!isOpen) {
      adminStore.signOutAdmin();
      setIsAdminAuthenticated(false);
      setAdminPasswordInput('');
      setAdminAuthError('');
    }
    const handleUpdate = () => refreshAll();
    window.addEventListener('skillai_data_updated', handleUpdate);
    window.addEventListener('storage', handleUpdate);
    return () => {
      window.removeEventListener('skillai_data_updated', handleUpdate);
      window.removeEventListener('storage', handleUpdate);
    };
  }, [isOpen, isAdminAuthenticated]);

  // Monitor admin in-memory session idle & max-age expiry
  useEffect(() => {
    if (!isOpen || !isAdminAuthenticated) return;
    const handleActivity = () => touchAdminSession(activeRole);
    window.addEventListener('mousedown', handleActivity);
    window.addEventListener('keydown', handleActivity);

    const interval = window.setInterval(() => {
      const check = validateAdminSession();
      if (!check.valid) {
        adminStore.signOutAdmin();
        setIsAdminAuthenticated(false);
        setAdminPasswordInput('');
        setAdminAuthError(
          check.reason === 'idle'
            ? 'Security Auto-Lock: Admin session timed out after 30 minutes of inactivity. Please sign in again.'
            : 'Session expired. Please sign in again to continue.'
        );
      }
    }, 30000);

    return () => {
      window.removeEventListener('mousedown', handleActivity);
      window.removeEventListener('keydown', handleActivity);
      window.clearInterval(interval);
    };
  }, [isOpen, isAdminAuthenticated, activeRole]);

  const handleCloseAdmin = () => {
    adminStore.signOutAdmin();
    setIsAdminAuthenticated(false);
    setAdminServerToken('');
    setAdminPasswordInput('');
    setAdminAuthError('');
    onClose();
  };

  const handleAdminSignOut = () => {
    adminStore.signOutAdmin();
    setIsAdminAuthenticated(false);
    setAdminServerToken('');
    setAdminPasswordInput('');
    setAdminAuthError('');
  };

  const handleAdminLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAdminAuthError('');
    if (!adminEmailInput.trim() || !adminPasswordInput) {
      setAdminAuthError('Please enter both your Admin Email and Admin Password.');
      return;
    }

    setIsVerifyingAdmin(true);
    try {
      const res = await adminStore.verifyAdminCredentials(adminEmailInput, adminPasswordInput);
      if (res.ok) {
        try {
          const sessResp = await fetch('/api/admin/session', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            credentials: 'same-origin',
            body: JSON.stringify({
              email: adminEmailInput.trim(),
              password: adminPasswordInput
            })
          });
          if (sessResp.ok) {
            const sessJson = await sessResp.json().catch(() => ({}));
            if (typeof sessJson?.token === 'string') {
              setAdminServerToken(sessJson.token);
            }
          }
        } catch {
          // Non-fatal
        }
        setIsAdminAuthenticated(true);
        setAdminPasswordInput('');
        setAdminAuthError('');
        setSettingsEmail(adminStore.getPrimaryAdminEmail());
        refreshAll();
      } else if (res.reason === 'rate_limited') {
        setAdminAuthError(
          `Security Lockout Active: Too many failed sign-in attempts. Please wait ${res.retryAfterSec || 60} seconds before retrying.`
        );
      } else if (res.reason === 'invalid_email') {
        const hint =
          typeof res.remainingAttempts === 'number' && res.remainingAttempts <= 2
            ? ` (${res.remainingAttempts} attempt(s) left before cooldown)`
            : '';
        setAdminAuthError(`Authorized Admin Email match nahi hua. Sirf official Admin credential se sign in ho sakta hai.${hint}`);
      } else {
        const hint =
          typeof res.remainingAttempts === 'number' && res.remainingAttempts <= 2
            ? ` (${res.remainingAttempts} attempt(s) left before cooldown)`
            : '';
        setAdminAuthError(`Incorrect Admin Password. Please verify and try again.${hint}`);
      }
    } finally {
      setIsVerifyingAdmin(false);
    }
  };

  const handleUpdateAdminSecurity = async (e: React.FormEvent) => {
    e.preventDefault();
    setSettingsSecurityNotice(null);
    if (settingsNewPassword && settingsNewPassword !== settingsConfirmPassword) {
      setSettingsSecurityNotice({ type: 'err', text: 'New password aur Confirm password match nahi kar rahe.' });
      return;
    }

    const res = await adminStore.updateAdminCredentials(
      settingsCurrentPassword,
      settingsEmail,
      settingsNewPassword
    );
    if (res.ok) {
      if (settingsNewPassword && adminServerToken) {
        fetch('/api/admin/session/update', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-skillai-admin-token': adminServerToken
          },
          credentials: 'same-origin',
          body: JSON.stringify({ newPassword: settingsNewPassword })
        }).catch(() => {});
      }
      setSettingsCurrentPassword('');
      setSettingsNewPassword('');
      setSettingsConfirmPassword('');
      setSettingsSecurityNotice({ type: 'ok', text: 'Admin login email aur password kamyabi se update ho gaye!' });
    } else {
      setSettingsSecurityNotice({ type: 'err', text: res.error || 'Could not update credentials.' });
    }
  };

  if (!isOpen) return null;

  if (!isAdminAuthenticated) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-md animate-in fade-in duration-200">
        <div
          className="relative w-full max-w-md bg-[#050e1f] border border-amber-500/40 rounded-3xl p-6 sm:p-8 shadow-2xl text-slate-100 text-left space-y-5"
          onClick={(e) => e.stopPropagation()}
        >
          <button
            type="button"
            onClick={handleCloseAdmin}
            aria-label="Close Admin Sign In"
            className="absolute top-5 right-5 p-2 rounded-full bg-rose-500/20 hover:bg-rose-500/30 border border-rose-500/40 text-rose-300 hover:text-white transition-all cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>

          <div className="text-center space-y-2.5">
            <div className="w-14 h-14 mx-auto rounded-2xl bg-gradient-to-tr from-amber-400 via-yellow-500 to-cyan-500 p-[2px] shadow-[0_0_24px_rgba(251,191,36,0.35)]">
              <div className="w-full h-full bg-[#030914] rounded-[14px] flex items-center justify-center">
                <Shield className="w-7 h-7 text-amber-400" />
              </div>
            </div>
            <div className="flex justify-center">
              <SkillAILogo size="sm" showText={false} />
            </div>
            <h3 className="text-xl font-extrabold font-display text-white">
              Admin Control Center Sign In
            </h3>
            <p className="text-xs text-slate-400">
              Restricted Area · Only authorized SkillAI Admin apna official credential daal kar sign in kar saktay hain.
            </p>
          </div>

          {adminAuthError && (
            <div className="p-3 rounded-xl bg-rose-950/60 border border-rose-500/40 text-xs text-rose-300 flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-400" />
              <span>{adminAuthError}</span>
            </div>
          )}

          <form onSubmit={handleAdminLoginSubmit} className="space-y-4 text-xs">
            <div>
              <label className="block font-semibold text-slate-300 mb-1">
                Admin Email Address *
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                <input
                  type="email"
                  required
                  value={adminEmailInput}
                  onChange={(e) => setAdminEmailInput(e.target.value)}
                  placeholder="Enter authorized admin email"
                  className="w-full bg-[#030914] border border-slate-700 focus:border-amber-400 rounded-xl pl-9 pr-3 py-2.5 text-white placeholder-slate-500 focus:outline-none transition-colors"
                />
              </div>
            </div>

            <div>
              <label className="block font-semibold text-slate-300 mb-1">
                Admin Password *
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                <input
                  type="password"
                  required
                  value={adminPasswordInput}
                  onChange={(e) => setAdminPasswordInput(e.target.value)}
                  placeholder="Enter admin password"
                  className="w-full bg-[#030914] border border-slate-700 focus:border-amber-400 rounded-xl pl-9 pr-3 py-2.5 text-white placeholder-slate-500 focus:outline-none transition-colors"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isVerifyingAdmin}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-amber-400 via-amber-300 to-yellow-400 hover:from-amber-300 hover:to-yellow-300 text-slate-950 font-bold text-xs shadow-lg transition-all cursor-pointer flex items-center justify-center gap-1.5 disabled:opacity-60"
            >
              <KeyRound className="w-4 h-4" />
              <span>{isVerifyingAdmin ? 'Verifying Credentials...' : 'Verify & Sign In to Admin Panel'}</span>
            </button>
          </form>

          <div className="pt-3 border-t border-slate-800/80 text-[11px] text-slate-400 flex items-start gap-2">
            <Lock className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />
            <span>
              Security Protected: Menu bar se public button remove kar diya gaya hai. Bina valid Admin credentials ke control center open nahi hota.
            </span>
          </div>
        </div>
      </div>
    );
  }

  // Handlers
  const handleRoleChange = (role: AdminRole) => {
    setActiveRole(role);
    adminStore.setActiveRole(role);
    if (!canAccessAdminTab(role, activeTab)) {
      setActiveTab('dashboard');
    }
  };

  const handleAddStudentSubmit = (data: any) => {
    const student = portalStore.enrollStudentFromAdmission(data, { autoApprove: true });
    if (data.initialPaid && data.initialPaid > 0) {
      portalStore.recordFeePayment(student.studentId, {
        amount: data.initialPaid,
        method: 'Cash at Desk',
        tid: `TID-ADM-${Math.floor(100000 + Math.random() * 900000)}`
      });
    }
    refreshAll();
  };

  const handleRecordFeeSubmit = (studentId: string, amount: number, method: string, tid: string) => {
    portalStore.recordFeePayment(studentId, { amount, method, tid });
    refreshAll();
  };

  const handleMarkAttendanceSubmit = (course: string, date: string, map: any) => {
    adminStore.markBatchAttendance(course, date, map);
    refreshAll();
  };

  const handle1ClickEnrollApp = (appId: string) => {
    adminStore.enrollApplicationIntoLMS(appId);
    refreshAll();
  };

  const handleApproveStudent = (studentIdOrAppId: string) => {
    adminStore.approveStudentRequest(studentIdOrAppId);
    refreshAll();
  };

  const handleRejectStudent = (studentIdOrAppId: string) => {
    adminStore.rejectStudentRequest(studentIdOrAppId);
    refreshAll();
  };

  const handleFreezeStudentConfirm = (studentId: string, reason: string) => {
    adminStore.freezeStudentAccount(studentId, reason);
    refreshAll();
  };

  const handleUnfreezeStudent = (studentId: string) => {
    adminStore.unfreezeStudentAccount(studentId);
    refreshAll();
  };

  const handleResetPasswordConfirm = (studentId: string, newPassword: string) => {
    adminStore.resetStudentPasswordByAdmin(studentId, newPassword);
    refreshAll();
  };

  const handleCreateAnnouncement = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAnnouncement.title.trim()) return;
    adminStore.broadcastAnnouncement(newAnnouncement.title, newAnnouncement.content, newAnnouncement.priority, newAnnouncement.target);
    setNewAnnouncement({ title: '', content: '', priority: 'normal', target: 'All' });
    refreshAll();
  };

  const handleGradeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!gradingModal) return;
    portalStore.adminGradeAssignment(gradingModal.student.studentId, gradingModal.assignmentId, gradingScore, gradingFeedback);
    setGradingModal(null);
    refreshAll();
  };

  // Students CRUD Handlers
  const handleUpdateStudentSubmit = (id: string, updates: Partial<PortalStudent>) => {
    portalStore.updateStudent(id, updates);
    refreshAll();
  };

  const handleDeleteStudentPrompt = (student: PortalStudent) => {
    setDeleteConfirmation({
      isOpen: true,
      title: 'Delete Student Record?',
      message: `Are you sure you want to permanently remove "${student.name}" (${student.studentId}) from SkillAI LMS? This will delete all attendance, fee records, and enrolled courses.`,
      onConfirm: () => {
        portalStore.deleteStudent(student.studentId);
        refreshAll();
      }
    });
  };

  // Courses CRUD Handlers
  const handleAddCourseSubmit = (courseData: Partial<Course>) => {
    adminStore.addCourse(courseData);
    refreshAll();
  };

  const handleUpdateCourseSubmit = (id: string, updates: Partial<Course>) => {
    adminStore.updateCourse(id, updates);
    refreshAll();
  };

  const handleDeleteCoursePrompt = (course: Course) => {
    setDeleteConfirmation({
      isOpen: true,
      title: 'Delete Course Offering?',
      message: `Are you sure you want to remove "${course.title}" from the institute catalog?`,
      onConfirm: () => {
        adminStore.deleteCourse(course.id);
        refreshAll();
      }
    });
  };

  // Instructors CRUD Handlers
  const handleAddInstructorSubmit = (data: Omit<InstructorProfile, 'id'>) => {
    adminStore.addInstructor(data);
    refreshAll();
  };

  const handleUpdateInstructorSubmit = (id: string, updates: Partial<InstructorProfile>) => {
    adminStore.updateInstructor(id, updates);
    refreshAll();
  };

  const handleDeleteInstructorPrompt = (instructor: InstructorProfile) => {
    setDeleteConfirmation({
      isOpen: true,
      title: 'Remove Instructor Profile?',
      message: `Are you sure you want to remove ${instructor.name} (${instructor.title}) from the faculty directory?`,
      onConfirm: () => {
        adminStore.deleteInstructor(instructor.id);
        refreshAll();
      }
    });
  };

  // Classes & Schedule CRUD Handlers
  const handleAddClassSubmit = (sessionData: Omit<ScheduledClassSession, 'id'>) => {
    adminStore.addClassSession(sessionData);
    refreshAll();
  };

  const handleUpdateClassSubmit = (id: string, updates: Partial<ScheduledClassSession>) => {
    adminStore.updateClassSession(id, updates);
    refreshAll();
  };

  const handleDeleteClassPrompt = (cls: ScheduledClassSession) => {
    setDeleteConfirmation({
      isOpen: true,
      title: 'Cancel / Delete Class Session?',
      message: `Remove "${cls.topic}" on ${cls.date} from student timetable?`,
      onConfirm: () => {
        adminStore.deleteClassSession(cls.id);
        refreshAll();
      }
    });
  };

  // Assignments CRUD Handlers
  const handleCreateAssignmentSubmit = (
    courseTitle: string,
    data: { title: string; dueDate: string; instructions?: string; batchTiming?: string }
  ) => {
    portalStore.createAssignmentForCourse(courseTitle, data);
    refreshAll();
  };

  const handleDeleteAssignmentPrompt = (studentId: string, assignmentId: string, title: string) => {
    setDeleteConfirmation({
      isOpen: true,
      title: 'Delete Assignment?',
      message: `Are you sure you want to delete assignment "${title}"?`,
      onConfirm: () => {
        portalStore.deleteAssignment(studentId, assignmentId);
        refreshAll();
      }
    });
  };

  // Fee Structure & Transactions CRUD Handlers
  const handleUpdateFeePackageSubmit = (studentId: string, totalFee: number) => {
    portalStore.updateStudentFeePackage(studentId, totalFee);
    refreshAll();
  };

  const handleDeleteFeeTxPrompt = (studentId: string, txId: string, amount: number) => {
    setDeleteConfirmation({
      isOpen: true,
      title: 'Void / Delete Fee Payment?',
      message: `Are you sure you want to void this payment of PKR ${amount.toLocaleString()}? The student balance will automatically be updated.`,
      onConfirm: () => {
        portalStore.deleteFeeTransaction(studentId, txId);
        refreshAll();
      }
    });
  };

  // Certificates CRUD Handlers
  const handleDeleteCertificatePrompt = (studentId: string, certId: string, title: string) => {
    setDeleteConfirmation({
      isOpen: true,
      title: 'Revoke Certificate?',
      message: `Are you sure you want to revoke and delete the certificate for "${title}"?`,
      onConfirm: () => {
        portalStore.deleteCertificate(studentId, certId);
        refreshAll();
      }
    });
  };

  // Announcements CRUD Handlers
  const handleDeleteAnnouncement = (id: string) => {
    adminStore.deleteAnnouncement(id);
    refreshAll();
  };

  // Admissions CRUD Handlers
  const handleDeleteApplication = (id: string) => {
    adminStore.deleteApplication(id);
    refreshAll();
  };

  // Blogs CRUD Handlers
  const handleSaveBlogSubmit = (data: Omit<BlogPost, 'id'>, editId?: string) => {
    if (editId) {
      websiteStore.updateBlog(editId, data);
      adminStore.addAutomationLog({
        event: 'Blog Article Updated',
        source: 'Admin Blogs Manager',
        destination: 'Website AI Knowledge Hub',
        details: `Updated blog post "${data.title}" (${data.category}).`,
        status: 'Success'
      });
    } else {
      websiteStore.addBlog(data);
      adminStore.addAutomationLog({
        event: 'New Blog Article Published',
        source: 'Admin Blogs Manager',
        destination: 'Website AI Knowledge Hub',
        details: `Published new article "${data.title}" (${data.category}).`,
        status: 'Success'
      });
    }
    refreshAll();
  };

  const handleDeleteBlogPrompt = (post: BlogPost) => {
    setDeleteConfirmation({
      isOpen: true,
      title: 'Delete Blog Article?',
      message: `Are you sure you want to delete "${post.title}"? It will be removed immediately from the public website blog section.`,
      onConfirm: () => {
        websiteStore.deleteBlog(post.id);
        if (previewingBlog?.id === post.id) {
          setPreviewingBlog(null);
        }
        adminStore.addAutomationLog({
          event: 'Blog Article Deleted',
          source: 'Admin Blogs Manager',
          destination: 'Website AI Knowledge Hub',
          details: `Removed blog post "${post.title}".`,
          status: 'Success'
        });
        refreshAll();
      }
    });
  };

  const handleResetBlogsPrompt = () => {
    setDeleteConfirmation({
      isOpen: true,
      title: 'Restore Default Blogs?',
      message: 'This will restore the institute default blog articles and overwrite any custom blog edits.',
      onConfirm: () => {
        websiteStore.resetSection('blogs');
        refreshAll();
      }
    });
  };

  const pendingStudents = students.filter(s => s.approvalStatus === 'pending');
  const frozenStudentsList = students.filter(s => s.isFrozen === true);
  const passwordResetRequests = students.filter(s => s.passwordResetRequested === true);

  // Filtered Students
  const filteredStudents = students.filter(s => {
    if (studentApprovalFilter === 'pending' && s.approvalStatus !== 'pending') return false;
    if (studentApprovalFilter === 'frozen' && !s.isFrozen) return false;
    if (studentApprovalFilter === 'approved' && (s.isFrozen || s.approvalStatus === 'pending' || s.approvalStatus === 'rejected')) return false;
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return s.name.toLowerCase().includes(q) ||
      s.studentId.toLowerCase().includes(q) ||
      s.enrolledCourse.toLowerCase().includes(q) ||
      s.whatsapp.includes(q);
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-black/90 backdrop-blur-md animate-in fade-in duration-200">
      <div 
        className="relative w-full max-w-7xl h-[95vh] bg-[#050e1f] border border-cyan-500/30 rounded-3xl shadow-2xl flex flex-col overflow-hidden text-slate-100 text-left"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Header */}
        <AdminHeader
          activeRole={activeRole}
          onRoleChange={handleRoleChange}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          onClose={handleCloseAdmin}
          onSignOut={handleAdminSignOut}
          onOpenStudentPortal={onOpenStudentPortal}
          unreadCount={applications.filter(a => a.status === 'New' || a.status === 'Pending Approval').length}
        />

        {/* Layout Body: Sidebar + Main Content */}
        <div className="flex-1 flex overflow-hidden">
          <AdminSidebar
            activeTab={activeTab}
            onTabChange={setActiveTab}
            activeRole={activeRole}
            studentCount={students.length}
            instructorsCount={instructors.length}
            coursesCount={courses.length}
            classesCount={classes.length}
            newAppsCount={applications.filter(a => a.status === 'New').length}
            pendingFeeCount={students.filter(s => s.feeStatus !== 'Paid').length}
            pendingApprovalsCount={pendingStudents.length}
            blogsCount={blogs.length}
          />

          <main className="flex-1 overflow-y-auto p-4 sm:p-6 bg-[#040b17] space-y-6">
            {!canAccessAdminTab(activeRole, activeTab) ? (
              <div className="p-8 rounded-3xl bg-[#061226] border border-rose-500/40 max-w-xl mx-auto my-8 text-center space-y-4">
                <div className="w-12 h-12 rounded-2xl bg-rose-500/20 border border-rose-500/40 flex items-center justify-center mx-auto text-rose-300">
                  <Lock className="w-6 h-6" />
                </div>
                <h2 className="text-lg font-bold font-display text-white">Module Access Restricted</h2>
                <p className="text-xs text-slate-300 leading-relaxed">
                  Current active role (<span className="text-amber-300 font-semibold capitalize">{activeRole.replace('-', ' ')}</span>) does not have authorization to view or modify the <span className="font-mono text-cyan-300">{activeTab}</span> module.
                </p>
                <button
                  onClick={() => setActiveTab('dashboard')}
                  className="px-5 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs cursor-pointer"
                >
                  Return to Authorized Dashboard
                </button>
              </div>
            ) : (
              <>
            {/* 1. DASHBOARD OVERVIEW */}
            {activeTab === 'dashboard' && (
              <AdminDashboardOverview
                students={students}
                instructors={instructors}
                courses={courses}
                classes={classes}
                financials={financials}
                onNavigateTab={(tab) => setActiveTab(tab)}
                onOpenAddStudent={() => setIsAddStudentOpen(true)}
                onOpenMarkAttendance={() => setIsMarkAttendanceOpen(true)}
                onOpenRecordFee={() => setIsRecordFeeOpen(true)}
                onSelectStudentDetail={(student) => setSelectedStudentForDetail(student)}
                pendingStudents={pendingStudents}
                onApproveStudent={handleApproveStudent}
                onRejectStudent={handleRejectStudent}
                onInspectPaymentSlip={(payload) => setInspectingSlip(payload)}
                passwordResetStudents={passwordResetRequests}
                onOpenResetPassword={(student) => setResetPasswordStudent(student)}
              />
            )}

            {/* 2. STUDENTS MANAGEMENT */}
            {activeTab === 'students' && (
              <div className="space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-800">
                  <div>
                    <h2 className="text-xl font-bold font-display text-white">Student Management Directory</h2>
                    <p className="text-xs text-slate-400">
                      {students.filter(s => !s.isFrozen && s.approvalStatus !== 'pending' && s.approvalStatus !== 'rejected').length} active students · {pendingStudents.length} pending approval · {frozenStudentsList.length} frozen
                    </p>
                  </div>
                  <button
                    onClick={() => setIsAddStudentOpen(true)}
                    className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-gradient-to-r from-amber-400 to-yellow-400 text-slate-950 font-bold text-xs shadow-md transition-all self-start sm:self-auto cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Add New Student</span>
                  </button>
                </div>

                {/* Approval & Status Filter Pills */}
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <button
                    onClick={() => setStudentApprovalFilter('all')}
                    className={`px-3 py-1.5 rounded-xl border font-semibold transition-all cursor-pointer ${
                      studentApprovalFilter === 'all'
                        ? 'bg-cyan-500 text-slate-950 border-cyan-400 font-bold'
                        : 'bg-[#061226] text-slate-300 border-slate-800 hover:border-slate-700'
                    }`}
                  >
                    All ({students.length})
                  </button>
                  <button
                    onClick={() => setStudentApprovalFilter('pending')}
                    className={`px-3 py-1.5 rounded-xl border font-semibold transition-all cursor-pointer ${
                      studentApprovalFilter === 'pending'
                        ? 'bg-amber-400 text-slate-950 border-amber-300 font-bold'
                        : 'bg-[#061226] text-amber-300 border-amber-500/30 hover:border-amber-400/60'
                    }`}
                  >
                    Pending Approval ({pendingStudents.length})
                  </button>
                  <button
                    onClick={() => setStudentApprovalFilter('approved')}
                    className={`px-3 py-1.5 rounded-xl border font-semibold transition-all cursor-pointer ${
                      studentApprovalFilter === 'approved'
                        ? 'bg-emerald-500 text-slate-950 border-emerald-400 font-bold'
                        : 'bg-[#061226] text-emerald-300 border-emerald-500/30 hover:border-emerald-400/60'
                    }`}
                  >
                    Active / Approved ({students.filter(s => !s.isFrozen && s.approvalStatus !== 'pending' && s.approvalStatus !== 'rejected').length})
                  </button>
                  <button
                    onClick={() => setStudentApprovalFilter('frozen')}
                    className={`px-3 py-1.5 rounded-xl border font-semibold transition-all cursor-pointer inline-flex items-center gap-1 ${
                      studentApprovalFilter === 'frozen'
                        ? 'bg-sky-400 text-slate-950 border-sky-300 font-bold'
                        : 'bg-[#061226] text-sky-300 border-sky-500/30 hover:border-sky-400/60'
                    }`}
                  >
                    <Snowflake className="w-3 h-3" />
                    <span>Frozen ({frozenStudentsList.length})</span>
                  </button>
                </div>

                <div className="overflow-x-auto rounded-2xl bg-[#061226] border border-cyan-500/20 shadow-xl">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-slate-800 text-slate-400 text-[11px] uppercase tracking-wider bg-[#030914]/60">
                        <th className="py-3 px-3.5">Roll No</th>
                        <th className="py-3 px-3.5">Student Details</th>
                        <th className="py-3 px-3.5">Portal Access</th>
                        <th className="py-3 px-3.5">Enrolled Course</th>
                        <th className="py-3 px-3.5">Attendance</th>
                        <th className="py-3 px-3.5">Fee Status</th>
                        <th className="py-3 px-3.5 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/60">
                      {filteredStudents.map((s) => (
                        <tr key={s.studentId} className="hover:bg-cyan-950/20 transition-colors">
                          <td className="py-3 px-3.5 font-mono text-cyan-300 font-semibold">{s.studentId}</td>
                          <td className="py-3 px-3.5">
                            <div className="font-semibold text-white">{s.name}</div>
                            <div className="text-[10px] text-slate-400">{s.fatherName ? `S/O ${s.fatherName} · ` : ''}{s.whatsapp}</div>
                          </td>
                          <td className="py-3 px-3.5">
                            {s.isFrozen ? (
                              <div>
                                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-sky-500/20 text-sky-300 border border-sky-400/40 inline-flex items-center gap-1">
                                  <Snowflake className="w-2.5 h-2.5" />
                                  <span>Frozen</span>
                                </span>
                                {s.freezeReason && (
                                  <span className="block text-[10px] text-sky-200/80 mt-0.5 max-w-[160px] truncate" title={s.freezeReason}>
                                    {s.freezeReason}
                                  </span>
                                )}
                              </div>
                            ) : s.approvalStatus === 'pending' ? (
                              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/35">
                                Pending Approval
                              </span>
                            ) : s.approvalStatus === 'rejected' ? (
                              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-500/20 text-rose-300 border border-rose-500/35">
                                Rejected
                              </span>
                            ) : (
                              <div className="flex flex-col items-start gap-1">
                                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                                  Approved
                                </span>
                                {s.passwordResetRequested && (
                                  <span className="px-2 py-0.5 rounded-full text-[9px] font-bold bg-amber-500/20 text-amber-300 border border-amber-400/40">
                                    Reset Requested
                                  </span>
                                )}
                              </div>
                            )}
                          </td>
                          <td className="py-3 px-3.5 text-slate-200">
                            <div>{s.enrolledCourse}</div>
                            <span className="text-[10px] text-cyan-400/80">{s.enrolledCourses[0]?.timing || 'Evening 5–7 PM'}</span>
                          </td>
                          <td className="py-3 px-3.5">
                            <span className={`font-mono font-bold ${s.attendancePercent >= 90 ? 'text-emerald-400' : 'text-amber-400'}`}>
                              {s.attendancePercent}%
                            </span>
                          </td>
                          <td className="py-3 px-3.5">
                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border ${
                              s.feeStatus === 'Paid' ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30' : 'bg-amber-500/20 text-amber-300 border-amber-500/30'
                            }`}>
                              {s.feeStatus}
                            </span>
                          </td>
                          <td className="py-3 px-3.5 text-right space-x-1">
                            {s.paymentProof && (
                              <button
                                type="button"
                                onClick={() =>
                                  setInspectingSlip({
                                    targetId: s.studentId,
                                    studentName: s.name,
                                    studentId: s.studentId,
                                    course: s.enrolledCourse,
                                    proof: s.paymentProof!,
                                    canApprove: s.approvalStatus === 'pending' || s.approvalStatus === 'rejected'
                                  })
                                }
                                className="px-2 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 border border-cyan-500/35 text-cyan-300 font-semibold text-[11px] inline-flex items-center gap-1 cursor-pointer"
                                title="Inspect submitted fee paid slip"
                              >
                                <Eye className="w-3 h-3" />
                                <span>Slip</span>
                              </button>
                            )}
                            {canPerformAdminAction(activeRole, 'approve_student') && s.approvalStatus === 'pending' && (
                              <>
                                <button
                                  onClick={() => handleApproveStudent(s.studentId)}
                                  className="px-2.5 py-1 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-[11px] inline-flex items-center gap-1 cursor-pointer"
                                  title="Verify Fee & Approve Student Login"
                                >
                                  <CheckCircle2 className="w-3 h-3" />
                                  <span>{s.paymentProof ? 'Verify & Approve' : 'Approve'}</span>
                                </button>
                                <button
                                  onClick={() => handleRejectStudent(s.studentId)}
                                  className="px-2 py-1 rounded-lg bg-rose-950/70 hover:bg-rose-900 border border-rose-500/40 text-rose-300 font-semibold text-[11px] inline-flex items-center gap-1 cursor-pointer"
                                  title="Reject Request"
                                >
                                  <XCircle className="w-3 h-3" />
                                  <span>Reject</span>
                                </button>
                              </>
                            )}
                            {canPerformAdminAction(activeRole, 'approve_student') && s.approvalStatus === 'rejected' && (
                              <button
                                onClick={() => handleApproveStudent(s.studentId)}
                                className="px-2.5 py-1 rounded-lg bg-emerald-950/70 hover:bg-emerald-800 border border-emerald-500/40 text-emerald-300 font-bold text-[11px] inline-flex items-center gap-1 cursor-pointer"
                                title="Re-Approve Student"
                              >
                                <CheckCircle2 className="w-3 h-3" />
                                <span>Approve</span>
                              </button>
                            )}
                            {canPerformAdminAction(activeRole, 'freeze_student') && s.approvalStatus !== 'pending' && s.approvalStatus !== 'rejected' && (
                              s.isFrozen ? (
                                <button
                                  onClick={() => handleUnfreezeStudent(s.studentId)}
                                  className="px-2 py-1 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-[11px] inline-flex items-center gap-1 cursor-pointer"
                                  title="Unfreeze Student Portal Access"
                                >
                                  <Unlock className="w-3 h-3" />
                                  <span>Unfreeze</span>
                                </button>
                              ) : (
                                <button
                                  onClick={() => setFreezingStudent(s)}
                                  className="p-1.5 rounded-lg bg-sky-950/70 hover:bg-sky-900/70 border border-sky-400/35 text-sky-300 hover:text-white cursor-pointer"
                                  title="Freeze Student Account (Unpaid Fee / Other Issue)"
                                >
                                  <Snowflake className="w-3.5 h-3.5" />
                                </button>
                              )
                            )}
                            <button
                              onClick={() => setSelectedStudentForDetail(s)}
                              className="p-1.5 rounded-lg bg-cyan-950/60 hover:bg-cyan-900/60 border border-cyan-500/30 text-cyan-300 hover:text-white"
                              title="View Full Profile Scorecard"
                            >
                              <Eye className="w-3.5 h-3.5" />
                            </button>
                            {canPerformAdminAction(activeRole, 'approve_student') && (
                              <button
                                onClick={() => setEditingStudent(s)}
                                className="p-1.5 rounded-lg bg-blue-950/60 hover:bg-blue-900/60 border border-blue-500/30 text-blue-300 hover:text-white cursor-pointer"
                                title="Edit Student Profile"
                              >
                                <Edit3 className="w-3.5 h-3.5" />
                              </button>
                            )}
                            {canPerformAdminAction(activeRole, 'reset_student_password') && (
                              <button
                                onClick={() => setResetPasswordStudent(s)}
                                className="p-1.5 rounded-lg bg-amber-950/60 hover:bg-amber-900/60 border border-amber-500/30 text-amber-300 hover:text-white cursor-pointer"
                                title="Reset Student Portal Password"
                              >
                                <KeyRound className="w-3.5 h-3.5" />
                              </button>
                            )}
                            {canPerformAdminAction(activeRole, 'manage_fees') && (
                              <button
                                onClick={() => setEditingFeePackageStudent(s)}
                                className="p-1.5 rounded-lg bg-teal-950/60 hover:bg-teal-900/60 border border-teal-500/30 text-teal-300 hover:text-white"
                                title="Adjust Fee Package"
                              >
                                <CreditCard className="w-3.5 h-3.5" />
                              </button>
                            )}
                            {canPerformAdminAction(activeRole, 'issue_certificate') && (
                              <button
                                onClick={() => {
                                  portalStore.adminIssueCertificate(s.studentId, s.enrolledCourse);
                                  refreshAll();
                                }}
                                className="p-1.5 rounded-lg bg-amber-950/60 hover:bg-amber-900/60 border border-amber-500/30 text-amber-300 hover:text-white"
                                title="Generate Official Certificate"
                              >
                                <Award className="w-3.5 h-3.5" />
                              </button>
                            )}
                            {canPerformAdminAction(activeRole, 'delete_student') && (
                              <button
                                onClick={() => handleDeleteStudentPrompt(s)}
                                className="p-1.5 rounded-lg bg-rose-950/60 hover:bg-rose-900/60 border border-rose-500/30 text-rose-400 hover:text-white"
                                title="Delete Student from LMS"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* 3. COURSES MANAGEMENT */}
            {activeTab === 'courses' && (
              <div className="space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-800">
                  <div>
                    <h2 className="text-xl font-bold font-display text-white">Course Offerings & Programs Directory</h2>
                    <p className="text-xs text-slate-400">Total {courses.length} certified diploma & skill programs</p>
                  </div>
                  <button
                    onClick={() => setIsAddCourseOpen(true)}
                    className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-gradient-to-r from-amber-400 to-yellow-400 text-slate-950 font-bold text-xs shadow-md transition-all self-start sm:self-auto cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Add New Course</span>
                  </button>
                </div>

                {/* Category Filter Pills */}
                <div className="flex flex-wrap gap-2 text-xs">
                  {['All', 'AI & Automation', 'Development', 'Data & Analytics', 'Digital Skills'].map((cat) => (
                    <button
                      key={cat}
                      onClick={() => setCourseCategoryFilter(cat)}
                      className={`px-3 py-1.5 rounded-xl border text-xs font-semibold transition-all ${
                        courseCategoryFilter === cat
                          ? 'bg-cyan-500 text-slate-950 border-cyan-400 font-bold'
                          : 'bg-[#061226] text-slate-300 border-slate-800 hover:border-slate-700'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {courses
                    .filter(c => courseCategoryFilter === 'All' || c.categoryLabel === courseCategoryFilter || c.title.toLowerCase().includes(courseCategoryFilter.toLowerCase()))
                    .map((course) => (
                    <div key={course.id} className="p-4 rounded-2xl bg-[#061226] border border-cyan-500/20 shadow-lg space-y-3 flex flex-col justify-between">
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-cyan-500/10 text-cyan-300 border border-cyan-500/20">
                            {course.categoryLabel}
                          </span>
                          <div className="text-right font-mono">
                            {(() => {
                              const p = calculateCoursePricing(course);
                              return (
                                <>
                                  <span className="text-xs font-bold text-amber-400 block">{p.displayFee}</span>
                                  {p.isPerMonth && p.durationMonths > 1 && (
                                    <span className="text-[10px] text-cyan-300 block">
                                      Total: PKR {p.totalFee.toLocaleString()}
                                    </span>
                                  )}
                                </>
                              );
                            })()}
                          </div>
                        </div>
                        <h3 className="font-bold text-white text-sm font-display">{course.title}</h3>
                        <p className="text-xs text-slate-300 line-clamp-2">{course.description}</p>

                        <div className="flex flex-wrap gap-1 pt-1">
                          {course.skillsList?.slice(0, 3).map((sk, i) => (
                            <span key={i} className="px-1.5 py-0.5 rounded bg-[#030914] border border-slate-800 text-[10px] text-slate-300">
                              {sk}
                            </span>
                          ))}
                        </div>
                      </div>
                      
                      <div className="pt-2 border-t border-slate-800 text-[11px] text-slate-400 flex items-center justify-between">
                        <span>Duration: {course.duration}</span>
                        <div className="flex items-center gap-1.5">
                          <button
                            onClick={() => setEditingCourse(course)}
                            className="p-1.5 rounded-lg bg-blue-950/60 hover:bg-blue-900/60 border border-blue-500/30 text-blue-300 hover:text-white"
                            title="Edit Course"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => handleDeleteCoursePrompt(course)}
                            className="p-1.5 rounded-lg bg-rose-950/60 hover:bg-rose-900/60 border border-rose-500/30 text-rose-400 hover:text-white"
                            title="Delete Course"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 4. INSTRUCTORS */}
            {activeTab === 'instructors' && (
              <div className="space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-800">
                  <div>
                    <h2 className="text-xl font-bold font-display text-white">Faculty & Instructors Directory</h2>
                    <p className="text-xs text-slate-400">Total {instructors.length} faculty members registered in directory · Lead: Sir Zeeshan Abdul Jabbar</p>
                  </div>
                  <button
                    onClick={() => setIsAddInstructorOpen(true)}
                    className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-gradient-to-r from-amber-400 to-yellow-400 text-slate-950 font-bold text-xs shadow-md transition-all self-start sm:self-auto cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Add Faculty / Instructor</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {instructors.map((ins) => (
                    <div key={ins.id} className="p-5 rounded-2xl bg-[#061226] border border-cyan-500/20 shadow-lg space-y-3 text-xs flex flex-col justify-between">
                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-cyan-600 to-blue-600 p-[2px]">
                              <div className="w-full h-full bg-[#030914] rounded-[14px] flex items-center justify-center font-bold text-cyan-300 text-sm">
                                {ins.name.split(' ').map(n => n[0]).join('')}
                              </div>
                            </div>
                            <div>
                              <h4 className="font-bold text-white text-sm">{ins.name}</h4>
                              <p className="text-[11px] text-cyan-300">{ins.title}</p>
                              <span className="text-[10px] text-slate-400 font-mono">{ins.qualification}</span>
                            </div>
                          </div>
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                            {ins.status}
                          </span>
                        </div>

                        <p className="text-slate-300 leading-relaxed text-[11px]">{ins.bio}</p>

                        <div className="pt-2 border-t border-slate-800 space-y-1">
                          <div className="font-semibold text-slate-400 text-[10px] uppercase">Assigned Courses:</div>
                          <div className="flex flex-wrap gap-1">
                            {ins.assignedCourses.map((c, i) => (
                              <span key={i} className="px-2 py-0.5 rounded-md bg-[#030914] border border-slate-800 text-[10px] text-slate-300">
                                {c}
                              </span>
                            ))}
                          </div>
                        </div>

                        <div className="pt-2 text-[10px] text-slate-400 flex justify-between">
                          <span>📞 {ins.phone}</span>
                          <span>✉️ {ins.email}</span>
                        </div>
                      </div>

                      <div className="pt-3 border-t border-slate-800 flex justify-end gap-2">
                        <button
                          onClick={() => setEditingInstructor(ins)}
                          className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-blue-950/60 hover:bg-blue-900/60 border border-blue-500/30 text-blue-300 hover:text-white text-xs font-semibold"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                          <span>Edit</span>
                        </button>
                        <button
                          onClick={() => handleDeleteInstructorPrompt(ins)}
                          className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-rose-950/60 hover:bg-rose-900/60 border border-rose-500/30 text-rose-400 hover:text-white text-xs font-semibold"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Delete</span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 5. CLASSES & SCHEDULE */}
            {activeTab === 'schedule' && (
              <div className="space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-800">
                  <div>
                    <h2 className="text-xl font-bold font-display text-white">Class Timetable & Schedule</h2>
                    <p className="text-xs text-slate-400">Physical lab sessions & interactive live Zoom classes</p>
                  </div>
                  <button
                    onClick={() => setIsAddClassOpen(true)}
                    className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-gradient-to-r from-amber-400 to-yellow-400 text-slate-950 font-bold text-xs shadow-md transition-all self-start sm:self-auto cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Schedule New Class</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {classes.map((cls) => (
                    <div key={cls.id} className="p-5 rounded-2xl bg-[#061226] border border-cyan-500/20 shadow-lg space-y-3 text-xs flex flex-col justify-between">
                      <div className="space-y-2.5">
                        <div className="flex items-center justify-between">
                          <span className="font-mono text-cyan-300 font-bold">{cls.time}</span>
                          <span className="px-2 py-0.5 rounded-full bg-cyan-950 text-cyan-400 border border-cyan-500/30 text-[10px]">
                            {cls.mode}
                          </span>
                        </div>

                        <div>
                          <h4 className="font-bold text-white text-sm">{cls.courseTitle}</h4>
                          <p className="text-cyan-200/90 text-xs mt-0.5 font-medium">{cls.topic}</p>
                        </div>

                        <div className="p-2.5 rounded-xl bg-[#030914] border border-slate-800 space-y-1 text-[11px] text-slate-300">
                          <div>📅 Date: <span className="font-semibold text-white">{cls.date} ({cls.day})</span></div>
                          <div>👨‍🏫 Instructor: <span className="font-semibold text-white">{cls.instructorName}</span></div>
                          <div>🏢 Location: <span className="text-amber-300">{cls.classroom}</span></div>
                        </div>
                      </div>

                      <div className="pt-2 border-t border-slate-800 flex items-center justify-between gap-2">
                        <a
                          href={sanitizeExternalUrl(cls.zoomMeetLink)}
                          target="_blank"
                          rel="noreferrer"
                          className="px-3 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs"
                        >
                          Join
                        </a>
                        <div className="flex gap-1.5">
                          <button
                            onClick={() => setEditingClass(cls)}
                            className="p-1.5 rounded-lg bg-blue-950/60 hover:bg-blue-900/60 border border-blue-500/30 text-blue-300 hover:text-white"
                            title="Edit Class Session"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => handleDeleteClassPrompt(cls)}
                            className="p-1.5 rounded-lg bg-rose-950/60 hover:bg-rose-900/60 border border-rose-500/30 text-rose-400 hover:text-white"
                            title="Cancel / Delete Session"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 6. ATTENDANCE MANAGEMENT */}
            {activeTab === 'attendance' && (
              <div className="space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-800">
                  <div>
                    <h2 className="text-xl font-bold font-display text-white">Daily Attendance Management & Register</h2>
                    <p className="text-xs text-slate-400">Mark daily lecture presence with 1-click status toggles & batch register sheet</p>
                  </div>
                  <button
                    onClick={() => setIsMarkAttendanceOpen(true)}
                    className="px-4 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs shadow-md transition-all self-start sm:self-auto cursor-pointer"
                  >
                    Open Batch Register Sheet
                  </button>
                </div>

                <div className="p-5 rounded-2xl bg-[#061226] border border-cyan-500/20 shadow-xl space-y-3">
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
                    <div className="p-3 rounded-xl bg-[#030914] border border-emerald-500/30">
                      <div className="text-2xl font-bold text-emerald-400 font-display">92%</div>
                      <span className="text-[10px] text-slate-400 uppercase">Average Present</span>
                    </div>
                    <div className="p-3 rounded-xl bg-[#030914] border border-rose-500/30">
                      <div className="text-2xl font-bold text-rose-400 font-display">5%</div>
                      <span className="text-[10px] text-slate-400 uppercase">Average Absent</span>
                    </div>
                    <div className="p-3 rounded-xl bg-[#030914] border border-amber-500/30">
                      <div className="text-2xl font-bold text-amber-400 font-display">2%</div>
                      <span className="text-[10px] text-slate-400 uppercase">Approved Leaves</span>
                    </div>
                    <div className="p-3 rounded-xl bg-[#030914] border border-blue-500/30">
                      <div className="text-2xl font-bold text-blue-400 font-display">1%</div>
                      <span className="text-[10px] text-slate-400 uppercase">Late Arrivals</span>
                    </div>
                  </div>
                </div>

                {/* Quick 1-Click Roll Call Table */}
                <div className="rounded-2xl bg-[#061226] border border-cyan-500/20 shadow-xl overflow-hidden">
                  <div className="p-3.5 bg-[#030914]/80 border-b border-slate-800 flex items-center justify-between text-xs">
                    <span className="font-semibold text-white">Live Student Roll Call (Today: {new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })})</span>
                    <span className="text-[11px] text-cyan-400">Click button to instantly record status</span>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead>
                        <tr className="border-b border-slate-800 text-slate-400 text-[11px] uppercase tracking-wider bg-[#030914]/40">
                          <th className="py-2.5 px-3">Roll No</th>
                          <th className="py-2.5 px-3">Student Name</th>
                          <th className="py-2.5 px-3">Course</th>
                          <th className="py-2.5 px-3">Overall %</th>
                          <th className="py-2.5 px-3 text-right">Quick Mark Attendance</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800/60">
                        {students.map((s) => (
                          <tr key={s.studentId} className="hover:bg-cyan-950/20 transition-colors">
                            <td className="py-2.5 px-3 font-mono text-cyan-300 font-semibold">{s.studentId}</td>
                            <td className="py-2.5 px-3 font-medium text-white">{s.name}</td>
                            <td className="py-2.5 px-3 text-slate-300 text-[11px]">{s.enrolledCourse}</td>
                            <td className="py-2.5 px-3">
                              <span className={`font-mono font-bold ${s.attendancePercent >= 90 ? 'text-emerald-400' : 'text-amber-400'}`}>
                                {s.attendancePercent}%
                              </span>
                            </td>
                            <td className="py-2.5 px-3 text-right">
                              <div className="inline-flex items-center gap-1.5">
                                <button
                                  onClick={() => {
                                    const todayStr = new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
                                    adminStore.markBatchAttendance('All', todayStr, { [s.studentId]: 'Present' });
                                    refreshAll();
                                  }}
                                  className="px-2 py-1 rounded-lg bg-emerald-950/70 hover:bg-emerald-800 border border-emerald-500/40 text-emerald-300 text-[10px] font-bold transition-all"
                                  title="Mark Present"
                                >
                                  Present
                                </button>
                                <button
                                  onClick={() => {
                                    const todayStr = new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
                                    adminStore.markBatchAttendance('All', todayStr, { [s.studentId]: 'Absent' });
                                    refreshAll();
                                  }}
                                  className="px-2 py-1 rounded-lg bg-rose-950/70 hover:bg-rose-800 border border-rose-500/40 text-rose-300 text-[10px] font-bold transition-all"
                                  title="Mark Absent"
                                >
                                  Absent
                                </button>
                                <button
                                  onClick={() => {
                                    const todayStr = new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
                                    adminStore.markBatchAttendance('All', todayStr, { [s.studentId]: 'Leave' });
                                    refreshAll();
                                  }}
                                  className="px-2 py-1 rounded-lg bg-amber-950/70 hover:bg-amber-800 border border-amber-500/40 text-amber-300 text-[10px] font-bold transition-all"
                                  title="Mark Approved Leave"
                                >
                                  Leave
                                </button>
                                <button
                                  onClick={() => {
                                    const todayStr = new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
                                    adminStore.markBatchAttendance('All', todayStr, { [s.studentId]: 'Late' });
                                    refreshAll();
                                  }}
                                  className="px-2 py-1 rounded-lg bg-blue-950/70 hover:bg-blue-800 border border-blue-500/40 text-blue-300 text-[10px] font-bold transition-all"
                                  title="Mark Late Arrival"
                                >
                                  Late
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* 7. ASSIGNMENTS */}
            {activeTab === 'assignments' && (
              <div className="space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-800">
                  <div>
                    <h2 className="text-xl font-bold font-display text-white">Student Assignment Submissions & Grading</h2>
                    <p className="text-xs text-slate-400">Review code repos, prompt files, assign instructor marks and create new course assignments</p>
                  </div>
                  <button
                    onClick={() => setIsCreateAssignmentOpen(true)}
                    className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-gradient-to-r from-amber-400 to-yellow-400 text-slate-950 font-bold text-xs shadow-md transition-all self-start sm:self-auto cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    <span>+ Create New Assignment</span>
                  </button>
                </div>

                <div className="space-y-3">
                  {(() => {
                    const allAssignments = students.flatMap(s =>
                      portalStore.getAssignmentsForStudent(s).map(a => ({ student: s, assignment: a }))
                    );
                    if (allAssignments.length === 0) {
                      return (
                        <div className="p-8 rounded-2xl bg-[#061226] border border-cyan-500/20 text-center space-y-2">
                          <p className="text-sm font-bold text-white">No Assignments Uploaded Yet</p>
                          <p className="text-xs text-slate-400">
                            Click "+ Create New Assignment" to upload an assignment for a specific course and batch timing.
                          </p>
                        </div>
                      );
                    }
                    return allAssignments.map(({ student, assignment }, i) => (
                    <div key={`${student.studentId}-${assignment.id}-${i}`} className="p-4 rounded-2xl bg-[#061226] border border-cyan-500/20 flex flex-col md:flex-row md:items-center justify-between gap-3 text-xs">
                      <div className="flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-semibold text-white">{student.name} ({student.studentId})</span>
                          <span className="text-[10px] text-cyan-400/80 font-mono">· {assignment.courseTitle || student.enrolledCourse}</span>
                          {assignment.batchTiming && assignment.batchTiming !== 'All Batches' && (
                            <span className="text-[10px] px-2 py-0.5 rounded-md bg-amber-950/50 text-amber-300 border border-amber-500/30 font-mono">
                              {assignment.batchTiming}
                            </span>
                          )}
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            assignment.status === 'Checked' ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30' :
                            assignment.status === 'Submitted' ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30' : 'bg-slate-800 text-slate-400 border border-slate-700'
                          }`}>
                            {assignment.status}
                          </span>
                        </div>
                        <h4 className="font-bold text-cyan-300 text-xs mt-1.5">{assignment.title}</h4>
                        {assignment.dueDate && (
                          <p className="text-[10px] text-slate-400 mt-0.5">📅 Due Date: {assignment.dueDate}</p>
                        )}
                        {assignment.submission?.githubLink && (
                          <div className="mt-1 flex items-center gap-3 text-[11px]">
                            <a href={sanitizeExternalUrl(assignment.submission.githubLink)} target="_blank" rel="noreferrer" className="text-cyan-400 hover:underline flex items-center gap-1">
                              <span>GitHub Code</span> <ExternalLink className="w-3 h-3" />
                            </a>
                            {assignment.submission.projectLink && (
                              <a href={sanitizeExternalUrl(assignment.submission.projectLink)} target="_blank" rel="noreferrer" className="text-emerald-400 hover:underline flex items-center gap-1">
                                <span>Live Demo</span> <ExternalLink className="w-3 h-3" />
                              </a>
                            )}
                          </div>
                        )}
                        {assignment.submission?.feedback && (
                          <p className="text-[11px] text-slate-400 mt-1 bg-[#030914] p-2 rounded-lg border border-slate-800">
                            💬 Feedback: {assignment.submission.feedback}
                          </p>
                        )}
                      </div>

                      <div className="flex items-center gap-2 self-start md:self-center">
                        {assignment.submission?.score && (
                          <span className="font-mono text-emerald-400 font-bold bg-[#030914] px-2.5 py-1 rounded-lg border border-slate-800">
                            {assignment.submission.score}
                          </span>
                        )}
                        <button
                          onClick={() => setGradingModal({ student, assignmentId: assignment.id, title: assignment.title })}
                          className="px-3 py-1.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs shadow-md transition-all cursor-pointer"
                        >
                          Grade / Review
                        </button>
                        <button
                          onClick={() => handleDeleteAssignmentPrompt(student.studentId, assignment.id, assignment.title)}
                          className="p-1.5 rounded-xl bg-rose-950/60 hover:bg-rose-900/60 border border-rose-500/30 text-rose-400 hover:text-white transition-all cursor-pointer"
                          title="Delete Assignment"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ));
                  })()}
                </div>
              </div>
            )}

            {/* 8. FEES & FINANCIALS */}
            {activeTab === 'fees' && (
              <div className="space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-800">
                  <div>
                    <h2 className="text-xl font-bold font-display text-white">Institute Fee Ledger & Financial Overview</h2>
                    <p className="text-xs text-slate-400">Track collections, adjust fee packages, audit payments & send WhatsApp reminders</p>
                  </div>
                  <button
                    onClick={() => setIsRecordFeeOpen(true)}
                    className="px-4 py-2 rounded-xl bg-gradient-to-r from-amber-400 to-yellow-400 text-slate-950 font-bold text-xs shadow-md transition-all self-start sm:self-auto cursor-pointer"
                  >
                    + Record Fee Payment
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="p-5 rounded-2xl bg-gradient-to-b from-[#08182f] to-[#040e1e] border border-cyan-500/25">
                    <span className="text-xs text-slate-400">Total Invoiced Fees</span>
                    <div className="text-2xl sm:text-3xl font-bold text-white font-display mt-1">
                      PKR {financials.totalFees.toLocaleString()}
                    </div>
                  </div>
                  <div className="p-5 rounded-2xl bg-gradient-to-b from-[#08182f] to-[#040e1e] border border-emerald-500/25">
                    <span className="text-xs text-slate-400">Fees Collected (Paid)</span>
                    <div className="text-2xl sm:text-3xl font-bold text-emerald-400 font-display mt-1">
                      PKR {financials.collectedFees.toLocaleString()}
                    </div>
                  </div>
                  <div className="p-5 rounded-2xl bg-gradient-to-b from-[#08182f] to-[#040e1e] border border-rose-500/25">
                    <span className="text-xs text-slate-400">Pending Receivables</span>
                    <div className="text-2xl sm:text-3xl font-bold text-rose-400 font-display mt-1">
                      PKR {financials.pendingFees.toLocaleString()}
                    </div>
                  </div>
                </div>

                {/* Filter Pills */}
                <div className="flex items-center gap-2">
                  <span className="text-xs text-slate-400">Filter by Status:</span>
                  {(['All', 'Paid', 'Pending'] as const).map(f => (
                    <button
                      key={f}
                      onClick={() => setFeeFilter(f)}
                      className={`px-3 py-1 rounded-xl text-xs font-semibold transition-all ${
                        feeFilter === f
                          ? 'bg-cyan-500 text-slate-950 font-bold'
                          : 'bg-[#061226] text-slate-400 hover:text-white border border-slate-800'
                      }`}
                    >
                      {f}
                    </button>
                  ))}
                </div>

                <div className="overflow-x-auto rounded-2xl bg-[#061226] border border-cyan-500/20 shadow-xl">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-slate-800 text-slate-400 text-[11px] uppercase tracking-wider bg-[#030914]/60">
                        <th className="py-3 px-3">Student</th>
                        <th className="py-3 px-3">Course</th>
                        <th className="py-3 px-3">Total Fee</th>
                        <th className="py-3 px-3">Paid Amount</th>
                        <th className="py-3 px-3">Remaining</th>
                        <th className="py-3 px-3">Status</th>
                        <th className="py-3 px-3 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/60">
                      {students
                        .filter(s => {
                          if (feeFilter === 'Paid') return s.feeStatus === 'Paid';
                          if (feeFilter === 'Pending') return s.feeStatus !== 'Paid';
                          return true;
                        })
                        .map((s) => (
                          <tr key={s.studentId} className="hover:bg-cyan-950/20">
                            <td className="py-3 px-3">
                              <div className="font-semibold text-white">{s.name} ({s.studentId})</div>
                              {s.isFrozen && (
                                <span className="inline-flex items-center gap-1 text-[10px] text-sky-300 font-medium">
                                  <Snowflake className="w-2.5 h-2.5" />
                                  Frozen: {s.freezeReason}
                                </span>
                              )}
                            </td>
                            <td className="py-3 px-3 text-slate-300">{s.enrolledCourse}</td>
                            <td className="py-3 px-3 font-mono">PKR {s.feeRecord.totalFee.toLocaleString()}</td>
                            <td className="py-3 px-3 font-mono text-emerald-400">
                              <div>PKR {s.feeRecord.paidAmount.toLocaleString()}</div>
                              {s.feeRecord.paidAmount === 0 && s.paymentProof && s.paymentProof.paidAmount > 0 && s.paymentProof.verificationStatus === 'Pending Verification' && (
                                <div className="text-[10px] text-amber-300">
                                  Submitted: PKR {s.paymentProof.paidAmount.toLocaleString()} (Pending)
                                </div>
                              )}
                            </td>
                            <td className="py-3 px-3 font-mono text-rose-400">
                              <div>PKR {s.feeRecord.remainingAmount.toLocaleString()}</div>
                              {s.feeRecord.paidAmount === 0 && s.paymentProof && s.paymentProof.paidAmount > 0 && s.paymentProof.verificationStatus === 'Pending Verification' && (
                                <div className="text-[10px] text-cyan-300">
                                  After Verify: PKR {Math.max(0, s.feeRecord.totalFee - s.paymentProof.paidAmount).toLocaleString()}
                                </div>
                              )}
                            </td>
                            <td className="py-3 px-3">
                              <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border ${
                                s.feeStatus === 'Paid' ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30' : 'bg-amber-500/20 text-amber-300 border-amber-500/30'
                              }`}>
                                {s.feeStatus}
                              </span>
                            </td>
                            <td className="py-3 px-3 text-right">
                              <div className="inline-flex items-center gap-1.5">
                                {s.isFrozen ? (
                                  <button
                                    onClick={() => handleUnfreezeStudent(s.studentId)}
                                    className="px-2 py-1 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-[10px] inline-flex items-center gap-1 cursor-pointer"
                                    title="Unfreeze Student"
                                  >
                                    <Unlock className="w-3 h-3" />
                                    <span>Unfreeze</span>
                                  </button>
                                ) : (
                                  <button
                                    onClick={() => setFreezingStudent(s)}
                                    className="px-2 py-1 rounded-lg bg-sky-950/70 hover:bg-sky-900 border border-sky-400/40 text-sky-300 hover:text-white font-semibold text-[10px] inline-flex items-center gap-1 cursor-pointer"
                                    title="Freeze Student due to Unpaid Fee or Issue"
                                  >
                                    <Snowflake className="w-3 h-3" />
                                    <span>Freeze</span>
                                  </button>
                                )}
                                <button
                                  onClick={() => setEditingFeePackageStudent(s)}
                                  className="p-1.5 rounded-lg bg-blue-950/60 hover:bg-blue-900/60 border border-blue-500/30 text-blue-300 hover:text-white"
                                  title="Adjust Total Fee Package"
                                >
                                  <Edit3 className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  onClick={() => setIsRecordFeeOpen(true)}
                                  className="p-1.5 rounded-lg bg-emerald-950/60 hover:bg-emerald-900/60 border border-emerald-500/30 text-emerald-300 hover:text-white"
                                  title="Record Payment"
                                >
                                  <CreditCard className="w-3.5 h-3.5" />
                                </button>
                                <a
                                  href={`https://wa.me/${s.whatsapp.replace(/\D/g, '')}?text=Assalam%20o%20Alaikum%20${encodeURIComponent(s.name)},%20this%20is%20SkillAI%20Tech%20Institute.%20Your%20fee%20balance%20is%20PKR%20${s.feeRecord.remainingAmount}.`}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-emerald-400"
                                  title="Send WhatsApp Reminder"
                                >
                                  <Phone className="w-3.5 h-3.5" />
                                </a>
                              </div>
                            </td>
                          </tr>
                        ))}
                    </tbody>
                  </table>
                </div>

                {/* Payment Transactions History Ledger */}
                <div className="space-y-3 pt-3">
                  <h3 className="text-sm font-bold text-white flex items-center gap-2">
                    <CreditCard className="w-4 h-4 text-cyan-400" />
                    <span>Recent Fee Payment Transactions (Audit Ledger)</span>
                  </h3>
                  <div className="overflow-x-auto rounded-2xl bg-[#061226] border border-slate-800 shadow-xl">
                    <table className="w-full text-left text-xs">
                      <thead>
                        <tr className="border-b border-slate-800 text-slate-400 text-[11px] uppercase tracking-wider bg-[#030914]/60">
                          <th className="py-2.5 px-3">Date</th>
                          <th className="py-2.5 px-3">Student</th>
                          <th className="py-2.5 px-3">Receipt / TID</th>
                          <th className="py-2.5 px-3">Method</th>
                          <th className="py-2.5 px-3">Amount Paid</th>
                          <th className="py-2.5 px-3 text-right">Action</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800/60">
                        {students.flatMap(s => s.feeRecord.history.map(t => ({ student: s, tx: t }))).map(({ student, tx }) => (
                          <tr key={tx.id} className="hover:bg-cyan-950/20">
                            <td className="py-2.5 px-3 font-mono text-slate-300">{tx.date}</td>
                            <td className="py-2.5 px-3 font-medium text-white">{student.name} ({student.studentId})</td>
                            <td className="py-2.5 px-3 font-mono text-cyan-300">{tx.tid || tx.id}</td>
                            <td className="py-2.5 px-3 text-slate-300">{tx.method}</td>
                            <td className="py-2.5 px-3 font-mono text-emerald-400 font-bold">PKR {tx.amount.toLocaleString()}</td>
                            <td className="py-2.5 px-3 text-right">
                              <button
                                onClick={() => handleDeleteFeeTxPrompt(student.studentId, tx.id, tx.amount)}
                                className="p-1 rounded-lg bg-rose-950/60 hover:bg-rose-900/60 border border-rose-500/30 text-rose-400 hover:text-white"
                                title="Void / Delete Transaction"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* 9. ADMISSIONS & STUDENT APPROVALS PIPELINE */}
            {activeTab === 'admissions' && (
              <div className="space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-800">
                  <div>
                    <h2 className="text-xl font-bold font-display text-white">Student Approvals & Admissions Queue</h2>
                    <p className="text-xs text-slate-400">
                      New students cannot sign in until Admin approves their request here.
                    </p>
                  </div>
                  {pendingStudents.length > 0 && (
                    <span className="px-3 py-1 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/35 text-xs font-bold self-start sm:self-auto">
                      {pendingStudents.length} Waiting for Admin Approval
                    </span>
                  )}
                </div>

                <div className="space-y-3">
                  {applications.map((app) => {
                    const safeSlipUrl = sanitizeReceiptUrl(app.paymentProof?.slipImageDataUrl);
                    const safeDriveUrl = sanitizeExternalUrl(app.paymentProof?.driveReceiptUrl, '');
                    const isPdfSlip =
                      app.paymentProof?.receiptMimeType === 'application/pdf' ||
                      safeSlipUrl.startsWith('data:application/pdf');

                    return (
                      <div
                        key={app.id}
                        className={`p-4 rounded-2xl bg-[#061226] border flex flex-col lg:flex-row lg:items-center justify-between gap-4 text-xs ${
                          app.status === 'Pending Approval'
                            ? 'border-amber-500/45 shadow-[0_0_20px_rgba(251,191,36,0.08)]'
                            : 'border-cyan-500/20'
                        }`}
                      >
                        <div className="space-y-2 flex-1">
                          <div>
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="font-bold text-white text-sm">{app.fullName}</span>
                              {app.studentId && (
                                <span className="font-mono text-[11px] text-cyan-300">{app.studentId}</span>
                              )}
                              <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                app.status === 'Pending Approval' ? 'bg-amber-500/20 text-amber-300 border border-amber-500/35' :
                                app.status === 'New' ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30' :
                                app.status === 'Enrolled' ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30' :
                                app.status === 'Rejected' ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30' :
                                'bg-slate-800 text-slate-300'
                              }`}>
                                {app.status === 'Enrolled' ? 'Approved & Enrolled' : app.status}
                              </span>
                              <span className="text-[10px] text-slate-400 font-mono">Applied: {app.appliedDate}</span>
                            </div>
                            <p className="text-cyan-300 mt-1 font-semibold">{app.course} · <span className="text-slate-300 font-normal">{app.mode} ({app.timing})</span></p>
                            <p className="text-slate-400 text-[11px] mt-0.5">📞 {app.whatsapp} · ✉️ {app.email} · 📍 {app.city} ({app.education})</p>
                            {app.notes && <p className="text-[10px] text-amber-300/80 mt-1">📝 {app.notes}</p>}
                          </div>

                          {app.paymentProof && (
                            <div className="p-3 rounded-xl bg-[#030914] border border-amber-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                              <div className="flex items-center gap-3">
                                {safeSlipUrl && (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setInspectingSlip({
                                        targetId: app.id,
                                        studentName: app.fullName,
                                        studentId: app.studentId,
                                        course: app.course,
                                        proof: app.paymentProof!,
                                        canApprove: app.status !== 'Enrolled'
                                      })
                                    }
                                    className="shrink-0 rounded-lg overflow-hidden border border-cyan-500/40 hover:border-amber-300 cursor-pointer"
                                    title="View full fee paid receipt"
                                  >
                                    {isPdfSlip ? (
                                      <div className="w-14 h-14 bg-[#07152a] flex flex-col items-center justify-center text-cyan-300">
                                        <FileText className="w-5 h-5" />
                                        <span className="text-[9px] font-mono font-bold mt-0.5">PDF</span>
                                      </div>
                                    ) : (
                                      <img
                                        src={safeSlipUrl}
                                        alt={`Fee slip for ${app.fullName}`}
                                        className="w-14 h-14 object-cover"
                                      />
                                    )}
                                  </button>
                                )}
                                <div className="space-y-0.5 text-[11px]">
                                  <p className="font-bold text-amber-300 flex flex-wrap items-center gap-2">
                                    <span>
                                      Fee Proof: Paid PKR {app.paymentProof.paidAmount.toLocaleString()}
                                      {typeof app.paymentProof.totalFee === 'number' && app.paymentProof.totalFee > 0
                                        ? ` / Total PKR ${app.paymentProof.totalFee.toLocaleString()} · Remaining PKR ${Math.max(0, app.paymentProof.totalFee - app.paymentProof.paidAmount).toLocaleString()}`
                                        : ''}
                                      {` (${app.paymentProof.method})`}
                                    </span>
                                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                      app.paymentProof.verificationStatus === 'Verified'
                                        ? 'bg-emerald-500/20 text-emerald-300'
                                        : app.paymentProof.verificationStatus === 'Rejected'
                                        ? 'bg-rose-500/20 text-rose-300'
                                        : 'bg-amber-500/20 text-amber-200'
                                    }`}>
                                      {app.paymentProof.verificationStatus}
                                    </span>
                                  </p>
                                  <p className="text-slate-300 font-mono">
                                    TID: <strong className="text-white">{app.paymentProof.transactionId}</strong>
                                    {app.paymentProof.senderAccount ? ` · Sender: ${app.paymentProof.senderAccount}` : ''}
                                    {` · Date: ${app.paymentProof.paymentDate}`}
                                  </p>
                                  {app.paymentProof.notes && (
                                    <p className="text-slate-400">Note: {app.paymentProof.notes}</p>
                                  )}
                                  {safeDriveUrl && safeDriveUrl !== '#' && (
                                    <a
                                      href={safeDriveUrl}
                                      target="_blank"
                                      rel="noreferrer"
                                      className="inline-flex items-center gap-1 text-cyan-300 hover:text-cyan-200 underline pt-0.5"
                                    >
                                      <span>Open Drive Receipt</span>
                                      <ExternalLink className="w-3 h-3" />
                                    </a>
                                  )}
                                </div>
                              </div>

                              <button
                                type="button"
                                onClick={() =>
                                  setInspectingSlip({
                                    targetId: app.id,
                                    studentName: app.fullName,
                                    studentId: app.studentId,
                                    course: app.course,
                                    proof: app.paymentProof!,
                                    canApprove: app.status !== 'Enrolled'
                                  })
                                }
                                className="shrink-0 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-cyan-500/35 text-cyan-300 font-semibold text-[11px] inline-flex items-center gap-1.5 cursor-pointer self-start sm:self-center"
                              >
                                <Eye className="w-3.5 h-3.5" />
                                <span>Inspect Slip</span>
                              </button>
                            </div>
                          )}
                        </div>

                        <div className="flex flex-wrap items-center gap-2 shrink-0">
                          {app.status !== 'Enrolled' ? (
                            <>
                              <button
                                onClick={() => handle1ClickEnrollApp(app.id)}
                                className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 text-slate-950 font-bold text-xs shadow-md hover:from-emerald-400 hover:to-teal-400 transition-all cursor-pointer inline-flex items-center gap-1.5"
                              >
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                <span>
                                  {app.paymentProof
                                    ? 'Verify Slip & Approve Login'
                                    : app.status === 'Pending Approval'
                                    ? 'Approve Student Login'
                                    : 'Approve & Enroll in LMS'}
                                </span>
                              </button>
                              {app.status !== 'Rejected' && (
                                <button
                                  onClick={() => handleRejectStudent(app.id)}
                                  className="px-3 py-2 rounded-xl bg-rose-950/60 hover:bg-rose-900 border border-rose-500/35 text-rose-300 hover:text-white font-semibold text-xs transition-all cursor-pointer inline-flex items-center gap-1"
                                >
                                  <XCircle className="w-3.5 h-3.5" />
                                  <span>Reject</span>
                                </button>
                              )}
                            </>
                          ) : (
                            <span className="text-emerald-400 font-bold text-xs flex items-center gap-1">
                              <CheckCircle2 className="w-4 h-4" />
                              <span>Approved (Can Sign In)</span>
                            </span>
                          )}
                          <a
                            href={`https://wa.me/${app.whatsapp.replace(/\D/g, '')}?text=Assalam%20o%20Alaikum%20${encodeURIComponent(app.fullName)},%20SkillAI%20Tech%20Institute%20Nankana%20se%20rabta%20kiya%20gaya%20hai.`}
                            target="_blank"
                            rel="noreferrer"
                            className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700"
                            title="Chat on WhatsApp"
                          >
                            <Phone className="w-4 h-4 text-emerald-400" />
                          </a>
                          <button
                            onClick={() => handleDeleteApplication(app.id)}
                            className="p-2 rounded-xl bg-rose-950/60 hover:bg-rose-900/60 border border-rose-500/30 text-rose-400 hover:text-white cursor-pointer"
                            title="Delete Lead"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* 10. ANNOUNCEMENTS */}
            {activeTab === 'announcements' && (
              <div className="space-y-5">
                <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                  <div>
                    <h2 className="text-xl font-bold font-display text-white">Broadcast Institute Announcements</h2>
                    <p className="text-xs text-slate-400">Push notices directly to all student portals and notification feeds</p>
                  </div>
                </div>

                <form onSubmit={handleCreateAnnouncement} className="p-5 rounded-2xl bg-[#061226] border border-cyan-500/20 space-y-3 text-xs">
                  <h3 className="font-bold text-white text-sm">Create New Notice</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input
                      required
                      type="text"
                      value={newAnnouncement.title}
                      onChange={(e) => setNewAnnouncement({ ...newAnnouncement, title: e.target.value })}
                      placeholder="Notice Title (e.g. Saturday Special AI Hackathon)"
                      className="w-full bg-[#030914] border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none"
                    />
                    <select
                      value={newAnnouncement.target}
                      onChange={(e) => setNewAnnouncement({ ...newAnnouncement, target: e.target.value })}
                      className="w-full bg-[#030914] border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none"
                    >
                      <option value="All">Target: All Institute Students</option>
                      {courses.map(c => (
                        <option key={c.id} value={c.title}>Target: {c.title}</option>
                      ))}
                    </select>
                  </div>

                  <textarea
                    required
                    rows={3}
                    value={newAnnouncement.content}
                    onChange={(e) => setNewAnnouncement({ ...newAnnouncement, content: e.target.value })}
                    placeholder="Enter detailed notice message to be displayed on student dashboard..."
                    className="w-full bg-[#030914] border border-slate-700 rounded-xl p-3 text-white focus:outline-none"
                  />

                  <button
                    type="submit"
                    className="px-5 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs shadow-md transition-all cursor-pointer flex items-center gap-1.5"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>Broadcast Live Announcement</span>
                  </button>
                </form>

                {/* Published Announcements List with Delete */}
                <div className="space-y-3 pt-2">
                  <h3 className="text-sm font-bold text-white flex items-center gap-2">
                    <Megaphone className="w-4 h-4 text-cyan-400" />
                    <span>Active Published Notices ({announcements.length})</span>
                  </h3>
                  <div className="space-y-2.5">
                    {announcements.map((ann) => (
                      <div key={ann.id} className="p-4 rounded-2xl bg-[#061226] border border-slate-800 flex items-start justify-between gap-3 text-xs">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-white text-sm">{ann.title}</span>
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
                              {ann.targetAudience}
                            </span>
                            <span className="text-[10px] text-slate-400 font-mono">{ann.timestamp}</span>
                          </div>
                          <p className="text-slate-300 text-xs">{ann.content}</p>
                        </div>
                        <button
                          onClick={() => handleDeleteAnnouncement(ann.id)}
                          className="p-1.5 rounded-xl bg-rose-950/60 hover:bg-rose-900/60 border border-rose-500/30 text-rose-400 hover:text-white"
                          title="Delete Notice"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* 10B. BLOGS & ARTICLES CRUD MANAGER */}
            {activeTab === 'blogs' && (
              <div className="space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-800">
                  <div>
                    <h2 className="text-xl font-bold font-display text-white flex items-center gap-2">
                      <FileText className="w-5 h-5 text-cyan-400" />
                      <span>Blogs & AI Knowledge Hub Manager</span>
                    </h2>
                    <p className="text-xs text-slate-400">
                      Add, edit, preview, or delete articles published on the website homepage ({blogs.length} total)
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      onClick={() => setBlogModalState({ isOpen: true, blog: null })}
                      className="px-4 py-2 rounded-xl bg-gradient-to-r from-amber-400 to-yellow-400 hover:from-amber-300 hover:to-yellow-300 text-slate-950 font-bold text-xs shadow-md transition-all cursor-pointer inline-flex items-center gap-1.5"
                    >
                      <Plus className="w-4 h-4" />
                      <span>Add New Blog</span>
                    </button>
                    <button
                      onClick={handleResetBlogsPrompt}
                      className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-300 text-xs font-semibold transition-all cursor-pointer inline-flex items-center gap-1.5"
                      title="Restore default articles"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      <span>Restore Defaults</span>
                    </button>
                  </div>
                </div>

                {/* Category Filter Pills */}
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="text-slate-400 font-semibold flex items-center gap-1 mr-1">
                    <Filter className="w-3.5 h-3.5 text-cyan-400" />
                    Category:
                  </span>
                  {['All', ...Array.from(new Set(blogs.map((b) => b.category)))].map((cat) => (
                    <button
                      key={cat}
                      onClick={() => setBlogCategoryFilter(cat)}
                      className={`px-3 py-1.5 rounded-xl font-semibold transition-all cursor-pointer ${
                        blogCategoryFilter === cat
                          ? 'bg-cyan-500 text-slate-950 shadow-sm'
                          : 'bg-[#061226] border border-slate-800 text-slate-300 hover:border-cyan-500/40'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>

                {/* Blogs Grid */}
                {(() => {
                  const filteredBlogs = blogs.filter((b) => {
                    if (blogCategoryFilter !== 'All' && b.category !== blogCategoryFilter) return false;
                    if (!searchQuery.trim()) return true;
                    const q = searchQuery.toLowerCase();
                    return (
                      b.title.toLowerCase().includes(q) ||
                      b.summary.toLowerCase().includes(q) ||
                      b.category.toLowerCase().includes(q)
                    );
                  });

                  if (filteredBlogs.length === 0) {
                    return (
                      <div className="p-10 rounded-2xl bg-[#061226] border border-slate-800 text-center space-y-3">
                        <FileText className="w-10 h-10 text-slate-400 mx-auto" />
                        <p className="text-sm font-semibold text-white">No blog articles found</p>
                        <p className="text-xs text-slate-400">
                          {blogs.length === 0
                            ? 'Click "Add New Blog" to publish your first article on the homepage.'
                            : 'Try clearing your search or category filter.'}
                        </p>
                        <button
                          onClick={() => setBlogModalState({ isOpen: true, blog: null })}
                          className="px-4 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs cursor-pointer inline-flex items-center gap-1.5"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>Publish First Blog</span>
                        </button>
                      </div>
                    );
                  }

                  return (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {filteredBlogs.map((post) => (
                        <div
                          key={post.id}
                          className="p-5 rounded-2xl bg-[#061226] border border-cyan-500/20 hover:border-cyan-500/40 transition-all flex flex-col justify-between gap-4"
                        >
                          <div className="space-y-2.5">
                            {post.imageUrl && (
                              <div className="relative w-full aspect-video rounded-xl overflow-hidden bg-[#020713] border border-cyan-500/25">
                                <img
                                  src={post.imageUrl}
                                  alt={post.title}
                                  className="w-full h-full object-cover"
                                />
                              </div>
                            )}

                            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                              <span className="px-2.5 py-0.5 rounded-full font-bold bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
                                {post.category}
                              </span>
                              <div className="flex items-center gap-3 text-slate-400 font-mono">
                                <span>{post.date}</span>
                                <span>· {post.readTime}</span>
                              </div>
                            </div>

                            <h3 className="text-base font-bold text-white leading-snug">{post.title}</h3>
                            <p className="text-xs text-slate-300 leading-relaxed line-clamp-2">{post.summary}</p>
                            <p className="text-[11px] text-slate-400 font-mono">
                              {post.content.length} {post.content.length === 1 ? 'paragraph' : 'paragraphs'}
                              {post.imageUrl ? ' · Cover Image Attached' : ''}
                            </p>
                          </div>

                          <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between gap-2 text-xs">
                            <button
                              onClick={() => setPreviewingBlog(post)}
                              className="px-3 py-1.5 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-200 font-semibold transition-all cursor-pointer inline-flex items-center gap-1.5"
                            >
                              <Eye className="w-3.5 h-3.5 text-cyan-400" />
                              <span>Preview</span>
                            </button>

                            <div className="flex items-center gap-2">
                              <button
                                onClick={() => setBlogModalState({ isOpen: true, blog: post })}
                                className="px-3 py-1.5 rounded-xl bg-cyan-950/70 hover:bg-cyan-900/70 border border-cyan-500/35 text-cyan-300 font-semibold transition-all cursor-pointer inline-flex items-center gap-1.5"
                              >
                                <Edit3 className="w-3.5 h-3.5" />
                                <span>Update</span>
                              </button>
                              <button
                                onClick={() => handleDeleteBlogPrompt(post)}
                                className="px-3 py-1.5 rounded-xl bg-rose-950/60 hover:bg-rose-900/70 border border-rose-500/35 text-rose-300 hover:text-white font-semibold transition-all cursor-pointer inline-flex items-center gap-1.5"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                                <span>Delete</span>
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  );
                })()}
              </div>
            )}

            {/* 11. CERTIFICATES MANAGEMENT */}
            {activeTab === 'certificates' && (
              <div className="space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-800">
                  <div>
                    <h2 className="text-xl font-bold font-display text-white">Official Institute Certificates & Credentials</h2>
                    <p className="text-xs text-slate-400">Issue verifiable blockchain-grade certificates, view credential registry & revoke credentials</p>
                  </div>
                </div>

                {/* Quick Issue Certificate Bar */}
                <div className="p-4 rounded-2xl bg-[#061226] border border-cyan-500/20 flex flex-col sm:flex-row items-center gap-3 text-xs">
                  <div className="flex-1 w-full sm:w-auto">
                    <label className="block text-[11px] text-slate-400 font-semibold mb-1">Select Student to Issue Certificate:</label>
                    <select
                      value={certStudentId}
                      onChange={(e) => setCertStudentId(e.target.value)}
                      className="w-full bg-[#030914] border border-slate-700 rounded-xl px-3 py-2 text-white text-xs"
                    >
                      <option value="">-- Choose Enrolled Student --</option>
                      {students.map(s => (
                        <option key={s.studentId} value={s.studentId}>
                          {s.name} ({s.studentId}) — {s.enrolledCourse}
                        </option>
                      ))}
                    </select>
                  </div>
                  <button
                    disabled={!certStudentId}
                    onClick={() => {
                      const student = students.find(s => s.studentId === certStudentId);
                      if (student) {
                        portalStore.adminIssueCertificate(student.studentId, student.enrolledCourse);
                        refreshAll();
                        setCertStudentId('');
                      }
                    }}
                    className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-400 to-yellow-400 disabled:opacity-50 text-slate-950 font-bold text-xs shadow-md transition-all self-end cursor-pointer"
                  >
                    + Generate & Issue Certificate
                  </button>
                </div>

                {/* Certificate Registry Table */}
                <div className="overflow-x-auto rounded-2xl bg-[#061226] border border-cyan-500/20 shadow-xl">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-slate-800 text-slate-400 text-[11px] uppercase tracking-wider bg-[#030914]/60">
                        <th className="py-3 px-3">Student Name</th>
                        <th className="py-3 px-3">Course Title</th>
                        <th className="py-3 px-3">Certificate ID</th>
                        <th className="py-3 px-3">Issue Date</th>
                        <th className="py-3 px-3">Grade</th>
                        <th className="py-3 px-3 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/60">
                      {students.flatMap(s => s.certificates.map(c => ({ student: s, cert: c }))).map(({ student, cert }) => (
                        <tr key={cert.id} className="hover:bg-cyan-950/20 transition-colors">
                          <td className="py-3 px-3 font-semibold text-white">{student.name} ({student.studentId})</td>
                          <td className="py-3 px-3 text-slate-300">{cert.title}</td>
                          <td className="py-3 px-3 font-mono text-cyan-300">{cert.credentialId || cert.id}</td>
                          <td className="py-3 px-3 font-mono text-slate-400">{cert.issueDate}</td>
                          <td className="py-3 px-3">
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30">
                              {cert.grade || 'A+ Distinction'}
                            </span>
                          </td>
                          <td className="py-3 px-3 text-right">
                            <div className="inline-flex items-center gap-1.5">
                              <a
                                href={`https://wa.me/${student.whatsapp.replace(/\D/g, '')}?text=Congratulations%20${encodeURIComponent(student.name)}!%20Your%20SkillAI%20Certificate%20has%20been%20issued.%20ID:%20${cert.credentialId || cert.id}`}
                                target="_blank"
                                rel="noreferrer"
                                className="p-1.5 rounded-lg bg-emerald-950/60 hover:bg-emerald-900/60 border border-emerald-500/30 text-emerald-400"
                                title="Share on WhatsApp"
                              >
                                <Phone className="w-3.5 h-3.5" />
                              </a>
                              <button
                                onClick={() => handleDeleteCertificatePrompt(student.studentId, cert.id, cert.title)}
                                className="p-1.5 rounded-lg bg-rose-950/60 hover:bg-rose-900/60 border border-rose-500/30 text-rose-400 hover:text-white"
                                title="Revoke & Delete Certificate"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* 12. AUTOMATION & N8N PIPELINE */}
            {activeTab === 'automation' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                  <div>
                    <h2 className="text-xl font-bold font-display text-white">n8n, Google Sheets & WhatsApp Automations</h2>
                    <p className="text-xs text-slate-400">Live webhook integration activity logs & automated triggers</p>
                  </div>
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 text-xs font-mono">
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                    Auto-Slip Pipeline Active
                  </span>
                </div>

                <WhatsAppBaileysPanel adminToken={adminServerToken} />

                <div className="space-y-3">
                  {automationLogs.map((log) => (
                    <div key={log.id} className="p-4 rounded-2xl bg-[#061226] border border-slate-800 text-xs space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-white flex items-center gap-2">
                          <Cpu className="w-3.5 h-3.5 text-cyan-400" />
                          {log.event}
                        </span>
                        <span className="text-[10px] text-slate-400 font-mono">{log.timestamp}</span>
                      </div>
                      <p className="text-slate-300">{log.details}</p>
                      <div className="text-[10px] text-cyan-300/80 flex gap-4 pt-1 border-t border-slate-800/60">
                        <span>Source: {log.source}</span>
                        <span>Destination: {log.destination}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 13. WEBSITE CMS & STUDENT TASK VIDEOS */}
            {(activeTab === 'website' || activeTab === 'task-videos') && (
              <WebsiteCMSManager
                initialSection={activeTab === 'task-videos' ? 'task-videos' : 'hero'}
                onDataChange={refreshAll}
                onNavigateCourses={() => setActiveTab('courses')}
              />
            )}

            {/* 14. ASK SKILLAI LIVE KNOWLEDGE BASE & AUTO-TRAINER */}
            {activeTab === 'ai-assistant' && (
              <AdminKnowledgeConsole />
            )}

            {/* 14B. LECTURES & RECORDINGS MANAGER */}
            {activeTab === 'lectures' && (
              <div className="space-y-6">
                <div className="pb-3 border-b border-slate-800">
                  <h2 className="text-xl font-bold font-display text-white flex items-center gap-2">
                    <Video className="w-5 h-5 text-cyan-400" />
                    <span>Class Recordings & Lecture Upload Manager</span>
                  </h2>
                  <p className="text-xs text-slate-400">
                    Upload recorded lectures and notes strictly for a specific course and batch timing. Only enrolled students in that matching course & batch will see them.
                  </p>
                </div>

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    const selectedCourse = newLecture.courseTitle || courses[0]?.title || '';
                    if (!selectedCourse || !newLecture.title.trim()) return;
                    const weekNum = Math.max(1, Number(newLecture.weekNumber) || 1);
                    portalStore.createLectureForCourse(selectedCourse, {
                      title: newLecture.title.trim(),
                      weekNumber: weekNum,
                      weekLabel: `Week ${weekNum < 10 ? `0${weekNum}` : weekNum}`,
                      duration: newLecture.duration.trim() || '1 hr 30 min',
                      videoUrl: newLecture.videoUrl.trim() || undefined,
                      notesTitle: newLecture.notesTitle.trim() || undefined,
                      batchTiming: newLecture.batchTiming
                    });
                    setNewLecture((prev) => ({ ...prev, title: '', videoUrl: '', notesTitle: '' }));
                    refreshAll();
                  }}
                  className="p-5 rounded-2xl bg-[#061226] border border-cyan-500/25 space-y-4 text-xs"
                >
                  <h3 className="text-sm font-bold text-white">Upload New Lecture Recording</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    <div>
                      <label className="block font-semibold text-slate-300 mb-1">Target Course *</label>
                      <select
                        required
                        value={newLecture.courseTitle || courses[0]?.title || ''}
                        onChange={(e) => setNewLecture((prev) => ({ ...prev, courseTitle: e.target.value }))}
                        className="w-full bg-[#030914] border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-cyan-400"
                      >
                        {courses.map((c) => (
                          <option key={c.id} value={c.title}>
                            {c.title}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block font-semibold text-slate-300 mb-1">Target Batch Timing *</label>
                      <select
                        value={newLecture.batchTiming}
                        onChange={(e) => setNewLecture((prev) => ({ ...prev, batchTiming: e.target.value }))}
                        className="w-full bg-[#030914] border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-cyan-400"
                      >
                        <option value="Morning (9:00 AM – 11:00 AM)">Morning (9:00 AM – 11:00 AM)</option>
                        <option value="Evening (5:00 PM – 7:00 PM)">Evening (5:00 PM – 7:00 PM)</option>
                        <option value="Night (7:30 PM – 9:30 PM)">Night (7:30 PM – 9:30 PM)</option>
                        <option value="Weekend Special">Weekend Special</option>
                        <option value="All Batches">All Batches of Selected Course</option>
                      </select>
                    </div>

                    <div>
                      <label className="block font-semibold text-slate-300 mb-1">Week Number</label>
                      <input
                        type="number"
                        min={1}
                        max={52}
                        value={newLecture.weekNumber}
                        onChange={(e) => setNewLecture((prev) => ({ ...prev, weekNumber: Number(e.target.value) || 1 }))}
                        className="w-full bg-[#030914] border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-cyan-400"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label className="block font-semibold text-slate-300 mb-1">Lecture Title *</label>
                      <input
                        type="text"
                        required
                        value={newLecture.title}
                        onChange={(e) => setNewLecture((prev) => ({ ...prev, title: e.target.value }))}
                        placeholder="e.g. Lecture 01: ChatGPT Prompts & Office Letters"
                        className="w-full bg-[#030914] border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-cyan-400"
                      />
                    </div>

                    <div>
                      <label className="block font-semibold text-slate-300 mb-1">Duration</label>
                      <input
                        type="text"
                        value={newLecture.duration}
                        onChange={(e) => setNewLecture((prev) => ({ ...prev, duration: e.target.value }))}
                        placeholder="1 hr 30 min"
                        className="w-full bg-[#030914] border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-cyan-400"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label className="block font-semibold text-slate-300 mb-1">Recording Video URL (Optional)</label>
                      <input
                        type="url"
                        value={newLecture.videoUrl}
                        onChange={(e) => setNewLecture((prev) => ({ ...prev, videoUrl: e.target.value }))}
                        placeholder="https://drive.google.com/... or YouTube/Zoom recording link"
                        className="w-full bg-[#030914] border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-cyan-400"
                      />
                    </div>

                    <div>
                      <label className="block font-semibold text-slate-300 mb-1">Lecture Notes Filename (Optional)</label>
                      <input
                        type="text"
                        value={newLecture.notesTitle}
                        onChange={(e) => setNewLecture((prev) => ({ ...prev, notesTitle: e.target.value }))}
                        placeholder="Week-01-Notes.pdf"
                        className="w-full bg-[#030914] border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-cyan-400"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-400 hover:to-blue-400 text-slate-950 font-bold text-xs shadow-md cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Upload Lecture for Selected Class & Batch</span>
                  </button>
                </form>

                <div className="space-y-3">
                  <h3 className="text-sm font-bold text-white">Uploaded Course Lectures ({teacherLectures.length})</h3>
                  {teacherLectures.length === 0 ? (
                    <div className="p-8 rounded-2xl bg-[#061226] border border-cyan-500/20 text-center space-y-2">
                      <p className="text-sm font-bold text-white">No Lectures Uploaded Yet</p>
                      <p className="text-xs text-slate-400">
                        Use the form above to upload a lecture recording for any specific course and batch timing.
                      </p>
                    </div>
                  ) : (
                    teacherLectures.map((lec) => (
                      <div key={lec.id} className="p-4 rounded-2xl bg-[#061226] border border-cyan-500/20 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="px-2 py-0.5 rounded-md bg-slate-900 text-cyan-300 border border-slate-700 font-mono text-[10px]">
                              {lec.weekLabel}
                            </span>
                            <span className="font-semibold text-white">{lec.courseTitle}</span>
                            <span className="px-2 py-0.5 rounded-md bg-amber-950/50 text-amber-300 border border-amber-500/30 font-mono text-[10px]">
                              {lec.batchTiming}
                            </span>
                            <span className="text-slate-400">{lec.duration}</span>
                          </div>
                          <h4 className="font-bold text-cyan-300 text-sm">{lec.title}</h4>
                          {lec.notesTitle && <p className="text-[11px] text-slate-400">Notes: {lec.notesTitle}</p>}
                        </div>
                        <button
                          onClick={() => {
                            setDeleteConfirmation({
                              isOpen: true,
                              title: 'Delete Uploaded Lecture?',
                              message: `Remove "${lec.title}" from ${lec.courseTitle} (${lec.batchTiming})?`,
                              onConfirm: () => {
                                portalStore.deleteTeacherLecture(lec.id);
                                refreshAll();
                              }
                            });
                          }}
                          className="p-2 rounded-xl bg-rose-950/60 hover:bg-rose-900/60 border border-rose-500/30 text-rose-400 hover:text-white self-start sm:self-center cursor-pointer"
                          title="Delete Lecture"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))
                  )}
                </div>

                {/* COURSE RESOURCES UPLOAD MANAGER */}
                <div className="pt-4 border-t border-slate-800 space-y-4">
                  <div>
                    <h3 className="text-lg font-bold font-display text-white">Course Resources & Study Material Upload</h3>
                    <p className="text-xs text-slate-400">
                      Upload real Google Drive / GitHub / PDF links for a specific course and batch timing.
                    </p>
                  </div>

                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      const selectedCourse = newResource.courseTitle || courses[0]?.title || '';
                      if (!selectedCourse || !newResource.title.trim() || !newResource.downloadUrl.trim()) return;
                      portalStore.createResourceForCourse(selectedCourse, {
                        title: newResource.title.trim(),
                        category: newResource.category.trim() || 'Course Material',
                        type: newResource.type,
                        size: newResource.size.trim() || undefined,
                        downloadUrl: newResource.downloadUrl.trim(),
                        batchTiming: newResource.batchTiming
                      });
                      setNewResource((prev) => ({ ...prev, title: '', size: '', downloadUrl: '' }));
                      refreshAll();
                    }}
                    className="p-5 rounded-2xl bg-[#061226] border border-cyan-500/25 space-y-4 text-xs"
                  >
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                      <div>
                        <label className="block font-semibold text-slate-300 mb-1">Target Course *</label>
                        <select
                          required
                          value={newResource.courseTitle || courses[0]?.title || ''}
                          onChange={(e) => setNewResource((prev) => ({ ...prev, courseTitle: e.target.value }))}
                          className="w-full bg-[#030914] border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-cyan-400"
                        >
                          {courses.map((c) => (
                            <option key={c.id} value={c.title}>
                              {c.title}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block font-semibold text-slate-300 mb-1">Target Batch Timing *</label>
                        <select
                          value={newResource.batchTiming}
                          onChange={(e) => setNewResource((prev) => ({ ...prev, batchTiming: e.target.value }))}
                          className="w-full bg-[#030914] border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-cyan-400"
                        >
                          <option value="Morning (9:00 AM – 11:00 AM)">Morning (9:00 AM – 11:00 AM)</option>
                          <option value="Evening (5:00 PM – 7:00 PM)">Evening (5:00 PM – 7:00 PM)</option>
                          <option value="Night (7:30 PM – 9:30 PM)">Night (7:30 PM – 9:30 PM)</option>
                          <option value="Weekend Special">Weekend Special</option>
                          <option value="All Batches">All Batches of Selected Course</option>
                        </select>
                      </div>

                      <div>
                        <label className="block font-semibold text-slate-300 mb-1">Category</label>
                        <input
                          type="text"
                          value={newResource.category}
                          onChange={(e) => setNewResource((prev) => ({ ...prev, category: e.target.value }))}
                          placeholder="Lecture Notes / Template"
                          className="w-full bg-[#030914] border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-cyan-400"
                        />
                      </div>

                      <div>
                        <label className="block font-semibold text-slate-300 mb-1">Resource Title *</label>
                        <input
                          type="text"
                          required
                          value={newResource.title}
                          onChange={(e) => setNewResource((prev) => ({ ...prev, title: e.target.value }))}
                          placeholder="e.g. Week 01 AI Prompt Pack.pdf"
                          className="w-full bg-[#030914] border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-cyan-400"
                        />
                      </div>

                      <div>
                        <label className="block font-semibold text-slate-300 mb-1">Download / Drive URL *</label>
                        <input
                          type="url"
                          required
                          value={newResource.downloadUrl}
                          onChange={(e) => setNewResource((prev) => ({ ...prev, downloadUrl: e.target.value }))}
                          placeholder="https://drive.google.com/..."
                          className="w-full bg-[#030914] border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-cyan-400"
                        />
                      </div>

                      <div>
                        <label className="block font-semibold text-slate-300 mb-1">File Size (Optional)</label>
                        <input
                          type="text"
                          value={newResource.size}
                          onChange={(e) => setNewResource((prev) => ({ ...prev, size: e.target.value }))}
                          placeholder="2.4 MB"
                          className="w-full bg-[#030914] border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-cyan-400"
                        />
                      </div>
                    </div>

                    <button
                      type="submit"
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 font-bold text-xs shadow-md cursor-pointer"
                    >
                      <Plus className="w-4 h-4" />
                      <span>Upload Resource for Selected Class & Batch</span>
                    </button>
                  </form>

                  <div className="space-y-2">
                    {teacherResources.map((res) => (
                      <div key={res.id} className="p-3.5 rounded-2xl bg-[#061226] border border-cyan-500/20 flex items-center justify-between gap-3 text-xs">
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-semibold text-white">{res.courseTitle}</span>
                            <span className="px-2 py-0.5 rounded-md bg-amber-950/50 text-amber-300 border border-amber-500/30 font-mono text-[10px]">
                              {res.batchTiming}
                            </span>
                            <span className="text-cyan-400 uppercase font-mono text-[10px]">{res.category}</span>
                          </div>
                          <h4 className="font-bold text-cyan-300 mt-0.5">{res.title}</h4>
                        </div>
                        <button
                          onClick={() => {
                            portalStore.deleteTeacherResource(res.id);
                            refreshAll();
                          }}
                          className="p-2 rounded-xl bg-rose-950/60 hover:bg-rose-900/60 border border-rose-500/30 text-rose-400 hover:text-white cursor-pointer"
                          title="Delete Resource"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                {/* PRACTICAL PROJECTS MANAGER */}
                <div className="pt-4 border-t border-slate-800 space-y-4">
                  <div>
                    <h3 className="text-lg font-bold font-display text-white">Course Practical Projects Manager</h3>
                    <p className="text-xs text-slate-400">
                      Assign real capstone projects strictly to students in the matching course and batch timing.
                    </p>
                  </div>

                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      const selectedCourse = newProject.courseTitle || courses[0]?.title || '';
                      if (!selectedCourse || !newProject.title.trim()) return;
                      portalStore.createProjectForCourse(selectedCourse, {
                        title: newProject.title.trim(),
                        description: newProject.description.trim() || 'Practical implementation project.',
                        batchTiming: newProject.batchTiming
                      });
                      setNewProject((prev) => ({ ...prev, title: '', description: '' }));
                      refreshAll();
                    }}
                    className="p-5 rounded-2xl bg-[#061226] border border-cyan-500/25 space-y-4 text-xs"
                  >
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block font-semibold text-slate-300 mb-1">Target Course *</label>
                        <select
                          required
                          value={newProject.courseTitle || courses[0]?.title || ''}
                          onChange={(e) => setNewProject((prev) => ({ ...prev, courseTitle: e.target.value }))}
                          className="w-full bg-[#030914] border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-cyan-400"
                        >
                          {courses.map((c) => (
                            <option key={c.id} value={c.title}>
                              {c.title}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block font-semibold text-slate-300 mb-1">Target Batch Timing *</label>
                        <select
                          value={newProject.batchTiming}
                          onChange={(e) => setNewProject((prev) => ({ ...prev, batchTiming: e.target.value }))}
                          className="w-full bg-[#030914] border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-cyan-400"
                        >
                          <option value="Morning (9:00 AM – 11:00 AM)">Morning (9:00 AM – 11:00 AM)</option>
                          <option value="Evening (5:00 PM – 7:00 PM)">Evening (5:00 PM – 7:00 PM)</option>
                          <option value="Night (7:30 PM – 9:30 PM)">Night (7:30 PM – 9:30 PM)</option>
                          <option value="Weekend Special">Weekend Special</option>
                          <option value="All Batches">All Batches of Selected Course</option>
                        </select>
                      </div>

                      <div className="sm:col-span-2">
                        <label className="block font-semibold text-slate-300 mb-1">Project Title *</label>
                        <input
                          type="text"
                          required
                          value={newProject.title}
                          onChange={(e) => setNewProject((prev) => ({ ...prev, title: e.target.value }))}
                          placeholder="e.g. Project 01: Automated Monthly Business Expense Tracker"
                          className="w-full bg-[#030914] border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-cyan-400"
                        />
                      </div>

                      <div className="sm:col-span-2">
                        <label className="block font-semibold text-slate-300 mb-1">Project Description</label>
                        <textarea
                          rows={2}
                          value={newProject.description}
                          onChange={(e) => setNewProject((prev) => ({ ...prev, description: e.target.value }))}
                          placeholder="Describe requirements and deliverables..."
                          className="w-full bg-[#030914] border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-cyan-400"
                        />
                      </div>
                    </div>

                    <button
                      type="submit"
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-amber-400 to-yellow-400 hover:from-amber-300 hover:to-yellow-300 text-slate-950 font-bold text-xs shadow-md cursor-pointer"
                    >
                      <Plus className="w-4 h-4" />
                      <span>Assign Practical Project for Selected Class & Batch</span>
                    </button>
                  </form>

                  <div className="space-y-2">
                    {teacherProjects.map((proj) => (
                      <div key={proj.id} className="p-3.5 rounded-2xl bg-[#061226] border border-cyan-500/20 flex items-center justify-between gap-3 text-xs">
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-semibold text-white">{proj.courseTitle}</span>
                            <span className="px-2 py-0.5 rounded-md bg-amber-950/50 text-amber-300 border border-amber-500/30 font-mono text-[10px]">
                              {proj.batchTiming}
                            </span>
                          </div>
                          <h4 className="font-bold text-cyan-300 mt-0.5">{proj.title}</h4>
                          <p className="text-[11px] text-slate-400">{proj.description}</p>
                        </div>
                        <button
                          onClick={() => {
                            portalStore.deleteTeacherProject(proj.id);
                            refreshAll();
                          }}
                          className="p-2 rounded-xl bg-rose-950/60 hover:bg-rose-900/60 border border-rose-500/30 text-rose-400 hover:text-white cursor-pointer"
                          title="Delete Project"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* 15. SETTINGS & SECURITY / OTHER TABS */}
            {(activeTab === 'reports' || activeTab === 'settings' || activeTab === 'progress' || activeTab === 'notifications') && (
              <div className="space-y-6">
                <div className="p-6 rounded-2xl bg-[#061226] border border-cyan-500/20 text-xs space-y-4">
                  <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                    <div>
                      <h2 className="text-xl font-bold font-display text-white capitalize">{activeTab.replace('-', ' ')} Control Panel</h2>
                      <p className="text-xs text-slate-400">SkillAI Institute configuration and asset management module</p>
                    </div>
                  </div>

                  <div className="p-4 rounded-xl bg-[#030914] border border-slate-800 space-y-3">
                    <p className="text-slate-300">
                      This section is connected to the institute database. Any changes automatically persist across the platform.
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-slate-300">
                      <div className="p-3 rounded-lg bg-[#071328] border border-slate-800">
                        <span className="font-semibold text-white block">Institute Name:</span>
                        {INSTITUTE_INFO.name}
                      </div>
                      <div className="p-3 rounded-lg bg-[#071328] border border-slate-800">
                        <span className="font-semibold text-white block">Founder & CEO:</span>
                        Zeeshan Abdul Jabbar
                      </div>
                      <div className="p-3 rounded-lg bg-[#071328] border border-slate-800">
                        <span className="font-semibold text-white block">Campus Address:</span>
                        {INSTITUTE_INFO.address}
                      </div>
                      <div className="p-3 rounded-lg bg-[#071328] border border-slate-800">
                        <span className="font-semibold text-white block">Official WhatsApp:</span>
                        {INSTITUTE_INFO.phone}
                      </div>
                    </div>
                  </div>
                </div>

                {activeTab === 'settings' && (
                  <div className="space-y-6">
                  {canPerformAdminAction(activeRole, 'manage_admin_credentials') ? (
                    <form onSubmit={handleUpdateAdminSecurity} className="p-6 rounded-2xl bg-[#061226] border border-amber-500/30 text-xs space-y-4 max-w-2xl">
                      <div className="pb-3 border-b border-slate-800">
                        <h3 className="text-lg font-bold font-display text-white flex items-center gap-2">
                          <KeyRound className="w-4 h-4 text-amber-400" />
                          <span>Admin Security & Sign-In Credentials</span>
                        </h3>
                        <p className="text-xs text-slate-400 mt-0.5">
                          Update your Super Admin Email and Password required to access SkillAI Control Center.
                        </p>
                      </div>

                      {settingsSecurityNotice && (
                        <div className={`p-3 rounded-xl border ${
                          settingsSecurityNotice.type === 'ok'
                            ? 'bg-emerald-950/50 border-emerald-500/40 text-emerald-300'
                            : 'bg-rose-950/50 border-rose-500/40 text-rose-300'
                        }`}>
                          {settingsSecurityNotice.text}
                        </div>
                      )}

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block font-semibold text-slate-300 mb-1">Admin Sign-In Email *</label>
                          <input
                            type="email"
                            required
                            value={settingsEmail}
                            onChange={(e) => setSettingsEmail(e.target.value)}
                            className="w-full bg-[#030914] border border-slate-700 focus:border-amber-400 rounded-xl px-3 py-2 text-white focus:outline-none"
                          />
                        </div>
                        <div>
                          <label className="block font-semibold text-slate-300 mb-1">Current Admin Password *</label>
                          <input
                            type="password"
                            required
                            value={settingsCurrentPassword}
                            onChange={(e) => setSettingsCurrentPassword(e.target.value)}
                            placeholder="Verify current password"
                            className="w-full bg-[#030914] border border-slate-700 focus:border-amber-400 rounded-xl px-3 py-2 text-white focus:outline-none"
                          />
                        </div>
                        <div>
                          <label className="block font-semibold text-slate-300 mb-1">New Admin Password (Optional)</label>
                          <input
                            type="password"
                            minLength={8}
                            value={settingsNewPassword}
                            onChange={(e) => setSettingsNewPassword(e.target.value)}
                            placeholder="Min 8 chars (letters + numbers)"
                            className="w-full bg-[#030914] border border-slate-700 focus:border-amber-400 rounded-xl px-3 py-2 text-white focus:outline-none"
                          />
                        </div>
                        <div>
                          <label className="block font-semibold text-slate-300 mb-1">Confirm New Password</label>
                          <input
                            type="password"
                            minLength={8}
                            value={settingsConfirmPassword}
                            onChange={(e) => setSettingsConfirmPassword(e.target.value)}
                            placeholder="Re-enter new password"
                            className="w-full bg-[#030914] border border-slate-700 focus:border-amber-400 rounded-xl px-3 py-2 text-white focus:outline-none"
                          />
                        </div>
                      </div>

                      <button
                        type="submit"
                        className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-400 to-yellow-400 hover:from-amber-300 hover:to-yellow-300 text-slate-950 font-bold text-xs shadow-md cursor-pointer"
                      >
                        Save Admin Credentials
                      </button>
                    </form>
                  ) : (
                    <div className="p-6 rounded-2xl bg-[#061226] border border-amber-500/30 text-xs max-w-2xl flex items-start gap-3">
                      <Lock className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
                      <div className="space-y-1">
                        <h3 className="text-sm font-bold text-white">Super Admin Exclusive Security Controls</h3>
                        <p className="text-slate-400 leading-relaxed">
                          Admin sign-in credentials can only be modified by the <strong className="text-amber-300">Super Admin</strong> role. Switch back to Super Admin if you hold executive authority.
                        </p>
                      </div>
                    </div>
                  )}
                  <WhatsAppBaileysPanel adminToken={adminServerToken} />
                  </div>
                )}
              </div>
            )}
              </>
            )}
          </main>
        </div>

        {/* --- ALL CRUD MODALS --- */}
        <AddStudentModal
          isOpen={isAddStudentOpen}
          onClose={() => setIsAddStudentOpen(false)}
          onAdd={handleAddStudentSubmit}
        />

        <EditStudentModal
          isOpen={!!editingStudent}
          student={editingStudent}
          courses={courses}
          onClose={() => setEditingStudent(null)}
          onUpdate={handleUpdateStudentSubmit}
        />

        <RecordFeeModal
          isOpen={isRecordFeeOpen}
          onClose={() => setIsRecordFeeOpen(false)}
          students={students}
          onRecord={handleRecordFeeSubmit}
        />

        <MarkAttendanceModal
          isOpen={isMarkAttendanceOpen}
          onClose={() => setIsMarkAttendanceOpen(false)}
          students={students}
          onSave={handleMarkAttendanceSubmit}
        />

        <AddCourseModal
          isOpen={isAddCourseOpen}
          onClose={() => setIsAddCourseOpen(false)}
          onAdd={handleAddCourseSubmit}
        />

        <EditCourseModal
          isOpen={!!editingCourse}
          course={editingCourse}
          onClose={() => setEditingCourse(null)}
          onUpdate={handleUpdateCourseSubmit}
        />

        <AddInstructorModal
          isOpen={isAddInstructorOpen}
          courses={courses}
          onClose={() => setIsAddInstructorOpen(false)}
          onAdd={handleAddInstructorSubmit}
        />

        <EditInstructorModal
          isOpen={!!editingInstructor}
          instructor={editingInstructor}
          courses={courses}
          onClose={() => setEditingInstructor(null)}
          onUpdate={handleUpdateInstructorSubmit}
        />

        <AddClassSessionModal
          isOpen={isAddClassOpen}
          courses={courses}
          instructors={instructors}
          onClose={() => setIsAddClassOpen(false)}
          onAdd={handleAddClassSubmit}
        />

        <EditClassSessionModal
          isOpen={!!editingClass}
          session={editingClass}
          courses={courses}
          instructors={instructors}
          onClose={() => setEditingClass(null)}
          onUpdate={handleUpdateClassSubmit}
        />

        <CreateAssignmentModal
          isOpen={isCreateAssignmentOpen}
          courses={courses}
          onClose={() => setIsCreateAssignmentOpen(false)}
          onAdd={handleCreateAssignmentSubmit}
        />

        <EditFeePackageModal
          isOpen={!!editingFeePackageStudent}
          student={editingFeePackageStudent}
          onClose={() => setEditingFeePackageStudent(null)}
          onSave={handleUpdateFeePackageSubmit}
        />

        <ConfirmDeleteModal
          isOpen={deleteConfirmation ? deleteConfirmation.isOpen : false}
          title={deleteConfirmation?.title || ''}
          message={deleteConfirmation?.message || ''}
          onClose={() => setDeleteConfirmation(null)}
          onConfirm={() => {
            if (deleteConfirmation?.onConfirm) {
              deleteConfirmation.onConfirm();
            }
            setDeleteConfirmation(null);
          }}
        />

        <FreezeStudentModal
          isOpen={!!freezingStudent}
          student={freezingStudent}
          onClose={() => setFreezingStudent(null)}
          onConfirmFreeze={handleFreezeStudentConfirm}
        />

        <ResetStudentPasswordModal
          isOpen={!!resetPasswordStudent}
          student={resetPasswordStudent}
          onClose={() => setResetPasswordStudent(null)}
          onConfirmReset={handleResetPasswordConfirm}
        />

        <AddEditBlogModal
          isOpen={blogModalState.isOpen}
          blog={blogModalState.blog}
          onClose={() => setBlogModalState({ isOpen: false, blog: null })}
          onSave={handleSaveBlogSubmit}
        />

        {/* Fee Payment Slip Verification Modal */}
        {inspectingSlip && (
          <div className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-black/85 backdrop-blur-md">
            <div className="w-full max-w-xl bg-[#071328] border border-cyan-500/35 rounded-3xl p-6 text-slate-100 shadow-2xl space-y-4 text-left max-h-[92vh] overflow-y-auto">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-amber-300">
                    Fee Payment Slip Verification
                  </p>
                  <h3 className="text-xl font-bold text-white">
                    {inspectingSlip.studentName}{' '}
                    {inspectingSlip.studentId ? (
                      <span className="font-mono text-sm text-cyan-300">({inspectingSlip.studentId})</span>
                    ) : null}
                  </h3>
                  <p className="text-xs text-slate-400">{inspectingSlip.course}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setInspectingSlip(null)}
                  className="p-2 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-300 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 p-3.5 rounded-2xl bg-[#030914] border border-slate-800 text-xs">
                <div>
                  <span className="text-slate-400 block text-[10px]">Total Course Fee</span>
                  <span className="font-bold text-white tabular-nums">
                    PKR {(inspectingSlip.proof.totalFee || inspectingSlip.proof.paidAmount).toLocaleString()}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px]">Paid Amount</span>
                  <span className="font-bold text-emerald-300 tabular-nums">
                    PKR {inspectingSlip.proof.paidAmount.toLocaleString()}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px]">Remaining Balance</span>
                  <span className="font-bold text-amber-300 tabular-nums">
                    PKR {Math.max(0, (inspectingSlip.proof.totalFee || inspectingSlip.proof.paidAmount) - inspectingSlip.proof.paidAmount).toLocaleString()}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px]">Payment Method</span>
                  <span className="font-semibold text-white">{inspectingSlip.proof.method}</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px]">Transaction / Payment ID</span>
                  <span className="font-mono font-bold text-cyan-300">{inspectingSlip.proof.transactionId}</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px]">Payment Date</span>
                  <span className="text-slate-200">{inspectingSlip.proof.paymentDate}</span>
                </div>
                {inspectingSlip.proof.senderAccount && (
                  <div className="col-span-2">
                    <span className="text-slate-400 block text-[10px]">Sender Account / Mobile</span>
                    <span className="text-slate-200">{inspectingSlip.proof.senderAccount}</span>
                  </div>
                )}
              </div>

              {(() => {
                const safeInspectUrl = sanitizeReceiptUrl(inspectingSlip.proof.slipImageDataUrl);
                const safeDriveInspectUrl = sanitizeExternalUrl(inspectingSlip.proof.driveReceiptUrl, '');
                const isInspectPdf =
                  inspectingSlip.proof.receiptMimeType === 'application/pdf' ||
                  safeInspectUrl.startsWith('data:application/pdf');

                if (!safeInspectUrl && (!safeDriveInspectUrl || safeDriveInspectUrl === '#')) {
                  return (
                    <div className="p-6 rounded-2xl bg-[#030914] border border-slate-800 text-center text-xs text-slate-400">
                      No receipt file attached.
                    </div>
                  );
                }

                return (
                  <div className="space-y-3">
                    {safeInspectUrl && (
                      <div className="rounded-2xl overflow-hidden border border-slate-700 bg-black/50 flex justify-center">
                        {isInspectPdf ? (
                          <iframe
                            src={safeInspectUrl}
                            title={`PDF Fee receipt for ${inspectingSlip.studentName}`}
                            className="w-full h-[380px] bg-white"
                          />
                        ) : (
                          <img
                            src={safeInspectUrl}
                            alt={`Fee slip for ${inspectingSlip.studentName}`}
                            className="max-h-[380px] w-auto object-contain"
                          />
                        )}
                      </div>
                    )}
                    {safeDriveInspectUrl && safeDriveInspectUrl !== '#' && (
                      <div className="flex justify-end">
                        <a
                          href={safeDriveInspectUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1.5 text-xs font-semibold text-cyan-300 hover:text-cyan-200 underline"
                        >
                          <span>Open Receipt in Google Drive</span>
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      </div>
                    )}
                  </div>
                );
              })()}

              <div className="flex flex-wrap items-center justify-end gap-2.5 pt-2 border-t border-slate-800">
                {inspectingSlip.canApprove && (
                  <>
                    <button
                      type="button"
                      onClick={() => {
                        handleRejectStudent(inspectingSlip.targetId);
                        setInspectingSlip(null);
                      }}
                      className="px-4 py-2.5 rounded-xl bg-rose-950/70 hover:bg-rose-900 border border-rose-500/40 text-rose-200 font-semibold text-xs inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <XCircle className="w-4 h-4" />
                      <span>Reject Proof</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        handleApproveStudent(inspectingSlip.targetId);
                        setInspectingSlip(null);
                      }}
                      className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 font-bold text-xs shadow-lg inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Verify Fee &amp; Approve Student Login</span>
                    </button>
                  </>
                )}
                <button
                  type="button"
                  onClick={() => setInspectingSlip(null)}
                  className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold cursor-pointer"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Blog Article Preview Modal */}
        {previewingBlog && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/85 backdrop-blur-md animate-in fade-in duration-150"
            onClick={() => setPreviewingBlog(null)}
          >
            <div
              className="relative w-full max-w-2xl bg-[#071328] border border-cyan-500/40 rounded-3xl p-6 sm:p-8 shadow-2xl text-left text-slate-100 max-h-[85vh] overflow-y-auto space-y-4"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                onClick={() => setPreviewingBlog(null)}
                className="absolute top-5 right-5 p-2 rounded-full text-slate-400 hover:text-white bg-slate-800 cursor-pointer"
                aria-label="Close Preview"
              >
                <X className="w-4 h-4" />
              </button>

              {previewingBlog.imageUrl && (
                <div className="relative w-full aspect-video rounded-2xl overflow-hidden border border-cyan-500/25 bg-[#020713]">
                  <img
                    src={previewingBlog.imageUrl}
                    alt={previewingBlog.title}
                    className="w-full h-full object-cover"
                  />
                </div>
              )}

              <div className="flex flex-wrap items-center gap-2 text-xs pr-10">
                <span className="px-3 py-1 rounded-full font-bold bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
                  {previewingBlog.category}
                </span>
                <span className="text-slate-400 font-mono">{previewingBlog.date}</span>
                <span className="text-slate-400 font-mono">· {previewingBlog.readTime}</span>
              </div>

              <h3 className="text-2xl font-bold font-display text-white leading-snug">{previewingBlog.title}</h3>
              <p className="text-xs text-cyan-200/80 italic border-l-2 border-cyan-500 pl-3">{previewingBlog.summary}</p>

              <div className="space-y-3 pt-2 text-sm text-slate-300 leading-relaxed">
                {previewingBlog.content.map((para, idx) => (
                  <p key={idx}>{para}</p>
                ))}
              </div>

              <div className="pt-4 border-t border-slate-800 flex flex-wrap justify-end gap-2 text-xs">
                <button
                  onClick={() => {
                    const target = previewingBlog;
                    setPreviewingBlog(null);
                    setBlogModalState({ isOpen: true, blog: target });
                  }}
                  className="px-4 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold cursor-pointer inline-flex items-center gap-1.5"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  <span>Edit This Blog</span>
                </button>
                <button
                  onClick={() => handleDeleteBlogPrompt(previewingBlog)}
                  className="px-4 py-2 rounded-xl bg-rose-950/70 hover:bg-rose-900 border border-rose-500/40 text-rose-300 hover:text-white font-bold cursor-pointer inline-flex items-center gap-1.5"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Delete Blog</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Student Scorecard Drilldown Modal */}
        {selectedStudentForDetail && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/85 backdrop-blur-md animate-in fade-in duration-150">
            <div className="relative w-full max-w-2xl bg-[#071328] border border-cyan-500/40 rounded-3xl p-6 shadow-2xl text-left text-slate-100 max-h-[90vh] overflow-y-auto space-y-4">
              <button 
                onClick={() => setSelectedStudentForDetail(null)} 
                className="absolute top-5 right-5 p-2 rounded-full text-slate-400 hover:text-white bg-slate-800"
              >
                ✕
              </button>

              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-cyan-600 to-blue-600 p-[2px]">
                  <div className="w-full h-full bg-[#030914] rounded-[14px] flex items-center justify-center font-bold text-cyan-300 text-lg">
                    {selectedStudentForDetail.name.charAt(0)}
                  </div>
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-xl font-bold font-display text-white">{selectedStudentForDetail.name}</h3>
                    {selectedStudentForDetail.isFrozen && (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-sky-500/20 text-sky-300 border border-sky-400/40 inline-flex items-center gap-1">
                        <Snowflake className="w-3 h-3" />
                        Frozen
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-cyan-300 font-mono">{selectedStudentForDetail.studentId} · {selectedStudentForDetail.enrolledCourse}</p>
                </div>
              </div>

              {selectedStudentForDetail.isFrozen && (
                <div className="p-3 rounded-xl bg-sky-950/60 border border-sky-400/40 text-xs text-sky-200 flex items-center justify-between gap-2">
                  <div>
                    <span className="font-bold text-sky-300">Account Frozen:</span> {selectedStudentForDetail.freezeReason}
                  </div>
                  <button
                    onClick={() => {
                      handleUnfreezeStudent(selectedStudentForDetail.studentId);
                      setSelectedStudentForDetail(null);
                    }}
                    className="px-3 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-[11px] shrink-0 cursor-pointer"
                  >
                    Unfreeze Now
                  </button>
                </div>
              )}

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-center text-xs">
                <div className="p-2.5 rounded-xl bg-[#030914] border border-slate-800">
                  <span className="text-slate-400 block text-[10px]">Progress</span>
                  <span className="text-amber-400 font-bold font-mono text-sm">{selectedStudentForDetail.progressPercent}%</span>
                </div>
                <div className="p-2.5 rounded-xl bg-[#030914] border border-slate-800">
                  <span className="text-slate-400 block text-[10px]">Attendance</span>
                  <span className="text-emerald-400 font-bold font-mono text-sm">{selectedStudentForDetail.attendancePercent}%</span>
                </div>
                <div className="p-2.5 rounded-xl bg-[#030914] border border-slate-800">
                  <span className="text-slate-400 block text-[10px]">Fee Status</span>
                  <span className="text-cyan-300 font-bold text-xs">{selectedStudentForDetail.feeStatus}</span>
                </div>
                <div className="p-2.5 rounded-xl bg-[#030914] border border-slate-800">
                  <span className="text-slate-400 block text-[10px]">City</span>
                  <span className="text-white font-semibold text-xs">{selectedStudentForDetail.city}</span>
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-[#030914] border border-slate-800 text-xs space-y-1.5">
                <div className="font-semibold text-cyan-300">Financial Ledger:</div>
                <div className="flex flex-wrap justify-between gap-2 text-slate-300">
                  <span>Total Fee: PKR {selectedStudentForDetail.feeRecord.totalFee.toLocaleString()}</span>
                  <span className="text-emerald-400">Paid: PKR {selectedStudentForDetail.feeRecord.paidAmount.toLocaleString()}</span>
                  <span className="text-rose-400 font-bold">Remaining: PKR {selectedStudentForDetail.feeRecord.remainingAmount.toLocaleString()}</span>
                </div>
                {selectedStudentForDetail.feeRecord.paidAmount === 0 &&
                  selectedStudentForDetail.paymentProof &&
                  selectedStudentForDetail.paymentProof.paidAmount > 0 &&
                  selectedStudentForDetail.paymentProof.verificationStatus === 'Pending Verification' && (
                    <div className="text-[11px] text-amber-300 pt-1 border-t border-slate-800/80">
                      Pending Slip Proof: PKR {selectedStudentForDetail.paymentProof.paidAmount.toLocaleString()} paid · Remaining after verification: PKR {Math.max(0, selectedStudentForDetail.feeRecord.totalFee - selectedStudentForDetail.paymentProof.paidAmount).toLocaleString()}
                    </div>
                  )}
              </div>

              <div className="pt-2 flex flex-wrap gap-2">
                <button
                  onClick={() => {
                    portalStore.adminIssueCertificate(selectedStudentForDetail.studentId, selectedStudentForDetail.enrolledCourse);
                    refreshAll();
                    setSelectedStudentForDetail(null);
                  }}
                  className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-amber-400 to-yellow-400 text-slate-950 font-bold text-xs cursor-pointer shadow-md"
                >
                  Generate Official Certificate
                </button>
                {selectedStudentForDetail.isFrozen ? (
                  <button
                    onClick={() => {
                      handleUnfreezeStudent(selectedStudentForDetail.studentId);
                      setSelectedStudentForDetail(null);
                    }}
                    className="px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Unlock className="w-3.5 h-3.5" />
                    <span>Unfreeze Account</span>
                  </button>
                ) : (
                  <button
                    onClick={() => {
                      const target = selectedStudentForDetail;
                      setSelectedStudentForDetail(null);
                      setFreezingStudent(target);
                    }}
                    className="px-4 py-2.5 rounded-xl bg-sky-950/80 hover:bg-sky-900 border border-sky-400/40 text-sky-300 font-bold text-xs inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Snowflake className="w-3.5 h-3.5" />
                    <span>Freeze Student</span>
                  </button>
                )}
                <button
                  onClick={() => {
                    const target = selectedStudentForDetail;
                    setSelectedStudentForDetail(null);
                    setResetPasswordStudent(target);
                  }}
                  className="px-4 py-2.5 rounded-xl bg-amber-950/70 hover:bg-amber-900/70 border border-amber-400/40 text-amber-300 font-bold text-xs inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <KeyRound className="w-3.5 h-3.5" />
                  <span>Reset Password</span>
                </button>
                <a
                  href={`https://wa.me/${selectedStudentForDetail.whatsapp.replace(/\D/g, '')}`}
                  target="_blank"
                  rel="noreferrer"
                  className="px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs"
                >
                  WhatsApp Student
                </a>
              </div>
            </div>
          </div>
        )}

        {/* Grading Modal */}
        {gradingModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/85 backdrop-blur-md animate-in fade-in duration-150">
            <div className="relative w-full max-w-md bg-[#071328] border border-cyan-500/40 rounded-3xl p-6 shadow-2xl text-left text-slate-100 space-y-3 text-xs">
              <button onClick={() => setGradingModal(null)} className="absolute top-5 right-5 p-2 rounded-full text-slate-400 hover:text-white bg-slate-800">
                ✕
              </button>
              <h3 className="text-lg font-bold font-display text-white">Grade Assignment</h3>
              <p className="text-slate-300 font-semibold">{gradingModal.title}</p>
              <p className="text-[11px] text-cyan-300">Student: {gradingModal.student.name} ({gradingModal.student.studentId})</p>

              <form onSubmit={handleGradeSubmit} className="space-y-3 pt-2">
                <div>
                  <label className="block mb-1 text-slate-400 font-semibold">Marks / Grade *</label>
                  <input
                    required
                    type="text"
                    value={gradingScore}
                    onChange={(e) => setGradingScore(e.target.value)}
                    placeholder="e.g. 98/100 or A+"
                    className="w-full bg-[#030914] border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block mb-1 text-slate-400 font-semibold">Instructor Feedback</label>
                  <textarea
                    rows={3}
                    value={gradingFeedback}
                    onChange={(e) => setGradingFeedback(e.target.value)}
                    className="w-full bg-[#030914] border border-slate-700 rounded-xl p-3 text-white focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs shadow-md transition-all cursor-pointer"
                >
                  Submit Marks & Notify Student
                </button>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function AdminKnowledgeConsole() {
  const [syncState, setSyncState] = useState<KnowledgeSyncState>(() => knowledgeBaseService.getState());
  const [searchFilter, setSearchFilter] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');

  useEffect(() => {
    const unsub = knowledgeBaseService.subscribe((next) => {
      setSyncState(next);
    });
    return () => unsub();
  }, []);

  const chunks = knowledgeBaseService.getChunks();
  const categories = ['All', ...Object.keys(syncState.categoryCounts)];

  const filteredChunks = chunks.filter((chunk) => {
    const catMatch = selectedCategory === 'All' || chunk.category === selectedCategory;
    const q = searchFilter.trim().toLowerCase();
    const queryMatch =
      !q ||
      chunk.title.toLowerCase().includes(q) ||
      chunk.content.toLowerCase().includes(q) ||
      chunk.category.toLowerCase().includes(q);
    return catMatch && queryMatch;
  });

  const lastTrainedLabel = syncState.lastTrainedAt
    ? new Date(syncState.lastTrainedAt).toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
      })
    : 'Pending initial sync';

  return (
    <div className="space-y-5 text-xs">
      {/* Header Banner */}
      <div className="p-5 sm:p-6 rounded-2xl bg-[#061226] border border-cyan-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Bot className="w-5 h-5 text-cyan-400" />
            <h2 className="text-xl font-bold font-display text-white">
              Ask SkillAI — Live Auto-Training Knowledge Base
            </h2>
          </div>
          <p className="text-slate-400">
            Every course, fee, service, blog post, scheduled class, instructor, project, FAQ, and CMS edit is automatically indexed and synced to Ask SkillAI whenever website data changes.
          </p>
        </div>

        <button
          type="button"
          onClick={() => void knowledgeBaseService.syncToServer(true)}
          disabled={syncState.status === 'training'}
          className="shrink-0 inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-bold shadow-lg transition-all cursor-pointer disabled:opacity-60"
        >
          <RefreshCw className={`w-4 h-4 ${syncState.status === 'training' ? 'animate-spin' : ''}`} />
          <span>{syncState.status === 'training' ? 'Re-Training...' : 'Force Re-Train & Sync'}</span>
        </button>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
        <div className="p-4 rounded-2xl bg-[#061226] border border-slate-800">
          <span className="text-slate-400 block mb-1">Training Status</span>
          <div className="flex items-center gap-2 font-bold text-sm text-white">
            <span
              className={`w-2.5 h-2.5 rounded-full ${
                syncState.status === 'synced'
                  ? 'bg-emerald-400'
                  : syncState.status === 'training'
                  ? 'bg-amber-400 animate-pulse'
                  : syncState.status === 'error'
                  ? 'bg-rose-400'
                  : 'bg-cyan-400'
              }`}
            />
            <span className="capitalize">
              {syncState.status === 'synced' ? 'Auto-Trained & Synced' : syncState.status}
            </span>
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-[#061226] border border-slate-800">
          <span className="text-slate-400 block mb-1">Indexed Webpage Records</span>
          <p className="font-bold text-lg text-cyan-300 flex items-center gap-1.5">
            <Database className="w-4 h-4" />
            <span>{syncState.chunkCount} Items</span>
          </p>
        </div>

        <div className="p-4 rounded-2xl bg-[#061226] border border-slate-800">
          <span className="text-slate-400 block mb-1">Last Auto-Sync</span>
          <p className="font-bold text-sm text-white font-mono">{lastTrainedLabel}</p>
        </div>

        <div className="p-4 rounded-2xl bg-[#061226] border border-slate-800">
          <span className="text-slate-400 block mb-1">Knowledge Fingerprint</span>
          <p className="font-bold text-sm text-amber-300 font-mono">{syncState.versionHash}</p>
        </div>
      </div>

      {syncState.errorMessage && (
        <div className="p-3.5 rounded-xl bg-rose-950/60 border border-rose-500/40 text-rose-200 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
          <span>{syncState.errorMessage}</span>
        </div>
      )}

      {/* Category Breakdown */}
      <div className="p-5 rounded-2xl bg-[#061226] border border-slate-800 space-y-3">
        <h3 className="text-sm font-bold text-white">Live Trained Webpage Categories</h3>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5">
          {Object.entries(syncState.categoryCounts).map(([cat, count]) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat === selectedCategory ? 'All' : cat)}
              className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                selectedCategory === cat
                  ? 'bg-cyan-500/15 border-cyan-400 text-white'
                  : 'bg-[#030914] border-slate-800 text-slate-300 hover:border-cyan-500/40'
              }`}
            >
              <span className="block text-[11px] text-slate-400 truncate">{cat}</span>
              <span className="text-base font-bold text-cyan-300">{count}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Live Knowledge Explorer */}
      <div className="p-5 rounded-2xl bg-[#061226] border border-slate-800 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h3 className="text-sm font-bold text-white">
            Indexed Knowledge Inspector ({filteredChunks.length})
          </h3>
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchFilter}
                onChange={(e) => setSearchFilter(e.target.value)}
                placeholder="Search indexed data..."
                className="bg-[#030914] border border-slate-700 focus:border-cyan-400 rounded-xl pl-8 pr-3 py-1.5 text-xs text-white focus:outline-none"
              />
            </div>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="bg-[#030914] border border-slate-700 rounded-xl px-3 py-1.5 text-xs text-white focus:outline-none"
            >
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="max-h-96 overflow-y-auto space-y-2.5 pr-1">
          {filteredChunks.map((chunk) => (
            <div
              key={chunk.id}
              className="p-3.5 rounded-xl bg-[#030914] border border-slate-800 space-y-1.5"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-bold text-white">{chunk.title}</span>
                <span className="shrink-0 px-2 py-0.5 rounded-md bg-cyan-950/60 border border-cyan-500/30 text-[10px] text-cyan-300">
                  {chunk.category}
                </span>
              </div>
              <p className="text-[11px] text-slate-300 whitespace-pre-line line-clamp-3">
                {chunk.content}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

