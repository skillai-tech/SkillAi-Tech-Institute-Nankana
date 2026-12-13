export interface Course {
  id: string;
  title: string;
  tagline: string;
  description: string;
  duration: string;
  level: string;
  iconName: string;
  category: 'ai' | 'development' | 'data' | 'digital';
  categoryLabel: string;
  color: string;
  popular?: boolean;
  mode: string;
  fee: string;
  feePKR: number;
  theoryPercentage: number;
  practicalPercentage: number;
  skillsList: string[];
  realProjects: string[];
  syllabus: {
    week: string;
    title: string;
    topics: string[];
  }[];
  prerequisites: string;
  certification: string;
}

export interface StudentProject {
  id: string;
  title: string;
  studentName: string;
  studentRole: string;
  course: string;
  category: 'ai' | 'web' | 'data' | 'automation' | 'mobile' | 'social';
  summary: string;
  techStack: string[];
  demoType: 'chatbot' | 'voice' | 'web' | 'dashboard' | 'workflow' | 'mobile' | 'social';
  thumbnailUrl?: string;
  previewDetails: {
    highlight: string;
    features: string[];
    metrics?: string;
  };
}

export interface LearningPathway {
  id: string;
  title: string;
  grade: string;
  subtitle: string;
  duration: string;
  gradient: string;
  textColor: string;
  borderColor: string;
  icon: string;
  description: string;
  keySkills: string[];
}

export interface BlogPost {
  id: string;
  title: string;
  date: string;
  readTime: string;
  category: string;
  imageUrl?: string;
  summary: string;
  content: string[];
}

export interface Review {
  id: string;
  studentName: string;
  course: string;
  rating: number;
  comment: string;
  avatarBg: string;
  city: string;
}

export interface CertificateRecord {
  id: string;
  studentName: string;
  fatherName?: string;
  courseTitle: string;
  completionDate: string;
  grade: string;
  issueDate: string;
  instructor: string;
  status: 'verified' | 'expired' | 'revoked';
  qrCodeUrl?: string;
}

export interface EnrolledCourseItem {
  courseId: string;
  courseTitle: string;
  instructor: string;
  duration: string;
  progressPercent: number;
  status: 'Active' | 'Completed';
  enrolledDate: string;
  timing: string;
  mode: string;
}

export interface LectureItem {
  id: string;
  weekNumber: number;
  weekLabel: string;
  title: string;
  duration: string;
  status: 'Completed' | 'Current' | 'Locked';
  courseTitle?: string;
  batchTiming?: string;
  videoUrl?: string;
  notesTitle?: string;
  resourcesAvailable?: boolean;
  completedAt?: string;
}

export interface ClassScheduleItem {
  id: string;
  day: string;
  date: string;
  time: string;
  topic: string;
  status: 'Upcoming' | 'Live' | 'Completed';
  instructor: string;
  joinLink: string;
}

export interface AssignmentItem {
  id: string;
  title: string;
  topic?: string;
  courseTitle?: string;
  batchTiming?: string;
  dueDate: string;
  instructions?: string;
  status: 'Pending' | 'Submitted' | 'Late' | 'Checked';
  submission?: {
    submittedAt: string;
    githubLink?: string;
    projectLink?: string;
    comments?: string;
    fileName?: string;
    score?: string;
    feedback?: string;
  };
}

export interface PracticalProjectItem {
  id: string;
  title: string;
  description: string;
  courseTitle?: string;
  batchTiming?: string;
  status: 'Completed' | 'In Progress' | 'Not Started';
  githubUrl?: string;
  liveDemoUrl?: string;
  videoDemoUrl?: string;
}

export interface AttendanceHistoryItem {
  date: string;
  day: string;
  status: 'Present' | 'Absent' | 'Leave' | 'Late';
  topic: string;
}

export interface FeeHistoryItem {
  id: string;
  date: string;
  amount: number;
  method: string;
  tid: string;
  status: 'Paid' | 'Pending';
}

