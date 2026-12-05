import Phaser from 'phaser';
import { LEVELS } from '../config/level.js';
import { completeLevel } from '../systems/Progress.js';
import { calculateScore, saveRecord, getTotalScore } from '../systems/ScoreSystem.js';
import { getLanguage } from '../systems/lang.js';

const WIDTH = 1280;
const HEIGHT = 720;

const TEXT = {
  ru: {
    win: 'УРОВЕНЬ ПРОЙДЕН!',
    lose: 'ПОРАЖЕНИЕ',
    loseInfo: 'Мыши остановили Щелкунчика.',
    hint: 'Прячься в сугробах и экономь снежки.',
    stars: 'Собранные звёзды',
    lives: 'Оставшиеся жизни',
    complete: 'Завершение уровня',
    bonus: 'Бонус времени',
    total: 'ИТОГО',
    time: 'Время уровня',
    score: 'Общий счёт',
    next: 'СЛЕДУЮЩИЙ УРОВЕНЬ',
    boss: 'К МЫШИНОМУ КОРОЛЮ',
    retry: 'ПОВТОРИТЬ УРОВЕНЬ',
    levels: 'ВЫБОР УРОВНЯ',
    menu: 'ГЛАВНОЕ МЕНЮ',
  },
  en: {
    win: 'LEVEL COMPLETE!',
    lose: 'DEFEAT',
    loseInfo: 'The mice stopped the Nutcracker.',
    hint: 'Hide in snowdrifts and save your snowballs.',
    stars: 'Collected stars',
    lives: 'Lives remaining',
    complete: 'Level completion',
    bonus: 'Time bonus',
    total: 'TOTAL',
    time: 'Level time',
    score: 'Total score',
    next: 'NEXT LEVEL',
    boss: 'FACE THE MOUSE KING',
    retry: 'RETRY LEVEL',
    levels: 'LEVEL SELECT',
    menu: 'MAIN MENU',
  },
  kk: {
    win: 'ДЕҢГЕЙ АЯҚТАЛДЫ!',
    lose: 'ЖЕҢІЛІС',
    loseInfo: 'Тышқандар Щелкунчикті тоқтатты.',
    hint: 'Қар үйіндісіне жасырын және қар кесектерін үнемде.',
    stars: 'Жиналған жұлдыздар',
    lives: 'Қалған өмірлер',
    complete: 'Деңгейді аяқтау',
    bonus: 'Уақыт бонусы',
    total: 'ЖАЛПЫ',
    time: 'Деңгей уақыты',
    score: 'Жалпы ұпай',
    next: 'КЕЛЕСІ ДЕҢГЕЙ',
    boss: 'ТЫШҚАНДАР ПАТШАСЫНА',
    retry: 'ҚАЙТА ОЙНАУ',
    levels: 'ДЕҢГЕЙ ТАҢДАУ',
    menu: 'БАСТЫ МӘЗІР',
  },
};

function polygon(g, points, color, alpha = 1) {
  g.fillStyle(color, alpha);
  g.fillPoints(points.map(([x, y]) => ({ x, y })), true);
}

function formatTime(seconds) {
  if (!Number.isFinite(seconds)) return '—';
  const total = Math.max(0, Math.floor(seconds));
  const minutes = Math.floor(total / 60);
  const remaining = String(total % 60).padStart(2, '0');
  return `${minutes}:${remaining}`;
}

function number(...values) {
  return values.find(value =>
    typeof value === 'number' && Number.isFinite(value)
  );
}

export default class ResultScene extends Phaser.Scene {
  constructor() {
    super('ResultScene');
  }

  init(data = {}) {
    this.labels = TEXT[getLanguage()] ?? TEXT.ru;
    this.failed = typeof data.failed === 'boolean'
      ? data.failed
      : !(data.victory ?? data.success ?? data.won ?? false);

    this.victory = !this.failed;
    this.levelIndex = data.levelIndex ?? 0;
    this.elapsedMs = number(data.elapsedMs) ?? 0;
    this.isLastLevel = this.levelIndex === LEVELS.length - 1;

    this.levelName = data.levelName ?? data.levelTitle ??
      data.name ?? LEVELS[this.levelIndex]?.name ?? '';

    this.stars = number(
      data.stars,
      data.collectedStars,
      data.starsCollected
    );

    this.health = number(
      data.health,
      data.remainingHealth,
      data.remainingLives,
      data.lives
    );

    this.levelElapsedMs = number(
      data.levelElapsedMs,
      data.levelTimeMs,
      Number.isFinite(data.levelTime)
        ? data.levelTime * 1000 : undefined,
      Number.isFinite(data.elapsedSeconds)
        ? data.elapsedSeconds * 1000 : undefined
    );

    this.levelTime = Number.isFinite(this.levelElapsedMs)
      ? this.levelElapsedMs / 1000
      : undefined;

    this.result = null;
    this.newRecord = false;
    this.totalScore = getTotalScore();

    this.nextScene = data.nextScene;
    this.nextData = data.nextData;
    this.retryScene = data.retryScene ?? 'GameScene';
    this.retryData = data.retryData;
    this.goBossNext = data.goBossNext ?? false;

    if (!this.failed) {
      this.prepareScore(data);
    }
  }

