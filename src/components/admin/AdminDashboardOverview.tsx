import React from 'react';
import { 
  Users, 
  BookOpen, 
  GraduationCap, 
  Calendar, 
  Clock, 
  CreditCard, 
  AlertCircle, 
  FileCheck2, 
  Plus, 
  ArrowRight,
  TrendingUp,
  Sparkles,
  ExternalLink,
  CheckCircle2,
  XCircle,
  Eye,
  KeyRound,
  FileText
} from 'lucide-react';
import { PortalStudent, InstructorProfile, Course, ScheduledClassSession, FeePaymentProof } from '../../types';
import { AdminTab } from './AdminSidebar';
import { portalStore } from '../../services/portalStore';
import { sanitizeReceiptUrl } from '../../services/securityService';

interface AdminDashboardOverviewProps {
  students: PortalStudent[];
  instructors: InstructorProfile[];
  courses: Course[];
  classes: ScheduledClassSession[];
  financials: {
    totalFees: number;
    collectedFees: number;
    pendingFees: number;
    totalStudents?: number;
    averageFeePerStudent?: number;
    paidCount?: number;
    pendingCount?: number;
  };
  onNavigateTab: (tab: AdminTab) => void;
  onOpenAddStudent: () => void;
  onOpenMarkAttendance: () => void;
  onOpenRecordFee: () => void;
  onSelectStudentDetail: (student: PortalStudent) => void;
  pendingStudents?: PortalStudent[];
  onApproveStudent?: (studentId: string) => void;
  onRejectStudent?: (studentId: string) => void;
  onInspectPaymentSlip?: (payload: { targetId: string; studentName: string; studentId?: string; course: string; proof: FeePaymentProof; canApprove: boolean }) => void;
  passwordResetStudents?: PortalStudent[];
  onOpenResetPassword?: (student: PortalStudent) => void;
}

