const W = 1280;
const H = 720;

const PALETTES = {
  far: {
    dark: 0x243c46,
    light: 0x2d4650,
    snow: 0x728d9d,
    shine: 0x8ca4b2,
    trunk: 0x293942,
  },
  middle: {
    dark: 0x203e44,
    light: 0x31565a,
    snow: 0x9db6c5,
    shine: 0xc0d1db,
    trunk: 0x34434b,
  },
  near: {
    dark: 0x18383c,
    light: 0x2c5654,
    snow: 0xb9d0dd,
    shine: 0xe3eef4,
    trunk: 0x3d4649,
  },
};

function polygon(g, points, color, alpha = 1) {
  g.fillStyle(color, alpha);
  g.fillPoints(points.map(([x, y]) => ({ x, y })), true);
}

function ellipse(g, x, y, w, h, color, alpha = 1) {
  g.fillStyle(color, alpha);
  g.fillEllipse(x, y, w, h);
}

function mix(a, b, t) {
  const c = shift => Math.round(
    ((a >> shift) & 255) * (1 - t) + ((b >> shift) & 255) * t
  );
  return (c(16) << 16) | (c(8) << 8) | c(0);
}

function getPalette(colors, victory) {
  if (!victory) return colors;
  return {
    dark: mix(colors.dark, 0x31584e, 0.2),
    light: mix(colors.light, 0x52806b, 0.25),
    snow: mix(colors.snow, 0xe0edf4, 0.18),
    shine: mix(colors.shine, 0xfff4d8, 0.15),
    trunk: colors.trunk,
  };
}

function drawSky(g, victory) {
  const top = victory ? 0x142a40 : 0x101b29;
  const bottom = victory ? 0x52758a : 0x364d61;

  for (let y = 0; y < H; y += 3) {
    g.fillStyle(mix(top, bottom, y / H));
    g.fillRect(0, y, W, 3);
  }

  const glow = victory ? 0xffe6ad : 0xacc5d8;

  for (let r = 165; r >= 45; r -= 15) {
    g.fillStyle(glow, victory ? 0.035 : 0.025);
    g.fillCircle(1100, 115, r);
  }

  g.fillStyle(victory ? 0xf4e8c5 : 0xc8d6df, 0.85);
  g.fillCircle(1100, 115, 37);

  if (victory) {
    for (let i = 0; i < 6; i++) {
      g.fillStyle(0xffdf9a, 0.015);
      g.fillEllipse(640, 230, 500 + i * 80, 270 + i * 45);
    }
  }
}

function drawBranch(g, x, y, w, h, colors) {
  const shape = (points, color) => {
    polygon(g, points.map(([px, py]) => [
      x + px * w,
      y + py * h,
    ]), color);
  };

  // Основной силуэт ветвей
  shape([
    [0, 0], [-.16, .22], [-.35, .43],
    [-.62, .61], [-1, .83], [-.78, .85],
    [-.84, .94], [-.49, .90], [-.36, 1],
    [-.12, .94], [.08, 1], [.32, .92],
    [.54, .98], [.78, .88], [1, .84],
    [.68, .65], [.37, .45], [.16, .23],
  ], colors.dark);

  // Освещённая хвоя
  shape([
    [0, 0], [-.16, .22], [-.35, .43],
    [-.62, .61], [-1, .83], [-.65, .78],
    [-.46, .85], [-.24, .76], [-.08, .89],
    [.06, .69],
  ], colors.light);

  // Снег на ветках
  shape([
    [0, .04], [-.17, .26], [-.36, .46],
    [-.64, .64], [-.93, .83], [-.73, .81],
    [-.57, .73], [-.39, .77], [-.23, .63],
    [-.04, .69], [.13, .55], [.34, .66],
    [.51, .66], [.71, .78], [.94, .84],
    [.65, .63], [.36, .45], [.15, .24],
  ], colors.snow);

  // Свет на снегу
  shape([
    [0, .05], [-.16, .27], [-.34, .46],
    [-.60, .65], [-.77, .73], [-.49, .65],
    [-.34, .66], [-.18, .50], [.02, .43],
    [.20, .52], [.38, .57], [.16, .26],
  ], colors.shine);
}

