import {
  HeroSectionContent,
  HeroHighlightPillar,
  WhyChooseSectionContent,
  WhyChooseItem,
  AboutSectionContent,
  InstituteStatItem,
  StudentProject,
  LearningPathway,
  GallerySectionContent,
  GalleryEnvironmentItem,
  StudentTaskVideo,
  InstructorSectionContent,
  FounderCredential,
  Review,
  BlogPost,
  AdmissionBannerContent,
  ServiceItem,
  ServicesSectionContent
} from '../types';
import {
  INSTITUTE_INFO,
  STUDENT_PROJECTS,
  LEARNING_PATHWAYS,
  BLOG_POSTS,
  REVIEWS,
  INSTITUTE_STATS,
  WHY_CHOOSE_ITEMS
} from '../data/instituteData';

import heroFounderImage from '../assets/images/skillai_founder_studio.png';
import labClassImage from '../assets/images/skillai_lab_class_real.png';
import workshopImage from '../assets/images/skillai_workshop_1790512507502.jpg';
import practicalImage from '../assets/images/skillai_practical_1790512526965.jpg';
import founderPortraitImage from '../assets/images/founder_portrait_professional.png';
import gradCapImage from '../assets/images/admission_grad_cap_1790511778726.jpg';

const STORAGE_KEYS = {
  hero: 'skillai_cms_hero_v1',
  whyChoose: 'skillai_cms_why_choose_v1',
  about: 'skillai_cms_about_v1',
  projects: 'skillai_cms_projects_v1',
  pathways: 'skillai_cms_pathways_v1',
  gallery: 'skillai_cms_gallery_v1',
  taskVideos: 'skillai_cms_task_videos_v1',
  founder: 'skillai_cms_founder_v1',
  reviews: 'skillai_cms_reviews_v1',
  blogs: 'skillai_cms_blogs_v1',
  admissionBanner: 'skillai_cms_admission_banner_v1',
  services: 'skillai_cms_services_v1'
};

export const DEFAULT_HERO_CONTENT: HeroSectionContent = {
  tagline: 'SKILLAI TECH INSTITUTE NANKANA',
  headlineLine1: 'Build Your Future',
  headlineHighlight: 'With AI',
  subtitle:
    'Practical AI, Automation, Web Development & Digital Skills Training for All Age Groups in Nankana Sahib.',
  primaryCtaText: 'Explore Courses',
  secondaryCtaText: 'Apply Now',
  trustText: 'Admissions Open for New Batch · Physical & Online',
  founderBadge: 'FOUNDER',
  calligraphyLine1: 'Learn',
  calligraphyLine2: 'Build',
  calligraphyLine3: 'Grow',
  heroImageUrl: heroFounderImage,
  pillars: [
    { id: 'pil-1', label: 'Practical Training', icon: 'Code2' },
    { id: 'pil-2', label: 'AI-Powered Learning', icon: 'Cpu' },
    { id: 'pil-3', label: 'Real-World Projects', icon: 'Laptop' },
    { id: 'pil-4', label: 'Expert Mentorship', icon: 'Users2' },
    { id: 'pil-5', label: 'Online + Physical Classes', icon: 'ShieldCheck' },
    { id: 'pil-6', label: 'Certificate Provided', icon: 'Award' }
  ]
};

export const DEFAULT_WHY_CHOOSE_CONTENT: WhyChooseSectionContent = {
  eyebrow: 'WHY CHOOSE SKILLAI',
  heading: 'Your Success is Our Mission',
  description:
    "At SkillAI, we don't just teach technology — we build future-ready professionals. Our hands-on approach, expert guidance and modern curriculum help you gain real skills for a better tomorrow.",
  ctaText: 'Learn More',
  items: WHY_CHOOSE_ITEMS.map((item, idx) => ({
    id: `why-${idx + 1}`,
    title: item.title,
    description: item.description,
    icon: item.icon
  }))
};

