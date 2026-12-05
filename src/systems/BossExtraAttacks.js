import { getLanguage } from './lang.js';
import { drawSoldierMouse } from './MouseArt.js';

const TEXT = {
  ru: {
    burrow: 'Король ушёл под снег! Уйди с красной метки.',
    emerge: 'Берегись! Король выныривает!',
    back: 'Король возвращается под снегом',
    duel: 'ДУЭЛЬ! Подойди к королю и нажми ЛКМ.',
    ready: 'Оба получили сабли. Первое попадание решает дуэль!',
    swing: 'Король готовится атаковать! Уклонись или нажми ЛКМ.',
    hit: 'Щелкунчик выиграл дуэль!',
    lost: 'Король выиграл дуэль!',
    lanes: 'Берегись красных полос! Мыши летят по рядам.',
    reverse: 'Мыши возвращаются! Уйди с полос.',
  },
  en: {
    burrow: 'The King is under the snow! Leave the red marker.',
    emerge: 'Watch out! The King is emerging!',
    back: 'The King is returning underground',
    duel: 'DUEL! Approach the King and click LMB.',
    ready: 'Both have sabres. First hit wins the duel!',
    swing: 'The King is about to strike! Dodge or click LMB.',
    hit: 'The Nutcracker won the duel!',
    lost: 'The King won the duel!',
    lanes: 'Avoid the red lanes! Mice are flying across the arena.',
    reverse: 'The mice are returning! Leave the lanes.',
  },
  kk: {
    burrow: 'Патша қар астына кірді! Қызыл белгіден кет.',
    emerge: 'Абайла! Патша қардан шығып келеді!',
    back: 'Патша қар астымен қайтып жатыр',
    duel: 'ЖЕКПЕ-ЖЕК! Патшаға жақындап, ТСТ бас.',
    ready: 'Екеуінде де қылыш бар. Алғашқы соққы жеңеді!',
    swing: 'Патша шабуылға дайын! Жалтар немесе ТСТ бас.',
    hit: 'Щелкунчик жекпе-жекте жеңді!',
    lost: 'Патша жекпе-жекте жеңді!',
    lanes: 'Қызыл жолақтардан сақтан! Тышқандар ұшып келеді.',
    reverse: 'Тышқандар қайтып келеді! Жолақтан кет.',
  },
};

const L = 100;
const R = 1180;
const TOP = 140;
const TILE = 40;

const clamp = (v, min, max) =>
  Math.max(min, Math.min(max, v));

const lerp = (a, b, t) => a + (b - a) * t;

const dist = (a, b) =>
  Math.hypot(a.x - b.x, a.y - b.y);

const pos = o => ({ x: o.x, y: o.y });

function mark(g, x, y, r) {
  g.fillStyle(0xb64b4b, 0.18);
  g.fillCircle(x, y, r);
  g.lineStyle(3, 0xb64b4b, 0.9);
  g.strokeCircle(x, y, r);
}

function mound(g, x, y) {
  g.fillStyle(0x8ca9bd, 0.55);
  g.fillEllipse(x, y + 5, 66, 24);

  g.fillStyle(0xc5dce9);
  g.fillEllipse(x, y - 3, 58, 28);

  g.fillStyle(0xf2f8fb);
  g.fillEllipse(x - 5, y - 10, 39, 15);

  g.lineStyle(2, 0x87a8bc);
  g.lineBetween(x - 18, y - 2, x - 5, y + 2);
}

function sabre(g, x, y, side, raised = false) {
  const tipX = x + side * (raised ? 28 : 39);
  const tipY = y - (raised ? 38 : 18);

  g.lineStyle(7, 0x45586c);
  g.lineBetween(x, y, tipX, tipY);

  g.lineStyle(4, 0xeaf4fa);
  g.lineBetween(x, y, tipX, tipY);

  g.fillStyle(0xcaa96b);
  g.fillCircle(x, y, 6);

  g.lineStyle(4, 0xcaa96b);
  g.lineBetween(
    x - side * 3, y - 6,
    x + side * 5, y + 6
  );
}

