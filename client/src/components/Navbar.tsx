import React from 'react';
import { BookOpen, Crown, Volume2, VolumeX, Home, Users, Bot } from 'lucide-react';

interface NavbarProps {
  currentSection: 'landing' | 'solo' | 'multiplayer';
  onGoHome: () => void;
  onGoSolo: () => void;
  onGoMultiplayer: () => void;
  onOpenGuide: () => void;
  muted: boolean;
  onToggleMute: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentSection,
  onGoHome,
  onGoSolo,
  onGoMultiplayer,
  onOpenGuide,
  muted,
  onToggleMute,
}) => {
  return (
    <header className="sticky top-0 z-40 px-3 sm:px-4 pt-3">
      <div className="max-w-6xl mx-auto glass-panel rounded-2xl px-4 py-2.5 flex items-center justify-between gap-3">
        <button
          onClick={onGoHome}
          className="flex items-center gap-2.5 text-left group shrink-0"
        >
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-amber-300 via-amber-400 to-amber-600 flex items-center justify-center shadow-[0_6px_18px_rgba(245,158,11,0.35)] group-hover:scale-105 group-hover:rotate-3 transition">
            <Crown className="w-5 h-5 text-slate-950" />
          </div>
          <div>
            <div className="font-display font-extrabold text-sm sm:text-base tracking-wide text-amber-300">
              KALLANUM POLICE-UM
            </div>
            <div className="text-[11px] text-slate-400 font-malayalam leading-none">
              കള്ളനും പോലീസും
            </div>
          </div>
        </button>

        {/* Clean 3D Pill Navigation */}
        <nav className="flex items-center gap-1.5 sm:gap-2">
          <button
            onClick={onGoHome}
            className={`hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs sm:text-sm font-semibold transition ${
              currentSection === 'landing'
                ? 'bg-white/15 text-white shadow-inner border border-white/15'
                : 'text-slate-300 hover:bg-white/5 hover:text-white'
            }`}
          >
            <Home className="w-4 h-4" />
            <span>Home</span>
          </button>

          <button
            onClick={onGoSolo}
            className={`hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs sm:text-sm font-semibold transition ${
              currentSection === 'solo'
                ? 'bg-indigo-500/25 text-indigo-100 border border-indigo-400/40 shadow-inner'
                : 'text-slate-300 hover:bg-white/5 hover:text-white'
            }`}
          >
            <Bot className="w-4 h-4" />
            <span>Solo</span>
          </button>

          <button
            onClick={onGoMultiplayer}
            className={`hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs sm:text-sm font-semibold transition ${
              currentSection === 'multiplayer'
                ? 'bg-amber-400/20 text-amber-200 border border-amber-400/40 shadow-inner'
                : 'text-slate-300 hover:bg-white/5 hover:text-white'
            }`}
          >
            <Users className="w-4 h-4" />
            <span>Online</span>
          </button>

          <button
            onClick={onOpenGuide}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs sm:text-sm font-semibold text-slate-200 transition"
          >
            <BookOpen className="w-4 h-4 text-amber-300" />
            <span>Rules</span>
          </button>

          <button
            onClick={onToggleMute}
            className="p-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-slate-200 transition"
            aria-label={muted ? 'Unmute sounds' : 'Mute sounds'}
            title={muted ? 'Unmute sounds' : 'Mute sounds'}
          >
            {muted ? (
              <VolumeX className="w-4 h-4 text-slate-400" />
            ) : (
              <Volume2 className="w-4 h-4 text-amber-300" />
            )}
          </button>
        </nav>
      </div>
    </header>
  );
};
