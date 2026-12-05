const walks = new WeakMap();

function getWalk(g, x, y, enemy) {
  let object = enemy?.object ?? enemy;

  if (!object) {
    let best = 24;

    for (const item of g.scene?.enemySystem?.enemies ?? []) {
      const d = Math.hypot(
        item.object.x - x,
        item.object.y - y
      );

      if (d < best) {
        best = d;
        object = item.object;
      }
    }
  }

  if (!object) {
    return { phase: 0, moving: false };
  }

  let walk = walks.get(object);

  if (!walk) {
    walk = {
      x: object.x,
      y: object.y,
      phase: 0,
      moving: false,
      frame: undefined,
    };

    walks.set(object, walk);
  }

  const frame = g.scene?.time?.now;

  if (Number.isFinite(frame) && walk.frame === frame) {
    return walk;
  }

  const distance = Math.hypot(
    object.x - walk.x,
    object.y - walk.y
  );

  walk.x = object.x;
  walk.y = object.y;
  walk.frame = frame;

  walk.moving = distance > 0.01 && distance < 64;

  walk.phase = walk.moving
    ? (walk.phase + distance * Math.PI / 18) % (Math.PI * 2)
    : 0;

  return walk;
}

export function drawSoldierMouse(
  g, x, y,
  facing = 1,
  scout = false,
  chasing = false,
  enemy = null
) {
  const walk = getWalk(g, x, y, enemy);

  const swing = walk.moving
    ? Math.sin(walk.phase) * 6
    : 0;

  const bob = walk.moving
    ? -Math.abs(Math.sin(walk.phase)) * 2.5
    : 0;

  const direction = facing < 0 ? -1 : 1;
  const coat = scout ? 0x633347 : 0x202938;

  const dark = 0x18232e;
  const gold = 0xd6b65f;
  const fur = 0xaabdc7;
  const light = 0xd7e3e6;

  const px = v => x + v * direction;
  const py = v => y + v + bob;

  const ellipse = (a, b, w, h, color, alpha = 1) => {
    g.fillStyle(color, alpha);
    g.fillEllipse(px(a), py(b), w, h);
  };

  const poly = (points, color) => {
    g.fillStyle(color);
    g.fillPoints(
      points.map(([a, b]) => ({
        x: px(a),
        y: py(b),
      })),
      true
    );
  };

  const line = (a, b, c, d, width, color) => {
    g.lineStyle(width, color);
    g.lineBetween(px(a), py(b), px(c), py(d));
  };

  // Тень остаётся на полу.
  g.fillStyle(0x24384a, 0.22);
  g.fillEllipse(x, y + 23, 38, 8);

  // Хвост покачивается в такт шагам.
  const tail = swing * 0.4;

  line(-13, 13, -23, 17 + tail, 2, 0x899ba8);
  line(-23, 17 + tail, -27, 9 + tail, 2, 0x899ba8);

  // Анимация ног.
  const drawLeg = (hip, offset, color) => {
    const lift = Math.max(0, offset) * 0.55;

    const footX = hip + offset;
    const footY = 24 - lift - bob;

    const kneeX = hip + offset * 0.45;
    const kneeY = 19 - lift * 0.4;

    line(
      hip, 13,
      kneeX, kneeY,
      5, color
    );

    line(
      kneeX, kneeY,
      footX, footY - 1,
      4, color
    );

    ellipse(
      footX + 2,
      footY,
      12, 5,
      dark
    );
  };

  drawLeg(-7, swing, 0x8399a6);
  drawLeg(6, -swing, fur);

  // Мундир и перевязи.
  ellipse(0, 6, 34, 31, dark);
  ellipse(0, 5, 30, 28, coat);

  poly([
    [-12, -5],
    [-7, -8],
    [13, 12],
    [9, 16],
  ], light);

  poly([
    [10, -7],
    [14, -3],
    [-10, 14],
    [-13, 10],
  ], 0xf0f1e8);

  line(-14, 11, 13, 11, 3, gold);

  ellipse(1, 11, 7, 6, gold);
  ellipse(0, 11, 3, 3, dark);
  ellipse(-9, 1, 4, 4, gold);
  ellipse(10, 2, 4, 4, gold);

  // Свободная лапа движется в такт ходьбе.
  const arm = -swing * 0.55;

  line(-12, -2, -15 + arm, 9, 6, dark);
  line(-12, -2, -15 + arm, 8, 4, coat);

  ellipse(
    -15 + arm,
    10,
    6, 6,
    light
  );

  // Игрушечная алебарда и лапа.
  line(20, -17, 20, 24, 3, 0x9b7350);

  poly([
    [19, -19],
    [26, -25],
    [28, -15],
    [26, -7],
    [19, -12],
  ], 0x5c849b);

  line(20, -18, 26, -22, 1, 0xa4c7d8);
  ellipse(17, 5, 9, 8, light);

  // Ухо.
  ellipse(-10, -9, 17, 17, 0x667d8d);
  ellipse(-10, -9, 13, 13, fur);
  ellipse(-10, -9, 7, 7, 0x8299a7);

  // Вытянутая мордочка.
  poly([
    [-8, -16],
    [7, -17],
    [22, -8],
    [9, 1],
    [-6, -1],
  ], 0x667d8d);

  poly([
    [-6, -14],
    [6, -15],
    [19, -8],
    [8, -1],
    [-5, -3],
  ], light);

  ellipse(21, -8, 5, 5, dark);

  ellipse(
    7, -11, 4, 5,
    chasing ? 0xc93d36 : dark
  );

  ellipse(8, -12, 1.5, 1.5, 0xffffff);
  ellipse(0, -1, 10, 5, gold);

  // Высокая шапка.
  poly([
    [-14, -26],
    [5, -28],
    [11, -15],
    [-11, -13],
  ], dark);

  poly([
    [-12, -24],
    [3, -26],
    [7, -17],
    [-10, -15],
  ], 0x303a45);

  line(-11, -15, 10, -17, 3, gold);
  ellipse(4, -21, 6, 7, gold);
  line(-5, -25, -7, -32, 4, 0xb93540);

  line(
    -7, -32,
    -9 + tail * 0.5, -34,
    3, 0xe85a55
  );

  //преследования.
  if (chasing) {
    line(15, -30, 15, -24, 2, 0xd94545);
    ellipse(15, -21, 3, 3, 0xd94545);
  }
}