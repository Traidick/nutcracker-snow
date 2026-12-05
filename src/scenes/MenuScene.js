import Phaser from 'phaser';
import { LEVELS } from '../config/level.js';
import { getCompleted } from '../systems/Progress.js';
import { getTotalScore } from '../systems/ScoreSystem.js';
import { t, getLanguage, setLanguage } from '../systems/lang.js';

const WIDTH = 1280;
const HEIGHT = 720;

const C = {
  gold: 0xcaa96b,
  goldDark: 0x8b6c3b,
  goldLight: 0xe9d5a5,
  blue: 0x1f3f5b,
  blueLight: 0x335d7a,
  blueDark: 0x15293e,
  panel: 0x102032,
  ink: 0x0d1a28,
};

function rect(g, x, y, w, h, color, alpha = 1) {
  g.fillStyle(color, alpha);
  g.fillRect(x, y, w, h);
}

function circle(g, x, y, r, color, alpha = 1) {
  g.fillStyle(color, alpha);
  g.fillCircle(x, y, r);
}

function ellipse(g, x, y, w, h, color, alpha = 1) {
  g.fillStyle(color, alpha);
  g.fillEllipse(x, y, w, h);
}

function line(g, x1, y1, x2, y2, color, width = 1, alpha = 1) {
  g.lineStyle(width, color, alpha);
  g.lineBetween(x1, y1, x2, y2);
}

function polygon(g, points, color, alpha = 1) {
  g.fillStyle(color, alpha);
  g.fillPoints(points.map(([x, y]) => ({ x, y })), true);
}

export default class MenuScene extends Phaser.Scene {
  constructor() {
    super('MenuScene');
  }

  create() {
    this.completed = getCompleted();
    this.snowflakes = [];
    this.windLines = [];
    this.cameras.main.setBackgroundColor('#142337');

    this.drawSky();
    this.drawMountains();
    this.drawForest();
    this.drawCastle();
    this.drawGround();
    this.drawNutcracker();
    this.createSnow();
    this.createWind();
    this.drawFrame();
    this.createHeader();
    this.createNavigation();
    this.createLanguages();
    this.createBottomInfo();
    this.createKaragandaBadge();

    this.cameras.main.fadeIn(400);
  }

  drawSky() {
    const g = this.add.graphics();
    const colors = [
      0x0f2237, 0x152a40, 0x1a3148,
      0x223a52, 0x2c4860, 0x38566d,
    ];

    colors.forEach((color, i) => {
      rect(g, 0, i * 120, WIDTH, 120, color);
    });

    for (let i = 6; i > 0; i--) {
      circle(g, 1040, 155, 60 + i * 15, 0xf5f0d1, 0.025);
    }

    circle(g, 1040, 155, 62, 0xf1ecc8);

    for (let i = 0; i < 60; i++) {
      const x = Phaser.Math.Between(20, WIDTH - 20);
      const y = Phaser.Math.Between(10, 330);
      circle(g, x, y, Phaser.Math.FloatBetween(0.8, 2), 0xe7eef2, 0.45);
    }
  }

  drawMountains() {
    const g = this.add.graphics();
    const mountains = [
      [120, 300, 260, 0x294055],
      [355, 265, 300, 0x334a5f],
      [620, 300, 270, 0x243b50],
      [850, 245, 260, 0x31495f],
      [1120, 290, 300, 0x243a50],
    ];

    for (const [x, y, size, color] of mountains) {
      polygon(g, [[x - size, 540], [x, y], [x + size, 540]], color);

      polygon(g, [
        [x - 58, y + 74],
        [x, y],
        [x + 52, y + 74],
      ], 0xaab9c2, 0.85);
    }
  }