export const DEFAULT_ABOUT_CONTENT: AboutSectionContent = {
  eyebrow: 'ABOUT SKILLAI',
  headingLine1: 'Empowering Learners',
  headingHighlight: 'for a Smarter Tomorrow',
  description:
    'SkillAI Tech Institute Nankana is a modern technology training institute focused on Artificial Intelligence, automation, programming and digital skills. We provide practical, hands-on training with real-world projects to help students build a brighter future.',
  missionTitle: 'Our Mission',
  missionText: 'Provide future-ready tech skills to every student.',
  visionTitle: 'Our Vision',
  visionText: "To strengthen Pakistan's AI and tech learning ecosystem.",
  campusBadgeTitle: 'Physical & Online Campus',
  campusBadgeSubtitle: 'Y/272 Housing Colony, Nankana Sahib',
  campusBadgeTag: 'Air-Conditioned Lab',
  labImageUrl: labClassImage,
  stats: INSTITUTE_STATS.map((s, idx) => ({
    id: `stat-${idx + 1}`,
    value: s.value,
    suffix: s.suffix,
    label: s.label,
    icon: s.icon
  })),
  highlights: [
    'High-Speed Fiber Optic Internet & Generator Backup',
    'Modern Dual-Display Student Workstations',
    '1-on-1 Code Review & Mentorship Sessions',
    'Freelance Profile Launch & Earnings Mentorship'
  ]
};

export const DEFAULT_GALLERY_CONTENT: GallerySectionContent = {
  eyebrow: 'CAMPUS LIFE & CULTURE',
  heading: 'SkillAI Learning Environment',
  description:
    'Experience the energy, collaboration, and high-tech facilities that prepare our students for real-world impact.',
  items: [
    {
      id: 'gal-1',
      title: 'Modern AI & Coding Lab',
      subtitle: 'Classroom & Student Workstations',
      imageUrl: labClassImage,
      category: 'Campus Facilities'
    },
    {
      id: 'gal-2',
      title: 'Hands-on Practical Workshops',
      subtitle: 'Collaborative Coding & Certificate Awarding',
      imageUrl: workshopImage,
      category: 'Workshops & Events'
    },
    {
      id: 'gal-3',
      title: 'Agentic Automation Workstation',
      subtitle: 'Dual-Monitor Development & n8n Workflows',
      imageUrl: practicalImage,
      category: 'Practical Sessions'
    },
    {
      id: 'gal-4',
      title: 'Founder Studio & AI Mentorship Lab',
      subtitle: 'Hands-on Agentic AI & Guidance with Sir Zeeshan',
      imageUrl: heroFounderImage,
      category: 'Mentorship'
    }
  ]
};

export const DEFAULT_TASK_VIDEOS: StudentTaskVideo[] = [
  {
    id: 'vid-task-1',
    title: 'WhatsApp AI Lead Qualification Bot with n8n & Gemini',
    studentName: 'Muhammad Ali',
    course: 'Agentic AI & Automation',
    batch: 'Batch 4',
    taskTopic: 'Week 6 Practical Task · Webhook Automation',
    duration: '03:45',
    videoUrl: '',
    thumbnailUrl: practicalImage,
    description:
      'Live demonstration of an autonomous WhatsApp assistant built during lab hours that captures customer leads, scores intent with Gemini AI, and logs rows to Google Sheets automatically.',
    publishedDate: 'Sep 26, 2026',
    featured: true
  },
  {
    id: 'vid-task-2',
    title: 'Clinic Voice Booking Agent Live Call Walkthrough',
    studentName: 'Sara Khan',
    course: 'AI Chatbot & Voice Agent',
    batch: 'Batch 3',
    taskTopic: 'Task 4 · Conversational Voice Telephony',
    duration: '04:20',
    videoUrl: '',
    thumbnailUrl: labClassImage,
    description:
      'End-to-end student assignment showcasing a low-latency Urdu & English voice receptionist answering patient queries and confirming doctor appointments in real time.',
    publishedDate: 'Sep 22, 2026',
    featured: true
  },
  {
    id: 'vid-task-3',
    title: 'MERN E-Commerce Store & Admin Order Dashboard',
    studentName: 'Ahmed Shah',
    course: 'Full Stack Web Development',
    batch: 'Batch 4',
    taskTopic: 'Capstone Task · React + Express + MongoDB',
    duration: '05:12',
    videoUrl: '',
    thumbnailUrl: workshopImage,
    description:
      'Responsive storefront built from scratch with cart persistence, search filtering, JWT authentication, and live admin order tracking.',
    publishedDate: 'Sep 18, 2026',
    featured: false
  }
];

