export function drawGummy(g) {
  g.clear();

  // Тень.
  g.fillStyle(0x284e64, 0.25);
  g.fillEllipse(0, 17, 36, 9);

  // Контур.
  g.fillStyle(0x963c53);
  g.fillRoundedRect(
    -17, -16, 34, 32, 10
  );

  // Основной слой мармелада.
  g.fillStyle(0xcf526d);
  g.fillRoundedRect(
    -15, -14, 30, 28, 9
  );

  // Светлая поверхность.
  g.fillStyle(0xef7890);
  g.fillRoundedRect(
    -13, -13, 26, 23, 8
  );

  // Блик.
  g.fillStyle(0xffb5bf);
  g.fillEllipse(-5, -7, 17, 8);

  // Сахарная посыпка.
  g.fillStyle(0xffe8d4, 0.9);

  for (const [x, y] of [
    [-9, -4],
    [0, -10],
    [9, -5],
    [-7, 5],
    [3, 2],
    [10, 7],
    [-2, 10],
    [7, -10]
  ]) {
    g.fillCircle(x, y, 1.3);
  }
}

// Новая иконка в обучении.
export function withGummyTutorial(SceneClass) {
  return class extends SceneClass {
    drawRuleIcon(type, x, y) {
      if (type !== 'kz') {
        return super.drawRuleIcon(
          type, x, y
        );
      }

      const g = this.add.graphics()
        .setDepth(3)
        .setPosition(x, y);

      drawGummy(g);
    }
  };
}

// Замена текстовых обозначений KZ на карте.
export function withGummyMarkers(SceneClass) {
  return class extends SceneClass {
    create(...args) {
      super.create(...args);

      this.gummyMarkers = this.children.list
        .filter(object =>
          typeof object.text === 'string' &&
          object.text.trim() === 'KZ' &&
          typeof object.setColor === 'function'
        )
        .map(marker => {
          marker.setColor('rgba(0,0,0,0)');
          marker.setStroke('rgba(0,0,0,0)', 0);

          const art = this.add.graphics()
            .setDepth(
              Math.max(
                2.8,
                marker.depth + 0.01
              )
            );

          drawGummy(art);

          return {
            marker,
            art
          };
        });

      this.syncGummyMarkers();
    }

    syncGummyMarkers() {
      for (
        const { marker, art }
        of this.gummyMarkers
      ) {
        const visible =
          marker.scene === this &&
          marker.active &&
          marker.visible &&
          marker.text.trim() === 'KZ';

        art.setVisible(visible);

        if (!visible) continue;

        art.setPosition(
          marker.x,
          marker.y
        );

        art.setAlpha(marker.alpha);
      }
    }

    update(time, delta) {
      super.update(time, delta);

      if (!this.finished) {
        this.syncGummyMarkers();
      }
    }
  };
}