export interface PortalNotificationItem {
  id: string;
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
  type: 'assignment' | 'class' | 'fee' | 'certificate' | 'announcement';
}

export interface AnnouncementItem {
  id: string;
  title: string;
  content: string;
  date: string;
  author: string;
  priority: 'normal' | 'high';
  targetAudience?: string;
  timestamp?: string;
}

export interface ResourceItem {
  id: string;
  title: string;
  category: string;
  courseTitle?: string;
  batchTiming?: string;
  type: 'pdf' | 'zip' | 'link' | 'code';
  size?: string;
  downloadUrl?: string;
}

export interface PortalStudent {
  studentId: string;
  name: string;
  fatherName: string;
  email: string;
  whatsapp: string;
  phone: string;
  city: string;
  education: string;
  avatar: string;
  role: 'student' | 'admin';
  approvalStatus?: 'pending' | 'approved' | 'rejected';
  isFrozen?: boolean;
  freezeReason?: string;
  frozenAt?: string;
  password?: string;
  passwordHash?: string;
  passwordResetRequested?: boolean;
  passwordResetRequestedAt?: string;
  enrolledCourse: string;
  enrolledCourses: EnrolledCourseItem[];
  progressPercent: number;
  attendancePercent: number;
  feeStatus: 'Paid' | 'Pending' | 'Installment Due';
  attendance: {
    present: number;
    absent: number;
    leave: number;
    late: number;
    totalSessions: number;
    percentage: number;
    history: AttendanceHistoryItem[];
  };
  feeRecord: {
    totalFee: number;
    paidAmount: number;
    remainingAmount: number;
    status: 'Paid' | 'Pending' | 'Installment Due';
    history: FeeHistoryItem[];
  };
  paymentProof?: FeePaymentProof;
  lectures: LectureItem[];
  schedule: ClassScheduleItem[];
  assignments: AssignmentItem[];
  projects: PracticalProjectItem[];
  certificates: {
    id: string;
    title: string;
    issueDate: string;
    credentialId: string;
    grade: string;
  }[];
  notifications: PortalNotificationItem[];
  announcements: AnnouncementItem[];
  resources: ResourceItem[];
  nextClass: string;
  nextClassLink: string;
  recentRecordings?: {
    id: string;
    title: string;
    date: string;
    duration: string;
    instructor: string;
  }[];
}

export interface AssistantMessage {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  timestamp: string;
  sources?: string[];
  isError?: boolean;
  actionButton?: {
    label: string;
    action: string;
    courseTitle?: string;
  };
}

export interface KnowledgeChunk {
  id: string;
  category: string;
  title: string;
  content: string;
  keywords: string[];
  isAnchor?: boolean;
  updatedAt: number;
}

export interface KnowledgeSyncState {
  status: 'idle' | 'training' | 'synced' | 'error';
  versionHash: string;
  chunkCount: number;
  lastTrainedAt: number | null;
  categoryCounts: Record<string, number>;
  errorMessage?: string;
}

export type AdminRole = 'super-admin' | 'admin' | 'instructor' | 'accountant' | 'admission-officer';

export interface FeePaymentProof {
  method: string;
  totalFee?: number;
  paidAmount: number;
  remainingFee?: number;
  transactionId: string;
  senderAccount?: string;
  paymentDate: string;
  slipImageDataUrl?: string;
  slipFileName?: string;
  receiptMimeType?: string;
  driveReceiptUrl?: string;
  receiptFolderPath?: string;
  verificationStatus: 'Pending Verification' | 'Verified' | 'Rejected';
  verifiedAt?: string;
  verifiedBy?: string;
  notes?: string;
}

export interface AdmissionApplication {
  id: string;
  fullName: string;
  fatherName: string;
  whatsapp: string;
  email: string;
  city: string;
  education: string;
  course: string;
  mode: string;
  timing: string;
  referralSource?: string;
  appliedDate: string;
  status: 'Pending Approval' | 'New' | 'Contacted' | 'Interview' | 'Enrolled' | 'Rejected';
  studentId?: string;
  paymentProof?: FeePaymentProof;
  notes?: string;
}

