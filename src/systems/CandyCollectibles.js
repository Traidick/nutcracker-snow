import { t, getLanguage } from './lang.js';

const TEXT = {
  ru: {
    count: 'Леденцы',
    collect: 'Собери все леденцы, чтобы открыть выход.',
    need: 'Сначала собери все леденцы!',
    exit: 'Все леденцы собраны! Иди к выходу.',
    rule: 'Собирай леденцы',
    ruleInfo: 'Открывают выход. Мыши могут утащить леденцы',
    result: 'Собранные леденцы',
    record: 'Леденцы, время и жизни влияют на результат',
  },
  en: {
    count: 'Candy canes',
    collect: 'Collect all candy canes to unlock the exit.',
    need: 'Collect all candy canes first!',
    exit: 'All candy canes collected! Head to the exit.',
    rule: 'Collect candy canes',
    ruleInfo: 'Unlock the exit. Mice can carry candy away',
    result: 'Collected candy canes',
    record: 'Candy canes, time and lives affect your score',
  },
  kk: {
    count: 'Кәмпиттер',
    collect: 'Шығу жолын ашу үшін барлық кәмпитті жина.',
    need: 'Алдымен барлық кәмпитті жина!',
    exit: 'Барлық кәмпит жиналды! Шығуға бар.',
    rule: 'Кәмпиттерді жина',
    ruleInfo: 'Шығуды ашады. Тышқандар кәмпитті алып кетеді',
    result: 'Жиналған кәмпиттер',
    record: 'Кәмпиттер, уақыт және өмірлер ұпайға әсер етеді',
  },
};

const labels = () => TEXT[getLanguage()] ?? TEXT.ru;

const PIXELS = [
  '...........ooooo........',
  '.........ooRrrwsoo......',
  '........oWRRrrwwwso.....',
  '........WWwrrrwwwws.....',
  '.......oWWwwrrswWrro....',
  '.......WWwwso.osRrrr....',
  '.......RRwwo...oRRrr....',
  '.......RRrro...oRRrr....',
  '.......RRrro..oWWwws....',
  '.......orrr..oRWwwwo....',
  '........oo..oRRrwwo.....',
  '...........oRRrrro......',
  '..........oWWrrro.......',
  '.........oWWwwro........',
  '........oRWwwwo.........',
  '.......oRRrwwo..........',
  '......oRRrrro...........',
  '.....oWWrrro............',
  '....oWWwwro.............',
  '...oRRwwwo..............',
  '..oRRrrwo...............',
  '..oRrrro................',
  '..orrro.................',
  '...ooo..................',
];

const COLORS = {
  o: 0x85171b,
  r: 0xd11d29,
  R: 0xf63e36,
  w: 0xffeac5,
  W: 0xffffed,
  s: 0xe09d79,
};

function drawCandy(g, pixel = 2) {
  PIXELS.forEach((row, y) => {
    for (let x = 0; x < row.length; x++) {
      const color = COLORS[row[x]];
      if (color === undefined) continue;
      g.fillStyle(color);
      g.fillRect((x - 11) * pixel, (y - 12) * pixel, pixel, pixel);
    }
  });
}

function translateHint(value) {
  const l = labels();
  if (value === t('collectHint')) return l.collect;
  if (value === t('needStars')) return l.need;
  if (value === t('exitHint')) return l.exit;
  return value;
}

const THEFT_RULES = [
  { delay: 7000, range: 3, limit: 1 },
  { delay: 6200, range: 4, limit: 1 },
  { delay: 5200, range: 5, limit: 2 },
  { delay: 4400, range: 5, limit: 2 },
  { delay: 3800, range: 6, limit: 2 },
];

const cellKey = cell => cell.join(',');

