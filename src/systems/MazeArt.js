import { drawSoldierMouse } from './MouseArt.js';
import { TILE_SIZE } from '../config/level.js';
const MAP_X = 128;
const MAP_Y = 120;
const COLORS = {
  snow: 0xd5e3eb,
  snowDark: 0xcbdce5,
  snowLight: 0xeff5f7,
  stone: 0x435c70,
  stoneLight: 0x526879,
  stoneDark: 0x30485e,
  ink: 0x172838,
  gold: 0xc9ae72,
  red: 0x963b43,
  redDark: 0x572b38,
  navy: 0x24394e,
};
function rect(g, x, y, w, h, color, alpha = 1) {
  g.fillStyle(color, alpha);
  g.fillRect(x, y, w, h);
}
function ellipse(g, x, y, w, h, color, alpha = 1) {
  g.fillStyle(color, alpha);
  g.fillEllipse(x, y, w, h);
}
function circle(g, x, y, radius, color, alpha = 1) {
  g.fillStyle(color, alpha);
  g.fillCircle(x, y, radius);
}

function line(g, x1, y1, x2, y2, color, width = 1) {
  g.lineStyle(width, color);
  g.lineBetween(x1, y1, x2, y2);
}

function polygon(g, points, color) {
  g.fillStyle(color);

  g.fillPoints(
    points.map(([x, y]) => ({ x, y })),
    true
  );
}

function drawSnow(g, x, y, column, row) {
  const size = TILE_SIZE;

  const color = (column + row) % 2 === 0
    ? COLORS.snow
    : COLORS.snowDark;

  rect(g, x, y, size, size, color);

  const offset = (column * 13 + row * 7) % 20;

  ellipse(
    g,
    x + 15 + offset,
    y + 14,
    14,
    4,
    COLORS.snowLight,
    0.6
  );

  ellipse(
    g,
    x + 44,
    y + 43,
    10,
    3,
    0xadc4d2,
    0.5
  );

  rect(g, x, y + size - 1, size, 1, 0xbacdd8, 0.4);

  for (let i = 0; i < 4; i++) {
    const px = x + 8 + ((column * 19 + i * 17) % 48);
    const py = y + 8 + ((row * 11 + i * 23) % 48);

    circle(g, px, py, 1, 0xffffff, 0.65);
  }
}

function drawWall(g, x, y, column, row) {
  rect(g, x, y, 64, 64, COLORS.stoneDark);

  for (let i = 0; i < 3; i++) {
    const brickY = y + 4 + i * 18;
    const offset = i % 2 === 0 ? 0 : 13;

    for (let j = -1; j < 3; j++) {
      const left = Math.max(x + 3, x + j * 30 + offset);
      const right = Math.min(
        x + 61,
        x + j * 30 + offset + 28
      );

      if (right <= left) continue;

      const color =
        (column + row + i + j) % 2 === 0
          ? COLORS.stone
          : COLORS.stoneLight;

      rect(g, left, brickY, right - left, 15, color);

      rect(
        g,
        left,
        brickY,
        right - left,
        2,
        0x78909e,
        0.45
      );

      rect(
        g,
        left,
        brickY + 13,
        right - left,
        2,
        0x253c50,
        0.5
      );
    }
  }

  polygon(g, [
    [x, y],
    [x + 64, y],
    [x + 64, y + 10],
    [x + 51, y + 13],
    [x + 40, y + 8],
    [x + 25, y + 12],
    [x + 11, y + 8],
    [x, y + 11],
  ], 0xdce7ec);

  rect(g, x, y + 60, 64, 4, 0x25394f);
}

function drawDeepSnow(g, x, y) {
  rect(g, x, y, 64, 64, 0x86afc6);

  ellipse(g, x + 18, y + 20, 34, 22, 0xc4dce8);
  ellipse(g, x + 43, y + 39, 38, 28, 0xb3cfdf);
  ellipse(g, x + 16, y + 48, 25, 17, 0xdceaf2);

  ellipse(g, x + 17, y + 15, 20, 5, 0xeaf4f9);
  ellipse(g, x + 41, y + 32, 21, 5, 0xeaf4f9);

  circle(g, x + 52, y + 12, 3, 0xeaf4f9);
  circle(g, x + 29, y + 55, 2, 0xeaf4f9);
}

