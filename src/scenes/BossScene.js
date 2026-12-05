import Phaser from 'phaser';
import { bt } from '../systems/boss.js';
import { getLanguage } from '../systems/lang.js';

const PLAYER_SPEED = 230;
const PLAYER_HEALTH = 3;
const KING_HEALTH = 5;
const THROW_SPEED = 1250;
const KING_HIT_RADIUS = 54;
const PICKUP_DISTANCE = 58;

const THROW_TEXT = {
  ru: {
    aim: 'Наведи курсор на короля и нажми ЛКМ.',
    controls: 'WASD / стрелки — движение  |  E — подбор и освобождение  |  ЛКМ — бросок  |  ESC — пауза',
  },
  en: {
    aim: 'Aim at the King and click LMB.',
    controls: 'WASD / arrows — move  |  E — pick up / escape  |  LMB — throw  |  ESC — pause',
  },
  kk: {
    aim: 'Патшаны көздеп, тінтуірдің сол жақ батырмасын бас.',
    controls: 'WASD / бағыттау пернелері — қозғалу  |  E — алу / босану  |  ТСТ — лақтыру  |  ESC — үзіліс',
  },
};

const throwText = () => THROW_TEXT[getLanguage()] ?? THROW_TEXT.ru;

const ARENA = {
  left: 100,
  right: 1180,
  top: 140,
  bottom: 610,
};

const clamp = (value, min, max) =>
  Math.max(min, Math.min(max, value));

const distance = (a, b) =>
  Math.hypot(a.x - b.x, a.y - b.y);

export function drawNutcracker(g, x, y, fallen = false) {
  g.fillStyle(0x405870, 0.22);
  g.fillEllipse(x, y + 21, 43, 13);

  if (fallen) {
    g.fillStyle(0xa83f3c);
    g.fillRoundedRect(x - 16, y - 14, 39, 28, 3);
    g.fillStyle(0xe9dab3);
    g.fillRect(x - 32, y - 12, 18, 24);
    g.fillStyle(0x25394f);
    g.fillRect(x - 40, y - 15, 10, 30);
    return;
  }

  g.fillStyle(0x25394f);
  g.fillRect(x - 12, y + 13, 9, 15);
  g.fillRect(x + 3, y + 13, 9, 15);
  g.fillStyle(0xa83f3c);
  g.fillRoundedRect(x - 17, y - 17, 34, 34, 3);
  g.fillStyle(0xe9dab3);
  g.fillRect(x - 13, y - 33, 26, 18);
  g.fillStyle(0x25394f);
  g.fillRect(x - 17, y - 48, 34, 16);
  g.fillStyle(0xc9ae72);
  g.fillRect(x - 17, y - 36, 34, 4);
  g.fillRect(x - 17, y + 1, 34, 5);
  g.fillCircle(x, y - 9, 3);
  g.fillCircle(x, y + 11, 3);
  g.fillStyle(0x25394f);
  g.fillCircle(x - 6, y - 25, 2);
  g.fillCircle(x + 6, y - 25, 2);
}

export function drawKing(g, x, y, vulnerable = false) {
  g.fillStyle(0x405870, 0.25);
  g.fillEllipse(x, y + 29, 80, 20);
  g.fillStyle(0x75394a);
  g.fillTriangle(x - 22, y - 19, x - 43, y + 28, x + 43, y + 28);
  g.fillTriangle(x + 22, y - 19, x - 43, y + 28, x + 43, y + 28);
  g.fillStyle(0x73818e);
  g.fillEllipse(x, y + 5, 48, 59);
  g.fillCircle(x - 24, y - 42, 13);
  g.fillCircle(x + 24, y - 42, 13);
  g.fillStyle(0xb48b91);
  g.fillCircle(x - 24, y - 42, 7);
  g.fillCircle(x + 24, y - 42, 7);
  g.fillStyle(0x929da7);
  g.fillCircle(x, y - 29, 29);
  g.fillStyle(0xc9ae72);
  g.fillRect(x - 24, y - 58, 48, 12);

  for (let i = 0; i < 3; i++) {
    const cx = x - 16 + i * 16;
    g.fillTriangle(cx - 8, y - 58, cx, y - 76, cx + 8, y - 58);
  }

  g.fillStyle(0x25394f);
  g.fillCircle(x - 10, y - 32, 4);
  g.fillCircle(x + 10, y - 32, 4);
  g.fillCircle(x, y - 16, 5);

  if (vulnerable) {
    g.lineStyle(3, 0xc9ae72, 0.9);
    g.strokeCircle(x, y - 10, 49);
  }
}

