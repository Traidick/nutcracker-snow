import { withBossArt } from './BossArt.js';

const C = {
  ink: 0x182938,
  stone: 0x9c929f,
  stoneLight: 0xc9b9be,
  stoneDark: 0x655e73,
  gold: 0xc9ae72,
  goldDark: 0x8c7047,
  goldLight: 0xe9d5a5,
  snow: 0xd5e3eb,
  red: 0x783643,
  blue: 0x294359,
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

function arch(g, x, y, w, h, color) {
  circle(g, x + w / 2, y + w / 2, w / 2, color);
  rect(g, x, y + w / 2, w, h - w / 2, color);
}

function diamond(g, x, y, size, color) {
  polygon(g, [
    [x, y - size],
    [x + size * 0.65, y],
    [x, y + size],
    [x - size * 0.65, y],
  ], color);
}

function drawFloor(g) {
  rect(g, 100, 140, 1080, 470, C.snow);
  for (let row = 0; row < 8; row++) {
    const y = 140 + row * 64;
    for (let col = 0; col < 17; col++) {
      const x = 100 + col * 64;
      const color = (row + col) % 2 === 0 ? 0xc7d8e3 : 0xdce7ee;
      rect(g, x, y, Math.min(64, 1180 - x), Math.min(64, 610 - y), color);
      line(g, x, y, Math.min(x + 64, 1180), y, 0xa5bdcc, 1, 0.35);
      if (y < 570) {
        ellipse(g, x + 23, y + 24, 15, 3, 0xf5f9fc, 0.45);
      }
    }
  }
  // Мозаика в центре зала
  g.lineStyle(4, 0x9eb6c4, 0.65);
  g.strokeCircle(640, 400, 155);
  g.lineStyle(2, C.gold, 0.6);
  g.strokeCircle(640, 400, 142);
  for (let i = 0; i < 12; i++) {
    const angle = i * Math.PI / 6;
    const x = 640 + Math.cos(angle) * 132;
    const y = 400 + Math.sin(angle) * 132;
    diamond(g, x, y, 7, 0xaabfcb);
  }
  polygon(g, [
    [640, 286], [661, 367], [721, 343],
    [688, 387], [755, 400], [688, 416],
    [721, 457], [661, 433], [640, 514],
    [619, 433], [559, 457], [592, 416],
    [525, 400], [592, 387], [559, 343],
    [619, 367],
  ], 0xaec5d3, 0.6);
  circle(g, 640, 400, 20, 0xc6d8e4);
  diamond(g, 640, 400, 13, C.gold);

  // Лунный свет на мраморе
  polygon(g, [
    [235, 184], [305, 184],
    [476, 610], [280, 610],
  ], 0xf3f9ff, 0.12);
  polygon(g, [
    [975, 184], [1045, 184],
    [1000, 610], [804, 610],
  ], 0xf3f9ff, 0.12);

  for (let i = 0; i < 17; i++) {
    const x = 130 + i * 63;
    ellipse(g, x, 602, 57, 13, 0xf2f7fb, 0.65);
  }
}

function drawWindow(g, x, y, w = 80, h = 84) {
  arch(g, x - 7, y - 7, w + 14, h + 10, C.stoneDark);
  arch(g, x - 3, y - 3, w + 6, h + 5, C.goldDark);
  arch(g, x, y, w, h, 0x172d43);
  arch(g, x + 5, y + 5, w - 10, h - 10, 0x36556e);
  circle(g, x + w * 0.65, y + 28, 16, 0xe4e7da);
  polygon(g, [
    [x + 5, y + h - 5],
    [x + 25, y + 40],
    [x + 46, y + h - 5],
  ], 0x223a50);
  polygon(g, [
    [x + 30, y + h - 5],
    [x + 62, y + 44],
    [x + w - 5, y + h - 5],
  ], 0x29465d);
  rect(g, x + w / 2 - 2, y + 5, 4, h - 5, C.stoneDark);
  rect(g, x, y + 43, w, 4, C.stoneDark);
  rect(g, x - 8, y + h, w + 16, 6, C.stoneLight);
}

function drawColumn(g, x, y, h) {
  rect(g, x + 5, y, 35, h, C.stoneDark);
  rect(g, x, y, 35, h, C.stoneLight);
  rect(g, x + 5, y, 7, h, 0xeee1dd);
  rect(g, x + 25, y, 10, h, C.stone);
  rect(g, x - 6, y, 47, 8, C.gold);
  rect(g, x - 6, y + h - 8, 47, 8, C.goldDark);
  rect(g, x - 9, y + h, 53, 6, C.stoneDark);
}

function drawBanner(g, x, y) {
  rect(g, x - 6, y - 5, 64, 5, C.goldDark);
  polygon(g, [
    [x, y], [x + 52, y],
    [x + 52, y + 66],
    [x + 26, y + 54],
    [x, y + 66],
  ], C.red);
  rect(g, x + 4, y + 3, 3, 55, C.goldDark);
  rect(g, x + 45, y + 3, 3, 55, C.goldDark);
  polygon(g, [
    [x + 12, y + 36], [x + 10, y + 20],
    [x + 20, y + 27], [x + 26, y + 13],
    [x + 32, y + 27], [x + 42, y + 20],
    [x + 40, y + 36],
  ], C.gold);
  rect(g, x + 12, y + 39, 28, 4, C.goldLight);
}

function drawCrystal(g, x, y, color) {
  diamond(g, x, y, 13, C.goldDark);
  diamond(g, x, y, 10, color);
  polygon(g, [
    [x, y - 10],
    [x, y + 10],
    [x - 6, y],
  ], 0xffffff, 0.25);
}

function drawLamp(g, x, y) {
  for (let i = 4; i > 0; i--) {
    circle(g, x, y, i * 8, 0xf2c77e, 0.035);
  }
  rect(g, x - 3, y + 7, 6, 17, C.goldDark);
  circle(g, x, y, 7, 0xe6a75b);
  circle(g, x, y - 2, 4, 0xffe5ad);
}

function drawWalls(g) {
  rect(g, 80, 120, 1120, 79, C.stoneDark);
  rect(g, 100, 122, 1080, 67, C.stone);
  rect(g, 100, 122, 1080, 5, C.stoneLight);
  rect(g, 100, 185, 1080, 7, C.goldDark);
  for (let row = 0; row < 3; row++) {
    for (let x = 100; x < 1180; x += 60) {
      const offset = row % 2 ? 28 : 0;
      const left = x + offset;
      if (left + 55 > 1180) continue;
      rect(g, left, 130 + row * 18, 55, 15, C.stoneLight, 0.16);
    }
  }
  drawWindow(g, 222, 126, 80, 77);
  drawWindow(g, 978, 126, 80, 77);
  drawBanner(g, 355, 128);
  drawBanner(g, 873, 128);
  for (const x of [112, 438, 804, 1133]) {
    drawColumn(g, x, 120, 77);
  }
  drawLamp(g, 179, 147);
  drawLamp(g, 1101, 147);
  drawCrystal(g, 327, 151, 0x97d2e2);
  drawCrystal(g, 953, 151, 0xc3a8df);
  // Боковые границы игрового зала
  for (const x of [80, 1180]) {
    rect(g, x, 199, 20, 411, C.stoneDark);
    rect(g, x + 4, 199, 5, 411, C.stoneLight);
    for (let y = 210; y < 610; y += 38) {
      rect(g, x, y, 20, 2, C.ink);
    }
    for (const y of [260, 400, 540]) {
      drawCrystal(g, x + 10, y, 0xb3dce7);
    }
  }
  rect(g, 80, 610, 1120, 15, C.stoneDark);
  rect(g, 100, 610, 1080, 3, C.gold);
}

function drawSoldier(g, x, y) {
  ellipse(g, x, y + 1, 26, 5, C.ink, 0.3);
  rect(g, x - 8, y - 10, 6, 10, C.ink);
  rect(g, x + 2, y - 10, 6, 10, C.ink);
  rect(g, x - 12, y - 32, 24, 24, 0x9d4147);
  rect(g, x - 15, y - 30, 5, 16, C.red);
  rect(g, x + 10, y - 30, 5, 16, C.red);
  rect(g, x - 12, y - 30, 24, 3, C.gold);
  rect(g, x - 12, y - 16, 24, 4, C.ink);
  rect(g, x - 9, y - 47, 18, 15, 0xe8d1ab);
  rect(g, x - 11, y - 57, 22, 13, C.ink);
  rect(g, x - 11, y - 48, 22, 3, C.gold);
  circle(g, x - 4, y - 41, 1.5, C.ink);
  circle(g, x + 4, y - 41, 1.5, C.ink);
}

function drawDoll(g, x, y) {
  ellipse(g, x, y, 32, 5, C.ink, 0.3);
  circle(g, x, y - 43, 11, 0xb89157);
  polygon(g, [
    [x - 8, y - 30], [x + 8, y - 30],
    [x + 17, y - 3], [x - 17, y - 3],
  ], 0x6d91a9);
  polygon(g, [
    [x, y - 26],
    [x + 7, y - 5],
    [x - 7, y - 5],
  ], 0xb6d4e1);
  rect(g, x - 7, y - 3, 5, 5, C.ink);
  rect(g, x + 2, y - 3, 5, 5, C.ink);
  circle(g, x, y - 41, 8, 0xe8d1ab);
  circle(g, x - 3, y - 42, 1.3, C.ink);
  circle(g, x + 3, y - 42, 1.3, C.ink);
  diamond(g, x, y - 53, 6, C.red);
}

function drawBear(g, x, y) {
  ellipse(g, x, y, 33, 6, C.ink, 0.3);
  circle(g, x - 9, y - 42, 6, 0x866b51);
  circle(g, x + 9, y - 42, 6, 0x866b51);
  ellipse(g, x, y - 15, 26, 29, 0xa88b66);
  ellipse(g, x - 14, y - 18, 9, 17, 0x866b51);
  ellipse(g, x + 14, y - 18, 9, 17, 0x866b51);
  circle(g, x, y - 35, 12, 0xb89a74);
  ellipse(g, x, y - 30, 13, 8, 0xe2c9a5);
  circle(g, x, y - 32, 2.5, C.ink);
  circle(g, x - 5, y - 37, 1.8, C.ink);
  circle(g, x + 5, y - 37, 1.8, C.ink);
  polygon(g, [
    [x - 10, y - 24],
    [x + 10, y - 15],
    [x + 10, y - 25],
    [x - 10, y - 15],
  ], C.red);
}

function drawHarlequin(g, x, y) {
  ellipse(g, x, y, 27, 5, C.ink, 0.3);
  rect(g, x - 8, y - 13, 6, 13, 0x354f57);
  rect(g, x + 2, y - 13, 6, 13, C.red);
  rect(g, x - 12, y - 32, 24, 21, 0x77916b);
  diamond(g, x - 6, y - 26, 6, C.gold);
  diamond(g, x + 5, y - 18, 6, C.red);
  circle(g, x, y - 41, 9, 0xe8d1ab);
  polygon(g, [
    [x - 11, y - 46],
    [x - 18, y - 60],
    [x, y - 54],
    [x + 18, y - 60],
    [x + 11, y - 46],
  ], C.red);
  circle(g, x - 18, y - 60, 3, C.gold);
  circle(g, x + 18, y - 60, 3, C.gold);
  circle(g, x - 4, y - 42, 1.3, C.ink);
  circle(g, x + 4, y - 42, 1.3, C.ink);
}

function drawCage(g) {
  const x = 488;
  const y = 125;
  const w = 304;
  const h = 80;

  // Ниша в стене и основание клетки
  rect(g, x - 10, y - 5, w + 20, h + 9, C.stoneDark);
  rect(g, x, y, w, h, 0x273743);
  rect(g, x + 5, y + 5, w - 10, h - 10, 0x394b58);
  ellipse(g, 640, 201, 290, 12, C.ink, 0.35);
  circle(g, 640, 158, 40, 0xe8c17b, 0.07);

  // Игрушки рисуются до решётки
  drawSoldier(g, 526, 195);
  drawDoll(g, 602, 195);
  drawBear(g, 678, 195);
  drawHarlequin(g, 754, 195);

  // Металлическая решётка
  for (let i = 0; i <= 12; i++) {
    const bx = x + i * (w / 12);
    rect(g, bx - 2, y, 5, h, 0x344655);
    rect(g, bx - 1, y, 1.5, h, 0x9aaab4);
  }
  rect(g, x - 4, y, w + 8, 5, 0x9ba8b0);
  rect(g, x - 4, y + h - 5, w + 8, 5, 0x71828f);
  rect(g, 637, y, 6, h, 0x253744);
  rect(g, x - 8, y + h, w + 16, 7, C.stoneDark);
  rect(g, x - 8, y + h, w + 16, 2, C.goldDark);

  // Замок на дверце
  g.lineStyle(3, C.goldDark);
  g.strokeCircle(640, 163, 7);
  rect(g, 630, 163, 20, 17, C.goldDark);
  rect(g, 632, 164, 16, 14, C.gold);
  circle(g, 640, 170, 2.5, C.ink);
  rect(g, 639, 170, 2, 5, C.ink);
}
function drawCastleArena(g) {
  rect(g, 0, 0, 1280, 720, 0x101e30);
  rect(g, 75, 118, 1130, 510, C.ink);
  rect(g, 80, 120, 1120, 505, C.stoneDark);
  drawFloor(g);
  drawWalls(g);
  drawCage(g);
  // Снег у основания дворцовых стен
  for (let i = 0; i < 8; i++) {
    const y = 240 + i * 48;
    ellipse(g, 105, y, 19, 35, 0xeaf3f8, 0.55);
    ellipse(g, 1175, y, 19, 35, 0xeaf3f8, 0.55);
  }
}
export function withCastleArt(SceneClass) {
  return class extends withBossArt(SceneClass) {
    createArena() {
      const graphics = this.add.graphics();
      drawCastleArena(graphics);
    }
  };
}