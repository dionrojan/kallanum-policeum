import React from 'react';
import { motion } from 'framer-motion';
import { CHARACTER_MAP, CharacterId, GameSettings, getCharacterPoints } from '@kallan/shared';
import { CharacterArt } from './CharacterArt';

interface CharacterCardProps {
  characterId: CharacterId | null;
  playerName: string;
  score?: number;
  pointsDelta?: number;
  settings?: GameSettings;
  isMe?: boolean;
  isKing?: boolean;
  isTargetable?: boolean;
  isSelected?: boolean;
  wasGuessed?: boolean;
  onSelect?: () => void;
  compact?: boolean;
}

export const CharacterCard: React.FC<CharacterCardProps> = ({
  characterId,
  playerName,
  score,
  pointsDelta,
  settings,
  isMe = false,
  isKing = false,
  isTargetable = false,
  isSelected = false,
  wasGuessed = false,
  onSelect,
  compact = false,
}) => {
  const charDef = characterId ? CHARACTER_MAP[characterId] : null;
  const pointValue = characterId ? getCharacterPoints(characterId, settings) : null;

  return (
    <motion.button
      type="button"
      disabled={!isTargetable}
      onClick={isTargetable ? onSelect : undefined}
      whileHover={isTargetable ? { y: -4, scale: 1.015 } : undefined}
      whileTap={isTargetable ? { scale: 0.985 } : undefined}
      className={`chit-surface relative w-full text-left rounded-2xl border transition-all overflow-hidden ${
        compact ? 'p-3' : 'p-4'
      } ${
        isSelected
          ? 'border-amber-400 ring-2 ring-amber-400/70 shadow-xl shadow-amber-500/20'
          : isKing
            ? 'border-amber-400/50 bg-gradient-to-b from-amber-950/45 to-slate-950/90'
            : isTargetable
              ? 'border-white/15 hover:border-amber-400/65 cursor-pointer'
              : 'border-white/[0.08] cursor-default'
      }`}
    >
      {/* Top badges */}
      <div className="flex items-center justify-between gap-2 mb-2 min-h-[22px]">
        <div className="flex items-center gap-1.5 flex-wrap">
          {isMe && (
            <span className="px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider rounded-full bg-indigo-500/30 text-indigo-200 border border-indigo-400/40">
              You
            </span>
          )}
          {isKing && (
            <span className="px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider rounded-full bg-amber-500/25 text-amber-200 border border-amber-400/50">
              King
            </span>
          )}
          {wasGuessed && (
            <span className="px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider rounded-full bg-rose-500/25 text-rose-200 border border-rose-400/50">
              Accused
            </span>
          )}
        </div>
        {typeof score === 'number' && (
          <span className="text-xs font-bold text-amber-300 tabular-nums">
            {score} pts
          </span>
        )}
      </div>

      {/* Illustration */}
      <div className="flex flex-col items-center text-center">
        <CharacterArt
          characterId={characterId ?? 'hidden'}
          className={compact ? 'w-16 h-16 mb-2' : 'w-20 h-20 sm:w-22 sm:h-22 mb-3'}
        />

        <div className="font-bold text-white text-sm sm:text-base truncate max-w-full">
          {playerName}
        </div>

        {charDef ? (
          <div className="mt-1 space-y-0.5">
            <div
              className="text-xs font-extrabold uppercase tracking-wider"
              style={{ color: charDef.accentColor }}
            >
              {charDef.name}
            </div>
            <div className="text-[11px] text-slate-300 font-malayalam">
              {charDef.malayalamName}
            </div>
            {pointValue !== null && (
              <div className="text-[11px] text-amber-300/90 font-semibold">
                {pointValue} pts value
              </div>
            )}
          </div>
        ) : (
          <div className="mt-1.5 text-xs font-medium text-slate-400">
            {isSelected ? (
              <span className="text-amber-300 font-bold">Selected Suspect</span>
            ) : isTargetable ? (
              'Tap to suspect'
            ) : (
              'Folded Chit'
            )}
          </div>
        )}

        {typeof pointsDelta === 'number' && (
          <div
            className={`mt-2 px-2.5 py-0.5 rounded-full text-xs font-bold ${
              pointsDelta > 0
                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/30'
                : 'bg-rose-500/20 text-rose-300 border border-rose-400/30'
            }`}
          >
            {pointsDelta > 0 ? `+${pointsDelta} pts` : '0 pts'}
          </div>
        )}
      </div>
    </motion.button>
  );
};