export default class BossScene extends Phaser.Scene {
  constructor() {
    super('BossScene');
  }

  init(data = {}) {
    this.checkpoint = {
      levelIndex: data.levelIndex ?? 4,
      elapsedMs: data.elapsedMs ?? 0,
      levelElapsedMs: data.levelElapsedMs ?? 0,
      stars: data.stars ?? 0,
      health: data.health ?? 3,
    };
  }

  create() {
    this.finished = false;
    this.fightElapsed = 0;
    this.health = PLAYER_HEALTH;
    this.kingHealth = KING_HEALTH;
    this.player = { x: 230, y: 370 };
    this.king = { x: 1060, y: 365 };

    this.state = 'wait';
    this.stateTime = 1000;
    this.invulnerable = 0;
    this.warning = null;
    this.enemyShot = null;
    this.playerShot = null;
    this.groundBall = null;
    this.hasBall = false;

    // Совместимость с существующими модулями атак.
    this.charging = false;
    this.charge = 0;

    this.notice = '';
    this.noticeTime = 0;
    this.cameras.main.setBackgroundColor('#101e30');
    this.cameras.main.fadeIn(450);

    this.createArena();
    this.createInterface();

    this.actors = this.add.graphics().setDepth(2);
    this.cursors = this.input.keyboard.createCursorKeys();
    this.keys = this.input.keyboard.addKeys('W,A,S,D,E,ESC');

    this.bindPointer();
  }

  bindPointer() {
    this.onPointerDown = pointer => {
      if (
        this.finished ||
        this.pauseRequested ||
        this.trap ||
        pointer.button !== 0 ||
        !this.hasBall ||
        this.playerShot
      ) return;

      this.throwSnowball(pointer);
    };

    this.input.on('pointerdown', this.onPointerDown);

    this.events.once('shutdown', () => {
      this.input.off('pointerdown', this.onPointerDown);
    });
  }

  createArena() {
    this.add.rectangle(640, 375, 1120, 510, 0x405870)
      .setStrokeStyle(3, 0x25394f);

    const graphics = this.add.graphics();

    for (let y = ARENA.top; y < ARENA.bottom; y += 40) {
      for (let x = ARENA.left; x < ARENA.right; x += 40) {
        const column = (x - ARENA.left) / 40;
        const row = (y - ARENA.top) / 40;

        graphics.fillStyle(
          (column + row) % 2 === 0 ? 0xdce9f2 : 0xd1e1ec
        );

        graphics.fillRect(
          x,
          y,
          Math.min(40, ARENA.right - x),
          Math.min(40, ARENA.bottom - y)
        );
      }
    }

    this.add.rectangle(1180, 375, 38, 115, 0x25394f)
      .setStrokeStyle(3, 0xc9ae72);

    for (const x of [110, 1170]) {
      this.add.rectangle(x, 150, 24, 24, 0xc9ae72);
    }
  }

  createInterface() {
    const style = {
      fontFamily: 'Arial',
      fontSize: '21px',
      color: '#dceeff',
    };

    this.add.text(640, 30, bt('arena'), {
      ...style,
      fontFamily: 'Georgia',
      fontSize: '31px',
      fontStyle: 'bold',
      color: '#e4c68b',
    }).setOrigin(0.5);

    this.add.text(100, 70, bt('player'), style);
    this.add.text(1180, 70, bt('boss'), style).setOrigin(1, 0);
    this.hud = this.add.graphics().setDepth(3);

    this.statusText = this.add.text(640, 95, '', {
      ...style,
      fontSize: '19px',
      color: '#e4c68b',
    }).setOrigin(0.5);

    this.hint = this.add.text(640, 637, '', {
      ...style,
      align: 'center',
      wordWrap: { width: 1100 },
    }).setOrigin(0.5);

    this.powerText = this.add.text(640, 662, '', {
      ...style,
      fontSize: '17px',
      color: '#e4c68b',
    }).setOrigin(0.5);

    this.add.text(640, 688, throwText().controls, {
      ...style,
      fontSize: '16px',
    }).setOrigin(0.5);
  }

