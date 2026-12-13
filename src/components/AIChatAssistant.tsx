import { useState, useRef, useEffect } from 'react';
import { Bot, X, Send, Sparkles, MessageCircle, ArrowRight, RefreshCw, AlertCircle, Database } from 'lucide-react';
import { AssistantMessage, KnowledgeSyncState } from '../types';
import { INSTITUTE_INFO } from '../data/instituteData';
import { knowledgeBaseService } from '../services/knowledgeBaseService';

interface AIChatAssistantProps {
  onOpenApplyModal: (courseTitle?: string) => void;
}

export default function AIChatAssistant({ onOpenApplyModal }: AIChatAssistantProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const [kbState, setKbState] = useState<KnowledgeSyncState>(() => knowledgeBaseService.getState());
  const [quickPrompts, setQuickPrompts] = useState<string[]>(() =>
    knowledgeBaseService.getDynamicQuickPrompts()
  );
  const [messages, setMessages] = useState<AssistantMessage[]>([
    {
      id: 'welcome',
      sender: 'assistant',
      text: 'Assalam o Alaikum! Main SkillAI Assistant hoon — is website ke tamam live courses, fees, services, blogs, schedule aur campus data par trained hoon. Aap Roman Urdu ya English mein kuch bhi pooch saktay hain!',
      timestamp: 'Just now'
    }
  ]);
  const [isTyping, setIsTyping] = useState(false);
  const [lastSentHash, setLastSentHash] = useState<string>('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Subscribe to live webpage auto-training state & dynamic quick prompts
  useEffect(() => {
    const unsubscribe = knowledgeBaseService.subscribe((nextState) => {
      setKbState(nextState);
      setQuickPrompts(knowledgeBaseService.getDynamicQuickPrompts());
    });
    return () => unsubscribe();
  }, []);

  // Refresh live index when chat opens if needed
  useEffect(() => {
    if (isOpen) {
      void knowledgeBaseService.syncToServer(false);
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [isOpen]);

  // Auto-scroll to bottom of chat
  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isTyping, isOpen]);

  // Close on Escape key press
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsOpen(false);
      }
    };
    if (isOpen) {
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen]);

  const handleSend = async (textToSend?: string) => {
    const query = (textToSend || input).trim();
    if (!query || isTyping) return;

    const userMsg: AssistantMessage = {
      id: String(Date.now()),
      sender: 'user',
      text: query,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    const historySnapshot = messages
      .filter((m) => !m.isError)
      .slice(-8)
      .map((m) => ({ sender: m.sender, text: m.text }));

    setMessages((prev) => [...prev, userMsg]);
    if (!textToSend) setInput('');
    setIsTyping(true);

    try {
      const { chunks, versionHash } = knowledgeBaseService.rebuildLocalChunks();
      const shouldIncludeChunks = versionHash !== lastSentHash || kbState.status !== 'synced';

      const response = await fetch('/api/assistant/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: query,
          history: historySnapshot,
          clientVersionHash: versionHash,
          knowledgeChunks: shouldIncludeChunks ? chunks : undefined
        })
      });

      const contentType = response.headers.get('content-type') || '';
      if (!contentType.includes('application/json')) {
        throw new Error(
          'Assistant backend service is unreachable from this view (received HTML instead of JSON). Please ensure the full-stack server is running.'
        );
      }

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data?.error || `Unable to respond right now (${response.status}).`);
      }

      if (typeof data?.reply !== 'string' || !data.reply.trim()) {
        throw new Error('Assistant returned an empty response. Please try asking again.');
      }

      setLastSentHash(data.knowledgeVersion || versionHash);

      let actionButton: AssistantMessage['actionButton'] = undefined;
      if (data.actionType === 'apply_course' && data.suggestedCourseTitle) {
        actionButton = {
          label: `Apply for ${data.suggestedCourseTitle}`,
          action: 'apply-course',
          courseTitle: data.suggestedCourseTitle
        };
      } else if (data.actionType === 'apply_general') {
        actionButton = {
          label: 'Apply Now',
          action: 'apply'
        };
      } else if (data.actionType === 'explore_courses') {
        actionButton = {
          label: 'Explore Courses & Apply',
          action: 'explore-courses'
        };
      }

      setMessages((prev) => [
        ...prev,
        {
          id: String(Date.now() + 1),
          sender: 'assistant',
          text: data.reply,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          sources: Array.isArray(data.usedCategories) ? data.usedCategories : undefined,
          actionButton
        }
      ]);
    } catch (err) {
      const errorText =
        err instanceof Error
          ? err.message
          : 'Unable to reach SkillAI Assistant service. Please try again.';

      setMessages((prev) => [
        ...prev,
        {
          id: String(Date.now() + 1),
          sender: 'assistant',
          text: errorText,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          isError: true
        }
      ]);
    } finally {
      setIsTyping(false);
    }
  };

  const handleAction = (btn: NonNullable<AssistantMessage['actionButton']>) => {
    if (btn.action === 'apply-course' && btn.courseTitle) {
      onOpenApplyModal(btn.courseTitle);
      setIsOpen(false);
    } else if (btn.action === 'explore-courses') {
      setIsOpen(false);
      const el = document.getElementById('courses');
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
      } else {
        onOpenApplyModal();
      }
    } else {
      onOpenApplyModal();
      setIsOpen(false);
    }
  };

  const statusLabel =
    kbState.status === 'training'
      ? 'Re-training on new site data...'
      : kbState.chunkCount > 0
      ? `Live Trained · ${kbState.chunkCount} Site Records`
      : 'Online · Live Knowledge AI';

  return (
    <>
      {/* Floating Trigger Button */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="fixed bottom-24 right-4 sm:right-6 z-40 flex items-center gap-2 px-4 py-2.5 rounded-full bg-gradient-to-r from-cyan-500 via-sky-500 to-blue-600 text-slate-950 font-bold text-xs shadow-[0_0_25px_rgba(6,182,212,0.4)] hover:shadow-[0_0_35px_rgba(6,182,212,0.6)] transition-all transform hover:scale-105 active:scale-95 group cursor-pointer"
          title="Open SkillAI Assistant"
        >
          <div className="relative">
            <Bot className="w-5 h-5 text-slate-950" />
            <span className="absolute -top-1 -right-1 w-2 h-2 bg-emerald-400 rounded-full animate-ping" />
          </div>
          <span>Ask SkillAI</span>
        </button>
      )}

      {/* Dimmed Background Overlay on mobile to easily tap outside and Cut/Close */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/60 backdrop-blur-xs z-40 sm:hidden animate-in fade-in duration-150"
          onClick={() => setIsOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Interactive Chat Window - Strictly bounded inside viewport on all mobile & desktop screens */}
      {isOpen && (
        <div
          role="dialog"
          aria-label="SkillAI Assistant Chat"
          className="fixed z-50 bottom-2 right-2 left-2 sm:left-auto sm:right-6 sm:bottom-6 sm:w-[390px] max-w-[calc(100vw-1rem)] h-[min(520px,calc(100dvh-4rem))] max-h-[calc(100dvh-4rem)] bg-[#071328] border-2 border-cyan-500/50 rounded-2xl shadow-2xl flex flex-col overflow-hidden animate-in fade-in slide-in-from-bottom-3 duration-200"
        >
          {/* Header with Live Auto-Training Status & Close Button */}
          <div className="px-3.5 py-2.5 bg-gradient-to-r from-[#091b38] to-[#040e1e] border-b border-cyan-500/30 flex items-center justify-between shrink-0">
            <div className="flex items-center gap-2 min-w-0">
              <div className="relative w-7 h-7 rounded-lg bg-cyan-500/20 border border-cyan-400/40 flex items-center justify-center text-cyan-300 shrink-0">
                <Bot className="w-4 h-4" />
                <span
                  className={`absolute -bottom-0.5 -right-0.5 w-2 h-2 rounded-full ring-2 ring-[#071328] ${
                    kbState.status === 'training' ? 'bg-amber-400 animate-pulse' : 'bg-emerald-400'
                  }`}
                />
              </div>
              <div className="min-w-0">
                <h4 className="text-xs font-bold text-white flex items-center gap-1 font-display">
                  SkillAI Assistant
                  <Sparkles className="w-3 h-3 text-cyan-400" />
                </h4>
                <p className="text-[9px] text-cyan-300/85 truncate flex items-center gap-1">
                  <Database className="w-2.5 h-2.5 shrink-0" />
                  <span>{statusLabel}</span>
                </p>
              </div>
            </div>

            {/* Actions: Manual Re-Sync + WhatsApp + Close */}
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => void knowledgeBaseService.syncToServer(true)}
                title="Sync & Re-train with latest webpage content"
                className="p-1.5 rounded-lg text-cyan-300 hover:bg-cyan-500/15 transition-colors cursor-pointer"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${kbState.status === 'training' ? 'animate-spin' : ''}`} />
              </button>

              <a
                href={INSTITUTE_INFO.whatsappUrl}
                target="_blank"
                rel="noreferrer"
                title="Chat on WhatsApp"
                className="p-1 rounded-lg text-emerald-400 hover:bg-emerald-500/15 transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
              </a>

              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="Close Chat"
                className="p-1.5 rounded-full bg-rose-600 hover:bg-rose-500 text-white shadow-md transition-all active:scale-95 cursor-pointer"
                title="Close"
              >
                <X className="w-4 h-4 stroke-[2.5]" />
              </button>
            </div>
          </div>

          {/* Messages Body */}
          <div className="flex-1 p-3.5 overflow-y-auto space-y-3 text-left">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col ${
                  msg.sender === 'user' ? 'items-end' : 'items-start'
                }`}
              >
                <div
                  className={`max-w-[88%] p-3 rounded-2xl text-xs leading-relaxed ${
                    msg.sender === 'user'
                      ? 'bg-gradient-to-r from-cyan-600 to-blue-600 text-white rounded-tr-none shadow-md'
                      : msg.isError
                      ? 'bg-rose-950/70 border border-rose-500/40 text-rose-200 rounded-tl-none'
                      : 'bg-[#040e1e] border border-cyan-500/20 text-slate-200 rounded-tl-none'
                  }`}
                >
                  {msg.isError && (
                    <div className="flex items-center gap-1.5 text-rose-300 font-semibold mb-1">
                      <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                      <span>Assistant Service Notice</span>
                    </div>
                  )}
                  <p className="whitespace-pre-line">{msg.text}</p>

                  {msg.sources && msg.sources.length > 0 && !msg.isError && (
                    <div className="mt-2 pt-2 border-t border-slate-800/80 flex flex-wrap gap-1">
                      {msg.sources.map((src, idx) => (
                        <span
                          key={idx}
                          className="px-1.5 py-0.5 rounded bg-cyan-950/60 border border-cyan-500/25 text-[9px] text-cyan-300 font-medium"
                        >
                          {src}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                {msg.actionButton && (
                  <button
                    onClick={() => handleAction(msg.actionButton!)}
                    className="mt-1.5 px-3 py-1.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-[11px] font-bold flex items-center gap-1 shadow-sm transition-all cursor-pointer"
                  >
                    <span>{msg.actionButton.label}</span>
                    <ArrowRight className="w-3 h-3" />
                  </button>
                )}
              </div>
            ))}

            {isTyping && (
              <div className="flex items-center gap-1.5 p-2.5 bg-[#040e1e] border border-cyan-500/20 rounded-2xl rounded-tl-none w-16">
                <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-bounce" />
                <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-bounce [animation-delay:0.2s]" />
                <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-bounce [animation-delay:0.4s]" />
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Live Quick Prompts */}
          <div className="px-3 py-2 bg-[#040a16] border-t border-slate-800 flex gap-1.5 overflow-x-auto no-scrollbar shrink-0">
            {quickPrompts.map((prompt, i) => (
              <button
                key={i}
                onClick={() => void handleSend(prompt)}
                disabled={isTyping}
                className="shrink-0 px-2.5 py-1 rounded-lg bg-cyan-950/40 hover:bg-cyan-900/40 border border-cyan-500/30 text-cyan-300 text-[10px] font-medium transition-colors cursor-pointer disabled:opacity-50"
              >
                {prompt}
              </button>
            ))}
          </div>

          {/* Input Form */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void handleSend();
            }}
            className="p-2.5 sm:p-3 bg-[#061224] border-t border-cyan-500/20 flex items-center gap-2 shrink-0"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Courses, fees, services, blogs ya timings poochein..."
              className="flex-1 bg-[#020712] border border-slate-700 focus:border-cyan-400 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none transition-colors"
            />
            <button
              type="submit"
              disabled={!input.trim() || isTyping}
              className="p-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold transition-colors disabled:opacity-40 cursor-pointer"
              title="Send message"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}
    </>
  );
}
