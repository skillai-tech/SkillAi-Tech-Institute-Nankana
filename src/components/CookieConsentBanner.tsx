import { useState, useEffect } from 'react';
import { Cookie, ShieldCheck, X } from 'lucide-react';
import { getCookieConsent, saveCookieConsent } from '../services/analyticsService';

interface CookieConsentBannerProps {
  onOpenPrivacy: () => void;
  onOpenTerms: () => void;
  forceOpen?: boolean;
  onCloseForceOpen?: () => void;
}

export default function CookieConsentBanner({
  onOpenPrivacy,
  onOpenTerms,
  forceOpen = false,
  onCloseForceOpen
}: CookieConsentBannerProps) {
  const [visible, setVisible] = useState(false);
  const [showCustomize, setShowCustomize] = useState(false);
  const [analyticsEnabled, setAnalyticsEnabled] = useState(true);

  useEffect(() => {
    const existing = getCookieConsent();
    if (!existing || forceOpen) {
      setVisible(true);
      if (existing) {
        setAnalyticsEnabled(existing.analytics);
      }
    }
  }, [forceOpen]);

  if (!visible) return null;

  const handleAcceptAll = () => {
    saveCookieConsent(true);
    setVisible(false);
    setShowCustomize(false);
    onCloseForceOpen?.();
  };

  const handleEssentialOnly = () => {
    saveCookieConsent(false);
    setVisible(false);
    setShowCustomize(false);
    onCloseForceOpen?.();
  };

  const handleSavePreferences = () => {
    saveCookieConsent(analyticsEnabled);
    setVisible(false);
    setShowCustomize(false);
    onCloseForceOpen?.();
  };

  return (
    <aside
      role="dialog"
      aria-label="Cookie and Privacy Preferences"
      className="fixed bottom-4 left-4 right-4 sm:left-6 sm:right-auto sm:max-w-lg z-50 rounded-2xl bg-[#061124]/95 backdrop-blur-xl border border-cyan-500/30 p-4 sm:p-5 shadow-[0_16px_48px_rgba(0,0,0,0.65)] text-left"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2 text-cyan-300 font-bold text-sm">
          <Cookie className="w-4 h-4 text-amber-400 shrink-0" />
          <span>Cookie &amp; Privacy Settings</span>
        </div>
        <button
          type="button"
          aria-label="Close cookie banner with essential cookies only"
          onClick={handleEssentialOnly}
          className="text-slate-400 hover:text-white p-1 rounded-lg cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <p className="text-xs text-slate-300 mt-2 leading-relaxed">
        We use essential storage to keep your Student Portal secure and optional privacy-friendly analytics to improve course discovery. Read our{' '}
        <button
          type="button"
          onClick={onOpenPrivacy}
          className="text-cyan-300 hover:underline font-semibold cursor-pointer"
        >
          Privacy Policy
        </button>{' '}
        and{' '}
        <button
          type="button"
          onClick={onOpenTerms}
          className="text-cyan-300 hover:underline font-semibold cursor-pointer"
        >
          Terms &amp; Conditions
        </button>
        .
      </p>

      {showCustomize && (
        <div className="mt-3 p-3 rounded-xl bg-[#030914] border border-slate-800 space-y-2.5 text-xs">
          <div className="flex items-center justify-between">
            <div>
              <p className="font-semibold text-white flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                <span>Essential Portal Storage</span>
              </p>
              <p className="text-slate-400 text-[11px]">Required for security, login &amp; admission forms.</p>
            </div>
            <span className="text-emerald-300 font-mono text-[11px] font-semibold">Always On</span>
          </div>

          <label className="flex items-center justify-between cursor-pointer pt-1 border-t border-slate-800">
            <div>
              <p className="font-semibold text-white">Analytics &amp; Course Insights</p>
              <p className="text-slate-400 text-[11px]">Anonymous page &amp; admission funnel metrics.</p>
            </div>
            <input
              type="checkbox"
              checked={analyticsEnabled}
              onChange={(e) => setAnalyticsEnabled(e.target.checked)}
              className="w-4 h-4 accent-cyan-400 cursor-pointer"
            />
          </label>
        </div>
      )}

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={handleAcceptAll}
          className="px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-400 hover:to-blue-400 text-slate-950 font-bold text-xs transition-all cursor-pointer"
        >
          Accept All
        </button>

        <button
          type="button"
          onClick={handleEssentialOnly}
          className="px-3.5 py-2 rounded-xl bg-[#0b1b36] hover:bg-[#11264a] border border-slate-700 text-slate-200 font-semibold text-xs transition-colors cursor-pointer"
        >
          Essential Only
        </button>

        {!showCustomize ? (
          <button
            type="button"
            onClick={() => setShowCustomize(true)}
            className="px-3 py-2 text-xs text-slate-300 hover:text-white underline cursor-pointer"
          >
            Customize
          </button>
        ) : (
          <button
            type="button"
            onClick={handleSavePreferences}
            className="px-3.5 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs transition-colors cursor-pointer"
          >
            Save Preferences
          </button>
        )}
      </div>
    </aside>
  );
}