  movePlayer(delta) {
    const left = this.cursors.left.isDown || this.keys.A.isDown;
    const right = this.cursors.right.isDown || this.keys.D.isDown;
    const up = this.cursors.up.isDown || this.keys.W.isDown;
    const down = this.cursors.down.isDown || this.keys.S.isDown;

    let dx = Number(right) - Number(left);
    let dy = Number(down) - Number(up);

    const length = Math.hypot(dx, dy);
    if (length === 0) return;

    dx /= length;
    dy /= length;

    const step = PLAYER_SPEED * delta / 1000;

    this.player.x = clamp(
      this.player.x + dx * step,
      ARENA.left + 22,
      995
    );

    this.player.y = clamp(
      this.player.y + dy * step,
      ARENA.top + 50,
      ARENA.bottom - 28
    );
  }

  get phaseTwo() {
    return this.kingHealth <= 2;
  }

  get vulnerable() {
    return this.state === 'recover';
  }

  updateKing(delta) {
    if (!this.vulnerable) {
      const speed = this.phaseTwo ? 145 : 100;
      const targetY = 375 + Math.sin(this.fightElapsed / 1150) * 145;
      const difference = targetY - this.king.y;

      this.king.y += clamp(
        difference,
        -speed * delta / 1000,
        speed * delta / 1000
      );
    }

    this.stateTime -= delta;
    if (this.stateTime > 0) return;

    switch (this.state) {
      case 'wait':
        this.state = 'windup';
        this.stateTime = this.phaseTwo ? 800 : 1100;

        this.warning = {
          x: this.player.x,
          y: this.player.y,
        };
        break;

      case 'windup':
        this.launchKingSnowball();
        this.state = 'recover';
        this.stateTime = this.phaseTwo ? 4400 : 5800;
        break;

      case 'recover':
        this.state = 'wait';
        this.stateTime = this.phaseTwo ? 650 : 1000;
        break;
    }
  }

  createShot(start, target, duration) {
    return {
      start: { ...start },
      target: { ...target },
      duration,
      elapsed: 0,
    };
  }

  launchKingSnowball() {
    if (!this.warning) return;

    this.enemyShot = this.createShot(
      { x: this.king.x, y: this.king.y },
      this.warning,
      this.phaseTwo ? 650 : 850
    );

    this.warning = null;
  }

  updateEnemyShot(delta) {
    if (!this.enemyShot) return;

    const shot = this.enemyShot;
    shot.elapsed += delta;

    if (shot.elapsed < shot.duration) return;

    this.enemyShot = null;

    if (distance(this.player, shot.target) < 43) {
      this.damagePlayer();
    } else {
      this.groundBall = { ...shot.target };
    }
  }

  damagePlayer() {
    if (this.invulnerable > 0) return;

    this.health--;
    this.invulnerable = 1000;
    this.cameras.main.shake(120, 0.004);

    if (this.health <= 0) {
      this.finishBattle(false);
    }
  }

  pickupSnowball() {
    if (!this.groundBall || this.hasBall) return;

    if (distance(this.player, this.groundBall) > PICKUP_DISTANCE) {
      return;
    }

    this.groundBall = null;
    this.hasBall = true;
  }

  getThrowTarget(pointer) {
    const dx = pointer.x - this.player.x;
    const dy = pointer.y - this.player.y;
    const length = Math.hypot(dx, dy);

    if (length < 1) return { ...this.player };

    const ux = dx / length;
    const uy = dy / length;

    const tx = ux > 0
      ? (ARENA.right - this.player.x) / ux
      : ux < 0
        ? (ARENA.left - this.player.x) / ux
        : Infinity;

    const ty = uy > 0
      ? (ARENA.bottom - this.player.y) / uy
      : uy < 0
        ? (ARENA.top - this.player.y) / uy
        : Infinity;

    const range = Math.min(tx, ty);

    return {
      x: this.player.x + ux * range,
      y: this.player.y + uy * range,
    };
  }