function drawGate(g, x, y, blocked) {
  if (blocked) {
    rect(g, x, y, 64, 64, 0x8db5cd);

    rect(g, x + 4, y + 4, 56, 56, 0xb5d4e5);

    rect(g, x + 4, y + 4, 56, 5, 0xeaf5fa);
    rect(g, x + 4, y + 55, 56, 5, 0x739eb9);

    polygon(g, [
      [x + 8, y + 45],
      [x + 24, y + 8],
      [x + 36, y + 8],
      [x + 18, y + 56],
    ], 0xd8edf7);

    line(g, x + 38, y + 14, x + 48, y + 28, 0x759fb9, 2);
    line(g, x + 48, y + 28, x + 35, y + 45, 0x759fb9, 2);
  } else {
    rect(g, x, y, 64, 64, 0xaacbdc);

    line(g, x + 8, y + 48, x + 47, y + 9, 0xeaf5fc, 2);
    line(g, x + 28, y + 55, x + 54, y + 29, 0xd5eaf4, 3);

    ellipse(g, x + 20, y + 18, 17, 4, 0xeaf5fc, 0.5);
  }
}

function drawPlayer(g, facing, walk) {
  const step = Math.sin(walk) * 3;

  ellipse(g, 0, 17, 34, 10, 0x536b7d, 0.3);

  // Ботинки и ноги.

  rect(g, -10, 9 + step, 8, 12, COLORS.navy);
  rect(g, 2, 9 - step, 8, 12, COLORS.navy);

  rect(g, -12, 18 + step, 11, 5, COLORS.ink);
  rect(g, 1, 18 - step, 11, 5, COLORS.ink);

  // Руки и мундир.

  rect(g, -18, -7, 8, 19, COLORS.redDark);
  rect(g, 10, -7, 8, 19, COLORS.redDark);

  polygon(g, [
    [-12, -9],
    [12, -9],
    [15, 12],
    [-15, 12],
  ], COLORS.red);

  rect(g, -15, -10, 7, 4, COLORS.gold);
  rect(g, 8, -10, 7, 4, COLORS.gold);

  if (facing === 'up') {
    // Плащ при движении спиной к камере.

    polygon(g, [
      [-10, -8],
      [10, -8],
      [15, 17],
      [-15, 17],
    ], COLORS.navy);

    line(g, -15, 17, 15, 17, COLORS.gold, 2);
    line(g, -5, -5, -8, 14, 0x40596c, 2);
  } else {
    rect(g, -13, 4, 26, 4, COLORS.navy);

    rect(g, -3, 4, 6, 4, COLORS.gold);

    circle(g, 0, -4, 1.7, COLORS.gold);
    circle(g, 0, 0, 1.7, COLORS.gold);
  }

  // Голова.

  rect(g, -10, -23, 20, 16, 0xe6d6b6);

  if (facing === 'up') {
    rect(g, -10, -23, 20, 13, 0xc5c1b4);

    line(g, -7, -16, -6, -9, 0x8b969c, 2);
    line(g, 2, -17, 4, -9, 0x8b969c, 2);
  } else {
    const shift =
      facing === 'left' ? -3 :
      facing === 'right' ? 3 : 0;

    rect(g, -6 + shift, -18, 3, 3, COLORS.ink);
    rect(g, 3 + shift, -18, 3, 3, COLORS.ink);

    rect(g, -5 + shift, -12, 10, 2, 0x72513f);
  }

  // Колпак.

  rect(g, -13, -35, 26, 14, COLORS.ink);
  rect(g, -10, -33, 7, 10, 0x40596c);
  rect(g, -13, -25, 26, 3, COLORS.gold);
  rect(g, -15, -22, 30, 3, COLORS.ink);
}

