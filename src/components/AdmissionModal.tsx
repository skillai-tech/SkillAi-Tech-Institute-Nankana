import { useState, useEffect, useRef } from 'react';
import {
  X,
  Clock,
  Send,
  Sparkles,
  MessageCircle,
  ArrowRight,
  ArrowLeft,
  UserCheck,
  Lock,
  Upload,
  Copy,
  Check,
  CreditCard,
  Mail,
  FileImage,
  FileText,
  ExternalLink,
  ShieldCheck
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { COURSES, INSTITUTE_INFO } from '../data/instituteData';
import { portalStore } from '../services/portalStore';
import { adminStore } from '../services/adminStore';
import { validatePasswordStrength, sanitizeReceiptUrl, sanitizeExternalUrl } from '../services/securityService';
import { trackAnalyticsEvent } from '../services/analyticsService';
import { calculateCoursePricing } from '../services/feeCalculator';
import { Course, FeePaymentProof, PortalStudent } from '../types';

interface AdmissionModalProps {
  isOpen: boolean;
  onClose: () => void;
  preSelectedCourse?: string;
  onOpenStudentPortal?: (studentId?: string) => void;
}

type ModalStep = 'details' | 'payment' | 'submitted';

interface EmailDeliveryResult {
  checked: boolean;
  delivered: boolean;
  studentEmailSent: boolean;
  adminEmailSent: boolean;
  adminTarget: string;
  sheetsSynced?: boolean;
  driveReceiptUrl?: string;
  receiptFolderPath?: string;
  receiptNumber?: string;
  whatsappSent?: boolean;
  whatsappReason?: string;
  whatsappError?: string;
  receiptFetchedFromDrive?: boolean;
  emailErrorReason?: string;
}

function getTodayIsoDate(): string {
  return new Date().toISOString().split('T')[0];
}

async function processReceiptFile(file: File): Promise<{ dataUrl: string; mimeType: string }> {
  const lowerName = file.name.toLowerCase();
  const isPdf = file.type === 'application/pdf' || lowerName.endsWith('.pdf');
  const isJpg = file.type === 'image/jpeg' || file.type === 'image/jpg' || lowerName.endsWith('.jpg') || lowerName.endsWith('.jpeg');
  const isPng = file.type === 'image/png' || lowerName.endsWith('.png');

  if (!isPdf && !isJpg && !isPng) {
    throw new Error('Please upload a JPG, PNG, or PDF fee payment receipt.');
  }

  if (file.size > 4.5 * 1024 * 1024) {
    throw new Error('Receipt file must be smaller than 4.5 MB.');
  }

  if (isPdf) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error('Could not read the selected PDF file.'));
      reader.onload = () => {
        const rawUrl = typeof reader.result === 'string' ? reader.result : '';
        const safeUrl = sanitizeReceiptUrl(rawUrl);
        if (!safeUrl || !safeUrl.startsWith('data:application/pdf;base64,')) {
          reject(new Error('Invalid PDF receipt file.'));
          return;
        }
        resolve({ dataUrl: safeUrl, mimeType: 'application/pdf' });
      };
      reader.readAsDataURL(file);
    });
  }

  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read the selected slip file.'));
    reader.onload = () => {
      const rawUrl = typeof reader.result === 'string' ? reader.result : '';
      const img = new Image();
      img.onerror = () => reject(new Error('Invalid image file. Please select a valid JPG or PNG payment receipt.'));
      img.onload = () => {
        const maxDim = 1100;
        let width = img.width;
        let height = img.height;
        if (width > maxDim || height > maxDim) {
          if (width >= height) {
            height = Math.round((height * maxDim) / width);
            width = maxDim;
          } else {
            width = Math.round((width * maxDim) / height);
            height = maxDim;
          }
        }
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, width);
        canvas.height = Math.max(1, height);
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Unable to process receipt image in browser.'));
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        const targetMime = isPng ? 'image/png' : 'image/jpeg';
        const compressed = isPng ? canvas.toDataURL('image/png') : canvas.toDataURL('image/jpeg', 0.85);
        const safeUrl = sanitizeReceiptUrl(compressed);
        if (!safeUrl) {
          reject(new Error('Unsupported receipt format.'));
          return;
        }
        resolve({ dataUrl: safeUrl, mimeType: targetMime });
      };
      img.src = rawUrl;
    };
    reader.readAsDataURL(file);
  });
}