function reachableCells(system, enemy, start, range) {
  const cells = [{ cell: start, steps: 0 }];
  const seen = new Set([cellKey(start)]);

  for (const { cell, steps } of cells) {
    if (steps >= range) continue;

    for (const next of system.getNeighbors(cell)) {
      const key = cellKey(next);
      if (seen.has(key) || enemy.zoneKeys?.has(key) === false) continue;

      seen.add(key);
      cells.push({ cell: next, steps: steps + 1 });
    }
  }

  return cells;
}

class CandyTheft {
  constructor(scene) {
    this.scene = scene;
    this.system = scene.enemySystem;
    this.rules = THEFT_RULES[Math.min(scene.levelIndex, THEFT_RULES.length - 1)];
    this.counts = new WeakMap();
    this.active = null;
    this.resetTimer();

    for (const enemy of this.system.enemies) {
      enemy.speed = Math.round(enemy.speed * 1.08);
    }

    const moveEnemy = this.system.moveEnemy;
    this.system.moveEnemy = (enemy, delta, player) => {
      if (this.active?.enemy === enemy) {
        this.move(delta);
      } else {
        moveEnemy.call(this.system, enemy, delta, player);
      }
    };

    scene.events.once('shutdown', () => {
      this.system.moveEnemy = moveEnemy;
      this.active = null;
    });
  }

  resetTimer() {
    this.timer = this.rules.delay + Math.random() * 1800;
  }

  isStunned(enemy) {
    return this.scene.snowPlay?.stunned.has(enemy) ?? false;
  }

  beforeUpdate(delta) {
    if (this.active || !this.scene.stars.length) return;
    this.timer -= Math.min(delta, 50);
    if (this.timer > 0) return;

    this.tryStart();
    this.timer = 500;
  }

  tryStart() {
    const { scene, system, rules } = this;
    const stars = new Map(scene.stars.map(star => [
      cellKey(system.getCell(star.x, star.y)), star,
    ]));
    const playerCell = cellKey(system.getCell(scene.player.x, scene.player.y));
    let best = null;

    for (const enemy of system.enemies) {
      if (enemy.memory > 0 || enemy.visible || this.isStunned(enemy)) continue;
      const start = enemy.nextCell ?? enemy.cell;

      for (const { cell, steps } of reachableCells(system, enemy, start, 8)) {
        if (best && steps >= best.steps) break;

        const star = stars.get(cellKey(cell));
        if (!star || (this.counts.get(star) ?? 0) >= rules.limit) continue;

        const drops = reachableCells(system, enemy, cell, rules.range).filter(
          ({ cell: drop, steps: distance }) => {
            const [col, row] = drop;
            const key = cellKey(drop);

            return distance > 0 && scene.level.map[row]?.[col] === '.' &&
              key !== playerCell && !stars.has(key);
          }
        );

        if (!drops.length) continue;

        const farthest = drops[drops.length - 1].steps;
        const choices = drops.filter(drop => drop.steps >= Math.max(1, farthest - 1));
        const drop = choices[Math.floor(Math.random() * choices.length)].cell;

        best = { enemy, star, cell, steps, drop, carrying: false, elapsed: 0 };
        break;
      }
    }

    this.active = best;
  }

  move(delta) {
    const job = this.active;
    const { scene, system } = this;
    if (!scene.stars.includes(job.star) || this.isStunned(job.enemy)) {
      this.end();
      return;
    }

    const frameMs = Math.min(delta, 50);
    job.elapsed += frameMs;
    if (job.elapsed > 20000) {
      this.end();
      return;
    }

    const { enemy } = job;
    const { object } = enemy;
    const [col, row] = system.getCell(object.x, object.y);
    const snow = scene.level.map[row]?.[col] === 'D' ? scene.level.snowMultiplier : 1;
    const goal = job.carrying ? job.drop : job.cell;

    if (!enemy.nextCell && !system.sameCell(enemy.cell, goal)) {
      enemy.nextCell = system.findNextCell(enemy.cell, goal);
      if (!enemy.nextCell) {
        this.end();
        return;
      }
    }

    const next = enemy.nextCell ?? goal;
    const step = enemy.speed * snow * frameMs / 1000;
    if (system.moveTowards(object, system.getCenter(...next), step)) {
      enemy.cell = next;
      enemy.nextCell = null;
    }

    if (job.carrying) job.star.setPosition(object.x, object.y);
    if (enemy.nextCell || !system.sameCell(enemy.cell, goal)) return;

    if (job.carrying) {
      this.end();
    } else {
      job.carrying = true;
      this.counts.set(job.star, (this.counts.get(job.star) ?? 0) + 1);
      job.star.setPosition(object.x, object.y);
    }
  }

