import Phaser from 'phaser';
import { getLanguage } from './lang.js';

const TEXT = {
  ru: {
    rage: 'КОРОЛЬ В ЯРОСТИ!',
    jump: 'Осторожно! Король прыгает!',
    snow: 'Берегись падающего снега!',
    mouse: 'Король бросает мышь!',
    frozen: 'Ты заморожен! Нажимай E',
    caught: 'Сбрось мышь! Нажимай E',
    free: 'Ты освободился!',
    returning: 'Король возвращается',
  },
  en: {
    rage: 'THE KING IS FURIOUS!',
    jump: 'Watch out! The King is jumping!',
    snow: 'Watch out for falling snow!',
    mouse: 'The King is throwing a mouse!',
    frozen: 'Frozen! Press E repeatedly',
    caught: 'Shake off the mouse! Press E',
    free: 'You are free!',
    returning: 'The King is returning',
  },
  kk: {
    rage: 'ПАТША АШУЛАНДЫ!',
    jump: 'Абайла! Патша секіріп жатыр!',
    snow: 'Құлаған қардан сақтан!',
    mouse: 'Патша тышқан лақтырады!',
    frozen: 'Мұздап қалдың! E пернесін бас',
    caught: 'Тышқанды түсір! E пернесін бас',
    free: 'Сен босатылдың!',
    returning: 'Патша орнына қайтып жатыр',
  },
};

const TIMING = {
  jumpWarning: 900,
  jump: 600,
  snowWarning: 650,
  returnSnowWarning: 850,
  snowFall: 500,
  returnJump: 650,
  mouseWarning: 750,
  mouseFlight: 700,
};

const clamp = (n, min, max) => Math.max(min, Math.min(max, n));
const lerp = (a, b, t) => a + (b - a) * t;
const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

function position(x, y) {
  return {
    x: clamp(x, 125, 1150),
    y: clamp(y, 190, 580),
  };
}

function polygon(g, points, color, alpha = 1) {
  g.fillStyle(color, alpha);
  g.fillPoints(points.map(([x, y]) => ({ x, y })), true);
}

function circle(g, x, y, r, color, alpha = 1) {
  g.fillStyle(color, alpha);
  g.fillCircle(x, y, r);
}

function ellipse(g, x, y, w, h, color, alpha = 1) {
  g.fillStyle(color, alpha);
  g.fillEllipse(x, y, w, h);
}

function rect(g, x, y, w, h, color, alpha = 1) {
  g.fillStyle(color, alpha);
  g.fillRect(x, y, w, h);
}

function line(g, x1, y1, x2, y2, color, width = 1) {
  g.lineStyle(width, color);
  g.lineBetween(x1, y1, x2, y2);
}

function drawDanger(g, x, y, radius, progress = 1) {
  circle(g, x, y, radius, 0xb64b4b, 0.15);
  g.lineStyle(2, 0xb64b4b, 0.85);
  g.strokeCircle(x, y, radius);
  g.lineStyle(2, 0xc95c51, 0.7);
  g.strokeCircle(x, y, radius * clamp(progress, 0.1, 1));
}

function drawSnowBlock(g, x, y, scale = 1) {
  const p = points => points.map(([px, py]) => [
    x + px * scale,
    y + py * scale,
  ]);

  polygon(g, p([
    [-28, -14], [-15, -31], [13, -28],
    [30, -8], [22, 23], [-18, 25], [-32, 8],
  ]), 0x739db6);

  polygon(g, p([
    [-25, -14], [-12, -27], [12, -24],
    [25, -8], [5, 6], [-18, 2],
  ]), 0xeaf6fc);

  polygon(g, p([
    [5, 6], [25, -8], [19, 19], [-5, 22],
  ]), 0xa6ccdf);

  polygon(g, p([
    [-25, -14], [-18, 2], [5, 6],
    [-5, 22], [-18, 21], [-28, 7],
  ]), 0xc9e1ee);
}

function drawMouse(g, x, y, direction = -1, resting = false) {
  const color = resting ? 0x77818b : 0x596675;
  const d = direction < 0 ? -1 : 1;

  ellipse(g, x, y + 11, 35, 9, 0x405870, 0.25);
  line(g, x - d * 12, y + 4, x - d * 25, y + 8, 0x977785, 3);
  line(g, x - d * 25, y + 8, x - d * 32, y + 2, 0x977785, 2);
  ellipse(g, x, y, 36, 24, 0x18232e);
  ellipse(g, x, y - 1, 32, 20, color);

  const headX = x + d * 13;

  circle(g, headX - d * 4, y - 10, 8, 0x18232e);
  circle(g, headX - d * 4, y - 10, 6, color);
  circle(g, headX - d * 4, y - 10, 3.5, 0xb78a92);

  polygon(g, [
    [headX - d * 8, y - 8],
    [headX + d * 5, y - 6],
    [headX + d * 14, y + 4],
    [headX + d * 4, y + 10],
    [headX - d * 8, y + 7],
  ], color);

  circle(g, headX + d * 14, y + 4, 3, 0x18232e);
  rect(g, x - 3, y - 9, 5, 17, 0x783643);

  if (resting) {
    line(g, headX, y - 2, headX + d * 6, y, 0x18232e, 2);
  } else {
    circle(g, headX + d * 4, y - 2, 2.5, 0xe8c17b);
  }
}

