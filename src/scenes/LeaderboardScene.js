import Phaser from 'phaser';
import { LEVELS } from '../config/level.js';
import {
  getRecords,
  getTotalScore,
  formatTime,
} from '../systems/ScoreSystem.js';

import {
  t,
  levelName,
} from '../systems/lang.js';

const MEDAL_COLORS = [
  '#ffcf70',
  '#c5d4e2',
  '#d39b71',
  '#a9c4df',
  '#a9c4df',
];

export default class LeaderboardScene extends Phaser.Scene {
  constructor() {
    super('LeaderboardScene');
  }

  init(data = {}) {
    this.selectedLevel = Phaser.Math.Clamp(
      data.levelIndex ?? 0,
      0,
      LEVELS.length - 1
    );
  }

  create() {
    this.cameras.main.setBackgroundColor('#101e30');
    this.cameras.main.fadeIn(350);

    this.add.text(
      640,
      50,
      t('leaderboard'),
      {
        fontFamily: 'Georgia',
        fontSize: '44px',
        fontStyle: 'bold',
        color: '#ffcf70',
      }
    ).setOrigin(0.5);

    this.add.text(
      640,
      103,
      t('totalScore', {
        points: getTotalScore(),
      }),
      {
        fontFamily: 'Arial',
        fontSize: '24px',
        color: '#94d9ba',
      }
    ).setOrigin(0.5);

    this.levelButtons = [];

    this.createLevelButtons();

    this.table = this.add.container(0, 0);

    this.renderTable();

    const back = this.add.text(
      640,
      665,
      t('menu'),
      {
        fontFamily: 'Arial',
        fontSize: '24px',
        color: '#ffffff',
        backgroundColor: '#2f5d8a',
        padding: { x: 35, y: 14 },
      }
    ).setOrigin(0.5);

    back.setInteractive({
      useHandCursor: true,
    });

    back.on('pointerover', () => {
      back.setBackgroundColor('#3d74aa');
    });

    back.on('pointerout', () => {
      back.setBackgroundColor('#2f5d8a');
    });

    back.once('pointerdown', () => {
      this.scene.start('MenuScene');
    });

    this.escapeKey = this.input.keyboard.addKey('ESC');
  }

  createLevelButtons() {
    const spacing = 100;

    const startX =
      640 - (LEVELS.length - 1) * spacing / 2;

    LEVELS.forEach((_, index) => {
      const x = startX + index * spacing;

      const button = this.add.text(
        x,
        164,
        String(index + 1).padStart(2, '0'),
        {
          fontFamily: 'Arial',
          fontSize: '26px',
          fontStyle: 'bold',
          color: '#ffffff',
          backgroundColor: '#20354c',
          padding: { x: 24, y: 13 },
        }
      ).setOrigin(0.5);

      button.setInteractive({
        useHandCursor: true,
      });

      button.on('pointerdown', () => {
        this.selectedLevel = index;

        this.updateButtons();
        this.renderTable();
      });

      this.levelButtons.push(button);
    });

    this.updateButtons();
  }

  updateButtons() {
    this.levelButtons.forEach((button, index) => {
      const active = index === this.selectedLevel;

      button.setBackgroundColor(
        active ? '#386d9e' : '#20354c'
      );

      button.setColor(
        active ? '#ffcf70' : '#ffffff'
      );
    });
  }

  renderTable() {
    this.table.removeAll(true);

    const records = getRecords(
      this.selectedLevel
    );

    this.addTableText(
      640,
      225,
      `${this.selectedLevel + 1}. ${levelName(this.selectedLevel)}`,
      '#dceeff',
      28
    );

    this.addTableText(
      275,
      280,
      t('rank'),
      '#8294a8',
      17
    );

    this.addTableText(
      640,
      280,
      t('score').toUpperCase(),
      '#8294a8',
      17
    );

    this.addTableText(
      1005,
      280,
      t('time').toUpperCase(),
      '#8294a8',
      17
    );

    for (let i = 0; i < 5; i++) {
      this.createRecordRow(
        i,
        325 + i * 60,
        records[i]
      );
    }

    this.addTableText(
      640,
      605,
      t(records.length ? 'bestAttempts' : 'noRecords'),
      '#a9c4df',
      19
    );
  }

  createRecordRow(index, y, record) {
    const background = this.add.rectangle(
      640,
      y,
      920,
      52,
      index === 0 && record
        ? 0x35402e
        : 0x20354c
    );

    this.table.add(background);

    this.addTableText(
      275,
      y,
      `#${index + 1}`,
      MEDAL_COLORS[index],
      25
    );

    this.addTableText(
      640,
      y,
      record ? String(record.score) : '—',
      record ? '#ffcf70' : '#65788d',
      27
    );

    this.addTableText(
      1005,
      y,
      record ? formatTime(record.timeMs) : '—',
      record ? '#dceeff' : '#65788d',
      24
    );
  }

  addTableText(x, y, value, color, fontSize) {
    const text = this.add.text(
      x,
      y,
      value,
      {
        fontFamily: 'Arial',
        fontSize: `${fontSize}px`,
        color,
      }
    ).setOrigin(0.5);

    this.table.add(text);

    return text;
  }

  update() {
    if (
      Phaser.Input.Keyboard.JustDown(this.escapeKey)
    ) {
      this.scene.start('MenuScene');
    }
  }
}