  end() {
    const { enemy, star, cell, carrying } = this.active;

    if (carrying && this.scene.stars.includes(star)) {
      const [col, row] = enemy.cell;
      const tile = this.scene.level.map[row]?.[col];
      const drop = tile && '.SDP'.includes(tile) ? enemy.cell : cell;
      const { x, y } = this.system.getCenter(...drop);
      star.setPosition(x, y);
    }

    this.active = null;
    this.resetTimer();
  }

  afterUpdate() {
    const job = this.active;
    if (job && (!this.scene.stars.includes(job.star) || this.isStunned(job.enemy))) {
      this.end();
    }
  }

  isCarried(star) {
    return this.active?.carrying && this.active.star === star;
  }
}

export function withCandyCollectibles(SceneClass) {
  return class extends SceneClass {
    create(...args) {
      super.create(...args);
      this.candyObjects = new Map();
      this.candyTheft = new CandyTheft(this);
      this.syncCandyObjects(0);
      this.syncCandyText();
      this.events.once('shutdown', () => this.candyObjects.clear());
    }

    syncCandyObjects(time) {
      const remaining = new Set(this.stars);

      for (const [star, candy] of this.candyObjects) {
        if (!remaining.has(star)) {
          candy.destroy();
          this.candyObjects.delete(star);
        }
      }

      this.stars.forEach((star, i) => {
        star.setVisible(false);

        let candy = this.candyObjects.get(star);
        if (!candy) {
          candy = this.add.graphics().setDepth(2);
          drawCandy(candy);
          this.candyObjects.set(star, candy);
        }

        const bob = Math.sin(time / 420 + i) * 2;
        if (this.candyTheft.isCarried(star)) {
          candy.setDepth(6).setScale(0.65);
          candy.setPosition(star.x + 14, star.y - 17 + bob);
        } else {
          candy.setDepth(2).setScale(1);
          candy.setPosition(star.x, star.y + bob);
        }
      });
    }

    syncCandyText() {
      const value = `${labels().count}: ${this.collectedStars}/${this.totalStars}`;
      if (this.starText && this.starText.text !== value) {
        this.starText.setText(value);
      }

      if (this.hint) {
        const translated = translateHint(this.hint.text);
        if (translated !== this.hint.text) this.hint.setText(translated);
      }
    }

    update(time, delta) {
      if (!this.finished && !this.pauseRequested && !this.pashalka?.active) {
        this.candyTheft.beforeUpdate(delta);
      }

      super.update(time, delta);
      if (this.finished || this.pauseRequested) return;

      this.candyTheft.afterUpdate();
      this.syncCandyObjects(time);
      this.syncCandyText();
    }
  };
}

export function withCandyTutorial(SceneClass) {
  return class extends SceneClass {
    createHeader() {
      const l = labels();
      this.labels = {
        ...this.labels,
        stars: l.rule,
        starsInfo: l.ruleInfo,
        recordsInfo: l.record,
      };
      super.createHeader();
    }

    drawRuleIcon(type, x, y) {
      if (type === 'star') {
        const g = this.add.graphics().setDepth(3).setPosition(x, y);
        drawCandy(g, 1.35);
        return;
      }

      super.drawRuleIcon(type, x, y);
    }
  };
}

export function withCandyResults(SceneClass) {
  return class extends SceneClass {
    init(data = {}) {
      super.init(data);
      this.labels = { ...this.labels, stars: labels().result };
    }
  };
}