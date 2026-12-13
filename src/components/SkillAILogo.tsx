import React from 'react';

interface SkillAILogoProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  showText?: boolean;
  className?: string;
}

export const SkillAILogo: React.FC<SkillAILogoProps> = ({
  size = 'md',
  showText = true,
  className = ''
}) => {
  const sizeMap = {
    sm: 'w-8 h-8',
    md: 'w-10 h-10',
    lg: 'w-12 h-12',
    xl: 'w-16 h-16'
  };

  const textSizeMap = {
    sm: 'text-base',
    md: 'text-lg sm:text-xl',
    lg: 'text-xl sm:text-2xl',
    xl: 'text-2xl sm:text-3xl'
  };

  const subTextSizeMap = {
    sm: 'text-[8px]',
    md: 'text-[9px]',
    lg: 'text-[10px]',
    xl: 'text-[11px]'
  };

  return (
    <div className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      {/* Official AI Lightbulb & Brain Circuitry Emblem */}
      <div className={`relative ${sizeMap[size]} shrink-0 rounded-2xl p-[2px] bg-gradient-to-tr from-cyan-500 via-blue-600 to-amber-400 shadow-[0_0_20px_rgba(6,182,212,0.45)] group-hover:shadow-[0_0_28px_rgba(251,191,36,0.6)] transition-all duration-300`}>
        <div className="w-full h-full bg-[#030914] rounded-[14px] flex items-center justify-center overflow-hidden p-0.5">
          <img
            src="/logo.png"
            alt="SkillAI Tech Institute Logo"
            className="w-full h-full object-contain rounded-[12px] transform transition-transform duration-300 group-hover:scale-105"
            onError={(e) => {
              // Fallback to stylized 'S' if image fails to load
              const target = e.currentTarget;
              target.style.display = 'none';
              const parent = target.parentElement;
              if (parent && !parent.querySelector('.fallback-s')) {
                const s = document.createElement('span');
                s.className = 'fallback-s font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-amber-400 text-lg font-display';
                s.innerText = 'S';
                parent.appendChild(s);
              }
            }}
          />
        </div>
        <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 bg-amber-400 rounded-full blur-[1px] animate-pulse border-2 border-[#030914]" />
      </div>

      {/* Brand Typography */}
      {showText && (
        <div className="flex flex-col text-left">
          <div className="flex items-center gap-1 leading-none">
            <span className={`font-extrabold tracking-tight text-white font-display ${textSizeMap[size]}`}>
              SKILL<span className="text-cyan-400">AI</span>
            </span>
          </div>
          <span className={`uppercase tracking-[0.2em] text-cyan-300/80 font-semibold mt-0.5 ${subTextSizeMap[size]}`}>
            Tech Institute Nankana
          </span>
        </div>
      )}
    </div>
  );
};

export default SkillAILogo;
