import { TILE_SIZE } from '../config/level.js';
import { t, getLanguage } from './lang.js';

const MAP_X = 128;
const MAP_Y = 120;
const MAX_BALLS = 5;
const BALL_SPEED = 420;
const BALL_RANGE = 260;
const STUN_TIME = 3000;
const STORAGE_KEY = 'nutcracker-snow:ball-stock-v1';

const TEXT = {
  ru: {
    cover: 'Прячься в сугробах',
    coverInfo: 'Мыши не видят и не ранят. При входе — хруст снега.',
    pickup: 'Открывай скрытые пасхалки',
    throw: 'Прицелься мышью и нажми ЛКМ',
    balls: '5 снежков на все лабиринты. Пополнения нет. Оглушение — 3 секунды.',
  },
  en: {
    cover: 'Hide in snowdrifts',
    coverInfo: 'Mice cannot see or hurt you. Snow crunches as you enter.',
    pickup: 'Discover hidden Easter eggs',
    throw: 'Aim with your mouse and click LMB',
    balls: '5 snowballs for all mazes. No refills. Stun duration — 3 seconds.',
  },
  kk: {
    cover: 'Қар үйіндісіне жасырын',
    coverInfo: 'Тышқандар зиян келтірмейді. Кіргенде қар сықырлайды.',
    pickup: 'Жасырын құпияларды аш',
    throw: 'Тінтуірмен көздеп, сол жақ батырманы бас',
    balls: 'Барлық лабиринтке 5 қар кесегі. Қор толықтырылмайды. Әсері — 3 секунд.',
  },
};

function loadRun() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));

    if (
      saved &&
      Number.isInteger(saved.stock) &&
      saved.stock >= 0 &&
      saved.stock <= MAX_BALLS
    ) {
      return saved;
    }
  } catch {}

  return {
    stock: MAX_BALLS,
    lastLevel: null,
  };
}

let run = loadRun();

function saveRun() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(run));
  } catch {}
}

function resetRun() {
  run = {
    stock: MAX_BALLS,
    lastLevel: null,
  };

  saveRun();
}