  prepareScore(data) {
    const valid = [
      this.stars,
      this.health,
      this.levelElapsedMs,
    ].every(value => Number.isFinite(value) && value >= 0);

    if (valid) {
      this.result = calculateScore(
        this.stars,
        this.health,
        this.levelElapsedMs
      );
      return;
    }

    const score = data.breakdown ?? data.scoreBreakdown ??
      (typeof data.score === 'object' ? data.score : null) ?? {};

    const starPoints = number(
      score.starPoints,
      data.starPoints,
      data.starScore,
      score.stars
    );

    const healthPoints = number(
      score.healthPoints,
      data.healthPoints,
      data.livesScore,
      score.lives
    );

    const completionPoints = number(
      score.completionPoints,
      data.completionPoints,
      data.completeScore,
      score.complete
    );

    const timePoints = number(
      score.timePoints,
      data.timePoints,
      data.timeBonus,
      score.timeBonus
    );

    const parts = [
      starPoints,
      healthPoints,
      completionPoints,
      timePoints,
    ];

    if (parts.every(Number.isFinite)) {
      this.result = {
        starPoints,
        healthPoints,
        completionPoints,
        timePoints,
        total: parts.reduce((sum, value) => sum + value, 0),
      };
      return;
    }

    console.warn('ResultScene: отсутствуют данные уровня', data);
  }

  create() {
    this.snowflakes = [];
    this.accent = this.failed ? 0xb66a73 : 0xcaa96b;
    this.accentDark = this.failed ? 0x65333e : 0x8b6c3b;
    this.accentText = this.failed ? '#e1b2b6' : '#e9d5a5';

    if (!this.failed) {
      if (!this.isLastLevel) {
        completeLevel(this.levelIndex);
      }

      if (
        Number.isFinite(this.result?.total) &&
        Number.isFinite(this.levelElapsedMs)
      ) {
        this.newRecord = saveRecord(
          this.levelIndex,
          this.result.total,
          this.levelElapsedMs
        );
      }
    }

    this.totalScore = getTotalScore();

    this.drawBackground();
    this.createSnow();
    this.createEmblem();
    this.createHeader();
    this.createResultPanel();
    this.createNavigation();
    this.cameras.main.fadeIn(450);
  }

  drawBackground() {
    this.cameras.main.setBackgroundColor(
      this.failed ? '#172233' : '#15293e'
    );

    const g = this.add.graphics();
    const colors = this.failed
      ? [0x0f1826, 0x172537, 0x223347]
      : [0x102237, 0x1c344b, 0x35536a];

    colors.forEach((color, i) => {
      g.fillStyle(color);
      g.fillRect(0, i * 240, WIDTH, 240);
    });

    for (let i = 8; i > 0; i--) {
      g.fillStyle(this.accent, 0.018);
      g.fillCircle(640, 120, 50 + i * 25);
    }

    const snow = [];

    for (let x = 0; x <= WIDTH; x += 16) {
      snow.push({
        x,
        y: 630 + Math.sin(x / 140) * 24,
      });
    }

    snow.push({ x: WIDTH, y: HEIGHT }, { x: 0, y: HEIGHT });

    g.fillStyle(this.failed ? 0x7f95a7 : 0xa8bfcc);
    g.fillPoints(snow, true);

    g.lineStyle(2, this.accent, 0.7);
    g.strokeRect(18, 18, 1244, 684);

    for (const [x, y, dx, dy] of [
      [18, 18, 1, 1],
      [1262, 18, -1, 1],
      [18, 702, 1, -1],
      [1262, 702, -1, -1],
    ]) {
      polygon(g, [
        [x, y],
        [x + 25 * dx, y],
        [x, y + 25 * dy],
      ], this.accent);
    }
  }

  createSnow() {
    const count = this.failed ? 120 : 90;

    for (let i = 0; i < count; i++) {
      const object = this.add.circle(
        Phaser.Math.Between(0, WIDTH),
        Phaser.Math.Between(0, HEIGHT),
        Phaser.Math.FloatBetween(1, 3),
        this.failed ? 0xe7f2f8 : 0xfff4d8,
        Phaser.Math.FloatBetween(0.2, 0.65)
      ).setDepth(1);

      this.snowflakes.push({
        object,
        speed: Phaser.Math.Between(25, 70),
        drift: Phaser.Math.Between(5, 30),
      });
    }
  }

