import { t, getLanguage } from './lang.js';

const DURATION = 5000;
const INTERACTION_DISTANCE = 48;

const POSITIONS = [
  [3, 4],
  [9, 4],
  [6, 2],
  [10, 4],
  [11, 5],
];

const ITEMS = [
  ['Шахтёрский фонарь', 'Mining Lantern', 'Кенші шамы'],
  ['Казахская степь', 'Kazakh Steppe', 'Қазақ даласы'],
  ['Шанырак', 'Shanyrak', 'Шаңырақ'],
  ['Домбра', 'Dombra', 'Домбыра'],
  ['Баурсаки', 'Baursaks', 'Бауырсақтар'],
];

const TEXT = {
  ru: {
    found: 'НАЙДЕН СЕКРЕТ',
    resume: 'Игра продолжится через',
    seconds: 'сек.',
  },
  en: {
    found: 'SECRET DISCOVERED',
    resume: 'Game resumes in',
    seconds: 'sec.',
  },
  kk: {
    found: 'ҚҰПИЯ ТАБЫЛДЫ',
    resume: 'Ойын жалғасады:',
    seconds: 'сек.',
  },
};

const COLORS = {
  panel: 0x192d3d,
  image: 0x223e4e,
  gold: 0xc9ae72,
  light: 0xe4c68b,
  dark: 0x73664b,
  cream: 0xf1e8d4,
};

export default class Pashalka {
  constructor(scene, levelIndex, layout) {
    this.scene = scene;
    this.levelIndex = levelIndex;

    this.active = false;
    this.collected = false;
    this.elapsed = 0;

    const [column, row] = POSITIONS[levelIndex];

    this.x = layout.x +
      (column + 0.5) * layout.tileSize;

    this.y = layout.y +
      (row + 0.5) * layout.tileSize;

    const language = getLanguage();

    const index =
      language === 'en' ? 1 :
      language === 'kk' ? 2 : 0;

    this.itemName = ITEMS[levelIndex][index];
    this.message = t(`egg${levelIndex + 1}`);
    this.labels = TEXT[language] ?? TEXT.ru;

    this.createMarker();
  }

  createMarker() {
    this.markerGlow = this.scene.add.circle(
      this.x,
      this.y,
      23,
      COLORS.gold,
      0.12
    ).setDepth(1);

    this.marker = this.scene.add.rectangle(
      this.x,
      this.y,
      34,
      28,
      COLORS.panel
    ).setStrokeStyle(
      2,
      COLORS.gold
    ).setDepth(1);

    this.label = this.scene.add.text(
      this.x,
      this.y,
      'KZ',
      {
        fontFamily: 'Arial',
        fontSize: '13px',
        fontStyle: 'bold',
        color: '#e4c68b',
      }
    ).setOrigin(0.5).setDepth(1);

    this.markerTween = this.scene.tweens.add({
      targets: this.markerGlow,
      alpha: 0.28,
      duration: 1100,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });
  }

  tryCollect(player, pressed) {
    if (this.collected || this.active) {
      return null;
    }

    const distance = Math.hypot(
      player.x - this.x,
      player.y - this.y
    );

    const nearby =
      distance <= INTERACTION_DISTANCE;

    this.marker.setStrokeStyle(
      nearby ? 3 : 2,
      nearby ? COLORS.light : COLORS.gold
    );

    if (nearby && pressed) {
      this.collect(player);
      return null;
    }

    return nearby ? t('eggPrompt') : null;
  }

  collect(player) {
    if (this.collected) return;

    this.collected = true;
    this.active = true;
    this.elapsed = 0;

    this.markerTween.stop();

    this.markerGlow.destroy();
    this.marker.destroy();
    this.label.destroy();

    player.body.setVelocity(0, 0);

    this.scene.physics.world.pause();
    this.scene.tweens.pauseAll();

    this.createOverlay();
  }

