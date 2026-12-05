import { TILE_SIZE } from '../config/level.js';
import { getLanguage } from './lang.js';

const OPEN_TIME = 1000;

const HINT = {
  ru: 'Дверь открывается...',
  en: 'The castle door is opening...',
  kk: 'Қамал есігі ашылып жатыр...',
};

function chooseExit(map) {
  let original = null;

  for (let row = 0; row < map.length; row++) {
    const col = map[row].indexOf('E');

    if (col >= 0) original = { col, row };
  }

  if (!original) return null;

  const queue = [original];
  const seen = new Set([
    `${original.col},${original.row}`
  ]);

  for (let i = 0; i < queue.length; i++) {
    const { col, row } = queue[i];

    for (const [dx, dy] of [
      [1, 0], [-1, 0], [0, 1], [0, -1]
    ]) {
      const c = col + dx;
      const r = row + dy;
      const tile = map[r]?.[c];
      const key = `${c},${r}`;

      if (
        tile === undefined ||
        '#AB'.includes(tile) ||
        seen.has(key)
      ) continue;

      seen.add(key);
      queue.push({ col: c, row: r });
    }
  }

  const candidates = queue.filter(({ col, row }) =>
    col === map[row].length - 2 &&
    map[row][col + 1] === '#' &&
    ['.', 'E'].includes(map[row][col])
  );

  candidates.sort((a, b) => b.row - a.row);

  return {
    original,
    target: candidates[0] ?? original,
  };
}

function rect(g, x, y, w, h, color, alpha = 1) {
  g.fillStyle(color, alpha);
  g.fillRect(x, y, w, h);
}

function line(g, x1, y1, x2, y2, color, width = 1) {
  g.lineStyle(width, color);
  g.lineBetween(x1, y1, x2, y2);
}

function circle(g, x, y, r, color, alpha = 1) {
  g.fillStyle(color, alpha);
  g.fillCircle(x, y, r);
}

function poly(g, points, color) {
  g.fillStyle(color);

  g.fillPoints(
    points.map(([x, y]) => ({ x, y })),
    true
  );
}

function arch(g, x, y, w, h, bottom, color) {
  const points = [[x - w, bottom]];

  for (let i = 0; i <= 20; i++) {
    const a = Math.PI + Math.PI * i / 20;

    points.push([
      x + Math.cos(a) * w,
      y + Math.sin(a) * h
    ]);
  }

  points.push([x + w, bottom]);

  poly(g, points, color);
}

function drawLeaf(g, x, y, side, progress) {
  const ratio = Math.max(
    0.1,
    Math.cos(progress * Math.PI / 2)
  );

  const px = u =>
    x + side * (20 - u * ratio);

  const top = u =>
    y - 3 - 20 *
    Math.sqrt(1 - ((20 - u) / 20) ** 2);

  const bottom = y + 24;
  const points = [[px(0), bottom]];

  for (let u = 0; u <= 20; u += 2) {
    points.push([px(u), top(u)]);
  }

  points.push([px(20), bottom]);

  poly(g, points, 0x734729);

  // Деревянные доски.
  for (const u of [4, 9, 14, 19]) {
    line(
      g,
      px(u), top(u) + 1,
      px(u), bottom - 1,
      0x4e3022
    );

    if (ratio > 0.4) {
      line(
        g,
        px(u - 1), top(u) + 3,
        px(u - 1), bottom - 2,
        0x99683c
      );
    }
  }

  // Металлические крепления.
  for (const yy of [y + 2, y + 17]) {
    line(
      g,
      px(0), yy,
      px(20), yy,
      0x303945, 4
    );

    circle(g, px(3), yy, 1.5, 0xc9ae72);
    circle(g, px(16), yy, 1.3, 0x8b9295);
  }

  if (ratio > 0.3) {
    circle(g, px(16), y + 9, 2.3, 0xd5b86d);
  }
}

function drawDoor(g, x, y, progress) {
  g.clear();

  const half = TILE_SIZE / 2;

  rect(
    g,
    x - half,
    y - half,
    TILE_SIZE,
    TILE_SIZE,
    0x405870
  );

  // Каменная кладка.
  for (let r = 0; r < 4; r++) {
    const yy = y - half + r * 16;

    line(
      g,
      x - half, yy,
      x + half, yy,
      0x293d50, 2
    );

    const offset = r % 2 ? 10 : 0;

    for (let c = 0; c < 3; c++) {
      const xx = x - half + offset + c * 22;

      if (xx > x - half && xx < x + half) {
        line(
          g,
          xx, yy,
          xx, yy + 16,
          0x293d50
        );
      }
    }
  }

  // Каменная арка.
  arch(g, x, y - 3, 29, 27, y + 29, 0x263a4c);
  arch(g, x, y - 3, 26, 25, y + 28, 0x8195a5);
  arch(g, x, y - 3, 21, 21, y + 25, 0x142234);

  for (let i = 0; i <= 6; i++) {
    const a = Math.PI + Math.PI * i / 6;

    line(
      g,
      x + Math.cos(a) * 21,
      y - 3 + Math.sin(a) * 21,
      x + Math.cos(a) * 26,
      y - 3 + Math.sin(a) * 25,
      0x475a6c
    );
  }

  for (const side of [-1, 1]) {
    for (const yy of [y + 7, y + 17]) {
      line(
        g,
        x + side * 21, yy,
        x + side * 26, yy,
        0x475a6c
      );
    }
  }

  // Свет внутри открывающейся двери.
  if (progress > 0) {
    rect(
      g,
      x - 18, y + 19,
      36, 6,
      0xcaa96b,
      0.45 * progress
    );

    rect(
      g,
      x - 11, y + 22,
      22, 3,
      0xf0d599,
      0.65 * progress
    );
  }

  // Левая и правая створки.
  drawLeaf(g, x, y, -1, progress);
  drawLeaf(g, x, y, 1, progress);

  // Замок исчезает при открытии.
  if (progress === 0) {
    g.lineStyle(2, 0xd6bb7c);
    g.strokeCircle(x, y + 5, 3);

    rect(
      g,
      x - 4,
      y + 5,
      8, 7,
      0xcaa96b
    );

    circle(g, x, y + 8, 1.3, 0x344657);
  }

  // Каменный порог.
  rect(
    g,
    x - 29,
    y + 27,
    58, 4,
    0x9aadb9
  );
}