  drawForest() {
    const g = this.add.graphics();
    const trees = [
      [95, 535, 0.85], [160, 560, 1.2],
      [250, 545, 0.95], [325, 565, 1.25],
      [445, 550, 0.95], [540, 550, 0.9],
      [630, 560, 1.1], [710, 550, 0.85],
      [1095, 550, 0.9], [1175, 565, 1.2],
      [1250, 548, 0.95],
    ];

    for (const [x, y, s] of trees) {
      rect(g, x - 5 * s, y - 16 * s, 10 * s, 28 * s, 0x213643);

      for (let i = 2; i >= 0; i--) {
        const top = y - 140 * s + i * 36 * s;
        const w = (28 + i * 14) * s;

        polygon(g, [
          [x - w, top + 75 * s],
          [x, top],
          [x + w, top + 75 * s],
        ], 0x243f4f);

        polygon(g, [
          [x - w * 0.58, top + 36 * s],
          [x, top],
          [x + w * 0.58, top + 36 * s],
        ], 0xb4c3ca, 0.85);
      }
    }
  }

  drawCastle() {
    const g = this.add.graphics();
    const towers = [
      [775, 292, 104, 242, 110],
      [875, 210, 175, 324, 138],
      [1040, 292, 104, 242, 110],
    ];

    towers.forEach(([x, y, w, h, roof], i) => {
      rect(g, x, y, w, h, i === 1 ? 0x6d8290 : 0x5a6f80);
      rect(g, x, y, 20, h, 0x445b6f, 0.4);

      polygon(g, [
        [x - 13, y],
        [x + w / 2, y - roof],
        [x + w + 13, y],
      ], 0x30485c);

      polygon(g, [
        [x - 13, y],
        [x + w / 2, y - roof],
        [x + w / 2 + 20, y - roof + 28],
      ], 0xdde6ea);

      for (let by = y + 10; by < y + h - 15; by += 26) {
        line(g, x + 4, by, x + w - 4, by, 0x40576b, 1, 0.12);
      }
    });

    const windows = [
      [826, 355], [826, 431],
      [935, 285], [995, 355],
      [935, 425], [1079, 355], [1079, 431],
    ];

    for (const [x, y] of windows) {
      circle(g, x, y, 26, 0xf0d490, 0.045);
      circle(g, x, y, 17, 0xf0d490, 0.08);
      g.fillStyle(0xe0b76a);
      g.fillRoundedRect(x - 8, y - 14, 16, 28, 4);
      line(g, x, y - 12, x, y + 12, 0x95784e, 1);
    }

    circle(g, 963, 463, 33, 0x203546);
    rect(g, 930, 463, 66, 72, 0x203546);
    rect(g, 959, 457, 3, 77, 0x405568);

    for (let i = 0; i < 4; i++) {
      line(g, 940 + i * 14, 475, 940 + i * 14, 530, 0x405568, 1);
    }
  }

  drawGround() {
    const g = this.add.graphics();
    const back = [];
    const front = [];

    for (let x = 0; x <= WIDTH; x += 16) {
      back.push({ x, y: 565 + Math.sin(x / 170) * 26 });
      front.push({ x, y: 635 + Math.sin(x / 210 + 1.2) * 23 });
    }

    back.push({ x: WIDTH, y: HEIGHT }, { x: 0, y: HEIGHT });
    front.push({ x: WIDTH, y: HEIGHT }, { x: 0, y: HEIGHT });

    g.fillStyle(0x98afbc);
    g.fillPoints(back, true);
    g.fillStyle(0xccdbe3);
    g.fillPoints(front, true);

    polygon(g, [
      [945, 535], [980, 535],
      [1025, HEIGHT], [810, HEIGHT],
    ], 0xe8f0f5, 0.68);

    for (let i = 0; i < 9; i++) {
      ellipse(g, 70 + i * 145, 620 + (i % 3) * 25, 80, 10, 0xf2f7fa, 0.35);
    }
  }