  createOverlay() {
    const scene = this.scene;
    const { width, height } = scene.scale;

    this.dim = scene.add.rectangle(
      width / 2,
      height / 2,
      width,
      height,
      0x080e18,
      0.76
    ).setDepth(1000).setAlpha(0);

    this.card = scene.add.container(
      width / 2,
      height / 2
    ).setDepth(1001);

    const shadow = scene.add.graphics();

    shadow.fillStyle(0x000000, 0.25);
    shadow.fillRoundedRect(
      -480, -164, 972, 344, 7
    );

    this.glow = scene.add.graphics();

    for (let i = 6; i > 0; i--) {
      this.glow.fillStyle(COLORS.gold, 0.025);

      this.glow.fillRoundedRect(
        -480 - i * 4,
        -170 - i * 4,
        960 + i * 8,
        340 + i * 8,
        8
      );
    }

    const panel = scene.add.graphics();

    panel.fillStyle(COLORS.panel);
    panel.fillRoundedRect(
      -480, -170, 960, 340, 6
    );

    panel.lineStyle(2, COLORS.gold);
    panel.strokeRoundedRect(
      -480, -170, 960, 340, 6
    );

    this.drawCorners(panel);

    const imageBackground = scene.add.graphics();

    imageBackground.fillStyle(COLORS.image);
    imageBackground.fillRoundedRect(
      -452, -142, 278, 284, 4
    );

    imageBackground.lineStyle(
      1, 0x45606c, 0.8
    );

    imageBackground.strokeRoundedRect(
      -452, -142, 278, 284, 4
    );

    this.icon = scene.add.graphics();
    this.icon.setPosition(-313, -14);
    this.icon.setScale(1.25);

    this.drawItem(
      this.icon,
      this.levelIndex
    );

    const number = this.createText(
      -313,
      113,
      `${String(this.levelIndex + 1).padStart(2, '0')} / ${ITEMS.length}`,
      17,
      '#a6b8bf'
    ).setOrigin(0.5);

    const heading = this.createText(
      -140,
      -130,
      this.labels.found,
      16,
      '#cbb17a',
      true
    );

    const country = this.createText(
      450,
      -130,
      'KZ / ҚАЗАҚСТАН',
      15,
      '#cbb17a'
    ).setOrigin(1, 0);

    const title = this.createText(
      -140,
      -79,
      this.itemName,
      32,
      '#f1e8d4',
      true,
      590
    );

    const separator = scene.add.rectangle(
      155,
      12,
      590,
      1,
      0x526474
    );

    const description = this.createText(
      -140,
      34,
      this.message,
      21,
      '#c2cdd3',
      false,
      590
    );

    this.countdown = this.createText(
      -140,
      108,
      '',
      17,
      '#a6b8bf'
    );

    const progressBackground =
      scene.add.rectangle(
        -140,
        140,
        590,
        5,
        0x3b4d5a
      ).setOrigin(0, 0.5);

    this.progressBar = scene.add.rectangle(
      -140,
      140,
      590,
      5,
      COLORS.gold
    ).setOrigin(0, 0.5);

    this.card.add([
      shadow,
      this.glow,
      panel,
      imageBackground,
      this.icon,
      number,
      heading,
      country,
      title,
      separator,
      description,
      this.countdown,
      progressBackground,
      this.progressBar,
    ]);

    this.card.setAlpha(0);
    this.card.y += 18;
  }

  createText(x, y, value, size, color, bold = false, wrap) {
    const style = {
      fontFamily: 'Arial',
      fontSize: `${size}px`,
      fontStyle: bold ? 'bold' : 'normal',
      color,
    };

    if (wrap) {
      style.wordWrap = { width: wrap };
    }

    return this.scene.add.text(
      x,
      y,
      value,
      style
    );
  }

  drawCorners(g) {
    g.lineStyle(3, COLORS.light, 1);

    for (const [x, y, dx, dy] of [
      [-480, -170, 1, 1],
      [480, -170, -1, 1],
      [-480, 170, 1, -1],
      [480, 170, -1, -1],
    ]) {
      g.lineBetween(
        x, y,
        x + dx * 23, y
      );

      g.lineBetween(
        x, y,
        x, y + dy * 23
      );
    }
  }

