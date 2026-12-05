import { ENEMIES } from '../config/enemies.js';

const DIRECTIONS = [
  [1, 0],
  [-1, 0],
  [0, 1],
  [0, -1],
];

export default class EnemySystem {
  constructor(scene, level, levelIndex, layout) {
    this.scene = scene;
    this.level = level;
    this.map = level.map;
    this.layout = layout;

    this.enemies = ENEMIES[levelIndex].map(config =>
      this.createEnemy(config)
    );
  }

  createEnemy(config) {
    const cell = config.spawn ?? config.route[0];
    const { x, y } = this.getCenter(...cell);

    const object = this.scene.add.ellipse(
      x,
      y,
      34,
      26,
      config.sight ? 0x414b60 : 0x818894
    );

    object.setStrokeStyle(2, 0x293342);
    object.setDepth(2);

    const zone = this.getReachableCells(cell);

    return {
      ...config,
      object,
      cell,
      zone,
      zoneKeys: new Set(
        zone.map(point => point.join(','))
      ),
      routeIndex: 1,
      patrolTarget: null,
      nextCell: null,
      lastSeen: null,
      memory: 0,
      visible: false,
    };
  }

  getCenter(column, row) {
    const { x, y, tileSize } = this.layout;

    return {
      x: x + (column + 0.5) * tileSize,
      y: y + (row + 0.5) * tileSize,
    };
  }

  getCell(x, y) {
    const {
      x: left,
      y: top,
      tileSize,
    } = this.layout;

    return [
      Math.floor((x - left) / tileSize),
      Math.floor((y - top) / tileSize),
    ];
  }

  isWalkable(column, row) {
    const tile = this.map[row]?.[column];

    return tile !== undefined &&
      !'#AB'.includes(tile);
  }

  sameCell(a, b) {
    return a[0] === b[0] && a[1] === b[1];
  }

  getNeighbors(cell) {
    return DIRECTIONS
      .map(([dx, dy]) => [
        cell[0] + dx,
        cell[1] + dy,
      ])
      .filter(point => this.isWalkable(...point));
  }

  getReachableCells(start) {
    const cells = [start];
    const visited = new Set([start.join(',')]);

    for (let i = 0; i < cells.length; i++) {
      for (const next of this.getNeighbors(cells[i])) {
        const key = next.join(',');

        if (visited.has(key)) continue;

        visited.add(key);
        cells.push(next);
      }
    }

    return cells;
  }

  randomTarget(enemy) {
    const candidates = enemy.zone.filter(cell =>
      !this.sameCell(cell, enemy.cell)
    );

    if (!candidates.length) {
      return enemy.cell;
    }

    const index = Math.floor(
      Math.random() * candidates.length
    );

    return candidates[index];
  }

  getPatrolTarget(enemy) {
    if (enemy.route) {
      if (
        this.sameCell(
          enemy.cell,
          enemy.route[enemy.routeIndex]
        )
      ) {
        enemy.routeIndex =
          (enemy.routeIndex + 1) % enemy.route.length;
      }

      return enemy.route[enemy.routeIndex];
    }

    if (
      !enemy.patrolTarget ||
      this.sameCell(enemy.cell, enemy.patrolTarget)
    ) {
      enemy.patrolTarget = this.randomTarget(enemy);
    }

    return enemy.patrolTarget;
  }

  canSeePlayer(enemy, player) {
    if (!enemy.sight) return false;

    const dx = player.x - enemy.object.x;
    const dy = player.y - enemy.object.y;
    const distance = Math.hypot(dx, dy);

    const cell = this.getCell(player.x, player.y);

    if (
      distance > enemy.sight ||
      !enemy.zoneKeys.has(cell.join(','))
    ) {
      return false;
    }

    const steps = Math.max(
      1,
      Math.ceil(distance / 8)
    );

    for (let i = 0; i <= steps; i++) {
      const x = enemy.object.x + dx * i / steps;
      const y = enemy.object.y + dy * i / steps;

      if (!this.isWalkable(...this.getCell(x, y))) {
        return false;
      }
    }

    return true;
  }

