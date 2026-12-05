import Phaser from 'phaser';
import { t, getLanguage } from '../systems/lang.js';

const C = {
  gold: 0xcaa96b,
  goldDark: 0x8b6c3b,
  goldLight: 0xe9d5a5,
  panel: 0x192d40,
  blue: 0x1f3f5b,
  hover: 0x335d7a,
  border: 0x526474,
  background: 0x122338,
};

const TEXT = {
  ru: {
    goal: 'ЦЕЛЬ ИГРЫ',
    goalInfo: 'Пройди пять снежных лабиринтов, победи Мышиного короля и освободи захваченные игрушки.',
    controls: 'УПРАВЛЕНИЕ',
    rules: 'ПРАВИЛА ИГРЫ',
    boss: 'ФИНАЛЬНАЯ БИТВА',
    mouseButton: 'ЛКМ',
    movement: 'Передвижение',
    arrows: 'Также можно использовать стрелки',
    interaction: 'Взаимодействие',
    pickup: 'Пасхалки и подбор снежков',
    throw: 'Бросок снежка',
    charge: 'Наведи курсор и нажми ЛКМ',
    pause: 'Пауза',
    pauseInfo: 'Остановка игры и меню',
    stars: 'Собирай звёзды',
    starsInfo: 'Они открывают выход из лабиринта',
    weather: 'Следи за погодой',
    weatherInfo: 'Снег меняет проходы и скорость',
    health: 'Береги три жизни',
    healthInfo: 'Избегай мышей-разведчиков',
    secrets: 'Находи секреты',
    secretsInfo: 'Пять пасхалок Казахстана',
    records: 'Устанавливай рекорды',
    recordsInfo: 'Очки, время и жизни влияют на результат',
    bossInfo: 'Увернись от броска короля и подбери снежок (E).',
    aim: 'Наведи курсор на короля и нажми ЛКМ.',
    ice: '3 HP — заморозка: E × 5',
    mice: '2 HP — атака мышью: E × 10',
  },
  en: {
    goal: 'GAME OBJECTIVE',
    goalInfo: 'Complete five snowy mazes, defeat the Mouse King and rescue the captured toys.',
    controls: 'CONTROLS',
    rules: 'GAME RULES',
    boss: 'FINAL BATTLE',
    mouseButton: 'LMB',
    movement: 'Movement',
    arrows: 'You can also use the arrow keys',
    interaction: 'Interaction',
    pickup: 'Discover secrets and collect snowballs',
    throw: 'Throw snowballs',
    charge: 'Aim and click LMB',
    pause: 'Pause',
    pauseInfo: 'Pause the game and open the menu',
    stars: 'Collect stars',
    starsInfo: 'Collect them all to unlock the exit',
    weather: 'Watch the weather',
    weatherInfo: 'Snow changes passages and movement speed',
    health: 'Protect your three lives',
    healthInfo: 'Avoid patrols and scout mice',
    secrets: 'Discover secrets',
    secretsInfo: 'Five Easter eggs about Kazakhstan',
    records: 'Set new records',
    recordsInfo: 'Stars, time and lives affect your score',
    bossInfo: 'Dodge the King’s throw and pick up the snowball (E).',
    aim: 'Aim at the King and click LMB.',
    ice: '3 HP — frozen: press E × 5',
    mice: '2 HP — mouse attack: press E × 10',
  },
  kk: {
    goal: 'ОЙЫННЫҢ МАҚСАТЫ',
    goalInfo: 'Қарлы бес лабиринттен өтіп, Тышқандар патшасын жеңіп, тұтқындалған ойыншықтарды босат.',
    controls: 'БАСҚАРУ',
    rules: 'ОЙЫН ЕРЕЖЕЛЕРІ',
    boss: 'СОҢҒЫ ШАЙҚАС',
    mouseButton: 'ТСТ',
    movement: 'Қозғалу',
    arrows: 'Бағыттау пернелерін де қолдануға болады',
    interaction: 'Әрекеттесу',
    pickup: 'Құпияларды ашу және қар кесегін алу',
    throw: 'Қар кесегін лақтыру',
    charge: 'Көздеп, сол жақ батырманы бас',
    pause: 'Үзіліс',
    pauseInfo: 'Ойынды тоқтату және мәзірді ашу',
    stars: 'Жұлдыздарды жина',
    starsInfo: 'Олар лабиринттен шығатын жолды ашады',
    weather: 'Ауа райын бақыла',
    weatherInfo: 'Қар жолдар мен қозғалыс жылдамдығын өзгертеді',
    health: 'Үш өміріңді сақта',
    healthInfo: 'Күзетші және барлаушы тышқандардан сақтан',
    secrets: 'Құпияларды тап',
    secretsInfo: 'Қазақстан туралы бес жасырын құпия',
    records: 'Жаңа рекордтар орнат',
    recordsInfo: 'Жұлдыздар, уақыт және өмірлер ұпайға әсер етеді',
    bossInfo: 'Патшаның лақтырған қарынан жалтарып, қар кесегін ал (E).',
    aim: 'Патшаны көздеп, сол жақ батырманы бас.',
    ice: '3 HP — мұздан босану: E × 5',
    mice: '2 HP — тышқаннан босану: E × 10',
  },
};

