import { KnowledgeChunk, KnowledgeSyncState } from '../types';
import { DECEMBER_SPECIAL_PROGRAM, INSTITUTE_INFO } from '../data/instituteData';
import { adminStore } from './adminStore';
import { websiteStore } from './websiteStore';
import { INSTITUTE_FAQS } from './seoService';

type SyncListener = (state: KnowledgeSyncState) => void;

function computeFNV1aHash(input: string): string {
  let hash = 0x811c9dc5;
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return `kb-${(hash >>> 0).toString(16)}`;
}

function extractPublicDomSections(): KnowledgeChunk[] {
  if (typeof document === 'undefined') return [];
  const mainEl = document.querySelector('main');
  if (!mainEl) return [];

  const sections = Array.from(mainEl.querySelectorAll('section[id]'));
  const chunks: KnowledgeChunk[] = [];
  const now = Date.now();

  for (const section of sections) {
    const id = section.getAttribute('id') || '';
    if (!id) continue;

    // Extract clean visible headings & key text up to a safe bound without private portals/modals
    const headings = Array.from(section.querySelectorAll('h1, h2, h3'))
      .map((el) => (el.textContent || '').replace(/\s+/g, ' ').trim())
      .filter(Boolean)
      .slice(0, 6);

    const paragraphs = Array.from(section.querySelectorAll('p'))
      .map((el) => (el.textContent || '').replace(/\s+/g, ' ').trim())
      .filter((txt) => txt.length > 20)
      .slice(0, 6);

    if (headings.length === 0 && paragraphs.length === 0) continue;

    const combined = [
      headings.length ? `Headings: ${headings.join(' | ')}` : '',
      paragraphs.length ? `Highlights: ${paragraphs.join(' ')}` : ''
    ]
      .filter(Boolean)
      .join('\n')
      .slice(0, 1400);

    chunks.push({
      id: `dom-section-${id}`,
      category: 'Webpage Section',
      title: `Page Section (#${id}): ${headings[0] || id}`,
      content: combined,
      keywords: [id, ...headings.slice(0, 3)],
      updatedAt: now
    });
  }

  return chunks;
}

class KnowledgeBaseService {
  private chunks: KnowledgeChunk[] = [];
  private state: KnowledgeSyncState = {
    status: 'idle',
    versionHash: 'init',
    chunkCount: 0,
    lastTrainedAt: null,
    categoryCounts: {}
  };
  private listeners = new Set<SyncListener>();
  private initialized = false;
  private retrainTimer: ReturnType<typeof setTimeout> | null = null;
  private lastSyncedHash = '';

  public subscribe(listener: SyncListener): () => void {
    this.listeners.add(listener);
    listener(this.getState());
    return () => {
      this.listeners.delete(listener);
    };
  }

  public getState(): KnowledgeSyncState {
    return {
      ...this.state,
      categoryCounts: { ...this.state.categoryCounts }
    };
  }

  public getChunks(): KnowledgeChunk[] {
    if (this.chunks.length === 0) {
      this.rebuildLocalChunks();
    }
    return this.chunks;
  }

  private notify() {
    const snapshot = this.getState();
    this.listeners.forEach((cb) => cb(snapshot));
  }