export default function AdmissionModal({
  isOpen,
  onClose,
  preSelectedCourse = '',
  onOpenStudentPortal
}: AdmissionModalProps) {
  const [availableCourses, setAvailableCourses] = useState<Course[]>(() => {
    const live = adminStore.getCourses();
    return live.length > 0 ? live : COURSES;
  });

  const [step, setStep] = useState<ModalStep>('details');
  const [formData, setFormData] = useState({
    fullName: '',
    fatherName: '',
    whatsappNumber: '',
    email: '',
    age: '20',
    city: 'Nankana Sahib',
    education: 'Intermediate / F.Sc / ICS',
    course: preSelectedCourse || COURSES[0].title,
    mode: 'Physical Campus (Nankana)',
    timing: 'Evening (5:00 PM – 7:00 PM)',
    referralSource: 'Social Media (Facebook / Instagram)',
    password: ''
  });

  const [paymentData, setPaymentData] = useState({
    method: 'JazzCash',
    paidAmount: '',
    transactionId: '',
    senderAccount: '',
    paymentDate: getTodayIsoDate(),
    slipImageDataUrl: '',
    slipFileName: '',
    receiptMimeType: '',
    notes: ''
  });

  const [loading, setLoading] = useState(false);
  const [appId, setAppId] = useState('');
  const [enrolledStudent, setEnrolledStudent] = useState<PortalStudent | null>(null);
  const [passwordError, setPasswordError] = useState('');
  const [paymentError, setPaymentError] = useState('');
  const [copiedAccount, setCopiedAccount] = useState<string | null>(null);
  const [emailStatus, setEmailStatus] = useState<EmailDeliveryResult>({
    checked: false,
    delivered: false,
    studentEmailSent: false,
    adminEmailSent: false,
    adminTarget: 'skillaitechinstitute@gmail.com',
    sheetsSynced: false,
    driveReceiptUrl: '',
    receiptFolderPath: ''
  });

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const formOpenedAtRef = useRef<number>(Date.now());
  const [companyWebsite, setCompanyWebsite] = useState('');

  const selectedCourseObj =
    availableCourses.find((c) => c.title === formData.course) || availableCourses[0] || COURSES[0];

  useEffect(() => {
    if (!isOpen) return;
    formOpenedAtRef.current = Date.now();
    setCompanyWebsite('');
    trackAnalyticsEvent('admission_started', { course: preSelectedCourse || formData.course });
    const live = adminStore.getCourses();
    const list = live.length > 0 ? live : COURSES;
    setAvailableCourses(list);
    setStep('details');
    setPasswordError('');
    setPaymentError('');

    const targetCourseTitle =
      preSelectedCourse ||
      (list.some((c) => c.title === formData.course) ? formData.course : list[0]?.title || COURSES[0].title);

    setFormData((prev) => ({ ...prev, course: targetCourseTitle }));
    setPaymentData((prev) => ({
      ...prev,
      paidAmount: '',
      paymentDate: getTodayIsoDate()
    }));
  }, [isOpen, preSelectedCourse]);

  if (!isOpen) return null;

  const handleCopyAccount = (key: string, text: string) => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(text).catch(() => {});
    }
    setCopiedAccount(key);
    setTimeout(() => setCopiedAccount(null), 1800);
  };

  const handleDetailsNext = (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordError('');

    if (companyWebsite.trim().length > 0) {
      setPasswordError('Automated spam submission blocked.');
      return;
    }

    const phoneDigits = formData.whatsappNumber.replace(/\D/g, '');
    if (formData.fullName.trim().length < 2 || formData.fatherName.trim().length < 2) {
      setPasswordError('Please enter valid full name and father name.');
      return;
    }
    if (phoneDigits.length < 10 || phoneDigits.length > 15) {
      setPasswordError('Please enter a valid 10–15 digit WhatsApp / mobile number (e.g. 0301-1234567).');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(formData.email.trim())) {
      setPasswordError('Please enter a valid email address.');
      return;
    }
    if (formData.city.trim().length < 2) {
      setPasswordError('Please enter your city name.');
      return;
    }

    const strength = validatePasswordStrength(formData.password, 6);
    if (!strength.ok) {
      setPasswordError(strength.error || 'Password must be at least 6 characters with letters and numbers.');
      return;
    }

    const dupCheck = portalStore.findDuplicateAdmission(
      formData.email,
      formData.whatsappNumber,
      formData.course,
      ''
    );
    if (dupCheck.duplicate) {
      setPasswordError(dupCheck.reason || 'An admission for this student and course already exists.');
      return;
    }

    setStep('payment');
  };

  const handleCourseChange = (newCourseTitle: string) => {
    setFormData((prev) => ({ ...prev, course: newCourseTitle }));
    setPaymentData((prev) => ({ ...prev, paidAmount: '' }));
  };

  const handleSlipUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    setPaymentError('');
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const processed = await processReceiptFile(file);
      setPaymentData((prev) => ({
        ...prev,
        slipImageDataUrl: processed.dataUrl,
        slipFileName: file.name,
        receiptMimeType: processed.mimeType
      }));
    } catch (err) {
      setPaymentError(err instanceof Error ? err.message : 'Unable to attach fee receipt.');
    }
  };

  const coursePricing = calculateCoursePricing(selectedCourseObj);
  const totalCourseFee = coursePricing.totalFee;
  const parsedPaidAmount = Math.max(0, Math.round(Number(paymentData.paidAmount) || 0));
  const computedRemainingFee = Math.max(0, totalCourseFee - parsedPaidAmount);

  const handleFinalSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;
    setPaymentError('');

    const paidAmountNum = Math.round(Number(paymentData.paidAmount) || 0);
    if (!paymentData.paidAmount.trim() || !Number.isFinite(paidAmountNum) || paidAmountNum <= 0 || paidAmountNum > 500000) {
      setPaymentError('Please enter the exact amount you paid in PKR (greater than 0).');
      return;
    }
    if (totalCourseFee > 0 && paidAmountNum > totalCourseFee) {
      setPaymentError(`Paid Amount (PKR ${paidAmountNum.toLocaleString()}) cannot exceed Total Course Fee (PKR ${totalCourseFee.toLocaleString()}).`);
      return;
    }
    if (!/^[a-zA-Z0-9._-]{3,80}$/.test(paymentData.transactionId.trim())) {
      setPaymentError('Please enter a valid alphanumeric Payment / Transaction ID (TID) (minimum 3 characters).');
      return;
    }
    if (!paymentData.slipImageDataUrl) {
      setPaymentError('Please upload your fee payment receipt (JPG, PNG, or PDF) for verification.');
      return;
    }

    // Client-side duplicate check against portal & admin application records
    const localDup = portalStore.findDuplicateAdmission(
      formData.email,
      formData.whatsappNumber,
      formData.course,
      paymentData.transactionId
    );
    if (localDup.duplicate) {
      setPaymentError(localDup.reason || 'Duplicate admission submission detected.');
      return;
    }

    const appDup = adminStore.getApplications().find((a) => {
      const existingTid = (a.paymentProof?.transactionId || '').trim().toLowerCase();
      const sameTid = existingTid && existingTid === paymentData.transactionId.trim().toLowerCase();
      const sameStudentCourse =
        (a.email.trim().toLowerCase() === formData.email.trim().toLowerCase() ||
          a.whatsapp.replace(/\D/g, '') === formData.whatsappNumber.replace(/\D/g, '')) &&
        a.course.trim().toLowerCase() === formData.course.trim().toLowerCase();
      return sameTid || sameStudentCourse;
    });
    if (appDup) {
      setPaymentError(
        `Duplicate submission blocked: A matching admission/payment record already exists (${appDup.studentId || appDup.id}).`
      );
      return;
    }

    setLoading(true);

    const remainingFee = Math.max(0, totalCourseFee - paidAmountNum);
    const proofPayload: FeePaymentProof = {
      method: paymentData.method,
      totalFee: totalCourseFee,
      paidAmount: paidAmountNum,
      remainingFee,
      transactionId: paymentData.transactionId.trim(),
      senderAccount: paymentData.senderAccount.trim(),
      paymentDate: paymentData.paymentDate || getTodayIsoDate(),
      slipImageDataUrl: paymentData.slipImageDataUrl,
      slipFileName: paymentData.slipFileName || 'fee-receipt.jpg',
      receiptMimeType: paymentData.receiptMimeType || 'image/jpeg',
      verificationStatus: 'Pending Verification',
      notes: paymentData.notes.trim()
    };

    try {
      const resp = await fetch('/api/admissions/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName: formData.fullName.trim(),
          fatherName: formData.fatherName.trim(),
          whatsappNumber: formData.whatsappNumber.trim(),
          email: formData.email.trim(),
          city: formData.city.trim(),
          education: formData.education,
          course: formData.course,
          duration: selectedCourseObj.duration,
          monthlyFee: coursePricing.isPerMonth ? coursePricing.unitFee : 0,
          mode: formData.mode,
          timing: formData.timing,
          referralSource: formData.referralSource,
          portalUrl: `${window.location.origin}/#portal`,
          portalPassword: formData.password.trim(),
          totalFee: totalCourseFee,
          clientMaxStudentNumber: portalStore.getMaxStuNumber(),
          companyWebsite,
          formOpenedAt: formOpenedAtRef.current,
          paymentProof: proofPayload
        })
      });

      const json = await resp.json().catch(() => ({}));
      if (!resp.ok || json?.ok !== true) {
        setPaymentError(
          json?.error || 'Could not submit your admission right now. Please verify your details and try again.'
        );
        setLoading(false);
        return;
      }

      trackAnalyticsEvent('admission_submitted', {
        course: formData.course,
        method: paymentData.method,
        paidAmount: paidAmountNum
      });

      const generatedStudentId: string = json.studentId;
      const driveReceiptUrl = sanitizeExternalUrl(json.driveReceiptUrl, '');
      const finalProof: FeePaymentProof = {
        ...proofPayload,
        totalFee: typeof json.totalFee === 'number' ? json.totalFee : totalCourseFee,
        paidAmount: typeof json.paidAmount === 'number' ? json.paidAmount : paidAmountNum,
        remainingFee: typeof json.remainingFee === 'number' ? json.remainingFee : remainingFee,
        driveReceiptUrl: driveReceiptUrl !== '#' ? driveReceiptUrl : '',
        receiptFolderPath: typeof json.receiptFolderPath === 'string' ? json.receiptFolderPath : '',
        verificationStatus: 'Pending Verification'
      };

      const newStudent = portalStore.enrollStudentFromAdmission(
        {
          fullName: formData.fullName,
          fatherName: formData.fatherName,
          whatsappNumber: formData.whatsappNumber,
          email: formData.email,
          city: formData.city,
          education: formData.education,
          course: formData.course,
          mode: formData.mode,
          timing: formData.timing,
          password: formData.password.trim(),
          paymentProof: finalProof
        },
        { autoApprove: false, preferredStudentId: generatedStudentId }
      );

      setEnrolledStudent(newStudent);
      setAppId(newStudent.studentId);

      adminStore.addApplication({
        fullName: formData.fullName,
        fatherName: formData.fatherName,
        whatsapp: formData.whatsappNumber,
        email: formData.email.trim(),
        city: formData.city,
        education: formData.education,
        course: formData.course,
        mode: formData.mode,
        timing: formData.timing,
        referralSource: formData.referralSource,
        status: 'Pending Approval',
        studentId: newStudent.studentId,
        paymentProof: finalProof,
        notes: `Fee Proof Submitted (Total: PKR ${totalCourseFee.toLocaleString()} · Paid: PKR ${paidAmountNum.toLocaleString()} · Remaining: PKR ${remainingFee.toLocaleString()} · ${finalProof.method} · TID: ${finalProof.transactionId}). Pending Verification.`
      });

      setEmailStatus({
        checked: true,
        delivered: Boolean(json?.delivered),
        studentEmailSent: Boolean(json?.studentEmailSent),
        adminEmailSent: Boolean(json?.adminEmailSent),
        adminTarget: json?.adminTarget || 'skillaitechinstitute@gmail.com',
        sheetsSynced: Boolean(json?.sheetsSynced),
        driveReceiptUrl: finalProof.driveReceiptUrl,
        receiptFolderPath: finalProof.receiptFolderPath,
        receiptNumber: typeof json?.receiptNumber === 'string' ? json.receiptNumber : '',
        whatsappSent: Boolean(json?.whatsappSent),
        whatsappReason: typeof json?.whatsappReason === 'string' ? json.whatsappReason : '',
        whatsappError: typeof json?.whatsappError === 'string' ? json.whatsappError : '',
        receiptFetchedFromDrive: Boolean(json?.receiptFetchedFromDrive),
        emailErrorReason: typeof json?.emailErrorReason === 'string' ? json.emailErrorReason : ''
      });

      setLoading(false);
      setStep('submitted');
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 }
      });
    } catch {
      setPaymentError('Network error while submitting admission. Please check your connection and try again.');
      setLoading(false);
    }
  };

  const getWhatsAppMessageUrl = () => {
    const text = encodeURIComponent(
      `*SkillAI Admission & Fee Proof (Pending Verification)*\n` +
      `*Student ID:* ${appId}\n` +
      `*Student Name:* ${formData.fullName}\n` +
      `*Course:* ${formData.course} (${selectedCourseObj.duration})\n` +
      `*Total Course Fee:* PKR ${totalCourseFee.toLocaleString()}\n` +
      `*Paid Amount:* PKR ${parsedPaidAmount.toLocaleString()}\n` +
      `*Remaining Balance:* PKR ${computedRemainingFee.toLocaleString()}\n` +
      `*Method:* ${paymentData.method}\n` +
      `*Payment / TID:* ${paymentData.transactionId}\n` +
      `*WhatsApp:* ${formData.whatsappNumber}\n` +
      `*Email:* ${formData.email}`
    );
    return `https://wa.me/923014870303?text=${text}`;
  };

  const getAdminMailtoUrl = () => {
    const subject = encodeURIComponent(
      `New Admission & Fee Proof Follow-Up (${formData.fullName} · ${appId})`
    );
    const body = encodeURIComponent(
      `Assalam o Alaikum SkillAI Admin,\n\n` +
      `New admission submitted with fee payment proof — please verify and approve Student Portal access:\n` +
      `Student ID: ${appId}\n` +
      `Name: ${formData.fullName}\n` +
      `Father's Name: ${formData.fatherName}\n` +
      `Course: ${formData.course} (${selectedCourseObj.duration})\n` +
      `WhatsApp: ${formData.whatsappNumber}\n` +
      `Email: ${formData.email}\n` +
      `Total Course Fee: PKR ${totalCourseFee.toLocaleString()}\n` +
      `Paid Amount: PKR ${parsedPaidAmount.toLocaleString()}\n` +
      `Remaining Balance: PKR ${computedRemainingFee.toLocaleString()}\n` +
      `Payment Method: ${paymentData.method}\n` +
      `Transaction ID (TID): ${paymentData.transactionId}\n` +
      `Payment Date: ${paymentData.paymentDate}`
    );
    return `mailto:skillaitechinstitute@gmail.com?subject=${subject}&body=${body}`;
  };

  const handleOpenPortalFromModal = () => {
    if (onOpenStudentPortal && enrolledStudent) {
      onClose();
      onOpenStudentPortal(enrolledStudent.studentId);
    } else {
      resetAndClose();
    }
  };

  const resetAndClose = () => {
    setStep('details');
    setPaymentError('');
    setPasswordError('');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/85 backdrop-blur-md animate-in fade-in duration-200">
      <div
        className="relative w-full max-w-2xl max-h-[92vh] overflow-y-auto bg-[#071328] border border-cyan-500/30 rounded-3xl p-6 sm:p-8 text-slate-100 shadow-2xl text-left"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={resetAndClose}
          aria-label="Close modal"
          className="absolute top-5 right-5 p-2 rounded-full text-slate-400 hover:text-white bg-slate-800/60 hover:bg-slate-700 transition-colors z-10 cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Progress Indicator for 2-Step Application */}
        {step !== 'submitted' && (
          <div className="flex items-center gap-3 mb-5 pr-10 text-xs">
            <div className={`flex items-center gap-1.5 font-semibold ${step === 'details' ? 'text-cyan-300' : 'text-emerald-400'}`}>
              <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[11px] font-bold ${step === 'details' ? 'bg-cyan-500 text-slate-950' : 'bg-emerald-500 text-slate-950'}`}>
                1
              </span>
              <span>Student Details</span>
            </div>
            <div className="h-px flex-1 bg-slate-800" />
            <div className={`flex items-center gap-1.5 font-semibold ${step === 'payment' ? 'text-amber-300' : 'text-slate-400'}`}>
              <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[11px] font-bold ${step === 'payment' ? 'bg-amber-400 text-slate-950' : 'bg-slate-800 text-slate-300'}`}>
                2
              </span>
              <span>Fee Payment &amp; Slip Proof</span>
            </div>
          </div>
        )}

        {/* STEP 1: STUDENT ADMISSION DETAILS */}
        {step === 'details' && (
          <div>
            <div className="space-y-1.5 pr-8">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-cyan-400">
                Admissions Open 2026 · Step 1 of 2
              </p>
              <h3 className="text-2xl sm:text-3xl font-extrabold text-white font-display">
                Online Admission Application
              </h3>
              <p className="text-xs sm:text-sm text-slate-300">
                Fill in your admission details first. Next, you will submit your fee payment ID &amp; paid slip screenshot for instant verification.
              </p>
            </div>

            <form onSubmit={handleDetailsNext} className="mt-5 space-y-4">
              {/* Honeypot Anti-Spam Field */}
              <div className="sr-only" aria-hidden="true">
                <label htmlFor="skillai-hp-website">Company Website</label>
                <input
                  id="skillai-hp-website"
                  type="text"
                  name="companyWebsite"
                  tabIndex={-1}
                  autoComplete="off"
                  value={companyWebsite}
                  onChange={(e) => setCompanyWebsite(e.target.value)}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Student Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.fullName}
                    onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                    placeholder="e.g. Muhammad Ali"
                    className="w-full bg-[#030914] border border-slate-700 focus:border-cyan-400 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Father's Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.fatherName}
                    onChange={(e) => setFormData({ ...formData, fatherName: e.target.value })}
                    placeholder="e.g. Tariq Mehmood"
                    className="w-full bg-[#030914] border border-slate-700 focus:border-cyan-400 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none transition-colors"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    WhatsApp Number *
                  </label>
                  <input
                    type="tel"
                    required
                    value={formData.whatsappNumber}
                    onChange={(e) => setFormData({ ...formData, whatsappNumber: e.target.value })}
                    placeholder="0301-1234567"
                    className="w-full bg-[#030914] border border-slate-700 focus:border-cyan-400 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Email Address * <span className="text-[10px] font-normal text-cyan-300">(For Portal Access Email)</span>
                  </label>
                  <input
                    type="email"
                    required
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder="student@gmail.com"
                    className="w-full bg-[#030914] border border-slate-700 focus:border-cyan-400 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none transition-colors"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Age</label>
                  <input
                    type="number"
                    min="8"
                    max="65"
                    value={formData.age}
                    onChange={(e) => setFormData({ ...formData, age: e.target.value })}
                    className="w-full bg-[#030914] border border-slate-700 focus:border-cyan-400 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    City / Domicile *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.city}
                    onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                    placeholder="e.g. Nankana Sahib, Lahore"
                    className="w-full bg-[#030914] border border-slate-700 focus:border-cyan-400 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Education Level
                  </label>
                  <select
                    value={formData.education}
                    onChange={(e) => setFormData({ ...formData, education: e.target.value })}
                    className="w-full bg-[#030914] border border-slate-700 focus:border-cyan-400 rounded-xl px-2.5 py-2.5 text-xs text-white focus:outline-none"
                  >
                    <option value="School Student (Class 3 - 10)">School Student (Class 3 - 10)</option>
                    <option value="Matriculation">Matriculation</option>
                    <option value="Intermediate / F.Sc / ICS">Intermediate / F.Sc / ICS</option>
                    <option value="BS / Graduation">BS / Graduation</option>
                    <option value="Masters / M.Sc">Masters / M.Sc</option>
                    <option value="Professional / Freelancer">Professional / Freelancer</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Select Program *
                </label>
                <select
                  value={formData.course}
                  onChange={(e) => handleCourseChange(e.target.value)}
                  className="w-full bg-[#030914] border border-slate-700 focus:border-cyan-400 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none"
                >
                  {availableCourses.map((c) => {
                    const p = calculateCoursePricing(c);
                    return (
                      <option key={c.id} value={c.title}>
                        {c.title} — {c.duration} ({p.displayFee} · Total: PKR {p.totalFee.toLocaleString()})
                      </option>
                    );
                  })}
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Learning Mode *
                  </label>
                  <select
                    value={formData.mode}
                    onChange={(e) => setFormData({ ...formData, mode: e.target.value })}
                    className="w-full bg-[#030914] border border-slate-700 focus:border-cyan-400 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none"
                  >
                    <option value="Physical Campus (Nankana)">
                      Physical Campus (Y/272 Housing Colony, Nankana)
                    </option>
                    <option value="Online Live (Zoom / Portal)">
                      Online Live (Interactive Zoom + LMS Portal)
                    </option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Preferred Timing *
                  </label>
                  <select
                    value={formData.timing}
                    onChange={(e) => setFormData({ ...formData, timing: e.target.value })}
                    className="w-full bg-[#030914] border border-slate-700 focus:border-cyan-400 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none"
                  >
                    <option value="Evening (5:00 PM – 7:00 PM)">Evening (5:00 PM – 7:00 PM)</option>
                    <option value="Night (7:30 PM – 9:30 PM)">Night (7:30 PM – 9:30 PM)</option>
                    <option value="Morning (10:00 AM – 12:00 PM)">Morning (10:00 AM – 12:00 PM)</option>
                    <option value="Weekend Special (Sat & Sun)">Weekend Special (Sat &amp; Sun)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    How did you hear about SkillAI?
                  </label>
                  <select
                    value={formData.referralSource}
                    onChange={(e) => setFormData({ ...formData, referralSource: e.target.value })}
                    className="w-full bg-[#030914] border border-slate-700 focus:border-cyan-400 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none"
                  >
                    <option value="Social Media (Facebook / Instagram)">Social Media (Facebook / Instagram)</option>
                    <option value="Friend or Family Recommendation">Friend or Family Recommendation</option>
                    <option value="Institute Banner / Flyer in Nankana">Institute Banner / Flyer in Nankana</option>
                    <option value="Google Search / Maps">Google Search / Maps</option>
                    <option value="YouTube / TikTok">YouTube / TikTok</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Portal Login Password *
                  </label>
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={formData.password}
                    onChange={(e) => {
                      setPasswordError('');
                      setFormData({ ...formData, password: e.target.value });
                    }}
                    placeholder="Min 6 chars (letters + numbers)"
                    className="w-full bg-[#030914] border border-slate-700 focus:border-cyan-400 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none transition-colors"
                  />
                  {passwordError && (
                    <p className="text-[11px] text-rose-400 mt-1">{passwordError}</p>
                  )}
                </div>
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  className="w-full py-3.5 px-6 rounded-xl bg-gradient-to-r from-amber-400 via-amber-300 to-yellow-400 hover:from-amber-300 hover:to-yellow-300 text-slate-950 font-bold text-sm shadow-[0_0_25px_rgba(251,191,36,0.3)] transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  <span>Proceed to Fee Payment &amp; Slip Proof</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </form>
          </div>
        )}

        {/* STEP 2: DEDICATED FEE PAYMENT & SLIP PROOF WINDOW */}
        {step === 'payment' && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-start justify-between gap-3 pr-8">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-amber-300">
                  Fee Payment &amp; Slip Verification · Step 2 of 2
                </p>
                <h3 className="text-xl sm:text-2xl font-extrabold text-white font-display mt-0.5">
                  Submit Course Fee &amp; Payment Proof
                </h3>
                <p className="text-xs text-slate-300 mt-1">
                  Pay your fee to any official SkillAI account below, then submit your Transaction ID &amp; Paid Slip screenshot.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setStep('details')}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-cyan-300 hover:text-cyan-200 cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Edit Student Details</span>
              </button>
            </div>

            {/* Selected Course Fee Summary */}
            <div className="p-4 rounded-2xl bg-[#040c1b] border border-cyan-500/25 space-y-3 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <span className="text-slate-400 block text-[11px]">Selected Program</span>
                  <span className="font-bold text-white text-sm">{selectedCourseObj.title}</span>
                  <span className="text-slate-400 block text-[11px] mt-0.5">
                    Student: {formData.fullName} · {formData.timing}
                  </span>
                </div>
                <div className="text-right">
                  <span className="text-slate-400 block text-[11px]">{coursePricing.feeLabel}</span>
                  <span className="text-lg font-extrabold text-amber-300 tabular-nums">
                    {coursePricing.displayFee}
                  </span>
                  <span className="block text-[11px] text-cyan-300 mt-0.5">
                    Duration: {selectedCourseObj.duration}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2 pt-2.5 border-t border-slate-800/90 text-[11px]">
                <div>
                  <span className="text-slate-400 block">Total Course Fee</span>
                  <span className="font-mono font-bold text-white tabular-nums">
                    PKR {totalCourseFee.toLocaleString()}
                  </span>
                  {coursePricing.isPerMonth && coursePricing.durationMonths > 1 && (
                    <span className="block text-[10px] text-slate-400 mt-0.5">
                      {coursePricing.breakdownText}
                    </span>
                  )}
                </div>
                <div>
                  <span className="text-slate-400 block">Paid Amount</span>
                  <span className="font-mono font-bold text-emerald-300 tabular-nums">
                    PKR {parsedPaidAmount.toLocaleString()}
                  </span>
                </div>
                <div className="text-right">
                  <span className="text-slate-400 block">Remaining Balance</span>
                  <span className="font-mono font-bold text-amber-300 tabular-nums">
                    PKR {computedRemainingFee.toLocaleString()}
                  </span>
                </div>
              </div>
            </div>

            {/* Official SkillAI Payment Accounts */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
              <div className="p-3 rounded-xl bg-[#051024] border border-slate-800 space-y-1">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-rose-300">JazzCash</span>
                  <button
                    type="button"
                    onClick={() => handleCopyAccount('jc', INSTITUTE_INFO.paymentDetails.jazzcash.accountNumber)}
                    className="text-[11px] text-cyan-300 hover:text-white inline-flex items-center gap-1 cursor-pointer"
                  >
                    {copiedAccount === 'jc' ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                    <span>{copiedAccount === 'jc' ? 'Copied' : 'Copy'}</span>
                  </button>
                </div>
                <p className="font-mono font-bold text-white tabular-nums">
                  {INSTITUTE_INFO.paymentDetails.jazzcash.accountNumber}
                </p>
                <p className="text-[11px] text-slate-400">{INSTITUTE_INFO.paymentDetails.jazzcash.accountTitle}</p>
              </div>

              <div className="p-3 rounded-xl bg-[#051024] border border-slate-800 space-y-1">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-emerald-300">EasyPaisa</span>
                  <button
                    type="button"
                    onClick={() => handleCopyAccount('ep', INSTITUTE_INFO.paymentDetails.easypaisa.accountNumber)}
                    className="text-[11px] text-cyan-300 hover:text-white inline-flex items-center gap-1 cursor-pointer"
                  >
                    {copiedAccount === 'ep' ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                    <span>{copiedAccount === 'ep' ? 'Copied' : 'Copy'}</span>
                  </button>
                </div>
                <p className="font-mono font-bold text-white tabular-nums">
                  {INSTITUTE_INFO.paymentDetails.easypaisa.accountNumber}
                </p>
                <p className="text-[11px] text-slate-400">{INSTITUTE_INFO.paymentDetails.easypaisa.accountTitle}</p>
              </div>

              <div className="p-3 rounded-xl bg-[#051024] border border-slate-800 space-y-1">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-cyan-300">{INSTITUTE_INFO.paymentDetails.bankTransfer.bankName}</span>
                  <button
                    type="button"
                    onClick={() => handleCopyAccount('bank', INSTITUTE_INFO.paymentDetails.bankTransfer.accountNumber)}
                    className="text-[11px] text-cyan-300 hover:text-white inline-flex items-center gap-1 cursor-pointer"
                  >
                    {copiedAccount === 'bank' ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                    <span>{copiedAccount === 'bank' ? 'Copied' : 'Copy'}</span>
                  </button>
                </div>
                <p className="font-mono font-bold text-white tabular-nums">
                  {INSTITUTE_INFO.paymentDetails.bankTransfer.accountNumber}
                </p>
                <p className="text-[11px] text-slate-400 truncate">
                  {INSTITUTE_INFO.paymentDetails.bankTransfer.accountTitle}
                </p>
              </div>
            </div>

            {/* Fee Proof Form */}
            <form onSubmit={handleFinalSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Payment Method *
                  </label>
                  <select
                    value={paymentData.method}
                    onChange={(e) => setPaymentData({ ...paymentData, method: e.target.value })}
                    className="w-full bg-[#030914] border border-slate-700 focus:border-cyan-400 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none"
                  >
                    <option value="JazzCash">JazzCash ({INSTITUTE_INFO.paymentDetails.jazzcash.accountNumber})</option>
                    <option value="EasyPaisa">EasyPaisa ({INSTITUTE_INFO.paymentDetails.easypaisa.accountNumber})</option>
                    <option value="UBL Bank Transfer">UBL Bank Transfer ({INSTITUTE_INFO.paymentDetails.bankTransfer.accountNumber})</option>
                    <option value="Cash at Campus">Cash Deposit at Campus</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Paid Amount (PKR) * <span className="text-[10px] font-normal text-cyan-300">(Enter amount you paid)</span>
                  </label>
                  <input
                    type="number"
                    required
                    min="1"
                    max={Math.max(totalCourseFee, 500000)}
                    value={paymentData.paidAmount}
                    onChange={(e) => {
                      setPaymentError('');
                      setPaymentData({ ...paymentData, paidAmount: e.target.value });
                    }}
                    placeholder={`Enter amount paid (e.g. ${coursePricing.unitFee.toLocaleString()})`}
                    className="w-full bg-[#030914] border border-slate-700 focus:border-cyan-400 rounded-xl px-3.5 py-2.5 text-xs text-white font-mono tabular-nums placeholder-slate-400 focus:outline-none"
                  />
                  <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                    {coursePricing.isPerMonth && coursePricing.durationMonths > 1 && (
                      <button
                        type="button"
                        onClick={() => {
                          setPaymentError('');
                          setPaymentData((prev) => ({ ...prev, paidAmount: String(coursePricing.unitFee) }));
                        }}
                        className="px-2 py-0.5 rounded-md bg-cyan-950/60 hover:bg-cyan-900/80 border border-cyan-500/35 text-[10px] font-mono text-cyan-200 cursor-pointer transition-colors"
                      >
                        1 Month: PKR {coursePricing.unitFee.toLocaleString()}
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        setPaymentError('');
                        setPaymentData((prev) => ({ ...prev, paidAmount: String(totalCourseFee) }));
                      }}
                      className="px-2 py-0.5 rounded-md bg-amber-950/50 hover:bg-amber-900/60 border border-amber-400/35 text-[10px] font-mono text-amber-200 cursor-pointer transition-colors"
                    >
                      Full Course: PKR {totalCourseFee.toLocaleString()}
                    </button>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Payment / Transaction ID (TID) *
                  </label>
                  <input
                    type="text"
                    required
                    value={paymentData.transactionId}
                    onChange={(e) => setPaymentData({ ...paymentData, transactionId: e.target.value })}
                    placeholder="e.g. TID-984512340"
                    className="w-full bg-[#030914] border border-slate-700 focus:border-cyan-400 rounded-xl px-3.5 py-2.5 text-xs text-white font-mono focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Sender Number / Account Name
                  </label>
                  <input
                    type="text"
                    value={paymentData.senderAccount}
                    onChange={(e) => setPaymentData({ ...paymentData, senderAccount: e.target.value })}
                    placeholder="e.g. 0300-1234567"
                    className="w-full bg-[#030914] border border-slate-700 focus:border-cyan-400 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Payment Date *
                  </label>
                  <input
                    type="date"
                    required
                    value={paymentData.paymentDate}
                    onChange={(e) => setPaymentData({ ...paymentData, paymentDate: e.target.value })}
                    className="w-full bg-[#030914] border border-slate-700 focus:border-cyan-400 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none"
                  />
                </div>
              </div>

              {/* Fee Paid Slip Image / PDF Upload */}
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Upload Fee Payment Receipt (JPG, PNG, PDF) *
                </label>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".jpg,.jpeg,.png,.pdf,image/jpeg,image/png,application/pdf"
                  onChange={handleSlipUpload}
                  className="hidden"
                />

                {!paymentData.slipImageDataUrl ? (
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="w-full p-5 rounded-2xl border-2 border-dashed border-cyan-500/35 hover:border-cyan-400 bg-[#040c1b] hover:bg-[#06142d] transition-colors flex flex-col items-center justify-center gap-2 text-center cursor-pointer"
                  >
                    <Upload className="w-6 h-6 text-cyan-400" />
                    <span className="text-xs font-semibold text-white">
                      Click to upload Fee Paid Receipt (JPG, PNG, or PDF)
                    </span>
                    <span className="text-[11px] text-slate-400">
                      JPG, PNG or PDF (max 4.5 MB) · JazzCash / EasyPaisa / UBL Bank receipt
                    </span>
                  </button>
                ) : (
                  <div className="p-3.5 rounded-2xl bg-[#040c1b] border border-emerald-500/40 flex flex-col sm:flex-row items-center gap-4">
                    {paymentData.receiptMimeType === 'application/pdf' ? (
                      <div className="w-24 h-24 rounded-xl border border-cyan-500/40 bg-[#07152a] flex flex-col items-center justify-center text-cyan-300 shrink-0">
                        <FileText className="w-8 h-8 mb-1" />
                        <span className="text-[10px] font-mono font-bold">PDF RECEIPT</span>
                      </div>
                    ) : (
                      <img
                        src={paymentData.slipImageDataUrl}
                        alt="Uploaded Fee Paid Slip"
                        className="w-24 h-24 object-cover rounded-xl border border-slate-700 shrink-0"
                      />
                    )}
                    <div className="flex-1 text-xs space-y-1 text-center sm:text-left">
                      <p className="font-semibold text-emerald-300 flex items-center justify-center sm:justify-start gap-1.5">
                        {paymentData.receiptMimeType === 'application/pdf' ? (
                          <FileText className="w-4 h-4" />
                        ) : (
                          <FileImage className="w-4 h-4" />
                        )}
                        <span>Receipt Attached Ready for Google Drive &amp; Verification</span>
                      </p>
                      <p className="text-slate-400 truncate max-w-xs">{paymentData.slipFileName}</p>
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="text-cyan-300 hover:text-cyan-200 font-semibold underline cursor-pointer"
                      >
                        Replace Receipt File
                      </button>
                    </div>
                  </div>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Remarks / Additional Note (Optional)
                </label>
                <input
                  type="text"
                  value={paymentData.notes}
                  onChange={(e) => setPaymentData({ ...paymentData, notes: e.target.value })}
                  placeholder="e.g. Paid 1st month fee / Remaining fee will be paid next month"
                  className="w-full bg-[#030914] border border-slate-700 focus:border-cyan-400 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none"
                />
              </div>

              {paymentError && (
                <div className="p-3 rounded-xl bg-rose-950/60 border border-rose-500/40 text-xs text-rose-200">
                  {paymentError}
                </div>
              )}

              <div className="pt-1 flex flex-col sm:flex-row items-center gap-3">
                <button
                  type="button"
                  onClick={() => setStep('details')}
                  className="w-full sm:w-auto px-5 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold cursor-pointer"
                >
                  Back
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full flex-1 py-3.5 px-6 rounded-xl bg-gradient-to-r from-amber-400 via-amber-300 to-yellow-400 hover:from-amber-300 hover:to-yellow-300 text-slate-950 font-bold text-sm shadow-[0_0_25px_rgba(251,191,36,0.3)] transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-70"
                >
                  {loading ? (
                    <span className="flex items-center gap-2">
                      <span className="w-4 h-4 border-2 border-slate-950 border-t-transparent rounded-full animate-spin" />
                      Submitting Fee Proof &amp; Notifying Admin...
                    </span>
                  ) : (
                    <>
                      <ShieldCheck className="w-4 h-4" />
                      <span>Submit Fee Proof &amp; Complete Admission</span>
                      <Send className="w-4 h-4" />
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* STEP 3: CONFIRMATION & EMAIL NOTIFICATION STATUS */}
        {step === 'submitted' && (
          <div className="py-4 text-center space-y-4">
            <div className="w-16 h-16 mx-auto rounded-full bg-amber-500/20 border border-amber-400/40 flex items-center justify-center text-amber-400">
              <Clock className="w-9 h-9" />
            </div>

            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-cyan-950/80 border border-cyan-400/50 text-cyan-300 text-xs font-mono">
                <UserCheck className="w-3.5 h-3.5 text-cyan-400" />
                <span>Your Student ID: <strong>{appId}</strong></span>
              </div>
              <h3 className="text-2xl font-bold font-display text-white mt-1">
                Admission &amp; Fee Proof Submitted!
              </h3>
              <p className="text-xs sm:text-sm text-amber-200/95 max-w-md mx-auto">
                Aap ki fee payment slip Admin ko verify karne ke liye bhej di gayi hai. Verification ke baad aap ko jald hi Student Panel (LMS) mein login access mil jayegi.
              </p>
            </div>

            {/* Official Slip, WhatsApp (Baileys), Email (Nodemailer) & Google Sheets / Drive Sync Banner */}
            <div className="p-4 rounded-2xl border border-cyan-500/35 bg-[#051226] text-left text-xs max-w-lg mx-auto space-y-2.5">
              <div className="flex items-center justify-between gap-2 pb-2 border-b border-slate-800/80">
                <span className="font-bold text-white flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-cyan-400" />
                  Official Fee Slip &amp; Dispatch Status
                </span>
                {emailStatus.receiptNumber && (
                  <span className="font-mono text-[10px] text-amber-300 bg-amber-500/10 border border-amber-400/30 px-2 py-0.5 rounded">
                    {emailStatus.receiptNumber}
                  </span>
                )}
              </div>

              <div className="space-y-1.5 text-[11.5px]">
                {/* WhatsApp (Baileys) Status */}
                <div className="flex items-start gap-2">
                  <MessageCircle className={`w-3.5 h-3.5 shrink-0 mt-0.5 ${emailStatus.whatsappSent ? 'text-emerald-400' : 'text-amber-300'}`} />
                  <div>
                    <span className="font-semibold text-white">WhatsApp Fee Slip (Baileys): </span>
                    {emailStatus.whatsappSent ? (
                      <span className="text-emerald-300">
                        Sent automatically to {formData.whatsappNumber} (Official Fee Slip + Drive Receipt attached).
                      </span>
                    ) : (
                      <span className="text-amber-200/90">
                        {emailStatus.whatsappReason === 'whatsapp_not_connected'
                          ? 'Institute WhatsApp is not paired yet — you can send manually via the button below.'
                          : emailStatus.whatsappError || 'Pending manual dispatch via WhatsApp button below.'}
                      </span>
                    )}
                  </div>
                </div>

                {/* Gmail / Email (Nodemailer) Status */}
                <div className="flex items-start gap-2">
                  <Mail className={`w-3.5 h-3.5 shrink-0 mt-0.5 ${emailStatus.studentEmailSent ? 'text-emerald-400' : 'text-amber-300'}`} />
                  <div>
                    <span className="font-semibold text-white">Email Fee Slip (Nodemailer): </span>
                    {emailStatus.studentEmailSent ? (
                      <span className="text-emerald-300">
                        Welcome email + Official Fee Slip + Receipt sent to {formData.email}.
                      </span>
                    ) : (
                      <span className="text-amber-200/90">
                        {emailStatus.emailErrorReason === 'smtp_not_configured'
                          ? 'SMTP credentials are not active on server yet; admission queued for Admin review.'
                          : 'Could not dispatch email right now — Admin has your record.'}
                      </span>
                    )}
                  </div>
                </div>

                {/* Google Sheets & Drive Archive */}
                <div className="flex items-start gap-2">
                  <FileText className={`w-3.5 h-3.5 shrink-0 mt-0.5 ${emailStatus.sheetsSynced ? 'text-emerald-400' : 'text-cyan-300'}`} />
                  <div className="space-y-1">
                    {emailStatus.sheetsSynced ? (
                      <>
                        <span className="font-semibold text-white">Google Sheets &amp; Drive: </span>
                        <span className="text-emerald-300">
                          Saved ({appId}
                          {emailStatus.receiptFetchedFromDrive ? ' · Receipt fetched from Drive' : ''}).
                          {emailStatus.receiptFolderPath ? ` Folder: ${emailStatus.receiptFolderPath}` : ''}
                        </span>
                        {emailStatus.driveReceiptUrl && (
                          <div>
                            <a
                              href={emailStatus.driveReceiptUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1 text-amber-300 hover:text-amber-200 font-semibold underline"
                            >
                              <span>View Uploaded Receipt in Google Drive</span>
                              <ExternalLink className="w-3 h-3" />
                            </a>
                          </div>
                        )}
                      </>
                    ) : (
                      <span className="text-slate-300">
                        <strong className="text-white">Admin Queue:</strong> Student ID <strong>{appId}</strong> queued for {emailStatus.adminTarget}.
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Admission & Payment Record Card */}
            <div className="p-4 rounded-2xl bg-gradient-to-br from-[#06152d] to-[#030914] border border-amber-500/35 text-left text-xs space-y-2 max-w-lg mx-auto shadow-lg">
              <div className="flex items-center justify-between pb-2 border-b border-slate-800">
                <span className="text-[11px] font-bold text-cyan-400 uppercase tracking-wider">
                  Admission &amp; Payment Proof Record
                </span>
                <span className="text-[11px] font-semibold text-amber-300 flex items-center gap-1">
                  <CreditCard className="w-3.5 h-3.5" />
                  Pending Verification
                </span>
              </div>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div>
                  <span className="text-slate-400 block text-[10px]">Student Name:</span>
                  <span className="font-semibold text-white">{formData.fullName}</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px]">Selected Course:</span>
                  <span className="font-semibold text-cyan-300">{formData.course}</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px]">Total / Paid / Remaining Fee:</span>
                  <span className="font-semibold text-emerald-300 tabular-nums">
                    PKR {totalCourseFee.toLocaleString()} / {parsedPaidAmount.toLocaleString()} / {computedRemainingFee.toLocaleString()}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px]">Method &amp; TID:</span>
                  <span className="font-mono font-semibold text-amber-300">
                    {paymentData.method} · {paymentData.transactionId}
                  </span>
                </div>
              </div>
              <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between text-[11px]">
                <span className="text-slate-400">Portal Access:</span>
                <span className="text-amber-300 font-mono font-medium inline-flex items-center gap-1">
                  <Lock className="w-3 h-3" />
                  Pending Verification (ID: {appId})
                </span>
              </div>
            </div>

            <div className="pt-2 flex flex-wrap items-center justify-center gap-2.5">
              <button
                type="button"
                onClick={handleOpenPortalFromModal}
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-cyan-500/40 text-cyan-300 font-bold text-xs transition-all cursor-pointer"
              >
                <UserCheck className="w-4 h-4 text-cyan-400" />
                <span>Go to Portal Sign In</span>
                <ArrowRight className="w-3.5 h-3.5 text-cyan-400" />
              </button>

              <a
                href={getWhatsAppMessageUrl()}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs shadow-md transition-all"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Send Slip on WhatsApp</span>
              </a>

              {!emailStatus.delivered && (
                <a
                  href={getAdminMailtoUrl()}
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-cyan-950 hover:bg-cyan-900 border border-cyan-500/40 text-cyan-200 font-semibold text-xs transition-all"
                >
                  <Mail className="w-4 h-4" />
                  <span>Notify Admin by Email</span>
                </a>
              )}

              <button
                type="button"
                onClick={resetAndClose}
                className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold transition-colors cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
