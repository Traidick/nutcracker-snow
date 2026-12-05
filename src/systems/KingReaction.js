import { drawKing, drawPlayer } from './BossArt.js';
import { drawSoldierMouse } from './MouseArt.js';

const HIT_TIME = 420;
const LAUGH_INTERVAL = 2600;
const CAPTURE_TIME = 4400;

const clamp = (v, a, b) =>
  Math.max(a, Math.min(b, v));

// Звуки короля.
function playVoice(scene, kind) {
  const sound = scene.sound;
  const ctx = sound?.context;

  if (
    !ctx ||
    ctx.state !== 'running' ||
    sound.mute ||
    sound.locked
  ) return;

  const laugh = kind === 'laugh';
  const rate = 22050;
  const duration = laugh ? 1.24 : 0.38;

  const buffer = ctx.createBuffer(
    1,
    Math.ceil(rate * duration),
    rate
  );

  const data = buffer.getChannelData(0);

  let phase = 0;

  for (let i = 0; i < data.length; i++) {
    const t = i / rate;

    const syllable = laugh
      ? Math.floor(t / 0.29)
      : 0;

    const u = laugh
      ? t % 0.29
      : t;

    const length = laugh
      ? 0.23
      : duration;

    const env =
      u < length && syllable < 4
        ? Math.sin(Math.PI * u / length) ** 1.3
        : 0;

    const pitch = laugh
      ? 152 - syllable * 9 +
        48 * Math.sin(Math.PI * u / length)
      : 335 - 200 * t / duration +
        24 * Math.sin(t * 45);

    phase += 2 * Math.PI * pitch / rate;

    data[i] = env * (
      Math.sin(phase) * 0.55 +
      Math.sin(phase * 2) * 0.24 +
      Math.sin(phase * 3) * 0.12 +
      (Math.random() * 2 - 1) * 0.045
    );
  }

  const source = ctx.createBufferSource();
  const gain = ctx.createGain();

  const output =
    sound.masterMuteNode ??
    sound.masterVolumeNode ??
    ctx.destination;

  const volume = output === ctx.destination
    ? (sound.volume ?? 1)
    : 1;

  gain.gain.value =
    (laugh ? 0.19 : 0.26) * volume;

  source.buffer = buffer;

  source.connect(gain);
  gain.connect(output);

  scene.kingVoices.add(source);

  source.onended = () => {
    scene.kingVoices.delete(source);
    source.disconnect();
    gain.disconnect();
  };

  source.start();
}

// Очистка звуков при выходе из сцены.
function setupVoices(scene) {
  scene.kingVoices = new Set();

  scene.events.once('shutdown', () => {
    for (const voice of scene.kingVoices) {
      try {
        voice.stop();
      } catch {}
    }

    scene.kingVoices.clear();
  });
}

// Красная палитра при получении урона.
function redColor(color) {
  const r = (color >> 16) & 255;
  const g = (color >> 8) & 255;
  const b = color & 255;

  return (
    (Math.round(r * 0.42 + 255 * 0.58) << 16) |
    (Math.round(g * 0.32) << 8) |
    Math.round(b * 0.32)
  );
}

function redGraphics(graphics) {
  return new Proxy(graphics, {
    get(target, key) {
      if (key === 'fillStyle') {
        return (color, alpha = 1) =>
          target.fillStyle(
            redColor(color),
            alpha
          );
      }

      if (key === 'lineStyle') {
        return (width, color, alpha = 1) =>
          target.lineStyle(
            width,
            redColor(color),
            alpha
          );
      }

      const value = target[key];

      return typeof value === 'function'
        ? value.bind(target)
        : value;
    },
  });
}