  createEmblem() {
    if (!this.failed) {
      for (let i = 0; i < 3; i++) {
        const x = 568 + i * 72;
        const y = i === 1 ? 64 : 79;
        const radius = i === 1 ? 32 : 22;

        const star = this.add.star(
          x, y, 5, radius * 0.45, radius, 0xe9d5a5
        ).setStrokeStyle(2, 0x8b6c3b).setDepth(3);

        star.setScale(0.1);
        star.setAlpha(0);

        this.tweens.add({
          targets: star,
          scaleX: 1,
          scaleY: 1,
          alpha: 1,
          duration: 400,
          delay: i * 120,
          ease: 'Sine.easeOut',
        });
      }
      return;
    }

    const g = this.add.graphics().setDepth(3);

    polygon(g, [
      [640, 31], [678, 47], [673, 83],
      [640, 105], [607, 83], [602, 47],
    ], 0xb66a73);

    polygon(g, [
      [640, 38], [670, 51], [665, 79],
      [640, 97], [615, 79], [610, 51],
    ], 0x482d3b);

    g.lineStyle(4, 0xe1b2b6);
    g.lineBetween(643, 38, 631, 57);
    g.lineBetween(631, 57, 649, 70);
    g.lineBetween(649, 70, 636, 97);
  }

  createHeader() {
    const l = this.labels;
    const g = this.add.graphics().setDepth(4);

    this.drawPlaque(g, 265, 112, 750, 65, 0x15293e);

    this.text(
      640, 144,
      this.failed ? l.lose : l.win,
      42, this.accentText, 660, true
    );

    let name = this.levelName;

    if (name && typeof name === 'object') {
      name = name[getLanguage()] ?? name.ru ?? '';
    }

    this.text(640, 198, String(name), 21, '#dbe6ec', 900);
  }

  createResultPanel() {
    const g = this.add.graphics().setDepth(4);

    g.fillStyle(0x101d2b, 0.45);
    g.fillRoundedRect(286, 229, 720, 310, 6);

    g.fillStyle(this.failed ? 0x243244 : 0x21384f);
    g.fillRoundedRect(280, 222, 720, 310, 6);

    g.lineStyle(2, this.accentDark);
    g.strokeRoundedRect(280, 222, 720, 310, 6);

    if (this.failed) {
      this.createDefeatPanel(g);
    } else {
      this.createVictoryPanel(g);
    }
  }

  createVictoryPanel(g) {
    const l = this.labels;
    const result = this.result ?? {};

    const rows = [
      [l.stars, result.starPoints],
      [l.lives, result.healthPoints],
      [l.complete, result.completionPoints],
      [l.bonus, result.timePoints],
    ];

    rows.forEach(([label, value], i) => {
      const y = 256 + i * 39;

      g.fillStyle(this.accent, 0.85);
      g.fillCircle(314, y, 4);

      this.text(
        336, y, label,
        22, '#dbe6ec', 490
      ).setOrigin(0, 0.5);

      this.text(
        964, y,
        Number.isFinite(value) ? `+${value}` : '—',
        23, '#9fdbc4', 150, true
      ).setOrigin(1, 0.5);
    });

    g.lineStyle(1, this.accentDark);
    g.lineBetween(310, 398, 970, 398);

    this.text(
      640, 432,
      `${l.total}: ${result.total ?? '—'}`,
      32, '#e9d5a5', 650, true
    );

    this.text(
      640, 474,
      `${l.time}: ${formatTime(this.levelTime)}`,
      20, '#9fdbc4', 650
    );

    this.text(
      640, 508,
      `${l.score}: ${this.totalScore}`,
      19, '#dbe6ec', 650
    );
  }

  createDefeatPanel(g) {
    const l = this.labels;

    for (let i = 0; i < 3; i++) {
      const x = 592 + i * 48;
      const y = 259;

      g.fillStyle(0x59333d);
      g.fillCircle(x - 7, y - 5, 10);
      g.fillCircle(x + 7, y - 5, 10);
      g.fillTriangle(
        x - 17, y - 2,
        x + 17, y - 2,
        x, y + 18
      );

      g.lineStyle(2, 0xb66a73);
      g.lineBetween(x - 10, y - 13, x + 10, y + 12);
    }

    this.text(
      640, 308, l.loseInfo,
      24, '#ecd8da', 650, true
    );

    this.text(
      640, 347, l.hint,
      19, '#b9c7cf', 650
    );

    g.lineStyle(1, this.accentDark);
    g.lineBetween(320, 380, 960, 380);

    this.text(
      640, 417,
      `${l.time}: ${formatTime(this.levelTime)}`,
      23, '#dbe6ec', 650
    );

    this.text(
      640, 459,
      `${l.score}: ${this.totalScore}`,
      24, '#e1b2b6', 650, true
    );

    this.text(
      640, 501,
      `${l.complete}: +0`,
      18, '#b9c7cf', 650
    );
  }