  drawNutcracker() {
    const g = this.add.graphics().setDepth(12);
    g.setPosition(1180, 490);

    const ink = 0x101c28;
    const red = 0x963b43;
    const redDark = 0x572b38;
    const navy = 0x25394d;
    const navyLight = 0x40586b;
    const gold = C.gold;
    const goldLight = C.goldLight;

    const poly = (points, color, outline = true) => {
      polygon(g, points, color);
      if (!outline) return;

      g.lineStyle(2, ink);
      for (let i = 0; i < points.length; i++) {
        const a = points[i];
        const b = points[(i + 1) % points.length];
        g.lineBetween(a[0], a[1], b[0], b[1]);
      }
    };

    // Корпус и левая рука
    poly([[-74, 121], [84, 118], [115, 270], [-94, 270]], redDark);

    poly([
      [-32, -78], [-79, -55], [-104, -6], [-77, 79],
      [-61, 168], [96, 168], [128, 16], [97, -44], [45, -77],
    ], red);

    poly([
      [-79, -55], [-104, -6], [-77, 79],
      [-61, 168], [-33, 168], [-59, 17],
    ], redDark, false);

    poly([
      [-78, -48], [-119, -31], [-148, 53],
      [-132, 92], [-89, 73], [-80, 20], [-57, -14],
    ], red);

    poly([
      [-119, -31], [-148, 53], [-132, 92],
      [-118, 70], [-132, 46], [-102, -18],
    ], redDark, false);

    poly([[-112, -20], [-134, 35], [-118, 23], [-93, -15]], 0xc05255, false);

    // Предплечье и перчатка
    poly([
      [-149, 53], [-167, 20], [-188, 33],
      [-181, 74], [-157, 99], [-133, 92],
    ], navy);

    poly([[-188, 33], [-167, 20], [-158, 38], [-179, 52]], gold);
    line(g, -184, 35, -167, 24, goldLight, 2);

    poly([
      [-188, 32], [-205, 18], [-210, 2],
      [-195, -10], [-176, -4], [-166, 12], [-167, 23],
    ], navy);

    // Снежок
    circle(g, -197, -16, 29, 0x7898ae);
    circle(g, -197, -17, 27, 0xa8c7da);
    circle(g, -203, -22, 23, 0xeaf4fa);
    ellipse(g, -209, -31, 17, 9, 0xffffff);

    poly([
      [-181, -6], [-172, 2], [-176, 17],
      [-191, 19], [-199, 11], [-189, 8],
    ], navy);

    // Воротник и плащ
    poly([[-39, -99], [-34, -64], [0, -46], [48, -65], [49, -101]], navy);
    line(g, -34, -68, 0, -52, gold, 3);
    line(g, 0, -52, 48, -69, gold, 3);

    poly([
      [-52, -61], [-8, -44], [56, -65],
      [120, -31], [159, 88], [150, 270],
      [-29, 270], [-57, 165], [-38, 54],
    ], navy);

    poly([
      [-34, -49], [-9, -42], [-11, 71],
      [-25, 163], [-4, 270], [-28, 270],
      [-47, 163], [-36, 53],
    ], navyLight, false);

    poly([
      [28, -47], [56, -65], [120, -31],
      [159, 88], [150, 270], [81, 270],
      [100, 116], [68, 33],
    ], 0x17283a, false);

    line(g, -52, -61, -38, 54, gold, 3);
    line(g, -38, 54, -57, 165, gold, 3);
    line(g, -57, 165, -29, 270, gold, 3);

    ellipse(g, -7, -47, 26, 16, 0x94713e);
    ellipse(g, -8, -50, 16, 8, goldLight);

    // Эполет
    poly([
      [-101, -41], [-78, -57], [-48, -48],
      [-47, -27], [-76, -22], [-106, -25],
    ], gold);

    poly([[-101, -41], [-78, -57], [-48, -48], [-76, -37]], goldLight, false);

    for (let i = 0; i < 7; i++) {
      line(g, -101 + i * 7, -25, -103 + i * 7, -10, 0x8c6e40, 4);
      line(g, -101 + i * 7, -26, -103 + i * 7, -12, gold, 1.5);
    }

    // Затылок и волосы
    poly([
      [-44, -154], [-31, -173], [24, -174],
      [56, -150], [51, -102], [30, -81],
      [-13, -77], [-39, -101],
    ], 0xd6c2a1);

    poly([
      [-47, -155], [-33, -177], [27, -177], [58, -154],
      [57, -120], [44, -131], [43, -100], [24, -114],
      [18, -92], [1, -110], [-12, -92], [-23, -116],
      [-37, -99], [-39, -132], [-54, -117],
    ], 0xc9c4b4);

    poly([
      [-44, -153], [-24, -165], [-9, -142],
      [-21, -119], [-33, -139], [-44, -126],
    ], 0xf1eee0, false);

    poly([
      [-10, -166], [10, -169], [29, -140],
      [18, -118], [7, -140], [-5, -115],
    ], 0xe4e0d2, false);

    poly([
      [34, -164], [53, -148],
      [45, -121], [30, -136],
    ], 0x92978f, false);

    // Колпак
    poly([
      [-40, -231], [-20, -244], [49, -241],
      [78, -228], [64, -163], [-48, -166],
    ], 0x1b2b3e);

    poly([
      [-40, -231], [-20, -244], [49, -241],
      [78, -228], [45, -217], [-18, -220],
    ], navyLight);

    poly([
      [-36, -228], [-18, -220], [-10, -170],
      [-43, -169],
    ], 0x3d5367, false);

    poly([[-48, -183], [64, -181], [64, -168], [-46, -170]], gold);
    poly([[-49, -167], [65, -165], [71, -156], [-54, -159]], ink);

    line(g, -33, -216, -20, -190, redDark, 4);
    line(g, -20, -190, 1, -185, redDark, 4);
    line(g, 1, -185, 25, -193, redDark, 4);

    ellipse(g, -102, -46, 10, 3, 0xf0f5f8, 0.8);
    ellipse(g, -87, -44, 8, 3, 0xf0f5f8, 0.6);
    ellipse(g, -20, -236, 8, 2.5, 0xf0f5f8, 0.7);
  }