export const DEFAULT_FOUNDER_CONTENT: InstructorSectionContent = {
  eyebrow: 'MEET YOUR INSTRUCTOR',
  name: INSTITUTE_INFO.founder.name,
  role: INSTITUTE_INFO.founder.role,
  badgeLabel: 'Lead Instructor',
  quote: INSTITUTE_INFO.founder.quote,
  signatureName: INSTITUTE_INFO.founder.name,
  whatsappUrl: INSTITUTE_INFO.whatsappUrl,
  imageUrl: founderPortraitImage,
  credentials: [
    { id: 'cred-1', label: 'MSc IT', icon: 'GraduationCap' },
    { id: 'cred-2', label: 'AI & ML Engineer', icon: 'Cpu' },
    { id: 'cred-3', label: 'AI Automation & Agent Developer', icon: 'Bot' },
    { id: 'cred-4', label: 'Full Stack Web Developer', icon: 'Code2' }
  ]
};

export const DEFAULT_ADMISSION_BANNER: AdmissionBannerContent = {
  badge: 'START YOUR JOURNEY',
  heading: 'Apply for Admission',
  description:
    'Fill the form and our team will contact you shortly to guide you through the admission process, batch schedules, and fee concessions.',
  buttonText: 'Apply Now',
  imageUrl: gradCapImage
};

