import { useEffect, useState } from 'react';
import { CalendarClock, Sparkles, Timer } from 'lucide-react';
import { DECEMBER_SPECIAL_PROGRAM } from '../data/instituteData';

interface CountdownSnapshot {
  expired: boolean;
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  elapsedPercent: number;
}

function getCountdownSnapshot(): CountdownSnapshot {
  const targetMs = new Date(DECEMBER_SPECIAL_PROGRAM.admissionDeadlineIso).getTime();
  const startMs = new Date(DECEMBER_SPECIAL_PROGRAM.launchStartIso).getTime();
  const nowMs = Date.now();
  const diff = Math.max(0, targetMs - nowMs);

  const totalWindow = Math.max(1, targetMs - startMs);
  const elapsed = Math.min(totalWindow, Math.max(0, nowMs - startMs));
  const elapsedPercent = Math.round((elapsed / totalWindow) * 100);

  if (diff <= 0) {
    return {
      expired: true,
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
      elapsedPercent: 100
    };
  }

  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diff / (1000 * 60)) % 60);
  const seconds = Math.floor((diff / 1000) % 60);

  return {
    expired: false,
    days,
    hours,
    minutes,
    seconds,
    elapsedPercent
  };
}

function padTwo(val: number): string {
  return String(val).padStart(2, '0');
}

interface DecemberCountdownProps {
  variant?: 'hero' | 'compact' | 'modal';
  onApply?: () => void;
}