function drawFir(g, x, base, height, colors, lean = 0) {
  const top = base - height;
  const half = height * .26;

  ellipse(g, x, base + 3, half * 2, 22, 0x101b29, .24);

  polygon(g, [
    [x - 9, base],
    [x + 11, base],
    [x + lean + 3, top + height * .28],
    [x + lean - 3, top + height * .28],
  ], colors.trunk);

  for (let i = 5; i >= 0; i--) {
    const t = i / 5;
    drawBranch(
      g,
      x + lean * (1 - t),
      top + height * .137 * i,
      half * (.20 + .80 * t),
      height * (.26 + .025 * t),
      colors
    );
  }
}

function drawGround(g, y, color, wave, phase) {
  const points = [];

  for (let x = 0; x <= W; x += 16) {
    points.push([
      x,
      y + Math.sin(x / 145 + phase) * wave,
    ]);
  }

  points.push([W, H], [0, H]);
  polygon(g, points, color);
}

export function withResultForest(SceneClass) {
  return class extends SceneClass {
    drawBackground() {
      const victory = !this.failed;

      this.cameras.main.setBackgroundColor(
        victory ? '#142a40' : '#101b29'
      );

      const g = this.add.graphics();
      const far = getPalette(PALETTES.far, victory);
      const middle = getPalette(PALETTES.middle, victory);
      const near = getPalette(PALETTES.near, victory);

      drawSky(g, victory);
      drawGround(g, 535, victory ? 0x59798b : 0x40596a, 14, .4);

      // Дальний лес
      const farTrees = [
        [22, 567, 265, 8],
        [105, 565, 220, -5],
        [203, 574, 280, 8],
        [302, 571, 215, -6],
        [415, 570, 200, 6],
        [520, 566, 235, 4],
        [725, 568, 216, -6],
        [855, 575, 255, 5],
        [970, 570, 225, -4],
        [1074, 567, 278, 8],
        [1200, 565, 240, -5],
      ];

      for (const [x, y, h, lean] of farTrees) {
        drawFir(g, x, y, h, far, lean);
      }

      drawGround(g, 600, victory ? 0x819eaf : 0x637f91, 17, 1.2);

      // Средний план
      const middleTrees = [
        [-24, 625, 365, 8],
        [210, 623, 335, -12],
        [320, 625, 260, 10],
        [960, 624, 277, -8],
        [1085, 625, 350, 10],
        [1310, 623, 365, -8],
      ];

      for (const [x, y, h, lean] of middleTrees) {
        drawFir(g, x, y, h, middle, lean);
      }

      drawGround(g, 662, victory ? 0xaac2d1 : 0x819bad, 13, .8);

      // Большие ели по краям
      drawFir(g, 105, 681, 475, near, -12);
      drawFir(g, 1173, 678, 455, near, 9);

      ellipse(g, 102, 691, 210, 29, 0xc9dce7, .65);
      ellipse(g, 1180, 691, 195, 27, 0xc9dce7, .65);

      // Приглушение фоновой графики
      g.fillStyle(0x101b29, victory ? .12 : .20);
      g.fillRect(0, 0, W, H);

      // Декоративная рамка
      g.lineStyle(2, this.accent, .7);
      g.strokeRect(18, 18, W - 36, H - 36);

      for (const [x, y, dx, dy] of [
        [18, 18, 1, 1],
        [1262, 18, -1, 1],
        [18, 702, 1, -1],
        [1262, 702, -1, -1],
      ]) {
        polygon(g, [
          [x, y],
          [x + 25 * dx, y],
          [x, y + 25 * dy],
        ], this.accent);
      }
    }
  };
}