  drawFrame() {
    const g = this.add.graphics().setDepth(19);
    g.lineStyle(2, C.gold, 0.65);
    g.strokeRect(18, 18, WIDTH - 36, HEIGHT - 36);

    for (const [x, y, dx, dy] of [
      [18, 18, 1, 1],
      [WIDTH - 18, 18, -1, 1],
      [18, HEIGHT - 18, 1, -1],
      [WIDTH - 18, HEIGHT - 18, -1, -1],
    ]) {
      polygon(g, [
        [x, y],
        [x + 25 * dx, y],
        [x, y + 25 * dy],
      ], C.gold);
    }
  }

  createHeader() {
    const g = this.add.graphics().setDepth(20);

    polygon(g, [
      [280, 40], [920, 40], [950, 67],
      [932, 166], [268, 166], [250, 67],
    ], C.goldDark);

    polygon(g, [
      [289, 45], [911, 45], [942, 69],
      [925, 160], [275, 160], [258, 69],
    ], C.gold);

    polygon(g, [
      [293, 49], [907, 49], [936, 70],
      [919, 155], [281, 155], [264, 70],
    ], C.blueDark);

    line(g, 310, 57, 890, 57, C.gold, 1, 0.6);
    line(g, 300, 147, 900, 147, C.gold, 1, 0.6);

    this.drawStar(g, 280, 102, C.goldLight);
    this.drawStar(g, 920, 102, C.goldLight);

    const title = this.add.text(600, 88, t('title'), {
      fontFamily: 'Georgia',
      fontSize: '52px',
      fontStyle: 'bold',
      color: '#f1e6d0',
      stroke: '#604a2c',
      strokeThickness: 2,
    }).setOrigin(0.5).setDepth(22);

    title.setScale(Math.min(1, 570 / title.width));

    const subtitle = this.add.text(600, 130, t('subtitle'), {
      fontFamily: 'Georgia',
      fontSize: '23px',
      fontStyle: 'bold',
      color: '#e9d5a5',
    }).setOrigin(0.5).setDepth(22);

    subtitle.setScale(Math.min(1, 580 / subtitle.width));
  }
  createNavigation() {
    const hasProgress = this.completed > 0 && this.completed < LEVELS.length;

    this.createButton(60, 230, 400, 56, t(hasProgress ? 'continue' : 'play'), () => {
      if (hasProgress) {
        this.scene.start('GameScene', {
          levelIndex: this.completed,
          elapsedMs: 0,
        });
      } else {
        this.scene.start('TutorialScene');
      }
    }, true);

    this.createButton(60, 302, 400, 56, t('levels'), () => {
      this.scene.start('LevelSelectScene');
    });

    this.createButton(60, 374, 400, 56, t('records'), () => {
      this.scene.start('LeaderboardScene');
    });

    this.createButton(60, 446, 400, 56, t('help'), () => {
      this.scene.start('TutorialScene', { helpOnly: true });
    });
  }

