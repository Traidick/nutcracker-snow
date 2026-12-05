import { LEVELS } from '../config/level.js';

const STORAGE_KEY = 'nutcracker-snow:completed-v2';
const OLD_STORAGE_KEY = 'nutcracker-snow:completed';

let completed = 0;

function normalize(value, max) {
  const number = Number(value);

  if (!Number.isInteger(number) || number < 0) {
    return 0;
  }

  return Math.min(number, max);
}

export function getCompleted() {
  try {
    let saved = localStorage.getItem(STORAGE_KEY);

    if (saved === null) {
      const oldProgress =
        localStorage.getItem(OLD_STORAGE_KEY);

      saved = normalize(
        oldProgress,
        LEVELS.length - 1
      );

      localStorage.setItem(
        STORAGE_KEY,
        String(saved)
      );
    }

    completed = Math.max(
      completed,
      normalize(saved, LEVELS.length)
    );
  } catch {
    // Продолжаем игру без localStorage.
  }

  return completed;
}

export function isUnlocked(index) {
  return Number.isInteger(index) &&
    index >= 0 &&
    index < LEVELS.length &&
    index <= getCompleted();
}

export function completeLevel(index) {
  const previous = getCompleted();

  if (!isUnlocked(index)) {
    return previous;
  }

  completed = Math.max(previous, index + 1);

  try {
    localStorage.setItem(
      STORAGE_KEY,
      String(completed)
    );
  } catch {
    // Прогресс сохраняется в текущей сессии.
  }

  return completed;
}