export function withBossExtraAttacks(SceneClass) {
  return class extends SceneClass {
    create(...args) {
      this.extraUsed = {
        burrow: false,
        duel: false,
        lanes: false,
      };

      super.create(...args);

      this.extraText = TEXT[getLanguage()] ?? TEXT.ru;

      const click = pointer => {
        if (
          pointer.button !== 0 ||
          this.finished ||
          this.pauseRequested ||
          this.trap
        ) return;

        if (
          pointer.x < L ||
          pointer.x > R ||
          pointer.y < TOP ||
          pointer.y > 610
        ) return;

        this.tryDuelHit();
      };

      this.input.on('pointerdown', click);

      this.events.once('shutdown', () => {
        this.input.off('pointerdown', click);
      });
    }

    startExtra(type) {
      this.extraUsed[type] = true;

      const oldNext = this.nextSpecial;

      super.startSpecial('jump');

      this.nextSpecial = oldNext;

      const a = this.special;
      a.type = type;

      if (type === 'burrow') {
        this.setSpecialStage('burrowWarning', 650);
      } else if (type === 'duel') {
        this.setSpecialStage('duelReady', 900);
      } else {
        const row = clamp(
          Math.floor((this.player.y - TOP) / TILE),
          1,
          11
        );

        const other = row <= 8
          ? row + 2
          : row - 2;

        a.rows = [row, other].map(i =>
          TOP + (i + 0.5) * TILE
        );

        a.laneHit = false;
        a.laneX = R + 35;

        this.setSpecialStage('lanesWarning', 950);
      }
    }

    updateKing(delta) {
      if (
        !this.finished &&
        !this.special &&
        !this.trap &&
        !this.enemyShot &&
        !this.playerShot
      ) {
        const hp = this.kingHealth;

        const waiting =
          this.state === 'wait' &&
          this.stateTime <= delta;

        if (hp === 4 && !this.extraUsed.burrow) {
          this.startExtra('burrow');
          return;
        }

        if (
          hp === 3 &&
          this.lastSpecialHealth === 3 &&
          waiting &&
          !this.extraUsed.duel
        ) {
          this.startExtra('duel');
          return;
        }

        if (
          hp <= 2 &&
          this.lastSpecialHealth <= 2 &&
          waiting &&
          !this.extraUsed.lanes
        ) {
          this.startExtra('lanes');
          return;
        }
      }

      super.updateKing(delta);
    }

    pickupSnowball() {
      if (this.special?.type === 'duel') return;
      super.pickupSnowball();
    }

    throwSnowball(pointer) {
      if (this.special?.type === 'duel') return;
      super.throwSnowball(pointer);
    }

    // Дуэль на саблях.

    tryDuelHit() {
      const a = this.special;

      if (
        a?.type !== 'duel' ||
        !['duelApproach', 'duelWindup'].includes(a.stage)
      ) return;

      if (dist(this.player, this.king) > 96) return;

      this.kingHealth--;

      this.showNotice(this.extraText.hit);
      this.playAttackSound('hit', 0.5);
      this.cameras.main.shake(140, 0.004);

      this.endDuel();
    }

    endDuel() {
      if (this.finished) return;

      if (this.kingHealth <= 0) {
        this.finishSpecial();
        this.finishBattle(true);
        return;
      }

      this.special.returnFrom = pos(this.king);

      this.setSpecialStage('duelReturn', 600);
    }

    updateDuel(a, p, delta) {
      if (a.stage === 'duelReady' && p >= 1) {
        this.setSpecialStage('duelApproach', 1000);
      } else if (a.stage === 'duelApproach') {
        const d = dist(this.king, this.player);

        if (d <= 70) {
          this.setSpecialStage('duelWindup', 650);
        } else {
          const step = Math.min(
            d - 70,
            255 * delta / 1000
          );

          this.king.x +=
            (this.player.x - this.king.x) / d * step;

          this.king.y +=
            (this.player.y - this.king.y) / d * step;
        }
      } else if (a.stage === 'duelWindup' && p >= 1) {
        if (
          dist(this.king, this.player) <= 82 &&
          this.invulnerable <= 0
        ) {
          const hp = this.health;

          this.damagePlayer();

          if (this.finished) return;

          if (this.health < hp) {
            this.showNotice(this.extraText.lost);
            this.endDuel();
            return;
          }
        }

        this.setSpecialStage('duelApproach', 1000);
      } else if (a.stage === 'duelReturn') {
        this.king.x = lerp(
          a.returnFrom.x,
          a.origin.x,
          p
        );

        this.king.y = lerp(
          a.returnFrom.y,
          a.origin.y,
          p
        );

        if (p >= 1) {
          this.finishSpecial();
        }
      }
    }

    // Подземная атака.

    updateBurrow(a, p) {
      if (
        a.stage === 'burrowWarning' &&
        p >= 1
      ) {
        this.setSpecialStage('tunnel', 850);
      } else if (a.stage === 'tunnel') {
        this.king.x = lerp(
          a.origin.x,
          a.target.x,
          p
        );

        this.king.y = lerp(
          a.origin.y,
          a.target.y,
          p
        );

        if (p >= 1) {
          this.cameras.main.shake(220, 0.005);
          this.playAttackSound('hit', 0.5);

          if (dist(this.player, a.target) < 55) {
            this.damagePlayer();
          }

          if (!this.finished) {
            this.setSpecialStage('emerge', 450);
          }
        }
      } else if (
        a.stage === 'emerge' &&
        p >= 1
      ) {
        this.setSpecialStage('undergroundReturn', 750);
      } else if (a.stage === 'undergroundReturn') {
        this.king.x = lerp(
          a.target.x,
          a.origin.x,
          p
        );

        this.king.y = lerp(
          a.target.y,
          a.origin.y,
          p
        );

        if (p >= 1) {
          this.createFallingSnow(true);
        }
      } else if (
        a.stage === 'snowWarning' ||
        a.stage === 'snowFall'
      ) {
        this.updateJump(p);
      }
    }

    // Горизонтальные волны мышей.

    updateLanes(a, p) {
      if (
        a.stage === 'lanesWarning' &&
        p >= 1
      ) {
        a.laneX = R + 35;

        this.playAttackSound('throw', 0.5);
        this.setSpecialStage('lanesForward', 1350);
      } else if (
        a.stage === 'lanesBackWarning' &&
        p >= 1
      ) {
        a.laneX = L - 35;

        this.playAttackSound('throw', 0.5);
        this.setSpecialStage('lanesBack', 1350);
      } else if (
        a.stage === 'lanesForward' ||
        a.stage === 'lanesBack'
      ) {
        const forward =
          a.stage === 'lanesForward';

        const previous = a.laneX;

        a.laneX = forward
          ? lerp(R + 35, L - 35, p)
          : lerp(L - 35, R + 35, p);

        const inRow = a.rows.some(y =>
          Math.abs(this.player.y - y) < 22
        );

        const inPath =
          this.player.x >=
            Math.min(previous, a.laneX) - 23 &&
          this.player.x <=
            Math.max(previous, a.laneX) + 23;

        if (
          !a.laneHit &&
          inRow &&
          inPath &&
          this.invulnerable <= 0
        ) {
          const hp = this.health;

          this.damagePlayer();

          a.laneHit = this.health < hp;

          if (this.finished) return;
        }

        if (p >= 1) {
          if (forward) {
            this.setSpecialStage(
              'lanesBackWarning',
              850
            );
          } else {
            this.finishSpecial();
          }
        }
      }
    }

    updateSpecial(delta) {
      const a = this.special;

      if (
        !['burrow', 'duel', 'lanes'].includes(a.type)
      ) {
        super.updateSpecial(delta);
        return;
      }

      a.elapsed += delta;

      const p = clamp(
        a.elapsed / a.duration,
        0,
        1
      );

      if (a.type === 'burrow') {
        this.updateBurrow(a, p);
      } else if (a.type === 'duel') {
        this.updateDuel(a, p, delta);
      } else {
        this.updateLanes(a, p);
      }
    }

    renderActors() {
      const a = this.special;

      const hidden =
        a?.type === 'burrow' &&
        ['tunnel', 'undergroundReturn'].includes(a.stage);

      const y = this.king.y;
      const ball = this.hasBall;

      if (hidden) {
        this.king.y = -1000;
      }

      if (a?.type === 'duel') {
        this.hasBall = false;
      }

      try {
        super.renderActors();
      } finally {
        this.king.y = y;
        this.hasBall = ball;
      }
    }

    renderSpecials() {
      const a = this.special;

      if (
        !a ||
        !['burrow', 'duel', 'lanes'].includes(a.type)
      ) {
        super.renderSpecials();
        return;
      }

      this.special = null;

      try {
        super.renderSpecials();
      } finally {
        this.special = a;
      }

      const g = this.attackGraphics;

      const p = clamp(
        a.elapsed / a.duration,
        0,
        1
      );

      const t = this.extraText;
      let hint;

      if (a.type === 'burrow') {
        if (
          ['snowWarning', 'snowFall'].includes(a.stage)
        ) {
          this.renderJumpAttack(g, a, p);
          hint = this.attackText.snow;
        } else {
          if (
            a.stage === 'burrowWarning' ||
            a.stage === 'tunnel'
          ) {
            mark(
              g,
              a.target.x,
              a.target.y,
              55
            );
          }

          if (
            ['tunnel', 'undergroundReturn'].includes(a.stage)
          ) {
            mound(
              g,
              this.king.x,
              this.king.y
            );
          }

          hint = a.stage === 'undergroundReturn'
            ? t.back
            : a.stage === 'emerge'
              ? t.emerge
              : t.burrow;
        }
      } else if (a.type === 'duel') {
        if (a.stage !== 'duelReturn') {
          const side =
            this.king.x >= this.player.x
              ? 1
              : -1;

          sabre(
            g,
            this.player.x + side * 18,
            this.player.y,
            side
          );

          sabre(
            g,
            this.king.x - side * 24,
            this.king.y,
            -side,
            a.stage === 'duelWindup'
          );

          if (a.stage === 'duelWindup') {
            mark(
              g,
              this.king.x,
              this.king.y,
              82
            );
          }

          hint = a.stage === 'duelReady'
            ? t.ready
            : a.stage === 'duelWindup'
              ? t.swing
              : t.duel;
        } else {
          hint = this.notice ||
            this.attackText.returning;
        }
      } else {
        const warning =
          a.stage.endsWith('Warning');

        for (const y of a.rows) {
          g.fillStyle(
            0xb64b4b,
            warning ? 0.23 : 0.10
          );

          g.fillRect(
            L,
            y - 20,
            R - L,
            40
          );

          g.lineStyle(2, 0xb64b4b, 0.8);

          g.lineBetween(
            L, y - 20,
            R, y - 20
          );

          g.lineBetween(
            L, y + 20,
            R, y + 20
          );

          if (!warning) {
            drawSoldierMouse(
              g,
              a.laneX,
              y,
              a.stage === 'lanesForward' ? -1 : 1,
              false,
              true
            );
          }
        }

        hint = a.stage.startsWith('lanesBack')
          ? t.reverse
          : t.lanes;
      }

      if (!this.trap) {
        this.hint.setText(hint);

        this.statusText.setText(
          a.type === 'duel'
            ? t.duel
            : this.attackText.rage
        );
      }
    }
  };
}