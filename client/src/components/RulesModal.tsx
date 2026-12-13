import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Crown, ShieldAlert, Skull, Coins, Clock } from 'lucide-react';
import { CORE_CHARACTERS, EXTRA_CHARACTERS } from '@kallan/shared';
import { CharacterArt } from './CharacterArt';

interface RulesModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialTab?: 'howto' | 'rules';
}

export const RulesModal: React.FC<RulesModalProps> = ({
  isOpen,
  onClose,
  initialTab = 'howto',
}) => {
  const [tab, setTab] = React.useState<'howto' | 'rules'>(initialTab);

  React.useEffect(() => {
    setTab(initialTab);
  }, [initialTab, isOpen]);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4"
          onClick={onClose}
        >
          <motion.div
            initial={{ scale: 0.94, opacity: 0, y: 16 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.94, opacity: 0, y: 16 }}
            onClick={(e) => e.stopPropagation()}
            className="glass-panel w-full max-w-3xl max-h-[88vh] rounded-3xl overflow-hidden flex flex-col"
          >
            <div className="flex items-center justify-between px-6 py-4 border-b border-white/10">
              <div>
                <h2 className="font-display text-xl font-bold text-amber-300">
                  Kallanum Police-um Guide
                </h2>
                <p className="text-xs text-slate-400 font-malayalam">
                  കള്ളനും പോലീസും — കളി നിയമങ്ങൾ
                </p>
              </div>
              <button
                onClick={onClose}
                className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300"
                aria-label="Close guide"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex gap-2 px-6 pt-4 border-b border-white/10">
              <button
                onClick={() => setTab('howto')}
                className={`px-4 py-2 text-sm font-semibold rounded-t-xl border-b-2 transition ${
                  tab === 'howto'
                    ? 'border-amber-400 text-amber-300 bg-amber-400/10'
                    : 'border-transparent text-slate-400 hover:text-white'
                }`}
              >
                How to Play
              </button>
              <button
                onClick={() => setTab('rules')}
                className={`px-4 py-2 text-sm font-semibold rounded-t-xl border-b-2 transition ${
                  tab === 'rules'
                    ? 'border-amber-400 text-amber-300 bg-amber-400/10'
                    : 'border-transparent text-slate-400 hover:text-white'
                }`}
              >
                Characters & Scoring Rules
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-6">
              {tab === 'howto' ? (
                <div className="space-y-4">
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-2">
                      <div className="flex items-center gap-2 text-amber-300 font-bold">
                        <Crown className="w-5 h-5" />
                        <span>1. Secret Chits & King Reveal</span>
                      </div>
                      <p className="text-sm text-slate-300">
                        Every round, each player receives a secret character chit. Only you can see
                        your role. The <strong>King (Raja)</strong> is revealed first!
                      </p>
                    </div>
                    <div className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-2">
                      <div className="flex items-center gap-2 text-blue-300 font-bold">
                        <ShieldAlert className="w-5 h-5" />
                        <span>2. King Commands the Police</span>
                      </div>
                      <p className="text-sm text-slate-300">
                        The King orders the <strong>Police</strong> to catch the hidden{' '}
                        <strong>Thief (Kallan)</strong> before the countdown timer runs out.
                      </p>
                    </div>
                    <div className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-2">
                      <div className="flex items-center gap-2 text-rose-300 font-bold">
                        <Clock className="w-5 h-5" />
                        <span>3. Guess Before Time Expires</span>
                      </div>
                      <p className="text-sm text-slate-300">
                        The Police inspects the remaining players (excluding the King and
                        themselves) and accuses one suspect before the 30s timer hits zero.
                      </p>
                    </div>
                    <div className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-2">
                      <div className="flex items-center gap-2 text-emerald-300 font-bold">
                        <Coins className="w-5 h-5" />
                        <span>4. High-Stakes Police vs Thief</span>
                      </div>
                      <p className="text-sm text-slate-300">
                        Catch the Thief and everyone keeps their character points. Miss—or run out
                        of time—and the <strong>Police gets 0</strong> while the{' '}
                        <strong>Thief steals the Police&apos;s 200 points!</strong>
                      </p>
                    </div>
                  </div>

                  <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-400/30 text-sm text-amber-100">
                    <strong>Tip for Larger Groups:</strong> With 7 to 12 players, additional royal
                    court roles (Commander, Royal Advisor, Guard, Archer, Messenger, Spy)
                    automatically join the deck!
                  </div>
                </div>
              ) : (
                <div className="space-y-6">
                  <div>
                    <h3 className="text-sm font-bold uppercase tracking-wider text-amber-300 mb-3">
                      Traditional Scoring Rule
                    </h3>
                    <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-400/25 text-sm text-slate-200 space-y-1.5">
                      <p className="flex items-center gap-2">
                        <Skull className="w-4 h-4 text-rose-400 shrink-0" />
                        <span>
                          <strong>Correct Police Guess:</strong> All players earn their character&apos;s
                          full point value (Thief gets 0).
                        </span>
                      </p>
                      <p className="flex items-center gap-2">
                        <ShieldAlert className="w-4 h-4 text-amber-400 shrink-0" />
                        <span>
                          <strong>Wrong Guess or Timer Expiry:</strong> Police earns{' '}
                          <span className="text-rose-300 font-bold">0 points</span>, Thief earns
                          the <span className="text-emerald-300 font-bold">Police&apos;s 200 points</span>{' '}
                          (or configured Police value), and all other characters keep their normal
                          points.
                        </span>
                      </p>
                    </div>
                  </div>

                  <div>
                    <h3 className="text-sm font-bold uppercase tracking-wider text-slate-300 mb-3">
                      Core 6 Characters
                    </h3>
                    <div className="grid sm:grid-cols-2 gap-3">
                      {CORE_CHARACTERS.map((c) => (
                        <div
                          key={c.id}
                          className="flex items-center gap-3 p-3 rounded-2xl bg-white/5 border border-white/10"
                        >
                          <CharacterArt characterId={c.id} className="w-14 h-14 shrink-0" />
                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <span className="font-bold text-white">{c.name}</span>
                              <span className="text-xs px-2 py-0.5 rounded-full bg-amber-400/20 text-amber-300 font-bold">
                                {c.defaultPoints} pts
                              </span>
                            </div>
                            <div className="text-xs text-slate-400 font-malayalam">
                              {c.malayalamName}
                            </div>
                            <p className="text-xs text-slate-300 mt-0.5">{c.description}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div>
                    <h3 className="text-sm font-bold uppercase tracking-wider text-slate-300 mb-3">
                      Expansion Characters (7–12 Players)
                    </h3>
                    <div className="grid sm:grid-cols-2 gap-3">
                      {EXTRA_CHARACTERS.map((c) => (
                        <div
                          key={c.id}
                          className="flex items-center gap-3 p-3 rounded-2xl bg-white/5 border border-white/10"
                        >
                          <CharacterArt characterId={c.id} className="w-12 h-12 shrink-0" />
                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <span className="font-bold text-white text-sm">{c.name}</span>
                              <span className="text-xs px-2 py-0.5 rounded-full bg-indigo-400/20 text-indigo-200 font-bold">
                                {c.defaultPoints} pts
                              </span>
                            </div>
                            <p className="text-xs text-slate-300 mt-0.5">{c.description}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