// Реакция короля на любой полученный урон.
export function withKingHit(SceneClass) {
  return class extends SceneClass {
    create(...args) {
      this.kingHitTime = 0;
      this.kingFinalDelay = false;

      super.create(...args);

      this.previousKingHealth = this.kingHealth;

      setupVoices(this);

      this.kingHitArt = this.add.graphics()
        .setDepth(this.actors.depth + 0.1);

      this.redKingArt =
        redGraphics(this.kingHitArt);
    }

    reactToHit() {
      this.kingHitTime = HIT_TIME;

      playVoice(this, 'hit');
    }

    // Отслеживаем потерю HP независимо
    // от способа нанесения урона.
    checkKingHealth() {
      const health = this.kingHealth;

      if (health < this.previousKingHealth) {
        this.reactToHit();
      }

      this.previousKingHealth = health;
    }

    finishBattle(won) {
      if (this.kingFinalDelay) return;

      // Реакция на последнее попадание
      // снежком или саблей.
      if (
        won &&
        this.kingHealth <= 0 &&
        !this.finished
      ) {
        this.kingFinalDelay = true;

        this.checkKingHealth();
        this.kingHitTime = HIT_TIME;

        return;
      }

      return super.finishBattle(won);
    }

    damagePlayer(...args) {
      if (!this.kingFinalDelay) {
        return super.damagePlayer(...args);
      }
    }

    throwSnowball(pointer) {
      if (this.kingFinalDelay) return;

      return super.throwSnowball(pointer);
    }

    drawHitFlash(time) {
      const g = this.kingHitArt;

      g.clear();

      if (this.kingHitTime <= 0) return;

      // Плавное исчезновение красного цвета.
      g.setAlpha(
        clamp(this.kingHitTime / 180, 0, 1)
      );

      drawKing(
        this.redKingArt,
        this.king.x,
        this.king.y -
          (this.special?.height ?? 0),
        this.artTime ?? time,
        false,
        this.kingHealth <= 2
      );
    }

    update(time, delta) {
      const dt = clamp(delta, 0, 50);

      if (
        this.finished ||
        this.pauseRequested
      ) {
        return super.update(time, delta);
      }

      this.kingHitTime = Math.max(
        0,
        this.kingHitTime - dt
      );

      // Последняя вспышка перед победой.
      if (this.kingFinalDelay) {
        if (this.kingHitTime <= 0) {
          this.kingHitArt.clear();

          this.kingFinalDelay = false;

          super.finishBattle(true);

        } else {
          this.renderActors();
          this.renderInterface();
          this.drawHitFlash(time);
        }

        return;
      }

      // Урон от сабли может происходить
      // между обновлениями кадров.
      this.checkKingHealth();

      super.update(time, delta);

      // Урон от снежков и остальных атак.
      if (!this.finished) {
        this.checkKingHealth();
      }

      if (this.kingFinalDelay) {
        this.renderActors();
        this.renderInterface();
      }

      if (!this.finished) {
        this.drawHitFlash(time);
      }
    }
  };
}

// Смех короля в концовке поражения.
export function withKingLaugh(SceneClass) {
  return class extends SceneClass {
    create(...args) {
      this.laughTime = 0;
      this.nextLaugh = 0;

      super.create(...args);

      setupVoices(this);
    }

    drawDefeat() {
      if (this.elapsed < CAPTURE_TIME) {
        return super.drawDefeat();
      }

      const g = this.actors;

      g.clear();
      this.fallenHero.clear();

      const beat =
        this.laughTime % LAUGH_INTERVAL;

      const jump = beat < 1200
        ? Math.abs(
            Math.sin(beat / 150)
          ) * 12
        : 0;

      // Щелкунчик внутри клетки.
      drawPlayer(
        g,
        1035,
        465,
        'left',
        0
      );

      // Король слева от клетки.
      drawKing(
        g,
        820,
        455 - jump,
        this.laughTime,
        false,
        false
      );

      // Мыши-охранники.
      drawSoldierMouse(
        g,
        1170,
        485,
        -1,
        false,
        false
      );

      drawSoldierMouse(
        g,
        1130,
        530,
        -1,
        true,
        false
      );

      this.drawCage(g, false);

      this.setHeader(true);

      // Злобный смех.
      if (this.laughTime >= this.nextLaugh) {
        playVoice(this, 'laugh');

        this.nextLaugh =
          this.laughTime + LAUGH_INTERVAL;
      }
    }

    update(time, delta) {
      if (
        !this.won &&
        this.elapsed >= CAPTURE_TIME
      ) {
        this.laughTime += clamp(
          delta,
          0,
          50
        );

        if (this.endingFinished) {
          this.drawDefeat();
          return;
        }
      }

      super.update(time, delta);
    }
  };
}