export const AdminDashboardOverview: React.FC<AdminDashboardOverviewProps> = ({
  students,
  instructors,
  courses,
  classes,
  financials,
  onNavigateTab,
  onOpenAddStudent,
  onOpenMarkAttendance,
  onOpenRecordFee,
  onSelectStudentDetail,
  pendingStudents = [],
  onApproveStudent,
  onRejectStudent,
  onInspectPaymentSlip,
  passwordResetStudents = [],
  onOpenResetPassword
}) => {
  // Live dynamic calculations
  const approvedStudents = students.filter(s => s.approvalStatus !== 'pending' && s.approvalStatus !== 'rejected');
  const totalStudents = approvedStudents.length;
  const totalInstructors = instructors.length;
  const totalCourses = courses.length;
  const totalClasses = classes.length;

  const avgAttendance = approvedStudents.length > 0 
    ? Math.round(approvedStudents.reduce((acc, s) => acc + (s.attendancePercent || 0), 0) / approvedStudents.length)
    : 92;

  const pendingSubmissions = approvedStudents
    .flatMap(s => portalStore.getAssignmentsForStudent(s))
    .filter(a => a.status === 'Submitted' || a.status === 'Pending').length;

  const feeClearedCount = approvedStudents.filter(s => s.feeStatus === 'Paid').length;
  const pendingFeeStudentsCount = approvedStudents.filter(s => s.feeStatus !== 'Paid').length;

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="p-6 rounded-3xl bg-gradient-to-r from-[#071d3d] via-[#05142a] to-[#0a1e38] border border-cyan-500/30 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-xl">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-cyan-500/10 border border-cyan-500/25 text-cyan-300 text-xs font-semibold uppercase tracking-wider mb-2">
            <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
            Executive Institute Control Center
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-white font-display">
            Welcome to SkillAI Admin 👋
          </h2>
          <p className="text-xs sm:text-sm text-slate-300 mt-1 max-w-xl">
            Live database dashboard with real-time reactive sync across students, courses, faculty, fee ledgers, and timetable schedules.
          </p>
        </div>

        {/* Quick Top Actions */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={onOpenAddStudent}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-gradient-to-r from-amber-400 to-yellow-400 text-slate-950 font-bold text-xs shadow-md hover:from-amber-300 hover:to-yellow-300 transition-all cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Student</span>
          </button>
          <button
            onClick={onOpenMarkAttendance}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs transition-all cursor-pointer"
          >
            <Clock className="w-3.5 h-3.5" />
            <span>Mark Attendance</span>
          </button>
          <button
            onClick={onOpenRecordFee}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 font-semibold text-xs transition-all cursor-pointer"
          >
            <CreditCard className="w-3.5 h-3.5 text-amber-400" />
            <span>Record Fee</span>
          </button>
        </div>
      </div>

      {/* Pending Student Sign-Up Approvals Queue */}
      {pendingStudents.length > 0 && (
        <div className="p-5 rounded-3xl bg-gradient-to-r from-amber-950/50 via-[#09182e] to-[#061226] border border-amber-500/40 shadow-xl space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 border-b border-amber-500/20">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-amber-500/20 border border-amber-400/40 flex items-center justify-center text-amber-300">
                <Clock className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <span>Pending Student Approval Requests</span>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-mono bg-amber-400 text-slate-950 font-extrabold">
                    {pendingStudents.length} Waiting
                  </span>
                </h3>
                <p className="text-[11px] text-amber-200/80">
                  These students have signed up and cannot log in until Admin approves their request.
                </p>
              </div>
            </div>
            <button
              onClick={() => onNavigateTab('admissions')}
              className="text-xs text-amber-300 hover:text-amber-200 font-semibold hover:underline self-start sm:self-auto cursor-pointer"
            >
              Open Full Approvals Queue →
            </button>
          </div>

          <div className="space-y-2">
            {pendingStudents.map((s) => {
              const safeSlip = sanitizeReceiptUrl(s.paymentProof?.slipImageDataUrl);
              const isPdfSlip =
                s.paymentProof?.receiptMimeType === 'application/pdf' ||
                safeSlip.startsWith('data:application/pdf');
              return (
                <div
                  key={s.studentId}
                  className="p-3.5 rounded-2xl bg-[#030914]/90 border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                >
                  <div className="flex items-start gap-3">
                    {safeSlip && (
                      <button
                        type="button"
                        onClick={() =>
                          onInspectPaymentSlip?.({
                            targetId: s.studentId,
                            studentName: s.name,
                            studentId: s.studentId,
                            course: s.enrolledCourse,
                            proof: s.paymentProof!,
                            canApprove: true
                          })
                        }
                        className="shrink-0 rounded-lg overflow-hidden border border-amber-500/40 hover:border-cyan-400 cursor-pointer"
                        title="Click to inspect fee receipt"
                      >
                        {isPdfSlip ? (
                          <div className="w-12 h-12 bg-[#07152a] flex flex-col items-center justify-center text-cyan-300">
                            <FileText className="w-4 h-4" />
                            <span className="text-[8px] font-mono font-bold mt-0.5">PDF</span>
                          </div>
                        ) : (
                          <img src={safeSlip} alt={`Fee slip for ${s.name}`} className="w-12 h-12 object-cover" />
                        )}
                      </button>
                    )}
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-bold text-white text-sm">{s.name}</span>
                        <span className="font-mono text-[11px] text-cyan-300">{s.studentId}</span>
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30">
                          Pending Approval
                        </span>
                      </div>
                      <p className="text-slate-300 text-[11px] mt-0.5">
                        {s.enrolledCourse} · 📞 {s.whatsapp} · ✉️ {s.email}
                      </p>
                      {s.paymentProof && (
                        <p className="text-[11px] text-emerald-300 mt-1 font-mono">
                          Paid: PKR {s.paymentProof.paidAmount.toLocaleString()} ({s.paymentProof.method}) · TID: {s.paymentProof.transactionId}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    {s.paymentProof && onInspectPaymentSlip && (
                      <button
                        type="button"
                        onClick={() =>
                          onInspectPaymentSlip({
                            targetId: s.studentId,
                            studentName: s.name,
                            studentId: s.studentId,
                            course: s.enrolledCourse,
                            proof: s.paymentProof!,
                            canApprove: true
                          })
                        }
                        className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-cyan-500/30 text-cyan-300 font-semibold text-xs inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>View Slip</span>
                      </button>
                    )}
                    {onApproveStudent && (
                      <button
                        onClick={() => onApproveStudent(s.studentId)}
                        className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 font-bold text-xs shadow-md flex items-center gap-1.5 cursor-pointer"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>{s.paymentProof ? 'Verify & Approve' : 'Approve Student'}</span>
                      </button>
                    )}
                    {onRejectStudent && (
                      <button
                        onClick={() => onRejectStudent(s.studentId)}
                        className="px-3 py-2 rounded-xl bg-rose-950/70 hover:bg-rose-900 border border-rose-500/40 text-rose-300 hover:text-white font-semibold text-xs flex items-center gap-1 cursor-pointer"
                      >
                        <XCircle className="w-3.5 h-3.5" />
                        <span>Reject</span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Password Reset Requests Queue */}
      {passwordResetStudents.length > 0 && (
        <div className="p-5 rounded-3xl bg-gradient-to-r from-cyan-950/60 via-[#09182e] to-[#061226] border border-cyan-500/40 shadow-xl space-y-3">
          <div className="flex items-center justify-between gap-2 pb-2 border-b border-cyan-500/20">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-cyan-500/20 border border-cyan-400/40 flex items-center justify-center text-cyan-300">
                <KeyRound className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <span>Forgot Password Reset Requests</span>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-mono bg-cyan-400 text-slate-950 font-extrabold">
                    {passwordResetStudents.length} Requested
                  </span>
                </h3>
                <p className="text-[11px] text-cyan-200/80">
                  Students who forgot their password requested Admin reset credentials.
                </p>
              </div>
            </div>
          </div>

          <div className="space-y-2">
            {passwordResetStudents.map((s) => (
              <div
                key={s.studentId}
                className="p-3.5 rounded-2xl bg-[#030914]/90 border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-bold text-white text-sm">{s.name}</span>
                    <span className="font-mono text-[11px] text-cyan-300">{s.studentId}</span>
                  </div>
                  <p className="text-slate-300 text-[11px] mt-0.5">
                    {s.enrolledCourse} · 📞 {s.whatsapp} · ✉️ {s.email}
                  </p>
                </div>

                {onOpenResetPassword && (
                  <button
                    onClick={() => onOpenResetPassword(s)}
                    className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-amber-400 to-yellow-400 hover:from-amber-300 hover:to-yellow-300 text-slate-950 font-bold text-xs shadow-md inline-flex items-center gap-1.5 cursor-pointer self-start sm:self-auto"
                  >
                    <KeyRound className="w-3.5 h-3.5" />
                    <span>Reset & Send Password</span>
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 8 Live Dynamic Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4">
        {/* Total Students */}
        <div 
          onClick={() => onNavigateTab('students')}
          className="p-4 rounded-2xl bg-gradient-to-b from-[#08182f] to-[#040e1e] border border-cyan-500/25 hover:border-cyan-400/50 shadow-lg cursor-pointer transition-all group"
        >
          <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
            <span>Total Students</span>
            <Users className="w-4 h-4 text-cyan-400 group-hover:scale-110 transition-transform" />
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold text-white font-display">
            {totalStudents < 10 ? `0${totalStudents}` : totalStudents}
          </div>
          <span className="text-[11px] text-cyan-300 flex items-center gap-1 mt-1">
            <span className="text-emerald-400 font-bold">{feeClearedCount} Cleared</span>
            {students.filter(s => s.isFrozen).length > 0 && (
              <span className="text-sky-300 font-semibold">· {students.filter(s => s.isFrozen).length} Frozen</span>
            )}
          </span>
        </div>

        {/* Active Courses */}
        <div 
          onClick={() => onNavigateTab('courses')}
          className="p-4 rounded-2xl bg-gradient-to-b from-[#08182f] to-[#040e1e] border border-cyan-500/25 hover:border-cyan-400/50 shadow-lg cursor-pointer transition-all group"
        >
          <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
            <span>Active Courses</span>
            <BookOpen className="w-4 h-4 text-blue-400 group-hover:scale-110 transition-transform" />
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold text-white font-display">
            {totalCourses < 10 ? `0${totalCourses}` : totalCourses}
          </div>
          <span className="text-[11px] text-blue-300 flex items-center gap-1 mt-1">
            {totalCourses} Programs Published
          </span>
        </div>

        {/* Today's Attendance */}
        <div 
          onClick={() => onNavigateTab('attendance')}
          className="p-4 rounded-2xl bg-gradient-to-b from-[#08182f] to-[#040e1e] border border-cyan-500/25 hover:border-cyan-400/50 shadow-lg cursor-pointer transition-all group"
        >
          <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
            <span>Today's Attendance</span>
            <Clock className="w-4 h-4 text-emerald-400 group-hover:scale-110 transition-transform" />
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold text-emerald-400 font-display">
            {avgAttendance}%
          </div>
          <span className="text-[11px] text-slate-400 flex items-center gap-1 mt-1">
            🟢 Average Class Presence
          </span>
        </div>

        {/* Total Fees Collected */}
        <div 
          onClick={() => onNavigateTab('fees')}
          className="p-4 rounded-2xl bg-gradient-to-b from-[#08182f] to-[#040e1e] border border-cyan-500/25 hover:border-cyan-400/50 shadow-lg cursor-pointer transition-all group"
        >
          <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
            <span>Fees Collected</span>
            <CreditCard className="w-4 h-4 text-amber-400 group-hover:scale-110 transition-transform" />
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold text-amber-400 font-display truncate">
            PKR {financials.collectedFees.toLocaleString()}
          </div>
          <span className="text-[11px] text-amber-300/80 flex items-center gap-1 mt-1 truncate">
            Of Total PKR {financials.totalFees.toLocaleString()}
          </span>
        </div>

        {/* Pending Fees */}
        <div 
          onClick={() => onNavigateTab('fees')}
          className="p-4 rounded-2xl bg-gradient-to-b from-[#08182f] to-[#040e1e] border border-rose-500/25 hover:border-rose-400/50 shadow-lg cursor-pointer transition-all group"
        >
          <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
            <span>Pending Fees</span>
            <AlertCircle className="w-4 h-4 text-rose-400 group-hover:scale-110 transition-transform" />
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold text-rose-400 font-display truncate">
            PKR {financials.pendingFees.toLocaleString()}
          </div>
          <span className="text-[11px] text-rose-300 flex items-center gap-1 mt-1">
            {pendingFeeStudentsCount} Installments Pending
          </span>
        </div>

        {/* Today's Classes */}
        <div 
          onClick={() => onNavigateTab('schedule')}
          className="p-4 rounded-2xl bg-gradient-to-b from-[#08182f] to-[#040e1e] border border-cyan-500/25 hover:border-cyan-400/50 shadow-lg cursor-pointer transition-all group"
        >
          <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
            <span>Classes & Sessions</span>
            <Calendar className="w-4 h-4 text-indigo-400 group-hover:scale-110 transition-transform" />
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold text-white font-display">
            {totalClasses < 10 ? `0${totalClasses}` : totalClasses} Sessions
          </div>
          <span className="text-[11px] text-indigo-300 flex items-center gap-1 mt-1">
            Active Timetable Slots
          </span>
        </div>

        {/* Instructors */}
        <div 
          onClick={() => onNavigateTab('instructors')}
          className="p-4 rounded-2xl bg-gradient-to-b from-[#08182f] to-[#040e1e] border border-cyan-500/25 hover:border-cyan-400/50 shadow-lg cursor-pointer transition-all group"
        >
          <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
            <span>Instructors</span>
            <GraduationCap className="w-4 h-4 text-sky-400 group-hover:scale-110 transition-transform" />
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold text-white font-display">
            {totalInstructors < 10 ? `0${totalInstructors}` : totalInstructors} Faculty
          </div>
          <span className="text-[11px] text-sky-300 flex items-center gap-1 mt-1">
            {totalInstructors} Certified Trainers
          </span>
        </div>

        {/* Pending Assignments */}
        <div 
          onClick={() => onNavigateTab('assignments')}
          className="p-4 rounded-2xl bg-gradient-to-b from-[#08182f] to-[#040e1e] border border-cyan-500/25 hover:border-cyan-400/50 shadow-lg cursor-pointer transition-all group"
        >
          <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
            <span>Assignments Queue</span>
            <FileCheck2 className="w-4 h-4 text-purple-400 group-hover:scale-110 transition-transform" />
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold text-purple-400 font-display">
            {pendingSubmissions < 10 ? `0${pendingSubmissions}` : pendingSubmissions} Submissions
          </div>
          <span className="text-[11px] text-purple-300 flex items-center gap-1 mt-1">
            Live Student Submissions
          </span>
        </div>
      </div>

      {/* Middle Grid: Enrollment Chart Simulation & Live Pipeline */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Enrollment Chart Card */}
        <div className="lg:col-span-2 p-5 rounded-2xl bg-[#061226] border border-cyan-500/20 shadow-xl space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-slate-800">
            <div>
              <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-cyan-400" />
                Student Enrollment & Attendance Trends (2026)
              </h3>
              <p className="text-[11px] text-slate-400">Monthly admissions growth across AI and Web batches</p>
            </div>
            <span className="text-xs px-2.5 py-1 rounded-lg bg-cyan-950/80 text-cyan-300 border border-cyan-500/30 font-mono">
              +38% vs Last Qtr
            </span>
          </div>

          {/* Simple Visual Bar Chart */}
          <div className="space-y-3 pt-2">
            {[
              { month: 'Apr 2026', students: 340, percent: 64, color: 'from-blue-600 to-cyan-500' },
              { month: 'May 2026', students: 390, percent: 74, color: 'from-blue-600 to-cyan-500' },
              { month: 'Jun 2026', students: 430, percent: 81, color: 'from-blue-600 to-cyan-500' },
              { month: 'Jul 2026', students: 470, percent: 89, color: 'from-blue-600 to-cyan-500' },
              { month: 'Aug 2026', students: 505, percent: 95, color: 'from-cyan-500 to-sky-400' },
              { month: 'Sep 2026 (Current)', students: 528, percent: 100, color: 'from-amber-400 to-yellow-400' },
            ].map((bar, i) => (
              <div key={i} className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="text-slate-300 font-medium">{bar.month}</span>
                  <span className="text-cyan-300 font-mono font-bold">{bar.students} Students</span>
                </div>
                <div className="w-full bg-[#030814] h-2.5 rounded-full overflow-hidden border border-slate-800">
                  <div
                    className={`h-full rounded-full bg-gradient-to-r ${bar.color} transition-all duration-500`}
                    style={{ width: `${bar.percent}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Quick Actions & n8n Live Integrations Status */}
        <div className="p-5 rounded-2xl bg-[#061226] border border-cyan-500/20 shadow-xl space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-slate-800">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-amber-400" />
              Automated Workflows
            </h3>
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          </div>

          <div className="space-y-2.5 text-xs">
            <div className="p-3 rounded-xl bg-[#030914] border border-slate-800 space-y-1">
              <div className="flex justify-between items-center">
                <span className="font-semibold text-white">Google Sheets Sync</span>
                <span className="text-[10px] text-emerald-400 font-mono">Connected ✓</span>
              </div>
              <p className="text-[11px] text-slate-400">All online admissions append to sheet instantaneously.</p>
            </div>

            <div className="p-3 rounded-xl bg-[#030914] border border-slate-800 space-y-1">
              <div className="flex justify-between items-center">
                <span className="font-semibold text-white">WhatsApp Confirmation</span>
                <span className="text-[10px] text-emerald-400 font-mono">Active ✓</span>
              </div>
              <p className="text-[11px] text-slate-400">Welcome message with LMS login credentials queued.</p>
            </div>

            <div className="p-3 rounded-xl bg-[#030914] border border-slate-800 space-y-1">
              <div className="flex justify-between items-center">
                <span className="font-semibold text-white">LMS Auto-Provisioning</span>
                <span className="text-[10px] text-emerald-400 font-mono">Active ✓</span>
              </div>
              <p className="text-[11px] text-slate-400">Automatic generation of Student Roll No & Lectures.</p>
            </div>
          </div>

          <button
            onClick={() => onNavigateTab('automation')}
            className="w-full py-2.5 rounded-xl bg-cyan-950/80 hover:bg-cyan-900/80 border border-cyan-500/30 text-cyan-300 font-semibold text-xs flex items-center justify-center gap-1.5 transition-colors"
          >
            <span>View n8n Webhook Pipeline</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Recent Students Table matching user prompt */}
      <div className="p-5 rounded-2xl bg-[#061226] border border-cyan-500/20 shadow-xl space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 border-b border-slate-800">
          <div>
            <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
              <Users className="w-4 h-4 text-cyan-400" />
              Recent Students (LMS Registered)
            </h3>
            <p className="text-[11px] text-slate-400">Live roster from student LMS database with instant action controls</p>
          </div>
          <button
            onClick={() => onNavigateTab('students')}
            className="text-xs text-cyan-400 hover:text-cyan-300 hover:underline self-start sm:self-auto"
          >
            View All {students.length} Students →
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-800 text-slate-400 text-[11px] uppercase tracking-wider">
                <th className="py-2.5 px-3">Student ID</th>
                <th className="py-2.5 px-3">Student Name</th>
                <th className="py-2.5 px-3">Enrolled Course</th>
                <th className="py-2.5 px-3">Attendance</th>
                <th className="py-2.5 px-3">Progress</th>
                <th className="py-2.5 px-3">Fee Status</th>
                <th className="py-2.5 px-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {students.slice(0, 6).map((student) => (
                <tr key={student.studentId} className="hover:bg-cyan-950/20 transition-colors">
                  <td className="py-3 px-3 font-mono text-cyan-300 font-semibold">
                    {student.studentId}
                  </td>
                  <td className="py-3 px-3">
                    <div className="font-semibold text-white">{student.name}</div>
                    <div className="text-[10px] text-slate-400">{student.whatsapp} · {student.city}</div>
                  </td>
                  <td className="py-3 px-3 text-slate-200">
                    <span className="font-medium">{student.enrolledCourse}</span>
                    <span className="block text-[10px] text-slate-400">
                      {student.enrolledCourses[0]?.timing || 'Evening'}
                    </span>
                  </td>
                  <td className="py-3 px-3">
                    <span className={`font-mono font-bold ${
                      student.attendancePercent >= 90 ? 'text-emerald-400' : 'text-amber-400'
                    }`}>
                      {student.attendancePercent}%
                    </span>
                  </td>
                  <td className="py-3 px-3">
                    <div className="flex items-center gap-2">
                      <div className="w-16 bg-[#030914] h-2 rounded-full overflow-hidden border border-slate-800">
                        <div
                          className="bg-cyan-400 h-full rounded-full"
                          style={{ width: `${student.progressPercent}%` }}
                        />
                      </div>
                      <span className="text-[11px] font-mono text-slate-300">{student.progressPercent}%</span>
                    </div>
                  </td>
                  <td className="py-3 px-3">
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border ${
                      student.feeStatus === 'Paid'
                        ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30'
                        : 'bg-amber-500/20 text-amber-300 border-amber-500/30'
                    }`}>
                      {student.feeStatus}
                    </span>
                  </td>
                  <td className="py-3 px-3 text-right">
                    <button
                      onClick={() => onSelectStudentDetail(student)}
                      className="px-2.5 py-1 rounded-lg bg-cyan-950/60 hover:bg-cyan-900/60 border border-cyan-500/30 text-cyan-300 text-xs font-semibold inline-flex items-center gap-1 transition-colors"
                      title="Inspect student scorecard"
                    >
                      <Eye className="w-3 h-3" />
                      <span>Scorecard</span>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
