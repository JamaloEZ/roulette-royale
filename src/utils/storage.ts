import { EUROPEAN_WHEEL_ORDER } from '../constants/rouletteData';
import type { RouletteNumber } from '../types/roulette';

const STORAGE_KEY = 'roulette-royale-save-v1';

export interface PersistedSave {
  balance: number;
  sessionPeak: number;
  sessionNumbers: RouletteNumber[];
  history: RouletteNumber[];
  muted: boolean;
}

const VALID_NUMBERS = new Set<number>(EUROPEAN_WHEEL_ORDER);

function sanitizeNumbers(input: unknown): RouletteNumber[] {
  if (!Array.isArray(input)) return [];
  return input.filter(
    (n): n is RouletteNumber => typeof n === 'number' && VALID_NUMBERS.has(n),
  );
}

function sanitizeSave(raw: unknown): PersistedSave | null {
  if (typeof raw !== 'object' || raw === null) return null;
  const obj = raw as Record<string, unknown>;
  const balance = typeof obj.balance === 'number' && Number.isFinite(obj.balance) && obj.balance >= 0
    ? obj.balance
    : null;
  if (balance === null) return null;
  const sessionPeak =
    typeof obj.sessionPeak === 'number' && Number.isFinite(obj.sessionPeak) && obj.sessionPeak >= 0
      ? obj.sessionPeak
      : balance;
  return {
    balance,
    sessionPeak,
    sessionNumbers: sanitizeNumbers(obj.sessionNumbers),
    history: sanitizeNumbers(obj.history).slice(-10),
    muted: obj.muted === true,
  };
}

/** Reads the persisted save; returns null when absent or corrupt. */
export function loadSave(): PersistedSave | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return sanitizeSave(JSON.parse(raw));
  } catch {
    return null;
  }
}

/** Writes the save; silently ignores quota/privacy-mode failures. */
export function saveGame(save: PersistedSave): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(save));
  } catch {
    /* storage may be unavailable — gameplay must continue */
  }
}

/** Wipes the persisted save (used by full game reset). */
export function clearSave(): void {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    /* ignore */
  }
}