export const DEFAULT_SERVICES_CONTENT: ServicesSectionContent = {
  eyebrow: 'SKILLAI BUSINESS SOLUTIONS',
  headingLine1: 'AI, Automation &',
  headingHighlight: 'Digital Growth Services',
  description:
    'Beyond training future engineers, SkillAI Studio builds custom AI chatbots, autonomous workflows, business software, and high-ROI digital campaigns tailored for modern companies.',
  ctaTitle: 'Need a Custom AI or Software Solution for Your Business?',
  ctaSubtitle:
    'Book a free 20-minute architecture consultation with Zeeshan Abdul Jabbar & our senior engineering team.',
  items: [
    {
      id: 'srv-1',
      title: 'Domain-Specific Chatbots',
      category: 'ai-bots',
      categoryLabel: 'AI & Chatbots',
      tagline: 'RAG Knowledge Assistants',
      description:
        'Custom AI assistants trained strictly on your business documents, product catalogs, SOPs, clinics, or academy policies with accurate zero-hallucination citations.',
      icon: 'Bot',
      deliverables: [
        'Private PDF, Docs & Database Indexing (RAG)',
        'Website, Portal & Internal Team Embeds',
        'Role-Based Answers in Urdu & English'
      ],
      turnaround: '5–10 Days Delivery',
      featured: true
    },
    {
      id: 'srv-2',
      title: 'AI Agents',
      category: 'ai-bots',
      categoryLabel: 'AI & Chatbots',
      tagline: 'Autonomous Multi-Step Execution',
      description:
        'Goal-oriented AI agents connected to your APIs, CRM, and email that research prospects, update records, qualify leads, and execute complex decisions automatically.',
      icon: 'Cpu',
      deliverables: [
        'Tool-Calling & Memory Orchestration',
        'CRM, Calendar & Webhook Integrations',
        'Human-in-the-Loop Approval Safeguards'
      ],
      turnaround: '7–14 Days Delivery'
    },
    {
      id: 'srv-3',
      title: 'Customer Support Chatbots',
      category: 'ai-bots',
      categoryLabel: 'AI & Chatbots',
      tagline: '24/7 Instant Client Resolution',
      description:
        'Always-on customer care bots that answer FAQs, track orders, capture complaints, and seamlessly escalate priority cases to your live support staff.',
      icon: 'Headphones',
      deliverables: [
        'Instant Order Status & FAQ Handling',
        'Smart Ticket Routing & Staff Handoff',
        'Multilingual Voice & Text Support'
      ],
      turnaround: '3–7 Days Delivery'
    },
    {
      id: 'srv-4',
      title: 'WhatsApp Automation',
      category: 'automation',
      categoryLabel: 'Automation',
      tagline: 'Smart Messaging & Lead Pipelines',
      description:
        'Automated WhatsApp Business workflows for instant lead replies, appointment reminders, catalog browsing, fee/invoice updates, and Google Sheets sync.',
      icon: 'MessageCircle',
      deliverables: [
        'Auto-Reply & Interactive Menu Flows',
        'Appointment & Follow-Up Reminders',
        'Instant Lead Capture to CRM / Sheets'
      ],
      turnaround: '3–5 Days Delivery'
    },
    {
      id: 'srv-5',
      title: 'Repetitive Tasks Automation',
      category: 'automation',
      categoryLabel: 'Automation',
      tagline: 'n8n, Make & API Workflows',
      description:
        'Eliminate manual copy-pasting across Excel, Gmail, WhatsApp, and accounting tools with reliable background pipelines that save 20+ staff hours every week.',
      icon: 'Workflow',
      deliverables: [
        'Auto Invoice, Report & PDF Generation',
        'Email Parsing & Multi-App Data Sync',
        'Error Monitoring & Webhook Alerts'
      ],
      turnaround: '3–7 Days Delivery'
    },
    {
      id: 'srv-6',
      title: 'Business Websites',
      category: 'web-apps',
      categoryLabel: 'Web & Apps',
      tagline: 'Fast, Conversion-Ready Presence',
      description:
        'Custom-designed corporate websites, e-commerce stores, and booking landing pages built with modern React/Next.js architecture, clean SEO, and mobile responsiveness.',
      icon: 'Globe',
      deliverables: [
        'Custom Responsive UI & Brand Identity',
        'On-Page SEO, Speed & WhatsApp Integration',
        'Easy Admin Content Management Panel'
      ],
      turnaround: '7–14 Days Delivery'
    },
    {
      id: 'srv-7',
      title: 'Business Apps',
      category: 'web-apps',
      categoryLabel: 'Web & Apps',
      tagline: 'Custom Portals, POS & Dashboards',
      description:
        'Tailored web and cross-platform software including inventory management, school/clinic ERPs, client portals, and real-time executive analytics dashboards.',
      icon: 'Smartphone',
      deliverables: [
        'Role-Based Staff & Client Portals',
        'Inventory, Billing & Reporting Modules',
        'Cloud Database & Real-Time Sync'
      ],
      turnaround: '2–4 Weeks Delivery'
    },
    {
      id: 'srv-8',
      title: 'Social Media Management',
      category: 'growth-ads',
      categoryLabel: 'Growth & Ads',
      tagline: 'Consistent Brand Authority',
      description:
        'Full-cycle management for Facebook, Instagram, LinkedIn, and TikTok including content calendars, scheduled posting, inbox engagement, and monthly growth reports.',
      icon: 'Share2',
      deliverables: [
        'Monthly Content Calendar & Scheduling',
        'Page Optimization & Community Replies',
        'Monthly Reach & Engagement Reporting'
      ],
      turnaround: 'Monthly Retainer'
    },
    {
      id: 'srv-9',
      title: 'Business Content Creation',
      category: 'growth-ads',
      categoryLabel: 'Growth & Ads',
      tagline: 'Reels, Visuals & Persuasive Copy',
      description:
        'Scroll-stopping short-form videos, AI-enhanced product creatives, carousel designs, and persuasive Urdu/English copywriting tailored to turn viewers into buyers.',
      icon: 'Video',
      deliverables: [
        'Branded Graphics, Carousels & Product Shots',
        'Short-Form Reels Scripts & Video Edits',
        'Conversion Copy for Web & Social Feeds'
      ],
      turnaround: 'Weekly Delivery'
    },
    {
      id: 'srv-10',
      title: 'Business Ads',
      category: 'growth-ads',
      categoryLabel: 'Growth & Ads',
      tagline: 'ROI-Focused Meta, Google & TikTok Ads',
      description:
        'Data-backed paid advertising campaigns engineered to drive qualified WhatsApp inquiries, store sales, and local walk-ins with transparent cost-per-lead tracking.',
      icon: 'Megaphone',
      deliverables: [
        'Audience Research, Pixel & Funnel Setup',
        'A/B Creative Testing & Budget Optimization',
        'Weekly Cost-Per-Lead & ROI Breakdown'
      ],
      turnaround: 'Launch in 48 Hours',
      featured: true
    }
  ]
};

function loadFromStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (raw) {
      return JSON.parse(raw) as T;
    }
  } catch (e) {
    console.warn(`websiteStore read error for ${key}`, e);
  }
  return structuredCloneSafe(fallback);
}

function saveToStorage<T>(key: string, value: T): boolean {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    window.dispatchEvent(new CustomEvent('skillai_data_updated'));
    return true;
  } catch (e) {
    console.error(`websiteStore write error for ${key}`, e);
    return false;
  }
}

function structuredCloneSafe<T>(val: T): T {
  return JSON.parse(JSON.stringify(val));
}

class WebsiteStore {
  // ---------------- 1. HERO SECTION ----------------
  getHero(): HeroSectionContent {
    const data = loadFromStorage<HeroSectionContent>(STORAGE_KEYS.hero, DEFAULT_HERO_CONTENT);
    if (!data.heroImageUrl) data.heroImageUrl = heroFounderImage;
    return data;
  }

  updateHero(updates: Partial<HeroSectionContent>): HeroSectionContent {
    const current = this.getHero();
    const next: HeroSectionContent = { ...current, ...updates };
    saveToStorage(STORAGE_KEYS.hero, next);
    return next;
  }

  addHeroPillar(pillar: Omit<HeroHighlightPillar, 'id'>): HeroHighlightPillar {
    const hero = this.getHero();
    const created: HeroHighlightPillar = { ...pillar, id: `pil-${Date.now()}` };
    hero.pillars = [...hero.pillars, created];
    saveToStorage(STORAGE_KEYS.hero, hero);
    return created;
  }

  updateHeroPillar(id: string, updates: Partial<HeroHighlightPillar>): void {
    const hero = this.getHero();
    hero.pillars = hero.pillars.map((p) => (p.id === id ? { ...p, ...updates } : p));
    saveToStorage(STORAGE_KEYS.hero, hero);
  }

  deleteHeroPillar(id: string): void {
    const hero = this.getHero();
    hero.pillars = hero.pillars.filter((p) => p.id !== id);
    saveToStorage(STORAGE_KEYS.hero, hero);
  }

  // ---------------- 2. WHY CHOOSE SECTION ----------------
  getWhyChoose(): WhyChooseSectionContent {
    return loadFromStorage<WhyChooseSectionContent>(
      STORAGE_KEYS.whyChoose,
      DEFAULT_WHY_CHOOSE_CONTENT
    );
  }

  updateWhyChoose(updates: Partial<WhyChooseSectionContent>): WhyChooseSectionContent {
    const current = this.getWhyChoose();
    const next = { ...current, ...updates };
    saveToStorage(STORAGE_KEYS.whyChoose, next);
    return next;
  }

  addWhyChooseItem(item: Omit<WhyChooseItem, 'id'>): WhyChooseItem {
    const data = this.getWhyChoose();
    const created: WhyChooseItem = { ...item, id: `why-${Date.now()}` };
    data.items = [...data.items, created];
    saveToStorage(STORAGE_KEYS.whyChoose, data);
    return created;
  }

  updateWhyChooseItem(id: string, updates: Partial<WhyChooseItem>): void {
    const data = this.getWhyChoose();
    data.items = data.items.map((item) => (item.id === id ? { ...item, ...updates } : item));
    saveToStorage(STORAGE_KEYS.whyChoose, data);
  }

  deleteWhyChooseItem(id: string): void {
    const data = this.getWhyChoose();
    data.items = data.items.filter((item) => item.id !== id);
    saveToStorage(STORAGE_KEYS.whyChoose, data);
  }

  // ---------------- 3. ABOUT & STATS SECTION ----------------
  getAbout(): AboutSectionContent {
    const data = loadFromStorage<AboutSectionContent>(STORAGE_KEYS.about, DEFAULT_ABOUT_CONTENT);
    if (!data.labImageUrl) data.labImageUrl = labClassImage;
    return data;
  }

