import { EUROPEAN_WHEEL_ORDER, WHEEL_NUMBER_COUNT } from '../constants/rouletteData';
import type { RouletteNumber } from '../types/roulette';

/** Degrees per pocket on the wheel. */
export const SECTOR_ANGLE = 360 / WHEEL_NUMBER_COUNT;

/** Angle (degrees, clockwise from top) of the center of pocket `index`. */
export function pocketCenterAngle(index: number): number {
  return index * SECTOR_ANGLE + SECTOR_ANGLE / 2;
}

export function wheelIndexOf(number: RouletteNumber): number {
  return EUROPEAN_WHEEL_ORDER.indexOf(number);
}

/**
 * Computes the final wheel rotation (degrees, clockwise) so that the pocket
 * containing `number` stops under the top pointer. Adds several full turns
 * and a small random jitter inside the pocket so stops look natural.
 * `currentRotation` is the wheel's current absolute rotation.
 */
export function computeSpinRotation(
  number: RouletteNumber,
  currentRotation: number,
  rng: () => number = Math.random,
): number {
  const index = wheelIndexOf(number);
  const pocketAngle = pocketCenterAngle(index);
  // Rotation needed (mod 360) to bring the pocket center to the top pointer.
  const needed = ((-pocketAngle) % 360 + 360) % 360;
  const currentMod = ((currentRotation % 360) + 360) % 360;
  let delta = needed - currentMod;
  if (delta <= 0) delta += 360;
  // Random offset inside the pocket (keep a safety margin from the edges).
  const jitter = (rng() * 2 - 1) * SECTOR_ANGLE * 0.28;
  const fullTurns = 360 * (5 + Math.floor(rng() * 2));
  return currentRotation + fullTurns + delta + jitter;
}

/**
 * Final ball rotation (degrees, counter-clockwise i.e. negative direction)
 * so the ball comes to rest inside the pocket that ends at the top pointer.
 */
export function computeBallRotation(currentBallAngle: number, rng: () => number = Math.random): number {
  const laps = 4 + Math.floor(rng() * 2);
  const target = -(360 * laps);
  // Ensure the target is always below the current angle (counter-clockwise travel).
  const span = currentBallAngle - target;
  const minSpan = 360 * 3;
  const extra = span < minSpan ? minSpan - span : 0;
  return target - extra;
}

export const easeOutQuint = (t: number): number => 1 - Math.pow(1 - t, 5);
export const easeInOutCubic = (t: number): number =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

export const SPIN_DURATION_MS = 4600;
export const BALL_DURATION_MS = 4600;
