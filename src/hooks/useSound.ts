import { useCallback, useState } from 'react';
import { isMuted, playSound, setMuted } from '../utils/soundEngine';
import type { SoundName } from '../utils/soundEngine';
import { loadSave } from '../utils/storage';

/**
 * React wrapper around the Web Audio sound engine.
 * AudioContext is created lazily inside the engine on first playback,
 * which always follows a user gesture — satisfying autoplay policies.
 * The muted flag is restored from the persisted save on first render.
 */
export function useSound() {
  const [muted, setMutedState] = useState(() => {
    const initial = loadSave()?.muted ?? isMuted();
    setMuted(initial);
    return initial;
  });

  const play = useCallback((name: SoundName) => {
    playSound(name);
  }, []);

  const toggleMute = useCallback(() => {
    setMutedState((prev) => {
      const next = !prev;
      setMuted(next);
      return next;
    });
  }, []);

  return { muted, toggleMute, play };
}