function drawFrozenPlayer(g, player, progress) {
  const { x, y } = player;
  const alpha = 0.6 - progress * 0.2;

  polygon(g, [
    [x - 33, y + 25], [x - 39, y - 12],
    [x - 25, y - 47], [x + 13, y - 53],
    [x + 37, y - 18], [x + 30, y + 24],
    [x, y + 31],
  ], 0x79c9eb, alpha);

  polygon(g, [
    [x - 25, y - 47], [x - 12, y - 22],
    [x - 33, y + 25], [x - 39, y - 12],
  ], 0xdaf7ff, 0.55);

  polygon(g, [
    [x + 13, y - 53], [x + 37, y - 18],
    [x + 30, y + 24], [x + 10, y - 7],
  ], 0x9ddff5, 0.6);

  line(g, x - 25, y - 47, x + 13, y - 53, 0xeafaff, 3);
  line(g, x + 13, y - 53, x + 37, y - 18, 0xeafaff, 2);
  line(g, x - 39, y - 12, x - 33, y + 25, 0xeafaff, 2);
  line(g, x - 33, y + 25, x, y + 31, 0xeafaff, 2);

  if (progress >= 0.2) {
    line(g, x - 25, y - 27, x - 5, y - 10, 0xeafaff, 2);
  }

  if (progress >= 0.4) {
    line(g, x - 5, y - 10, x - 16, y + 7, 0xeafaff, 2);
  }

  if (progress >= 0.6) {
    line(g, x - 5, y - 10, x + 25, y - 22, 0xeafaff, 2);
  }

  if (progress >= 0.8) {
    line(g, x - 16, y + 7, x + 12, y + 27, 0xeafaff, 3);
  }
}

