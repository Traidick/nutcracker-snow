import { TILE_SIZE } from '../config/level.js';

const MAP_X = 128;
const MAP_Y = 120;
const COLORS = {
  background: 0x101e30,
  white: 0xf3e9e2,
  red: 0xb83c45,
  shadow: 0x762932,
};

export function withCandyBorder(SceneClass) {
  return class extends SceneClass {
    create(...args) {
      super.create(...args);
      this.createCandyBorder();
    }

    createCandyBorder() {
      const g = this.add.graphics().setDepth(1.4);
      const width = this.level.map[0].length * TILE_SIZE;
      const height = 12;
      const x = MAP_X;
      const y = MAP_Y + TILE_SIZE - height;
      const right = x + width;

      // Скрываем верхний ряд каменных блоков.
      g.fillStyle(COLORS.background);
      g.fillRect(x, MAP_Y, width, TILE_SIZE);

      // Белая основа леденца.
      g.fillStyle(COLORS.white);
      g.fillRect(x, y, width, height);

      // Красные диагональные полоски.
      g.fillStyle(COLORS.red);

      for (let i = x - 12; i < right; i += 28) {
        const clamp = value => Math.max(x, Math.min(right, value));

        g.fillPoints([
          { x: clamp(i + 12), y },
          { x: clamp(i + 26), y },
          { x: clamp(i + 14), y: y + height },
          { x: clamp(i), y: y + height },
        ], true);
      }

      // Небольшая тень и светлый край.
      g.fillStyle(COLORS.shadow, 0.35);
      g.fillRect(x, y + height - 2, width, 2);
      g.fillStyle(0xffffff, 0.25);
      g.fillRect(x, y, width, 2);
    }
  };
}