  createNavigation() {
    const l = this.labels;
    const bossNext = this.isLastLevel || this.goBossNext;

    const label = this.failed
      ? l.retry
      : bossNext ? l.boss : l.next;

    this.createButton(405, 551, 470, 58, label, () => {
      if (this.failed) {
        this.handleRetry();
      } else {
        this.handleNext();
      }
    }, true);

    this.createButton(255, 630, 370, 49, l.levels, () => {
      this.scene.start('LevelSelectScene');
    });

    this.createButton(655, 630, 370, 49, l.menu, () => {
      this.scene.start('MenuScene');
    });
  }

  drawPlaque(g, x, y, w, h, color) {
    const shape = (inset, fill) => {
      polygon(g, [
        [x + 15 + inset, y + inset],
        [x + w - 15 - inset, y + inset],
        [x + w - inset, y + h / 2],
        [x + w - 15 - inset, y + h - inset],
        [x + 15 + inset, y + h - inset],
        [x + inset, y + h / 2],
      ], fill);
    };

    shape(0, this.accentDark);
    shape(2, this.accent);
    shape(5, color);
  }

  createButton(x, y, w, h, label, action, primary = false) {
    const g = this.add.graphics().setDepth(5);

    const fill = this.failed
      ? primary ? 0x65333e : 0x283547
      : primary ? 0x335d7a : 0x1f3f5b;

    const hover = this.failed ? 0x854650 : 0x416c87;

    const draw = active => {
      g.clear();
      this.drawPlaque(g, x, y, w, h, active ? hover : fill);

      for (const px of [x + 19, x + w - 19]) {
        polygon(g, [
          [px, y + h / 2 - 7],
          [px + 6, y + h / 2],
          [px, y + h / 2 + 7],
          [px - 6, y + h / 2],
        ], this.accent);
      }
    };

    draw(false);

    const text = this.text(
      x + w / 2, y + h / 2,
      label, 23, '#f1e6d0', w - 65, true
    );

    const scale = text.scaleX;

    const hit = this.add.rectangle(
      x + w / 2, y + h / 2,
      w, h, 0x000000, 0.001
    ).setDepth(8).setInteractive({
      useHandCursor: true,
    });

    hit.on('pointerover', () => {
      draw(true);
      text.setScale(scale * 1.025);
    });

    hit.on('pointerout', () => {
      draw(false);
      text.setScale(scale);
    });

    hit.once('pointerdown', action);
  }

  text(x, y, value, size, color, maxWidth, bold = false) {
    const object = this.add.text(x, y, value, {
      fontFamily: bold ? 'Georgia' : 'Arial',
      fontSize: `${size}px`,
      fontStyle: bold ? 'bold' : 'normal',
      color,
    }).setOrigin(0.5).setDepth(6);

    if (object.width > maxWidth) {
      object.setScale(maxWidth / object.width);
    }

    return object;
  }

  handleNext() {
    if (this.failed) return;

    if (this.nextScene) {
      this.scene.start(this.nextScene, {
        ...this.nextData,
        elapsedMs: this.elapsedMs,
      });
      return;
    }

    // Передаём накопленное время в финальную битву.
    if (this.isLastLevel || this.goBossNext) {
      this.scene.start('BossScene', {
        levelIndex: this.levelIndex,
        elapsedMs: this.elapsedMs,
        totalScore: this.totalScore,
      });
      return;
    }

    this.scene.start('GameScene', {
      levelIndex: this.levelIndex + 1,
      elapsedMs: this.elapsedMs,
    });
  }

  handleRetry() {
    this.scene.start(this.retryScene, {
      levelIndex: this.levelIndex,
      totalScore: this.totalScore,
      ...this.retryData,
      elapsedMs: this.elapsedMs,
    });
  }

  update(time, delta) {
    const dt = Math.min(delta, 50) / 1000;
    const wind = this.failed ? 52 : 18;

    for (const flake of this.snowflakes) {
      flake.object.y += flake.speed * dt;
      flake.object.x += (
        flake.drift + wind + Math.sin(time / 900) * 9
      ) * dt;

      if (flake.object.y > HEIGHT + 10) {
        flake.object.y = -10;
        flake.object.x = Phaser.Math.Between(0, WIDTH);
      }

      if (flake.object.x > WIDTH + 10) {
        flake.object.x = -10;
      }
    }
  }
}