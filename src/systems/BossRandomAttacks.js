const ATTACKS = ['jump', 'burrow', 'duel', 'mouse', 'lanes'];

const TOP_ROWS = [200, 240, 280];
const BOTTOM_ROWS = [480, 520, 560];

const FAST_STAGES = {
  jump: 470,
  snowWarning: 520,
  snowFall: 420,
  return: 480,
  flight: 560,
  burrowWarning: 520,
  tunnel: 650,
  emerge: 320,
  undergroundReturn: 580,
  duelReady: 650,
  duelWindup: 500,
  duelReturn: 450,
  lanesWarning: 750,
  lanesForward: 1050,
  lanesBackWarning: 650,
  lanesBack: 1050,
};

export function withBossRandomAttacks(SceneClass) {
  return class extends SceneClass {
    create(...args) {
      super.create(...args);

      this.attackBag = [];
      this.lastRandomAttack = null;
      this.specialsLeft = 2;
      this.snowRoundsLeft = 0;
      this.lastSpecialHealth = 0;

      this.extraUsed = {
        burrow: true,
        duel: true,
        lanes: true,
      };

      this.normalRounds = 0;
      this.stateTime = 400;
    }

    nextRandomAttack() {
      if (!this.attackBag.length) {
        this.attackBag = [...ATTACKS];

        for (let i = this.attackBag.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));

          [this.attackBag[i], this.attackBag[j]] =
            [this.attackBag[j], this.attackBag[i]];
        }

        if (this.attackBag[0] === this.lastRandomAttack) {
          [this.attackBag[0], this.attackBag[1]] =
            [this.attackBag[1], this.attackBag[0]];
        }
      }

      const type = this.attackBag.shift();

      this.lastRandomAttack = type;

      return type;
    }

    startRandomAttack() {
      const type = this.nextRandomAttack();

      this.specialsLeft--;

      if (this.specialsLeft <= 0) {
        this.snowRoundsLeft = 1;
      }

      if (type === 'jump' || type === 'mouse') {
        this.startSpecial(type);
      } else {
        this.startExtra(type);
      }
    }

    startSpecial(type) {
      super.startSpecial(type);

      this.special.duration =
        type === 'jump' ? 650 : 560;
    }

    setSpecialStage(stage, duration) {
      let fast = FAST_STAGES[stage] ?? duration;

      if (
        stage === 'snowWarning' &&
        this.special?.snowWave === 2
      ) {
        fast = 650;
      }

      super.setSpecialStage(stage, fast);
    }

    startExtra(type) {
      super.startExtra(type);

      if (type !== 'lanes') return;

      const a = this.special;

      // Случайно выбираем верхнюю или нижнюю половину.
      const topFirst = Math.random() < 0.5;

      // Первый пролёт.
      a.rows = [
        ...(topFirst ? TOP_ROWS : BOTTOM_ROWS)
      ];

      // Обратный пролёт по противоположной половине.
      a.returnRows = [
        ...(topFirst ? BOTTOM_ROWS : TOP_ROWS)
      ];
    }

    updateLanes(a, p) {
      const previous = a.stage;

      super.updateLanes(a, p);

      if (
        previous === 'lanesForward' &&
        a.stage === 'lanesBackWarning'
      ) {
        // Меняем все три полосы перед возвращением мышей.
        a.rows = [...a.returnRows];

        // Обратный пролёт также может нанести урон.
        a.laneHit = false;
      }
    }

    finishSpecial() {
      super.finishSpecial();

      this.stateTime =
        this.kingHealth <= 2 ? 180 : 300;
    }

    updateKing(delta) {
      if (this.finished) return;

      if (this.special) {
        super.updateKing(delta);
        return;
      }

      if (this.trap) return;

      this.normalRounds = 0;

      const ready =
        this.kingHealth > 0 &&
        !this.enemyShot &&
        !this.playerShot &&
        this.state === 'wait' &&
        this.stateTime <= delta;

      if (
        ready &&
        this.snowRoundsLeft <= 0 &&
        this.specialsLeft > 0
      ) {
        this.startRandomAttack();
        return;
      }

      const previous = this.state;

      super.updateKing(delta);

      if (
        previous === 'wait' &&
        this.state === 'windup'
      ) {
        this.stateTime =
          this.kingHealth <= 2 ? 550 : 700;

      } else if (
        previous === 'windup' &&
        this.state === 'recover'
      ) {
        this.stateTime =
          this.kingHealth <= 2 ? 3000 : 3600;

        this.snowRoundsLeft = Math.max(
          0,
          this.snowRoundsLeft - 1
        );

        if (this.snowRoundsLeft === 0) {
          this.specialsLeft =
            this.kingHealth <= 2 ? 3 : 2;
        }

      } else if (
        previous === 'recover' &&
        this.state === 'wait'
      ) {
        this.stateTime = 250;
      }
    }
  };
}