export default class SnowSystem {
  constructor(gates, interval) {
    this.gates = gates;
    this.interval = interval;
    this.phase = 0;
    this.elapsed = 0;

    this.applyPhase();
  }

  update(delta, player) {
    this.elapsed += delta;

    if (this.elapsed < this.interval) {
      return;
    }

    const playerBounds = player.getBounds();

    const playerInsideGate = this.gates.some(({ object }) => {
      const bounds = object.getBounds();

      return (
        playerBounds.left < bounds.right &&
        playerBounds.right > bounds.left &&
        playerBounds.top < bounds.bottom &&
        playerBounds.bottom > bounds.top
      );
    });

    if (playerInsideGate) {
      return;
    }

    this.phase = 1 - this.phase;
    this.elapsed = 0;

    this.applyPhase();
  }

  applyPhase() {
    for (const gate of this.gates) {
      const blocked = this.phase === gate.phase;

      gate.object.body.enable = blocked;
      gate.object.setFillStyle(
        blocked ? 0xffffff : 0x98bad0
      );
    }
  }

  get remainingSeconds() {
    return Math.max(
      0,
      Math.ceil((this.interval - this.elapsed) / 1000)
    );
  }

  get weatherName() {
    return this.phase === 0 ? 'Снегопад' : 'Метель';
  }
}