  updateAbout(updates: Partial<AboutSectionContent>): AboutSectionContent {
    const current = this.getAbout();
    const next = { ...current, ...updates };
    saveToStorage(STORAGE_KEYS.about, next);
    return next;
  }

  addStat(stat: Omit<InstituteStatItem, 'id'>): InstituteStatItem {
    const about = this.getAbout();
    const created: InstituteStatItem = { ...stat, id: `stat-${Date.now()}` };
    about.stats = [...about.stats, created];
    saveToStorage(STORAGE_KEYS.about, about);
    return created;
  }

  updateStat(id: string, updates: Partial<InstituteStatItem>): void {
    const about = this.getAbout();
    about.stats = about.stats.map((s) => (s.id === id ? { ...s, ...updates } : s));
    saveToStorage(STORAGE_KEYS.about, about);
  }

  deleteStat(id: string): void {
    const about = this.getAbout();
    about.stats = about.stats.filter((s) => s.id !== id);
    saveToStorage(STORAGE_KEYS.about, about);
  }

  // ---------------- 4. STUDENT PROJECTS ("WHAT STUDENTS BUILD") ----------------
  getProjects(): StudentProject[] {
    const list = loadFromStorage<StudentProject[]>(STORAGE_KEYS.projects, STUDENT_PROJECTS);
    let needsSave = false;
    const migrated = list.map((p) => {
      if (p.id === 'proj-4' && p.title === 'Power BI Dashboard') {
        const replacement = STUDENT_PROJECTS.find((item) => item.id === 'proj-4');
        if (replacement) {
          needsSave = true;
          return replacement;
        }
      }
      if (!p.thumbnailUrl) {
        const defaultMatch = STUDENT_PROJECTS.find((item) => item.id === p.id);
        if (defaultMatch?.thumbnailUrl) {
          needsSave = true;
          return { ...p, thumbnailUrl: defaultMatch.thumbnailUrl };
        }
      }
      return p;
    });
    if (needsSave) {
      saveToStorage(STORAGE_KEYS.projects, migrated);
    }
    return migrated;
  }

  addProject(project: Omit<StudentProject, 'id'>): StudentProject {
    const list = this.getProjects();
    const created: StudentProject = { ...project, id: `proj-${Date.now()}` };
    saveToStorage(STORAGE_KEYS.projects, [created, ...list]);
    return created;
  }

  updateProject(id: string, updates: Partial<StudentProject>): void {
    const list = this.getProjects();
    const next = list.map((p) => (p.id === id ? { ...p, ...updates } : p));
    saveToStorage(STORAGE_KEYS.projects, next);
  }

  deleteProject(id: string): void {
    const list = this.getProjects();
    saveToStorage(
      STORAGE_KEYS.projects,
      list.filter((p) => p.id !== id)
    );
  }

  // ---------------- 5. STUDENT TASK VIDEOS (NEW SECTION) ----------------
  getTaskVideos(): StudentTaskVideo[] {
    return loadFromStorage<StudentTaskVideo[]>(STORAGE_KEYS.taskVideos, DEFAULT_TASK_VIDEOS);
  }

  addTaskVideo(video: Omit<StudentTaskVideo, 'id'>): { ok: boolean; item?: StudentTaskVideo } {
    const list = this.getTaskVideos();
    const created: StudentTaskVideo = {
      ...video,
      id: `vid-task-${Date.now()}`
    };
    const ok = saveToStorage(STORAGE_KEYS.taskVideos, [created, ...list]);
    return { ok, item: ok ? created : undefined };
  }

  updateTaskVideo(id: string, updates: Partial<StudentTaskVideo>): boolean {
    const list = this.getTaskVideos();
    const next = list.map((v) => (v.id === id ? { ...v, ...updates } : v));
    return saveToStorage(STORAGE_KEYS.taskVideos, next);
  }

  deleteTaskVideo(id: string): void {
    const list = this.getTaskVideos();
    saveToStorage(
      STORAGE_KEYS.taskVideos,
      list.filter((v) => v.id !== id)
    );
  }