export function withBossAttacks(SceneClass) {
  return class extends SceneClass {
    create(...args) {
      this.special = null;
      this.trap = null;
      this.restingMice = [];
      this.lastSpecialHealth = 5;
      this.normalRounds = 0;
      this.nextSpecial = 'jump';

      super.create(...args);

      this.attackGraphics = this.add.graphics().setDepth(4);
      this.attackText = TEXT[getLanguage()] ?? TEXT.ru;
    }

    playAttackSound(key, volume = 0.4) {
      if (this.sound.locked || !this.cache.audio.exists(key)) return;
      this.sound.play(key, { volume });
    }

    movePlayer(delta) {
      if (this.trap) return;
      super.movePlayer(delta);
    }

    pickupSnowball() {
      if (this.trap) return;
      super.pickupSnowball();
    }

    throwSnowball(pointer) {
      if (this.trap) {
        this.charging = false;
        this.charge = 0;
        return;
      }

      super.throwSnowball(pointer);
    }

    startTrap(type) {
      if (this.trap) return;

      this.trap = {
        type,
        presses: 0,
        required: type === 'ice' ? 5 : 10,
      };

      this.charging = false;
      this.charge = 0;

      this.playAttackSound('hit', 0.45);
      this.cameras.main.shake(160, 0.003);
    }

    updateTrap() {
      if (!this.trap) return;

      this.charging = false;
      this.charge = 0;

      if (!Phaser.Input.Keyboard.JustDown(this.keys.E)) return;

      this.trap.presses++;
      this.playAttackSound('ice', 0.18);

      if (this.trap.presses < this.trap.required) return;

      if (this.trap.type === 'mouse') {
        this.restingMice.push(position(
          this.player.x + 45,
          this.player.y + 16
        ));
      }

      this.trap = null;
      this.invulnerable = 600;

      this.showNotice(this.attackText.free);
      this.playAttackSound('pickup', 0.5);
    }

    startSpecial(type) {
      const origin = {
        x: this.king.x,
        y: this.king.y,
      };

      const target = position(
        this.player.x,
        this.player.y
      );

      this.special = {
        type,
        origin,
        target,
        stage: 'warning',
        elapsed: 0,
        duration: type === 'jump'
          ? TIMING.jumpWarning
          : TIMING.mouseWarning,
        height: 0,
        blocks: [],
        snowWave: 0,
      };

      this.state = 'special';
      this.warning = null;
      this.normalRounds = 0;
      this.nextSpecial = type === 'jump' ? 'mouse' : 'jump';

      this.playAttackSound('weather', 0.4);
    }

    setSpecialStage(stage, duration) {
      this.special.stage = stage;
      this.special.elapsed = 0;
      this.special.duration = duration;
    }

    finishSpecial() {
      this.king.x = this.special.origin.x;
      this.king.y = this.special.origin.y;

      this.special = null;
      this.state = 'wait';
      this.stateTime = 900;
    }

    createFallingSnow(secondWave = false) {
      const a = this.special;
      const target = this.player;

      a.snowWave = secondWave ? 2 : 1;

      if (secondWave) {
        // Повторный обвал после возвращения короля.
        a.blocks = [
          position(target.x, target.y),
          position(target.x - 90, target.y + 45),
          position(target.x + 90, target.y - 45),
        ];
      } else {
        // Первый обвал после прыжка к Щелкунчику.
        a.blocks = [
          position(target.x, target.y),
          position(target.x - 85, target.y - 45),
          position(target.x + 85, target.y + 35),
          position(target.x - 35, target.y + 100),
        ];
      }

      this.cameras.main.shake(380, 0.008);
      this.playAttackSound('weather', 0.7);

      this.setSpecialStage(
        'snowWarning',
        secondWave
          ? TIMING.returnSnowWarning
          : TIMING.snowWarning
      );
    }

    updateJump(progress) {
      const a = this.special;

      if (a.stage === 'warning') {
        if (progress >= 1) {
          this.setSpecialStage('jump', TIMING.jump);
        }

        return;
      }

      if (a.stage === 'jump') {
        this.king.x = lerp(
          a.origin.x,
          a.target.x,
          progress
        );

        this.king.y = lerp(
          a.origin.y,
          a.target.y,
          progress
        );

        a.height = Math.sin(progress * Math.PI) * 110;

        if (progress >= 1) {
          a.height = 0;
          this.createFallingSnow();
        }

        return;
      }

      if (a.stage === 'snowWarning') {
        if (progress >= 1) {
          this.setSpecialStage(
            'snowFall',
            TIMING.snowFall
          );
        }

        return;
      }

      if (a.stage === 'snowFall') {
        if (progress >= 1) {
          this.cameras.main.shake(250, 0.004);
          this.playAttackSound('hit', 0.55);

          const hit = a.blocks.some(block =>
            distance(this.player, block) < 38
          );

          if (hit) {
            this.startTrap('ice');
          }

          if (a.snowWave === 2) {
            // После второго обвала король продолжает битву.
            this.finishSpecial();
          } else {
            // После первого обвала король прыгает обратно.
            this.setSpecialStage(
              'return',
              TIMING.returnJump
            );
          }
        }

        return;
      }

      if (a.stage === 'return') {
        this.king.x = lerp(
          a.target.x,
          a.origin.x,
          progress
        );

        this.king.y = lerp(
          a.target.y,
          a.origin.y,
          progress
        );

        a.height = Math.sin(progress * Math.PI) * 95;

        if (progress >= 1) {
          a.height = 0;

          // Повторное приземление вызывает новый обвал.
          this.createFallingSnow(true);
        }
      }
    }

    updateMouseAttack(progress) {
      const a = this.special;

      if (a.stage === 'warning') {
        if (progress >= 1) {
          this.playAttackSound('throw', 0.6);

          this.setSpecialStage(
            'flight',
            TIMING.mouseFlight
          );
        }

        return;
      }

      if (a.stage === 'flight' && progress >= 1) {
        if (distance(this.player, a.target) < 35) {
          this.startTrap('mouse');
        } else {
          this.restingMice.push({ ...a.target });
          this.playAttackSound('hit', 0.2);
        }

        this.finishSpecial();
      }
    }

    updateSpecial(delta) {
      const a = this.special;
      a.elapsed += delta;

      const progress = clamp(
        a.elapsed / a.duration,
        0,
        1
      );

      if (a.type === 'jump') {
        this.updateJump(progress);
      } else {
        this.updateMouseAttack(progress);
      }
    }

    updateKing(delta) {
      if (this.special) {
        this.updateSpecial(delta);
        return;
      }

      if (this.trap) return;

      const hp = this.kingHealth;
      const ready = !this.enemyShot && !this.playerShot;

      if (
        ready &&
        hp === 3 &&
        this.lastSpecialHealth > 3
      ) {
        this.lastSpecialHealth = 3;
        this.startSpecial('jump');
        return;
      }

      if (
        ready &&
        hp <= 2 &&
        this.lastSpecialHealth > 2
      ) {
        this.lastSpecialHealth = 2;
        this.startSpecial('mouse');
        return;
      }

      if (
        ready &&
        hp <= 3 &&
        this.normalRounds >= 1 &&
        this.state === 'wait' &&
        this.stateTime <= delta
      ) {
        const type = hp === 3
          ? 'jump'
          : this.nextSpecial;

        this.startSpecial(type);
        return;
      }

      const oldState = this.state;

      super.updateKing(delta);

      if (
        oldState === 'windup' &&
        this.state === 'recover'
      ) {
        this.normalRounds++;
      }
    }

    renderActors() {
      const height = this.special?.height ?? 0;
      const originalY = this.king.y;

      this.king.y -= height;

      try {
        super.renderActors();
      } finally {
        this.king.y = originalY;
      }
    }

    renderJumpAttack(g, a, progress) {
      if (
        a.stage === 'warning' ||
        a.stage === 'jump'
      ) {
        drawDanger(
          g,
          a.target.x,
          a.target.y,
          60,
          1 - progress
        );
      }

      if (
        a.stage === 'jump' ||
        a.stage === 'return'
      ) {
        ellipse(
          g,
          this.king.x,
          this.king.y + 30,
          100,
          19,
          0x18232e,
          0.22
        );
      }

      if (
        a.stage === 'snowWarning' ||
        a.stage === 'snowFall'
      ) {
        for (const block of a.blocks) {
          drawDanger(
            g,
            block.x,
            block.y,
            38,
            1 - progress
          );

          if (a.stage === 'snowFall') {
            const height = 220 * (1 - progress);

            drawSnowBlock(
              g,
              block.x,
              block.y - height
            );
          }
        }
      }

      if (
        a.stage === 'return' &&
        progress < 0.65
      ) {
        for (const block of a.blocks) {
          ellipse(
            g,
            block.x,
            block.y + 8,
            55,
            16,
            0xeaf6fc,
            0.8
          );

          for (let i = 0; i < 6; i++) {
            const angle = i * Math.PI / 3;
            const spread = 15 + progress * 48;

            const x =
              block.x + Math.cos(angle) * spread;

            const y =
              block.y + Math.sin(angle) * spread;

            circle(
              g,
              x,
              y,
              4,
              0xeaf6fc,
              1 - progress
            );
          }
        }
      }
    }

    renderMouseAttack(g, a, progress) {
      drawDanger(
        g,
        a.target.x,
        a.target.y,
        35,
        1 - progress
      );

      if (a.stage === 'flight') {
        const x = lerp(
          a.origin.x,
          a.target.x,
          progress
        );

        const y = lerp(
          a.origin.y,
          a.target.y,
          progress
        );

        const height =
          Math.sin(progress * Math.PI) * 90;

        ellipse(
          g,
          x,
          y,
          28,
          9,
          0x18232e,
          0.18
        );

        drawMouse(g, x, y - height);
      }
    }

    renderTrap(g) {
      const trap = this.trap;

      if (!trap) return;

      const progress =
        trap.presses / trap.required;

      const { x, y } = this.player;

      if (trap.type === 'ice') {
        drawFrozenPlayer(
          g,
          this.player,
          progress
        );
      } else {
        drawMouse(g, x + 15, y - 4);
      }

      rect(
        g,
        x - 31,
        y - 67,
        62,
        8,
        0x192d3d
      );

      rect(
        g,
        x - 29,
        y - 65,
        58,
        4,
        0x526474
      );

      rect(
        g,
        x - 29,
        y - 65,
        58 * progress,
        4,
        0xc9ae72
      );

      const label = trap.type === 'ice'
        ? this.attackText.frozen
        : this.attackText.caught;

      this.hint.setText(
        `${label}: ${trap.presses}/${trap.required}`
      );

      this.statusText.setText(label);
    }

    renderSpecials() {
      const g = this.attackGraphics;
      g.clear();

      for (const mouse of this.restingMice) {
        drawMouse(
          g,
          mouse.x,
          mouse.y,
          -1,
          true
        );
      }

      const a = this.special;

      if (a) {
        const progress = clamp(
          a.elapsed / a.duration,
          0,
          1
        );

        if (a.type === 'jump') {
          this.renderJumpAttack(g, a, progress);

          this.statusText.setText(
            this.attackText.rage
          );

          if (
            a.stage === 'warning' ||
            a.stage === 'jump'
          ) {
            this.hint.setText(
              this.attackText.jump
            );
          } else if (a.stage === 'return') {
            this.hint.setText(
              this.attackText.returning
            );
          } else {
            this.hint.setText(
              this.attackText.snow
            );
          }
        } else {
          this.renderMouseAttack(g, a, progress);

          this.statusText.setText(
            this.attackText.rage
          );

          this.hint.setText(
            this.attackText.mouse
          );
        }
      }

      this.renderTrap(g);
    }

    update(time, delta) {
      if (this.finished) return;

      this.updateTrap();

      super.update(time, delta);

      if (
        this.finished ||
        this.pauseRequested
      ) return;

      this.renderSpecials();
    }
  };
}