import { useState, useEffect, useMemo } from 'react';
import {
  Play,
  Pause,
  X,
  Video,
  User,
  Clock,
  CheckCircle2,
  RotateCcw,
  Film,
  ShieldCheck
} from 'lucide-react';
import { StudentTaskVideo } from '../types';
import { websiteStore } from '../services/websiteStore';
import TiltCard from './TiltCard';
import LockedYouTubePlayer from './LockedYouTubePlayer';

export interface ParsedVideoSource {
  type: 'youtube' | 'vimeo' | 'gdrive' | 'html5' | 'interactive-walkthrough' | 'iframe-fallback';
  youtubeId?: string;
  embedUrl?: string;
  youtubeThumb?: string;
}

export function extractYouTubeId(input: string): string | null {
  const raw = (input || '').trim();
  if (!raw) return null;

  // Support pasted <iframe src="..."> snippets
  const iframeSrcMatch = raw.match(/src=["']([^"']+)["']/i);
  const candidate = iframeSrcMatch ? iframeSrcMatch[1] : raw;

  // Direct 11-char ID
  if (/^[A-Za-z0-9_-]{11}$/.test(candidate)) {
    return candidate;
  }

  try {
    const normalized = candidate.startsWith('http://') || candidate.startsWith('https://')
      ? candidate
      : `https://${candidate}`;
    const url = new URL(normalized);
    const host = url.hostname.replace(/^www\./, '').toLowerCase();

    if (host === 'youtu.be') {
      const id = url.pathname.split('/').filter(Boolean)[0];
      if (id && /^[A-Za-z0-9_-]{11}$/.test(id)) return id;
    }

    if (
      host === 'youtube.com' ||
      host === 'm.youtube.com' ||
      host === 'music.youtube.com' ||
      host === 'youtube-nocookie.com'
    ) {
      const vParam = url.searchParams.get('v');
      if (vParam && /^[A-Za-z0-9_-]{11}$/.test(vParam)) {
        return vParam;
      }

      const segments = url.pathname.split('/').filter(Boolean);
      if (segments.length >= 2 && ['embed', 'shorts', 'live', 'v'].includes(segments[0])) {
        const id = segments[1];
        if (id && /^[A-Za-z0-9_-]{11}$/.test(id)) return id;
      }
    }
  } catch {
    // Fallback regex below
  }

  const fallbackMatch = candidate.match(
    /(?:youtube(?:-nocookie)?\.com\/(?:.*[?&]v=|embed\/|shorts\/|live\/|v\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/i
  );
  return fallbackMatch?.[1] || null;
}

export function parseTaskVideoSource(url: string): ParsedVideoSource {
  const trimmed = (url || '').trim();
  if (!trimmed) {
    return { type: 'interactive-walkthrough' };
  }

  // YouTube (handles watch, share, shorts, live, embed, mobile, nocookie, iframe)
  const ytId = extractYouTubeId(trimmed);
  if (ytId) {
    return {
      type: 'youtube',
      youtubeId: ytId,
      embedUrl: `https://www.youtube.com/embed/${ytId}?autoplay=1&rel=0&modestbranding=1&playsinline=1&iv_load_policy=3`,
      youtubeThumb: `https://img.youtube.com/vi/${ytId}/hqdefault.jpg`
    };
  }

  // Base64 uploaded video or direct mp4/webm/ogg/mov/m4v/blob URL
  if (
    trimmed.startsWith('data:video/') ||
    trimmed.startsWith('blob:') ||
    /\.(mp4|webm|ogg|mov|m4v)(\?.*)?$/i.test(trimmed)
  ) {
    return { type: 'html5', embedUrl: trimmed };
  }

  // Vimeo pattern
  const vimeoMatch = trimmed.match(/vimeo\.com\/(?:video\/)?(\d+)/);
  if (vimeoMatch && vimeoMatch[1]) {
    return {
      type: 'vimeo',
      embedUrl: `https://player.vimeo.com/video/${vimeoMatch[1]}?autoplay=1&dnt=1`
    };
  }

  // Google Drive pattern
  const driveMatch = trimmed.match(/drive\.google\.com\/file\/d\/([^/]+)/);
  if (driveMatch && driveMatch[1]) {
    return {
      type: 'gdrive',
      embedUrl: `https://drive.google.com/file/d/${driveMatch[1]}/preview`
    };
  }

  return { type: 'iframe-fallback', embedUrl: trimmed };
}

export default function StudentTaskVideosSection() {
  const [videos, setVideos] = useState<StudentTaskVideo[]>(() => websiteStore.getTaskVideos());
  const [selectedCourseFilter, setSelectedCourseFilter] = useState<string>('all');
  const [activeVideo, setActiveVideo] = useState<StudentTaskVideo | null>(null);
  const [failedThumbIds, setFailedThumbIds] = useState<Record<string, boolean>>({});

  // Interactive walkthrough playback state for seeded/non-URL task demos
  const [simPlaying, setSimPlaying] = useState(true);
  const [simProgress, setSimProgress] = useState(18);

  useEffect(() => {
    const sync = () => {
      setVideos(websiteStore.getTaskVideos());
    };
    window.addEventListener('skillai_data_updated', sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener('skillai_data_updated', sync);
      window.removeEventListener('storage', sync);
    };
  }, []);

  useEffect(() => {
    if (!activeVideo) return;
    const parsed = parseTaskVideoSource(activeVideo.videoUrl);
    if (parsed.type !== 'interactive-walkthrough' || !simPlaying) return;

    const timer = window.setInterval(() => {
      setSimProgress((prev) => (prev >= 100 ? 0 : prev + 2));
    }, 300);

    return () => window.clearInterval(timer);
  }, [activeVideo, simPlaying]);

  const courses = useMemo(() => {
    const set = new Set<string>();
    videos.forEach((v) => {
      if (v.course.trim()) set.add(v.course.trim());
    });
    return ['all', ...Array.from(set)];
  }, [videos]);

  const filteredVideos = useMemo(() => {
    if (selectedCourseFilter === 'all') return videos;
    return videos.filter((v) => v.course === selectedCourseFilter);
  }, [videos, selectedCourseFilter]);

  const openPlayer = (vid: StudentTaskVideo) => {
    setSimPlaying(true);
    setSimProgress(0);
    setActiveVideo(vid);
  };

  const activeSource = activeVideo ? parseTaskVideoSource(activeVideo.videoUrl) : null;

  return (
    <section
      id="task-videos"
      className="py-20 relative bg-[#030a18] overflow-hidden border-t border-slate-900"
    >
      <div className="absolute top-1/3 right-1/4 w-96 h-96 bg-cyan-500/10 rounded-full blur-[150px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-left">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 gap-6">
          <div className="space-y-2">
            <span className="text-xs font-bold uppercase tracking-widest text-cyan-400">
              PRACTICAL WORK SHOWCASE
            </span>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white font-display">
              Student Task Videos
            </h2>
            <p className="text-slate-300 text-sm sm:text-base max-w-2xl">
              Watch real lab assignments, AI workflow demos, and project walkthroughs recorded by SkillAI students.
            </p>
          </div>

          <div className="text-xs font-mono text-slate-400 tabular-nums">
            {videos.length} {videos.length === 1 ? 'Video Published' : 'Videos Published'}
          </div>
        </div>

        {/* Course Filter Tabs */}
        {courses.length > 2 && (
          <div className="flex items-center gap-2 overflow-x-auto pb-4 mb-8 no-scrollbar">
            {courses.map((course) => (
              <button
                key={course}
                onClick={() => setSelectedCourseFilter(course)}
                className={`shrink-0 px-4 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                  selectedCourseFilter === course
                    ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-slate-950 font-bold shadow-md shadow-cyan-500/20'
                    : 'bg-[#07152b] text-slate-300 hover:text-white border border-slate-800 hover:border-cyan-500/30'
                }`}
              >
                {course === 'all' ? 'All Student Tasks' : course}
              </button>
            ))}
          </div>
        )}

        {/* Video Grid */}
        {filteredVideos.length === 0 ? (
          <div className="p-12 rounded-3xl bg-[#061326] border border-slate-800 text-center space-y-2">
            <Film className="w-8 h-8 text-cyan-400 mx-auto opacity-75" />
            <p className="text-sm font-semibold text-white">No student task videos added yet.</p>
            <p className="text-xs text-slate-400">
              Admin can publish student task videos anytime from Admin Control Center → Website Content.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredVideos.map((video) => {
              const parsed = parseTaskVideoSource(video.videoUrl);
              const thumbSrc = video.thumbnailUrl?.trim() || parsed.youtubeThumb || '';
              const showImage = Boolean(thumbSrc) && !failedThumbIds[video.id];

              return (
                <TiltCard key={video.id} maxTilt={5} className="h-full">
                  <article
                    onClick={() => openPlayer(video)}
                    className="cursor-pointer group h-full rounded-2xl bg-gradient-to-b from-[#07162b] to-[#040d1d] border border-cyan-500/20 hover:border-cyan-400/60 overflow-hidden flex flex-col justify-between transition-all duration-300 hover:shadow-[0_12px_35px_rgba(6,182,212,0.18)]"
                  >
                    <div>
                      {/* 16:9 Thumbnail Frame */}
                      <div className="relative aspect-video bg-[#020814] overflow-hidden border-b border-slate-800/80">
                        {showImage ? (
                          <img
                            src={thumbSrc}
                            alt={`${video.title} — ${video.studentName} (${video.course})`}
                            loading="lazy"
                            decoding="async"
                            referrerPolicy="no-referrer"
                            onError={() =>
                              setFailedThumbIds((prev) => ({ ...prev, [video.id]: true }))
                            }
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                          />
                        ) : (
                          <div className="w-full h-full bg-gradient-to-br from-[#061a36] via-[#041126] to-[#081f42] flex flex-col items-center justify-center p-4 text-center">
                            <Video className="w-9 h-9 text-cyan-400/70 mb-2" />
                            <span className="text-[11px] font-mono text-cyan-200/80 line-clamp-1">
                              {video.taskTopic}
                            </span>
                          </div>
                        )}

                        <div className="absolute inset-0 bg-gradient-to-t from-[#020814]/90 via-[#020814]/25 to-transparent" />

                        {/* Center Play Trigger */}
                        <div className="absolute inset-0 flex items-center justify-center">
                          <div className="w-14 h-14 rounded-full bg-cyan-400/90 group-hover:bg-amber-400 text-slate-950 flex items-center justify-center shadow-[0_0_25px_rgba(6,182,212,0.55)] group-hover:scale-110 transition-all">
                            <Play className="w-6 h-6 fill-slate-950 ml-0.5" />
                          </div>
                        </div>

                        {/* Bottom Metadata Row on Media */}
                        <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-[11px] font-mono">
                          <span className="text-amber-300 font-semibold truncate pr-2">
                            {video.batch || 'Lab Task'}
                          </span>
                          <span className="px-2 py-0.5 rounded bg-black/75 text-white tabular-nums shrink-0">
                            {video.duration || '03:00'}
                          </span>
                        </div>
                      </div>

                      {/* Card Body */}
                      <div className="p-5 space-y-2.5">
                        <div className="text-[11px] font-mono text-cyan-400 truncate">
                          {video.course} · {video.taskTopic}
                        </div>

                        <h3 className="text-base sm:text-lg font-bold text-white group-hover:text-cyan-300 transition-colors font-display line-clamp-2 leading-snug">
                          {video.title}
                        </h3>

                        <p className="text-xs text-slate-400 leading-relaxed line-clamp-2">
                          {video.description}
                        </p>
                      </div>
                    </div>

                    {/* Card Footer */}
                    <div className="px-5 py-3.5 border-t border-slate-800/80 flex items-center justify-between text-xs">
                      <div className="flex items-center gap-2 text-slate-200 min-w-0">
                        <User className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                        <span className="font-medium truncate">{video.studentName}</span>
                      </div>

                      <span className="text-cyan-400 font-semibold group-hover:text-amber-300 transition-colors shrink-0">
                        Watch Video →
                      </span>
                    </div>
                  </article>
                </TiltCard>
              );
            })}
          </div>
        )}
      </div>

      {/* Video Player Modal */}
      {activeVideo && activeSource && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/85 backdrop-blur-md animate-in fade-in duration-150"
          onClick={() => setActiveVideo(null)}
        >
          <div
            className="relative w-full max-w-4xl max-h-[92vh] overflow-y-auto bg-[#071326] border border-cyan-500/40 rounded-3xl p-4 sm:p-6 text-slate-100 shadow-2xl space-y-4 text-left"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="text-[11px] font-mono text-cyan-400">
                  {activeVideo.course} · {activeVideo.batch} · {activeVideo.publishedDate}
                </div>
                <h3 className="text-lg sm:text-2xl font-bold font-display text-white mt-0.5">
                  {activeVideo.title}
                </h3>
              </div>

              <button
                onClick={() => setActiveVideo(null)}
                className="p-2 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors shrink-0 cursor-pointer"
                aria-label="Close video player"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Video Stage (No download option, right-click disabled) */}
            <div
              className="rounded-2xl overflow-hidden bg-black border border-slate-800 aspect-video relative select-none"
              onContextMenu={(e) => e.preventDefault()}
            >
              {activeSource.type === 'youtube' && activeSource.youtubeId && (
                <LockedYouTubePlayer
                  videoId={activeSource.youtubeId}
                  title={activeVideo.title}
                />
              )}

              {(activeSource.type === 'vimeo' || activeSource.type === 'gdrive') &&
                activeSource.embedUrl && (
                  <iframe
                    src={activeSource.embedUrl}
                    title={activeVideo.title}
                    className="w-full h-full border-0"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                    referrerPolicy="strict-origin-when-cross-origin"
                  />
                )}

              {activeSource.type === 'html5' && activeSource.embedUrl && (
                <video
                  src={activeSource.embedUrl}
                  controls
                  autoPlay
                  playsInline
                  controlsList="nodownload noplaybackrate"
                  disablePictureInPicture
                  disableRemotePlayback
                  onContextMenu={(e) => e.preventDefault()}
                  poster={activeVideo.thumbnailUrl}
                  className="w-full h-full object-contain bg-black"
                />
              )}

              {activeSource.type === 'iframe-fallback' && activeSource.embedUrl && (
                <iframe
                  src={activeSource.embedUrl}
                  title={activeVideo.title}
                  className="w-full h-full border-0"
                  allow="autoplay; fullscreen"
                  allowFullScreen
                />
              )}

              {activeSource.type === 'interactive-walkthrough' && (
                <div className="w-full h-full flex flex-col justify-between p-5 sm:p-6 bg-gradient-to-br from-[#05152c] via-[#030b1a] to-[#071b38] relative overflow-hidden">
                  {activeVideo.thumbnailUrl && !failedThumbIds[activeVideo.id] && (
                    <img
                      src={activeVideo.thumbnailUrl}
                      alt=""
                      loading="lazy"
                      decoding="async"
                      className="absolute inset-0 w-full h-full object-cover opacity-20 pointer-events-none"
                    />
                  )}
                  <div className="relative z-10 flex items-center justify-between text-xs font-mono">
                    <span className="text-cyan-300 flex items-center gap-2">
                      <span
                        className={`w-2 h-2 rounded-full ${
                          simPlaying ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400'
                        }`}
                      />
                      SkillAI Task Demo Preview
                    </span>
                    <span className="text-slate-300 tabular-nums">{activeVideo.duration}</span>
                  </div>

                  <div className="relative z-10 max-w-xl mx-auto text-center space-y-3 my-auto">
                    <div className="text-xs uppercase tracking-widest text-amber-300 font-bold">
                      {activeVideo.taskTopic}
                    </div>
                    <h4 className="text-lg sm:text-xl font-bold text-white font-display">
                      {simProgress < 35
                        ? 'Step 1: Architecture & Requirement Breakdown'
                        : simProgress < 70
                        ? 'Step 2: Live Implementation & API Testing'
                        : 'Step 3: Output Verification & Lab Sign-off'}
                    </h4>
                    <div className="flex flex-wrap items-center justify-center gap-4 text-xs text-slate-200 pt-1">
                      <span className="inline-flex items-center gap-1.5">
                        <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                        Student: {activeVideo.studentName}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <CheckCircle2 className="w-4 h-4 text-cyan-400" />
                        Course: {activeVideo.course}
                      </span>
                    </div>
                  </div>

                  {/* Interactive Scrub Controls */}
                  <div className="relative z-10 space-y-2 bg-black/50 backdrop-blur-md p-3 rounded-xl border border-slate-700/60">
                    <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-cyan-400 to-amber-400 transition-all duration-200"
                        style={{ width: `${simProgress}%` }}
                      />
                    </div>
                    <div className="flex items-center justify-between text-xs">
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setSimPlaying((p) => !p)}
                          className="px-3 py-1 rounded-lg bg-cyan-500 text-slate-950 font-bold inline-flex items-center gap-1 cursor-pointer"
                        >
                          {simPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                          <span>{simPlaying ? 'Pause' : 'Play'}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setSimProgress(0);
                            setSimPlaying(true);
                          }}
                          className="p-1.5 rounded-lg bg-slate-800 text-slate-300 hover:text-white cursor-pointer"
                          title="Restart preview"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <span className="text-[11px] text-slate-400 font-mono">
                        Paste YouTube link in Admin CMS to play student video
                      </span>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Video Description & Student Details */}
            <div className="p-4 rounded-2xl bg-[#030914] border border-slate-800 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-semibold text-white flex items-center gap-1.5">
                  <User className="w-4 h-4 text-cyan-400" />
                  Submitted by: {activeVideo.studentName} ({activeVideo.batch})
                </span>
                <div className="flex items-center gap-3">
                  <span className="text-slate-400 font-mono flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-amber-400" />
                    Duration: {activeVideo.duration}
                  </span>
                  <span className="text-[11px] text-emerald-400 font-mono flex items-center gap-1">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    View-Only Stream
                  </span>
                </div>
              </div>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                {activeVideo.description}
              </p>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
