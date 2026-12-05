const COLORS = {
  ink: 0x18232e,
  gold: 0xc9ae72,
  goldLight: 0xf0d99c,
  red: 0x913d49,
  redDark: 0x522631,
  navy: 0x24394e,
  fur: 0x89939e,
  furDark: 0x56616e,
  furLight: 0xb6bec4,
  snow: 0xd5e3eb,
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

function drawArena(g) {
  rect(g, 0, 0, 1280, 720, 0x101e30);
  rect(g, 80, 120, 1120, 510, 0x25394b);
  rect(g, 88, 128, 1104, 494, 0x526879);
  rect(g, 100, 140, 1080, 470, COLORS.snow);

  for (let y = 140; y < 610; y += 64) {
    for (let x = 100; x < 1180; x += 64) {
      const column = Math.floor((x - 100) / 64);
      const row = Math.floor((y - 140) / 64);

      const color = (column + row) % 2 === 0
        ? 0xd5e3eb
        : 0xcbdce5;

      rect(
        g, x, y,
        Math.min(64, 1180 - x),
        Math.min(64, 610 - y),
        color
      );

      if (x + 40 < 1180 && y + 30 < 610) {
        ellipse(
          g, x + 22, y + 23,
          19, 4, 0xf4f9fc, 0.35
        );
      }
    }
  }

  // Королевский герб.
  g.lineStyle(3, 0x9fb6c4, 0.45);
  g.strokeCircle(640, 375, 125);

  g.lineStyle(1, 0x9fb6c4, 0.4);
  g.strokeCircle(640, 375, 112);

  polygon(g, [
    [585, 400], [575, 345],
    [610, 365], [640, 325],
    [670, 365], [705, 345],
    [695, 400],
  ], 0xb7ccd8);

  rect(g, 585, 407, 110, 10, 0xb7ccd8);

  for (let x = 100; x < 1180; x += 60) {
    rect(g, x + 2, 120, 56, 16, 0x40576b);
    rect(g, x + 2, 120, 56, 3, 0x718695);
  }

  for (const x of [80, 1180]) {
    rect(g, x, 140, 20, 470, 0x34495d);
    rect(g, x + 4, 140, 5, 470, 0x607789);

    for (let y = 140; y < 610; y += 64) {
      rect(g, x, y, 20, 3, 0x25394b);
    }
  }

  rect(g, 100, 610, 1080, 12, 0x40576b);
  rect(g, 100, 610, 1080, 3, COLORS.gold);

  for (let i = 0; i < 18; i++) {
    const x = 130 + i * 59;

    ellipse(g, x, 150, 58, 14, 0xeef5f8, 0.55);
    ellipse(g, x, 600, 55, 15, 0xeef5f8, 0.55);
  }
}

// Общая модель Щелкунчика.
export function drawPlayer(g, x, y, facing, walk) {
  const step = Math.sin(walk) * 3;

  ellipse(g, x, y + 20, 40, 12, 0x536b7d, 0.28);

  rect(g, x - 11, y + 7 + step, 8, 14, COLORS.navy);
  rect(g, x + 3, y + 7 - step, 8, 14, COLORS.navy);

  rect(g, x - 13, y + 18 + step, 11, 6, COLORS.ink);
  rect(g, x + 2, y + 18 - step, 11, 6, COLORS.ink);

  rect(g, x - 19, y - 9, 9, 21, COLORS.redDark);
  rect(g, x + 10, y - 9, 9, 21, COLORS.redDark);

  polygon(g, [
    [x - 13, y - 12],
    [x + 13, y - 12],
    [x + 16, y + 13],
    [x - 16, y + 13],
  ], COLORS.red);

  rect(g, x - 17, y - 11, 9, 4, COLORS.gold);
  rect(g, x + 8, y - 11, 9, 4, COLORS.gold);

  if (facing === 'up') {
    polygon(g, [
      [x - 11, y - 10],
      [x + 11, y - 10],
      [x + 16, y + 19],
      [x - 16, y + 19],
    ], COLORS.navy);

    line(
      g, x - 16, y + 19,
      x + 16, y + 19,
      COLORS.gold, 2
    );
  } else {
    rect(g, x - 13, y + 5, 26, 4, COLORS.navy);
    rect(g, x - 3, y + 5, 6, 4, COLORS.gold);

    circle(g, x, y - 5, 2, COLORS.gold);
    circle(g, x, y, 2, COLORS.gold);
  }

  rect(g, x - 10, y - 26, 20, 16, 0xe4cfb0);

  if (facing === 'up') {
    polygon(g, [
      [x - 10, y - 25],
      [x + 10, y - 25],
      [x + 9, y - 11],
      [x + 3, y - 15],
      [x, y - 9],
      [x - 5, y - 15],
      [x - 10, y - 11],
    ], 0xd1cec3);
  } else {
    const shift = facing === 'left'
      ? -3
      : facing === 'right'
        ? 3
        : 0;

    rect(g, x - 6 + shift, y - 21, 3, 3, COLORS.ink);
    rect(g, x + 3 + shift, y - 21, 3, 3, COLORS.ink);
    rect(g, x - 5 + shift, y - 15, 10, 2, 0x72513f);
  }

  rect(g, x - 13, y - 38, 26, 15, COLORS.ink);
  rect(g, x - 10, y - 36, 7, 10, 0x40596c);
  rect(g, x - 13, y - 27, 26, 3, COLORS.gold);
  rect(g, x - 15, y - 24, 30, 3, COLORS.ink);
}

function drawCrown(g, x, y, s) {
  polygon(g, [
    [x - 16 * s, y],
    [x - 19 * s, y - 17 * s],
    [x - 8 * s, y - 9 * s],
    [x, y - 24 * s],
    [x + 8 * s, y - 9 * s],
    [x + 19 * s, y - 17 * s],
    [x + 16 * s, y],
  ], COLORS.ink);

  polygon(g, [
    [x - 14 * s, y - 2 * s],
    [x - 16 * s, y - 13 * s],
    [x - 8 * s, y - 6 * s],
    [x, y - 20 * s],
    [x + 8 * s, y - 6 * s],
    [x + 16 * s, y - 13 * s],
    [x + 14 * s, y - 2 * s],
  ], COLORS.gold);

  rect(
    g, x - 14 * s, y - 5 * s,
    28 * s, 4 * s, COLORS.goldLight
  );
}

function drawHead(g, x, y, s, direction, main = false) {
  const point = (px, py) => [
    x + px * s * direction,
    y + py * s
  ];

  const shape = (points, color) => {
    polygon(
      g,
      points.map(([px, py]) => point(px, py)),
      color
    );
  };

  circle(g, x - 11 * s, y - 14 * s, 10 * s, COLORS.ink);
  circle(g, x + 11 * s, y - 14 * s, 10 * s, COLORS.ink);

  circle(g, x - 11 * s, y - 14 * s, 8 * s, COLORS.furDark);
  circle(g, x + 11 * s, y - 14 * s, 8 * s, COLORS.fur);

  circle(g, x - 11 * s, y - 14 * s, 5 * s, 0xb78a92);
  circle(g, x + 11 * s, y - 14 * s, 5 * s, 0xb78a92);

  shape([
    [-19, -12], [-8, -20],
    [9, -16], [19, -5],
    [27, 5], [16, 13],
    [1, 20], [-15, 11],
  ], COLORS.ink);

  shape([
    [-16, -11], [-8, -17],
    [8, -13], [16, -3],
    [23, 5], [13, 10],
    [1, 17], [-12, 9],
  ], main ? COLORS.fur : COLORS.furDark);

  shape([
    [-7, -14], [8, -12],
    [16, -3], [22, 5],
    [10, 4], [1, -3],
  ], main ? COLORS.furLight : 0x89939e);

  shape([
    [0, -8], [13, -3],
    [11, 3], [2, 1],
  ], COLORS.ink);

  shape([
    [3, -4], [11, -1],
    [9, 1], [4, 0],
  ], main ? 0xe8c17b : 0xc9ae72);

  const [noseX, noseY] = point(24, 5);

  circle(g, noseX, noseY, 4 * s, COLORS.ink);

  if (main) {
    const a = point(15, 8);
    const b = point(5, 12);

    line(
      g, a[0], a[1], b[0], b[1],
      COLORS.ink, 2
    );
  }

  drawCrown(g, x, y - 15 * s, s * 0.8);
}

// Оригинальный семиголовый Мышиный король.
export function drawKing(g, x, y, time, vulnerable, phaseTwo) {
  const wave = Math.sin(time / 250) * 3;

  ellipse(g, x, y + 35, 130, 22, 0x405870, 0.25);

  if (vulnerable) {
    g.lineStyle(2, COLORS.gold, 0.9);
    g.strokeCircle(x, y, 45);
  }

  // Хвост.
  line(g, x + 38, y + 20, x + 68, y + 35, 0x977785, 6);
  line(g, x + 68, y + 35, x + 86, y + 20, 0x977785, 5);
  line(g, x + 86, y + 20, x + 96, y + 27, 0x977785, 3);

  // Мантия.
  polygon(g, [
    [x - 43, y - 29],
    [x + 43, y - 29],
    [x + 68, y + 42],
    [x - 65, y + 42 + wave],
  ], COLORS.ink);

  polygon(g, [
    [x - 40, y - 25],
    [x + 40, y - 25],
    [x + 63, y + 39],
    [x - 60, y + 38 + wave],
  ], phaseTwo ? 0xa13f45 : COLORS.red);

  polygon(g, [
    [x - 37, y - 21],
    [x - 19, y - 18],
    [x - 29, y + 39],
    [x - 58, y + 37],
  ], COLORS.redDark);

  polygon(g, [
    [x + 25, y - 20],
    [x + 39, y - 25],
    [x + 61, y + 37],
    [x + 36, y + 38],
  ], COLORS.redDark);

  line(
    g, x - 60, y + 38 + wave,
    x + 63, y + 39,
    COLORS.gold, 3
  );

  ellipse(g, x - 25, y + 32, 26, 12, COLORS.ink);
  ellipse(g, x + 25, y + 32, 26, 12, COLORS.ink);

  ellipse(g, x, y + 4, 69, 66, COLORS.ink);
  ellipse(g, x, y + 4, 63, 60, COLORS.furDark);

  polygon(g, [
    [x - 24, y - 14],
    [x + 24, y - 14],
    [x + 17, y + 25],
    [x - 17, y + 25],
  ], 0x34495b);

  rect(g, x - 20, y + 17, 40, 5, COLORS.gold);

  circle(g, x, y - 3, 3, COLORS.gold);
  circle(g, x, y + 7, 3, COLORS.gold);

  // Меховой воротник.
  ellipse(g, x, y - 23, 99, 23, 0xddd7ca);

  for (let i = 0; i < 6; i++) {
    ellipse(
      g,
      x - 37 + i * 15,
      y - 22 + (i % 2) * 5,
      4, 7, 0x5d6065
    );
  }

  const heads = [
    [-21, -62, 0.57, -1],
    [21, -62, 0.57, 1],
    [-43, -42, 0.60, -1],
    [43, -42, 0.60, 1],
    [-63, -18, 0.57, -1],
    [63, -18, 0.57, 1],
  ];

  for (const [ox, oy, scale, direction] of heads) {
    drawHead(
      g, x + ox, y + oy,
      scale, direction
    );
  }

  drawHead(g, x - 3, y - 27, 1.15, -1, true);
}

export function withBossArt(SceneClass) {
  return class extends SceneClass {
    create(...args) {
      super.create(...args);

      this.artLastX = this.player.x;
      this.artLastY = this.player.y;
      this.artFacing = 'right';
      this.artWalk = 0;

      this.renderActors();
      this.renderInterface();
    }

    createArena() {
      const graphics = this.add.graphics();

      drawArena(graphics);
    }

    update(time, delta) {
      this.artTime = time;
      this.artDelta = delta;

      super.update(time, delta);
    }

    renderActors() {
      const g = this.actors;
      g.clear();

      const dx = this.player.x - this.artLastX;
      const dy = this.player.y - this.artLastY;

      if (Math.hypot(dx, dy) > 0.1) {
        if (Math.abs(dx) > Math.abs(dy)) {
          this.artFacing = dx > 0
            ? 'right'
            : 'left';
        } else {
          this.artFacing = dy > 0
            ? 'down'
            : 'up';
        }

        this.artWalk +=
          (this.artDelta ?? 0) * 0.014;
      } else {
        this.artWalk = 0;
      }

      this.artLastX = this.player.x;
      this.artLastY = this.player.y;

      this.drawWarning(g, this.warning);

      if (this.enemyShot) {
        this.drawWarning(
          g,
          this.enemyShot.target
        );
      }

      if (this.groundBall) {
        this.drawSnowball(
          g,
          this.groundBall.x,
          this.groundBall.y
        );
      }

      this.drawAim(g);

      const visible =
        this.invulnerable <= 0 ||
        Math.floor(this.invulnerable / 100) % 2 === 0;

      if (visible) {
        drawPlayer(
          g,
          this.player.x,
          this.player.y,
          this.artFacing,
          this.artWalk
        );
      }

      drawKing(
        g,
        this.king.x,
        this.king.y,
        this.artTime ?? 0,
        this.vulnerable,
        this.kingHealth <= 2
      );

      if (this.hasBall && visible) {
        this.drawSnowball(
          g,
          this.player.x + 23,
          this.player.y - 4
        );
      }

      this.drawShot(g, this.enemyShot);
      this.drawShot(g, this.playerShot);
    }
  };
}