export default function DecemberCountdown({
  variant = 'hero',
  onApply
}: DecemberCountdownProps) {
  const [timeLeft, setTimeLeft] = useState<CountdownSnapshot>(() => getCountdownSnapshot());

  useEffect(() => {
    const interval = window.setInterval(() => {
      setTimeLeft(getCountdownSnapshot());
    }, 1000);
    return () => window.clearInterval(interval);
  }, []);

  if (variant === 'compact') {
    return (
      <div className="relative overflow-hidden rounded-xl bg-[#041022] border border-amber-400/35 px-3 py-2.5">
        <div className="pointer-events-none absolute inset-y-0 w-1/2 bg-gradient-to-r from-transparent via-amber-300/12 to-transparent skillai-shimmer-sweep" />
        <div className="relative flex items-center justify-between gap-2 text-[11px] mb-1.5">
          <span className="inline-flex items-center gap-1 font-bold uppercase tracking-wider text-amber-300">
            <Sparkles className="w-3 h-3 shrink-0" />
            <span>New Course · Deadline 20 Dec</span>
          </span>
          <span className="font-mono text-[10px] text-cyan-300 tabular-nums">
            {timeLeft.expired ? 'Closed' : 'Open Now'}
          </span>
        </div>

        {timeLeft.expired ? (
          <p className="text-xs font-semibold text-rose-300 tabular-nums">
            Admissions Closed ({DECEMBER_SPECIAL_PROGRAM.admissionDeadline})
          </p>
        ) : (
          <div className="grid grid-cols-4 gap-1.5 text-center">
            {[
              { label: 'Days', value: padTwo(timeLeft.days) },
              { label: 'Hrs', value: padTwo(timeLeft.hours) },
              { label: 'Min', value: padTwo(timeLeft.minutes) },
              { label: 'Sec', value: padTwo(timeLeft.seconds) }
            ].map((unit) => (
              <div
                key={unit.label}
                className="rounded-lg bg-[#020814] border border-slate-800 py-1 px-1"
              >
                <div
                  key={`${unit.label}-${unit.value}`}
                  className="text-sm font-extrabold font-mono text-white tabular-nums leading-tight skillai-digit-tick"
                >
                  {unit.value}
                </div>
                <div className="text-[9px] uppercase tracking-wider text-slate-400">
                  {unit.label}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  if (variant === 'modal') {
    return (
      <div className="relative overflow-hidden rounded-2xl bg-[#041022] border border-amber-400/35 p-4">
        <div className="pointer-events-none absolute inset-y-0 w-1/3 bg-gradient-to-r from-transparent via-amber-300/10 to-transparent skillai-shimmer-sweep" />
        <div className="relative flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-0.5">
            <p className="text-[11px] font-bold uppercase tracking-wider text-amber-300 flex items-center gap-1.5">
              <Timer className="w-3.5 h-3.5" />
              <span>New Course Launch · Admission Deadline: {DECEMBER_SPECIAL_PROGRAM.admissionDeadline}</span>
            </p>
            <p className="text-xs text-slate-300">
              Admissions active now — limited to 15–20 seats before registration closes.
            </p>
          </div>

          {timeLeft.expired ? (
            <span className="text-xs font-bold text-rose-300 shrink-0">
              Admissions Closed
            </span>
          ) : (
            <div className="flex items-center gap-2 shrink-0">
              {[
                { label: 'Days', value: padTwo(timeLeft.days) },
                { label: 'Hrs', value: padTwo(timeLeft.hours) },
                { label: 'Min', value: padTwo(timeLeft.minutes) },
                { label: 'Sec', value: padTwo(timeLeft.seconds) }
              ].map((unit) => (
                <div
                  key={unit.label}
                  className="min-w-[46px] text-center rounded-xl bg-[#020814] border border-cyan-500/25 px-2 py-1.5"
                >
                  <div
                    key={`${unit.label}-${unit.value}`}
                    className="text-base font-extrabold font-mono text-amber-300 tabular-nums leading-none skillai-digit-tick"
                  >
                    {unit.value}
                  </div>
                  <div className="text-[9px] uppercase tracking-wider text-slate-400 mt-1">
                    {unit.label}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  }

  // Hero / Section Banner Variant
  return (
    <div className="relative rounded-2xl p-[1px] bg-gradient-to-r from-amber-400/60 via-cyan-400/50 to-amber-400/60 shadow-[0_14px_45px_rgba(245,158,11,0.14)]">
      <div className="pointer-events-none absolute -inset-1 rounded-2xl bg-gradient-to-r from-amber-400/15 via-cyan-400/15 to-amber-400/15 blur-md skillai-halo-glow" />

      <div className="relative overflow-hidden rounded-[15px] bg-[#051126] px-5 py-5 sm:px-7 sm:py-6">
        {/* Diagonal animated sheen sweep */}
        <div className="pointer-events-none absolute inset-y-0 w-1/3 bg-gradient-to-r from-transparent via-white/8 to-transparent skillai-shimmer-sweep" />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          {/* Left Label & Deadline Copy */}
          <div className="space-y-2 max-w-xl">
            <div className="flex flex-wrap items-center gap-2.5 text-xs font-bold uppercase tracking-wider">
              <span className="inline-flex items-center gap-1.5 text-amber-300">
                <Sparkles className="w-3.5 h-3.5" />
                <span>New Course Launch</span>
              </span>
              <span className="text-slate-600" aria-hidden="true">/</span>
              <span className="text-cyan-300">Admissions Open Now</span>
              <span className="text-slate-600" aria-hidden="true">/</span>
              <span className="inline-flex items-center gap-1.5 text-white tabular-nums">
                <CalendarClock className="w-3.5 h-3.5 text-amber-300" />
                <span>Deadline: {DECEMBER_SPECIAL_PROGRAM.admissionDeadline}</span>
              </span>
            </div>

            <p className="text-sm sm:text-base font-semibold text-slate-100 leading-snug">
              AI Automation &amp; Agentic AI Engineering — December Special 2026 Admissions Closing Soon
            </p>

            {/* Elapsed Window Bar */}
            <div className="pt-1 max-w-md space-y-1">
              <div className="w-full h-1.5 rounded-full bg-slate-800/90 overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-cyan-400 via-amber-300 to-amber-500 transition-all duration-700"
                  style={{ width: `${Math.max(12, timeLeft.elapsedPercent)}%` }}
                />
              </div>
              <p className="text-[11px] text-slate-400 tabular-nums">
                Registration window closes on {DECEMBER_SPECIAL_PROGRAM.admissionDeadline} at 11:59 PM PKT
              </p>
            </div>
          </div>

          {/* Right Live Countdown Blocks + CTA */}
          <div className="flex flex-col sm:flex-row sm:items-center gap-4">
            {timeLeft.expired ? (
              <div className="px-4 py-3 rounded-xl bg-rose-500/15 border border-rose-500/35 text-sm font-bold text-rose-200">
                Admissions Closed ({DECEMBER_SPECIAL_PROGRAM.admissionDeadline})
              </div>
            ) : (
              <div
                className="grid grid-cols-4 gap-2 sm:gap-2.5"
                aria-label="Countdown to 20 December 2026 admission deadline"
              >
                {[
                  { label: 'Days', value: padTwo(timeLeft.days) },
                  { label: 'Hours', value: padTwo(timeLeft.hours) },
                  { label: 'Minutes', value: padTwo(timeLeft.minutes) },
                  { label: 'Seconds', value: padTwo(timeLeft.seconds) }
                ].map((unit) => (
                  <div
                    key={unit.label}
                    className="min-w-[62px] sm:min-w-[70px] rounded-xl bg-[#030916] border border-cyan-500/30 px-2.5 py-2.5 text-center shadow-inner"
                  >
                    <div
                      key={`${unit.label}-${unit.value}`}
                      className="text-2xl sm:text-3xl font-extrabold font-mono text-amber-300 tabular-nums leading-none skillai-digit-tick"
                    >
                      {unit.value}
                    </div>
                    <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 mt-1.5">
                      {unit.label}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {onApply && !timeLeft.expired && (
              <button
                type="button"
                onClick={onApply}
                className="shrink-0 whitespace-nowrap px-5 py-3.5 rounded-xl bg-gradient-to-r from-amber-400 via-amber-300 to-yellow-400 hover:from-amber-300 hover:to-yellow-300 text-slate-950 font-bold text-xs sm:text-sm shadow-[0_0_24px_rgba(251,191,36,0.3)] transition-transform hover:-translate-y-0.5 cursor-pointer"
              >
                Apply Before 20 Dec
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