function playDoorSound(scene) {
  const sound = scene.sound;

  if (
    !sound ||
    sound.mute ||
    sound.locked ||
    sound.volume === 0
  ) return;

  const ctx = sound.context;

  if (!ctx || ctx.state !== 'running') {
    if (scene.cache.audio.exists('ice')) {
      sound.play('ice', { volume: 0.45 });
    }

    return;
  }

  const out =
    sound.masterVolumeNode ?? ctx.destination;

  const volume = sound.masterVolumeNode
    ? 1
    : (sound.volume ?? 1);

  const now = ctx.currentTime;

  function tone(
    type,
    from,
    to,
    start,
    duration,
    amplitude
  ) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const at = now + start;

    osc.type = type;

    osc.frequency.setValueAtTime(from, at);

    osc.frequency.exponentialRampToValueAtTime(
      to,
      at + duration
    );

    gain.gain.setValueAtTime(0.001, at);

    gain.gain.linearRampToValueAtTime(
      amplitude * volume,
      at + 0.025
    );

    gain.gain.exponentialRampToValueAtTime(
      0.001,
      at + duration
    );

    osc.connect(gain);
    gain.connect(out);

    osc.onended = () => {
      osc.disconnect();
      gain.disconnect();
    };

    osc.start(at);
    osc.stop(at + duration + 0.01);
  }

  // Щелчок замка.
  tone('triangle', 1250, 410, 0, 0.1, 0.09);

  // Скрип деревянных створок.
  tone('sawtooth', 128, 67, 0.1, 0.72, 0.035);
  tone('triangle', 252, 120, 0.2, 0.55, 0.055);

  // Звук завершения открытия.
  tone('sine', 95, 42, 0.82, 0.15, 0.12);
}

export function withCastleDoor(SceneClass) {
  return class extends SceneClass {
    init(data = {}) {
      if (super.init) super.init(data);

      const chosen = chooseExit(this.level.map);

      if (!chosen) return;

      const { original, target } = chosen;

      const map = this.level.map.map(
        row => [...row]
      );

      // Старый выход становится обычным полом.
      map[original.row][original.col] = '.';

      // Новый выход возле правой стены.
      map[target.row][target.col] = 'E';

      this.level = {
        ...this.level,
        map: map.map(row => row.join('')),
      };

      this.doorCell = target;
    }

    create(...args) {
      this.doorProgress = 0;
      this.doorOpening = false;

      super.create(...args);

      this.exit.setVisible(false);

      const { col, row } = this.doorCell;

      const right =
        this.level.map[row]?.[col + 1] === '#';

      const below =
        this.level.map[row + 1]?.[col] === '#';

      this.doorX =
        this.exit.x + (right ? TILE_SIZE : 0);

      this.doorY =
        this.exit.y +
        (!right && below ? TILE_SIZE : 0);

      // Убираем старую графику портала.
      if (right || below) {
        const floor =
          this.add.graphics().setDepth(1.8);

        rect(
          floor,
          this.exit.x - TILE_SIZE / 2,
          this.exit.y - TILE_SIZE / 2,
          TILE_SIZE,
          TILE_SIZE,
          (row + col) % 2 === 0
            ? 0xdce9f2
            : 0xd1e1ec
        );
      }

      this.doorGraphics =
        this.add.graphics().setDepth(2.7);

      drawDoor(
        this.doorGraphics,
        this.doorX,
        this.doorY,
        0
      );
    }

    checkExit() {
      if (this.collectedStars !== this.totalStars) {
        return super.checkExit();
      }

      if (
        !this.doorOpening &&
        this.doorProgress < 1
      ) {
        this.doorOpening = true;

        playDoorSound(this);
      }

      // Нельзя завершить уровень до открытия двери.
      if (this.doorProgress < 1) {
        return HINT[getLanguage()] ?? HINT.ru;
      }

      return super.checkExit();
    }

    update(time, delta) {
      if (
        !this.finished &&
        !this.pauseRequested &&
        !this.pashalka?.active &&
        this.doorOpening
      ) {
        this.doorProgress = Math.min(
          1,
          this.doorProgress +
          Math.min(delta, 50) / OPEN_TIME
        );

        const p = this.doorProgress;

        const eased = p * p * (3 - 2 * p);

        drawDoor(
          this.doorGraphics,
          this.doorX,
          this.doorY,
          eased
        );

        if (p >= 1) {
          this.doorOpening = false;
        }
      }

      super.update(time, delta);

      if (!this.finished) {
        this.exit.setVisible(false);
      }
    }
  };
}