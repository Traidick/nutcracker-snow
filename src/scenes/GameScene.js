import { installIconHud } from '../systems/IconHud.js';
import Phaser from 'phaser';

import { LEVELS, TILE_SIZE } from '../config/level.js';

import SnowSystem from '../systems/SnowSystem.js';
import EnemySystem from '../systems/EnemySystem.js';
import Pashalka from '../systems/pashalka.js';

import { formatTime } from '../systems/ScoreSystem.js';
import { completeLevel } from '../systems/Progress.js';
import { t, levelName } from '../systems/lang.js';

const PLAYER_SPEED = 220;
const MAX_HEALTH = 3;

const MAP_X = 128;
const MAP_Y = 120;

export default class GameScene extends Phaser.Scene {
  constructor() {
    super('GameScene');
  }

  init(data = {}) {
    this.levelIndex = data.levelIndex ?? 0;
    this.elapsedMs = data.elapsedMs ?? 0;
    this.levelElapsedMs = 0;
    this.level = LEVELS[this.levelIndex];
  }

  create() {
    this.collectedStars = 0;
    this.score = 0;

    this.finished = false;
    this.health = MAX_HEALTH;
    this.invulnerableMs = 0;

    this.walls = [];
    this.gates = [];
    this.stars = [];

    this.cameras.main.setBackgroundColor('#101e30');

    this.createMap();

    this.totalStars = this.stars.length;

    this.createPlayer();
    this.player.setDepth(3);

    this.createInterface();
    installIconHud(this);

    const layout = {
      x: MAP_X,
      y: MAP_Y,
      tileSize: TILE_SIZE,
    };

    this.snow = new SnowSystem(
      this.gates,
      this.level.stormInterval
    );

    this.enemySystem = new EnemySystem(
      this,
      this.level,
      this.levelIndex,
      layout
    );

    this.pashalka = new Pashalka(
      this,
      this.levelIndex,
      layout
    );

    this.cursors =
      this.input.keyboard.createCursorKeys();

    this.keys = this.input.keyboard.addKeys(
      'W,A,S,D,E,ESC'
    );

    this.direction = new Phaser.Math.Vector2();

    this.cameras.main.fadeIn(400);
  }

  createMap() {
    this.level.map.forEach((row, rowIndex) => {
      [...row].forEach((tile, columnIndex) => {
        const x =
          MAP_X + (columnIndex + 0.5) * TILE_SIZE;

        const y =
          MAP_Y + (rowIndex + 0.5) * TILE_SIZE;

        const floorColor =
          (rowIndex + columnIndex) % 2 === 0
            ? 0xdce9f2
            : 0xd1e1ec;

        this.add.rectangle(
          x, y, TILE_SIZE, TILE_SIZE, floorColor
        );

        switch (tile) {
          case '#':
            this.createWall(x, y);
            break;

          case 'P':
            this.spawn = { x, y };
            break;

          case 'S':
            this.createStar(x, y);
            break;

          case 'A':
          case 'B':
            this.createGate(x, y, tile);
            break;

          case 'D':
            this.createDeepSnow(x, y);
            break;

          case 'E':
            this.createExit(x, y);
            break;
        }
      });
    });
  }

  createWall(x, y) {
    const wall = this.add.rectangle(
      x, y, TILE_SIZE, TILE_SIZE, 0x405870
    );

    wall.setStrokeStyle(1, 0x253d54);

    this.physics.add.existing(wall, true);
    this.walls.push(wall);
  }

  createGate(x, y, type) {
    const object = this.add.rectangle(
      x, y, TILE_SIZE, TILE_SIZE, 0xffffff
    );

    object.setStrokeStyle(2, 0xa8cbe2);

    this.physics.add.existing(object, true);

    this.gates.push({
      object,
      phase: type === 'A' ? 0 : 1,
    });
  }

  createDeepSnow(x, y) {
    this.add.rectangle(
      x, y, TILE_SIZE, TILE_SIZE, 0x86b2cf
    ).setStrokeStyle(1, 0xc5e0f2);

    this.add.circle(
      x - 15, y - 12, 7, 0xeaf7ff, 0.8
    );

    this.add.circle(
      x + 14, y + 15, 9, 0xeaf7ff, 0.8
    );

    this.add.circle(
      x + 10, y - 17, 4, 0xffffff, 0.6
    );
  }

