import { useEffect, useRef, useState } from 'react';
import {
  Play,
  Pause,
  Volume2,
  VolumeX,
  Maximize2,
  Minimize2,
  RotateCcw,
  Loader2,
  AlertCircle
} from 'lucide-react';

interface YTPlayerInstance {
  playVideo: () => void;
  pauseVideo: () => void;
  seekTo: (seconds: number, allowSeekAhead: boolean) => void;
  mute: () => void;
  unMute: () => void;
  isMuted: () => boolean;
  setVolume: (volume: number) => void;
  getVolume: () => number;
  getCurrentTime: () => number;
  getDuration: () => number;
  getPlayerState: () => number;
  destroy: () => void;
}

interface YTNamespace {
  Player: new (
    element: HTMLElement | string,
    options: {
      videoId: string;
      width?: string | number;
      height?: string | number;
      playerVars?: Record<string, string | number>;
      events?: {
        onReady?: (event: { target: YTPlayerInstance }) => void;
        onStateChange?: (event: { data: number; target: YTPlayerInstance }) => void;
        onError?: (event: { data: number }) => void;
      };
    }
  ) => YTPlayerInstance;
  PlayerState?: {
    UNSTARTED: number;
    ENDED: number;
    PLAYING: number;
    PAUSED: number;
    BUFFERING: number;
    CUED: number;
  };
}

declare global {
  interface Window {
    YT?: YTNamespace;
    onYouTubeIframeAPIReady?: () => void;
  }
}

let ytApiPromise: Promise<YTNamespace> | null = null;

function loadYouTubeIframeAPI(): Promise<YTNamespace> {
  if (typeof window === 'undefined') {
    return Promise.reject(new Error('Window unavailable'));
  }

  if (window.YT && window.YT.Player) {
    return Promise.resolve(window.YT);
  }

  if (ytApiPromise) {
    return ytApiPromise;
  }

  ytApiPromise = new Promise<YTNamespace>((resolve, reject) => {
    const timeout = window.setTimeout(() => {
      ytApiPromise = null;
      reject(new Error('YouTube player timed out'));
    }, 10000);

    const prevReady = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      if (prevReady) {
        try {
          prevReady();
        } catch {
          // ignore previous listener error
        }
      }
      window.clearTimeout(timeout);
      if (window.YT && window.YT.Player) {
        resolve(window.YT);
      } else {
        ytApiPromise = null;
        reject(new Error('YouTube API failed to initialize'));
      }
    };

    const existingScript = document.querySelector<HTMLScriptElement>(
      'script[src="https://www.youtube.com/iframe_api"]'
    );
    if (!existingScript) {
      const tag = document.createElement('script');
      tag.src = 'https://www.youtube.com/iframe_api';
      tag.async = true;
      tag.onerror = () => {
        window.clearTimeout(timeout);
        ytApiPromise = null;
        reject(new Error('Failed to load YouTube stream'));
      };
      document.head.appendChild(tag);
    }
  });

  return ytApiPromise;
}

function formatTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return '00:00';
  const total = Math.floor(seconds);
  const hrs = Math.floor(total / 3600);
  const mins = Math.floor((total % 3600) / 60);
  const secs = total % 60;
  const pad = (n: number) => String(n).padStart(2, '0');
  return hrs > 0 ? `${hrs}:${pad(mins)}:${pad(secs)}` : `${pad(mins)}:${pad(secs)}`;
}

interface LockedYouTubePlayerProps {
  videoId: string;
  title: string;
}

