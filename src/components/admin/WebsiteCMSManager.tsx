import React, { useState, useEffect } from 'react';
import {
  Globe,
  Video,
  FileText,
  Sparkles,
  Layers,
  Image as ImageIcon,
  Award,
  Users,
  MessageSquareQuote,
  Compass,
  Plus,
  Edit3,
  Trash2,
  Save,
  RotateCcw,
  Upload,
  CheckCircle2,
  AlertTriangle,
  BookOpen,
  ExternalLink,
  Star,
  Briefcase
} from 'lucide-react';
import { websiteStore } from '../../services/websiteStore';
import { adminStore } from '../../services/adminStore';
import {
  HeroSectionContent,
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
  Review,
  BlogPost,
  AdmissionBannerContent,
  ServicesSectionContent,
  ServiceItem,
  ServiceCategory
} from '../../types';
import { extractYouTubeId } from '../StudentTaskVideosSection';

export type CMSSectionKey =
  | 'task-videos'
  | 'services'
  | 'blog'
  | 'hero'
  | 'projects'
  | 'gallery'
  | 'why-choose'
  | 'about'
  | 'pathways'
  | 'founder'
  | 'reviews';

interface WebsiteCMSManagerProps {
  initialSection?: CMSSectionKey;
  onDataChange: () => void;
  onNavigateCourses: () => void;
}