  public rebuildLocalChunks(): { chunks: KnowledgeChunk[]; versionHash: string; categoryCounts: Record<string, number> } {
    const now = Date.now();
    const chunks: KnowledgeChunk[] = [];

    const courses = adminStore.getCourses();
    const instructors = adminStore.getInstructors();
    const classes = adminStore.getScheduledClasses();
    const announcements = adminStore.getAnnouncements();
    const settings = adminStore.getSettings();

    const hero = websiteStore.getHero();
    const whyChoose = websiteStore.getWhyChoose();
    const about = websiteStore.getAbout();
    const services = websiteStore.getServicesSection();
    const projects = websiteStore.getProjects();
    const taskVideos = websiteStore.getTaskVideos();
    const pathways = websiteStore.getPathways();
    const gallery = websiteStore.getGallery();
    const founder = websiteStore.getFounderSection();
    const reviews = websiteStore.getReviews();
    const blogs = websiteStore.getBlogs();
    const admissionBanner = websiteStore.getAdmissionBanner();

    // 1. Anchor Overview: Institute Profile, Contact, Timings & Payment Details
    chunks.push({
      id: 'overview-campus-contact',
      category: 'Campus & Fees',
      title: `${settings.instituteName || INSTITUTE_INFO.name} — Campus, Contact, Payments & Overview`,
      isAnchor: true,
      updatedAt: now,
      keywords: [
        'address',
        'location',
        'nankana',
        'housing colony',
        'phone',
        'whatsapp',
        'email',
        'jazzcash',
        'easypaisa',
        'ubl bank',
        'united bank',
        '0313 4098664',
        '0034361804723',
        'payment',
        'timing',
        'online',
        'physical'
      ],
      content: [
        `Institute Name: ${settings.instituteName || INSTITUTE_INFO.name}`,
        `Tagline: ${settings.tagline || INSTITUTE_INFO.tagline}`,
        `Campus Address: ${settings.address || INSTITUTE_INFO.address}`,
        `Phone & WhatsApp: ${settings.phone || INSTITUTE_INFO.phone} (${INSTITUTE_INFO.phoneInternational})`,
        `Official Email: ${settings.email || INSTITUTE_INFO.email}`,
        `CEO & Founder: ${settings.ceo || INSTITUTE_INFO.founder.name}`,
        `Class Modes: Physical Classroom / AI Workstation Lab (Air-Conditioned) at Y/272 Housing Colony, Nankana Sahib AND Online Live Classes via Zoom/Google Meet with lifetime recorded lectures in Student Portal LMS.`,
        `Standard Batch Timings: Morning Batch (10:00 AM - 12:00 PM), Evening Batch (5:00 PM - 7:00 PM), Night Batch (7:30 PM - 9:30 PM), Weekend Special (Sat & Sun for working professionals).`,
        `Fee Payment Accounts:`,
        `- JazzCash: ${INSTITUTE_INFO.paymentDetails.jazzcash.accountNumber} (${INSTITUTE_INFO.paymentDetails.jazzcash.accountTitle})`,
        `- EasyPaisa: ${INSTITUTE_INFO.paymentDetails.easypaisa.accountNumber} (${INSTITUTE_INFO.paymentDetails.easypaisa.accountTitle})`,
        `- Bank Transfer (${INSTITUTE_INFO.paymentDetails.bankTransfer.bankName}): Account ${INSTITUTE_INFO.paymentDetails.bankTransfer.accountNumber}${INSTITUTE_INFO.paymentDetails.bankTransfer.iban ? `, IBAN ${INSTITUTE_INFO.paymentDetails.bankTransfer.iban}` : ''}, Title: ${INSTITUTE_INFO.paymentDetails.bankTransfer.accountTitle}.`,
        `Certificates: Every graduating student receives an official verified certificate verifiable online in the "Verify Certificate" portal using their Credential ID.`
      ].join('\n')
    });

    // 2. Anchor Overview: Live Courses Directory (always included so list queries stay 100% accurate)
    chunks.push({
      id: 'overview-courses-directory',
      category: 'Courses',
      title: `All Live Courses & Monthly Fees (${courses.length} Programs)`,
      isAnchor: true,
      updatedAt: now,
      keywords: ['all courses', 'course list', 'fees', 'duration', 'programs', ...courses.map((c) => c.title)],
      content: [
        `Total Active Courses Currently Offered: ${courses.length}`,
        ...courses.map(
          (c, i) =>
            `${i + 1}. ${c.title} [${c.categoryLabel}] — Fee: ${c.fee}, Duration: ${c.duration}, Level: ${c.level}, Mode: ${c.mode}. (${c.tagline})`
        )
      ].join('\n')
    });

    // 3. Detailed Chunk per Course (including full syllabus, projects, skills)
    for (const c of courses) {
      const syllabusText = (c.syllabus || [])
        .map((s) => `${s.week} (${s.title}): ${s.topics.join(', ')}`)
        .join(' | ');
      chunks.push({
        id: `course-${c.id}`,
        category: 'Courses',
        title: `Course: ${c.title} (${c.fee} · ${c.duration})`,
        updatedAt: now,
        keywords: [
          c.title,
          c.categoryLabel,
          c.fee,
          c.duration,
          ...c.skillsList
        ],
        content: [
          `Course Title: ${c.title}`,
          `Category: ${c.categoryLabel}`,
          `Tagline: ${c.tagline}`,
          `Description: ${c.description}`,
          `Fee: ${c.fee} (PKR ${c.feePKR})`,
          `Duration: ${c.duration} | Level: ${c.level} | Mode: ${c.mode}`,
          `Training Split: ${c.theoryPercentage}% Theory, ${c.practicalPercentage}% Practical Hands-on`,
          `Prerequisites: ${c.prerequisites}`,
          `Certification Awarded: ${c.certification}`,
          `Skills Taught: ${c.skillsList.join(', ')}`,
          `Real Projects Built: ${c.realProjects.join(', ')}`,
          syllabusText ? `Full Syllabus: ${syllabusText}` : ''
        ]
          .filter(Boolean)
          .join('\n')
      });
    }

    // 3b. December Special 2026 Intensive Cohort (separate session highlight)
    chunks.push({
      id: 'december-special-2026-batch',
      category: 'Courses',
      title: `${DECEMBER_SPECIAL_PROGRAM.instituteLabel}: ${DECEMBER_SPECIAL_PROGRAM.title}`,
      isAnchor: true,
      updatedAt: now,
      keywords: [
        'december special',
        'december 2026',
        'ai automation',
        'agentic ai engineering',
        '30 days',
        '20 classes',
        '10000',
        '15 20 students',
        'n8n',
        'vapi',
        'elevenlabs',
        'supabase',
        'rag'
      ],
      content: [
        `Program: ${DECEMBER_SPECIAL_PROGRAM.title} (${DECEMBER_SPECIAL_PROGRAM.instituteLabel})`,
        `Summary: ${DECEMBER_SPECIAL_PROGRAM.subtitle} | ${DECEMBER_SPECIAL_PROGRAM.dailyStructure}`,
        `Admission Deadline: ${DECEMBER_SPECIAL_PROGRAM.admissionDeadline} (Admissions open now)`,
        `Fee: Rs. 10,000 (Special Launch Fee) | Mode: Online + Physical (SkillAI Tech Institute, Nankana Sahib)`,
        `Level: Beginner to Advanced | Methodology: 80% Practical | Batch Size: ${DECEMBER_SPECIAL_PROGRAM.seatsLabel}`,
        `Urdu Pitch: ${DECEMBER_SPECIAL_PROGRAM.urduHeadline} — ${DECEMBER_SPECIAL_PROGRAM.urduPitch}`,
        `Technologies: ${DECEMBER_SPECIAL_PROGRAM.technologies.join(', ')}`,
        `4-Week Roadmap: ${DECEMBER_SPECIAL_PROGRAM.roadmap.map((w) => `${w.weekLabel} (${w.classesCount}) - ${w.title}: ${w.summary}`).join(' | ')}`,
        `Real Projects Built: ${DECEMBER_SPECIAL_PROGRAM.realProjects.map((p) => p.title).join(', ')}`,
        `Deliverables: ${DECEMBER_SPECIAL_PROGRAM.whatYouGet.join(', ')}`,
        `Admission & WhatsApp: ${DECEMBER_SPECIAL_PROGRAM.whatsapp}`
      ].join('\n')
    });

    // 4. Anchor Overview: SkillAI Business & AI Services
    chunks.push({
      id: 'overview-services-directory',
      category: 'Services',
      title: `SkillAI Business Solutions & Services (${services.items.length} Services)`,
      isAnchor: true,
      updatedAt: now,
      keywords: ['services', 'business solutions', 'agency', 'custom software', ...services.items.map((s) => s.title)],
      content: [
        `Section Heading: ${services.headingLine1} ${services.headingHighlight}`,
        `Overview: ${services.description}`,
        `Consultation Offer: ${services.ctaTitle} — ${services.ctaSubtitle}`,
        ...services.items.map(
          (s, i) =>
            `${i + 1}. ${s.title} [${s.categoryLabel}] — ${s.tagline} (Turnaround: ${s.turnaround}): ${s.description} Deliverables: ${s.deliverables.join('; ')}`
        )
      ].join('\n')
    });

    // Individual service chunks for deep queries
    for (const srv of services.items) {
      chunks.push({
        id: `service-${srv.id}`,
        category: 'Services',
        title: `Business Service: ${srv.title} (${srv.categoryLabel})`,
        updatedAt: now,
        keywords: [srv.title, srv.categoryLabel, srv.tagline, ...srv.deliverables],
        content: [
          `Service: ${srv.title}`,
          `Category: ${srv.categoryLabel}`,
          `Tagline: ${srv.tagline}`,
          `Description: ${srv.description}`,
          `Turnaround Time: ${srv.turnaround}`,
          `Key Deliverables: ${srv.deliverables.join(' | ')}`
        ].join('\n')
      });
    }

    // 5. Hero, Why Choose, About & Institute Stats, Admission Banner
    chunks.push({
      id: 'cms-hero-about-why',
      category: 'About & Highlights',
      title: 'About SkillAI, Stats, Why Choose Us & Admission Banner',
      updatedAt: now,
      keywords: ['about', 'mission', 'vision', 'why choose', 'stats', 'hero', 'admission'],
      content: [
        `Hero Headline: ${hero.headlineLine1} ${hero.headlineHighlight} — ${hero.subtitle} (${hero.trustText})`,
        `Key Pillars: ${hero.pillars.map((p) => p.label).join(', ')}`,
        `Why Choose SkillAI (${whyChoose.heading}): ${whyChoose.description}`,
        ...whyChoose.items.map((w) => `- ${w.title}: ${w.description}`),
        `About SkillAI (${about.headingLine1} ${about.headingHighlight}): ${about.description}`,
        `Mission: ${about.missionText} | Vision: ${about.visionText}`,
        `Campus Lab Highlights: ${about.campusBadgeTitle} (${about.campusBadgeSubtitle}, ${about.campusBadgeTag}). ${about.highlights.join('; ')}`,
        `Institute Stats: ${about.stats.map((st) => `${st.value}${st.suffix} ${st.label}`).join(' | ')}`,
        `Admission Callout: ${admissionBanner.heading} — ${admissionBanner.description}`
      ].join('\n')
    });

    // 6. Founder & Faculty Instructors
    chunks.push({
      id: 'faculty-founder',
      category: 'Instructors',
      title: `Founder & Instructors Directory (${instructors.length} Trainers)`,
      updatedAt: now,
      keywords: ['founder', 'ceo', 'instructor', 'teacher', founder.name, ...instructors.map((i) => i.name)],
      content: [
        `Founder & Lead Instructor: ${founder.name} — ${founder.role}.`,
        `Credentials: ${founder.credentials.map((cr) => cr.label).join(', ')}.`,
        `Bio: ${INSTITUTE_INFO.founder.bio}`,
        `Founder Quote: "${founder.quote}"`,
        `Active Faculty Team:`,
        ...instructors.map(
          (ins) =>
            `- ${ins.name} (${ins.title}, ${ins.qualification}, Status: ${ins.status}): ${ins.bio} | Expertise: ${ins.expertise.join(', ')} | Courses: ${ins.assignedCourses.join(', ')}`
        )
      ].join('\n')
    });

    // 7. Scheduled Live Classes & Timings
    if (classes.length > 0) {
      chunks.push({
        id: 'live-class-schedule',
        category: 'Class Schedule',
        title: `Live & Upcoming Scheduled Classes (${classes.length} Sessions)`,
        updatedAt: now,
        keywords: ['schedule', 'live class', 'zoom', 'lab', 'upcoming', ...classes.map((cl) => cl.courseTitle)],
        content: classes
          .map(
            (cl) =>
              `• ${cl.courseTitle} — Topic: "${cl.topic}" | Instructor: ${cl.instructorName} | ${cl.date} (${cl.day}) at ${cl.time} | Mode: ${cl.mode} | Location: ${cl.classroom} | Status: ${cl.status}`
          )
          .join('\n')
      });
    }

    // 8. Blogs & Knowledge Hub Articles
    if (blogs.length > 0) {
      chunks.push({
        id: 'overview-blogs-list',
        category: 'Blogs',
        title: `SkillAI Knowledge Hub Articles (${blogs.length} Blogs)`,
        updatedAt: now,
        keywords: ['blog', 'articles', 'guides', ...blogs.map((b) => b.title)],
        content: blogs
          .map((b, i) => `${i + 1}. "${b.title}" [${b.category}, ${b.date}, ${b.readTime}]: ${b.summary}`)
          .join('\n')
      });

      for (const post of blogs) {
        chunks.push({
          id: `blog-${post.id}`,
          category: 'Blogs',
          title: `Blog Article: ${post.title}`,
          updatedAt: now,
          keywords: [post.title, post.category, 'article', 'blog'],
          content: [
            `Title: ${post.title}`,
            `Category: ${post.category} | Date: ${post.date} | Read Time: ${post.readTime}`,
            `Summary: ${post.summary}`,
            `Full Article Content:\n${post.content.join('\n')}`
          ].join('\n')
        });
      }
    }

    // 9. Learning Pathways
    if (pathways.length > 0) {
      chunks.push({
        id: 'learning-pathways',
        category: 'Pathways',
        title: `Age-Based Learning Pathways (${pathways.length} Tracks)`,
        updatedAt: now,
        keywords: ['kids', 'teens', 'high school', 'adults', 'professionals', 'pathway', 'age group'],
        content: pathways
          .map(
            (p) =>
              `• ${p.title} (${p.grade}) — ${p.subtitle} (${p.duration}): ${p.description} Key Skills: ${p.keySkills.join(', ')}`
          )
          .join('\n')
      });
    }

    // 10. Student Projects & Student Task Videos
    if (projects.length > 0) {
      chunks.push({
        id: 'student-projects-portfolio',
        category: 'Student Work',
        title: `Student Projects Portfolio (${projects.length} Projects)`,
        updatedAt: now,
        keywords: ['projects', 'portfolio', 'student work', 'build', ...projects.map((p) => p.title)],
        content: projects
          .map(
            (p) =>
              `• ${p.title} by ${p.studentName} (${p.studentRole}, Course: ${p.course}): ${p.summary} Tech Stack: ${p.techStack.join(', ')}. Result: ${p.previewDetails.highlight} (${p.previewDetails.metrics || ''})`
          )
          .join('\n')
      });
    }

    if (taskVideos.length > 0) {
      chunks.push({
        id: 'student-task-videos',
        category: 'Student Work',
        title: `Student Practical Task Video Demos (${taskVideos.length} Demos)`,
        updatedAt: now,
        keywords: ['video', 'task', 'demo', 'showcase', ...taskVideos.map((v) => v.title)],
        content: taskVideos
          .map(
            (v) =>
              `• "${v.title}" by ${v.studentName} (${v.course}, ${v.batch} · ${v.duration}): ${v.description}`
          )
          .join('\n')
      });
    }

    // 11. Campus Gallery & Student Reviews
    if (gallery.items.length > 0 || reviews.length > 0) {
      chunks.push({
        id: 'campus-gallery-reviews',
        category: 'Reviews & Campus',
        title: `Campus Facilities & Student Testimonials (${reviews.length} Reviews)`,
        updatedAt: now,
        keywords: ['reviews', 'testimonials', 'feedback', 'lab', 'campus', 'gallery'],
        content: [
          `Gallery Highlights (${gallery.heading}): ${gallery.description}`,
          ...gallery.items.map((g) => `- ${g.title} [${g.category}]: ${g.subtitle}`),
          `Verified Student Reviews:`,
          ...reviews.map((r) => `- ${r.studentName} (${r.course}, ${r.city}, ${r.rating}/5 ★): "${r.comment}"`)
        ].join('\n')
      });
    }

    // 12. Announcements (Public Notice Board)
    if (announcements.length > 0) {
      chunks.push({
        id: 'institute-announcements',
        category: 'Announcements',
        title: `Latest Institute Announcements (${announcements.length} Notices)`,
        updatedAt: now,
        keywords: ['announcement', 'news', 'notice', 'orientation', 'workshop'],
        content: announcements
          .map((a) => `• [${a.priority.toUpperCase()}] ${a.title} (${a.date}, by ${a.author}): ${a.content}`)
          .join('\n')
      });
    }

    // 13. FAQs
    for (const faq of INSTITUTE_FAQS) {
      chunks.push({
        id: `faq-${faq.id}`,
        category: 'FAQs',
        title: `FAQ: ${faq.question}`,
        updatedAt: now,
        keywords: ['faq', faq.category, faq.question],
        content: `Question: ${faq.question}\nCategory: ${faq.category}\nAnswer: ${faq.answer}`
      });
    }

    // 14. Dynamic DOM Public Sections Snapshot (captures any newly added public page blocks)
    const domSections = extractPublicDomSections();
    chunks.push(...domSections);

    const categoryCounts: Record<string, number> = {};
    for (const chunk of chunks) {
      categoryCounts[chunk.category] = (categoryCounts[chunk.category] || 0) + 1;
    }

    const hashPayload = chunks
      .map((ch) => `${ch.id}|${ch.title}|${ch.content}`)
      .join('\n');
    const versionHash = computeFNV1aHash(hashPayload);

    this.chunks = chunks;
    this.state = {
      ...this.state,
      versionHash,
      chunkCount: chunks.length,
      categoryCounts
    };

    return { chunks, versionHash, categoryCounts };
  }

