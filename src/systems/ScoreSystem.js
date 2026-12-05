import { LEVELS } from '../config/level.js';

const STORAGE_KEY = 'nutcracker-snow:records-v2';
const OLD_STORAGE_KEY = 'nutcracker-snow:records-v1';

const RECORD_LIMIT = 5;

let records;

export function calculateScore(stars, health, elapsedMs) {
  const starPoints = stars * 100;
  const healthPoints = health * 200;
  const completionPoints = 500;

  const timePoints = Math.max(
    0,
    600 - Math.floor(elapsedMs / 1000) * 5
  );

  return {
    starPoints,
    healthPoints,
    completionPoints,
    timePoints,
    total:
      starPoints +
      healthPoints +
      completionPoints +
      timePoints,
  };
}

export function formatTime(ms) {
  const seconds = Math.floor(ms / 1000);

  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
}

function compareRecords(a, b) {
  return b.score - a.score ||
    a.timeMs - b.timeMs;
}

function loadRecords() {
  if (records) return records;

  records = {};

  try {
    const current = localStorage.getItem(STORAGE_KEY);
    const migrating = current === null;

    const saved = JSON.parse(
      current ??
      localStorage.getItem(OLD_STORAGE_KEY) ??
      '{}'
    );

    const count = migrating
      ? LEVELS.length - 1
      : LEVELS.length;

    for (let i = 0; i < count; i++) {
      const list = saved?.[i];

      if (!Array.isArray(list)) continue;

      records[i] = list.filter(record =>
        record &&
        Number.isFinite(record.score) &&
        record.score >= 0 &&
        Number.isFinite(record.timeMs) &&
        record.timeMs >= 0
      ).sort(compareRecords).slice(0, RECORD_LIMIT);
    }

    if (migrating) {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(records)
      );
    }
  } catch {
    // Игра работает и без localStorage.
  }

  return records;
}

export function getRecords(levelIndex) {
  return [
    ...(loadRecords()[levelIndex] ?? []),
  ];
}

export function getTotalScore() {
  return LEVELS.reduce((sum, _, index) => {
    return sum +
      (getRecords(index)[0]?.score ?? 0);
  }, 0);
}

export function saveRecord(levelIndex, score, timeMs) {
  if (
    !Number.isInteger(levelIndex) ||
    levelIndex < 0 ||
    levelIndex >= LEVELS.length
  ) {
    return false;
  }

  const storage = loadRecords();
  const list = getRecords(levelIndex);

  const entry = {
    score,
    timeMs: Math.round(timeMs),
  };

  const isNewBest =
    !list.length ||
    compareRecords(entry, list[0]) < 0;

  list.push(entry);
  list.sort(compareRecords);

  storage[levelIndex] =
    list.slice(0, RECORD_LIMIT);

  try {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(storage)
    );
  } catch {
    // Рекорд остаётся в памяти текущей сессии.
  }

  return isNewBest;
}