export default function LockedYouTubePlayer({ videoId, title }: LockedYouTubePlayerProps) {
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const mountHostRef = useRef<HTMLDivElement | null>(null);
  const playerRef = useRef<YTPlayerInstance | null>(null);

  const [isReady, setIsReady] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isEnded, setIsEnded] = useState(false);
  const [isBuffering, setIsBuffering] = useState(true);
  const [isMuted, setIsMuted] = useState(false);
  const [volume, setVolume] = useState(100);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [controlsVisible, setControlsVisible] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const hideTimerRef = useRef<number | null>(null);

  const bumpControlsVisibility = () => {
    setControlsVisible(true);
    if (hideTimerRef.current) {
      window.clearTimeout(hideTimerRef.current);
    }
    hideTimerRef.current = window.setTimeout(() => {
      setControlsVisible(false);
    }, 2600);
  };

  useEffect(() => {
    let cancelled = false;
    setIsReady(false);
    setIsPlaying(false);
    setIsEnded(false);
    setIsBuffering(true);
    setCurrentTime(0);
    setDuration(0);
    setErrorMsg(null);

    const mountNode = document.createElement('div');
    mountNode.className = 'w-full h-full';
    if (mountHostRef.current) {
      mountHostRef.current.innerHTML = '';
      mountHostRef.current.appendChild(mountNode);
    }

    loadYouTubeIframeAPI()
      .then((YT) => {
        if (cancelled || !mountHostRef.current) return;

        const player = new YT.Player(mountNode, {
          videoId,
          width: '100%',
          height: '100%',
          playerVars: {
            autoplay: 1,
            controls: 0,
            modestbranding: 1,
            rel: 0,
            fs: 0,
            disablekb: 1,
            iv_load_policy: 3,
            playsinline: 1,
            cc_load_policy: 0,
            origin: window.location.origin
          },
          events: {
            onReady: (event) => {
              if (cancelled) return;
              playerRef.current = event.target;
              setIsReady(true);
              setIsBuffering(false);
              const totalDur = event.target.getDuration();
              if (totalDur > 0) setDuration(totalDur);
              setVolume(event.target.getVolume() ?? 100);
              setIsMuted(event.target.isMuted());
              try {
                event.target.playVideo();
              } catch {
                // Autoplay might require click on some browsers
              }
            },
            onStateChange: (event) => {
              if (cancelled) return;
              // YT states: -1 unstarted, 0 ended, 1 playing, 2 paused, 3 buffering, 5 cued
              const state = event.data;
              const totalDur = event.target.getDuration();
              if (totalDur > 0) setDuration(totalDur);

              if (state === 1) {
                setIsPlaying(true);
                setIsEnded(false);
                setIsBuffering(false);
                bumpControlsVisibility();
              } else if (state === 2) {
                setIsPlaying(false);
                setIsBuffering(false);
                setControlsVisible(true);
              } else if (state === 0) {
                setIsPlaying(false);
                setIsEnded(true);
                setIsBuffering(false);
                setControlsVisible(true);
              } else if (state === 3) {
                setIsBuffering(true);
              } else if (state === -1 || state === 5) {
                setIsBuffering(false);
                setIsPlaying(false);
                setControlsVisible(true);
              }
            },
            onError: (event) => {
              if (cancelled) return;
              setIsBuffering(false);
              setIsPlaying(false);
              if (event.data === 101 || event.data === 150) {
                setErrorMsg(
                  'Embedding is turned off for this YouTube video. Please enable "Allow embedding" in YouTube Studio.'
                );
              } else if (event.data === 100) {
                setErrorMsg('This video is private or unavailable on YouTube.');
              } else {
                setErrorMsg('Unable to play this video stream right now.');
              }
            }
          }
        });

        playerRef.current = player;
      })
      .catch((err) => {
        if (!cancelled) {
          setIsBuffering(false);
          setErrorMsg(err instanceof Error ? err.message : 'Failed to load video stream.');
        }
      });

    return () => {
      cancelled = true;
      if (hideTimerRef.current) {
        window.clearTimeout(hideTimerRef.current);
      }
      if (playerRef.current) {
        try {
          playerRef.current.destroy();
        } catch {
          // ignore destroy error
        }
        playerRef.current = null;
      }
      if (mountHostRef.current) {
        mountHostRef.current.innerHTML = '';
      }
    };
  }, [videoId]);

  useEffect(() => {
    if (!isReady || !isPlaying) return;
    const timer = window.setInterval(() => {
      const p = playerRef.current;
      if (!p) return;
      try {
        setCurrentTime(p.getCurrentTime() || 0);
        const totalDur = p.getDuration();
        if (totalDur > 0) setDuration(totalDur);
      } catch {
        // ignore polling error
      }
    }, 300);

    return () => window.clearInterval(timer);
  }, [isReady, isPlaying]);

  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  const togglePlay = () => {
    const p = playerRef.current;
    if (!p || !isReady) return;
    bumpControlsVisibility();
    if (isEnded) {
      p.seekTo(0, true);
      p.playVideo();
      setIsEnded(false);
      return;
    }
    if (isPlaying) {
      p.pauseVideo();
    } else {
      p.playVideo();
    }
  };

  const handleSeek = (newSeconds: number) => {
    const p = playerRef.current;
    if (!p || !isReady) return;
    setCurrentTime(newSeconds);
    p.seekTo(newSeconds, true);
    bumpControlsVisibility();
  };

  const toggleMute = () => {
    const p = playerRef.current;
    if (!p || !isReady) return;
    if (isMuted) {
      p.unMute();
      setIsMuted(false);
      if (volume === 0) {
        p.setVolume(80);
        setVolume(80);
      }
    } else {
      p.mute();
      setIsMuted(true);
    }
    bumpControlsVisibility();
  };

  const handleVolumeChange = (nextVol: number) => {
    const p = playerRef.current;
    if (!p || !isReady) return;
    setVolume(nextVol);
    p.setVolume(nextVol);
    if (nextVol === 0) {
      p.mute();
      setIsMuted(true);
    } else if (isMuted) {
      p.unMute();
      setIsMuted(false);
    }
    bumpControlsVisibility();
  };

  const toggleFullscreen = async () => {
    const el = wrapperRef.current;
    if (!el) return;
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
      } else {
        await el.requestFullscreen();
      }
    } catch {
      // fullscreen blocked by environment
    }
  };

  const progressPct = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;

  return (
    <div
      ref={wrapperRef}
      onMouseMove={bumpControlsVisibility}
      onContextMenu={(e) => e.preventDefault()}
      className="relative w-full h-full bg-black overflow-hidden select-none group"
      aria-label={title}
    >
      {/* Underlying YouTube iframe (pointer-events-none so YouTube logo/title/redirect cannot be clicked) */}
      <div
        ref={mountHostRef}
        className="w-full h-full pointer-events-none [&_iframe]:w-full [&_iframe]:h-full [&_iframe]:border-0 [&_iframe]:pointer-events-none"
      />

      {/* Transparent Protective Shield covering entire video stage */}
      <div
        onClick={togglePlay}
        onDoubleClick={toggleFullscreen}
        onContextMenu={(e) => e.preventDefault()}
        className="absolute inset-0 z-10 cursor-pointer"
      />

      {/* Error State (No YouTube external redirect) */}
      {errorMsg && (
        <div className="absolute inset-0 z-30 bg-[#040d1d] flex flex-col items-center justify-center p-6 text-center space-y-3">
          <AlertCircle className="w-10 h-10 text-amber-400" />
          <p className="text-sm font-semibold text-white max-w-md">{errorMsg}</p>
        </div>
      )}

      {/* Loading / Buffering Spinner */}
      {!errorMsg && (!isReady || isBuffering) && (
        <div className="absolute inset-0 z-20 flex items-center justify-center bg-black/45 pointer-events-none">
          <div className="flex flex-col items-center gap-2">
            <Loader2 className="w-10 h-10 text-cyan-400 animate-spin" />
            <span className="text-xs font-mono text-slate-200">Loading Task Video...</span>
          </div>
        </div>
      )}

      {/* Paused / Ended Cover (hides YouTube's paused UI & related/YouTube links completely) */}
      {!errorMsg && isReady && (!isPlaying || isEnded) && !isBuffering && (
        <div
          onClick={togglePlay}
          className="absolute inset-0 z-20 bg-slate-950/70 backdrop-blur-[2px] flex flex-col items-center justify-center p-6 text-center cursor-pointer transition-opacity"
        >
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              togglePlay();
            }}
            className="w-16 h-16 rounded-full bg-gradient-to-r from-cyan-400 to-amber-400 text-slate-950 flex items-center justify-center shadow-[0_0_30px_rgba(6,182,212,0.5)] hover:scale-110 transition-transform cursor-pointer"
            aria-label={isEnded ? 'Replay video' : 'Play video'}
          >
            {isEnded ? (
              <RotateCcw className="w-7 h-7" />
            ) : (
              <Play className="w-7 h-7 fill-slate-950 ml-1" />
            )}
          </button>
          <span className="mt-3 text-xs font-mono text-slate-200 tracking-wide">
            {isEnded ? 'Task Video Completed · Click to Replay' : 'Paused · Click to Resume'}
          </span>
        </div>
      )}

      {/* Custom SkillAI In-App Player Controls (Zero YouTube button, Zero Download) */}
      {!errorMsg && (
        <div
          onClick={(e) => e.stopPropagation()}
          className={`absolute inset-x-0 bottom-0 z-30 bg-gradient-to-t from-black/95 via-black/75 to-transparent px-4 pt-8 pb-3 transition-opacity duration-200 ${
            controlsVisible || !isPlaying ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
          }`}
        >
          {/* Progress / Seek Bar */}
          <div className="relative w-full h-3 flex items-center mb-2 group/seek">
            <div className="w-full h-1.5 bg-slate-700/80 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-cyan-400 to-amber-400"
                style={{ width: `${progressPct}%` }}
              />
            </div>
            <input
              type="range"
              min={0}
              max={duration || 100}
              step={0.5}
              value={currentTime}
              onChange={(e) => handleSeek(Number(e.target.value))}
              aria-label="Seek video"
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
            />
          </div>

          <div className="flex items-center justify-between gap-3 text-xs text-white">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={togglePlay}
                className="p-1.5 rounded-lg bg-white/10 hover:bg-cyan-500 hover:text-slate-950 transition-colors cursor-pointer"
                aria-label={isPlaying ? 'Pause' : 'Play'}
              >
                {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              </button>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={toggleMute}
                  className="p-1.5 rounded-lg hover:bg-white/10 text-slate-200 hover:text-white transition-colors cursor-pointer"
                  aria-label={isMuted ? 'Unmute' : 'Mute'}
                >
                  {isMuted || volume === 0 ? (
                    <VolumeX className="w-4 h-4 text-amber-400" />
                  ) : (
                    <Volume2 className="w-4 h-4" />
                  )}
                </button>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={isMuted ? 0 : volume}
                  onChange={(e) => handleVolumeChange(Number(e.target.value))}
                  aria-label="Volume"
                  className="w-16 sm:w-20 accent-cyan-400 cursor-pointer hidden sm:block"
                />
              </div>

              <span className="font-mono text-[11px] text-slate-300 tabular-nums">
                {formatTime(currentTime)} / {formatTime(duration)}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={toggleFullscreen}
                className="p-1.5 rounded-lg hover:bg-white/10 text-slate-200 hover:text-white transition-colors cursor-pointer"
                aria-label={isFullscreen ? 'Exit fullscreen' : 'Fullscreen'}
              >
                {isFullscreen ? (
                  <Minimize2 className="w-4 h-4" />
                ) : (
                  <Maximize2 className="w-4 h-4" />
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
