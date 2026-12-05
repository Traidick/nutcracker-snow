const JUMP_RADIUS = 60;
const SNOW_RADIUS = 38;

function distance(a, b) {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

export function withBossRage(SceneClass) {
  return class extends SceneClass {
    create(...args) {
      this.damageWarningShown = false;
      super.create(...args);
    }

    applySpecialDamage() {
      if (this.finished || this.invulnerable > 0) return;

      const handler = [
        'damagePlayer',
        'hitPlayer',
        'hurtPlayer',
        'takePlayerDamage',
        'applyPlayerDamage',
      ].find(name => typeof this[name] === 'function');

      if (!handler) {
        if (!this.damageWarningShown) {
          console.warn('BossRage: player damage handler not found');
          this.damageWarningShown = true;
        }
        return;
      }

      this[handler](1);
    }

    updateJump(progress) {
      const attack = this.special;
      if (!attack || this.finished) return;

      // Урон при приземлении короля.
      if (attack.stage === 'jump' && progress >= 1) {
        if (distance(this.player, attack.target) < JUMP_RADIUS) {
          this.applySpecialDamage();
        }

        if (this.finished) return;
      }

      // Урон от падающих снежных глыб.
      if (attack.stage === 'snowFall' && progress >= 1) {
        const hit = attack.blocks.some(block =>
          distance(this.player, block) < SNOW_RADIUS
        );

        if (hit) {
          this.applySpecialDamage();
        }

        if (this.finished) return;
      }

      // Существующая анимация, заморозка и возвращение короля.
      super.updateJump(progress);
    }

    updateKing(delta) {
      if (this.finished) return;

      if (this.special || !this.trap) {
        super.updateKing(delta);
        return;
      }

      // Король продолжает атаковать во время захвата игрока.
      const activeTrap = this.trap;
      this.trap = null;

      try {
        super.updateKing(delta);
      } finally {
        if (!this.finished && !this.trap) {
          this.trap = activeTrap;
        }
      }
    }

    startTrap(type) {
      // Повторное попадание не сбрасывает нажатия E.
      if (this.trap || this.finished) return;
      super.startTrap(type);
    }

    finishSpecial() {
      super.finishSpecial();

      // Сокращаем отдых между атаками в последних фазах.
      this.stateTime = this.kingHealth <= 2 ? 650 : 900;
    }

    movePlayer(delta) {
      if (this.trap) {
        this.player.body?.setVelocity?.(0, 0);
        return;
      }

      super.movePlayer(delta);
    }
  };
}