export default class TutorialScene extends Phaser.Scene {
  constructor() {
    super('TutorialScene');
  }

  init(data = {}) {
    this.helpOnly = data.helpOnly ?? false;
  }

  create() {
    this.labels = TEXT[getLanguage()] ?? TEXT.ru;
    this.snowflakes = [];
    this.cameras.main.setBackgroundColor('#122338');

    this.createBackground();
    this.createHeader();
    this.createControls();
    this.createRules();
    this.createBossGuide();
    this.createNavigation();

    this.input.keyboard.once('keydown-ESC', () => {
      this.scene.start('MenuScene');
    });

    this.cameras.main.fadeIn(350);
  }

  createBackground() {
    const g = this.add.graphics();
    const colors = [0x102032, 0x14273b, 0x182d42, 0x1d3449];

    colors.forEach((color, i) => {
      g.fillStyle(color);
      g.fillRect(0, i * 180, 1280, 180);
    });

    g.lineStyle(2, C.goldDark);
    g.strokeRect(18, 18, 1244, 684);

    for (const [x, y, dx, dy] of [
      [18, 18, 1, 1],
      [1262, 18, -1, 1],
      [18, 702, 1, -1],
      [1262, 702, -1, -1],
    ]) {
      g.fillStyle(C.gold);
      g.fillTriangle(x, y, x + dx * 24, y, x, y + dy * 24);
    }

    for (let i = 0; i < 80; i++) {
      const object = this.add.circle(
        Phaser.Math.Between(20, 1260),
        Phaser.Math.Between(20, 700),
        Phaser.Math.FloatBetween(1, 2.5),
        0xe7f2f8,
        Phaser.Math.FloatBetween(0.15, 0.45)
      );

      this.snowflakes.push({
        object,
        speed: Phaser.Math.Between(15, 45),
        drift: Phaser.Math.Between(5, 15),
      });
    }
  }

  createHeader() {
    const g = this.add.graphics().setDepth(2);

    this.drawPlaque(g, 340, 28, 600, 60, C.blue);
    this.drawDiamond(g, 360, 58, 8, C.goldLight);
    this.drawDiamond(g, 920, 58, 8, C.goldLight);

    this.text(640, 58, t('help'), 36, '#f1e6d0', 510, true)
      .setOrigin(0.5);

    this.text(640, 108, this.labels.goal, 20, '#e9d5a5', 1100, true)
      .setOrigin(0.5);

    this.text(640, 135, this.labels.goalInfo, 20, '#dce6ec', 1152)
      .setOrigin(0.5);
  }

  createPanel(x, y, w, h, title) {
    const g = this.add.graphics().setDepth(2);

    g.fillStyle(0x0b1723, 0.4);
    g.fillRoundedRect(x + 4, y + 5, w, h, 5);
    g.fillStyle(C.panel, 0.97);
    g.fillRoundedRect(x, y, w, h, 5);
    g.lineStyle(1, C.goldDark);
    g.strokeRoundedRect(x, y, w, h, 5);
    g.lineStyle(1, C.border);
    g.lineBetween(x + 28, y + 56, x + w - 28, y + 56);

    this.text(x + 28, y + 19, title, 25, '#e9d5a5', w - 56, true);

    return g;
  }