  createStar(x, y) {
    const star = this.add.star(
      x, y, 5, 10, 22, 0xffc94b
    );

    star.setStrokeStyle(2, 0xcc941e);

    this.stars.push(star);

    this.tweens.add({
      targets: star,
      angle: 360,
      duration: 5000,
      repeat: -1,
    });
  }

  createExit(x, y) {
    this.exit = this.add.rectangle(
      x, y, 44, 52, 0x667787
    );

    this.exit.setStrokeStyle(3, 0x344657);
  }

  createPlayer() {
    this.player = this.add.rectangle(
      this.spawn.x,
      this.spawn.y,
      30,
      38,
      0xb83232
    );

    this.physics.add.existing(this.player);

    this.player.body.setCollideWorldBounds(true);

    for (const wall of this.walls) {
      this.physics.add.collider(
        this.player,
        wall
      );
    }

    for (const gate of this.gates) {
      this.physics.add.collider(
        this.player,
        gate.object
      );
    }
  }

  createInterface() {
    const style = {
      fontFamily: 'Arial',
      fontSize: '22px',
    };

    this.add.text(
      128,
      22,
      `${t('level')} ${this.levelIndex + 1}/${LEVELS.length}: ${levelName(this.levelIndex)}`,
      {
        ...style,
        fontSize: '24px',
        color: '#ffffff',
      }
    );

    this.starText = this.add.text(
      128,
      67,
      `${t('stars')}: 0/${this.totalStars}`,
      {
        ...style,
        color: '#ffcf70',
      }
    );

    this.healthText = this.add.text(
      365,
      67,
      `${t('lives')}: ${this.health}/${MAX_HEALTH}`,
      {
        ...style,
        color: '#ff8585',
      }
    );

    this.scoreText = this.add.text(
      570,
      67,
      `${t('score')}: 0`,
      {
        ...style,
        color: '#94d9ba',
      }
    );

    this.timerText = this.add.text(
      805,
      67,
      `${t('time')}: 0:00`,
      {
        ...style,
        color: '#a9c4df',
      }
    );

    this.snowText = this.add.text(
      1152,
      16,
      '',
      {
        ...style,
        fontSize: '18px',
        color: '#dceeff',
        align: 'right',
      }
    ).setOrigin(1, 0);

    this.hint = this.add.text(
      640,
      670,
      t('collectHint'),
      {
        ...style,
        color: '#dceeff',
        align: 'center',
        wordWrap: { width: 1050 },
      }
    ).setOrigin(0.5);
  }

  getPlayerTile() {
    const column = Math.floor(
      (this.player.x - MAP_X) / TILE_SIZE
    );

    const row = Math.floor(
      (this.player.y - MAP_Y) / TILE_SIZE
    );

    return this.level.map[row]?.[column];
  }

  movePlayer() {
    const left =
      this.cursors.left.isDown ||
      this.keys.A.isDown;

    const right =
      this.cursors.right.isDown ||
      this.keys.D.isDown;

    const up =
      this.cursors.up.isDown ||
      this.keys.W.isDown;

    const down =
      this.cursors.down.isDown ||
      this.keys.S.isDown;

    this.direction.set(
      Number(right) - Number(left),
      Number(down) - Number(up)
    );

    const speed = this.getPlayerTile() === 'D'
      ? PLAYER_SPEED * this.level.snowMultiplier
      : PLAYER_SPEED;

    this.direction.normalize().scale(speed);

    this.player.body.setVelocity(
      this.direction.x,
      this.direction.y
    );
  }

  showPoints(x, y, points) {
    const text = this.add.text(
      x,
      y - 20,
      `+${points}`,
      {
        fontFamily: 'Arial',
        fontSize: '24px',
        fontStyle: 'bold',
        color: '#ffcf70',
        stroke: '#203044',
        strokeThickness: 4,
      }
    ).setOrigin(0.5).setDepth(10);

    this.tweens.add({
      targets: text,
      y: y - 65,
      alpha: 0,
      duration: 750,
      ease: 'Sine.easeOut',
      onComplete: () => text.destroy(),
    });
  }

