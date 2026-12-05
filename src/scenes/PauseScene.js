import Phaser from 'phaser';

import { getLanguage } from '../systems/lang.js';

const TEXT = {
  ru: {
    title: 'ПАУЗА',
    continue: 'ПРОДОЛЖИТЬ',
    restart: 'ЗАНОВО',
    menu: 'ГЛАВНОЕ МЕНЮ',
  },

  en: {
    title: 'PAUSED',
    continue: 'RESUME',
    restart: 'RESTART',
    menu: 'MAIN MENU',
  },

  kk: {
    title: 'ҮЗІЛІС',
    continue: 'ЖАЛҒАСТЫРУ',
    restart: 'ҚАЙТА БАСТАУ',
    menu: 'БАСТЫ МӘЗІР',
  },
};

const COLORS = {
  panel: 0x192d3d,
  button: 0x253d54,
  hover: 0x386175,
  gold: 0xc9ae72,
  border: 0x526474,
};

export function withPause(SceneClass) {
  return class extends SceneClass {
    create() {
      super.create();

      this.pauseRequested = false;

      this.createPauseButton();
    }

    createPauseButton() {
      const button = this.add.rectangle(
        46,
        40,
        56,
        48,
        COLORS.button
      ).setStrokeStyle(
        2,
        COLORS.gold
      ).setDepth(50);

      const icon = this.add.graphics();

      icon.fillStyle(0xe4c68b);

      icon.fillRoundedRect(
        36, 29, 7, 22, 1
      );

      icon.fillRoundedRect(
        49, 29, 7, 22, 1
      );

      icon.setDepth(51);

      button.setInteractive({
        useHandCursor: true,
      });

      button.on('pointerover', () => {
        button.setFillStyle(COLORS.hover);
      });

      button.on('pointerout', () => {
        button.setFillStyle(COLORS.button);
      });

      button.on(
        'pointerdown',
        (pointer, localX, localY, event) => {
          event.stopPropagation();

          this.openPauseMenu();
        }
      );
    }

    openPauseMenu() {
      if (
        this.finished ||
        this.pauseRequested ||
        this.pashalka?.active
      ) {
        return;
      }

      this.pauseRequested = true;

      const sourceKey = this.sys.settings.key;

      let restartData;

      if (sourceKey === 'BossScene') {
        restartData = {
          ...this.checkpoint,
        };

        // Отменяем незавершённый бросок.
        this.charging = false;
        this.charge = 0;
      } else {
        restartData = {
          levelIndex: this.levelIndex,
          elapsedMs: this.elapsedMs,
        };

        this.player.body.setVelocity(0, 0);
      }

      this.scene.pause();

      this.scene.launch('PauseScene', {
        sourceKey,
        restartData,
      });
    }

    update(time, delta) {
      if (this.pauseRequested) return;

      // Не мешаем анимации пасхалки.
      if (this.pashalka?.active) {
        super.update(time, delta);
        return;
      }

      if (
        this.keys?.ESC &&
        Phaser.Input.Keyboard.JustDown(this.keys.ESC)
      ) {
        this.openPauseMenu();
        return;
      }

      super.update(time, delta);
    }
  };
}

export default class PauseScene extends Phaser.Scene {
  constructor() {
    super('PauseScene');
  }

  init(data = {}) {
    this.sourceKey = data.sourceKey;
    this.restartData = data.restartData ?? {};

    this.closing = false;
  }