  // ---------------- 6. LEARNING PATHWAYS ----------------
  getPathways(): LearningPathway[] {
    return loadFromStorage<LearningPathway[]>(STORAGE_KEYS.pathways, LEARNING_PATHWAYS);
  }

  addPathway(pathway: Omit<LearningPathway, 'id'>): LearningPathway {
    const list = this.getPathways();
    const created: LearningPathway = { ...pathway, id: `path-${Date.now()}` };
    saveToStorage(STORAGE_KEYS.pathways, [...list, created]);
    return created;
  }

  updatePathway(id: string, updates: Partial<LearningPathway>): void {
    const list = this.getPathways();
    saveToStorage(
      STORAGE_KEYS.pathways,
      list.map((p) => (p.id === id ? { ...p, ...updates } : p))
    );
  }

  deletePathway(id: string): void {
    const list = this.getPathways();
    saveToStorage(
      STORAGE_KEYS.pathways,
      list.filter((p) => p.id !== id)
    );
  }

  // ---------------- 7. LEARNING ENVIRONMENT / GALLERY ----------------
  getGallery(): GallerySectionContent {
    const data = loadFromStorage<GallerySectionContent>(
      STORAGE_KEYS.gallery,
      DEFAULT_GALLERY_CONTENT
    );
    return data;
  }

  updateGalleryMeta(updates: Partial<Omit<GallerySectionContent, 'items'>>): void {
    const current = this.getGallery();
    saveToStorage(STORAGE_KEYS.gallery, { ...current, ...updates });
  }

  addGalleryItem(item: Omit<GalleryEnvironmentItem, 'id'>): { ok: boolean; item?: GalleryEnvironmentItem } {
    const gallery = this.getGallery();
    const created: GalleryEnvironmentItem = {
      ...item,
      imageUrl: item.imageUrl || labClassImage,
      id: `gal-${Date.now()}`
    };
    const ok = saveToStorage(STORAGE_KEYS.gallery, {
      ...gallery,
      items: [created, ...gallery.items]
    });
    return { ok, item: ok ? created : undefined };
  }

  updateGalleryItem(id: string, updates: Partial<GalleryEnvironmentItem>): boolean {
    const gallery = this.getGallery();
    const nextItems = gallery.items.map((it) => (it.id === id ? { ...it, ...updates } : it));
    return saveToStorage(STORAGE_KEYS.gallery, { ...gallery, items: nextItems });
  }

  deleteGalleryItem(id: string): void {
    const gallery = this.getGallery();
    saveToStorage(STORAGE_KEYS.gallery, {
      ...gallery,
      items: gallery.items.filter((it) => it.id !== id)
    });
  }

  // ---------------- 8. FOUNDER / MEET INSTRUCTOR ----------------
  getFounderSection(): InstructorSectionContent {
    const data = loadFromStorage<InstructorSectionContent>(
      STORAGE_KEYS.founder,
      DEFAULT_FOUNDER_CONTENT
    );
    if (!data.imageUrl) data.imageUrl = founderPortraitImage;
    return data;
  }

  updateFounderSection(updates: Partial<InstructorSectionContent>): InstructorSectionContent {
    const current = this.getFounderSection();
    const next = { ...current, ...updates };
    saveToStorage(STORAGE_KEYS.founder, next);
    return next;
  }

  addFounderCredential(cred: Omit<FounderCredential, 'id'>): FounderCredential {
    const founder = this.getFounderSection();
    const created: FounderCredential = { ...cred, id: `cred-${Date.now()}` };
    founder.credentials = [...founder.credentials, created];
    saveToStorage(STORAGE_KEYS.founder, founder);
    return created;
  }

  deleteFounderCredential(id: string): void {
    const founder = this.getFounderSection();
    founder.credentials = founder.credentials.filter((c) => c.id !== id);
    saveToStorage(STORAGE_KEYS.founder, founder);
  }

  // ---------------- 9. STUDENT REVIEWS / TESTIMONIALS ----------------
  getReviews(): Review[] {
    return loadFromStorage<Review[]>(STORAGE_KEYS.reviews, REVIEWS);
  }