  throwSnowball(pointer) {
    this.charging = false;
    this.charge = 0;

    if (
      !this.hasBall ||
      this.finished ||
      this.pauseRequested ||
      this.trap ||
      this.playerShot
    ) return;

    const target = this.getThrowTarget(pointer);
    const range = distance(this.player, target);

    if (range < 1) return;

    this.playerShot = this.createShot(
      this.player,
      target,
      range / THROW_SPEED * 1000
    );

    this.playerShot.instantThrow = true;
    this.hasBall = false;
  }

  updatePlayerShot(delta) {
    const shot = this.playerShot;
    if (!shot) return;

    const from = clamp(shot.elapsed / shot.duration, 0, 1);

    shot.elapsed += delta;

    const to = clamp(shot.elapsed / shot.duration, 0, 1);
    const dx = shot.target.x - shot.start.x;
    const dy = shot.target.y - shot.start.y;

    const ax = shot.start.x + dx * from;
    const ay = shot.start.y + dy * from;
    const bx = shot.start.x + dx * to;
    const by = shot.start.y + dy * to;

    const sx = bx - ax;
    const sy = by - ay;
    const lengthSq = sx * sx + sy * sy;

    const kingX = this.king.x;
    const kingY = this.king.y - 12;

    const u = lengthSq > 0
      ? clamp(
          ((kingX - ax) * sx + (kingY - ay) * sy) / lengthSq,
          0,
          1
        )
      : 0;

    const hit = Math.hypot(
      kingX - ax - sx * u,
      kingY - ay - sy * u
    ) <= KING_HIT_RADIUS;

    if (!hit) {
      if (to >= 1) {
        this.playerShot = null;
        this.showNotice(bt('missed'));
      }
      return;
    }

    this.playerShot = null;

    if (!this.vulnerable) {
      this.showNotice(bt('evaded'));
      return;
    }

    this.kingHealth--;

    this.showNotice(
      this.kingHealth === 2
        ? bt('phaseTwo')
        : bt('hit')
    );

    this.cameras.main.shake(120, 0.003);

    if (this.kingHealth <= 0) {
      this.finishBattle(true);
    }
  }

  showNotice(message) {
    this.notice = message;
    this.noticeTime = 1200;
  }

  drawSnowball(g, x, y) {
    g.fillStyle(0x8caabd, 0.4);
    g.fillEllipse(x, y + 10, 22, 8);
    g.fillStyle(0xffffff);
    g.fillCircle(x, y, 10);
    g.lineStyle(2, 0x98b6c9);
    g.strokeCircle(x, y, 10);
  }

  drawShot(g, shot) {
    if (!shot) return;

    const progress = clamp(
      shot.elapsed / shot.duration,
      0,
      1
    );

    const x = Phaser.Math.Linear(
      shot.start.x,
      shot.target.x,
      progress
    );

    const y = Phaser.Math.Linear(
      shot.start.y,
      shot.target.y,
      progress
    );

    const height = shot.instantThrow
      ? 0
      : Math.sin(progress * Math.PI) * 80;

    g.fillStyle(0x405870, 0.2);
    g.fillEllipse(x, y, 18, 7);
    g.fillStyle(0xffffff);
    g.fillCircle(x, y - height, 10);
    g.lineStyle(2, 0x98b6c9);
    g.strokeCircle(x, y - height, 10);
  }

  drawWarning(g, point) {
    if (!point) return;

    g.fillStyle(0xb65a51, 0.16);
    g.fillCircle(point.x, point.y, 43);
    g.lineStyle(3, 0xb65a51, 0.85);
    g.strokeCircle(point.x, point.y, 43);
  }

