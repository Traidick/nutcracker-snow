function scouts(speed, sight, memoryMs, lead, spawns) {
  return spawns.map(spawn => ({
    speed,
    sight,
    memoryMs,
    lead,
    spawn,
  }));
}

export const ENEMIES = [
  // Уровень 1 — обычные патрули.
  [
    { speed: 80, sight: 0, spawn: [1, 5] },
    { speed: 82, sight: 0, spawn: [6, 3] },
    { speed: 85, sight: 0, spawn: [10, 6] },
  ],

  // Уровень 2 — первые разведчики.
  scouts(105, 190, 1500, 1, [
    [2, 6], [6, 4], [14, 4],
  ]),

  // Уровень 3 — четыре разведчика.
  scouts(125, 220, 2300, 1, [
    [3, 5], [6, 5], [10, 2], [13, 3],
  ]),

  // Уровень 4 — ускоренные разведчики.
  scouts(136, 245, 2500, 2, [
    [1, 5], [7, 4], [11, 2], [13, 5],
  ]),

  // Уровень 5 — стража перед финальной битвой.
  scouts(139, 250, 2600, 2, [
    [2, 5], [6, 5], [10, 6], [14, 2],
  ]),
];