  drawStar(g, x, y, color) {
    polygon(g, [
      [x, y - 10], [x + 3, y - 3],
      [x + 10, y], [x + 3, y + 3],
      [x, y + 10], [x - 3, y + 3],
      [x - 10, y], [x - 3, y - 3],
    ], color);
  }

  createButton(x, y, w, h, label, action, primary = false) {
    const g = this.add.graphics().setDepth(20);

    const draw = hovered => {
      g.clear();

      polygon(g, [
        [x + 14, y + 5], [x + w - 14, y + 5],
        [x + w, y + h / 2 + 5],
        [x + w - 14, y + h + 5],
        [x + 14, y + h + 5], [x, y + h / 2 + 5],
      ], C.ink, 0.35);

      polygon(g, [
        [x + 14, y], [x + w - 14, y],
        [x + w, y + h / 2],
        [x + w - 14, y + h],
        [x + 14, y + h], [x, y + h / 2],
      ], hovered ? C.goldLight : C.goldDark);

      polygon(g, [
        [x + 17, y + 3], [x + w - 17, y + 3],
        [x + w - 4, y + h / 2],
        [x + w - 17, y + h - 3],
        [x + 17, y + h - 3], [x + 4, y + h / 2],
      ], C.gold);

      polygon(g, [
        [x + 20, y + 6], [x + w - 20, y + 6],
        [x + w - 8, y + h / 2],
        [x + w - 20, y + h - 6],
        [x + 20, y + h - 6], [x + 8, y + h / 2],
      ], hovered || primary ? C.blueLight : C.blue);

      line(g, x + 35, y + 10, x + w - 35, y + 10, C.gold, 1, 0.5);
      line(g, x + 35, y + h - 10, x + w - 35, y + h - 10, C.gold, 1, 0.5);

      this.drawStar(g, x + 17, y + h / 2, C.goldLight);
      this.drawStar(g, x + w - 17, y + h / 2, C.goldLight);
    };

    draw(false);

    const text = this.add.text(x + w / 2, y + h / 2, label, {
      fontFamily: 'Georgia',
      fontSize: '24px',
      fontStyle: 'bold',
      color: '#f1e6d0',
      stroke: '#142337',
      strokeThickness: 2,
    }).setOrigin(0.5).setDepth(22);

    const scale = Math.min(1, (w - 65) / text.width);
    text.setScale(scale);

    const hit = this.add.rectangle(
      x + w / 2, y + h / 2, w, h, 0x000000, 0.001
    ).setDepth(23).setInteractive({ useHandCursor: true });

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

  createLanguages() {
    const items = [
      ['kk', 'ҚАЗ'],
      ['ru', 'РУС'],
      ['en', 'ENG'],
    ];

    items.forEach(([code, label], i) => {
      const active = getLanguage() === code;
      const x = 1020 + i * 82;

      const button = this.add.rectangle(
        x, 42, 74, 34, active ? C.blueLight : C.blueDark
      ).setStrokeStyle(2, active ? C.goldLight : C.goldDark)
        .setDepth(24)
        .setInteractive({ useHandCursor: true });

      this.add.text(x, 42, label, {
        fontFamily: 'Arial',
        fontSize: '17px',
        color: '#f1e6d0',
      }).setOrigin(0.5).setDepth(25);

      button.on('pointerover', () => button.setFillStyle(C.blueLight));

      button.on('pointerout', () => {
        button.setFillStyle(active ? C.blueLight : C.blueDark);
      });

      button.on('pointerdown', () => {
        if (getLanguage() === code) return;
        setLanguage(code);
        this.scene.restart();
      });
    });
  }

  createBottomInfo() {
    const g = this.add.graphics().setDepth(20);
    g.fillStyle(C.panel, 0.94);
    g.fillRoundedRect(60, 534, 400, 132, 4);
    g.lineStyle(1, C.goldDark);
    g.strokeRoundedRect(60, 534, 400, 132, 4);

    this.add.text(80, 550, t('progress', {
      done: this.completed,
      total: LEVELS.length,
    }), {
      fontFamily: 'Arial',
      fontSize: '18px',
      color: '#dce6ec',
    }).setDepth(21);

    this.add.text(440, 550, `${t('score')}: ${getTotalScore()}`, {
      fontFamily: 'Arial',
      fontSize: '18px',
      color: '#e9d5a5',
    }).setOrigin(1, 0).setDepth(21);

    line(g, 80, 584, 440, 584, C.goldDark, 1, 0.7);

    const story = this.add.text(80, 599, t('story'), {
      fontFamily: 'Georgia',
      fontSize: '19px',
      color: '#dce6ec',
      wordWrap: { width: 360 },
      lineSpacing: 4,
    }).setDepth(21);

    if (story.height > 55) {
      story.setScale(55 / story.height);
    }
  }

  createKaragandaBadge() {
    const x = 740;
    const y = 670;

    const button = this.add.rectangle(
      x, y, 228, 42, C.blueDark
    ).setStrokeStyle(2, C.gold)
      .setDepth(21)
      .setInteractive({ useHandCursor: true });

    this.add.text(x, y, 'ҚАРАҒАНДЫ', {
      fontFamily: 'Georgia',
      fontSize: '19px',
      color: '#e9d5a5',
    }).setOrigin(0.5).setDepth(22);

    const info = this.add.text(x, y - 58, t('menuEgg'), {
      fontFamily: 'Arial',
      fontSize: '17px',
      color: '#e9d5a5',
      backgroundColor: '#15293e',
      padding: { x: 14, y: 10 },
      align: 'center',
      wordWrap: { width: 290 },
    }).setOrigin(0.5).setDepth(23).setVisible(false);

    button.on('pointerover', () => button.setFillStyle(C.blueLight));
    button.on('pointerout', () => button.setFillStyle(C.blueDark));
    button.on('pointerdown', () => info.setVisible(!info.visible));
  }

  createSnow() {
    for (let i = 0; i < 145; i++) {
      const radius = Phaser.Math.FloatBetween(1, 3.2);

      const flake = this.add.circle(
        Phaser.Math.Between(0, WIDTH),
        Phaser.Math.Between(0, HEIGHT),
        radius,
        0xffffff,
        Phaser.Math.FloatBetween(0.18, 0.78)
      ).setDepth(radius > 2 ? 18 : 10);

      this.snowflakes.push({
        object: flake,
        speed: Phaser.Math.Between(22, 95),
        drift: Phaser.Math.Between(8, 34),
        phase: Phaser.Math.FloatBetween(0, Math.PI * 2),
      });
    }
  }

  createWind() {
    for (let i = 0; i < 18; i++) {
      const wind = this.add.rectangle(
        Phaser.Math.Between(0, WIDTH),
        Phaser.Math.Between(150, 680),
        Phaser.Math.Between(40, 120),
        2, 0xe8eef2, 0.08
      ).setAngle(13).setDepth(16);

      this.windLines.push({
        object: wind,
        speed: Phaser.Math.Between(170, 300),
        phase: Phaser.Math.FloatBetween(0, Math.PI * 2),
      });
    }
  }

  update(time, delta) {
    const dt = Math.min(delta, 50) / 1000;
    const gust = 38 + Math.sin(time / 1100) * 24;

    for (const flake of this.snowflakes) {
      const { object, speed, drift, phase } = flake;

      object.y += speed * dt;
      object.x += (drift + gust + Math.sin(time / 700 + phase) * 10) * dt;

      if (object.y > HEIGHT + 10) {
        object.y = -10;
        object.x = Phaser.Math.Between(0, WIDTH);
      }

      if (object.x > WIDTH + 20) object.x = -20;
      if (object.x < -20) object.x = WIDTH + 20;
    }

    for (const wind of this.windLines) {
      const { object, speed, phase } = wind;

      object.x += speed * dt;
      object.y += 12 * dt;
      object.setAlpha(0.04 + (Math.sin(time / 550 + phase) + 1) * 0.035);

      if (object.x > WIDTH + 120 || object.y > HEIGHT + 20) {
        object.x = -120;
        object.y = Phaser.Math.Between(140, 690);
      }
    }
  }
}