  drawAim(g) {
    if (!this.hasBall || this.trap || this.finished) return;

    const pointer = this.input.activePointer;
    const target = this.getThrowTarget(pointer);
    const dx = target.x - this.player.x;
    const dy = target.y - this.player.y;
    const length = Math.hypot(dx, dy);

    if (length < 1) return;

    g.fillStyle(0x486f89, 0.75);

    for (let d = 30; d < length; d += 22) {
      g.fillCircle(
        this.player.x + dx * d / length,
        this.player.y + dy * d / length,
        2.5
      );
    }

    if (
      pointer.x >= ARENA.left &&
      pointer.x <= ARENA.right &&
      pointer.y >= ARENA.top &&
      pointer.y <= ARENA.bottom
    ) {
      g.lineStyle(2, 0xb38b3f, 0.9);
      g.strokeCircle(pointer.x, pointer.y, 12);
    }
  }

  renderActors() {
    const g = this.actors;
    g.clear();

    this.drawWarning(g, this.warning);

    if (this.enemyShot) {
      this.drawWarning(g, this.enemyShot.target);
    }

    if (this.groundBall) {
      this.drawSnowball(
        g,
        this.groundBall.x,
        this.groundBall.y
      );
    }

    this.drawAim(g);

    const visible =
      this.invulnerable <= 0 ||
      Math.floor(this.invulnerable / 100) % 2 === 0;

    if (visible) {
      drawNutcracker(g, this.player.x, this.player.y);
    }

    drawKing(g, this.king.x, this.king.y, this.vulnerable);

    if (this.hasBall) {
      this.drawSnowball(
        g,
        this.player.x + 23,
        this.player.y - 4
      );
    }

    this.drawShot(g, this.enemyShot);
    this.drawShot(g, this.playerShot);
  }

  renderInterface() {
    this.hud.clear();

    for (let i = 0; i < PLAYER_HEALTH; i++) {
      this.hud.fillStyle(
        i < this.health ? 0x78b197 : 0x344657
      );

      this.hud.fillRoundedRect(
        100 + i * 76, 103, 68, 12, 3
      );
    }

    for (let i = 0; i < KING_HEALTH; i++) {
      this.hud.fillStyle(
        i < this.kingHealth ? 0xb65a51 : 0x344657
      );

      this.hud.fillRoundedRect(
        1180 - 68 - i * 76, 103, 68, 12, 3
      );
    }

    if (this.noticeTime > 0) {
      this.statusText.setText(this.notice);
    } else {
      this.statusText.setText(
        bt(this.vulnerable ? 'vulnerable' : 'protected')
      );
    }

    if (this.warning || this.enemyShot) {
      this.hint.setText(bt('dodge'));
    } else if (this.hasBall) {
      this.hint.setText(throwText().aim);
    } else if (this.groundBall) {
      this.hint.setText(bt('pickup'));
    } else {
      this.hint.setText(bt('protected'));
    }

    this.powerText.setVisible(false);
  }

  finishBattle(won) {
    if (this.finished) return;

    this.finished = true;
    this.charging = false;

    this.scene.start('EndingScene', {
      won,
      elapsedMs: this.checkpoint.elapsedMs + this.fightElapsed,
      checkpoint: this.checkpoint,
      result: {
        failed: !won,
        levelIndex: this.checkpoint.levelIndex,
        elapsedMs: this.checkpoint.elapsedMs + this.fightElapsed,
        levelElapsedMs: this.checkpoint.levelElapsedMs + this.fightElapsed,
        stars: this.checkpoint.stars,
        health: Math.min(this.checkpoint.health, this.health),
      },
    });
  }

  update(time, delta) {
    if (this.finished) return;

    if (Phaser.Input.Keyboard.JustDown(this.keys.ESC)) {
      this.scene.start('MenuScene');
      return;
    }

    const dt = Math.min(delta, 50);

    this.fightElapsed += dt;
    this.invulnerable = Math.max(0, this.invulnerable - dt);
    this.noticeTime = Math.max(0, this.noticeTime - dt);

    this.movePlayer(dt);

    if (Phaser.Input.Keyboard.JustDown(this.keys.E)) {
      this.pickupSnowball();
    }

    this.updateKing(dt);
    this.updateEnemyShot(dt);

    if (this.finished) return;

    this.updatePlayerShot(dt);

    if (this.finished) return;

    this.renderActors();
    this.renderInterface();
  }
}