function distance(a, b) {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

function getTile(scene, x, y) {
  const col = Math.floor((x - MAP_X) / TILE_SIZE);
  const row = Math.floor((y - MAP_Y) / TILE_SIZE);

  return scene.level.map[row]?.[col];
}

function circle(g, x, y, radius, color, alpha = 1) {
  g.fillStyle(color, alpha);
  g.fillCircle(x, y, radius);
}

function ellipse(g, x, y, w, h, color, alpha = 1) {
  g.fillStyle(color, alpha);
  g.fillEllipse(x, y, w, h);
}

function drawBall(g, x, y, radius = 7) {
  circle(g, x, y, radius + 1, 0x7898ae);
  circle(g, x, y, radius, 0xc5dce9);
  circle(g, x - 2, y - 2, radius * 0.75, 0xf1f8fc);
  circle(g, x - 3, y - 3, radius * 0.3, 0xffffff);
}

function choosePiles(scene) {
  const map = scene.level.map;
  const rows = map.length;
  const cols = map[0].length;
  const candidates = [];

  for (let row = 1; row < rows - 1; row++) {
    for (let col = 1; col < cols - 1; col++) {
      if (map[row][col] !== '.') continue;

      const x = MAP_X + col * TILE_SIZE + TILE_SIZE / 2;
      const y = MAP_Y + row * TILE_SIZE + TILE_SIZE / 2;

      if (
        distance({ x, y }, scene.player) <
        TILE_SIZE * 1.5
      ) continue;

      candidates.push({ x, y, col, row });
    }
  }

  const corners = [
    { col: 1, row: rows - 2 },
    { col: cols - 2, row: 1 },
  ];

  const count = scene.levelIndex === 0 ? 1 : 2;
  const selected = [];

  for (let i = 0; i < count; i++) {
    const corner = corners[i];

    const available = candidates.filter(cell =>
      selected.every(pile =>
        distance(cell, pile) >= TILE_SIZE * 3
      )
    );

    available.sort((a, b) =>
      Math.hypot(
        a.col - corner.col,
        a.row - corner.row
      ) -
      Math.hypot(
        b.col - corner.col,
        b.row - corner.row
      )
    );

    if (available.length) {
      selected.push(available[0]);
    }
  }

  return selected;
}

function drawPile(g, x, y, s = 1) {
  ellipse(g, x, y + 8 * s, 59 * s, 43 * s, 0x91afc0, 0.6);
  ellipse(g, x - 13 * s, y + 2 * s, 31 * s, 34 * s, 0xb9d2e1);
  ellipse(g, x + 12 * s, y + 5 * s, 33 * s, 39 * s, 0xc7dce8);
  ellipse(g, x, y - 7 * s, 36 * s, 35 * s, 0xe1edf4);
  ellipse(g, x - 12 * s, y - 5 * s, 20 * s, 13 * s, 0xf1f7fa);
  ellipse(g, x + 7 * s, y - 15 * s, 19 * s, 9 * s, 0xf7fbfd);
  ellipse(g, x + 17 * s, y + 3 * s, 15 * s, 7 * s, 0xeaf4fa);

  circle(g, x - 21 * s, y + 13 * s, 3 * s, 0xeaf4fa);
  circle(g, x + 23 * s, y + 15 * s, 4 * s, 0xdceaf2);
}

function drawBlizzard(g, x, y) {
  circle(g, x - 12, y - 8, 8, 0xb3cad9);
  circle(g, x - 2, y - 15, 11, 0xdcebf3);
  circle(g, x + 11, y - 10, 9, 0xc7dce8);

  ellipse(g, x, y - 4, 39, 15, 0xc7dce8);

  g.lineStyle(2, 0xa9d7ee);
  g.lineBetween(x - 19, y + 8, x + 13, y + 8);
  g.lineBetween(x + 13, y + 8, x + 19, y + 4);
  g.lineBetween(x - 12, y + 15, x + 20, y + 15);
  g.lineBetween(x - 20, y + 22, x + 5, y + 22);
}

class SnowPlay {
  constructor(scene) {
    this.scene = scene;
    this.piles = choosePiles(scene);

    this.shot = null;
    this.stunned = new Map();
    this.pendingShot = null;
    this.wasHidden = false;

    if (scene.levelIndex === 0 && run.lastLevel > 0) {
      resetRun();
    }

    run.lastLevel = scene.levelIndex;
    saveRun();

    this.pileGraphics = scene.add.graphics().setDepth(1.5);
    this.graphics = scene.add.graphics().setDepth(5);

    this.createPiles();
    this.createInterface();
    this.connectEnemies();
    this.connectInput();
    this.renderInterface();
  }

  blocked() {
    return (
      this.scene.finished ||
      this.scene.pauseRequested ||
      this.scene.pashalka?.active
    );
  }

  playSound(key, volume = 0.4, rate = 1) {
    const scene = this.scene;

    if (
      scene.sound.locked ||
      !scene.cache.audio.exists(key)
    ) return;

    scene.sound.play(key, { volume, rate });
  }

  createPiles() {
    for (const pile of this.piles) {
      drawPile(
        this.pileGraphics,
        pile.x,
        pile.y
      );
    }
  }

  getCurrentPile() {
    const player = this.scene.player;

    return this.piles.find(pile => {
      const dx = (player.x - pile.x) / 28;
      const dy = (player.y - pile.y) / 24;

      return dx * dx + dy * dy <= 1;
    });
  }

  isHidden() {
    return Boolean(this.getCurrentPile());
  }

  createInterface() {
    this.hud = this.scene.add.graphics().setDepth(7);

    this.ballCount = this.scene.add.text(
      1003,
      79,
      '',
      {
        fontFamily: 'Arial',
        fontSize: '21px',
        fontStyle: 'bold',
        color: '#e7f3f9',
      }
    ).setOrigin(0, 0.5).setDepth(8);
  }

  renderInterface() {
    this.hud.clear();

    // Снежки расположены рядом с таймером.
    drawBall(this.hud, 985, 79, 11);

    this.ballCount.setText(`×${run.stock}`);

    this.ballCount.setColor(
      run.stock > 0 ? '#e7f3f9' : '#8393a0'
    );

    this.hud.setAlpha(
      run.stock > 0 ? 1 : 0.35
    );
  }

  connectInput() {
    const scene = this.scene;

    const onPointer = pointer => {
      if (
        this.blocked() ||
        pointer.button !== 0
      ) return;

      const x = pointer.worldX;
      const y = pointer.worldY;

      if (getTile(scene, x, y) === undefined) {
        return;
      }

      this.pendingShot = { x, y };
    };

    const clear = () => {
      this.pendingShot = null;
    };

    scene.input.on('pointerdown', onPointer);
    scene.events.on('pause', clear);

    scene.events.once('shutdown', () => {
      scene.input.off('pointerdown', onPointer);
      scene.events.off('pause', clear);
    });
  }

  connectEnemies() {
    const system = this.scene.enemySystem;

    const originalSee =
      system.canSeePlayer.bind(system);

    const originalMove =
      system.moveEnemy.bind(system);

    const originalTouch =
      system.touchesPlayer.bind(system);

    system.canSeePlayer = (enemy, player) => {
      if (
        this.stunned.has(enemy) ||
        this.isHidden()
      ) return false;

      return originalSee(enemy, player);
    };

    system.moveEnemy = (enemy, delta, player) => {
      if (this.stunned.has(enemy)) return;

      originalMove(enemy, delta, player);
    };

    system.touchesPlayer = player => {
      if (this.isHidden()) return false;

      if (this.stunned.size === 0) {
        return originalTouch(player);
      }

      const enemies = system.enemies;

      system.enemies = enemies.filter(enemy =>
        !this.stunned.has(enemy)
      );

      try {
        return originalTouch(player);
      } finally {
        system.enemies = enemies;
      }
    };
  }

  updateCover() {
    const hidden = this.isHidden();

    if (hidden && !this.wasHidden) {
      this.playSound('deep_step', 0.7, 0.72);

      for (const enemy of this.scene.enemySystem.enemies) {
        enemy.memory = 0;
        enemy.visible = false;
        enemy.lastSeen = null;
      }
    }

    this.wasHidden = hidden;
  }

  throwBall(target) {
    if (
      run.stock <= 0 ||
      this.shot
    ) return;

    const player = this.scene.player;

    const dx = target.x - player.x;
    const dy = target.y - player.y;
    const length = Math.hypot(dx, dy);

    if (length < 12) return;

    this.shot = {
      x: player.x,
      y: player.y,
      vx: dx / length,
      vy: dy / length,
      remaining: BALL_RANGE,
    };

    run.stock--;

    saveRun();
    this.renderInterface();
    this.playSound('throw', 0.5);
  }

  blockedTile(x, y) {
    const scene = this.scene;
    const tile = getTile(scene, x, y);

    if (
      tile === undefined ||
      tile === '#'
    ) return true;

    if (tile === 'A' || tile === 'B') {
      return scene.gates.some(({ object }) => {
        const b = object.getBounds();

        return (
          object.body.enable &&
          x >= b.x &&
          x <= b.x + b.width &&
          y >= b.y &&
          y <= b.y + b.height
        );
      });
    }

    return false;
  }

  stunEnemy(enemy) {
    this.stunned.set(enemy, STUN_TIME);

    enemy.memory = 0;
    enemy.visible = false;
    enemy.lastSeen = null;

    this.playSound('hit', 0.45);
  }

  updateShot(delta) {
    if (!this.shot) return;

    const shot = this.shot;

    let remaining = Math.min(
      BALL_SPEED * delta / 1000,
      shot.remaining
    );

    while (remaining > 0 && this.shot) {
      const step = Math.min(remaining, 6);

      shot.x += shot.vx * step;
      shot.y += shot.vy * step;

      shot.remaining -= step;
      remaining -= step;

      if (this.blockedTile(shot.x, shot.y)) {
        this.playSound('hit', 0.2);
        this.shot = null;
        return;
      }

      const enemy = this.scene.enemySystem.enemies.find(
        enemy => distance(shot, enemy.object) < 24
      );

      if (enemy) {
        this.stunEnemy(enemy);
        this.shot = null;
        return;
      }

      if (shot.remaining <= 0) {
        this.shot = null;
      }
    }
  }

  updateStunned(delta) {
    for (const [enemy, remaining] of this.stunned) {
      const next = remaining - delta;

      if (next <= 0) {
        this.stunned.delete(enemy);
      } else {
        this.stunned.set(enemy, next);
      }
    }
  }

  renderCover(g) {
    if (!this.isHidden()) return;

    const player = this.scene.player;

    ellipse(g, player.x - 14, player.y + 12, 27, 22, 0xc7dce8);
    ellipse(g, player.x + 13, player.y + 13, 29, 21, 0xdcebf3);
    ellipse(g, player.x, player.y + 19, 45, 15, 0xeaf4fa);
    ellipse(g, player.x - 10, player.y + 5, 15, 8, 0xf4f9fc);
    ellipse(g, player.x + 15, player.y + 8, 14, 7, 0xf4f9fc);
  }

  renderShot(g) {
    if (!this.shot) return;

    const s = this.shot;

    for (let i = 1; i <= 3; i++) {
      circle(
        g,
        s.x - s.vx * i * 7,
        s.y - s.vy * i * 7,
        5 - i,
        0xffffff,
        0.5 - i * 0.1
      );
    }

    drawBall(g, s.x, s.y);
  }

  renderStunned(g) {
    for (const [enemy, remaining] of this.stunned) {
      const { x, y } = enemy.object;

      g.lineStyle(2, 0x86c7e4);
      g.strokeCircle(x, y, 22);

      for (let i = 0; i < 3; i++) {
        const angle =
          this.scene.time.now / 200 +
          i * Math.PI * 2 / 3;

        circle(
          g,
          x + Math.cos(angle) * 13,
          y - 23 + Math.sin(angle) * 4,
          3,
          0xe9d5a5
        );
      }

      g.fillStyle(0x192d40);
      g.fillRect(x - 17, y + 19, 34, 5);

      g.fillStyle(0x86c7e4);
      g.fillRect(
        x - 16,
        y + 20,
        32 * remaining / STUN_TIME,
        3
      );
    }
  }

  render() {
    const g = this.graphics;

    g.clear();

    this.renderCover(g);
    this.renderShot(g);
    this.renderStunned(g);
  }

  beforeUpdate(delta) {
    if (this.blocked()) {
      this.pendingShot = null;
      return;
    }

    this.updateCover();
    this.updateStunned(delta);
  }

  afterUpdate(delta) {
    if (this.blocked()) {
      this.pendingShot = null;
      return;
    }

    this.updateCover();

    if (this.pendingShot) {
      this.throwBall(this.pendingShot);
    }

    this.pendingShot = null;

    this.updateShot(delta);
    this.render();
  }
}

export function withSnowPlay(SceneClass) {
  return class extends SceneClass {
    create(...args) {
      super.create(...args);

      this.snowPlay = new SnowPlay(this);
    }

    update(time, delta) {
      this.snowPlay?.beforeUpdate(delta);

      super.update(time, delta);

      this.snowPlay?.afterUpdate(delta);
    }
  };
}

export function withSnowTutorial(SceneClass) {
  return class extends SceneClass {
    createControls() {
      const l = this.labels;
      const s = TEXT[getLanguage()] ?? TEXT.ru;

      this.createPanel(
        64, 156, 558, 348, l.controls
      );

      ['W', 'A', 'S', 'D'].forEach((key, i) => {
        this.createKey(
          112 + i * 42,
          250,
          34,
          key
        );
      });

      this.controlText(
        278, 232, l.movement, l.arrows
      );

      const rows = [
        ['E', l.interaction, s.pickup],
        [l.mouseButton, l.throw, s.throw],
        ['ESC', l.pause, l.pauseInfo],
      ];

      rows.forEach(([key, title, description], i) => {
        const y = 317 + i * 67;

        this.createKey(175, y, 160, key);

        this.controlText(
          278,
          y - 18,
          title,
          description
        );
      });
    }

    createRules() {
      const l = this.labels;
      const s = TEXT[getLanguage()] ?? TEXT.ru;

      this.createPanel(
        658, 156, 558, 348, l.rules
      );

      const rows = [
        ['star', l.stars, l.starsInfo],
        ['blizzard', l.weather, l.weatherInfo],
        ['heart', l.health, l.healthInfo],
        ['pile', s.cover, s.coverInfo],
        ['kz', l.secrets, l.secretsInfo],
        ['record', l.records, l.recordsInfo],
      ];

      rows.forEach(([icon, title, description], i) => {
        const y = 235 + i * 47;

        this.drawRuleIcon(icon, 700, y);

        this.text(
          741,
          y - 17,
          title,
          19,
          '#f1e6d0',
          445
        );

        this.text(
          741,
          y + 6,
          description,
          15,
          '#a6b8bf',
          445
        );
      });
    }

    drawRuleIcon(type, x, y) {
      if (type === 'pile') {
        const g = this.add.graphics().setDepth(3);

        drawPile(g, x, y, 0.65);

        return;
      }

      if (type === 'blizzard') {
        const g = this.add.graphics().setDepth(3);

        drawBlizzard(g, x, y);

        return;
      }

      super.drawRuleIcon(type, x, y);
    }

    createBossGuide() {
      super.createBossGuide();

      const s = TEXT[getLanguage()] ?? TEXT.ru;

      this.text(
        640,
        633,
        s.balls,
        15,
        '#e9d5a5',
        1100,
        true
      ).setOrigin(0.5);
    }

    createNavigation() {
      const label = this.helpOnly
        ? t('select')
        : t('start');

      this.createButton(
        250,
        644,
        370,
        48,
        label,
        () => {
          if (this.helpOnly) {
            this.scene.start('LevelSelectScene');
          } else {
            resetRun();

            this.scene.start('GameScene', {
              levelIndex: 0,
              elapsedMs: 0,
            });
          }
        },
        true
      );

      this.createButton(
        660,
        644,
        370,
        48,
        t('back'),
        () => this.scene.start('MenuScene')
      );
    }
  };
}