  addReview(review: Omit<Review, 'id'>): Review {
    const list = this.getReviews();
    const created: Review = { ...review, id: `rev-${Date.now()}` };
    saveToStorage(STORAGE_KEYS.reviews, [created, ...list]);
    return created;
  }

  updateReview(id: string, updates: Partial<Review>): void {
    const list = this.getReviews();
    saveToStorage(
      STORAGE_KEYS.reviews,
      list.map((r) => (r.id === id ? { ...r, ...updates } : r))
    );
  }

  deleteReview(id: string): void {
    const list = this.getReviews();
    saveToStorage(
      STORAGE_KEYS.reviews,
      list.filter((r) => r.id !== id)
    );
  }

  // ---------------- 10. BLOG POSTS & ADMISSION BANNER ----------------
  getBlogs(): BlogPost[] {
    return loadFromStorage<BlogPost[]>(STORAGE_KEYS.blogs, BLOG_POSTS);
  }

  addBlog(blog: Omit<BlogPost, 'id'>): BlogPost {
    const list = this.getBlogs();
    const created: BlogPost = { ...blog, id: `blog-${Date.now()}` };
    saveToStorage(STORAGE_KEYS.blogs, [created, ...list]);
    return created;
  }

  updateBlog(id: string, updates: Partial<BlogPost>): void {
    const list = this.getBlogs();
    saveToStorage(
      STORAGE_KEYS.blogs,
      list.map((b) => (b.id === id ? { ...b, ...updates } : b))
    );
  }

  deleteBlog(id: string): void {
    const list = this.getBlogs();
    saveToStorage(
      STORAGE_KEYS.blogs,
      list.filter((b) => b.id !== id)
    );
  }

  getAdmissionBanner(): AdmissionBannerContent {
    const data = loadFromStorage<AdmissionBannerContent>(
      STORAGE_KEYS.admissionBanner,
      DEFAULT_ADMISSION_BANNER
    );
    if (!data.imageUrl) data.imageUrl = gradCapImage;
    return data;
  }

  updateAdmissionBanner(updates: Partial<AdmissionBannerContent>): AdmissionBannerContent {
    const current = this.getAdmissionBanner();
    const next = { ...current, ...updates };
    saveToStorage(STORAGE_KEYS.admissionBanner, next);
    return next;
  }

  // ---------------- 11. SERVICES SECTION ----------------
  getServicesSection(): ServicesSectionContent {
    return loadFromStorage<ServicesSectionContent>(
      STORAGE_KEYS.services,
      DEFAULT_SERVICES_CONTENT
    );
  }

  updateServicesMeta(updates: Partial<Omit<ServicesSectionContent, 'items'>>): ServicesSectionContent {
    const current = this.getServicesSection();
    const next: ServicesSectionContent = { ...current, ...updates };
    saveToStorage(STORAGE_KEYS.services, next);
    return next;
  }

  addServiceItem(item: Omit<ServiceItem, 'id'>): ServiceItem {
    const section = this.getServicesSection();
    const created: ServiceItem = { ...item, id: `srv-${Date.now()}` };
    saveToStorage(STORAGE_KEYS.services, {
      ...section,
      items: [...section.items, created]
    });
    return created;
  }

  updateServiceItem(id: string, updates: Partial<ServiceItem>): void {
    const section = this.getServicesSection();
    saveToStorage(STORAGE_KEYS.services, {
      ...section,
      items: section.items.map((it) => (it.id === id ? { ...it, ...updates } : it))
    });
  }

  deleteServiceItem(id: string): void {
    const section = this.getServicesSection();
    saveToStorage(STORAGE_KEYS.services, {
      ...section,
      items: section.items.filter((it) => it.id !== id)
    });
  }

  // ---------------- RESET UTILITIES ----------------
  resetSection(section: keyof typeof STORAGE_KEYS): void {
    localStorage.removeItem(STORAGE_KEYS[section]);
    window.dispatchEvent(new CustomEvent('skillai_data_updated'));
  }

  resetAll(): void {
    Object.values(STORAGE_KEYS).forEach((k) => localStorage.removeItem(k));
    window.dispatchEvent(new CustomEvent('skillai_data_updated'));
  }
}

export const websiteStore = new WebsiteStore();
