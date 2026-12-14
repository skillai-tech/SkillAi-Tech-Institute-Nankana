import { useState, useEffect } from 'react';
import { ArrowRight, Calendar, BookOpen, Sparkles, X, ChevronRight } from 'lucide-react';
import { websiteStore } from '../services/websiteStore';
import { AdmissionBannerContent, BlogPost } from '../types';
import gradCapImage from '../assets/images/admission_grad_cap_1790511778726.jpg';
import TiltCard from './TiltCard';

interface BlogAdmissionBannerProps {
  onOpenApplyModal: () => void;
}

export default function BlogAdmissionBanner({ onOpenApplyModal }: BlogAdmissionBannerProps) {
  const [posts, setPosts] = useState<BlogPost[]>(() => websiteStore.getBlogs());
  const [banner, setBanner] = useState<AdmissionBannerContent>(() => websiteStore.getAdmissionBanner());
  const [selectedPost, setSelectedPost] = useState<BlogPost | null>(null);
  const [bannerImgErr, setBannerImgErr] = useState(false);
  const [failedBlogImages, setFailedBlogImages] = useState<Record<string, boolean>>({});

  useEffect(() => {
    const sync = () => {
      setPosts(websiteStore.getBlogs());
      setBanner(websiteStore.getAdmissionBanner());
      setBannerImgErr(false);
      setFailedBlogImages({});
    };
    window.addEventListener('skillai_data_updated', sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener('skillai_data_updated', sync);
      window.removeEventListener('storage', sync);
    };
  }, []);

  return (
    <section id="blog" className="py-20 relative bg-[#030914] overflow-hidden border-t border-slate-900">
      {/* Background glow */}
      <div className="absolute top-1/3 right-1/3 w-96 h-96 bg-cyan-600/10 rounded-full blur-[140px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column: AI Knowledge Hub / Latest from Our Blog */}
          <div className="lg:col-span-7 space-y-6">
            <div className="text-left">
              <span className="text-xs font-bold uppercase tracking-widest text-cyan-400">
                AI KNOWLEDGE HUB
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-white font-display mt-1">
                Latest from Our Blog
              </h2>
            </div>

            {/* Blog Cards Grid */}
            {posts.length === 0 ? (
              <div className="p-8 rounded-2xl bg-[#040e1e] border border-slate-800 text-center text-xs text-slate-400">
                No blog articles are published right now. Check back soon for new updates!
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {posts.map((post) => {
                  const hasCustomImage = Boolean(post.imageUrl && !failedBlogImages[post.id]);
                  return (
                    <div
                      key={post.id}
                      onClick={() => setSelectedPost(post)}
                      className="cursor-pointer group rounded-2xl bg-gradient-to-b from-[#07172c] to-[#040e1e] border border-cyan-500/20 hover:border-cyan-400/50 p-3.5 flex flex-col justify-between transition-all duration-300 hover:shadow-[0_0_20px_rgba(6,182,212,0.2)]"
                    >
                      <div>
                        {/* Cover Image or Glowing Tech Thumbnail (Exact 16:9) */}
                        {hasCustomImage ? (
                          <div className="relative w-full aspect-video rounded-xl overflow-hidden bg-[#020713] border border-cyan-500/25 mb-3 group-hover:border-cyan-400 transition-colors">
                            <img
                              src={post.imageUrl}
                              alt={`${post.title} — ${post.category} article cover at SkillAI`}
                              loading="lazy"
                              decoding="async"
                              referrerPolicy="no-referrer"
                              onError={() =>
                                setFailedBlogImages((prev) => ({ ...prev, [post.id]: true }))
                              }
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-[#020713]/90 via-transparent to-transparent" />
                            <span className="absolute bottom-2 left-2.5 px-2 py-0.5 rounded-md bg-cyan-950/85 border border-cyan-400/35 text-[10px] font-mono text-cyan-300 uppercase tracking-wider backdrop-blur-sm">
                              {post.category}
                            </span>
                          </div>
                        ) : (
                          <div className="relative w-full aspect-video rounded-xl overflow-hidden bg-[#020713] border border-cyan-500/25 mb-3 flex items-center justify-center p-2 group-hover:border-cyan-400 transition-colors">
                            <div className="absolute inset-0 bg-gradient-to-tr from-cyan-950/60 to-blue-950/40" />
                            <div className="relative text-center">
                              <div className="w-8 h-8 mx-auto rounded-lg bg-cyan-500/20 border border-cyan-400/40 flex items-center justify-center text-cyan-300 mb-1 group-hover:scale-110 transition-transform">
                                <BookOpen className="w-4 h-4" />
                              </div>
                              <span className="text-[10px] font-mono text-cyan-300 uppercase tracking-wider">
                                {post.category}
                              </span>
                            </div>
                          </div>
                        )}

                        <h3 className="text-sm font-bold text-white group-hover:text-cyan-300 transition-colors line-clamp-2 leading-snug text-left">
                          {post.title}
                        </h3>
                      </div>

                      <div className="mt-3 pt-2 border-t border-slate-800/80 flex items-center justify-between text-[11px] text-slate-400">
                        <span className="flex items-center gap-1 font-mono">
                          <Calendar className="w-3 h-3 text-cyan-400" />
                          {post.date}
                        </span>
                        <span className="text-cyan-400 group-hover:translate-x-0.5 transition-transform flex items-center gap-0.5">
                          Read <ChevronRight className="w-3 h-3" />
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Right Column: Glowing Admission Banner (natural compact height, does not stretch across all blogs) */}
          <div className="lg:col-span-5 lg:sticky lg:top-24">
            <TiltCard maxTilt={5}>
              <div className="rounded-3xl bg-gradient-to-br from-[#0a1e3d] via-[#051124] to-[#0a1e3d] border-2 border-amber-400/40 p-5 sm:p-6 flex flex-col gap-5 shadow-[0_0_40px_rgba(245,158,11,0.2)] relative overflow-hidden group">
                {/* Banner Graphic */}
                <div className="relative w-full aspect-video max-h-48 rounded-2xl overflow-hidden border border-amber-400/20">
                  <img
                    src={!bannerImgErr && banner.imageUrl ? banner.imageUrl : gradCapImage}
                    alt={`${banner.heading} — SkillAI Tech Institute Admissions`}
                    loading="lazy"
                    decoding="async"
                    referrerPolicy="no-referrer"
                    onError={() => setBannerImgErr(true)}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#051124] via-transparent to-transparent" />
                </div>

                <div className="space-y-3 text-left">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-400/10 border border-amber-400/30 text-amber-300 text-xs font-bold uppercase tracking-wider">
                    <Sparkles className="w-3.5 h-3.5" />
                    {banner.badge}
                  </span>

                  <h3 className="text-2xl font-extrabold text-white font-display">
                    {banner.heading}
                  </h3>

                  <p className="text-sm text-slate-300 leading-relaxed">
                    {banner.description}
                  </p>

                  <div className="pt-1">
                    <button
                      onClick={onOpenApplyModal}
                      className="w-full inline-flex items-center justify-center gap-2 bg-gradient-to-r from-amber-400 via-amber-300 to-yellow-400 text-slate-950 font-extrabold text-sm py-3 px-6 rounded-full shadow-[0_0_25px_rgba(251,191,36,0.4)] hover:shadow-[0_0_35px_rgba(251,191,36,0.6)] transition-all transform hover:-translate-y-0.5 active:translate-y-0 cursor-pointer"
                    >
                      <span>{banner.buttonText}</span>
                      <ArrowRight className="w-4 h-4 text-slate-950" />
                    </button>
                  </div>
                </div>
              </div>
            </TiltCard>
          </div>
        </div>
      </div>

      {/* Blog Article Reader Modal */}
      {selectedPost && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200"
          onClick={() => setSelectedPost(null)}
        >
          <div
            className="relative w-full max-w-2xl max-h-[88vh] overflow-y-auto bg-[#071328] border border-cyan-500/40 rounded-3xl p-6 sm:p-8 text-slate-100 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setSelectedPost(null)}
              className="absolute top-5 right-5 z-10 p-2 rounded-full text-slate-400 hover:text-white bg-slate-800/80 hover:bg-slate-700 cursor-pointer"
              aria-label="Close Article"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="space-y-4">
              {selectedPost.imageUrl && !failedBlogImages[selectedPost.id] && (
                <div className="relative w-full aspect-video rounded-2xl overflow-hidden border border-cyan-500/25 bg-[#020713]">
                  <img
                    src={selectedPost.imageUrl}
                    alt={`${selectedPost.title} article illustration`}
                    loading="lazy"
                    decoding="async"
                    referrerPolicy="no-referrer"
                    onError={() =>
                      setFailedBlogImages((prev) => ({ ...prev, [selectedPost.id]: true }))
                    }
                    className="w-full h-full object-cover"
                  />
                </div>
              )}

              <div className="flex items-center gap-2 text-xs text-cyan-400 font-mono">
                <span>{selectedPost.category}</span>
                <span>·</span>
                <span>{selectedPost.date}</span>
                <span>·</span>
                <span>{selectedPost.readTime}</span>
              </div>

              <h3 className="text-2xl font-bold font-display text-white">
                {selectedPost.title}
              </h3>

              <div className="space-y-3 pt-2 text-sm text-slate-300 leading-relaxed">
                {selectedPost.content.map((paragraph, idx) => (
                  <p key={idx}>{paragraph}</p>
                ))}
              </div>

              <div className="pt-6 border-t border-slate-800 flex items-center justify-between">
                <span className="text-xs text-slate-400">Written by SkillAI Academic Team</span>
                <button
                  onClick={() => setSelectedPost(null)}
                  className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-white transition-colors cursor-pointer"
                >
                  Close Article
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
