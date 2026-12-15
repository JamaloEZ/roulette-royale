import { useCallback, useEffect, useRef, useState } from 'react';
import type { RouletteNumber } from '../types/roulette';
import {
  BALL_DURATION_MS,
  SPIN_DURATION_MS,
  computeBallRotation,
  computeSpinRotation,
  easeOutQuint,
} from '../utils/wheelMath';

export interface WheelAnimation {
  /** Absolute clockwise rotation of the wheel in degrees. */
  wheelRotation: number;
  /** Absolute rotation of the ball in degrees (counter-clockwise travel). */
  ballRotation: number;
  /** Ball flight progress 0→1, used to animate the drop into the pocket. */
  ballProgress: number;
  isSpinning: boolean;
  /** Kicks off the spin animation toward the pocket of `number`. */
  startSpin: (number: RouletteNumber, onComplete: () => void) => void;
  /** Aborts any running spin, keeping the wheel at its current angle. */
  cancel: () => void;
}

interface SpinPlan {
  wheelFrom: number;
  wheelTo: number;
  ballFrom: number;
  ballTo: number;
  startTime: number;
  onComplete: () => void;
}

/**
 * Drives the roulette wheel + ball with a requestAnimationFrame loop.
 * The wheel rotates clockwise with an ease-out-quint curve; the ball
 * travels counter-clockwise and drops into the winning pocket.
 */
export function useWheelAnimation(): WheelAnimation {
  const [wheelRotation, setWheelRotation] = useState(0);
  const [ballRotation, setBallRotation] = useState(0);
  const [ballProgress, setBallProgress] = useState(0);
  const [isSpinning, setIsSpinning] = useState(false);

  const rotationRef = useRef(0);
  const ballRef = useRef(0);
  const planRef = useRef<SpinPlan | null>(null);
  const rafRef = useRef<number | null>(null);

  const startSpin = useCallback((number: RouletteNumber, onComplete: () => void) => {
    if (planRef.current) return;
    const wheelTo = computeSpinRotation(number, rotationRef.current);
    const ballTo = computeBallRotation(ballRef.current);
    const plan: SpinPlan = {
      wheelFrom: rotationRef.current,
      wheelTo,
      ballFrom: ballRef.current,
      ballTo,
      startTime: performance.now(),
      onComplete,
    };
    planRef.current = plan;
    setIsSpinning(true);

    const step = (now: number) => {
      const p = planRef.current;
      if (!p) return;
      const elapsed = now - p.startTime;
      const wheelT = Math.min(1, elapsed / SPIN_DURATION_MS);
      const ballT = Math.min(1, elapsed / BALL_DURATION_MS);

      rotationRef.current = p.wheelFrom + (p.wheelTo - p.wheelFrom) * easeOutQuint(wheelT);
      ballRef.current = p.ballFrom + (p.ballTo - p.ballFrom) * easeOutQuint(ballT);
      setWheelRotation(rotationRef.current);
      setBallRotation(ballRef.current);
      setBallProgress(ballT);

      if (wheelT >= 1 && ballT >= 1) {
        planRef.current = null;
        setIsSpinning(false);
        setBallProgress(1);
        p.onComplete();
        return;
      }
      rafRef.current = requestAnimationFrame(step);
    };
    rafRef.current = requestAnimationFrame(step);
  }, []);

  const cancel = useCallback(() => {
    if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    rafRef.current = null;
    planRef.current = null;
    setIsSpinning(false);
  }, []);

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  return { wheelRotation, ballRotation, ballProgress, isSpinning, startSpin, cancel };
}
