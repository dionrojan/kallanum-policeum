import React from 'react';
import {
  ALL_CHARACTERS,
  CharacterId,
  DEFAULT_GAME_SETTINGS,
  EXTRA_CHARACTERS,
  GameSettings,
  getCharacterPoints,
} from '@kallan/shared';
import { RotateCcw, Sliders } from 'lucide-react';

interface SettingsPanelProps {
  settings: GameSettings;
  onChange: (next: GameSettings) => void;
  readOnly?: boolean;
  playerCount?: number;
}

export const SettingsPanel: React.FC<SettingsPanelProps> = ({
  settings,
  onChange,
  readOnly = false,
  playerCount,
}) => {
  const [showAdvancedPoints, setShowAdvancedPoints] = React.useState(false);

  const toggleExtra = (id: CharacterId) => {
    if (readOnly) return;
    const exists = settings.enabledExtraCharacters.includes(id);
    const nextExtras = exists
      ? settings.enabledExtraCharacters.filter((x) => x !== id)
      : [...settings.enabledExtraCharacters, id];
    onChange({ ...settings, enabledExtraCharacters: nextExtras });
  };

  const updatePoint = (id: CharacterId, raw: string) => {
    if (readOnly) return;
    const num = Number(raw);
    const nextOverrides = { ...settings.pointOverrides };
    if (raw === '' || Number.isNaN(num)) {
      delete nextOverrides[id];
    } else {
      nextOverrides[id] = Math.max(0, Math.min(10000, Math.round(num)));
    }
    onChange({ ...settings, pointOverrides: nextOverrides });
  };

  const resetDefaults = () => {
    if (readOnly) return;
    onChange({
      ...DEFAULT_GAME_SETTINGS,
      pointOverrides: {},
      enabledExtraCharacters: [...DEFAULT_GAME_SETTINGS.enabledExtraCharacters],
    });
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-amber-300 font-bold text-sm uppercase tracking-wider">
          <Sliders className="w-4 h-4" />
          <span>Match Configuration</span>
        </div>
        {!readOnly && (
          <button
            type="button"
            onClick={resetDefaults}
            className="flex items-center gap-1 text-xs text-slate-400 hover:text-amber-300 transition"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset Defaults
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <label className="block p-3 rounded-xl bg-white/5 border border-white/10">
          <span className="text-xs text-slate-300 font-semibold block mb-1.5">
            Number of Rounds ({settings.totalRounds})
          </span>
          <input
            type="range"
            min={1}
            max={15}
            disabled={readOnly}
            value={settings.totalRounds}
            onChange={(e) =>
              onChange({ ...settings, totalRounds: Number(e.target.value) })
            }
            className="w-full accent-amber-400 cursor-pointer disabled:opacity-50"
          />
          <div className="flex justify-between text-[11px] text-slate-400 mt-1">
            <span>1</span>
            <span>5 (Standard)</span>
            <span>15</span>
          </div>
        </label>

        <label className="block p-3 rounded-xl bg-white/5 border border-white/10">
          <span className="text-xs text-slate-300 font-semibold block mb-1.5">
            Police Guess Timer ({settings.roundTimerSeconds}s)
          </span>
          <input
            type="range"
            min={10}
            max={90}
            step={5}
            disabled={readOnly}
            value={settings.roundTimerSeconds}
            onChange={(e) =>
              onChange({ ...settings, roundTimerSeconds: Number(e.target.value) })
            }
            className="w-full accent-amber-400 cursor-pointer disabled:opacity-50"
          />
          <div className="flex justify-between text-[11px] text-slate-400 mt-1">
            <span>10s</span>
            <span>30s (Default)</span>
            <span>90s</span>
          </div>
        </label>
      </div>

      {/* Extra characters selector */}
      <div className="p-3 rounded-xl bg-white/5 border border-white/10 space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-slate-300">
            Expansion Characters (used when 7+ players join)
          </span>
          {typeof playerCount === 'number' && (
            <span className="text-[11px] text-amber-300">
              {playerCount <= 6
                ? 'Core 6 active'
                : `${playerCount - 6} extra active`}
            </span>
          )}
        </div>
        <div className="flex flex-wrap gap-1.5">
          {EXTRA_CHARACTERS.map((char) => {
            const active = settings.enabledExtraCharacters.includes(char.id);
            return (
              <button
                key={char.id}
                type="button"
                disabled={readOnly}
                onClick={() => toggleExtra(char.id)}
                className={`px-2.5 py-1 rounded-lg text-xs font-semibold border transition ${
                  active
                    ? 'bg-indigo-500/25 border-indigo-400/60 text-indigo-100'
                    : 'bg-white/5 border-white/10 text-slate-400 hover:text-slate-200'
                } disabled:cursor-default`}
              >
                {char.name} ({getCharacterPoints(char.id, settings)})
              </button>
            );
          })}
        </div>
      </div>

      {/* Custom Character Points */}
      <div>
        <button
          type="button"
          onClick={() => setShowAdvancedPoints((v) => !v)}
          className="text-xs font-semibold text-amber-300 hover:text-amber-200 underline underline-offset-4"
        >
          {showAdvancedPoints
            ? 'Hide Custom Character Points'
            : 'Customize Character Point Values'}
        </button>

        {showAdvancedPoints && (
          <div className="mt-3 grid grid-cols-2 sm:grid-cols-3 gap-2">
            {ALL_CHARACTERS.map((char) => (
              <label
                key={char.id}
                className="flex flex-col gap-1 p-2 rounded-xl bg-white/5 border border-white/10"
              >
                <span className="text-[11px] font-semibold text-slate-300 truncate">
                  {char.name}
                </span>
                <input
                  type="number"
                  min={0}
                  max={10000}
                  step={50}
                  disabled={readOnly}
                  value={getCharacterPoints(char.id, settings)}
                  onChange={(e) => updatePoint(char.id, e.target.value)}
                  className="w-full px-2 py-1 rounded-lg bg-slate-950/70 border border-white/15 text-xs text-amber-300 font-bold focus:outline-none focus:border-amber-400 disabled:opacity-60"
                />
              </label>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