  public async syncToServer(force = false): Promise<KnowledgeSyncState> {
    const { chunks, versionHash, categoryCounts } = this.rebuildLocalChunks();

    if (!force && this.lastSyncedHash === versionHash && this.state.status === 'synced') {
      this.notify();
      return this.getState();
    }

    this.state = {
      ...this.state,
      status: 'training',
      versionHash,
      chunkCount: chunks.length,
      categoryCounts,
      errorMessage: undefined
    };
    this.notify();

    try {
      const res = await fetch('/api/assistant/train', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ versionHash, chunks })
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData?.error || `Sync failed (${res.status})`);
      }

      const data = await res.json();
      this.lastSyncedHash = versionHash;
      this.state = {
        status: 'synced',
        versionHash: data.versionHash || versionHash,
        chunkCount: data.chunkCount || chunks.length,
        lastTrainedAt: data.trainedAt || Date.now(),
        categoryCounts: data.categoryCounts || categoryCounts
      };
      this.notify();
      return this.getState();
    } catch (err) {
      this.state = {
        ...this.state,
        status: 'error',
        errorMessage: err instanceof Error ? err.message : 'Unable to sync webpage knowledge.'
      };
      this.notify();
      return this.getState();
    }
  }

  public initAutoTrainer(): () => void {
    if (typeof window === 'undefined') return () => {};
    if (this.initialized) {
      return () => {};
    }
    this.initialized = true;

    // Initial build & server sync (delayed slightly so DOM sections have rendered)
    setTimeout(() => {
      void this.syncToServer(true);
    }, 350);

    const scheduleAutoRetrain = () => {
      if (this.retrainTimer) clearTimeout(this.retrainTimer);
      this.retrainTimer = setTimeout(() => {
        void this.syncToServer(false);
      }, 350);
    };

    window.addEventListener('skillai_data_updated', scheduleAutoRetrain);
    window.addEventListener('storage', scheduleAutoRetrain);

    return () => {
      window.removeEventListener('skillai_data_updated', scheduleAutoRetrain);
      window.removeEventListener('storage', scheduleAutoRetrain);
      if (this.retrainTimer) clearTimeout(this.retrainTimer);
      this.initialized = false;
    };
  }

  public getDynamicQuickPrompts(): string[] {
    const courses = adminStore.getCourses();
    const services = websiteStore.getServicesSection().items;
    const popularCourse = courses.find((c) => c.popular) || courses[0];
    const firstService = services[0];

    return [
      popularCourse
        ? `${popularCourse.title} ki fee aur syllabus kya hai?`
        : 'Agentic AI course ki fee kya hai?',
      `Total ${courses.length} courses aur unki fees batayein`,
      firstService
        ? `Business ke liye ${firstService.title} & AI services kya hain?`
        : 'SkillAI business services kya hain?',
      'Online + Physical classes timings & campus address?'
    ];
  }
}

export const knowledgeBaseService = new KnowledgeBaseService();
