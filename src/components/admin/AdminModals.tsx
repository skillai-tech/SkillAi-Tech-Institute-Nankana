import React, { useState, useEffect } from 'react';
import { X, CheckCircle2, AlertCircle, Send, Printer, User, CreditCard, Clock, Calendar, Megaphone, Award, Trash2, Plus, Edit3, BookOpen, UserCheck, ShieldAlert, Snowflake, KeyRound, RefreshCw, Copy, Check, Upload, Image as ImageIcon } from 'lucide-react';
import { PortalStudent, Course, InstructorProfile, ScheduledClassSession, AssignmentItem, BlogPost } from '../../types';
import { COURSES } from '../../data/instituteData';
import { adminStore } from '../../services/adminStore';
import { calculateCoursePricing } from '../../services/feeCalculator';

// --- 1. ADD STUDENT MODAL ---
interface AddStudentModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAdd: (data: {
    fullName: string;
    fatherName: string;
    whatsappNumber: string;
    email: string;
    city: string;
    education: string;
    course: string;
    mode: string;
    timing: string;
    totalFee?: number;
    initialPaid?: number;
  }) => void;
}

export const AddStudentModal: React.FC<AddStudentModalProps> = ({ isOpen, onClose, onAdd }) => {
  const liveCourses = adminStore.getCourses();
  const courseOptions = liveCourses.length > 0 ? liveCourses : COURSES;

  const [form, setForm] = useState({
    fullName: '',
    fatherName: '',
    whatsappNumber: '',
    email: '',
    city: 'Nankana Sahib',
    education: 'Intermediate / ICS',
    course: courseOptions[0]?.title || COURSES[0].title,
    mode: 'Physical Campus (Lab 1)',
    timing: 'Evening (5:00 PM – 7:00 PM)',
    initialPaid: '5000'
  });

  if (!isOpen) return null;

  const selectedCourseObj = courseOptions.find((c) => c.title === form.course) || courseOptions[0] || COURSES[0];
  const selectedPricing = calculateCoursePricing(selectedCourseObj);
  const initialPaidNum = Math.max(0, parseInt(form.initialPaid, 10) || 0);
  const computedRemaining = Math.max(0, selectedPricing.totalFee - initialPaidNum);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.fullName.trim() || !form.whatsappNumber.trim()) return;

    onAdd({
      fullName: form.fullName.trim(),
      fatherName: form.fatherName.trim() || 'Parent / Guardian',
      whatsappNumber: form.whatsappNumber.trim(),
      email: form.email.trim() || `${form.fullName.toLowerCase().replace(/\s+/g, '')}@student.skillai.pk`,
      city: form.city,
      education: form.education,
      course: form.course,
      mode: form.mode,
      timing: form.timing,
      totalFee: selectedPricing.totalFee,
      initialPaid: initialPaidNum
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/85 backdrop-blur-md animate-in fade-in duration-150">
      <div className="relative w-full max-w-lg bg-[#071328] border border-cyan-500/40 rounded-3xl p-6 shadow-2xl text-left text-slate-100 max-h-[90vh] overflow-y-auto">
        <button onClick={onClose} className="absolute top-5 right-5 p-2 rounded-full text-slate-400 hover:text-white bg-slate-800">
          <X className="w-4 h-4" />
        </button>

        <h3 className="text-xl font-bold font-display text-white">Enroll New Student</h3>
        <p className="text-xs text-slate-400 mt-0.5">Creates immediate student profile, roll number, and LMS portal access.</p>

        <form onSubmit={handleSubmit} className="mt-4 space-y-3.5 text-xs">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="font-semibold block mb-1">Student Full Name *</label>
              <input
                required
                type="text"
                value={form.fullName}
                onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                placeholder="e.g. Usman Tariq"
                className="w-full bg-[#030914] border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-cyan-400"
              />
            </div>
            <div>
              <label className="font-semibold block mb-1">Father's Name</label>
              <input
                type="text"
                value={form.fatherName}
                onChange={(e) => setForm({ ...form, fatherName: e.target.value })}
                placeholder="e.g. Tariq Mehmood"
                className="w-full bg-[#030914] border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-cyan-400"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="font-semibold block mb-1">WhatsApp Mobile *</label>
              <input
                required
                type="tel"
                value={form.whatsappNumber}
                onChange={(e) => setForm({ ...form, whatsappNumber: e.target.value })}
                placeholder="0301-1234567"
                className="w-full bg-[#030914] border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-cyan-400"
              />
            </div>
            <div>
              <label className="font-semibold block mb-1">City / Location</label>
              <input
                type="text"
                value={form.city}
                onChange={(e) => setForm({ ...form, city: e.target.value })}
                className="w-full bg-[#030914] border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-cyan-400"
              />
            </div>
          </div>

          <div>
            <label className="font-semibold block mb-1">Select Program *</label>
            <select
              value={form.course}
              onChange={(e) => setForm({ ...form, course: e.target.value })}
              className="w-full bg-[#030914] border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none"
            >
              {courseOptions.map((c) => {
                const p = calculateCoursePricing(c);
                return (
                  <option key={c.id} value={c.title}>
                    {c.title} ({p.displayFee} · Total: PKR {p.totalFee.toLocaleString()})
                  </option>
                );
              })}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="font-semibold block mb-1">Learning Mode</label>
              <select
                value={form.mode}
                onChange={(e) => setForm({ ...form, mode: e.target.value })}
                className="w-full bg-[#030914] border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none"
              >
                <option value="Physical Campus (Lab 1)">Physical Campus (Lab 1)</option>
                <option value="Online Live (Zoom / LMS)">Online Live (Zoom / LMS)</option>
              </select>
            </div>
            <div>
              <label className="font-semibold block mb-1">Preferred Timing</label>
              <select
                value={form.timing}
                onChange={(e) => setForm({ ...form, timing: e.target.value })}
                className="w-full bg-[#030914] border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none"
              >
                <option value="Evening (5:00 PM – 7:00 PM)">Evening (5:00 PM – 7:00 PM)</option>
                <option value="Night (7:30 PM – 9:30 PM)">Night (7:30 PM – 9:30 PM)</option>
                <option value="Morning (10:00 AM – 12:00 PM)">Morning (10:00 AM – 12:00 PM)</option>
              </select>
            </div>
          </div>

          <div>
            <label className="font-semibold block mb-1">Initial Fee Paid (PKR)</label>
            <input
              type="number"
              min="0"
              value={form.initialPaid}
              onChange={(e) => setForm({ ...form, initialPaid: e.target.value })}
              className="w-full bg-[#030914] border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none"
            />
            <div className="mt-2 p-2.5 rounded-xl bg-[#030914] border border-slate-800 flex items-center justify-between text-[11px]">
              <span className="text-slate-400">
                Total ({selectedPricing.breakdownText}): <strong className="text-white">PKR {selectedPricing.totalFee.toLocaleString()}</strong>
              </span>
              <span className="text-amber-300 font-mono font-bold">
                Remaining: PKR {computedRemaining.toLocaleString()}
              </span>
            </div>
          </div>

          <div className="pt-2">
            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-gradient-to-r from-amber-400 to-yellow-400 text-slate-950 font-bold text-xs shadow-lg hover:from-amber-300 hover:to-yellow-300 transition-all cursor-pointer"
            >
              Complete Registration & Provision LMS
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// --- 2. RECORD FEE PAYMENT MODAL ---
interface RecordFeeModalProps {
  isOpen: boolean;
  onClose: () => void;
  students: PortalStudent[];
  preSelectedStudentId?: string;
  onRecord: (studentId: string, amount: number, method: string, tid: string) => void;
}

export const RecordFeeModal: React.FC<RecordFeeModalProps> = ({
  isOpen,
  onClose,
  students,
  preSelectedStudentId,
  onRecord
}) => {
  const [selectedId, setSelectedId] = useState(preSelectedStudentId || (students[0]?.studentId || ''));
  const [amount, setAmount] = useState('5000');
  const [method, setMethod] = useState('JazzCash');
  const [tid, setTid] = useState(`TID-${Math.floor(10000000 + Math.random() * 90000000)}`);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const num = parseInt(amount, 10);
    if (!selectedId || isNaN(num) || num <= 0) return;

    onRecord(selectedId, num, method, tid);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/85 backdrop-blur-md animate-in fade-in duration-150">
      <div className="relative w-full max-w-md bg-[#071328] border border-cyan-500/40 rounded-3xl p-6 shadow-2xl text-left text-slate-100">
        <button onClick={onClose} className="absolute top-5 right-5 p-2 rounded-full text-slate-400 hover:text-white bg-slate-800">
          <X className="w-4 h-4" />
        </button>

        <h3 className="text-xl font-bold font-display text-white">Record Fee Payment</h3>
        <p className="text-xs text-slate-400 mt-0.5">Generates invoice receipt and updates student ledger balance.</p>

        <form onSubmit={handleSubmit} className="mt-4 space-y-3.5 text-xs">
          <div>
            <label className="font-semibold block mb-1">Select Student *</label>
            <select
              value={selectedId}
              onChange={(e) => setSelectedId(e.target.value)}
              className="w-full bg-[#030914] border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none"
            >
              {students.map((s) => (
                <option key={s.studentId} value={s.studentId}>
                  {s.name} ({s.studentId}) — Remaining: PKR {s.feeRecord.remainingAmount.toLocaleString()}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="font-semibold block mb-1">Amount (PKR) *</label>
              <input
                required
                type="number"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="w-full bg-[#030914] border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none"
              />
            </div>
            <div>
              <label className="font-semibold block mb-1">Payment Method</label>
              <select
                value={method}
                onChange={(e) => setMethod(e.target.value)}
                className="w-full bg-[#030914] border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none"
              >
                <option value="JazzCash">JazzCash (0301-4870303)</option>
                <option value="EasyPaisa">EasyPaisa (0301-4870303)</option>
                <option value="Meezan Bank">Meezan Bank Transfer</option>
                <option value="Cash at Campus">Cash at Campus Desk</option>
              </select>
            </div>
          </div>

          <div>
            <label className="font-semibold block mb-1">Transaction ID / Reference (TID) *</label>
            <input
              required
              type="text"
              value={tid}
              onChange={(e) => setTid(e.target.value)}
              className="w-full bg-[#030914] border border-slate-700 rounded-xl px-3 py-2 text-white font-mono focus:outline-none"
            />
          </div>

          <div className="pt-2">
            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 text-slate-950 font-bold text-xs shadow-lg hover:from-emerald-400 hover:to-teal-400 transition-all cursor-pointer"
            >
              Verify Payment & Record in Ledger
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// --- 3. MARK ATTENDANCE MODAL ---
interface MarkAttendanceModalProps {
  isOpen: boolean;
  onClose: () => void;
  students: PortalStudent[];
  onSave: (course: string, date: string, attendanceMap: Record<string, 'Present' | 'Absent' | 'Leave' | 'Late'>) => void;
}

export const MarkAttendanceModal: React.FC<MarkAttendanceModalProps> = ({
  isOpen,
  onClose,
  students,
  onSave
}) => {
  const [selectedCourse, setSelectedCourse] = useState('All');
  const [dateStr, setDateStr] = useState(new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }));
  const [attendanceState, setAttendanceState] = useState<Record<string, 'Present' | 'Absent' | 'Leave' | 'Late'>>({});

  if (!isOpen) return null;

  const filteredStudents = selectedCourse === 'All'
    ? students
    : students.filter(s => s.enrolledCourse.toLowerCase().includes(selectedCourse.toLowerCase()));

  const handleStatusChange = (studentId: string, status: 'Present' | 'Absent' | 'Leave' | 'Late') => {
    setAttendanceState(prev => ({ ...prev, [studentId]: status }));
  };

  const handleMarkAll = (status: 'Present' | 'Absent') => {
    const map: Record<string, 'Present' | 'Absent' | 'Leave' | 'Late'> = {};
    filteredStudents.forEach(s => {
      map[s.studentId] = status;
    });
    setAttendanceState(prev => ({ ...prev, ...map }));
  };

  const handleSave = () => {
    onSave(selectedCourse, dateStr, attendanceState);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/85 backdrop-blur-md animate-in fade-in duration-150">
      <div className="relative w-full max-w-2xl bg-[#071328] border border-cyan-500/40 rounded-3xl p-6 shadow-2xl text-left text-slate-100 max-h-[90vh] flex flex-col">
        <button onClick={onClose} className="absolute top-5 right-5 p-2 rounded-full text-slate-400 hover:text-white bg-slate-800">
          <X className="w-4 h-4" />
        </button>

        <div>
          <h3 className="text-xl font-bold font-display text-white">Daily Attendance Register</h3>
          <p className="text-xs text-slate-400 mt-0.5">Mark physical lab or live online lecture attendance.</p>
        </div>

        <div className="grid grid-cols-2 gap-3 my-4">
          <div>
            <label className="text-xs text-slate-400 block mb-1">Filter by Course</label>
            <select
              value={selectedCourse}
              onChange={(e) => setSelectedCourse(e.target.value)}
              className="w-full bg-[#030914] border border-slate-700 rounded-xl px-3 py-1.5 text-xs text-white focus:outline-none"
            >
              <option value="All">All Courses ({students.length} students)</option>
              {COURSES.map(c => (
                <option key={c.id} value={c.title}>{c.title}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="text-xs text-slate-400 block mb-1">Session Date</label>
            <input
              type="text"
              value={dateStr}
              onChange={(e) => setDateStr(e.target.value)}
              className="w-full bg-[#030914] border border-slate-700 rounded-xl px-3 py-1.5 text-xs text-white focus:outline-none"
            />
          </div>
        </div>

        {/* Quick Batch Controls */}
        <div className="flex items-center justify-between pb-2 border-b border-slate-800 text-xs">
          <span className="text-slate-400">Total in sheet: {filteredStudents.length}</span>
          <div className="flex gap-2">
            <button
              onClick={() => handleMarkAll('Present')}
              className="px-2.5 py-1 rounded-lg bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 text-[11px] font-semibold hover:bg-emerald-500/30"
            >
              Mark All Present 🟢
            </button>
            <button
              onClick={() => handleMarkAll('Absent')}
              className="px-2.5 py-1 rounded-lg bg-rose-500/20 text-rose-300 border border-rose-500/40 text-[11px] font-semibold hover:bg-rose-500/30"
            >
              Mark All Absent 🔴
            </button>
          </div>
        </div>

        {/* Students list */}
        <div className="flex-1 overflow-y-auto space-y-2 py-3 pr-1 text-xs">
          {filteredStudents.map((student) => {
            const currentStatus = attendanceState[student.studentId] || 'Present';
            return (
              <div key={student.studentId} className="p-2.5 rounded-xl bg-[#030914] border border-slate-800 flex items-center justify-between">
                <div>
                  <span className="font-semibold text-white block">{student.name}</span>
                  <span className="text-[10px] text-slate-400 font-mono">{student.studentId} · {student.enrolledCourse}</span>
                </div>

                <div className="flex items-center gap-1.5">
                  {(['Present', 'Absent', 'Leave', 'Late'] as const).map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => handleStatusChange(student.studentId, st)}
                      className={`px-2 py-1 rounded-lg text-[10px] font-bold transition-all ${
                        currentStatus === st
                          ? st === 'Present' ? 'bg-emerald-500 text-black'
                            : st === 'Absent' ? 'bg-rose-500 text-white'
                            : st === 'Leave' ? 'bg-amber-400 text-black'
                            : 'bg-blue-500 text-white'
                          : 'bg-slate-800 text-slate-400 hover:text-white'
                      }`}
                    >
                      {st}
                    </button>
                  ))}
                </div>
              </div>
            );
          })}
        </div>

        <div className="pt-3 border-t border-slate-800">
          <button
            onClick={handleSave}
            className="w-full py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs shadow-md transition-all cursor-pointer"
          >
            Submit & Save Attendance Sheet
          </button>
        </div>
      </div>
    </div>
  );
};

// --- 4. EDIT STUDENT MODAL ---
interface EditStudentModalProps {
  isOpen: boolean;
  onClose: () => void;
  student: PortalStudent | null;
  courses: Course[];
  onUpdate: (id: string, updates: Partial<PortalStudent>) => void;
}

export const EditStudentModal: React.FC<EditStudentModalProps> = ({
  isOpen,
  onClose,
  student,
  courses,
  onUpdate
}) => {
  const [form, setForm] = useState({
    name: '',
    fatherName: '',
    whatsapp: '',
    email: '',
    city: '',
    education: '',
    enrolledCourse: '',
    feeStatus: 'Paid' as PortalStudent['feeStatus'],
    attendancePercent: 90,
    progressPercent: 50,
    mode: 'Physical Campus (Lab 1)',
    timing: 'Evening (5:00 PM – 7:00 PM)'
  });

  useEffect(() => {
    if (student) {
      setForm({
        name: student.name || '',
        fatherName: student.fatherName || '',
        whatsapp: student.whatsapp || '',
        email: student.email || '',
        city: student.city || 'Nankana Sahib',
        education: student.education || 'Intermediate',
        enrolledCourse: student.enrolledCourse || courses[0]?.title || '',
        feeStatus: student.feeStatus || 'Paid',
        attendancePercent: student.attendancePercent ?? 90,
        progressPercent: student.progressPercent ?? 50,
        mode: student.enrolledCourses[0]?.mode || 'Physical Campus (Lab 1)',
        timing: student.enrolledCourses[0]?.timing || 'Evening (5:00 PM – 7:00 PM)'
      });
    }
  }, [student, courses]);

  if (!isOpen || !student) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.whatsapp.trim()) return;

    onUpdate(student.studentId, {
      name: form.name.trim(),
      fatherName: form.fatherName.trim(),
      whatsapp: form.whatsapp.trim(),
      email: form.email.trim(),
      city: form.city.trim(),
      education: form.education.trim(),
      enrolledCourse: form.enrolledCourse,
      feeStatus: form.feeStatus,
      attendancePercent: Number(form.attendancePercent),
      progressPercent: Number(form.progressPercent)
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/85 backdrop-blur-md animate-in fade-in duration-150">
      <div className="relative w-full max-w-lg bg-[#071328] border border-cyan-500/40 rounded-3xl p-6 shadow-2xl text-left text-slate-100 max-h-[90vh] overflow-y-auto">
        <button onClick={onClose} className="absolute top-5 right-5 p-2 rounded-full text-slate-400 hover:text-white bg-slate-800">
          <X className="w-4 h-4" />
        </button>

        <div className="flex items-center gap-2 mb-1">
          <Edit3 className="w-5 h-5 text-cyan-400" />
          <h3 className="text-xl font-bold font-display text-white">Edit Student Profile</h3>
        </div>
        <p className="text-xs text-slate-400">Roll No: <span className="font-mono text-cyan-300 font-bold">{student.studentId}</span></p>

        <form onSubmit={handleSubmit} className="mt-4 space-y-3.5 text-xs">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="font-semibold block mb-1">Student Full Name *</label>
              <input
                required
                type="text"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full bg-[#030914] border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-cyan-400"
              />
            </div>
            <div>
              <label className="font-semibold block mb-1">Father's Name</label>
              <input
                type="text"
                value={form.fatherName}
                onChange={(e) => setForm({ ...form, fatherName: e.target.value })}
                className="w-full bg-[#030914] border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-cyan-400"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="font-semibold block mb-1">WhatsApp Mobile *</label>
              <input
                required
                type="tel"
                value={form.whatsapp}
                onChange={(e) => setForm({ ...form, whatsapp: e.target.value })}
                className="w-full bg-[#030914] border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-cyan-400"
              />
            </div>
            <div>
              <label className="font-semibold block mb-1">Email Address</label>
              <input
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="w-full bg-[#030914] border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-cyan-400"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="font-semibold block mb-1">City / Address</label>
              <input
                type="text"
                value={form.city}
                onChange={(e) => setForm({ ...form, city: e.target.value })}
                className="w-full bg-[#030914] border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-cyan-400"
              />
            </div>
            <div>
              <label className="font-semibold block mb-1">Education</label>
              <input
                type="text"
                value={form.education}
                onChange={(e) => setForm({ ...form, education: e.target.value })}
                className="w-full bg-[#030914] border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-cyan-400"
              />
            </div>
          </div>

          <div>
            <label className="font-semibold block mb-1">Enrolled Course *</label>
            <select
              value={form.enrolledCourse}
              onChange={(e) => setForm({ ...form, enrolledCourse: e.target.value })}
              className="w-full bg-[#030914] border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none"
            >
              {courses.map((c) => (
                <option key={c.id} value={c.title}>
                  {c.title}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="font-semibold block mb-1">Fee Status</label>
              <select
                value={form.feeStatus}
                onChange={(e) => setForm({ ...form, feeStatus: e.target.value as any })}
                className="w-full bg-[#030914] border border-slate-700 rounded-xl px-2 py-2 text-white focus:outline-none"
              >
                <option value="Paid">Paid</option>
                <option value="Installment Due">Installment Due</option>
                <option value="Pending">Pending</option>
              </select>
            </div>
            <div>
              <label className="font-semibold block mb-1">Attendance %</label>
              <input
                type="number"
                min="0"
                max="100"
                value={form.attendancePercent}
                onChange={(e) => setForm({ ...form, attendancePercent: Number(e.target.value) })}
                className="w-full bg-[#030914] border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none"
              />
            </div>
            <div>
              <label className="font-semibold block mb-1">Progress %</label>
              <input
                type="number"
                min="0"
                max="100"
                value={form.progressPercent}
                onChange={(e) => setForm({ ...form, progressPercent: Number(e.target.value) })}
                className="w-full bg-[#030914] border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none"
              />
            </div>
          </div>

          <div className="pt-3 border-t border-slate-800 flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-medium"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold shadow-md cursor-pointer"
            >
              Save Changes
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// --- 5. ADD COURSE MODAL ---
interface AddCourseModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAdd: (course: Partial<Course>) => void;
}

export const AddCourseModal: React.FC<AddCourseModalProps> = ({
  isOpen,
  onClose,
  onAdd
}) => {
  const [form, setForm] = useState({
    title: '',
    category: 'ai' as 'ai' | 'development' | 'data' | 'digital',
    duration: '3 Months',
    fee: '15000',
    level: 'Beginner → Professional',
    mode: 'Online + Physical Classes',
    description: '',
    skills: 'Python, Prompt Engineering, APIs, Automation Workflows',
    theoryPercentage: 30,
    practicalPercentage: 70
  });

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim()) return;

    const feeNum = parseInt(form.fee.replace(/\D/g, ''), 10) || 15000;
    const catLabels: Record<string, string> = {
      ai: 'AI & Automation',
      development: 'Development',
      data: 'Data & Analytics',
      digital: 'Digital Skills'
    };
    const previewPricing = calculateCoursePricing({
      fee: `PKR ${feeNum.toLocaleString()}`,
      feePKR: feeNum,
      duration: form.duration
    });

    onAdd({
      title: form.title.trim(),
      tagline: `Professional ${form.title.trim()} Program`,
      description: form.description.trim() || 'Comprehensive industry-aligned training with real-world practical projects.',
      category: form.category,
      categoryLabel: catLabels[form.category] || 'AI & Automation',
      duration: form.duration,
      level: form.level,
      mode: form.mode,
      fee: previewPricing.displayFee,
      feePKR: feeNum,
      skillsList: form.skills.split(',').map(s => s.trim()).filter(Boolean),
      theoryPercentage: form.theoryPercentage,
      practicalPercentage: form.practicalPercentage
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/85 backdrop-blur-md animate-in fade-in duration-150">
      <div className="relative w-full max-w-lg bg-[#071328] border border-cyan-500/40 rounded-3xl p-6 shadow-2xl text-left text-slate-100 max-h-[90vh] overflow-y-auto">
        <button onClick={onClose} className="absolute top-5 right-5 p-2 rounded-full text-slate-400 hover:text-white bg-slate-800">
          <X className="w-4 h-4" />
        </button>

        <div className="flex items-center gap-2 mb-1">
          <BookOpen className="w-5 h-5 text-amber-400" />
          <h3 className="text-xl font-bold font-display text-white">Add New Course / Program</h3>
        </div>
        <p className="text-xs text-slate-400">Creates a course in the institute catalog and portal enrollment lists.</p>

        <form onSubmit={handleSubmit} className="mt-4 space-y-3 text-xs">
          <div>
            <label className="font-semibold block mb-1">Course Title *</label>
            <input
              required
              type="text"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="e.g. Agentic AI & Automation"
              className="w-full bg-[#030914] border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-cyan-400"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="font-semibold block mb-1">Category</label>
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value as any })}
                className="w-full bg-[#030914] border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none"
              >
                <option value="ai">AI & Automation</option>
                <option value="development">Development</option>
                <option value="data">Data & Analytics</option>
                <option value="digital">Digital Skills</option>
              </select>
            </div>
            <div>
              <label className="font-semibold block mb-1">Monthly Fee (PKR) *</label>
              <input
                required
                type="number"
                value={form.fee}
                onChange={(e) => setForm({ ...form, fee: e.target.value })}
                placeholder="5000"
                className="w-full bg-[#030914] border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-cyan-400"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="font-semibold block mb-1">Duration</label>
              <input
                type="text"
                value={form.duration}
                onChange={(e) => setForm({ ...form, duration: e.target.value })}
                placeholder="3 Months / 12 Weeks"
                className="w-full bg-[#030914] border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none"
              />
            </div>
            <div>
              <label className="font-semibold block mb-1">Level</label>
              <input
                type="text"
                value={form.level}
                onChange={(e) => setForm({ ...form, level: e.target.value })}
                placeholder="Beginner → Intermediate"
                className="w-full bg-[#030914] border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="font-semibold block mb-1">Learning Mode</label>
            <input
              type="text"
              value={form.mode}
              onChange={(e) => setForm({ ...form, mode: e.target.value })}
              placeholder="Online + Physical Classes"
              className="w-full bg-[#030914] border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none"
            />
          </div>

          <div>
            <label className="font-semibold block mb-1">Description</label>
            <textarea
              rows={2}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="What students will learn in this course..."
              className="w-full bg-[#030914] border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none"
            />
          </div>

          <div>
            <label className="font-semibold block mb-1">Key Skills (comma separated)</label>
            <input
              type="text"
              value={form.skills}
              onChange={(e) => setForm({ ...form, skills: e.target.value })}
              placeholder="Python, n8n, LangChain, RAG"
              className="w-full bg-[#030914] border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none"
            />
          </div>

          <div className="pt-3 border-t border-slate-800 flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-medium"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl bg-gradient-to-r from-amber-400 to-yellow-400 text-slate-950 font-bold shadow-md cursor-pointer"
            >
              Add Course
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// --- 6. EDIT COURSE MODAL ---
interface EditCourseModalProps {
  isOpen: boolean;
  onClose: () => void;
  course: Course | null;
  onUpdate: (id: string, updates: Partial<Course>) => void;
}

export const EditCourseModal: React.FC<EditCourseModalProps> = ({
  isOpen,
  onClose,
  course,
  onUpdate
}) => {
  const [form, setForm] = useState({
    title: '',
    category: 'ai' as 'ai' | 'development' | 'data' | 'digital',
    duration: '',
    fee: '',
    level: '',
    mode: '',
    description: '',
    skills: ''
  });

  useEffect(() => {
    if (course) {
      setForm({
        title: course.title,
        category: course.category,
        duration: course.duration,
        fee: course.fee || String(course.feePKR || ''),
        level: course.level,
        mode: course.mode,
        description: course.description,
        skills: course.skillsList?.join(', ') || ''
      });
    }
  }, [course]);

  if (!isOpen || !course) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim()) return;

    const feeNum = parseInt(form.fee.replace(/\D/g, ''), 10) || course.feePKR || 15000;
    const computedPricing = calculateCoursePricing({
      fee: form.fee,
      feePKR: feeNum,
      duration: form.duration
    });
    onUpdate(course.id, {
      title: form.title.trim(),
      category: form.category,
      duration: form.duration,
      level: form.level,
      mode: form.mode,
      fee: computedPricing.displayFee,
      feePKR: feeNum,
      description: form.description.trim(),
      skillsList: form.skills.split(',').map(s => s.trim()).filter(Boolean)
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/85 backdrop-blur-md animate-in fade-in duration-150">
      <div className="relative w-full max-w-lg bg-[#071328] border border-cyan-500/40 rounded-3xl p-6 shadow-2xl text-left text-slate-100 max-h-[90vh] overflow-y-auto">
        <button onClick={onClose} className="absolute top-5 right-5 p-2 rounded-full text-slate-400 hover:text-white bg-slate-800">
          <X className="w-4 h-4" />
        </button>

        <div className="flex items-center gap-2 mb-1">
          <Edit3 className="w-5 h-5 text-cyan-400" />
          <h3 className="text-xl font-bold font-display text-white">Edit Course Program</h3>
        </div>
        <p className="text-xs text-slate-400">Course ID: <span className="font-mono text-cyan-300 font-bold">{course.id}</span></p>

        <form onSubmit={handleSubmit} className="mt-4 space-y-3 text-xs">
          <div>
            <label className="font-semibold block mb-1">Course Title *</label>
            <input
              required
              type="text"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="w-full bg-[#030914] border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-cyan-400"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="font-semibold block mb-1">Category</label>
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value as any })}
                className="w-full bg-[#030914] border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none"
              >
                <option value="ai">AI & Automation</option>
                <option value="development">Development</option>
                <option value="data">Data & Analytics</option>
                <option value="digital">Digital Skills</option>
              </select>
            </div>
            <div>
              <label className="font-semibold block mb-1">Monthly Fee (PKR) *</label>
              <input
                required
                type="text"
                value={form.fee}
                onChange={(e) => setForm({ ...form, fee: e.target.value })}
                className="w-full bg-[#030914] border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="font-semibold block mb-1">Duration</label>
              <input
                type="text"
                value={form.duration}
                onChange={(e) => setForm({ ...form, duration: e.target.value })}
                className="w-full bg-[#030914] border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none"
              />
            </div>
            <div>
              <label className="font-semibold block mb-1">Level</label>
              <input
                type="text"
                value={form.level}
                onChange={(e) => setForm({ ...form, level: e.target.value })}
                className="w-full bg-[#030914] border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="font-semibold block mb-1">Description</label>
            <textarea
              rows={2}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="w-full bg-[#030914] border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none"
            />
          </div>

          <div>
            <label className="font-semibold block mb-1">Skills (comma separated)</label>
            <input
              type="text"
              value={form.skills}
              onChange={(e) => setForm({ ...form, skills: e.target.value })}
              className="w-full bg-[#030914] border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none"
            />
          </div>

          <div className="pt-3 border-t border-slate-800 flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-medium"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold shadow-md cursor-pointer"
            >
              Update Course
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// --- 7. ADD INSTRUCTOR MODAL ---
interface AddInstructorModalProps {
  isOpen: boolean;
  onClose: () => void;
  courses: Course[];
  onAdd: (ins: Omit<InstructorProfile, 'id'>) => void;
}

export const AddInstructorModal: React.FC<AddInstructorModalProps> = ({
  isOpen,
  onClose,
  courses,
  onAdd
}) => {
  const [form, setForm] = useState({
    name: '',
    title: 'Senior AI / Tech Trainer',
    qualification: 'BS / MSc in Computer Science',
    phone: '0300-1234567',
    email: 'instructor@skillai.pk',
    expertise: 'Agentic AI, Python, Web Development',
    assignedCourses: [courses[0]?.title || 'AI Automation & Agentic AI'],
    bio: 'Experienced technology instructor with a strong focus on hands-on practical project training.'
  });

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) return;

    onAdd({
      name: form.name.trim(),
      title: form.title.trim(),
      qualification: form.qualification.trim(),
      phone: form.phone.trim(),
      email: form.email.trim(),
      bio: form.bio.trim(),
      expertise: form.expertise.split(',').map(s => s.trim()).filter(Boolean),
      assignedCourses: form.assignedCourses,
      status: 'Active'
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/85 backdrop-blur-md animate-in fade-in duration-150">
      <div className="relative w-full max-w-lg bg-[#071328] border border-cyan-500/40 rounded-3xl p-6 shadow-2xl text-left text-slate-100 max-h-[90vh] overflow-y-auto">
        <button onClick={onClose} className="absolute top-5 right-5 p-2 rounded-full text-slate-400 hover:text-white bg-slate-800">
          <X className="w-4 h-4" />
        </button>

        <div className="flex items-center gap-2 mb-1">
          <UserCheck className="w-5 h-5 text-cyan-400" />
          <h3 className="text-xl font-bold font-display text-white">Add Faculty / Instructor</h3>
        </div>
        <p className="text-xs text-slate-400">Add an instructor profile to be assigned to classes and courses.</p>

        <form onSubmit={handleSubmit} className="mt-4 space-y-3 text-xs">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="font-semibold block mb-1">Instructor Full Name *</label>
              <input
                required
                type="text"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="e.g. Engr. Ali Raza"
                className="w-full bg-[#030914] border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-cyan-400"
              />
            </div>
            <div>
              <label className="font-semibold block mb-1">Designation / Title *</label>
              <input
                required
                type="text"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="Senior Full Stack Mentor"
                className="w-full bg-[#030914] border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-cyan-400"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="font-semibold block mb-1">Qualification</label>
              <input
                type="text"
                value={form.qualification}
                onChange={(e) => setForm({ ...form, qualification: e.target.value })}
                placeholder="MSc IT / BS SE"
                className="w-full bg-[#030914] border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none"
              />
            </div>
            <div>
              <label className="font-semibold block mb-1">Phone Number</label>
              <input
                type="text"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                placeholder="0301-4870303"
                className="w-full bg-[#030914] border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="font-semibold block mb-1">Email</label>
            <input
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="instructor@skillai.pk"
              className="w-full bg-[#030914] border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none"
            />
          </div>

          <div>
            <label className="font-semibold block mb-1">Core Expertise (comma separated)</label>
            <input
              type="text"
              value={form.expertise}
              onChange={(e) => setForm({ ...form, expertise: e.target.value })}
              placeholder="React, Next.js, FastAPI, Node.js"
              className="w-full bg-[#030914] border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none"
            />
          </div>

          <div>
            <label className="font-semibold block mb-1">Assigned Primary Course</label>
            <select
              value={form.assignedCourses[0]}
              onChange={(e) => setForm({ ...form, assignedCourses: [e.target.value] })}
              className="w-full bg-[#030914] border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none"
            >
              {courses.map(c => (
                <option key={c.id} value={c.title}>{c.title}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="font-semibold block mb-1">Bio / Profile Summary</label>
            <textarea
              rows={2}
              value={form.bio}
              onChange={(e) => setForm({ ...form, bio: e.target.value })}
              className="w-full bg-[#030914] border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none"
            />
          </div>

          <div className="pt-3 border-t border-slate-800 flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-medium"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold shadow-md cursor-pointer"
            >
              Save Instructor
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// --- 8. EDIT INSTRUCTOR MODAL ---
interface EditInstructorModalProps {
  isOpen: boolean;
  onClose: () => void;
  instructor: InstructorProfile | null;
  courses: Course[];
  onUpdate: (id: string, updates: Partial<InstructorProfile>) => void;
}

export const EditInstructorModal: React.FC<EditInstructorModalProps> = ({
  isOpen,
  onClose,
  instructor,
  courses,
  onUpdate
}) => {
  const [form, setForm] = useState({
    name: '',
    title: '',
    qualification: '',
    phone: '',
    email: '',
    expertise: '',
    assignedCourses: [] as string[],
    bio: '',
    status: 'Active' as InstructorProfile['status']
  });

  useEffect(() => {
    if (instructor) {
      setForm({
        name: instructor.name,
        title: instructor.title,
        qualification: instructor.qualification,
        phone: instructor.phone,
        email: instructor.email,
        expertise: instructor.expertise?.join(', ') || '',
        assignedCourses: instructor.assignedCourses || [],
        bio: instructor.bio,
        status: instructor.status
      });
    }
  }, [instructor]);

  if (!isOpen || !instructor) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) return;

    onUpdate(instructor.id, {
      name: form.name.trim(),
      title: form.title.trim(),
      qualification: form.qualification.trim(),
      phone: form.phone.trim(),
      email: form.email.trim(),
      bio: form.bio.trim(),
      expertise: form.expertise.split(',').map(s => s.trim()).filter(Boolean),
      assignedCourses: form.assignedCourses,
      status: form.status
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/85 backdrop-blur-md animate-in fade-in duration-150">
      <div className="relative w-full max-w-lg bg-[#071328] border border-cyan-500/40 rounded-3xl p-6 shadow-2xl text-left text-slate-100 max-h-[90vh] overflow-y-auto">
        <button onClick={onClose} className="absolute top-5 right-5 p-2 rounded-full text-slate-400 hover:text-white bg-slate-800">
          <X className="w-4 h-4" />
        </button>

        <div className="flex items-center gap-2 mb-1">
          <Edit3 className="w-5 h-5 text-cyan-400" />
          <h3 className="text-xl font-bold font-display text-white">Edit Instructor Profile</h3>
        </div>
        <p className="text-xs text-slate-400">ID: <span className="font-mono text-cyan-300 font-bold">{instructor.id}</span></p>

        <form onSubmit={handleSubmit} className="mt-4 space-y-3 text-xs">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="font-semibold block mb-1">Instructor Full Name *</label>
              <input
                required
                type="text"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full bg-[#030914] border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-cyan-400"
              />
            </div>
            <div>
              <label className="font-semibold block mb-1">Title</label>
              <input
                type="text"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                className="w-full bg-[#030914] border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="font-semibold block mb-1">Phone</label>
              <input
                type="text"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="w-full bg-[#030914] border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none"
              />
            </div>
            <div>
              <label className="font-semibold block mb-1">Status</label>
              <select
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value as any })}
                className="w-full bg-[#030914] border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none"
              >
                <option value="Active">Active</option>
                <option value="On Leave">On Leave</option>
                <option value="Inactive">Inactive</option>
              </select>
            </div>
          </div>

          <div>
            <label className="font-semibold block mb-1">Assigned Course</label>
            <select
              value={form.assignedCourses[0] || ''}
              onChange={(e) => setForm({ ...form, assignedCourses: [e.target.value] })}
              className="w-full bg-[#030914] border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none"
            >
              {courses.map(c => (
                <option key={c.id} value={c.title}>{c.title}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="font-semibold block mb-1">Bio</label>
            <textarea
              rows={2}
              value={form.bio}
              onChange={(e) => setForm({ ...form, bio: e.target.value })}
              className="w-full bg-[#030914] border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none"
            />
          </div>

          <div className="pt-3 border-t border-slate-800 flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-medium"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold shadow-md cursor-pointer"
            >
              Save Profile
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// --- 9. ADD CLASS SESSION MODAL ---
interface AddClassSessionModalProps {
  isOpen: boolean;
  onClose: () => void;
  courses: Course[];
  instructors: InstructorProfile[];
  onAdd: (session: Omit<ScheduledClassSession, 'id'>) => void;
}

export const AddClassSessionModal: React.FC<AddClassSessionModalProps> = ({
  isOpen,
  onClose,
  courses,
  instructors,
  onAdd
}) => {
  const [form, setForm] = useState({
    courseTitle: courses[0]?.title || 'AI Automation & Agentic AI',
    topic: '',
    instructorName: instructors[0]?.name || 'Zeeshan Abdul Jabbar',
    date: 'Today, 28 Sep 2026',
    day: 'Monday',
    time: '05:00 PM – 07:00 PM',
    classroom: 'Lab 1 (Workstations 1–25)',
    zoomMeetLink: 'https://zoom.us/j/skillai-batch-live',
    mode: 'Hybrid' as 'Physical' | 'Online Live' | 'Hybrid'
  });

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.topic.trim()) return;

    onAdd({
      courseTitle: form.courseTitle,
      topic: form.topic.trim(),
      instructorName: form.instructorName,
      date: form.date,
      day: form.day,
      time: form.time,
      classroom: form.classroom,
      zoomMeetLink: form.zoomMeetLink,
      mode: form.mode,
      status: 'Scheduled'
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/85 backdrop-blur-md animate-in fade-in duration-150">
      <div className="relative w-full max-w-lg bg-[#071328] border border-cyan-500/40 rounded-3xl p-6 shadow-2xl text-left text-slate-100 max-h-[90vh] overflow-y-auto">
        <button onClick={onClose} className="absolute top-5 right-5 p-2 rounded-full text-slate-400 hover:text-white bg-slate-800">
          <X className="w-4 h-4" />
        </button>

        <div className="flex items-center gap-2 mb-1">
          <Calendar className="w-5 h-5 text-cyan-400" />
          <h3 className="text-xl font-bold font-display text-white">Schedule Class / Session</h3>
        </div>
        <p className="text-xs text-slate-400">Pushes timetable notifications to enrolled students' portals.</p>

        <form onSubmit={handleSubmit} className="mt-4 space-y-3 text-xs">
          <div>
            <label className="font-semibold block mb-1">Course *</label>
            <select
              value={form.courseTitle}
              onChange={(e) => setForm({ ...form, courseTitle: e.target.value })}
              className="w-full bg-[#030914] border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none"
            >
              {courses.map(c => (
                <option key={c.id} value={c.title}>{c.title}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="font-semibold block mb-1">Session Lecture Topic *</label>
            <input
              required
              type="text"
              value={form.topic}
              onChange={(e) => setForm({ ...form, topic: e.target.value })}
              placeholder="e.g. Building Autonomous AI Agents with LangGraph"
              className="w-full bg-[#030914] border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-cyan-400"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="font-semibold block mb-1">Instructor</label>
              <select
                value={form.instructorName}
                onChange={(e) => setForm({ ...form, instructorName: e.target.value })}
                className="w-full bg-[#030914] border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none"
              >
                {instructors.map(ins => (
                  <option key={ins.id} value={ins.name}>{ins.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="font-semibold block mb-1">Mode</label>
              <select
                value={form.mode}
                onChange={(e) => setForm({ ...form, mode: e.target.value as any })}
                className="w-full bg-[#030914] border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none"
              >
                <option value="Hybrid">Hybrid (Lab + Zoom)</option>
                <option value="Physical">Physical Campus Lab</option>
                <option value="Online Live">Online Live Zoom</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2">
            <div>
              <label className="font-semibold block mb-1">Date</label>
              <input
                type="text"
                value={form.date}
                onChange={(e) => setForm({ ...form, date: e.target.value })}
                className="w-full bg-[#030914] border border-slate-700 rounded-xl px-2 py-2 text-white focus:outline-none"
              />
            </div>
            <div>
              <label className="font-semibold block mb-1">Day</label>
              <input
                type="text"
                value={form.day}
                onChange={(e) => setForm({ ...form, day: e.target.value })}
                className="w-full bg-[#030914] border border-slate-700 rounded-xl px-2 py-2 text-white focus:outline-none"
              />
            </div>
            <div>
              <label className="font-semibold block mb-1">Time</label>
              <input
                type="text"
                value={form.time}
                onChange={(e) => setForm({ ...form, time: e.target.value })}
                className="w-full bg-[#030914] border border-slate-700 rounded-xl px-2 py-2 text-white focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="font-semibold block mb-1">Location / Lab</label>
              <input
                type="text"
                value={form.classroom}
                onChange={(e) => setForm({ ...form, classroom: e.target.value })}
                className="w-full bg-[#030914] border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none"
              />
            </div>
            <div>
              <label className="font-semibold block mb-1">Zoom Meeting Link</label>
              <input
                type="text"
                value={form.zoomMeetLink}
                onChange={(e) => setForm({ ...form, zoomMeetLink: e.target.value })}
                className="w-full bg-[#030914] border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none"
              />
            </div>
          </div>

          <div className="pt-3 border-t border-slate-800 flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-medium"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold shadow-md cursor-pointer"
            >
              Save Schedule
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// --- 10. EDIT CLASS SESSION MODAL ---
interface EditClassSessionModalProps {
  isOpen: boolean;
  onClose: () => void;
  session: ScheduledClassSession | null;
  courses: Course[];
  instructors: InstructorProfile[];
  onUpdate: (id: string, updates: Partial<ScheduledClassSession>) => void;
}

export const EditClassSessionModal: React.FC<EditClassSessionModalProps> = ({
  isOpen,
  onClose,
  session,
  courses,
  instructors,
  onUpdate
}) => {
  const [form, setForm] = useState({
    courseTitle: '',
    topic: '',
    instructorName: '',
    date: '',
    time: '',
    classroom: '',
    zoomMeetLink: '',
    mode: 'Hybrid' as ScheduledClassSession['mode'],
    status: 'Scheduled' as ScheduledClassSession['status']
  });

  useEffect(() => {
    if (session) {
      setForm({
        courseTitle: session.courseTitle,
        topic: session.topic,
        instructorName: session.instructorName,
        date: session.date,
        time: session.time,
        classroom: session.classroom,
        zoomMeetLink: session.zoomMeetLink,
        mode: session.mode,
        status: session.status
      });
    }
  }, [session]);

  if (!isOpen || !session) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.topic.trim()) return;

    onUpdate(session.id, {
      courseTitle: form.courseTitle,
      topic: form.topic.trim(),
      instructorName: form.instructorName,
      date: form.date,
      time: form.time,
      classroom: form.classroom,
      zoomMeetLink: form.zoomMeetLink,
      mode: form.mode,
      status: form.status
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/85 backdrop-blur-md animate-in fade-in duration-150">
      <div className="relative w-full max-w-lg bg-[#071328] border border-cyan-500/40 rounded-3xl p-6 shadow-2xl text-left text-slate-100 max-h-[90vh] overflow-y-auto">
        <button onClick={onClose} className="absolute top-5 right-5 p-2 rounded-full text-slate-400 hover:text-white bg-slate-800">
          <X className="w-4 h-4" />
        </button>

        <div className="flex items-center gap-2 mb-1">
          <Edit3 className="w-5 h-5 text-cyan-400" />
          <h3 className="text-xl font-bold font-display text-white">Edit Scheduled Class</h3>
        </div>
        <p className="text-xs text-slate-400">Class ID: <span className="font-mono text-cyan-300 font-bold">{session.id}</span></p>

        <form onSubmit={handleSubmit} className="mt-4 space-y-3 text-xs">
          <div>
            <label className="font-semibold block mb-1">Lecture Topic *</label>
            <input
              required
              type="text"
              value={form.topic}
              onChange={(e) => setForm({ ...form, topic: e.target.value })}
              className="w-full bg-[#030914] border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="font-semibold block mb-1">Instructor</label>
              <select
                value={form.instructorName}
                onChange={(e) => setForm({ ...form, instructorName: e.target.value })}
                className="w-full bg-[#030914] border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none"
              >
                {instructors.map(ins => (
                  <option key={ins.id} value={ins.name}>{ins.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="font-semibold block mb-1">Status</label>
              <select
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value as any })}
                className="w-full bg-[#030914] border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none"
              >
                <option value="Scheduled">Scheduled</option>
                <option value="Live Now">Live Now 🔴</option>
                <option value="Completed">Completed ✓</option>
                <option value="Cancelled">Cancelled</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="font-semibold block mb-1">Date</label>
              <input
                type="text"
                value={form.date}
                onChange={(e) => setForm({ ...form, date: e.target.value })}
                className="w-full bg-[#030914] border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none"
              />
            </div>
            <div>
              <label className="font-semibold block mb-1">Time</label>
              <input
                type="text"
                value={form.time}
                onChange={(e) => setForm({ ...form, time: e.target.value })}
                className="w-full bg-[#030914] border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="font-semibold block mb-1">Room / Lab</label>
              <input
                type="text"
                value={form.classroom}
                onChange={(e) => setForm({ ...form, classroom: e.target.value })}
                className="w-full bg-[#030914] border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none"
              />
            </div>
            <div>
              <label className="font-semibold block mb-1">Zoom Link</label>
              <input
                type="text"
                value={form.zoomMeetLink}
                onChange={(e) => setForm({ ...form, zoomMeetLink: e.target.value })}
                className="w-full bg-[#030914] border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none"
              />
            </div>
          </div>

          <div className="pt-3 border-t border-slate-800 flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-medium"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold shadow-md cursor-pointer"
            >
              Save Class
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// --- 11. CREATE ASSIGNMENT MODAL ---
interface CreateAssignmentModalProps {
  isOpen: boolean;
  onClose: () => void;
  courses: Course[];
  onAdd: (courseTitle: string, data: { title: string; dueDate: string; instructions?: string; batchTiming?: string }) => void;
}

export const CreateAssignmentModal: React.FC<CreateAssignmentModalProps> = ({
  isOpen,
  onClose,
  courses,
  onAdd
}) => {
  const [form, setForm] = useState({
    courseTitle: courses[0]?.title || COURSES[0].title,
    batchTiming: 'All Batches',
    title: '',
    dueDate: 'In 7 Days',
    instructions: 'Submit your work link or project notes via the Student Portal.'
  });

  useEffect(() => {
    if (isOpen && !form.courseTitle && courses[0]?.title) {
      setForm(prev => ({ ...prev, courseTitle: courses[0].title }));
    }
  }, [isOpen, courses, form.courseTitle]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim()) return;

    onAdd(form.courseTitle, {
      title: form.title.trim(),
      dueDate: form.dueDate.trim(),
      instructions: form.instructions.trim(),
      batchTiming: form.batchTiming
    });
    setForm(prev => ({ ...prev, title: '' }));
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/85 backdrop-blur-md animate-in fade-in duration-150">
      <div className="relative w-full max-w-md bg-[#071328] border border-cyan-500/40 rounded-3xl p-6 shadow-2xl text-left text-slate-100 max-h-[90vh] overflow-y-auto">
        <button onClick={onClose} className="absolute top-5 right-5 p-2 rounded-full text-slate-400 hover:text-white bg-slate-800">
          <X className="w-4 h-4" />
        </button>

        <h3 className="text-xl font-bold font-display text-white">Create New Assignment</h3>
        <p className="text-xs text-slate-400 mt-0.5">Posts task only to students enrolled in the selected course & batch.</p>

        <form onSubmit={handleSubmit} className="mt-4 space-y-3.5 text-xs">
          <div>
            <label className="font-semibold block mb-1">Target Course / Program *</label>
            <select
              value={form.courseTitle}
              onChange={(e) => setForm({ ...form, courseTitle: e.target.value })}
              className="w-full bg-[#030914] border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none"
            >
              {courses.map(c => (
                <option key={c.id} value={c.title}>{c.title}</option>
              ))}
              <option value="All">All Courses (Broadcast to Every Student)</option>
            </select>
          </div>

          <div>
            <label className="font-semibold block mb-1">Target Batch Timing</label>
            <select
              value={form.batchTiming}
              onChange={(e) => setForm({ ...form, batchTiming: e.target.value })}
              className="w-full bg-[#030914] border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none"
            >
              <option value="All Batches">All Batches of Selected Course</option>
              <option value="Morning (10:00 AM – 12:00 PM)">Morning (10:00 AM – 12:00 PM)</option>
              <option value="Evening (5:00 PM – 7:00 PM)">Evening (5:00 PM – 7:00 PM)</option>
              <option value="Night (7:30 PM – 9:30 PM)">Night (7:30 PM – 9:30 PM)</option>
              <option value="Weekend Special (Sat & Sun)">Weekend Special (Sat & Sun)</option>
            </select>
          </div>

          <div>
            <label className="font-semibold block mb-1">Assignment Title *</label>
            <input
              required
              type="text"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="e.g. Build AI Office Automation Sheet"
              className="w-full bg-[#030914] border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-cyan-400"
            />
          </div>

          <div>
            <label className="font-semibold block mb-1">Due Date</label>
            <input
              type="text"
              value={form.dueDate}
              onChange={(e) => setForm({ ...form, dueDate: e.target.value })}
              placeholder="e.g. Next Sunday, 5 Oct 2026"
              className="w-full bg-[#030914] border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none"
            />
          </div>

          <div>
            <label className="font-semibold block mb-1">Instructions & Rubric</label>
            <textarea
              rows={3}
              value={form.instructions}
              onChange={(e) => setForm({ ...form, instructions: e.target.value })}
              className="w-full bg-[#030914] border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none"
            />
          </div>

          <div className="pt-2">
            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold shadow-md cursor-pointer"
            >
              Post Assignment to Selected Batch
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// --- 12. EDIT FEE PACKAGE MODAL ---
interface EditFeePackageModalProps {
  isOpen: boolean;
  onClose: () => void;
  student: PortalStudent | null;
  onSave: (studentId: string, totalFee: number) => void;
}

export const EditFeePackageModal: React.FC<EditFeePackageModalProps> = ({
  isOpen,
  onClose,
  student,
  onSave
}) => {
  const [totalFee, setTotalFee] = useState('');

  useEffect(() => {
    if (student) {
      setTotalFee(String(student.feeRecord.totalFee || 15000));
    }
  }, [student]);

  if (!isOpen || !student) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const val = parseInt(totalFee, 10);
    if (isNaN(val) || val < 0) return;

    onSave(student.studentId, val);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/85 backdrop-blur-md animate-in fade-in duration-150">
      <div className="relative w-full max-w-sm bg-[#071328] border border-cyan-500/40 rounded-3xl p-6 shadow-2xl text-left text-slate-100">
        <button onClick={onClose} className="absolute top-5 right-5 p-2 rounded-full text-slate-400 hover:text-white bg-slate-800">
          <X className="w-4 h-4" />
        </button>

        <h3 className="text-lg font-bold font-display text-white">Adjust Fee Package</h3>
        <p className="text-xs text-slate-400 mt-0.5">Student: {student.name} ({student.studentId})</p>

        <form onSubmit={handleSubmit} className="mt-4 space-y-3.5 text-xs">
          <div>
            <label className="font-semibold block mb-1">Total Fee Amount (PKR)</label>
            <input
              required
              type="number"
              value={totalFee}
              onChange={(e) => setTotalFee(e.target.value)}
              className="w-full bg-[#030914] border border-slate-700 rounded-xl px-3 py-2 text-white focus:outline-none"
            />
          </div>

          <div className="p-3 rounded-xl bg-[#030914] border border-slate-800 space-y-1 text-[11px] text-slate-400">
            <div>Paid So Far: <span className="text-emerald-400 font-mono font-bold">PKR {student.feeRecord.paidAmount.toLocaleString()}</span></div>
            <div>New Balance: <span className="text-rose-400 font-mono font-bold">PKR {Math.max(0, (parseInt(totalFee, 10) || 0) - student.feeRecord.paidAmount).toLocaleString()}</span></div>
          </div>

          <div className="pt-2">
            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-gradient-to-r from-amber-400 to-yellow-400 text-slate-950 font-bold shadow-md cursor-pointer"
            >
              Save New Fee Structure
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// --- 13. CONFIRM DELETE MODAL ---
interface ConfirmDeleteModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  message: string;
  onConfirm: () => void;
  confirmText?: string;
}

export const ConfirmDeleteModal: React.FC<ConfirmDeleteModalProps> = ({
  isOpen,
  onClose,
  title,
  message,
  onConfirm,
  confirmText = 'Delete'
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/85 backdrop-blur-md animate-in fade-in duration-150">
      <div className="relative w-full max-w-sm bg-[#0a1224] border border-rose-500/40 rounded-3xl p-6 shadow-2xl text-left text-slate-100">
        <button onClick={onClose} className="absolute top-5 right-5 p-2 rounded-full text-slate-400 hover:text-white bg-slate-800">
          <X className="w-4 h-4" />
        </button>

        <div className="w-10 h-10 rounded-2xl bg-rose-500/15 border border-rose-500/30 flex items-center justify-center mb-3 text-rose-400">
          <Trash2 className="w-5 h-5" />
        </div>

        <h3 className="text-lg font-bold text-white font-display">{title}</h3>
        <p className="text-xs text-slate-300 mt-1 leading-relaxed">{message}</p>

        <div className="mt-5 flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => {
              onConfirm();
              onClose();
            }}
            className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold shadow-md cursor-pointer"
          >
            {confirmText}
          </button>
        </div>
      </div>
    </div>
  );
};

// --- 14. FREEZE STUDENT ACCOUNT MODAL ---
interface FreezeStudentModalProps {
  isOpen: boolean;
  student: PortalStudent | null;
  onClose: () => void;
  onConfirmFreeze: (studentId: string, reason: string) => void;
}

const FREEZE_PRESET_REASONS = [
  'Course Fee Unpaid / Installment Overdue',
  'Low Attendance / Continuous Absence',
  'Disciplinary / Institute Policy Violation',
  'Pending Verification Documents',
  'Student Requested Temporary Pause'
];

export const FreezeStudentModal: React.FC<FreezeStudentModalProps> = ({
  isOpen,
  student,
  onClose,
  onConfirmFreeze
}) => {
  const [selectedPreset, setSelectedPreset] = useState(FREEZE_PRESET_REASONS[0]);
  const [customReason, setCustomReason] = useState('');

  useEffect(() => {
    if (student) {
      if (student.feeRecord.remainingAmount > 0) {
        setSelectedPreset(FREEZE_PRESET_REASONS[0]);
      } else {
        setSelectedPreset(FREEZE_PRESET_REASONS[1]);
      }
      setCustomReason('');
    }
  }, [student]);

  if (!isOpen || !student) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const finalReason = customReason.trim() || selectedPreset;
    onConfirmFreeze(student.studentId, finalReason);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/85 backdrop-blur-md animate-in fade-in duration-150">
      <div className="relative w-full max-w-md bg-[#071328] border border-sky-400/40 rounded-3xl p-6 shadow-2xl text-left text-slate-100">
        <button onClick={onClose} className="absolute top-5 right-5 p-2 rounded-full text-slate-400 hover:text-white bg-slate-800 cursor-pointer">
          <X className="w-4 h-4" />
        </button>

        <div className="w-10 h-10 rounded-2xl bg-sky-500/20 border border-sky-400/40 flex items-center justify-center mb-3 text-sky-300">
          <Snowflake className="w-5 h-5" />
        </div>

        <h3 className="text-lg font-bold text-white font-display">Freeze Student Account</h3>
        <p className="text-xs text-slate-300 mt-0.5">
          Freezing <strong className="text-white">{student.name}</strong> ({student.studentId}) will immediately block their Student Portal sign-in until you unfreeze them.
        </p>

        {student.feeRecord.remainingAmount > 0 && (
          <div className="mt-3 p-2.5 rounded-xl bg-rose-950/50 border border-rose-500/35 text-[11px] text-rose-200 flex items-center justify-between">
            <span>Remaining Fee Balance:</span>
            <span className="font-mono font-bold text-rose-300">PKR {student.feeRecord.remainingAmount.toLocaleString()}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-4 space-y-3 text-xs">
          <div>
            <label className="block font-semibold text-slate-300 mb-1.5">Select Freeze Reason</label>
            <div className="space-y-1.5">
              {FREEZE_PRESET_REASONS.map((reason) => (
                <label
                  key={reason}
                  className={`flex items-center gap-2 p-2.5 rounded-xl border cursor-pointer transition-all ${
                    selectedPreset === reason && !customReason.trim()
                      ? 'bg-sky-950/60 border-sky-400/60 text-white'
                      : 'bg-[#030914] border-slate-800 text-slate-300 hover:border-slate-700'
                  }`}
                >
                  <input
                    type="radio"
                    name="freezeReason"
                    checked={selectedPreset === reason}
                    onChange={() => setSelectedPreset(reason)}
                    className="accent-sky-400"
                  />
                  <span>{reason}</span>
                </label>
              ))}
            </div>
          </div>

          <div>
            <label className="block font-semibold text-slate-300 mb-1">
              Custom Reason / Details (Optional)
            </label>
            <textarea
              rows={2}
              value={customReason}
              onChange={(e) => setCustomReason(e.target.value)}
              placeholder="Any specific note (e.g. October fee overdue by 10 days)..."
              className="w-full bg-[#030914] border border-slate-700 focus:border-sky-400 rounded-xl p-2.5 text-white focus:outline-none resize-none"
            />
          </div>

          <div className="pt-2 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-gradient-to-r from-sky-500 to-cyan-500 hover:from-sky-400 hover:to-cyan-400 text-slate-950 font-bold shadow-md flex items-center gap-1.5 cursor-pointer"
            >
              <Snowflake className="w-3.5 h-3.5" />
              <span>Freeze Student Access</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// --- 15. RESET STUDENT PASSWORD MODAL (ADMIN RECOVERY) ---
interface ResetStudentPasswordModalProps {
  isOpen: boolean;
  student: PortalStudent | null;
  onClose: () => void;
  onConfirmReset: (studentId: string, newPassword: string) => void;
}

export const ResetStudentPasswordModal: React.FC<ResetStudentPasswordModalProps> = ({
  isOpen,
  student,
  onClose,
  onConfirmReset
}) => {
  const [newPassword, setNewPassword] = useState('');
  const [copied, setCopied] = useState(false);

  const generateTempPassword = () => {
    const code = Math.floor(1000 + Math.random() * 9000);
    setNewPassword(`SKL-${code}`);
    setCopied(false);
  };

  useEffect(() => {
    if (student) {
      generateTempPassword();
    }
  }, [student]);

  if (!isOpen || !student) return null;

  const handleCopy = () => {
    if (!newPassword.trim()) return;
    navigator.clipboard?.writeText(
      `SkillAI Portal Login\nStudent ID: ${student.studentId}\nNew Password: ${newPassword.trim()}`
    );
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPassword.trim() || newPassword.trim().length < 4) return;
    onConfirmReset(student.studentId, newPassword.trim());
    onClose();
  };

  const waDigits = student.whatsapp.replace(/\D/g, '');
  const waNumber = waDigits.startsWith('0') ? `92${waDigits.slice(1)}` : waDigits;
  const waText = encodeURIComponent(
    `Assalam o Alaikum ${student.name}! Your SkillAI Student Portal password has been reset by Admin.\n\nStudent ID: ${student.studentId}\nNew Password: ${newPassword.trim()}\n\nPlease sign in and keep your credentials safe.`
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/85 backdrop-blur-md animate-in fade-in duration-150">
      <div className="relative w-full max-w-md bg-[#071328] border border-amber-400/40 rounded-3xl p-6 shadow-2xl text-left text-slate-100">
        <button onClick={onClose} className="absolute top-5 right-5 p-2 rounded-full text-slate-400 hover:text-white bg-slate-800 cursor-pointer">
          <X className="w-4 h-4" />
        </button>

        <div className="w-10 h-10 rounded-2xl bg-amber-500/20 border border-amber-400/40 flex items-center justify-center mb-3 text-amber-300">
          <KeyRound className="w-5 h-5" />
        </div>

        <h3 className="text-lg font-bold text-white font-display">Reset Student Password</h3>
        <p className="text-xs text-slate-300 mt-0.5">
          Set a new portal password for <strong className="text-white">{student.name}</strong> ({student.studentId}).
        </p>

        {student.passwordResetRequested && (
          <div className="mt-3 p-2.5 rounded-xl bg-amber-950/50 border border-amber-500/40 text-[11px] text-amber-200">
            Student requested a password reset{student.passwordResetRequestedAt ? ` at ${student.passwordResetRequestedAt}` : ''}.
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-4 space-y-3.5 text-xs">
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="font-semibold text-slate-300">New Portal Password *</label>
              <button
                type="button"
                onClick={generateTempPassword}
                className="text-[11px] text-cyan-300 hover:text-cyan-200 font-semibold inline-flex items-center gap-1 cursor-pointer"
              >
                <RefreshCw className="w-3 h-3" />
                <span>Generate Random</span>
              </button>
            </div>
            <div className="flex items-center gap-2">
              <input
                type="text"
                required
                minLength={4}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Min 4 characters"
                className="flex-1 bg-[#030914] border border-slate-700 focus:border-amber-400 rounded-xl px-3 py-2.5 text-white font-mono focus:outline-none"
              />
              <button
                type="button"
                onClick={handleCopy}
                className="px-3 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 font-semibold inline-flex items-center gap-1 cursor-pointer"
                title="Copy Credentials"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'Copied' : 'Copy'}</span>
              </button>
            </div>
          </div>

          <a
            href={`https://wa.me/${waNumber}?text=${waText}`}
            target="_blank"
            rel="noreferrer"
            className="w-full py-2.5 px-3 rounded-xl bg-emerald-950/60 hover:bg-emerald-900/60 border border-emerald-500/40 text-emerald-300 font-semibold flex items-center justify-center gap-1.5 transition-colors"
          >
            <Send className="w-3.5 h-3.5" />
            <span>Share New Password on Student WhatsApp ({student.whatsapp})</span>
          </a>

          <div className="pt-2 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-gradient-to-r from-amber-400 to-yellow-400 hover:from-amber-300 hover:to-yellow-300 text-slate-950 font-bold shadow-md flex items-center gap-1.5 cursor-pointer"
            >
              <KeyRound className="w-3.5 h-3.5" />
              <span>Save New Password</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// --- 16. ADD / EDIT BLOG POST MODAL ---
interface AddEditBlogModalProps {
  isOpen: boolean;
  blog: BlogPost | null;
  onClose: () => void;
  onSave: (data: Omit<BlogPost, 'id'>, editId?: string) => void;
}

const BLOG_CATEGORIES = [
  'AI Trends',
  'Automation',
  'Freelancing',
  'Career Guide',
  'Web Development',
  'Student Success',
  'Institute News'
];

export const AddEditBlogModal: React.FC<AddEditBlogModalProps> = ({
  isOpen,
  blog,
  onClose,
  onSave
}) => {
  const todayLabel = new Date().toLocaleDateString('en-US', {
    month: 'short',
    day: '2-digit',
    year: 'numeric'
  });

  const [form, setForm] = useState({
    title: '',
    category: 'AI Trends',
    date: todayLabel,
    readTime: '4 min read',
    imageUrl: '',
    summary: '',
    contentText: ''
  });
  const [imageUploadError, setImageUploadError] = useState('');

  useEffect(() => {
    setImageUploadError('');
    if (blog) {
      setForm({
        title: blog.title,
        category: blog.category,
        date: blog.date,
        readTime: blog.readTime,
        imageUrl: blog.imageUrl || '',
        summary: blog.summary,
        contentText: blog.content.join('\n\n')
      });
    } else {
      setForm({
        title: '',
        category: 'AI Trends',
        date: todayLabel,
        readTime: '4 min read',
        imageUrl: '',
        summary: '',
        contentText: ''
      });
    }
  }, [blog, isOpen]);

  if (!isOpen) return null;

  const handleBlogImageUpload = (file: File) => {
    setImageUploadError('');
    if (!file.type.startsWith('image/')) {
      setImageUploadError('Please select a valid image file (PNG, JPG, WebP).');
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setImageUploadError('Image file is too large (max 10MB).');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const rawUrl = typeof reader.result === 'string' ? reader.result : '';
      if (!rawUrl) return;

      // Keep small images directly; resize larger uploads to avoid browser storage limits
      if (file.size <= 400 * 1024) {
        setForm((prev) => ({ ...prev, imageUrl: rawUrl }));
        return;
      }

      const img = new Image();
      img.onload = () => {
        const maxWidth = 1000;
        const scale = img.width > maxWidth ? maxWidth / img.width : 1;
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          setForm((prev) => ({ ...prev, imageUrl: rawUrl }));
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        const compressed = canvas.toDataURL('image/jpeg', 0.82);
        setForm((prev) => ({ ...prev, imageUrl: compressed }));
      };
      img.onerror = () => {
        setImageUploadError('Could not process this image file. Try another image or paste an image URL.');
      };
      img.src = rawUrl;
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim() || !form.summary.trim()) return;

    const contentParagraphs = form.contentText
      .split(/\n{2,}/)
      .map((p) => p.trim())
      .filter(Boolean);

    onSave(
      {
        title: form.title.trim(),
        category: form.category.trim() || 'AI Trends',
        date: form.date.trim() || todayLabel,
        readTime: form.readTime.trim() || '4 min read',
        imageUrl: form.imageUrl.trim() || undefined,
        summary: form.summary.trim(),
        content: contentParagraphs.length > 0 ? contentParagraphs : [form.summary.trim()]
      },
      blog?.id
    );
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/85 backdrop-blur-md animate-in fade-in duration-150">
      <div className="relative w-full max-w-2xl bg-[#071328] border border-cyan-500/40 rounded-3xl p-6 shadow-2xl text-left text-slate-100 max-h-[90vh] overflow-y-auto">
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-2 rounded-full text-slate-400 hover:text-white bg-slate-800 cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="flex items-center gap-2 mb-1">
          <BookOpen className="w-5 h-5 text-cyan-400" />
          <h3 className="text-xl font-bold font-display text-white">
            {blog ? 'Update Blog Article' : 'Publish New Blog Article'}
          </h3>
        </div>
        <p className="text-xs text-slate-400">
          {blog
            ? 'Changes immediately sync to the AI Knowledge Hub blog section on the website.'
            : 'Create a new article for the AI Knowledge Hub on the website.'}
        </p>

        <form onSubmit={handleSubmit} className="mt-4 space-y-3.5 text-xs">
          <div>
            <label className="font-semibold text-slate-300 block mb-1">Article Title *</label>
            <input
              required
              type="text"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="e.g. How Agentic AI Workflows Save 20+ Hours Per Week"
              className="w-full bg-[#030914] border border-slate-700 focus:border-cyan-400 rounded-xl px-3 py-2.5 text-white focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="font-semibold text-slate-300 block mb-1">Category *</label>
              <select
                value={BLOG_CATEGORIES.includes(form.category) ? form.category : '__custom__'}
                onChange={(e) => {
                  if (e.target.value !== '__custom__') {
                    setForm({ ...form, category: e.target.value });
                  }
                }}
                className="w-full bg-[#030914] border border-slate-700 focus:border-cyan-400 rounded-xl px-3 py-2 text-white focus:outline-none"
              >
                {BLOG_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
                {!BLOG_CATEGORIES.includes(form.category) && (
                  <option value="__custom__">{form.category}</option>
                )}
              </select>
            </div>
            <div>
              <label className="font-semibold text-slate-300 block mb-1">Publish Date</label>
              <input
                type="text"
                value={form.date}
                onChange={(e) => setForm({ ...form, date: e.target.value })}
                placeholder="Nov 22, 2026"
                className="w-full bg-[#030914] border border-slate-700 focus:border-cyan-400 rounded-xl px-3 py-2 text-white focus:outline-none"
              />
            </div>
            <div>
              <label className="font-semibold text-slate-300 block mb-1">Read Time</label>
              <input
                type="text"
                value={form.readTime}
                onChange={(e) => setForm({ ...form, readTime: e.target.value })}
                placeholder="4 min read"
                className="w-full bg-[#030914] border border-slate-700 focus:border-cyan-400 rounded-xl px-3 py-2 text-white focus:outline-none"
              />
            </div>
          </div>

          {/* Blog Cover Image URL or File Upload */}
          <div className="p-3.5 rounded-2xl bg-[#030914] border border-slate-800 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <label className="font-semibold text-slate-300 flex items-center gap-1.5">
                <ImageIcon className="w-3.5 h-3.5 text-cyan-400" />
                <span>Blog Cover Image (Optional)</span>
              </label>
              <span className="text-[10px] text-cyan-300 font-mono">Exact 16:9 (1280×720 or 1920×1080)</span>
            </div>

            <div className="flex flex-col sm:flex-row gap-2">
              <input
                type="text"
                value={form.imageUrl}
                onChange={(e) => {
                  setImageUploadError('');
                  setForm({ ...form, imageUrl: e.target.value });
                }}
                placeholder="Paste image URL (https://...) or upload from device"
                className="flex-1 bg-[#061226] border border-slate-700 focus:border-cyan-400 rounded-xl px-3 py-2 text-white focus:outline-none"
              />
              <label className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-cyan-300 font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer shrink-0">
                <Upload className="w-3.5 h-3.5" />
                <span>Upload Image</span>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) handleBlogImageUpload(f);
                    e.target.value = '';
                  }}
                />
              </label>
            </div>

            {imageUploadError && (
              <p className="text-[11px] text-rose-400 flex items-center gap-1">
                <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                <span>{imageUploadError}</span>
              </p>
            )}

            {form.imageUrl && (
              <div className="relative w-full aspect-video rounded-xl overflow-hidden border border-cyan-500/30 bg-[#061226]">
                <img
                  src={form.imageUrl}
                  alt="Blog Cover Preview"
                  className="w-full h-full object-cover"
                  onError={() => setImageUploadError('Could not load image preview from this URL.')}
                />
                <button
                  type="button"
                  onClick={() => {
                    setImageUploadError('');
                    setForm({ ...form, imageUrl: '' });
                  }}
                  className="absolute top-2 right-2 px-2.5 py-1 rounded-lg bg-rose-950/90 hover:bg-rose-900 border border-rose-500/40 text-rose-200 text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer"
                >
                  <Trash2 className="w-3 h-3" />
                  <span>Remove Image</span>
                </button>
              </div>
            )}
          </div>

          <div>
            <label className="font-semibold text-slate-300 block mb-1">Short Summary *</label>
            <input
              required
              type="text"
              value={form.summary}
              onChange={(e) => setForm({ ...form, summary: e.target.value })}
              placeholder="Brief 1-2 line overview of the article..."
              className="w-full bg-[#030914] border border-slate-700 focus:border-cyan-400 rounded-xl px-3 py-2.5 text-white focus:outline-none"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="font-semibold text-slate-300">Full Article Content *</label>
              <span className="text-[10px] text-slate-400">Separate paragraphs with a blank line</span>
            </div>
            <textarea
              required
              rows={5}
              value={form.contentText}
              onChange={(e) => setForm({ ...form, contentText: e.target.value })}
              placeholder="Write first paragraph here...&#10;&#10;Write second paragraph here..."
              className="w-full bg-[#030914] border border-slate-700 focus:border-cyan-400 rounded-xl p-3 text-white focus:outline-none leading-relaxed"
            />
          </div>

          <div className="pt-2 border-t border-slate-800 flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl bg-gradient-to-r from-amber-400 to-yellow-400 hover:from-amber-300 hover:to-yellow-300 text-slate-950 font-bold shadow-md cursor-pointer"
            >
              {blog ? 'Update Blog Article' : 'Publish Blog Article'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