export interface InstructorProfile {
  id: string;
  name: string;
  title: string;
  qualification: string;
  bio: string;
  expertise: string[];
  assignedCourses: string[];
  phone: string;
  email: string;
  status: 'Active' | 'On Leave' | 'Inactive';
  avatar?: string;
}

export interface ScheduledClassSession {
  id: string;
  courseTitle: string;
  topic: string;
  instructorName: string;
  date: string;
  day: string;
  time: string;
  classroom: string;
  zoomMeetLink: string;
  mode: 'Physical' | 'Online Live' | 'Hybrid';
  status: 'Scheduled' | 'Live Now' | 'Completed' | 'Cancelled';
}

export interface AutomationLog {
  id: string;
  event: string;
  source: string;
  destination: string;
  details: string;
  timestamp: string;
  status: 'Success' | 'Processing' | 'Failed';
}

export interface HeroHighlightPillar {
  id: string;
  label: string;
  icon: string;
}

export interface HeroSectionContent {
  tagline: string;
  headlineLine1: string;
  headlineHighlight: string;
  subtitle: string;
  primaryCtaText: string;
  secondaryCtaText: string;
  trustText: string;
  founderBadge: string;
  calligraphyLine1: string;
  calligraphyLine2: string;
  calligraphyLine3: string;
  heroImageUrl: string;
  pillars: HeroHighlightPillar[];
}

export interface WhyChooseItem {
  id: string;
  title: string;
  description: string;
  icon: string;
}

export interface WhyChooseSectionContent {
  eyebrow: string;
  heading: string;
  description: string;
  ctaText: string;
  items: WhyChooseItem[];
}

export interface InstituteStatItem {
  id: string;
  value: number;
  suffix: string;
  label: string;
  icon: string;
}

export interface AboutSectionContent {
  eyebrow: string;
  headingLine1: string;
  headingHighlight: string;
  description: string;
  missionTitle: string;
  missionText: string;
  visionTitle: string;
  visionText: string;
  campusBadgeTitle: string;
  campusBadgeSubtitle: string;
  campusBadgeTag: string;
  labImageUrl: string;
  stats: InstituteStatItem[];
  highlights: string[];
}

export interface GalleryEnvironmentItem {
  id: string;
  title: string;
  subtitle: string;
  category: string;
  imageUrl: string;
}

export interface GallerySectionContent {
  eyebrow: string;
  heading: string;
  description: string;
  items: GalleryEnvironmentItem[];
}

export interface StudentTaskVideo {
  id: string;
  title: string;
  studentName: string;
  course: string;
  batch: string;
  taskTopic: string;
  duration: string;
  videoUrl: string;
  thumbnailUrl?: string;
  description: string;
  publishedDate: string;
  featured?: boolean;
}

export interface FounderCredential {
  id: string;
  label: string;
  icon: string;
}

export interface InstructorSectionContent {
  eyebrow: string;
  name: string;
  role: string;
  badgeLabel: string;
  quote: string;
  signatureName: string;
  whatsappUrl: string;
  imageUrl: string;
  credentials: FounderCredential[];
}

export interface AdmissionBannerContent {
  badge: string;
  heading: string;
  description: string;
  buttonText: string;
  imageUrl: string;
}

export type ServiceCategory = 'ai-bots' | 'automation' | 'web-apps' | 'growth-ads';

export interface ServiceItem {
  id: string;
  title: string;
  category: ServiceCategory;
  categoryLabel: string;
  tagline: string;
  description: string;
  icon: string;
  deliverables: string[];
  turnaround: string;
  featured?: boolean;
}

export interface ServicesSectionContent {
  eyebrow: string;
  headingLine1: string;
  headingHighlight: string;
  description: string;
  ctaTitle: string;
  ctaSubtitle: string;
  items: ServiceItem[];
}