  predictTarget(enemy, player) {
    let cell = this.getCell(player.x, player.y);

    const distance = Math.hypot(
      player.x - enemy.object.x,
      player.y - enemy.object.y
    );

    if (!enemy.lead || distance < 75) {
      return cell;
    }

    const { x: vx, y: vy } = player.body.velocity;

    if (Math.hypot(vx, vy) < 20) {
      return cell;
    }

    const dx = Math.abs(vx) >= Math.abs(vy)
      ? Math.sign(vx)
      : 0;

    const dy = dx === 0
      ? Math.sign(vy)
      : 0;

    // Не предсказываем движение через стены и сугробы.
    for (let i = 0; i < enemy.lead; i++) {
      const next = [
        cell[0] + dx,
        cell[1] + dy,
      ];

      if (!enemy.zoneKeys.has(next.join(','))) {
        break;
      }

      cell = next;
    }

    return cell;
  }

  findNextCell(start, target) {
    if (this.sameCell(start, target)) {
      return null;
    }

    const queue = [
      { cell: start, first: null },
    ];

    const visited = new Set([start.join(',')]);

    for (let i = 0; i < queue.length; i++) {
      const current = queue[i];

      for (const next of this.getNeighbors(current.cell)) {
        const key = next.join(',');

        if (visited.has(key)) continue;

        const first = current.first ?? next;

        if (this.sameCell(next, target)) {
          return first;
        }

        visited.add(key);
        queue.push({ cell: next, first });
      }
    }

    return null;
  }

  moveTowards(object, target, step) {
    const dx = target.x - object.x;
    const dy = target.y - object.y;
    const distance = Math.hypot(dx, dy);

    if (distance <= step) {
      object.setPosition(target.x, target.y);
      return true;
    }

    object.x += dx / distance * step;
    object.y += dy / distance * step;

    return false;
  }

  moveEnemy(enemy, delta, player) {
    const object = enemy.object;

    const [column, row] = this.getCell(
      object.x,
      object.y
    );

    const deepSnow = this.map[row]?.[column] === 'D';

    const speed = enemy.speed *
      (deepSnow ? this.level.snowMultiplier : 1);

    const step = speed * Math.min(delta, 50) / 1000;

    if (!enemy.nextCell) {
      const target = enemy.memory > 0 && enemy.lastSeen
        ? enemy.lastSeen
        : this.getPatrolTarget(enemy);

      enemy.nextCell = this.findNextCell(
        enemy.cell,
        target
      );
    }

    if (enemy.nextCell) {
      const target = this.getCenter(...enemy.nextCell);

      if (this.moveTowards(object, target, step)) {
        enemy.cell = enemy.nextCell;
        enemy.nextCell = null;
      }

      return;
    }

    if (
      enemy.visible &&
      this.sameCell(
        enemy.cell,
        this.getCell(player.x, player.y)
      )
    ) {
      const center = this.getCenter(...enemy.cell);
      const margin = this.layout.tileSize / 2 - 18;

      const target = {
        x: Math.max(
          center.x - margin,
          Math.min(center.x + margin, player.x)
        ),
        y: Math.max(
          center.y - margin,
          Math.min(center.y + margin, player.y)
        ),
      };

      this.moveTowards(object, target, step);
    }
  }

  update(delta, player) {
    for (const enemy of this.enemies) {
      enemy.memory = Math.max(
        0,
        enemy.memory - delta
      );

      enemy.visible = this.canSeePlayer(enemy, player);

      if (enemy.visible) {
        enemy.lastSeen = this.predictTarget(
          enemy,
          player
        );

        enemy.memory = enemy.memoryMs;
      }

      const chasing = enemy.memory > 0;

      const color = chasing
        ? (enemy.lead ? 0xb94747 : 0xc46c36)
        : enemy.sight ? 0x414b60 : 0x818894;

      enemy.object.setFillStyle(color);

      this.moveEnemy(enemy, delta, player);
    }
  }

  touchesPlayer(player) {
    return this.enemies.some(({ object }) =>
      Math.hypot(
        player.x - object.x,
        player.y - object.y
      ) < 28
    );
  }
}