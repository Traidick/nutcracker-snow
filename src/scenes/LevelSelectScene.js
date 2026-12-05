import Phaser from 'phaser';
import { LEVELS } from '../config/level.js';
import { getCompleted, isUnlocked } from '../systems/Progress.js';
import { getLanguage, levelName, t } from '../systems/lang.js';

const TEXT = {
  ru: {
    title: 'ВЫБОР УРОВНЯ',
    progress: 'Пройдено лабиринтов',
    boss: 'Мышиный король',
    final: 'ФИНАЛЬНАЯ БИТВА',
    play: 'ИГРАТЬ',
    passed: 'ПРОЙДЕН',
    locked: 'ЗАКРЫТ',
    direct: 'ИГРАТЬ СРАЗУ',
  },
  en: {
    title: 'LEVEL SELECT',
    progress: 'Mazes completed',
    boss: 'The Mouse King',
    final: 'FINAL BATTLE',
    play: 'PLAY',
    passed: 'COMPLETED',
    locked: 'LOCKED',
    direct: 'PLAY NOW',
  },
  kk: {
    title: 'ДЕҢГЕЙ ТАҢДАУ',
    progress: 'Өтілген лабиринттер',
    boss: 'Тышқан патшасы',
    final: 'СОҢҒЫ ШАЙҚАС',
    play: 'ОЙНАУ',
    passed: 'АЯҚТАЛДЫ',
    locked: 'ЖАБЫҚ',
    direct: 'БІРДЕН ОЙНАУ',
  },
};

export default class LevelSelectScene extends Phaser.Scene {
  constructor() {
    super('LevelSelectScene');
  }

  create() {
    this.words = TEXT[getLanguage()] ?? TEXT.ru;
    this.completed = getCompleted();

    this.cameras.main.setBackgroundColor('#101e30');
    this.cameras.main.fadeIn(350);

    const frame = this.add.graphics();

    frame.lineStyle(2, 0x80633c);
    frame.strokeRect(18, 18, 1244, 684);

    frame.lineStyle(1, 0xc9ae72, 0.5);
    frame.strokeRect(24, 24, 1232, 672);

    this.add.rectangle(
      640, 82, 760, 92, 0x182e44
    ).setStrokeStyle(3, 0xc9ae72);

    this.label(
      640, 65,
      this.words.title,
      37, '#f0d99c', 710, true
    );

    this.label(
      640, 106,
      `${this.words.progress}: ${this.completed}/${LEVELS.length}`,
      19, '#b8cedd', 710
    );

    const count = LEVELS.length + 1;
    const cols = Math.max(3, Math.ceil(count / 2));
    const gap = 22;

    const width = Math.min(
      330,
      (1100 - gap * (cols - 1)) / cols
    );

    for (let index = 0; index < count; index++) {
      const row = Math.floor(index / cols);
      const col = index % cols;

      const inRow = Math.min(
        cols,
        count - row * cols
      );

      const x =
        640 +
        (col - (inRow - 1) / 2) *
        (width + gap);

      const y = 250 + row * 208;

      this.createCard(index, x, y, width);
    }

    const back = this.add.rectangle(
      640, 645, 400, 50, 0x243e57
    ).setStrokeStyle(
      2, 0xc9ae72
    ).setInteractive({
      useHandCursor: true
    });

    this.label(
      640, 645,
      t('menu'),
      23, '#fff0cb', 370, true
    );

    back.on('pointerover', () => {
      back.setFillStyle(0x345773);
    });

    back.on('pointerout', () => {
      back.setFillStyle(0x243e57);
    });

    back.once('pointerdown', () => {
      this.scene.start('MenuScene');
    });

    this.escapeKey =
      this.input.keyboard.addKey('ESC');
  }

  label(x, y, value, size, color, maxWidth, bold = false) {
    const text = this.add.text(x, y, value, {
      fontFamily: bold ? 'Georgia' : 'Arial',
      fontSize: `${size}px`,
      fontStyle: bold ? 'bold' : 'normal',
      color,
      align: 'center',
    }).setOrigin(0.5);

    if (text.width > maxWidth) {
      text.setScale(maxWidth / text.width);
    }

    return text;
  }

  createCard(index, x, y, width) {
    const boss = index === LEVELS.length;
    const unlocked = boss || isUnlocked(index);

    const passed =
      !boss && index < this.completed;

    const color = boss
      ? 0x532f3e
      : passed
        ? 0x224c48
        : unlocked
          ? 0x203b52
          : 0x1b293a;

    const border = boss
      ? 0xc9ae72
      : passed
        ? 0x71b49a
        : unlocked
          ? 0x729cc3
          : 0x394b60;

    const bright = unlocked
      ? '#eaf3ff'
      : '#8294a8';

    const card = this.add.rectangle(
      x, y, width, 176, color
    ).setStrokeStyle(2, border);

    this.add.rectangle(
      x,
      y + 48,
      width - 28,
      1,
      border
    );

    // Номера уровней без ведущих нулей.
    this.label(
      x,
      y - 55,
      String(index + 1),
      40,
      boss ? '#f0d99c' : bright,
      width - 24,
      true
    );

    const name = boss
      ? this.words.boss
      : (levelName(index) || LEVELS[index].name);

    this.label(
      x,
      y - 4,
      name,
      23,
      bright,
      width - 28,
      true
    );

    if (boss) {
      this.label(
        x,
        y + 28,
        this.words.final,
        15,
        '#e4c68b',
        width - 24
      );
    }

    const status = boss
      ? this.words.direct
      : passed
        ? this.words.passed
        : unlocked
          ? this.words.play
          : this.words.locked;

    this.label(
      x,
      y + 65,
      status,
      15,
      boss
        ? '#f0d99c'
        : passed
          ? '#94d9ba'
          : bright,
      width - 24
    );

    if (!unlocked) return;

    card.setInteractive({
      useHandCursor: true
    });

    card.on('pointerover', () => {
      card.setFillStyle(
        boss
          ? 0x784052
          : passed
            ? 0x30645c
            : 0x345773
      );
    });

    card.on('pointerout', () => {
      card.setFillStyle(color);
    });

    card.once('pointerdown', () => {
      this.startLevel(index);
    });
  }

  startLevel(index) {
    if (index === LEVELS.length) {
      this.scene.start('BossScene', {
        levelIndex: LEVELS.length - 1,
        elapsedMs: 0,
        levelElapsedMs: 0,
        stars: 0,
        health: 3,
      });

      return;
    }

    if (!isUnlocked(index)) return;

    this.scene.start('GameScene', {
      levelIndex: index,
      elapsedMs: 0,
    });
  }

  update() {
    if (
      Phaser.Input.Keyboard.JustDown(
        this.escapeKey
      )
    ) {
      this.scene.start('MenuScene');
    }
  }
}