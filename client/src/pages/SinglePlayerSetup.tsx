import React from 'react';
import { motion } from 'framer-motion';
import { AIDifficulty, GameSettings, selectCharactersForPlayerCount, CHARACTER_MAP } from '@kallan/shared';
import { Bot, Play, ArrowLeft, ChevronDown, ChevronUp } from 'lucide-react';
import { SettingsPanel } from '../components/SettingsPanel';
import { Tilt3D } from '../components/Tilt3D';
import { loadSinglePlayerPrefs, saveSinglePlayerPrefs } from '../engine/singlePlayerEngine';

interface SinglePlayerSetupProps {
  onBack: () => void;
  onStartMatch: (config: {
    playerName: string;
    playerCount: number;
    difficulty: AIDifficulty;
    settings: GameSettings;
  }) => void;
}

const PLAYER_PRESETS = [4, 6, 8, 10, 12];
const ROUND_PRESETS = [3, 5, 10];
const TIMER_PRESETS = [20, 30, 45];

const DIFFICULTIES: Array<{
  id: AIDifficulty;
  label: string;
  desc: string;
}> = [
  { id: 'easy', label: 'Easy', desc: 'Casual AI guesses' },
  { id: 'medium', label: 'Medium', desc: 'Balanced deduction' },
  { id: 'hard', label: 'Hard', desc: 'Sharp AI detective' },
];

export const SinglePlayerSetup: React.FC<SinglePlayerSetupProps> = ({
  onBack,
  onStartMatch,
}) => {
  const initial = React.useMemo(() => loadSinglePlayerPrefs(), []);
  const [playerName, setPlayerName] = React.useState(initial.playerName);
  const [playerCount, setPlayerCount] = React.useState(initial.playerCount);
  const [difficulty, setDifficulty] = React.useState<AIDifficulty>(initial.difficulty);
  const [settings, setSettings] = React.useState<GameSettings>(initial.settings);
  const [showAdvanced, setShowAdvanced] = React.useState(false);

  const activeDeck = React.useMemo(
    () => selectCharactersForPlayerCount(playerCount, settings.enabledExtraCharacters),
    [playerCount, settings.enabledExtraCharacters],
  );

  const handleStart = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = playerName.trim() || 'Player 1';
    saveSinglePlayerPrefs({
      playerName: cleanName,
      playerCount,
      difficulty,
      settings,
    });
    onStartMatch({
      playerName: cleanName,
      playerCount,
      difficulty,
      settings,
    });
  };

  return (
    <div className="relative z-10 max-w-3xl mx-auto px-4 py-8">
      <button
        onClick={onBack}
        className="flex items-center gap-2 text-sm text-slate-300 hover:text-white mb-5 transition"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back</span>
      </button>

      <Tilt3D intensity={3.5} glareOpacity={0.1} scaleOnHover={1}>
        <motion.form
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          onSubmit={handleStart}
          className="glass-panel rounded-3xl p-6 sm:p-8 space-y-6"
        >
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-indigo-500/20 border border-indigo-400/40 flex items-center justify-center text-amber-300 shadow-lg shadow-indigo-950/50">
              <Bot className="w-6 h-6" />
            </div>
            <div>
              <h1 className="font-display text-2xl font-bold text-white">
                Solo Match Setup
              </h1>
              <p className="text-xs text-slate-400">
                Every round deals fresh random roles across all players
              </p>
            </div>
          </div>

          <label className="block space-y-1.5">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-300">
              Your Name
            </span>
            <input
              type="text"
              maxLength={20}
              required
              value={playerName}
              onChange={(e) => setPlayerName(e.target.value)}
              placeholder="Enter your name"
              className="w-full px-4 py-3 rounded-xl bg-slate-950/80 border border-white/15 text-white font-semibold focus:outline-none focus:border-amber-400"
            />
          </label>

          <div className="space-y-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-300 block">
              Players ({playerCount} total)
            </span>
            <div className="grid grid-cols-5 gap-2">
              {PLAYER_PRESETS.map((count) => (
                <button
                  key={count}
                  type="button"
                  onClick={() => setPlayerCount(count)}
                  className={`py-2.5 rounded-xl text-sm font-bold border transition ${
                    playerCount === count
                      ? 'bg-amber-400 text-slate-950 border-amber-300 shadow-md shadow-amber-500/20'
                      : 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10'
                  }`}
                >
                  {count}
                </button>
              ))}
            </div>
            <div className="flex flex-wrap gap-1.5 pt-1">
              {activeDeck.map((id) => (
                <span
                  key={id}
                  className="px-2 py-0.5 rounded-md bg-white/5 border border-white/[0.06] text-[11px] font-medium text-slate-300"
                >
                  {CHARACTER_MAP[id].name}
                </span>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-300 block">
              AI Difficulty
            </span>
            <div className="grid grid-cols-3 gap-2.5">
              {DIFFICULTIES.map((d) => (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => setDifficulty(d.id)}
                  className={`p-3 rounded-xl border text-left transition ${
                    difficulty === d.id
                      ? 'border-amber-400 bg-amber-400/15 text-white shadow-md shadow-amber-500/15'
                      : 'border-white/10 bg-white/5 text-slate-300 hover:bg-white/10'
                  }`}
                >
                  <div className="font-bold text-sm">{d.label}</div>
                  <div className="text-[11px] text-slate-400">{d.desc}</div>
                </button>
              ))}
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-300 block">
                Rounds
              </span>
              <div className="grid grid-cols-3 gap-2">
                {ROUND_PRESETS.map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setSettings({ ...settings, totalRounds: r })}
                    className={`py-2.5 rounded-xl text-sm font-bold border transition ${
                      settings.totalRounds === r
                        ? 'bg-indigo-500 text-white border-indigo-400 shadow-md shadow-indigo-500/20'
                        : 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10'
                    }`}
                  >
                    {r} Rounds
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-300 block">
                Guess Timer
              </span>
              <div className="grid grid-cols-3 gap-2">
                {TIMER_PRESETS.map((sec) => (
                  <button
                    key={sec}
                    type="button"
                    onClick={() => setSettings({ ...settings, roundTimerSeconds: sec })}
                    className={`py-2.5 rounded-xl text-sm font-bold border transition ${
                      settings.roundTimerSeconds === sec
                        ? 'bg-indigo-500 text-white border-indigo-400 shadow-md shadow-indigo-500/20'
                        : 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10'
                    }`}
                  >
                    {sec}s
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="border-t border-white/10 pt-3">
            <button
              type="button"
              onClick={() => setShowAdvanced((v) => !v)}
              className="flex items-center justify-between w-full text-xs font-semibold text-slate-300 hover:text-amber-300 py-1 transition"
            >
              <span>Advanced: Custom Points &amp; Expansion Roles</span>
              {showAdvanced ? (
                <ChevronUp className="w-4 h-4" />
              ) : (
                <ChevronDown className="w-4 h-4" />
              )}
            </button>
            {showAdvanced && (
              <div className="mt-4">
                <SettingsPanel
                  settings={settings}
                  onChange={setSettings}
                  playerCount={playerCount}
                />
              </div>
            )}
          </div>

          <button
            type="submit"
            className="btn-3d-gold w-full py-4 rounded-2xl text-slate-950 font-extrabold text-base flex items-center justify-center gap-2"
          >
            <Play className="w-5 h-5 fill-current" />
            <span>Start Match</span>
          </button>
        </motion.form>
      </Tilt3D>
    </div>
  );
};