  createControls() {
    const l = this.labels;

    this.createPanel(64, 156, 558, 348, l.controls);

    ['W', 'A', 'S', 'D'].forEach((key, i) => {
      this.createKey(112 + i * 42, 250, 34, key);
    });

    this.controlText(278, 232, l.movement, l.arrows);

    const rows = [
      ['E', l.interaction, l.pickup],
      [l.mouseButton, l.throw, l.charge],
      ['ESC', l.pause, l.pauseInfo],
    ];

    rows.forEach(([key, title, description], i) => {
      const y = 317 + i * 67;
      this.createKey(175, y, 160, key);
      this.controlText(278, y - 18, title, description);
    });
  }

  controlText(x, y, title, description) {
    this.text(x, y, title, 21, '#f1e6d0', 315);
    this.text(x, y + 27, description, 16, '#a6b8bf', 315);
  }

  createKey(x, y, width, label) {
    this.add.rectangle(x, y + 3, width, 40, 0x101e2d)
      .setDepth(3);

    this.add.rectangle(x, y, width, 40, 0x29465d)
      .setStrokeStyle(1, C.gold)
      .setDepth(3);

    this.text(x, y, label, 20, '#f1e6d0', width - 8, true)
      .setOrigin(0.5);
  }

  createRules() {
    const l = this.labels;

    this.createPanel(658, 156, 558, 348, l.rules);

    const rows = [
      ['star', l.stars, l.starsInfo],
      ['snow', l.weather, l.weatherInfo],
      ['heart', l.health, l.healthInfo],
      ['kz', l.secrets, l.secretsInfo],
      ['record', l.records, l.recordsInfo],
    ];

    rows.forEach(([icon, title, description], i) => {
      const y = 246 + i * 55;

      this.drawRuleIcon(icon, 700, y);
      this.text(741, y - 19, title, 21, '#f1e6d0', 445);
      this.text(741, y + 8, description, 16, '#a6b8bf', 445);
    });
  }

  drawRuleIcon(type, x, y) {
    if (type === 'star') {
      this.add.star(x, y, 5, 7, 16, C.goldLight)
        .setStrokeStyle(1, C.goldDark)
        .setDepth(3);
      return;
    }

    if (type === 'kz') {
      this.add.rectangle(x, y, 38, 28, C.blue)
        .setStrokeStyle(1, C.gold)
        .setDepth(3);

      this.text(x, y, 'KZ', 15, '#e9d5a5', 32, true)
        .setOrigin(0.5);
      return;
    }

    const g = this.add.graphics().setDepth(3);

    if (type === 'snow') {
      g.lineStyle(2, 0xa9d7ee);

      for (let i = 0; i < 6; i++) {
        const angle = i * Math.PI / 3;
        const dx = Math.cos(angle);
        const dy = Math.sin(angle);

        g.lineBetween(x, y, x + dx * 17, y + dy * 17);

        g.lineBetween(
          x + dx * 10,
          y + dy * 10,
          x + dx * 6 - dy * 5,
          y + dy * 6 + dx * 5
        );

        g.lineBetween(
          x + dx * 10,
          y + dy * 10,
          x + dx * 6 + dy * 5,
          y + dy * 6 - dx * 5
        );
      }
    }

    if (type === 'heart') {
      g.fillStyle(0xc66a72);
      g.fillCircle(x - 7, y - 5, 9);
      g.fillCircle(x + 7, y - 5, 9);
      g.fillTriangle(x - 16, y - 2, x + 16, y - 2, x, y + 17);
    }

    if (type === 'record') {
      g.fillStyle(C.gold);
      g.fillRect(x - 13, y - 14, 26, 16);
      g.fillEllipse(x, y + 1, 26, 15);
      g.fillRect(x - 3, y + 5, 6, 10);
      g.fillRect(x - 12, y + 14, 24, 4);
      g.lineStyle(3, C.gold);
      g.strokeRect(x - 20, y - 12, 7, 11);
      g.strokeRect(x + 13, y - 12, 7, 11);
    }
  }