function drawMouse(g, x, y, facing, scout, chasing) {
  drawSoldierMouse(g, x, y, facing, scout, chasing);
}

class MazeArt {
  constructor(scene) {
    this.scene = scene;

    this.map = scene.add.graphics().setDepth(0.5);
    this.ice = scene.add.graphics().setDepth(0.6);

    this.mice = scene.add.graphics().setDepth(2);
    this.hero = scene.add.graphics().setDepth(3);

    this.phase = null;
    this.walk = 0;
    this.facing = 'down';

    this.lastX = scene.player.x;
    this.lastY = scene.player.y;

    this.mousePositions = new Map();

    // Оригинальные объекты продолжают отвечать
    // за столкновения и перемещение.

    scene.player.setVisible(false);

    for (const enemy of scene.enemySystem.enemies) {
      enemy.object.setVisible(false);

      this.mousePositions.set(enemy, {
        x: enemy.object.x,
        direction: 1,
      });
    }

    for (const star of scene.stars) {
      star.setDepth(1);
    }

    scene.exit.setDepth(1);

    this.drawMap();
    this.update(0);
  }

  drawMap() {
    const map = this.scene.level.map;

    for (let row = 0; row < map.length; row++) {
      for (let column = 0; column < map[row].length; column++) {
        const tile = map[row][column];

        const x = MAP_X + column * TILE_SIZE;
        const y = MAP_Y + row * TILE_SIZE;

        drawSnow(this.map, x, y, column, row);

        if (tile === '#') {
          drawWall(this.map, x, y, column, row);
        }

        if (tile === 'D') {
          drawDeepSnow(this.map, x, y);
        }
      }
    }
  }

  updateGates() {
    const currentPhase = this.scene.snow.phase;

    if (currentPhase === this.phase) return;

    this.phase = currentPhase;

    this.ice.clear();

    for (const gate of this.scene.gates) {
      const object = gate.object;

      drawGate(
        this.ice,
        object.x - TILE_SIZE / 2,
        object.y - TILE_SIZE / 2,
        object.body.enable
      );
    }
  }

  updatePlayer(delta) {
    const player = this.scene.player;

    const dx = player.x - this.lastX;
    const dy = player.y - this.lastY;

    const moving = Math.hypot(dx, dy) > 0.1;

    if (moving) {
      if (Math.abs(dx) > Math.abs(dy)) {
        this.facing = dx > 0 ? 'right' : 'left';
      } else {
        this.facing = dy > 0 ? 'down' : 'up';
      }

      this.walk += delta * 0.014;
    } else {
      this.walk = 0;
    }

    this.lastX = player.x;
    this.lastY = player.y;

    this.hero.clear();

    this.hero.setPosition(
      player.x,
      player.y
    );

    this.hero.setAlpha(player.alpha);

    drawPlayer(
      this.hero,
      this.facing,
      this.walk
    );
  }

  updateMice() {
    this.mice.clear();

    for (const enemy of this.scene.enemySystem.enemies) {
      const object = enemy.object;
      const previous = this.mousePositions.get(enemy);

      const dx = object.x - previous.x;

      if (Math.abs(dx) > 0.1) {
        previous.direction = Math.sign(dx);
      }

      previous.x = object.x;

      drawMouse(
        this.mice,
        object.x,
        object.y,
        previous.direction,
        enemy.sight > 0,
        enemy.memory > 0
      );
    }
  }

  update(delta) {
    this.updateGates();
    this.updatePlayer(delta);
    this.updateMice();
  }
}

export function withMazeArt(SceneClass) {
  return class extends SceneClass {
    create() {
      super.create();

      this.mazeArt = new MazeArt(this);
    }

    update(time, delta) {
      super.update(time, delta);

      if (this.finished || this.pashalka?.active) {
        return;
      }

      this.mazeArt?.update(delta);
    }
  };
}