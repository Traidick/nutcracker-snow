import { getLanguage } from './lang.js';

const CLOCK_KEY = 'nutcracker:final-clock';

const TEXT = {
  ru: 'Общее время прохождения',
  en: 'Total completion time',
  kk: 'Жалпы өту уақыты',
};

function finite(value) {
  return Number.isFinite(value) && value >= 0;
}

function formatTime(ms) {
  if (!finite(ms)) return '—';

  const totalSeconds = Math.floor(ms / 1000);
  const minutes = String(Math.floor(totalSeconds / 60)).padStart(2, '0');
  const seconds = String(totalSeconds % 60).padStart(2, '0');

  return `${minutes}:${seconds}`;
}

function detectVictory(data) {
  if (typeof data.failed === 'boolean') {
    return !data.failed;
  }

  if (typeof data.victory === 'boolean') return data.victory;
  if (typeof data.success === 'boolean') return data.success;
  if (typeof data.won === 'boolean') return data.won;
  if (typeof data.win === 'boolean') return data.win;

  const result = data.result ?? data.outcome ?? data.mode;

  if (['victory', 'win', 'won', 'success'].includes(result)) {
    return true;
  }

  if (['defeat', 'lose', 'loss', 'failed'].includes(result)) {
    return false;
  }

  return undefined;
}

function readBossHealth(scene) {
  const values = [
    scene.kingHealth,
    scene.bossHealth,
    scene.kingHp,
    scene.bossHp,
    scene.kingHP,
    scene.bossHP,
    scene.king?.health,
    scene.boss?.health,
  ];

  return values.find(Number.isFinite);
}

function polygon(graphics, points, color, alpha = 1) {
  graphics.fillStyle(color, alpha);
  graphics.fillPoints(
    points.map(([x, y]) => ({ x, y })),
    true
  );
}

function createCandy(scene, x, y, scale = 1) {
  const g = scene.add.graphics();
  g.setPosition(x, y);
  g.setScale(scale);

  // Левый фантик
  polygon(g, [
    [-28, 0],
    [-42, -10],
    [-38, 0],
    [-42, 10],
  ], 0xf4eee5);

  polygon(g, [
    [-26, -4],
    [-38, -12],
    [-35, -4],
  ], 0xc8444f);

  polygon(g, [
    [-26, 4],
    [-38, 12],
    [-35, 4],
  ], 0xc8444f);

  // Правый фантик
  polygon(g, [
    [28, 0],
    [42, -10],
    [38, 0],
    [42, 10],
  ], 0xf4eee5);

  polygon(g, [
    [26, -4],
    [38, -12],
    [35, -4],
  ], 0xc8444f);

  polygon(g, [
    [26, 4],
    [38, 12],
    [35, 4],
  ], 0xc8444f);

  // Основа конфеты
  g.fillStyle(0xf8f3eb, 1);
  g.fillCircle(0, 0, 14);

  g.lineStyle(2, 0xb93c46, 1);
  g.strokeCircle(0, 0, 14);

  // Красные закрученные секции
  polygon(g, [
    [0, 0],
    [2, -12],
    [10, -5],
    [4, -2],
  ], 0xc8444f);

  polygon(g, [
    [0, 0],
    [12, 2],
    [5, 10],
    [2, 4],
  ], 0xc8444f);

  polygon(g, [
    [0, 0],
    [-2, 12],
    [-10, 5],
    [-4, 2],
  ], 0xc8444f);

  polygon(g, [
    [0, 0],
    [-12, -2],
    [-5, -10],
    [-2, -4],
  ], 0xc8444f);

  // Центр
  g.fillStyle(0xf1ddd6, 1);
  g.fillCircle(0, 0, 3);

  return g;
}

export function withBossFinalTime(SceneClass) {
  return class extends SceneClass {
    init(data = {}) {
      if (super.init) {
        super.init(data);
      }

      this.finalClock = {
        ms: finite(data.elapsedMs) ? data.elapsedMs : 0,
        won: false,
      };

      this.registry.set(CLOCK_KEY, this.finalClock);
    }

    create(...args) {
      if (super.create) {
        super.create(...args);
      }

      this.events.once('shutdown', () => {
        this.captureFinalTime();
      });
    }

    captureFinalTime() {
      const hp = readBossHealth(this);

      if (Number.isFinite(hp) && hp <= 0) {
        this.finalClock.won = true;
      }
    }

    update(time, delta) {
      if (
        !this.finalClock.won &&
        !this.finished &&
        !this.pauseRequested &&
        finite(delta)
      ) {
        this.finalClock.ms += delta;
      }

      if (super.update) {
        super.update(time, delta);
      }

      this.captureFinalTime();
    }
  };
}

export function withEndingFinalTime(SceneClass) {
  return class extends SceneClass {
    init(data = {}) {
      const savedClock = this.registry.get(CLOCK_KEY);
      const victory = detectVictory(data);

      this.finalVictory =
        victory ?? savedClock?.won ?? false;

      this.finalElapsedMs =
        savedClock?.ms ?? data.elapsedMs ?? 0;

      if (super.init) {
        super.init(data);
      }
    }

    create(...args) {
      if (super.create) {
        super.create(...args);
      }

      if (this.finalVictory) {
        this.createFinalTimePanel();
      }
    }

    createFinalTimePanel() {
      const label = TEXT[getLanguage()] ?? TEXT.ru;
      const value = formatTime(this.finalElapsedMs);

      const panel = this.add.container(640, 665).setDepth(1000).setAlpha(0);

      const shadow = this.add.rectangle(
        4,
        5,
        520,
        70,
        0x0b1723,
        0.45
      );

      const background = this.add.rectangle(
        0,
        0,
        520,
        70,
        0x15293e,
        0.96
      ).setStrokeStyle(2, 0xcaa96b);

      const leftCandy = createCandy(this, -220, 0, 0.72);
      const rightCandy = createCandy(this, 220, 0, 0.72);

      const title = this.add.text(0, -18, label, {
        fontFamily: 'Georgia',
        fontSize: '17px',
        color: '#dbe6ec',
      }).setOrigin(0.5);

      const timer = this.add.text(0, 12, value, {
        fontFamily: 'Georgia',
        fontSize: '30px',
        fontStyle: 'bold',
        color: '#e9d5a5',
      }).setOrigin(0.5);

      panel.add([
        shadow,
        background,
        leftCandy,
        rightCandy,
        title,
        timer,
      ]);

      this.tweens.add({
        targets: panel,
        alpha: 1,
        duration: 700,
        delay: 350,
        ease: 'Sine.easeOut',
      });
    }
  };
}