  collectStars() {
    for (
      let i = this.stars.length - 1;
      i >= 0;
      i--
    ) {
      const star = this.stars[i];

      const distance =
        Phaser.Math.Distance.Between(
          this.player.x,
          this.player.y,
          star.x,
          star.y
        );

      if (distance >= 32) continue;

      this.showPoints(star.x, star.y, 100);

      this.tweens.killTweensOf(star);
      star.destroy();

      this.stars.splice(i, 1);

      this.collectedStars++;
      this.score += 100;

      this.starText.setText(
        `${t('stars')}: ${this.collectedStars}/${this.totalStars}`
      );

      this.scoreText.setText(
        `${t('score')}: ${this.score}`
      );

      if (
        this.collectedStars === this.totalStars
      ) {
        this.exit.setFillStyle(0x386f55);

        this.exit.setStrokeStyle(
          3,
          0x80c99f
        );
      }
    }
  }

  updateHealth(delta) {
    if (this.invulnerableMs > 0) {
      this.invulnerableMs = Math.max(
        0,
        this.invulnerableMs - delta
      );

      const visible =
        Math.floor(this.invulnerableMs / 100) % 2 === 0;

      this.player.setAlpha(
        visible ? 1 : 0.35
      );

      if (this.invulnerableMs === 0) {
        this.player.setAlpha(1);
      }

      return;
    }

    if (
      !this.enemySystem.touchesPlayer(this.player)
    ) {
      return;
    }

    this.health--;

    this.healthText.setText(
      `${t('lives')}: ${this.health}/${MAX_HEALTH}`
    );

    this.cameras.main.shake(
      120,
      0.004
    );

    if (this.health <= 0) {
      this.finishLevel(true);
      return;
    }

    this.invulnerableMs = 1500;
  }

  finishLevel(failed) {
    if (this.finished) return;

    this.finished = true;

    this.player.body.setVelocity(0, 0);

    const result = {
      failed,
      levelIndex: this.levelIndex,
      elapsedMs: this.elapsedMs,
      levelElapsedMs: this.levelElapsedMs,
      stars: this.collectedStars,
      health: this.health,
    };

    const isFinalLevel =
      this.levelIndex === LEVELS.length - 1;

    // Последний лабиринт засчитывается
    // до начала финальной битвы.
    if (!failed && isFinalLevel) {
      completeLevel(this.levelIndex);

      this.scene.start(
        'BossScene',
        result
      );

      return;
    }

    this.scene.start(
      'ResultScene',
      result
    );
  }

  checkExit() {
    const distance =
      Phaser.Math.Distance.Between(
        this.player.x,
        this.player.y,
        this.exit.x,
        this.exit.y
      );

    const allStarsCollected =
      this.collectedStars === this.totalStars;

    if (distance < 30) {
      if (!allStarsCollected) {
        return t('needStars');
      }

      this.finishLevel(false);

      return '';
    }

    if (allStarsCollected) {
      return t('exitHint');
    }

    if (this.getPlayerTile() === 'D') {
      return t('deepSnow');
    }

    return t('collectHint');
  }

  update(time, delta) {
    if (this.finished) return;

    const escapePressed =
      Phaser.Input.Keyboard.JustDown(
        this.keys.ESC
      );

    const interactPressed =
      Phaser.Input.Keyboard.JustDown(
        this.keys.E
      );

    if (this.pashalka.active) {
      this.pashalka.update(delta);
      return;
    }

    if (escapePressed) {
      this.scene.start('MenuScene');
      return;
    }

    const secretHint =
      this.pashalka.tryCollect(
        this.player,
        interactPressed
      );

    if (this.pashalka.active) {
      return;
    }

    this.elapsedMs += delta;
    this.levelElapsedMs += delta;

    this.movePlayer();

    this.snow.update(
      delta,
      this.player
    );

    this.enemySystem.update(
      delta,
      this.player
    );

    this.updateHealth(delta);

    if (this.finished) return;

    this.collectStars();

    this.timerText.setText(
      `${t('time')}: ${formatTime(this.levelElapsedMs)}`
    );

    this.snowText.setText([
      t(
        this.snow.phase === 0
          ? 'snowfall'
          : 'blizzard'
      ),

      t('snowChange', {
        seconds: this.snow.remainingSeconds,
      }),
    ]);

    const normalHint =
      this.checkExit();

    if (this.finished) return;

    this.hint.setText(
      secretHint ?? normalHint
    );

    this.hint.setColor(
      secretHint
        ? '#ffcf70'
        : '#dceeff'
    );
  }
}