  create() {
    const { width, height } = this.scale;

    this.labels =
      TEXT[getLanguage()] ?? TEXT.ru;

    this.scene.bringToTop();

    const dim = this.add.rectangle(
      width / 2,
      height / 2,
      width,
      height,
      0x050a12,
      0.73
    );

    dim.setInteractive();

    this.createPanel();
    this.createTitle();

    this.createButton(
      295,
      this.labels.continue,
      () => this.resumeGame(),
      true
    );

    this.createButton(
      385,
      this.labels.restart,
      () => this.restartGame()
    );

    this.createButton(
      475,
      this.labels.menu,
      () => this.returnToMenu()
    );

    this.add.text(
      640,
      560,
      this.labels.hint,
      {
        fontFamily: 'Arial',
        fontSize: '19px',
        color: '#a6b8bf',
      }
    ).setOrigin(0.5);

    this.onEscape = event => {
      if (!event.repeat) {
        this.resumeGame();
      }
    };

    this.input.keyboard.on(
      'keydown-ESC',
      this.onEscape
    );

    this.events.once('shutdown', () => {
      this.input.keyboard.off(
        'keydown-ESC',
        this.onEscape
      );
    });

    this.cameras.main.fadeIn(180);
  }

  createPanel() {
    const graphics = this.add.graphics();

    // Тень.
    graphics.fillStyle(0x000000, 0.25);

    graphics.fillRoundedRect(
      386, 137, 516, 466, 9
    );

    // Основная панель.
    graphics.fillStyle(COLORS.panel);

    graphics.fillRoundedRect(
      390, 125, 500, 470, 8
    );

    graphics.lineStyle(
      2,
      COLORS.gold
    );

    graphics.strokeRoundedRect(
      390, 125, 500, 470, 8
    );

    // Золотые уголки.
    graphics.lineStyle(3, 0xe4c68b);

    for (const [x, y, dx, dy] of [
      [390, 125, 1, 1],
      [890, 125, -1, 1],
      [390, 595, 1, -1],
      [890, 595, -1, -1],
    ]) {
      graphics.lineBetween(
        x, y,
        x + dx * 23, y
      );

      graphics.lineBetween(
        x, y,
        x, y + dy * 23
      );
    }

    this.add.rectangle(
      640,
      225,
      400,
      1,
      COLORS.border
    );
  }

  createTitle() {
    this.add.text(
      640,
      180,
      this.labels.title,
      {
        fontFamily: 'Georgia',
        fontSize: '48px',
        fontStyle: 'bold',
        color: '#e4c68b',
      }
    ).setOrigin(0.5);
  }

  createButton(y, label, action, primary = false) {
    const color = primary
      ? 0x315968
      : COLORS.button;

    const border = primary
      ? COLORS.gold
      : COLORS.border;

    const button = this.add.rectangle(
      640,
      y,
      380,
      64,
      color
    ).setStrokeStyle(
      2,
      border
    );

    const text = this.add.text(
      640,
      y,
      label,
      {
        fontFamily: 'Arial',
        fontSize: '25px',
        fontStyle: 'bold',
        color: '#f1e8d4',
      }
    ).setOrigin(0.5);

    button.setInteractive({
      useHandCursor: true,
    });

    button.on('pointerover', () => {
      button.setFillStyle(COLORS.hover);

      button.setStrokeStyle(
        2,
        COLORS.gold
      );

      text.setColor('#ffffff');
    });

    button.on('pointerout', () => {
      button.setFillStyle(color);

      button.setStrokeStyle(
        2,
        border
      );

      text.setColor('#f1e8d4');
    });

    button.once('pointerdown', action);
  }

  resumeGame() {
    if (this.closing) return;

    this.closing = true;

    const source = this.scene.get(
      this.sourceKey
    );

    source.pauseRequested = false;

    source.input.keyboard.resetKeys();

    this.scene.resume(this.sourceKey);

    this.scene.stop();
  }

  restartGame() {
    if (this.closing) return;

    this.closing = true;

    // Завершаем старую игровую сцену.
    this.scene.stop(this.sourceKey);

    // Запускаем текущий уровень заново.
    this.scene.start(
      this.sourceKey,
      this.restartData
    );
  }

  returnToMenu() {
    if (this.closing) return;

    this.closing = true;

    this.scene.stop(this.sourceKey);

    this.scene.start('MenuScene');
  }
}