export const WebsiteCMSManager: React.FC<WebsiteCMSManagerProps> = ({
  initialSection = 'task-videos',
  onDataChange,
  onNavigateCourses
}) => {
  const [activeSection, setActiveSection] = useState<CMSSectionKey>(initialSection);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [confirmResetTarget, setConfirmResetTarget] = useState<string | null>(null);

  useEffect(() => {
    setActiveSection(initialSection);
  }, [initialSection]);

  // All live states
  const [hero, setHero] = useState<HeroSectionContent>(() => websiteStore.getHero());
  const [whyChoose, setWhyChoose] = useState<WhyChooseSectionContent>(() => websiteStore.getWhyChoose());
  const [about, setAbout] = useState<AboutSectionContent>(() => websiteStore.getAbout());
  const [projects, setProjects] = useState<StudentProject[]>(() => websiteStore.getProjects());
  const [taskVideos, setTaskVideos] = useState<StudentTaskVideo[]>(() => websiteStore.getTaskVideos());
  const [pathways, setPathways] = useState<LearningPathway[]>(() => websiteStore.getPathways());
  const [gallery, setGallery] = useState<GallerySectionContent>(() => websiteStore.getGallery());
  const [founder, setFounder] = useState<InstructorSectionContent>(() => websiteStore.getFounderSection());
  const [reviews, setReviews] = useState<Review[]>(() => websiteStore.getReviews());
  const [blogs, setBlogs] = useState<BlogPost[]>(() => websiteStore.getBlogs());
  const [banner, setBanner] = useState<AdmissionBannerContent>(() => websiteStore.getAdmissionBanner());
  const [servicesSection, setServicesSection] = useState<ServicesSectionContent>(() =>
    websiteStore.getServicesSection()
  );
  const courseTitles = adminStore.getCourses().map((c) => c.title);

  const reloadAll = () => {
    setHero(websiteStore.getHero());
    setWhyChoose(websiteStore.getWhyChoose());
    setAbout(websiteStore.getAbout());
    setProjects(websiteStore.getProjects());
    setTaskVideos(websiteStore.getTaskVideos());
    setPathways(websiteStore.getPathways());
    setGallery(websiteStore.getGallery());
    setFounder(websiteStore.getFounderSection());
    setReviews(websiteStore.getReviews());
    setBlogs(websiteStore.getBlogs());
    setBanner(websiteStore.getAdmissionBanner());
    setServicesSection(websiteStore.getServicesSection());
    onDataChange();
  };

  useEffect(() => {
    window.addEventListener('skillai_data_updated', reloadAll);
    return () => window.removeEventListener('skillai_data_updated', reloadAll);
  }, []);

  const notify = (text: string, type: 'success' | 'error' = 'success') => {
    setFeedback({ type, text });
    window.setTimeout(() => setFeedback(null), 3500);
  };

  const handleImageFileUpload = (
    file: File,
    onLoaded: (dataUrl: string) => void,
    maxMb = 1.2
  ) => {
    if (file.size > maxMb * 1024 * 1024) {
      notify(`Image size should be under ${maxMb}MB for browser storage. Paste an external URL for larger files.`, 'error');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onLoaded(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleVideoFileUpload = (file: File, onLoaded: (dataUrl: string) => void) => {
    if (file.size > 2.5 * 1024 * 1024) {
      notify('Video clip is larger than 2.5MB. For full videos, please paste a YouTube, Vimeo, Google Drive, or MP4 URL.', 'error');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onLoaded(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  // ---------------- FORM STATES FOR ADD / EDIT ----------------
  // 1. Task Videos Form
  const emptyVideoForm = {
    title: '',
    studentName: '',
    course: courseTitles[0] || 'Agentic AI & Automation',
    batch: 'Batch 4',
    taskTopic: '',
    duration: '03:30',
    videoUrl: '',
    thumbnailUrl: '',
    description: '',
    publishedDate: new Date().toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' }),
    featured: true
  };
  const [videoForm, setVideoForm] = useState(emptyVideoForm);
  const [editingVideoId, setEditingVideoId] = useState<string | null>(null);
  const [showVideoForm, setShowVideoForm] = useState(false);

  // 2. Hero Pillar Form
  const [newPillarLabel, setNewPillarLabel] = useState('');
  const [newPillarIcon, setNewPillarIcon] = useState('Code2');

  // 3. Why Choose Item Form
  const [whyItemForm, setWhyItemForm] = useState<Omit<WhyChooseItem, 'id'>>({
    title: '',
    description: '',
    icon: 'Cpu'
  });
  const [editingWhyId, setEditingWhyId] = useState<string | null>(null);

  // 4. About Stat & Highlight Forms
  const [statForm, setStatForm] = useState<Omit<InstituteStatItem, 'id'>>({
    value: 100,
    suffix: '+',
    label: '',
    icon: 'Users'
  });
  const [editingStatId, setEditingStatId] = useState<string | null>(null);
  const [newHighlight, setNewHighlight] = useState('');

  // 5. Projects Form
  const emptyProjectForm = {
    title: '',
    studentName: '',
    studentRole: 'Student, Batch 4',
    course: courseTitles[0] || 'Agentic AI & Automation',
    category: 'ai' as StudentProject['category'],
    demoType: 'chatbot' as StudentProject['demoType'],
    thumbnailUrl: '',
    summary: '',
    techStackText: 'React, OpenAI API, n8n',
    highlight: '',
    featuresText: '',
    metrics: ''
  };
  const [projectForm, setProjectForm] = useState(emptyProjectForm);
  const [editingProjectId, setEditingProjectId] = useState<string | null>(null);
  const [showProjectForm, setShowProjectForm] = useState(false);

  // 6. Gallery Form
  const emptyGalleryForm = {
    title: '',
    subtitle: '',
    category: 'Campus Facilities',
    imageUrl: ''
  };
  const [galleryForm, setGalleryForm] = useState(emptyGalleryForm);
  const [editingGalleryId, setEditingGalleryId] = useState<string | null>(null);
  const [showGalleryForm, setShowGalleryForm] = useState(false);

  // 7. Pathways Form
  const emptyPathwayForm = {
    title: '',
    grade: '',
    subtitle: '',
    duration: '2 Months',
    gradient: 'from-cyan-500/20 via-blue-500/10 to-transparent',
    textColor: 'text-cyan-400',
    borderColor: 'border-cyan-500/40 hover:border-cyan-400',
    icon: 'Cpu',
    description: '',
    keySkillsText: 'Prompt Engineering, Python Basics'
  };
  const [pathwayForm, setPathwayForm] = useState(emptyPathwayForm);
  const [editingPathwayId, setEditingPathwayId] = useState<string | null>(null);
  const [showPathwayForm, setShowPathwayForm] = useState(false);

  // 8. Founder Credential Form
  const [newCredLabel, setNewCredLabel] = useState('');
  const [newCredIcon, setNewCredIcon] = useState('GraduationCap');

  // 9. Reviews Form
  const emptyReviewForm = {
    studentName: '',
    course: courseTitles[0] || 'Agentic AI & Automation',
    rating: 5,
    comment: '',
    avatarBg: 'bg-cyan-600',
    city: 'Nankana Sahib'
  };
  const [reviewForm, setReviewForm] = useState(emptyReviewForm);
  const [editingReviewId, setEditingReviewId] = useState<string | null>(null);
  const [showReviewForm, setShowReviewForm] = useState(false);

  // 10. Blog Form
  const emptyBlogForm = {
    title: '',
    date: new Date().toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' }),
    readTime: '4 min read',
    category: 'AI Trends',
    imageUrl: '',
    summary: '',
    contentText: ''
  };
  const [blogForm, setBlogForm] = useState(emptyBlogForm);
  const [editingBlogId, setEditingBlogId] = useState<string | null>(null);
  const [showBlogForm, setShowBlogForm] = useState(false);

  // 11. Services Form
  const emptyServiceForm = {
    title: '',
    category: 'ai-bots' as ServiceCategory,
    categoryLabel: 'AI & Chatbots',
    tagline: '',
    description: '',
    icon: 'Bot',
    deliverablesText: '',
    turnaround: '5–10 Days Delivery',
    featured: false
  };
  const [serviceForm, setServiceForm] = useState(emptyServiceForm);
  const [editingServiceId, setEditingServiceId] = useState<string | null>(null);
  const [showServiceForm, setShowServiceForm] = useState(false);

  const navTabs: Array<{ id: CMSSectionKey; label: string; icon: React.ComponentType<{ className?: string }>; count?: number }> = [
    { id: 'task-videos', label: 'Task Videos', icon: Video, count: taskVideos.length },
    { id: 'services', label: 'Services', icon: Briefcase, count: servicesSection.items.length },
    { id: 'blog', label: 'Blog & Admission', icon: FileText, count: blogs.length },
    { id: 'hero', label: 'Hero Section', icon: Sparkles },
    { id: 'projects', label: 'Student Build', icon: Layers, count: projects.length },
    { id: 'gallery', label: 'Learning Environment', icon: ImageIcon, count: gallery.items.length },
    { id: 'why-choose', label: 'Why Choose', icon: Award, count: whyChoose.items.length },
    { id: 'about', label: 'About & Stats', icon: Users, count: about.stats.length },
    { id: 'pathways', label: 'Pathways', icon: Compass, count: pathways.length },
    { id: 'founder', label: 'Founder', icon: Users },
    { id: 'reviews', label: 'Reviews', icon: MessageSquareQuote, count: reviews.length }
  ];

  // ---------------- SUBMIT HANDLERS ----------------
  const handleSaveVideo = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingVideoId) {
      const ok = websiteStore.updateTaskVideo(editingVideoId, videoForm);
      if (!ok) {
        notify('Storage limit reached. Use a YouTube/MP4 URL instead of a large file upload.', 'error');
        return;
      }
      notify('Student task video updated on live website.');
    } else {
      const res = websiteStore.addTaskVideo(videoForm);
      if (!res.ok) {
        notify('Storage limit reached. Use a YouTube/MP4 URL instead of a large file upload.', 'error');
        return;
      }
      notify('New student task video published to webpage.');
    }
    setEditingVideoId(null);
    setVideoForm(emptyVideoForm);
    setShowVideoForm(false);
    reloadAll();
  };

  const handleSaveProject = (e: React.FormEvent) => {
    e.preventDefault();
    const payload: Omit<StudentProject, 'id'> = {
      title: projectForm.title,
      studentName: projectForm.studentName,
      studentRole: projectForm.studentRole,
      course: projectForm.course,
      category: projectForm.category,
      demoType: projectForm.demoType,
      thumbnailUrl: projectForm.thumbnailUrl.trim() || undefined,
      summary: projectForm.summary,
      techStack: projectForm.techStackText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      previewDetails: {
        highlight: projectForm.highlight || projectForm.summary,
        features: projectForm.featuresText
          .split('\n')
          .map((f) => f.trim())
          .filter(Boolean),
        metrics: projectForm.metrics || undefined
      }
    };
    if (editingProjectId) {
      websiteStore.updateProject(editingProjectId, payload);
      notify('Student project updated.');
    } else {
      websiteStore.addProject(payload);
      notify('New student project added.');
    }
    setEditingProjectId(null);
    setProjectForm(emptyProjectForm);
    setShowProjectForm(false);
    reloadAll();
  };

  const handleSaveGalleryItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingGalleryId) {
      const ok = websiteStore.updateGalleryItem(editingGalleryId, galleryForm);
      if (!ok) {
        notify('Storage quota exceeded. Please use a smaller image or image URL.', 'error');
        return;
      }
      notify('Gallery card updated.');
    } else {
      const res = websiteStore.addGalleryItem(galleryForm);
      if (!res.ok) {
        notify('Storage quota exceeded. Please use a smaller image or image URL.', 'error');
        return;
      }
      notify('Gallery card added to Learning Environment.');
    }
    setEditingGalleryId(null);
    setGalleryForm(emptyGalleryForm);
    setShowGalleryForm(false);
    reloadAll();
  };

  const handleSavePathway = (e: React.FormEvent) => {
    e.preventDefault();
    const payload: Omit<LearningPathway, 'id'> = {
      title: pathwayForm.title,
      grade: pathwayForm.grade,
      subtitle: pathwayForm.subtitle,
      duration: pathwayForm.duration,
      gradient: pathwayForm.gradient,
      textColor: pathwayForm.textColor,
      borderColor: pathwayForm.borderColor,
      icon: pathwayForm.icon,
      description: pathwayForm.description,
      keySkills: pathwayForm.keySkillsText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean)
    };
    if (editingPathwayId) {
      websiteStore.updatePathway(editingPathwayId, payload);
      notify('Learning pathway updated.');
    } else {
      websiteStore.addPathway(payload);
      notify('Learning pathway added.');
    }
    setEditingPathwayId(null);
    setPathwayForm(emptyPathwayForm);
    setShowPathwayForm(false);
    reloadAll();
  };

  const handleSaveReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingReviewId) {
      websiteStore.updateReview(editingReviewId, reviewForm);
      notify('Student review updated.');
    } else {
      websiteStore.addReview(reviewForm);
      notify('New student review published.');
    }
    setEditingReviewId(null);
    setReviewForm(emptyReviewForm);
    setShowReviewForm(false);
    reloadAll();
  };

  const handleSaveBlog = (e: React.FormEvent) => {
    e.preventDefault();
    const contentArr = blogForm.contentText
      .split('\n\n')
      .map((p) => p.trim())
      .filter(Boolean);
    const payload: Omit<BlogPost, 'id'> = {
      title: blogForm.title,
      date: blogForm.date,
      readTime: blogForm.readTime,
      category: blogForm.category,
      imageUrl: blogForm.imageUrl.trim() || undefined,
      summary: blogForm.summary,
      content: contentArr.length > 0 ? contentArr : [blogForm.summary]
    };
    if (editingBlogId) {
      websiteStore.updateBlog(editingBlogId, payload);
      notify('Blog article updated.');
    } else {
      websiteStore.addBlog(payload);
      notify('New blog article published.');
    }
    setEditingBlogId(null);
    setBlogForm(emptyBlogForm);
    setShowBlogForm(false);
    reloadAll();
  };

  const CATEGORY_LABELS: Record<ServiceCategory, string> = {
    'ai-bots': 'AI & Chatbots',
    automation: 'Automation',
    'web-apps': 'Web & Apps',
    'growth-ads': 'Growth & Ads'
  };

  const handleSaveService = (e: React.FormEvent) => {
    e.preventDefault();
    const deliverables = serviceForm.deliverablesText
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean);
    const payload: Omit<ServiceItem, 'id'> = {
      title: serviceForm.title,
      category: serviceForm.category,
      categoryLabel: CATEGORY_LABELS[serviceForm.category],
      tagline: serviceForm.tagline || CATEGORY_LABELS[serviceForm.category],
      description: serviceForm.description,
      icon: serviceForm.icon,
      deliverables: deliverables.length > 0 ? deliverables : ['Custom Business Deployment'],
      turnaround: serviceForm.turnaround || '5–10 Days Delivery',
      featured: serviceForm.featured
    };
    if (editingServiceId) {
      websiteStore.updateServiceItem(editingServiceId, payload);
      notify('Service card updated on live webpage.');
    } else {
      websiteStore.addServiceItem(payload);
      notify('New service card published to webpage.');
    }
    setEditingServiceId(null);
    setServiceForm(emptyServiceForm);
    setShowServiceForm(false);
    reloadAll();
  };

  return (
    <div className="space-y-5 text-left text-xs">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pb-3 border-b border-slate-800">
        <div>
          <h2 className="text-xl font-bold font-display text-white flex items-center gap-2">
            <Globe className="w-5 h-5 text-cyan-400" />
            <span>Website Sections CMS & Task Videos</span>
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Add, edit, or delete content across every public webpage section — updates reflect immediately on the live site.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onNavigateCourses}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-cyan-500/30 text-cyan-300 font-semibold cursor-pointer"
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>Manage Courses Catalog</span>
          </button>

          <button
            type="button"
            onClick={() => setConfirmResetTarget('all')}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-rose-950/40 hover:bg-rose-900/50 border border-rose-500/30 text-rose-300 font-semibold cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Website Defaults</span>
          </button>
        </div>
      </div>

      {/* Inline Feedback Toast */}
      {feedback && (
        <div
          className={`p-3 rounded-xl border flex items-center gap-2 font-semibold ${
            feedback.type === 'success'
              ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
              : 'bg-rose-500/15 border-rose-500/40 text-rose-300'
          }`}
        >
          {feedback.type === 'success' ? (
            <CheckCircle2 className="w-4 h-4 shrink-0" />
          ) : (
            <AlertTriangle className="w-4 h-4 shrink-0" />
          )}
          <span>{feedback.text}</span>
        </div>
      )}

      {/* Confirm Reset Inline Modal */}
      {confirmResetTarget && (
        <div className="p-4 rounded-2xl bg-rose-950/40 border border-rose-500/40 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-0.5">
            <div className="font-bold text-white">Restore Default Website Content?</div>
            <div className="text-slate-300">
              This will restore all edited sections and default sample entries.
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setConfirmResetTarget(null)}
              className="px-3 py-1.5 rounded-lg bg-slate-800 text-slate-200 font-semibold cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={() => {
                websiteStore.resetAll();
                setConfirmResetTarget(null);
                reloadAll();
                notify('All webpage sections restored to defaults.');
              }}
              className="px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white font-bold cursor-pointer"
            >
              Confirm Restore
            </button>
          </div>
        </div>
      )}

      {/* Section Switcher Bar */}
      <div className="flex flex-wrap gap-1.5 bg-[#061226] p-2 rounded-2xl border border-slate-800">
        {navTabs.map((tab) => {
          const Icon = tab.icon;
          const active = activeSection === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveSection(tab.id)}
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl font-semibold transition-all cursor-pointer ${
                active
                  ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-slate-950 font-bold shadow'
                  : 'bg-[#030914] text-slate-300 hover:text-white border border-slate-800'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
              {typeof tab.count === 'number' && (
                <span
                  className={`px-1.5 py-0.2 rounded-full text-[10px] font-mono ${
                    active ? 'bg-black/25 text-slate-950' : 'bg-slate-800 text-cyan-300'
                  }`}
                >
                  {tab.count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* ============================================================
          1. STUDENT TASK VIDEOS CRUD
         ============================================================ */}
      {activeSection === 'task-videos' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-[#061226] p-4 rounded-2xl border border-cyan-500/20">
            <div>
              <h3 className="text-base font-bold text-white">Student Task Videos Section</h3>
              <p className="text-slate-400">
                Add student practical task videos via YouTube, Vimeo, Google Drive, MP4 URL, or small clip upload (&lt;2.5MB).
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setEditingVideoId(null);
                setVideoForm(emptyVideoForm);
                setShowVideoForm((s) => !s);
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-amber-400 to-yellow-400 text-slate-950 font-bold shadow cursor-pointer shrink-0"
            >
              <Plus className="w-4 h-4" />
              <span>{showVideoForm ? 'Close Form' : 'Add Student Task Video'}</span>
            </button>
          </div>

          {showVideoForm && (
            <form
              onSubmit={handleSaveVideo}
              className="p-5 rounded-2xl bg-[#061226] border border-cyan-500/30 space-y-4"
            >
              <div className="font-bold text-sm text-white">
                {editingVideoId ? 'Edit Student Task Video' : 'Publish New Student Task Video'}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                <div>
                  <label className="block text-slate-400 mb-1">Video Title *</label>
                  <input
                    required
                    type="text"
                    value={videoForm.title}
                    onChange={(e) => setVideoForm({ ...videoForm, title: e.target.value })}
                    placeholder="e.g. WhatsApp AI Order Bot"
                    className="w-full bg-[#030914] border border-slate-700 rounded-xl px-3 py-2 text-white"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 mb-1">Student Name *</label>
                  <input
                    required
                    type="text"
                    value={videoForm.studentName}
                    onChange={(e) => setVideoForm({ ...videoForm, studentName: e.target.value })}
                    placeholder="e.g. Muhammad Ali"
                    className="w-full bg-[#030914] border border-slate-700 rounded-xl px-3 py-2 text-white"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 mb-1">Course *</label>
                  <input
                    required
                    list="cms-course-list"
                    type="text"
                    value={videoForm.course}
                    onChange={(e) => setVideoForm({ ...videoForm, course: e.target.value })}
                    className="w-full bg-[#030914] border border-slate-700 rounded-xl px-3 py-2 text-white"
                  />
                  <datalist id="cms-course-list">
                    {courseTitles.map((ct) => (
                      <option key={ct} value={ct} />
                    ))}
                  </datalist>
                </div>
                <div>
                  <label className="block text-slate-400 mb-1">Batch</label>
                  <input
                    type="text"
                    value={videoForm.batch}
                    onChange={(e) => setVideoForm({ ...videoForm, batch: e.target.value })}
                    placeholder="Batch 4"
                    className="w-full bg-[#030914] border border-slate-700 rounded-xl px-3 py-2 text-white"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 mb-1">Task Topic *</label>
                  <input
                    required
                    type="text"
                    value={videoForm.taskTopic}
                    onChange={(e) => setVideoForm({ ...videoForm, taskTopic: e.target.value })}
                    placeholder="Week 5 Lab Task · n8n Webhook"
                    className="w-full bg-[#030914] border border-slate-700 rounded-xl px-3 py-2 text-white"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 mb-1">Duration</label>
                  <input
                    type="text"
                    value={videoForm.duration}
                    onChange={(e) => setVideoForm({ ...videoForm, duration: e.target.value })}
                    placeholder="03:45"
                    className="w-full bg-[#030914] border border-slate-700 rounded-xl px-3 py-2 text-white font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-400 mb-1">
                    YouTube Video Link * (watch, youtu.be, shorts, live, or MP4 URL)
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={videoForm.videoUrl}
                      onChange={(e) => setVideoForm({ ...videoForm, videoUrl: e.target.value })}
                      placeholder="https://www.youtube.com/watch?v=... or https://youtu.be/..."
                      className="flex-1 bg-[#030914] border border-slate-700 rounded-xl px-3 py-2 text-white"
                    />
                    <label className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-cyan-300 font-semibold inline-flex items-center gap-1 cursor-pointer shrink-0">
                      <Upload className="w-3.5 h-3.5" />
                      <span>Clip</span>
                      <input
                        type="file"
                        accept="video/*"
                        className="hidden"
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          if (f) handleVideoFileUpload(f, (dataUrl) => setVideoForm((v) => ({ ...v, videoUrl: dataUrl })));
                        }}
                      />
                    </label>
                  </div>
                  {(() => {
                    const detectedYtId = extractYouTubeId(videoForm.videoUrl);
                    if (!detectedYtId) return null;
                    return (
                      <div className="mt-1.5 flex items-center justify-between text-[11px] text-emerald-400 font-mono">
                        <span>✓ YouTube video ready (ID: {detectedYtId}) — View-only, no download</span>
                        {videoForm.thumbnailUrl && (
                          <button
                            type="button"
                            onClick={() => setVideoForm((v) => ({ ...v, thumbnailUrl: '' }))}
                            className="text-cyan-300 underline cursor-pointer ml-2"
                          >
                            Use YouTube Thumbnail
                          </button>
                        )}
                      </div>
                    );
                  })()}
                </div>

                <div>
                  <label className="block text-slate-400 mb-1">Custom Thumbnail Image URL (leave blank for YouTube thumbnail)</label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={videoForm.thumbnailUrl}
                      onChange={(e) => setVideoForm({ ...videoForm, thumbnailUrl: e.target.value })}
                      placeholder="Auto-generated from YouTube if blank"
                      className="flex-1 bg-[#030914] border border-slate-700 rounded-xl px-3 py-2 text-white"
                    />
                    <label className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-cyan-300 font-semibold inline-flex items-center gap-1 cursor-pointer shrink-0">
                      <Upload className="w-3.5 h-3.5" />
                      <span>Image</span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          if (f) handleImageFileUpload(f, (dataUrl) => setVideoForm((v) => ({ ...v, thumbnailUrl: dataUrl })));
                        }}
                      />
                    </label>
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-slate-400 mb-1">Description *</label>
                <textarea
                  required
                  rows={2}
                  value={videoForm.description}
                  onChange={(e) => setVideoForm({ ...videoForm, description: e.target.value })}
                  placeholder="Describe what the student built and demonstrated in this task video..."
                  className="w-full bg-[#030914] border border-slate-700 rounded-xl p-3 text-white"
                />
              </div>

              <div className="flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setShowVideoForm(false);
                    setEditingVideoId(null);
                  }}
                  className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Save className="w-4 h-4" />
                  <span>{editingVideoId ? 'Save Changes' : 'Publish Task Video'}</span>
                </button>
              </div>
            </form>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {taskVideos.map((vid) => (
              <div
                key={vid.id}
                className="p-4 rounded-2xl bg-[#061226] border border-slate-800 hover:border-cyan-500/40 flex flex-col justify-between gap-3"
              >
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-[11px] font-mono text-cyan-400">
                    <span>{vid.course}</span>
                    <span>{vid.duration}</span>
                  </div>
                  <h4 className="text-sm font-bold text-white">{vid.title}</h4>
                  <p className="text-slate-400 line-clamp-2">{vid.description}</p>
                  <div className="text-[11px] text-slate-300 font-medium pt-1">
                    Student: <span className="text-amber-300">{vid.studentName}</span> · {vid.batch}
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-800 flex items-center justify-between">
                  <span className="text-[10px] font-mono text-slate-400 truncate max-w-[160px]">
                    {extractYouTubeId(vid.videoUrl)
                      ? 'YouTube Stream (No Download)'
                      : vid.videoUrl
                      ? 'Video Stream Linked'
                      : 'Demo Walkthrough'}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingVideoId(vid.id);
                        setVideoForm({
                          title: vid.title,
                          studentName: vid.studentName,
                          course: vid.course,
                          batch: vid.batch,
                          taskTopic: vid.taskTopic,
                          duration: vid.duration,
                          videoUrl: vid.videoUrl,
                          thumbnailUrl: vid.thumbnailUrl || '',
                          description: vid.description,
                          publishedDate: vid.publishedDate,
                          featured: Boolean(vid.featured)
                        });
                        setShowVideoForm(true);
                      }}
                      className="p-1.5 rounded-lg bg-slate-800 hover:bg-cyan-600 text-cyan-300 hover:text-white cursor-pointer"
                      title="Edit Video"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        websiteStore.deleteTaskVideo(vid.id);
                        reloadAll();
                        notify('Student task video removed.');
                      }}
                      className="p-1.5 rounded-lg bg-rose-950/60 hover:bg-rose-600 text-rose-300 hover:text-white cursor-pointer"
                      title="Delete Video"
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

      {/* ============================================================
          2. BLOG POSTS & ADMISSION BANNER CRUD
         ============================================================ */}
      {activeSection === 'blog' && (
        <div className="space-y-6">
          {/* Blog Articles Management */}
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-[#061226] p-4 rounded-2xl border border-cyan-500/20">
              <div>
                <h3 className="text-base font-bold text-white">AI Knowledge Hub / Blog Articles</h3>
                <p className="text-slate-400">Add, edit, or delete blog articles displayed on the homepage.</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setEditingBlogId(null);
                  setBlogForm(emptyBlogForm);
                  setShowBlogForm((s) => !s);
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-amber-400 to-yellow-400 text-slate-950 font-bold cursor-pointer shrink-0"
              >
                <Plus className="w-4 h-4" />
                <span>{showBlogForm ? 'Close Form' : 'Add Blog Post'}</span>
              </button>
            </div>

            {showBlogForm && (
              <form onSubmit={handleSaveBlog} className="p-5 rounded-2xl bg-[#061226] border border-cyan-500/30 space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  <div className="sm:col-span-2">
                    <label className="block text-slate-400 mb-1">Article Title *</label>
                    <input
                      required
                      type="text"
                      value={blogForm.title}
                      onChange={(e) => setBlogForm({ ...blogForm, title: e.target.value })}
                      className="w-full bg-[#030914] border border-slate-700 rounded-xl px-3 py-2 text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-400 mb-1">Category *</label>
                    <input
                      required
                      type="text"
                      value={blogForm.category}
                      onChange={(e) => setBlogForm({ ...blogForm, category: e.target.value })}
                      className="w-full bg-[#030914] border border-slate-700 rounded-xl px-3 py-2 text-white"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-slate-400 mb-1">Date</label>
                      <input
                        type="text"
                        value={blogForm.date}
                        onChange={(e) => setBlogForm({ ...blogForm, date: e.target.value })}
                        className="w-full bg-[#030914] border border-slate-700 rounded-xl px-2.5 py-2 text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-slate-400 mb-1">Read Time</label>
                      <input
                        type="text"
                        value={blogForm.readTime}
                        onChange={(e) => setBlogForm({ ...blogForm, readTime: e.target.value })}
                        className="w-full bg-[#030914] border border-slate-700 rounded-xl px-2.5 py-2 text-white"
                      />
                    </div>
                  </div>
                </div>
                <div>
                  <label className="block text-slate-400 mb-1">Blog Cover Image (Optional · Exact 16:9 e.g. 1280×720 or 1920×1080)</label>
                  <div className="flex flex-col sm:flex-row gap-2">
                    <input
                      type="text"
                      value={blogForm.imageUrl}
                      onChange={(e) => setBlogForm({ ...blogForm, imageUrl: e.target.value })}
                      placeholder="https://... or upload image"
                      className="flex-1 bg-[#030914] border border-slate-700 rounded-xl px-3 py-2 text-white"
                    />
                    <label className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-cyan-300 font-semibold inline-flex items-center gap-1 cursor-pointer shrink-0">
                      <Upload className="w-3.5 h-3.5" />
                      <span>Upload Image</span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          if (f) handleImageFileUpload(f, (d) => setBlogForm((prev) => ({ ...prev, imageUrl: d })));
                          e.target.value = '';
                        }}
                      />
                    </label>
                    {blogForm.imageUrl && (
                      <button
                        type="button"
                        onClick={() => setBlogForm({ ...blogForm, imageUrl: '' })}
                        className="px-3 py-2 rounded-xl bg-rose-950/60 hover:bg-rose-900 text-rose-300 font-semibold cursor-pointer shrink-0"
                      >
                        Remove
                      </button>
                    )}
                  </div>
                  {blogForm.imageUrl && (
                    <div className="mt-2 w-full sm:w-80 aspect-video rounded-xl overflow-hidden border border-cyan-500/30 bg-[#030914]">
                      <img src={blogForm.imageUrl} alt="Blog preview" className="w-full h-full object-cover" />
                    </div>
                  )}
                </div>
                <div>
                  <label className="block text-slate-400 mb-1">Summary *</label>
                  <input
                    required
                    type="text"
                    value={blogForm.summary}
                    onChange={(e) => setBlogForm({ ...blogForm, summary: e.target.value })}
                    className="w-full bg-[#030914] border border-slate-700 rounded-xl px-3 py-2 text-white"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 mb-1">Full Article Paragraphs (separate paragraphs with a blank line) *</label>
                  <textarea
                    required
                    rows={5}
                    value={blogForm.contentText}
                    onChange={(e) => setBlogForm({ ...blogForm, contentText: e.target.value })}
                    placeholder="First paragraph...&#10;&#10;Second paragraph..."
                    className="w-full bg-[#030914] border border-slate-700 rounded-xl p-3 text-white"
                  />
                </div>
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setShowBlogForm(false)}
                    className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 rounded-xl bg-cyan-500 text-slate-950 font-bold inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Save className="w-4 h-4" />
                    <span>{editingBlogId ? 'Update Blog' : 'Publish Blog'}</span>
                  </button>
                </div>
              </form>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {blogs.map((post) => (
                <div key={post.id} className="p-4 rounded-2xl bg-[#061226] border border-slate-800 flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3 flex-1 min-w-0">
                    {post.imageUrl && (
                      <img
                        src={post.imageUrl}
                        alt={post.title}
                        className="w-28 aspect-video rounded-xl object-cover border border-cyan-500/25 shrink-0"
                      />
                    )}
                    <div className="space-y-1 min-w-0">
                      <div className="text-[10px] font-mono text-cyan-400 uppercase">
                        {post.category} · {post.date} · {post.readTime}
                      </div>
                      <h4 className="text-sm font-bold text-white">{post.title}</h4>
                      <p className="text-slate-400 line-clamp-2">{post.summary}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingBlogId(post.id);
                        setBlogForm({
                          title: post.title,
                          date: post.date,
                          readTime: post.readTime,
                          category: post.category,
                          imageUrl: post.imageUrl || '',
                          summary: post.summary,
                          contentText: post.content.join('\n\n')
                        });
                        setShowBlogForm(true);
                      }}
                      className="p-1.5 rounded-lg bg-slate-800 hover:bg-cyan-600 text-cyan-300 hover:text-white cursor-pointer"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        websiteStore.deleteBlog(post.id);
                        reloadAll();
                        notify('Blog article deleted.');
                      }}
                      className="p-1.5 rounded-lg bg-rose-950/60 hover:bg-rose-600 text-rose-300 hover:text-white cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Admission Banner Editor */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              websiteStore.updateAdmissionBanner(banner);
              reloadAll();
              notify('Admission Banner updated.');
            }}
            className="p-5 rounded-2xl bg-[#061226] border border-amber-500/30 space-y-3"
          >
            <h3 className="text-sm font-bold text-amber-300">Admission CTA Banner (Next to Blog)</h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-slate-400 mb-1">Badge Text</label>
                <input
                  type="text"
                  value={banner.badge}
                  onChange={(e) => setBanner({ ...banner, badge: e.target.value })}
                  className="w-full bg-[#030914] border border-slate-700 rounded-xl px-3 py-2 text-white"
                />
              </div>
              <div>
                <label className="block text-slate-400 mb-1">Heading</label>
                <input
                  type="text"
                  value={banner.heading}
                  onChange={(e) => setBanner({ ...banner, heading: e.target.value })}
                  className="w-full bg-[#030914] border border-slate-700 rounded-xl px-3 py-2 text-white"
                />
              </div>
              <div>
                <label className="block text-slate-400 mb-1">Button Label</label>
                <input
                  type="text"
                  value={banner.buttonText}
                  onChange={(e) => setBanner({ ...banner, buttonText: e.target.value })}
                  className="w-full bg-[#030914] border border-slate-700 rounded-xl px-3 py-2 text-white"
                />
              </div>
            </div>
            <div>
              <label className="block text-slate-400 mb-1">Banner Description</label>
              <textarea
                rows={2}
                value={banner.description}
                onChange={(e) => setBanner({ ...banner, description: e.target.value })}
                className="w-full bg-[#030914] border border-slate-700 rounded-xl p-2.5 text-white"
              />
            </div>
            <div className="flex flex-col sm:flex-row gap-2 items-end">
              <div className="flex-1 w-full">
                <label className="block text-slate-400 mb-1">Banner Image URL or Upload</label>
                <input
                  type="text"
                  value={banner.imageUrl}
                  onChange={(e) => setBanner({ ...banner, imageUrl: e.target.value })}
                  className="w-full bg-[#030914] border border-slate-700 rounded-xl px-3 py-2 text-white"
                />
              </div>
              <label className="px-3 py-2 rounded-xl bg-slate-800 text-cyan-300 font-semibold inline-flex items-center gap-1 cursor-pointer">
                <Upload className="w-3.5 h-3.5" />
                <span>Upload</span>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) handleImageFileUpload(f, (d) => setBanner((b) => ({ ...b, imageUrl: d })));
                  }}
                />
              </label>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl bg-amber-400 text-slate-950 font-bold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Save className="w-4 h-4" />
                <span>Save Banner</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* ============================================================
          3. HERO SECTION CRUD
         ============================================================ */}
      {activeSection === 'hero' && (
        <div className="space-y-5">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              websiteStore.updateHero(hero);
              reloadAll();
              notify('Hero Section saved and updated on live webpage.');
            }}
            className="p-5 rounded-2xl bg-[#061226] border border-cyan-500/20 space-y-4"
          >
            <h3 className="text-base font-bold text-white">Hero Section Copy, Image & CTAs</h3>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-slate-400 mb-1">Top Tagline</label>
                <input
                  type="text"
                  value={hero.tagline}
                  onChange={(e) => setHero({ ...hero, tagline: e.target.value })}
                  className="w-full bg-[#030914] border border-slate-700 rounded-xl px-3 py-2 text-white"
                />
              </div>
              <div>
                <label className="block text-slate-400 mb-1">Headline Line 1</label>
                <input
                  type="text"
                  value={hero.headlineLine1}
                  onChange={(e) => setHero({ ...hero, headlineLine1: e.target.value })}
                  className="w-full bg-[#030914] border border-slate-700 rounded-xl px-3 py-2 text-white"
                />
              </div>
              <div>
                <label className="block text-slate-400 mb-1">Headline Highlight</label>
                <input
                  type="text"
                  value={hero.headlineHighlight}
                  onChange={(e) => setHero({ ...hero, headlineHighlight: e.target.value })}
                  className="w-full bg-[#030914] border border-slate-700 rounded-xl px-3 py-2 text-white"
                />
              </div>
            </div>

            <div>
              <label className="block text-slate-400 mb-1">Hero Subtitle</label>
              <textarea
                rows={2}
                value={hero.subtitle}
                onChange={(e) => setHero({ ...hero, subtitle: e.target.value })}
                className="w-full bg-[#030914] border border-slate-700 rounded-xl p-2.5 text-white"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-slate-400 mb-1">Primary CTA Button</label>
                <input
                  type="text"
                  value={hero.primaryCtaText}
                  onChange={(e) => setHero({ ...hero, primaryCtaText: e.target.value })}
                  className="w-full bg-[#030914] border border-slate-700 rounded-xl px-3 py-2 text-white"
                />
              </div>
              <div>
                <label className="block text-slate-400 mb-1">Secondary CTA Button</label>
                <input
                  type="text"
                  value={hero.secondaryCtaText}
                  onChange={(e) => setHero({ ...hero, secondaryCtaText: e.target.value })}
                  className="w-full bg-[#030914] border border-slate-700 rounded-xl px-3 py-2 text-white"
                />
              </div>
              <div>
                <label className="block text-slate-400 mb-1">Batch / Trust Indicator Text</label>
                <input
                  type="text"
                  value={hero.trustText}
                  onChange={(e) => setHero({ ...hero, trustText: e.target.value })}
                  className="w-full bg-[#030914] border border-slate-700 rounded-xl px-3 py-2 text-white"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div>
                <label className="block text-slate-400 mb-1">Card Top Badge</label>
                <input
                  type="text"
                  value={hero.founderBadge}
                  onChange={(e) => setHero({ ...hero, founderBadge: e.target.value })}
                  className="w-full bg-[#030914] border border-slate-700 rounded-xl px-3 py-2 text-white"
                />
              </div>
              <div>
                <label className="block text-slate-400 mb-1">Calligraphy 1</label>
                <input
                  type="text"
                  value={hero.calligraphyLine1}
                  onChange={(e) => setHero({ ...hero, calligraphyLine1: e.target.value })}
                  className="w-full bg-[#030914] border border-slate-700 rounded-xl px-3 py-2 text-white"
                />
              </div>
              <div>
                <label className="block text-slate-400 mb-1">Calligraphy 2</label>
                <input
                  type="text"
                  value={hero.calligraphyLine2}
                  onChange={(e) => setHero({ ...hero, calligraphyLine2: e.target.value })}
                  className="w-full bg-[#030914] border border-slate-700 rounded-xl px-3 py-2 text-white"
                />
              </div>
              <div>
                <label className="block text-slate-400 mb-1">Calligraphy 3</label>
                <input
                  type="text"
                  value={hero.calligraphyLine3}
                  onChange={(e) => setHero({ ...hero, calligraphyLine3: e.target.value })}
                  className="w-full bg-[#030914] border border-slate-700 rounded-xl px-3 py-2 text-white"
                />
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-2 items-end">
              <div className="flex-1 w-full">
                <label className="block text-slate-400 mb-1">Hero Visual Image URL or Upload</label>
                <input
                  type="text"
                  value={hero.heroImageUrl}
                  onChange={(e) => setHero({ ...hero, heroImageUrl: e.target.value })}
                  className="w-full bg-[#030914] border border-slate-700 rounded-xl px-3 py-2 text-white"
                />
              </div>
              <label className="px-3 py-2 rounded-xl bg-slate-800 text-cyan-300 font-semibold inline-flex items-center gap-1 cursor-pointer">
                <Upload className="w-3.5 h-3.5" />
                <span>Upload Image</span>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) handleImageFileUpload(f, (d) => setHero((h) => ({ ...h, heroImageUrl: d })));
                  }}
                />
              </label>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl bg-cyan-500 text-slate-950 font-bold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Save className="w-4 h-4" />
                <span>Save Hero</span>
              </button>
            </div>
          </form>

          {/* Hero Pillars CRUD */}
          <div className="p-5 rounded-2xl bg-[#061226] border border-slate-800 space-y-3">
            <h4 className="text-sm font-bold text-white">Hero Highlight Pillars ({hero.pillars.length})</h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
              {hero.pillars.map((pil) => (
                <div key={pil.id} className="p-2.5 rounded-xl bg-[#030914] border border-slate-800 flex items-center justify-between gap-2">
                  <input
                    type="text"
                    value={pil.label}
                    onChange={(e) => {
                      websiteStore.updateHeroPillar(pil.id, { label: e.target.value });
                      reloadAll();
                    }}
                    className="bg-transparent text-white font-medium flex-1 focus:outline-none focus:text-cyan-300"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      websiteStore.deleteHeroPillar(pil.id);
                      reloadAll();
                      notify('Pillar deleted.');
                    }}
                    className="p-1 text-rose-400 hover:text-rose-300 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap gap-2 pt-2 border-t border-slate-800">
              <input
                type="text"
                value={newPillarLabel}
                onChange={(e) => setNewPillarLabel(e.target.value)}
                placeholder="New highlight pillar title..."
                className="flex-1 min-w-[200px] bg-[#030914] border border-slate-700 rounded-xl px-3 py-2 text-white"
              />
              <select
                value={newPillarIcon}
                onChange={(e) => setNewPillarIcon(e.target.value)}
                className="bg-[#030914] border border-slate-700 rounded-xl px-3 py-2 text-white"
              >
                <option value="Code2">Code Icon</option>
                <option value="Cpu">CPU / AI Icon</option>
                <option value="Laptop">Laptop Icon</option>
                <option value="Users2">Mentors Icon</option>
                <option value="ShieldCheck">Shield Icon</option>
                <option value="Award">Award Icon</option>
              </select>
              <button
                type="button"
                onClick={() => {
                  if (!newPillarLabel.trim()) return;
                  websiteStore.addHeroPillar({ label: newPillarLabel.trim(), icon: newPillarIcon });
                  setNewPillarLabel('');
                  reloadAll();
                  notify('Hero pillar added.');
                }}
                className="px-4 py-2 rounded-xl bg-amber-400 text-slate-950 font-bold inline-flex items-center gap-1 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Add Pillar</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================
          4. STUDENT BUILD / PROJECTS CRUD
         ============================================================ */}
      {activeSection === 'projects' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-[#061226] p-4 rounded-2xl border border-cyan-500/20">
            <div>
              <h3 className="text-base font-bold text-white">What Our Students Build (Portfolio Projects)</h3>
              <p className="text-slate-400">Add, edit, or delete student project showcases & simulators.</p>
            </div>
            <button
              type="button"
              onClick={() => {
                setEditingProjectId(null);
                setProjectForm(emptyProjectForm);
                setShowProjectForm((s) => !s);
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-amber-400 to-yellow-400 text-slate-950 font-bold cursor-pointer shrink-0"
            >
              <Plus className="w-4 h-4" />
              <span>{showProjectForm ? 'Close Form' : 'Add Student Project'}</span>
            </button>
          </div>

          {showProjectForm && (
            <form onSubmit={handleSaveProject} className="p-5 rounded-2xl bg-[#061226] border border-cyan-500/30 space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                <div>
                  <label className="block text-slate-400 mb-1">Project Title *</label>
                  <input
                    required
                    type="text"
                    value={projectForm.title}
                    onChange={(e) => setProjectForm({ ...projectForm, title: e.target.value })}
                    className="w-full bg-[#030914] border border-slate-700 rounded-xl px-3 py-2 text-white"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 mb-1">Student Name *</label>
                  <input
                    required
                    type="text"
                    value={projectForm.studentName}
                    onChange={(e) => setProjectForm({ ...projectForm, studentName: e.target.value })}
                    className="w-full bg-[#030914] border border-slate-700 rounded-xl px-3 py-2 text-white"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 mb-1">Student Batch / Role</label>
                  <input
                    type="text"
                    value={projectForm.studentRole}
                    onChange={(e) => setProjectForm({ ...projectForm, studentRole: e.target.value })}
                    className="w-full bg-[#030914] border border-slate-700 rounded-xl px-3 py-2 text-white"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 mb-1">Course *</label>
                  <input
                    required
                    type="text"
                    value={projectForm.course}
                    onChange={(e) => setProjectForm({ ...projectForm, course: e.target.value })}
                    className="w-full bg-[#030914] border border-slate-700 rounded-xl px-3 py-2 text-white"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 mb-1">Category</label>
                  <select
                    value={projectForm.category}
                    onChange={(e) => setProjectForm({ ...projectForm, category: e.target.value as StudentProject['category'] })}
                    className="w-full bg-[#030914] border border-slate-700 rounded-xl px-3 py-2 text-white"
                  >
                    <option value="ai">AI</option>
                    <option value="web">Web</option>
                    <option value="social">Social Media</option>
                    <option value="data">Data</option>
                    <option value="automation">Automation</option>
                    <option value="mobile">Mobile</option>
                  </select>
                </div>
                <div>
                  <label className="block text-slate-400 mb-1">Card Preview Visual</label>
                  <select
                    value={projectForm.demoType}
                    onChange={(e) => setProjectForm({ ...projectForm, demoType: e.target.value as StudentProject['demoType'] })}
                    className="w-full bg-[#030914] border border-slate-700 rounded-xl px-3 py-2 text-white"
                  >
                    <option value="chatbot">AI Chatbot</option>
                    <option value="voice">Voice AI Agent</option>
                    <option value="web">Web Storefront</option>
                    <option value="social">Social Media Campaign</option>
                    <option value="dashboard">Analytics Dashboard</option>
                    <option value="workflow">n8n Workflow</option>
                    <option value="mobile">Mobile App</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-slate-400 mb-1">Thumbnail Image URL (optional — overrides default card graphic)</label>
                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="text"
                    value={projectForm.thumbnailUrl}
                    onChange={(e) => setProjectForm({ ...projectForm, thumbnailUrl: e.target.value })}
                    placeholder="/assets/aistudio/... or https://..."
                    className="flex-1 bg-[#030914] border border-slate-700 rounded-xl px-3 py-2 text-white"
                  />
                  <label className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-cyan-300 font-semibold inline-flex items-center gap-1 cursor-pointer shrink-0">
                    <Upload className="w-3.5 h-3.5" />
                    <span>Upload Thumbnail</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) handleImageFileUpload(f, (d) => setProjectForm((prev) => ({ ...prev, thumbnailUrl: d })));
                      }}
                    />
                  </label>
                </div>
              </div>

              <div>
                <label className="block text-slate-400 mb-1">Summary *</label>
                <textarea
                  required
                  rows={2}
                  value={projectForm.summary}
                  onChange={(e) => setProjectForm({ ...projectForm, summary: e.target.value })}
                  className="w-full bg-[#030914] border border-slate-700 rounded-xl p-2.5 text-white"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-400 mb-1">Tech Stack (comma separated)</label>
                  <input
                    type="text"
                    value={projectForm.techStackText}
                    onChange={(e) => setProjectForm({ ...projectForm, techStackText: e.target.value })}
                    className="w-full bg-[#030914] border border-slate-700 rounded-xl px-3 py-2 text-white"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 mb-1">Impact Highlight</label>
                  <input
                    type="text"
                    value={projectForm.highlight}
                    onChange={(e) => setProjectForm({ ...projectForm, highlight: e.target.value })}
                    className="w-full bg-[#030914] border border-slate-700 rounded-xl px-3 py-2 text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-400 mb-1">Key Features (one per line)</label>
                <textarea
                  rows={3}
                  value={projectForm.featuresText}
                  onChange={(e) => setProjectForm({ ...projectForm, featuresText: e.target.value })}
                  className="w-full bg-[#030914] border border-slate-700 rounded-xl p-2.5 text-white"
                />
              </div>

              <div className="flex justify-end gap-2">
                <button type="button" onClick={() => setShowProjectForm(false)} className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 cursor-pointer">
                  Cancel
                </button>
                <button type="submit" className="px-5 py-2 rounded-xl bg-cyan-500 text-slate-950 font-bold inline-flex items-center gap-1.5 cursor-pointer">
                  <Save className="w-4 h-4" />
                  <span>{editingProjectId ? 'Update Project' : 'Save Project'}</span>
                </button>
              </div>
            </form>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {projects.map((proj) => (
              <div key={proj.id} className="p-4 rounded-2xl bg-[#061226] border border-slate-800 flex flex-col justify-between gap-2">
                <div>
                  <div className="text-[10px] font-mono text-cyan-400 uppercase">{proj.category} · {proj.demoType}</div>
                  <h4 className="text-sm font-bold text-white">{proj.title}</h4>
                  <div className="text-slate-300">By {proj.studentName} · {proj.course}</div>
                  <p className="text-slate-400 mt-1 line-clamp-2">{proj.summary}</p>
                </div>
                <div className="pt-2 border-t border-slate-800 flex justify-end gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingProjectId(proj.id);
                      setProjectForm({
                        title: proj.title,
                        studentName: proj.studentName,
                        studentRole: proj.studentRole,
                        course: proj.course,
                        category: proj.category,
                        demoType: proj.demoType,
                        thumbnailUrl: proj.thumbnailUrl || '',
                        summary: proj.summary,
                        techStackText: proj.techStack.join(', '),
                        highlight: proj.previewDetails.highlight,
                        featuresText: proj.previewDetails.features.join('\n'),
                        metrics: proj.previewDetails.metrics || ''
                      });
                      setShowProjectForm(true);
                    }}
                    className="p-1.5 rounded-lg bg-slate-800 hover:bg-cyan-600 text-cyan-300 hover:text-white cursor-pointer"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      websiteStore.deleteProject(proj.id);
                      reloadAll();
                      notify('Student project removed.');
                    }}
                    className="p-1.5 rounded-lg bg-rose-950/60 hover:bg-rose-600 text-rose-300 hover:text-white cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ============================================================
          5. LEARNING ENVIRONMENT / GALLERY CRUD
         ============================================================ */}
      {activeSection === 'gallery' && (
        <div className="space-y-4">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              websiteStore.updateGalleryMeta({
                eyebrow: gallery.eyebrow,
                heading: gallery.heading,
                description: gallery.description
              });
              reloadAll();
              notify('Learning Environment heading saved.');
            }}
            className="p-4 rounded-2xl bg-[#061226] border border-cyan-500/20 space-y-3"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-white">Learning Environment Section</h3>
              <button
                type="button"
                onClick={() => {
                  setEditingGalleryId(null);
                  setGalleryForm(emptyGalleryForm);
                  setShowGalleryForm((s) => !s);
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-amber-400 to-yellow-400 text-slate-950 font-bold cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>{showGalleryForm ? 'Close Form' : 'Add Environment Card'}</span>
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                value={gallery.eyebrow}
                onChange={(e) => setGallery({ ...gallery, eyebrow: e.target.value })}
                placeholder="Eyebrow"
                className="bg-[#030914] border border-slate-700 rounded-xl px-3 py-2 text-white"
              />
              <input
                type="text"
                value={gallery.heading}
                onChange={(e) => setGallery({ ...gallery, heading: e.target.value })}
                placeholder="Heading"
                className="bg-[#030914] border border-slate-700 rounded-xl px-3 py-2 text-white"
              />
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                value={gallery.description}
                onChange={(e) => setGallery({ ...gallery, description: e.target.value })}
                placeholder="Description"
                className="flex-1 bg-[#030914] border border-slate-700 rounded-xl px-3 py-2 text-white"
              />
              <button type="submit" className="px-4 py-2 rounded-xl bg-cyan-500 text-slate-950 font-bold cursor-pointer">
                Save Header
              </button>
            </div>
          </form>

          {showGalleryForm && (
            <form onSubmit={handleSaveGalleryItem} className="p-5 rounded-2xl bg-[#061226] border border-cyan-500/30 space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-slate-400 mb-1">Card Title *</label>
                  <input
                    required
                    type="text"
                    value={galleryForm.title}
                    onChange={(e) => setGalleryForm({ ...galleryForm, title: e.target.value })}
                    className="w-full bg-[#030914] border border-slate-700 rounded-xl px-3 py-2 text-white"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 mb-1">Subtitle *</label>
                  <input
                    required
                    type="text"
                    value={galleryForm.subtitle}
                    onChange={(e) => setGalleryForm({ ...galleryForm, subtitle: e.target.value })}
                    className="w-full bg-[#030914] border border-slate-700 rounded-xl px-3 py-2 text-white"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 mb-1">Category *</label>
                  <input
                    required
                    type="text"
                    value={galleryForm.category}
                    onChange={(e) => setGalleryForm({ ...galleryForm, category: e.target.value })}
                    className="w-full bg-[#030914] border border-slate-700 rounded-xl px-3 py-2 text-white"
                  />
                </div>
              </div>
              <div className="flex flex-col sm:flex-row gap-2 items-end">
                <div className="flex-1 w-full">
                  <label className="block text-slate-400 mb-1">Photo URL or Upload</label>
                  <input
                    type="text"
                    value={galleryForm.imageUrl}
                    onChange={(e) => setGalleryForm({ ...galleryForm, imageUrl: e.target.value })}
                    placeholder="Paste image URL or click Upload"
                    className="w-full bg-[#030914] border border-slate-700 rounded-xl px-3 py-2 text-white"
                  />
                </div>
                <label className="px-3 py-2 rounded-xl bg-slate-800 text-cyan-300 font-semibold inline-flex items-center gap-1 cursor-pointer">
                  <Upload className="w-3.5 h-3.5" />
                  <span>Upload Photo</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) handleImageFileUpload(f, (d) => setGalleryForm((g) => ({ ...g, imageUrl: d })));
                    }}
                  />
                </label>
                <button type="submit" className="px-5 py-2 rounded-xl bg-cyan-500 text-slate-950 font-bold cursor-pointer">
                  {editingGalleryId ? 'Update Card' : 'Add Card'}
                </button>
              </div>
            </form>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {gallery.items.map((item: GalleryEnvironmentItem) => (
              <div key={item.id} className="p-3 rounded-2xl bg-[#061226] border border-slate-800 space-y-2 flex flex-col justify-between">
                <div>
                  <img
                    src={item.imageUrl}
                    alt={item.title}
                    className="w-full h-28 object-cover rounded-xl mb-2 bg-[#020712]"
                  />
                  <div className="text-[10px] font-mono text-cyan-400">{item.category}</div>
                  <h4 className="font-bold text-white">{item.title}</h4>
                  <p className="text-slate-400">{item.subtitle}</p>
                </div>
                <div className="pt-2 border-t border-slate-800 flex justify-end gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingGalleryId(item.id);
                      setGalleryForm({
                        title: item.title,
                        subtitle: item.subtitle,
                        category: item.category,
                        imageUrl: item.imageUrl
                      });
                      setShowGalleryForm(true);
                    }}
                    className="p-1.5 rounded-lg bg-slate-800 hover:bg-cyan-600 text-cyan-300 hover:text-white cursor-pointer"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      websiteStore.deleteGalleryItem(item.id);
                      reloadAll();
                      notify('Gallery card removed.');
                    }}
                    className="p-1.5 rounded-lg bg-rose-950/60 hover:bg-rose-600 text-rose-300 hover:text-white cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ============================================================
          6. WHY CHOOSE SKILLAI CRUD
         ============================================================ */}
      {activeSection === 'why-choose' && (
        <div className="space-y-4">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              websiteStore.updateWhyChoose(whyChoose);
              reloadAll();
              notify('Why Choose SkillAI section updated.');
            }}
            className="p-5 rounded-2xl bg-[#061226] border border-cyan-500/20 space-y-3"
          >
            <h3 className="text-base font-bold text-white">Why Choose SkillAI Section</h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <input
                type="text"
                value={whyChoose.eyebrow}
                onChange={(e) => setWhyChoose({ ...whyChoose, eyebrow: e.target.value })}
                placeholder="Eyebrow"
                className="bg-[#030914] border border-slate-700 rounded-xl px-3 py-2 text-white"
              />
              <input
                type="text"
                value={whyChoose.heading}
                onChange={(e) => setWhyChoose({ ...whyChoose, heading: e.target.value })}
                placeholder="Heading"
                className="bg-[#030914] border border-slate-700 rounded-xl px-3 py-2 text-white"
              />
              <input
                type="text"
                value={whyChoose.ctaText}
                onChange={(e) => setWhyChoose({ ...whyChoose, ctaText: e.target.value })}
                placeholder="CTA Button Label"
                className="bg-[#030914] border border-slate-700 rounded-xl px-3 py-2 text-white"
              />
            </div>
            <div className="flex flex-col sm:flex-row gap-2 items-end">
              <textarea
                rows={2}
                value={whyChoose.description}
                onChange={(e) => setWhyChoose({ ...whyChoose, description: e.target.value })}
                className="flex-1 w-full bg-[#030914] border border-slate-700 rounded-xl p-2.5 text-white"
              />
              <button type="submit" className="px-5 py-2.5 rounded-xl bg-cyan-500 text-slate-950 font-bold cursor-pointer">
                Save Section Copy
              </button>
            </div>
          </form>

          {/* Cards CRUD */}
          <div className="p-5 rounded-2xl bg-[#061226] border border-slate-800 space-y-4">
            <h4 className="text-sm font-bold text-white">Feature Cards ({whyChoose.items.length})</h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {whyChoose.items.map((item) => (
                <div key={item.id} className="p-3.5 rounded-xl bg-[#030914] border border-slate-800 flex flex-col justify-between gap-2">
                  <div>
                    <div className="text-[10px] font-mono text-cyan-400">{item.icon}</div>
                    <h5 className="font-bold text-white">{item.title}</h5>
                    <p className="text-slate-400 mt-1">{item.description}</p>
                  </div>
                  <div className="flex justify-end gap-1.5 pt-2 border-t border-slate-800">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingWhyId(item.id);
                        setWhyItemForm({ title: item.title, description: item.description, icon: item.icon });
                      }}
                      className="p-1.5 rounded-lg bg-slate-800 text-cyan-300 cursor-pointer"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        websiteStore.deleteWhyChooseItem(item.id);
                        reloadAll();
                        notify('Feature card deleted.');
                      }}
                      className="p-1.5 rounded-lg bg-rose-950/60 text-rose-300 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!whyItemForm.title.trim()) return;
                if (editingWhyId) {
                  websiteStore.updateWhyChooseItem(editingWhyId, whyItemForm);
                  notify('Feature card updated.');
                } else {
                  websiteStore.addWhyChooseItem(whyItemForm);
                  notify('Feature card added.');
                }
                setEditingWhyId(null);
                setWhyItemForm({ title: '', description: '', icon: 'Cpu' });
                reloadAll();
              }}
              className="pt-3 border-t border-slate-800 grid grid-cols-1 sm:grid-cols-4 gap-2 items-end"
            >
              <input
                required
                type="text"
                value={whyItemForm.title}
                onChange={(e) => setWhyItemForm({ ...whyItemForm, title: e.target.value })}
                placeholder="Card title"
                className="bg-[#030914] border border-slate-700 rounded-xl px-3 py-2 text-white"
              />
              <input
                required
                type="text"
                value={whyItemForm.description}
                onChange={(e) => setWhyItemForm({ ...whyItemForm, description: e.target.value })}
                placeholder="Card description"
                className="sm:col-span-2 bg-[#030914] border border-slate-700 rounded-xl px-3 py-2 text-white"
              />
              <div className="flex gap-2">
                <select
                  value={whyItemForm.icon}
                  onChange={(e) => setWhyItemForm({ ...whyItemForm, icon: e.target.value })}
                  className="bg-[#030914] border border-slate-700 rounded-xl px-2 py-2 text-white flex-1"
                >
                  <option value="Wrench">Wrench</option>
                  <option value="Cpu">CPU</option>
                  <option value="Smile">Smile</option>
                  <option value="MonitorPlay">Monitor</option>
                  <option value="FileVideo">Video</option>
                  <option value="Compass">Compass</option>
                </select>
                <button type="submit" className="px-4 py-2 rounded-xl bg-amber-400 text-slate-950 font-bold cursor-pointer">
                  {editingWhyId ? 'Save' : 'Add'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ============================================================
          7. ABOUT & STATS CRUD
         ============================================================ */}
      {activeSection === 'about' && (
        <div className="space-y-5">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              websiteStore.updateAbout(about);
              reloadAll();
              notify('About SkillAI section updated.');
            }}
            className="p-5 rounded-2xl bg-[#061226] border border-cyan-500/20 space-y-3"
          >
            <h3 className="text-base font-bold text-white">About SkillAI & Campus Image</h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <input
                type="text"
                value={about.eyebrow}
                onChange={(e) => setAbout({ ...about, eyebrow: e.target.value })}
                placeholder="Eyebrow"
                className="bg-[#030914] border border-slate-700 rounded-xl px-3 py-2 text-white"
              />
              <input
                type="text"
                value={about.headingLine1}
                onChange={(e) => setAbout({ ...about, headingLine1: e.target.value })}
                placeholder="Heading Line 1"
                className="bg-[#030914] border border-slate-700 rounded-xl px-3 py-2 text-white"
              />
              <input
                type="text"
                value={about.headingHighlight}
                onChange={(e) => setAbout({ ...about, headingHighlight: e.target.value })}
                placeholder="Heading Highlight"
                className="bg-[#030914] border border-slate-700 rounded-xl px-3 py-2 text-white"
              />
            </div>

            <textarea
              rows={2}
              value={about.description}
              onChange={(e) => setAbout({ ...about, description: e.target.value })}
              className="w-full bg-[#030914] border border-slate-700 rounded-xl p-2.5 text-white"
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-2">
                <input
                  type="text"
                  value={about.missionTitle}
                  onChange={(e) => setAbout({ ...about, missionTitle: e.target.value })}
                  placeholder="Mission Title"
                  className="w-full bg-[#030914] border border-slate-700 rounded-xl px-3 py-2 text-white"
                />
                <input
                  type="text"
                  value={about.missionText}
                  onChange={(e) => setAbout({ ...about, missionText: e.target.value })}
                  placeholder="Mission Text"
                  className="w-full bg-[#030914] border border-slate-700 rounded-xl px-3 py-2 text-white"
                />
              </div>
              <div className="space-y-2">
                <input
                  type="text"
                  value={about.visionTitle}
                  onChange={(e) => setAbout({ ...about, visionTitle: e.target.value })}
                  placeholder="Vision Title"
                  className="w-full bg-[#030914] border border-slate-700 rounded-xl px-3 py-2 text-white"
                />
                <input
                  type="text"
                  value={about.visionText}
                  onChange={(e) => setAbout({ ...about, visionText: e.target.value })}
                  placeholder="Vision Text"
                  className="w-full bg-[#030914] border border-slate-700 rounded-xl px-3 py-2 text-white"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <input
                type="text"
                value={about.campusBadgeTitle}
                onChange={(e) => setAbout({ ...about, campusBadgeTitle: e.target.value })}
                placeholder="Campus Badge Title"
                className="bg-[#030914] border border-slate-700 rounded-xl px-3 py-2 text-white"
              />
              <input
                type="text"
                value={about.campusBadgeSubtitle}
                onChange={(e) => setAbout({ ...about, campusBadgeSubtitle: e.target.value })}
                placeholder="Campus Address"
                className="bg-[#030914] border border-slate-700 rounded-xl px-3 py-2 text-white"
              />
              <input
                type="text"
                value={about.campusBadgeTag}
                onChange={(e) => setAbout({ ...about, campusBadgeTag: e.target.value })}
                placeholder="Campus Tag"
                className="bg-[#030914] border border-slate-700 rounded-xl px-3 py-2 text-white"
              />
            </div>

            <div className="flex flex-col sm:flex-row gap-2 items-end">
              <div className="flex-1 w-full">
                <label className="block text-slate-400 mb-1">Lab Photo URL or Upload</label>
                <input
                  type="text"
                  value={about.labImageUrl}
                  onChange={(e) => setAbout({ ...about, labImageUrl: e.target.value })}
                  className="w-full bg-[#030914] border border-slate-700 rounded-xl px-3 py-2 text-white"
                />
              </div>
              <label className="px-3 py-2 rounded-xl bg-slate-800 text-cyan-300 font-semibold inline-flex items-center gap-1 cursor-pointer">
                <Upload className="w-3.5 h-3.5" />
                <span>Upload</span>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) handleImageFileUpload(f, (d) => setAbout((a) => ({ ...a, labImageUrl: d })));
                  }}
                />
              </label>
              <button type="submit" className="px-5 py-2 rounded-xl bg-cyan-500 text-slate-950 font-bold cursor-pointer">
                Save About Section
              </button>
            </div>
          </form>

          {/* Stats Counters CRUD */}
          <div className="p-5 rounded-2xl bg-[#061226] border border-slate-800 space-y-3">
            <h4 className="text-sm font-bold text-white">Stats Counters ({about.stats.length})</h4>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
              {about.stats.map((st) => (
                <div key={st.id} className="p-3 rounded-xl bg-[#030914] border border-slate-800 flex items-center justify-between gap-2">
                  <div>
                    <div className="text-lg font-bold text-white">
                      {st.value}
                      <span className="text-cyan-400">{st.suffix}</span>
                    </div>
                    <div className="text-slate-400">{st.label}</div>
                  </div>
                  <div className="flex gap-1">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingStatId(st.id);
                        setStatForm({ value: st.value, suffix: st.suffix, label: st.label, icon: st.icon });
                      }}
                      className="p-1 text-cyan-300 cursor-pointer"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        websiteStore.deleteStat(st.id);
                        reloadAll();
                      }}
                      className="p-1 text-rose-400 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!statForm.label.trim()) return;
                if (editingStatId) {
                  websiteStore.updateStat(editingStatId, statForm);
                  notify('Stat updated.');
                } else {
                  websiteStore.addStat(statForm);
                  notify('Stat counter added.');
                }
                setEditingStatId(null);
                setStatForm({ value: 100, suffix: '+', label: '', icon: 'Users' });
                reloadAll();
              }}
              className="grid grid-cols-2 sm:grid-cols-5 gap-2 pt-2 border-t border-slate-800"
            >
              <input
                type="number"
                required
                value={statForm.value}
                onChange={(e) => setStatForm({ ...statForm, value: Number(e.target.value) })}
                placeholder="Value"
                className="bg-[#030914] border border-slate-700 rounded-xl px-3 py-2 text-white"
              />
              <input
                type="text"
                value={statForm.suffix}
                onChange={(e) => setStatForm({ ...statForm, suffix: e.target.value })}
                placeholder="Suffix (+ / %)"
                className="bg-[#030914] border border-slate-700 rounded-xl px-3 py-2 text-white"
              />
              <input
                type="text"
                required
                value={statForm.label}
                onChange={(e) => setStatForm({ ...statForm, label: e.target.value })}
                placeholder="Label"
                className="bg-[#030914] border border-slate-700 rounded-xl px-3 py-2 text-white"
              />
              <select
                value={statForm.icon}
                onChange={(e) => setStatForm({ ...statForm, icon: e.target.value })}
                className="bg-[#030914] border border-slate-700 rounded-xl px-2 py-2 text-white"
              >
                <option value="Users">Users</option>
                <option value="BookOpen">Books</option>
                <option value="GraduationCap">Grad Cap</option>
                <option value="Award">Award</option>
              </select>
              <button type="submit" className="px-4 py-2 rounded-xl bg-amber-400 text-slate-950 font-bold cursor-pointer">
                {editingStatId ? 'Update' : 'Add Stat'}
              </button>
            </form>

            {/* Campus Highlights */}
            <div className="pt-3 border-t border-slate-800 space-y-2">
              <div className="font-bold text-slate-300">Know More Modal — Campus Highlights</div>
              <div className="flex flex-wrap gap-2">
                {about.highlights.map((hl, i) => (
                  <span key={i} className="px-3 py-1.5 rounded-xl bg-[#030914] border border-slate-700 text-slate-200 inline-flex items-center gap-2">
                    <span>{hl}</span>
                    <button
                      type="button"
                      onClick={() => {
                        const next = about.highlights.filter((_, idx) => idx !== i);
                        websiteStore.updateAbout({ highlights: next });
                        reloadAll();
                      }}
                      className="text-rose-400 hover:text-rose-300 cursor-pointer"
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newHighlight}
                  onChange={(e) => setNewHighlight(e.target.value)}
                  placeholder="Add campus highlight..."
                  className="flex-1 bg-[#030914] border border-slate-700 rounded-xl px-3 py-2 text-white"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (!newHighlight.trim()) return;
                    websiteStore.updateAbout({ highlights: [...about.highlights, newHighlight.trim()] });
                    setNewHighlight('');
                    reloadAll();
                  }}
                  className="px-4 py-2 rounded-xl bg-cyan-500 text-slate-950 font-bold cursor-pointer"
                >
                  Add Highlight
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================
          8. LEARNING PATHWAYS CRUD
         ============================================================ */}
      {activeSection === 'pathways' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between bg-[#061226] p-4 rounded-2xl border border-cyan-500/20">
            <div>
              <h3 className="text-base font-bold text-white">Learning Pathways</h3>
              <p className="text-slate-400">Manage Kids, Teens, High School & Adult learning tracks.</p>
            </div>
            <button
              type="button"
              onClick={() => {
                setEditingPathwayId(null);
                setPathwayForm(emptyPathwayForm);
                setShowPathwayForm((s) => !s);
              }}
              className="px-4 py-2 rounded-xl bg-amber-400 text-slate-950 font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>{showPathwayForm ? 'Close Form' : 'Add Pathway'}</span>
            </button>
          </div>

          {showPathwayForm && (
            <form onSubmit={handleSavePathway} className="p-5 rounded-2xl bg-[#061226] border border-cyan-500/30 space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                <input
                  required
                  type="text"
                  value={pathwayForm.title}
                  onChange={(e) => setPathwayForm({ ...pathwayForm, title: e.target.value })}
                  placeholder="Audience (e.g. Kids)"
                  className="bg-[#030914] border border-slate-700 rounded-xl px-3 py-2 text-white"
                />
                <input
                  required
                  type="text"
                  value={pathwayForm.grade}
                  onChange={(e) => setPathwayForm({ ...pathwayForm, grade: e.target.value })}
                  placeholder="Grade (e.g. Class 3 – 5)"
                  className="bg-[#030914] border border-slate-700 rounded-xl px-3 py-2 text-white"
                />
                <input
                  required
                  type="text"
                  value={pathwayForm.subtitle}
                  onChange={(e) => setPathwayForm({ ...pathwayForm, subtitle: e.target.value })}
                  placeholder="Program Subtitle"
                  className="bg-[#030914] border border-slate-700 rounded-xl px-3 py-2 text-white"
                />
                <input
                  required
                  type="text"
                  value={pathwayForm.duration}
                  onChange={(e) => setPathwayForm({ ...pathwayForm, duration: e.target.value })}
                  placeholder="Duration (e.g. 2 Months)"
                  className="bg-[#030914] border border-slate-700 rounded-xl px-3 py-2 text-white"
                />
              </div>
              <textarea
                required
                rows={2}
                value={pathwayForm.description}
                onChange={(e) => setPathwayForm({ ...pathwayForm, description: e.target.value })}
                placeholder="Pathway description..."
                className="w-full bg-[#030914] border border-slate-700 rounded-xl p-2.5 text-white"
              />
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-center">
                <input
                  type="text"
                  value={pathwayForm.keySkillsText}
                  onChange={(e) => setPathwayForm({ ...pathwayForm, keySkillsText: e.target.value })}
                  placeholder="Key skills (comma separated)"
                  className="sm:col-span-2 bg-[#030914] border border-slate-700 rounded-xl px-3 py-2 text-white"
                />
                <button type="submit" className="px-4 py-2 rounded-xl bg-cyan-500 text-slate-950 font-bold cursor-pointer">
                  {editingPathwayId ? 'Update Pathway' : 'Save Pathway'}
                </button>
              </div>
            </form>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {pathways.map((pw) => (
              <div key={pw.id} className="p-4 rounded-2xl bg-[#061226] border border-slate-800 flex justify-between items-start gap-3">
                <div className="space-y-1">
                  <div className="text-[11px] font-mono text-cyan-400">
                    {pw.title} ({pw.grade}) · {pw.duration}
                  </div>
                  <h4 className="font-bold text-white text-sm">{pw.subtitle}</h4>
                  <p className="text-slate-400">{pw.description}</p>
                </div>
                <div className="flex gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingPathwayId(pw.id);
                      setPathwayForm({
                        title: pw.title,
                        grade: pw.grade,
                        subtitle: pw.subtitle,
                        duration: pw.duration,
                        gradient: pw.gradient,
                        textColor: pw.textColor,
                        borderColor: pw.borderColor,
                        icon: pw.icon,
                        description: pw.description,
                        keySkillsText: pw.keySkills.join(', ')
                      });
                      setShowPathwayForm(true);
                    }}
                    className="p-1.5 rounded-lg bg-slate-800 text-cyan-300 cursor-pointer"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      websiteStore.deletePathway(pw.id);
                      reloadAll();
                      notify('Learning pathway deleted.');
                    }}
                    className="p-1.5 rounded-lg bg-rose-950/60 text-rose-300 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ============================================================
          9. FOUNDER / MEET INSTRUCTOR CRUD
         ============================================================ */}
      {activeSection === 'founder' && (
        <div className="space-y-4">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              websiteStore.updateFounderSection(founder);
              reloadAll();
              notify('Founder / Instructor section updated.');
            }}
            className="p-5 rounded-2xl bg-[#061226] border border-cyan-500/20 space-y-3"
          >
            <h3 className="text-base font-bold text-white">Meet Your Instructor / Founder Showcase</h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <input
                type="text"
                value={founder.name}
                onChange={(e) => setFounder({ ...founder, name: e.target.value })}
                placeholder="Founder Name"
                className="bg-[#030914] border border-slate-700 rounded-xl px-3 py-2 text-white"
              />
              <input
                type="text"
                value={founder.role}
                onChange={(e) => setFounder({ ...founder, role: e.target.value })}
                placeholder="Role"
                className="bg-[#030914] border border-slate-700 rounded-xl px-3 py-2 text-white"
              />
              <input
                type="text"
                value={founder.badgeLabel}
                onChange={(e) => setFounder({ ...founder, badgeLabel: e.target.value })}
                placeholder="Portrait Badge"
                className="bg-[#030914] border border-slate-700 rounded-xl px-3 py-2 text-white"
              />
            </div>

            <textarea
              rows={2}
              value={founder.quote}
              onChange={(e) => setFounder({ ...founder, quote: e.target.value })}
              placeholder="Founder Quote"
              className="w-full bg-[#030914] border border-slate-700 rounded-xl p-2.5 text-white"
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                value={founder.signatureName}
                onChange={(e) => setFounder({ ...founder, signatureName: e.target.value })}
                placeholder="Signature Name"
                className="bg-[#030914] border border-slate-700 rounded-xl px-3 py-2 text-white"
              />
              <input
                type="text"
                value={founder.whatsappUrl}
                onChange={(e) => setFounder({ ...founder, whatsappUrl: e.target.value })}
                placeholder="WhatsApp URL"
                className="bg-[#030914] border border-slate-700 rounded-xl px-3 py-2 text-white"
              />
            </div>

            <div className="flex flex-col sm:flex-row gap-2 items-end">
              <input
                type="text"
                value={founder.imageUrl}
                onChange={(e) => setFounder({ ...founder, imageUrl: e.target.value })}
                placeholder="Portrait URL"
                className="flex-1 w-full bg-[#030914] border border-slate-700 rounded-xl px-3 py-2 text-white"
              />
              <label className="px-3 py-2 rounded-xl bg-slate-800 text-cyan-300 font-semibold inline-flex items-center gap-1 cursor-pointer">
                <Upload className="w-3.5 h-3.5" />
                <span>Upload Portrait</span>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) handleImageFileUpload(f, (d) => setFounder((fn) => ({ ...fn, imageUrl: d })));
                  }}
                />
              </label>
              <button type="submit" className="px-5 py-2 rounded-xl bg-cyan-500 text-slate-950 font-bold cursor-pointer">
                Save Founder Info
              </button>
            </div>
          </form>

          {/* Credentials CRUD */}
          <div className="p-4 rounded-2xl bg-[#061226] border border-slate-800 space-y-3">
            <h4 className="font-bold text-white">Credentials List</h4>
            <div className="flex flex-wrap gap-2">
              {founder.credentials.map((cred) => (
                <div key={cred.id} className="px-3 py-1.5 rounded-xl bg-[#030914] border border-slate-700 flex items-center gap-2 text-white">
                  <span>{cred.label}</span>
                  <button
                    type="button"
                    onClick={() => {
                      websiteStore.deleteFounderCredential(cred.id);
                      reloadAll();
                    }}
                    className="text-rose-400 hover:text-rose-300 cursor-pointer"
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                value={newCredLabel}
                onChange={(e) => setNewCredLabel(e.target.value)}
                placeholder="New credential..."
                className="flex-1 bg-[#030914] border border-slate-700 rounded-xl px-3 py-2 text-white"
              />
              <select
                value={newCredIcon}
                onChange={(e) => setNewCredIcon(e.target.value)}
                className="bg-[#030914] border border-slate-700 rounded-xl px-2 py-2 text-white"
              >
                <option value="GraduationCap">Degree</option>
                <option value="Cpu">AI</option>
                <option value="Bot">Bot</option>
                <option value="Code2">Code</option>
              </select>
              <button
                type="button"
                onClick={() => {
                  if (!newCredLabel.trim()) return;
                  websiteStore.addFounderCredential({ label: newCredLabel.trim(), icon: newCredIcon });
                  setNewCredLabel('');
                  reloadAll();
                }}
                className="px-4 py-2 rounded-xl bg-amber-400 text-slate-950 font-bold cursor-pointer"
              >
                Add
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================
          10. STUDENT REVIEWS CRUD
         ============================================================ */}
      {activeSection === 'reviews' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between bg-[#061226] p-4 rounded-2xl border border-cyan-500/20">
            <div>
              <h3 className="text-base font-bold text-white">Student Reviews & Testimonials</h3>
              <p className="text-slate-400">Add, edit, or delete student testimonials displayed on the homepage.</p>
            </div>
            <button
              type="button"
              onClick={() => {
                setEditingReviewId(null);
                setReviewForm(emptyReviewForm);
                setShowReviewForm((s) => !s);
              }}
              className="px-4 py-2 rounded-xl bg-amber-400 text-slate-950 font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>{showReviewForm ? 'Close Form' : 'Add Review'}</span>
            </button>
          </div>

          {showReviewForm && (
            <form onSubmit={handleSaveReview} className="p-5 rounded-2xl bg-[#061226] border border-cyan-500/30 space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                <input
                  required
                  type="text"
                  value={reviewForm.studentName}
                  onChange={(e) => setReviewForm({ ...reviewForm, studentName: e.target.value })}
                  placeholder="Student Name *"
                  className="bg-[#030914] border border-slate-700 rounded-xl px-3 py-2 text-white"
                />
                <input
                  required
                  type="text"
                  value={reviewForm.course}
                  onChange={(e) => setReviewForm({ ...reviewForm, course: e.target.value })}
                  placeholder="Course *"
                  className="bg-[#030914] border border-slate-700 rounded-xl px-3 py-2 text-white"
                />
                <input
                  type="text"
                  value={reviewForm.city}
                  onChange={(e) => setReviewForm({ ...reviewForm, city: e.target.value })}
                  placeholder="City"
                  className="bg-[#030914] border border-slate-700 rounded-xl px-3 py-2 text-white"
                />
                <select
                  value={reviewForm.rating}
                  onChange={(e) => setReviewForm({ ...reviewForm, rating: Number(e.target.value) })}
                  className="bg-[#030914] border border-slate-700 rounded-xl px-3 py-2 text-white"
                >
                  <option value={5}>5 Stars</option>
                  <option value={4}>4 Stars</option>
                  <option value={3}>3 Stars</option>
                </select>
              </div>
              <textarea
                required
                rows={2}
                value={reviewForm.comment}
                onChange={(e) => setReviewForm({ ...reviewForm, comment: e.target.value })}
                placeholder="Student feedback..."
                className="w-full bg-[#030914] border border-slate-700 rounded-xl p-2.5 text-white"
              />
              <div className="flex justify-end gap-2">
                <button type="button" onClick={() => setShowReviewForm(false)} className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 cursor-pointer">
                  Cancel
                </button>
                <button type="submit" className="px-5 py-2 rounded-xl bg-cyan-500 text-slate-950 font-bold cursor-pointer">
                  {editingReviewId ? 'Update Review' : 'Save Review'}
                </button>
              </div>
            </form>
          )}

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {reviews.map((rev) => (
              <div key={rev.id} className="p-4 rounded-2xl bg-[#061226] border border-slate-800 flex flex-col justify-between gap-2">
                <div>
                  <div className="flex items-center gap-0.5 text-amber-400 mb-1">
                    {Array.from({ length: rev.rating }).map((_, idx) => (
                      <Star key={idx} className="w-3.5 h-3.5 fill-amber-400" />
                    ))}
                  </div>
                  <p className="text-slate-300 italic">"{rev.comment}"</p>
                  <div className="text-white font-bold mt-2">{rev.studentName}</div>
                  <div className="text-[11px] font-mono text-cyan-400">{rev.course}</div>
                </div>
                <div className="flex justify-end gap-1.5 pt-2 border-t border-slate-800">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingReviewId(rev.id);
                      setReviewForm({
                        studentName: rev.studentName,
                        course: rev.course,
                        rating: rev.rating,
                        comment: rev.comment,
                        avatarBg: rev.avatarBg,
                        city: rev.city
                      });
                      setShowReviewForm(true);
                    }}
                    className="p-1.5 rounded-lg bg-slate-800 text-cyan-300 cursor-pointer"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      websiteStore.deleteReview(rev.id);
                      reloadAll();
                      notify('Review deleted.');
                    }}
                    className="p-1.5 rounded-lg bg-rose-950/60 text-rose-300 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ============================================================
          11. SERVICES SECTION CRUD
         ============================================================ */}
      {activeSection === 'services' && (
        <div className="space-y-4">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              websiteStore.updateServicesMeta({
                eyebrow: servicesSection.eyebrow,
                headingLine1: servicesSection.headingLine1,
                headingHighlight: servicesSection.headingHighlight,
                description: servicesSection.description,
                ctaTitle: servicesSection.ctaTitle,
                ctaSubtitle: servicesSection.ctaSubtitle
              });
              notify('Services section heading updated.');
              reloadAll();
            }}
            className="p-4 rounded-2xl bg-[#061226] border border-cyan-500/20 space-y-3"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-white">Services Section Header & Banner</h3>
              <button
                type="submit"
                className="px-4 py-1.5 rounded-xl bg-cyan-500 text-slate-950 font-bold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Save className="w-3.5 h-3.5" />
                <span>Save Header</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <input
                type="text"
                value={servicesSection.eyebrow}
                onChange={(e) =>
                  setServicesSection({ ...servicesSection, eyebrow: e.target.value })
                }
                placeholder="Eyebrow"
                className="bg-[#030914] border border-slate-700 rounded-xl px-3 py-2 text-white"
              />
              <input
                type="text"
                value={servicesSection.headingLine1}
                onChange={(e) =>
                  setServicesSection({ ...servicesSection, headingLine1: e.target.value })
                }
                placeholder="Heading Line 1"
                className="bg-[#030914] border border-slate-700 rounded-xl px-3 py-2 text-white"
              />
              <input
                type="text"
                value={servicesSection.headingHighlight}
                onChange={(e) =>
                  setServicesSection({ ...servicesSection, headingHighlight: e.target.value })
                }
                placeholder="Highlighted Heading"
                className="bg-[#030914] border border-slate-700 rounded-xl px-3 py-2 text-white"
              />
            </div>

            <textarea
              rows={2}
              value={servicesSection.description}
              onChange={(e) =>
                setServicesSection({ ...servicesSection, description: e.target.value })
              }
              placeholder="Services section intro description"
              className="w-full bg-[#030914] border border-slate-700 rounded-xl p-2.5 text-white"
            />
          </form>

          <div className="flex items-center justify-between bg-[#061226] p-4 rounded-2xl border border-slate-800">
            <div>
              <h4 className="font-bold text-white text-sm">
                Service Cards ({servicesSection.items.length})
              </h4>
              <p className="text-slate-400">
                Add, edit, or delete business service cards shown in the Services showcase.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setEditingServiceId(null);
                setServiceForm(emptyServiceForm);
                setShowServiceForm((s) => !s);
              }}
              className="px-4 py-2 rounded-xl bg-amber-400 text-slate-950 font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>{showServiceForm ? 'Close Form' : 'Add Service'}</span>
            </button>
          </div>

          {showServiceForm && (
            <form
              onSubmit={handleSaveService}
              className="p-5 rounded-2xl bg-[#061226] border border-cyan-500/30 space-y-3"
            >
              <div className="font-bold text-sm text-white">
                {editingServiceId ? 'Edit Service Card' : 'Add New Service Card'}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <input
                  required
                  type="text"
                  value={serviceForm.title}
                  onChange={(e) => setServiceForm({ ...serviceForm, title: e.target.value })}
                  placeholder="Service Title * (e.g. Domain-Specific Chatbots)"
                  className="bg-[#030914] border border-slate-700 rounded-xl px-3 py-2 text-white"
                />
                <select
                  value={serviceForm.category}
                  onChange={(e) =>
                    setServiceForm({
                      ...serviceForm,
                      category: e.target.value as ServiceCategory
                    })
                  }
                  className="bg-[#030914] border border-slate-700 rounded-xl px-3 py-2 text-white"
                >
                  <option value="ai-bots">AI & Chatbots</option>
                  <option value="automation">Automation</option>
                  <option value="web-apps">Web & Apps</option>
                  <option value="growth-ads">Growth & Ads</option>
                </select>
                <input
                  type="text"
                  value={serviceForm.tagline}
                  onChange={(e) => setServiceForm({ ...serviceForm, tagline: e.target.value })}
                  placeholder="Short Tagline (e.g. RAG Assistants)"
                  className="bg-[#030914] border border-slate-700 rounded-xl px-3 py-2 text-white"
                />
                <select
                  value={serviceForm.icon}
                  onChange={(e) => setServiceForm({ ...serviceForm, icon: e.target.value })}
                  className="bg-[#030914] border border-slate-700 rounded-xl px-3 py-2 text-white"
                >
                  <option value="Bot">Bot</option>
                  <option value="Cpu">AI / Cpu</option>
                  <option value="Headphones">Support / Headphones</option>
                  <option value="MessageCircle">WhatsApp / Message</option>
                  <option value="Workflow">Workflow / Automation</option>
                  <option value="Globe">Website / Globe</option>
                  <option value="Smartphone">Business App / Mobile</option>
                  <option value="Share2">Social Media</option>
                  <option value="Video">Content / Video</option>
                  <option value="Megaphone">Business Ads / Megaphone</option>
                </select>
                <input
                  type="text"
                  value={serviceForm.turnaround}
                  onChange={(e) =>
                    setServiceForm({ ...serviceForm, turnaround: e.target.value })
                  }
                  placeholder="Turnaround (e.g. 5–10 Days Delivery)"
                  className="bg-[#030914] border border-slate-700 rounded-xl px-3 py-2 text-white"
                />
                <label className="flex items-center gap-2 bg-[#030914] border border-slate-700 rounded-xl px-3 py-2 text-slate-200 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={serviceForm.featured}
                    onChange={(e) =>
                      setServiceForm({ ...serviceForm, featured: e.target.checked })
                    }
                  />
                  <span>Wide Featured Bento Card</span>
                </label>
              </div>

              <textarea
                required
                rows={2}
                value={serviceForm.description}
                onChange={(e) =>
                  setServiceForm({ ...serviceForm, description: e.target.value })
                }
                placeholder="Service outcome description *"
                className="w-full bg-[#030914] border border-slate-700 rounded-xl p-2.5 text-white"
              />

              <textarea
                rows={3}
                value={serviceForm.deliverablesText}
                onChange={(e) =>
                  setServiceForm({ ...serviceForm, deliverablesText: e.target.value })
                }
                placeholder="Key deliverables (one per line)"
                className="w-full bg-[#030914] border border-slate-700 rounded-xl p-2.5 text-white"
              />

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowServiceForm(false)}
                  className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-cyan-500 text-slate-950 font-bold cursor-pointer"
                >
                  {editingServiceId ? 'Update Service' : 'Publish Service'}
                </button>
              </div>
            </form>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {servicesSection.items.map((srv) => (
              <div
                key={srv.id}
                className="p-4 rounded-2xl bg-[#061226] border border-slate-800 flex flex-col justify-between gap-3"
              >
                <div className="space-y-1.5">
                  <div className="text-[11px] font-mono text-cyan-400">
                    {srv.categoryLabel} · {srv.turnaround}
                  </div>
                  <div className="font-bold text-white text-sm">{srv.title}</div>
                  <p className="text-slate-400 line-clamp-2">{srv.description}</p>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-slate-800">
                  <span className="text-[11px] text-slate-400 font-mono">
                    {srv.deliverables.length} deliverables
                  </span>
                  <div className="flex gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingServiceId(srv.id);
                        setServiceForm({
                          title: srv.title,
                          category: srv.category,
                          categoryLabel: srv.categoryLabel,
                          tagline: srv.tagline,
                          description: srv.description,
                          icon: srv.icon,
                          deliverablesText: srv.deliverables.join('\n'),
                          turnaround: srv.turnaround,
                          featured: Boolean(srv.featured)
                        });
                        setShowServiceForm(true);
                      }}
                      className="p-1.5 rounded-lg bg-slate-800 text-cyan-300 cursor-pointer"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        websiteStore.deleteServiceItem(srv.id);
                        reloadAll();
                        notify('Service card deleted.');
                      }}
                      className="p-1.5 rounded-lg bg-rose-950/60 text-rose-300 cursor-pointer"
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

      {/* Helpful footer note */}
      <div className="p-3 rounded-xl bg-[#030914] border border-slate-800 flex items-center justify-between text-[11px] text-slate-400">
        <span>All edits save automatically to persistent browser storage and update the public homepage live.</span>
        <a
          href="#task-videos"
          onClick={(e) => {
            e.preventDefault();
            onDataChange();
          }}
          className="text-cyan-400 inline-flex items-center gap-1 font-semibold hover:underline"
        >
          <ExternalLink className="w-3 h-3" />
          <span>Synced Live</span>
        </a>
      </div>
    </div>
  );
};