  createBossGuide() {
    const l = this.labels;
    const g = this.add.graphics().setDepth(2);

    g.fillStyle(0x223548);
    g.fillRoundedRect(64, 520, 1152, 104, 5);
    g.lineStyle(1, C.gold);
    g.strokeRoundedRect(64, 520, 1152, 104, 5);
    g.lineStyle(1, C.border);
    g.lineBetween(640, 536, 640, 608);

    this.text(92, 533, l.boss, 22, '#e9d5a5', 520, true);
    this.text(92, 568, l.bossInfo, 18, '#dce6ec', 520);
    this.text(92, 593, l.aim, 16, '#a6b8bf', 520);

    this.drawDiamond(g, 675, 554, 7, 0xa9d7ee);
    this.drawDiamond(g, 675, 592, 7, C.goldLight);

    this.text(696, 554, l.ice, 21, '#a9d7ee', 490)
      .setOrigin(0, 0.5);

    this.text(696, 592, l.mice, 21, '#e9d5a5', 490)
      .setOrigin(0, 0.5);
  }

  createNavigation() {
    const label = this.helpOnly ? t('select') : t('start');

    this.createButton(250, 644, 370, 48, label, () => {
      if (this.helpOnly) {
        this.scene.start('LevelSelectScene');
      } else {
        this.scene.start('GameScene', {
          levelIndex: 0,
          elapsedMs: 0,
        });
      }
    }, true);

    this.createButton(660, 644, 370, 48, t('back'), () => {
      this.scene.start('MenuScene');
    });
  }

  drawPlaque(g, x, y, w, h, color) {
    const shape = (inset, fill) => {
      const points = [
        [x + 14 + inset, y + inset],
        [x + w - 14 - inset, y + inset],
        [x + w - inset, y + h / 2],
        [x + w - 14 - inset, y + h - inset],
        [x + 14 + inset, y + h - inset],
        [x + inset, y + h / 2],
      ];

      g.fillStyle(fill);
      g.fillPoints(points.map(([x, y]) => ({ x, y })), true);
    };

    shape(0, C.goldDark);
    shape(2, C.gold);
    shape(5, color);
  }

  drawDiamond(g, x, y, size, color) {
    g.fillStyle(color);

    g.fillPoints([
      { x, y: y - size },
      { x: x + size, y },
      { x, y: y + size },
      { x: x - size, y },
    ], true);
  }

  createButton(x, y, w, h, label, action, primary = false) {
    const g = this.add.graphics().setDepth(3);
    const color = primary ? C.hover : C.blue;

    const draw = hovered => {
      g.clear();
      this.drawPlaque(g, x, y, w, h, hovered ? C.hover : color);
      this.drawDiamond(g, x + 18, y + h / 2, 7, C.goldLight);
      this.drawDiamond(g, x + w - 18, y + h / 2, 7, C.goldLight);
    };

    draw(false);

    const text = this.text(
      x + w / 2,
      y + h / 2,
      label,
      23,
      '#f1e6d0',
      w - 60,
      true
    ).setOrigin(0.5);

    const scale = text.scaleX;

    const hit = this.add.rectangle(
      x + w / 2,
      y + h / 2,
      w,
      h,
      0x000000,
      0.001
    ).setDepth(6).setInteractive({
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
    }).setDepth(4);

    if (maxWidth && object.width > maxWidth) {
      object.setScale(maxWidth / object.width);
    }

    return object;
  }

  update(time, delta) {
    const dt = Math.min(delta, 50) / 1000;

    for (const flake of this.snowflakes) {
      flake.object.y += flake.speed * dt;
      flake.object.x += flake.drift * dt;

      if (flake.object.y > 730) {
        flake.object.y = -10;
        flake.object.x = Phaser.Math.Between(20, 1260);
      }

      if (flake.object.x > 1290) {
        flake.object.x = -10;
      }
    }
  }
}