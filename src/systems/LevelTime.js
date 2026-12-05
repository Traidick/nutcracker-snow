import { LEVELS } from '../config/level.js';
import { getLanguage } from './lang.js';

const BOSS = LEVELS.length;

const WORDS = {
  ru: {
    done: 'Уровень пройден за',
    failed: 'Время всех попыток',
    stage: 'Уровень'
  },
  en: {
    done: 'Level completed in',
    failed: 'Time of all attempts',
    stage: 'Level'
  },
  kk: {
    done: 'Деңгейді өту уақыты',
    failed: 'Барлық әрекет уақыты',
    stage: 'Деңгей'
  },
};

function newRun() {
  return {
    times: Array(BOSS + 1).fill(0),
    pendingMaze: false,
    bossWon: false
  };
}

let run = newRun();

const ms = value =>
  Number.isFinite(value)
    ? Math.max(0, value)
    : 0;

const total = r =>
  r.times.reduce(
    (sum, value) => sum + value,
    0
  );

function format(value) {
  const seconds = Math.floor(
    ms(value) / 1000
  );

  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
}

function caption(index, failed = false) {
  const w = WORDS[getLanguage()] ?? WORDS.ru;

  return `${failed ? w.failed : w.done}: ${format(run.times[index])}`;
}

// Сохранение времени одной попытки.
function track(scene, index, clock) {
  const current = run;

  let recorded = false;

  const commit = () => {
    if (!recorded) {
      recorded = true;

      if (index >= 0 && index <= BOSS) {
        current.times[index] += ms(clock());
      }
    }

    return total(current);
  };

  scene.events.once('shutdown', commit);

  return commit;
}

// Начало новой серии прохождения.
export function withNewRun(SceneClass) {
  return class extends SceneClass {
    create(...args) {
      run = newRun();

      return super.create(...args);
    }
  };
}

// Учёт времени обычных лабиринтов.
export function withMazeTime(SceneClass) {
  return class extends SceneClass {
    create(...args) {
      run.bossWon = false;

      super.create(...args);

      this.commitLevelTime = track(
        this,
        this.levelIndex,
        () => this.levelElapsedMs
      );
    }

    finishLevel(failed) {
      if (this.finished) return;

      this.elapsedMs =
        this.commitLevelTime();

      // Пятый уровень завершён.
      if (
        !failed &&
        this.levelIndex === BOSS - 1
      ) {
        run.pendingMaze = true;
      }

      return super.finishLevel(failed);
    }
  };
}

// Табличка завершения пятого уровня.
function mazeNotice(scene) {
  const w = WORDS[getLanguage()] ?? WORDS.ru;

  const panel = scene.add.rectangle(
    640,
    355,
    570,
    110,
    0x152d43
  ).setStrokeStyle(
    3,
    0xc9ae72
  ).setDepth(50);

  const title = scene.add.text(
    640,
    330,
    `${w.stage} ${BOSS}`,
    {
      fontFamily: 'Georgia',
      fontSize: '28px',
      fontStyle: 'bold',
      color: '#f0d99c',
    }
  ).setOrigin(0.5).setDepth(51);

  const time = scene.add.text(
    640,
    375,
    caption(BOSS - 1),
    {
      fontFamily: 'Arial',
      fontSize: '23px',
      color: '#eaf3ff',
    }
  ).setOrigin(0.5).setDepth(51);

  scene.time.delayedCall(1800, () => {
    panel.destroy();
    title.destroy();
    time.destroy();

    scene.mazeTimeNotice = false;
  });
}

// Учёт всех попыток финальной битвы.
export function withBossAttemptTime(SceneClass) {
  return class extends SceneClass {
    create(...args) {
      this.mazeTimeNotice = false;

      super.create(...args);

      run.bossWon = false;

      this.commitBossTime = track(
        this,
        BOSS,
        () => this.fightElapsed
      );

      // Показывается только после
      // прохождения пятого лабиринта.
      if (run.pendingMaze) {
        run.pendingMaze = false;

        this.mazeTimeNotice = true;

        mazeNotice(this);
      }
    }

    update(time, delta) {
      // Пока показывается результат
      // пятого уровня, бой не начинается.
      if (this.mazeTimeNotice) return;

      return super.update(time, delta);
    }

    finishBattle(won) {
      if (this.finished) return;

      const elapsed =
        this.commitBossTime();

      run.bossWon = Boolean(won);

      // BossScene самостоятельно добавляет
      // время текущей попытки.
      this.checkpoint.elapsedMs = Math.max(
        0,
        elapsed - ms(this.fightElapsed)
      );

      return super.finishBattle(won);
    }
  };
}

// Отображение времени в результатах.
export function withLevelTimeResults(SceneClass) {
  return class extends SceneClass {
    create(...args) {
      super.create(...args);

      const index =
        run.bossWon &&
        this.levelIndex === BOSS - 1
          ? BOSS
          : this.levelIndex;

      if (
        !Number.isInteger(index) ||
        index < 0 ||
        index > BOSS
      ) return;

      const value = caption(
        index,
        this.failed
      );

      const prefix = this.labels?.time;

      const field =
        prefix &&
        this.children.list.find(object =>
          typeof object.text === 'string' &&
          object.text.startsWith(`${prefix}:`)
        );

      // Заменяем старый текст времени,
      // сохраняя оформление результатов.
      if (field) {
        field.setText(value);

        if (field.width > 650) {
          field.setScale(
            650 / field.width
          );
        }

      } else {
        this.add.text(
          640,
          685,
          value,
          {
            fontFamily: 'Georgia',
            fontSize: '20px',
            color: '#e4c68b',
          }
        ).setOrigin(0.5)
          .setDepth(50);
      }
    }
  };
}

// Время финальной битвы и всей игры.
export function withEndingLevelTime(SceneClass) {
  return class extends SceneClass {
    init(data = {}) {
      const elapsedMs = total(run);

      return super.init({
        ...data,
        elapsedMs,

        result: data.result
          ? {
              ...data.result,
              elapsedMs
            }
          : data.result
      });
    }

    setHeader(finished) {
      super.setHeader(finished);

      if (finished && this.won) {
        this.subtitle.setText(
          caption(BOSS)
        );
      }
    }
  };
}