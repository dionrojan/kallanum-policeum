import React from 'react';
import { motion } from 'framer-motion';
import { CHARACTER_MAP, getCharacterPoints, RoomStatePayload } from '@kallan/shared';
import { Crown, Sparkles, ArrowRight } from 'lucide-react';
import { CharacterArt } from '../components/CharacterArt';
import { Tilt3D } from '../components/Tilt3D';
import { soundFX } from '../engine/soundEffects';

interface CharacterRevealProps {
  roomState: RoomStatePayload;
  myPlayerId: string;
  isMultiplayer: boolean;
  onContinue: () => void;
}

export const CharacterReveal: React.FC<CharacterRevealProps> = ({
  roomState,
  myPlayerId,
  isMultiplayer,
  onContinue,
}) => {
  const [flipped, setFlipped] = React.useState(false);

  React.useEffect(() => {
    setFlipped(false);
    const timer = window.setTimeout(() => {
      setFlipped(true);
      soundFX.playFlip();
    }, 450);
    return () => window.clearTimeout(timer);
  }, [roomState.currentRound]);

  const myChar = roomState.myCharacterId ? CHARACTER_MAP[roomState.myCharacterId] : null;
  const kingPlayer = roomState.players.find((p) => p.id === roomState.kingPlayerId);
  const amIKing = roomState.kingPlayerId === myPlayerId;
  const points = roomState.myCharacterId
    ? getCharacterPoints(roomState.myCharacterId, roomState.settings)
    : 0;

  const showContinueButton = !isMultiplayer || amIKing;

  return (
    <div className="relative z-10 max-w-3xl mx-auto px-4 py-8 sm:py-10 flex flex-col items-center text-center space-y-6">
      <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-amber-400/12 border border-amber-400/35 text-amber-300 text-xs font-bold uppercase tracking-wider shadow-lg shadow-amber-500/10">
        <Sparkles className="w-3.5 h-3.5" />
        <span>
          Round {roomState.currentRound} of {roomState.totalRounds} • Secret Chit Reveal
        </span>
      </div>

      {/* King Revealed Publicly */}
      {kingPlayer && (
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          className="px-5 py-3 rounded-2xl glass-panel border border-amber-400/40 flex items-center gap-3 text-amber-100"
        >
          <Crown className="w-5 h-5 text-amber-300 shrink-0" />
          <span className="text-sm font-medium">
            <strong className="text-amber-300">{kingPlayer.name}</strong> is the{' '}
            <strong>King (Raja)</strong> this round!
          </span>
        </motion.div>
      )}

      {/* Interactive Cursor-Responsive 3D Flip Chit */}
      <Tilt3D
        intensity={15}
        glareOpacity={0.28}
        scaleOnHover={1.03}
        className="w-72 sm:w-80 h-[400px] rounded-3xl"
      >
        <div className="perspective-1000 w-full h-full">
          <motion.div
            animate={{ rotateY: flipped ? 180 : 0 }}
            transition={{ duration: 0.75, type: 'spring', stiffness: 125, damping: 16 }}
            className="relative w-full h-full preserve-3d"
          >
            {/* Card Back */}
            <div className="absolute inset-0 backface-hidden glass-panel rounded-3xl p-6 flex flex-col items-center justify-center border-2 border-amber-400/45 preserve-3d">
              <div className="z-pop-md drop-shadow-[0_14px_20px_rgba(0,0,0,0.65)]">
                <CharacterArt characterId="hidden" className="w-32 h-32 mb-4" />
              </div>
              <div className="z-pop-sm font-display text-xl font-bold text-amber-300">
                Secret Chit
              </div>
              <p className="z-pop-sm text-xs text-slate-400 mt-1">
                Unfolding your royal role...
              </p>
            </div>

            {/* Card Front */}
            <div
              className="absolute inset-0 backface-hidden rotate-y-180 chit-surface rounded-3xl p-6 flex flex-col items-center justify-between border-2 preserve-3d"
              style={{ borderColor: myChar?.color || '#F59E0B' }}
            >
              <div className="z-pop-sm w-full flex items-center justify-between text-xs font-bold uppercase tracking-wider">
                <span className="px-2.5 py-1 rounded-full bg-white/10 text-slate-200 border border-white/10">
                  Private
                </span>
                <span className="px-2.5 py-1 rounded-full bg-amber-400/20 text-amber-300 border border-amber-400/30">
                  {points} pts
                </span>
              </div>

              <div className="flex flex-col items-center preserve-3d">
                <div className="z-pop-lg drop-shadow-[0_16px_22px_rgba(0,0,0,0.7)]">
                  <CharacterArt
                    characterId={roomState.myCharacterId ?? 'hidden'}
                    className="w-32 h-32 mb-3"
                  />
                </div>
                <h2 className="z-pop-md font-display text-2xl font-extrabold text-white">
                  {myChar?.name ?? 'Unknown'}
                </h2>
                <div className="z-pop-sm font-malayalam text-sm font-bold text-amber-300">
                  {myChar?.malayalamName}
                </div>
                <p className="z-pop-sm text-xs text-slate-300 mt-2 leading-relaxed">
                  {myChar?.description}
                </p>
              </div>

              <div className="z-pop-sm w-full text-[11px] text-slate-400 border-t border-white/10 pt-2">
                {roomState.myCharacterId === 'thief'
                  ? 'Blend in! Don’t let the Police spot you.'
                  : roomState.myCharacterId === 'police'
                    ? 'Watch closely—you must catch the Kallan!'
                    : 'Keep your identity hidden until the round ends.'}
              </div>
            </div>
          </motion.div>
        </div>
      </Tilt3D>

      {flipped && showContinueButton ? (
        <motion.button
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          onClick={onContinue}
          className="btn-3d-gold px-7 py-3.5 rounded-2xl text-slate-950 font-extrabold text-sm flex items-center gap-2"
        >
          <span>
            {amIKing ? 'Command Police: Catch the Thief!' : 'Enter Court'}
          </span>
          <ArrowRight className="w-4 h-4" />
        </motion.button>
      ) : (
        <p className="text-xs text-slate-400">
          Round begins automatically in a moment...
        </p>
      )}
    </div>
  );
};