  drawItem(g, index) {
    const rect = (x, y, w, h, color) => {
      g.fillStyle(color);
      g.fillRoundedRect(x, y, w, h, 3);
    };

    const ellipse = (x, y, w, h, color) => {
      g.fillStyle(color);
      g.fillEllipse(x, y, w, h);
    };

    const circle = (x, y, r, color) => {
      g.fillStyle(color);
      g.fillCircle(x, y, r);
    };

    const line = (x1, y1, x2, y2, color, width = 3) => {
      g.lineStyle(width, color);
      g.lineBetween(x1, y1, x2, y2);
    };

    const triangle = (x1, y1, x2, y2, x3, y3, color) => {
      g.fillStyle(color);
      g.fillTriangle(
        x1, y1,
        x2, y2,
        x3, y3
      );
    };

    const gold = 0xc9ae72;
    const brown = 0x8b7350;
    const cream = 0xe9dab3;
    const dark = 0x554b3c;
    const blue = 0x608d9e;
    const green = 0x77916b;

    g.fillStyle(0x101e28, 0.3);
    g.fillEllipse(0, 72, 125, 18);

    switch (index) {

      // Шахтёрский фонарь.
      case 0:
        g.lineStyle(6, brown);
        g.strokeCircle(0, -60, 19);

        rect(-28, -46, 56, 15, brown);
        rect(-24, -31, 48, 91, gold);
        rect(-17, -25, 34, 72, cream);

        ellipse(0, 16, 19, 34, 0xd89749);
        ellipse(0, 21, 9, 19, 0xf2db97);

        line(-24, -31, -27, 59, dark, 6);
        line(24, -31, 27, 59, dark, 6);

        rect(-32, 54, 64, 13, brown);
        break;

      // Казахская степь.
      case 1:
        rect(-80, -63, 160, 124, blue);

        circle(40, -35, 17, cream);

        triangle(
          -80, 25, -33, -24, 30, 25,
          0xa2ad8b
        );

        triangle(
          -20, 25, 38, -12, 80, 25,
          green
        );

        rect(-80, 25, 160, 36, 0xa79b6c);

        line(-67, 39, 12, 39, cream, 2);
        line(5, 49, 65, 49, cream, 2);
        break;

      // Шанырак.
      case 2:
        g.lineStyle(13, brown);
        g.strokeCircle(0, 0, 61);

        g.lineStyle(6, gold);
        g.strokeCircle(0, 0, 61);

        for (let i = -1; i <= 1; i++) {
          const offset = i * 20;

          const edge = Math.sqrt(
            55 * 55 - offset * offset
          );

          line(
            offset, -edge,
            offset, edge,
            gold, 6
          );

          line(
            -edge, offset,
            edge, offset,
            gold, 6
          );
        }
        break;

      // Домбра.
      case 3:
        ellipse(-30, 29, 69, 96, brown);
        ellipse(-30, 27, 57, 83, gold);

        line(-17, -6, 39, -71, brown, 15);
        line(-17, -6, 39, -71, gold, 8);

        circle(-24, 13, 9, dark);

        line(-43, 48, 39, -70, cream, 1.5);
        line(-38, 52, 44, -67, cream, 1.5);

        rect(30, -78, 22, 10, brown);
        break;

      // Баурсаки.
      case 4:
        ellipse(0, 39, 155, 47, blue);
        ellipse(0, 34, 138, 34, cream);

        for (const [x, y] of [
          [-48, 16],
          [-15, 25],
          [29, 20],
          [51, 4],
          [-30, -14],
          [12, -12],
          [0, -36],
        ]) {
          ellipse(x, y, 41, 33, brown);

          ellipse(
            x, y - 4,
            39, 28,
            0xd6a15c
          );

          ellipse(
            x - 6, y - 9,
            12, 6,
            cream
          );
        }
        break;
    }
  }

  update(delta) {
    if (!this.active) return;

    this.elapsed = Math.min(
      DURATION,
      this.elapsed + delta
    );

    const remaining = DURATION - this.elapsed;

    const appear = Math.min(
      1,
      this.elapsed / 350
    );

    const disappear = Math.min(
      1,
      remaining / 250
    );

    const alpha = Math.min(
      appear,
      disappear
    );

    const ease = 1 - Math.pow(1 - appear, 3);

    this.dim.setAlpha(alpha);
    this.card.setAlpha(alpha);

    this.card.y =
      this.scene.scale.height / 2 +
      18 * (1 - ease);

    this.glow.setAlpha(
      0.3 + 0.7 * Math.exp(-this.elapsed / 800)
    );

    this.progressBar.setScale(
      remaining / DURATION,
      1
    );

    this.countdown.setText(
      `${this.labels.resume} ${Math.ceil(remaining / 1000)} ${this.labels.seconds}`
    );

    if (this.elapsed >= DURATION) {
      this.finish();
    }
  }

  finish() {
    this.active = false;

    this.card.destroy();
    this.dim.destroy();

    this.scene.physics.world.resume();
    this.scene.tweens.resumeAll();
  }
}