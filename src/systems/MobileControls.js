export function isMobileDevice() {
  return /Android|iPhone|iPad|iPod/i.test(navigator.userAgent) ||
    (
      navigator.maxTouchPoints > 0 &&
      window.matchMedia('(pointer: coarse)').matches
    );
}

export function installMobileLayout(game) {
  if (!isMobileDevice()) return;

  const style = document.createElement('style');

  style.textContent = `
    #game, #game canvas {
      touch-action: none;
    }

    .game-display-button {
      display: none !important;
    }

    .mobile-controls {
      position: absolute;
      inset: 0;
      z-index: 20;
      pointer-events: none;
      user-select: none;
    }

    .mobile-controls[hidden] {
      display: none;
    }

    .mobile-stick,
    .mobile-action {
      position: absolute;
      pointer-events: auto;
      touch-action: none;
      -webkit-tap-highlight-color: transparent;

      color: #fff0cb;
      background: rgba(20, 43, 63, .65);
      border: 2px solid #a9c4df;
    }

    .mobile-stick {
      left: 2%;
      bottom: 5%;

      width: clamp(76px, 25vh, 124px);
      aspect-ratio: 1;

      border-radius: 50%;

      display: grid;
      place-items: center;
    }

    .mobile-knob {
      width: 43%;
      aspect-ratio: 1;

      border-radius: 50%;
      background: #729cc3;
      border: 2px solid #e4c68b;

      pointer-events: none;
    }

    .mobile-action {
      display: grid;
      place-items: center;

      font: bold 20px Arial;

      border-radius: 50%;
      padding: 0;
    }

    .mobile-use {
      right: 3%;
      bottom: 7%;

      width: clamp(48px, 15vh, 72px);
      aspect-ratio: 1;
    }

    .mobile-pause {
      right: 2%;
      top: 3%;

      width: 40px;
      height: 40px;

      border-radius: 8px;
    }
  `;

  document.head.append(style);

  game.events.once('destroy', () => {
    style.remove();
  });
}

function makeControls(scene) {
  const root = document.getElementById('game');

  const layer = document.createElement('div');
  layer.className = 'mobile-controls';

  const stick = document.createElement('div');
  stick.className = 'mobile-stick';

  const knob = document.createElement('div');
  knob.className = 'mobile-knob';

  stick.append(knob);

  const use = document.createElement('button');
  use.className = 'mobile-action mobile-use';
  use.textContent = 'E';
  use.type = 'button';

  const pause = document.createElement('button');
  pause.className = 'mobile-action mobile-pause';
  pause.textContent = 'Ⅱ';
  pause.type = 'button';

  layer.append(stick, use, pause);
  root.append(layer);

  const keyboard = scene.input.keyboard;

  const keys = Object.fromEntries(
    ['W', 'A', 'S', 'D', 'E', 'ESC'].map(
      name => [name, keyboard.addKey(name)]
    )
  );

  let pointerId = null;

  let dx = 0;
  let dy = 0;

  let actions = 0;
  let pauseQueued = false;
  let closed = false;

  const held = new Set();

  function setKey(name, down) {
    if (held.has(name) === down) return;

    const key = keys[name];

    const event = new KeyboardEvent(
      down ? 'keydown' : 'keyup',
      {
        key: name === 'ESC'
          ? 'Escape'
          : name.toLowerCase()
      }
    );

    if (down) {
      held.add(name);
      key.onDown(event);
    } else {
      held.delete(name);
      key.onUp(event);
    }
  }

  function move(event) {
    const box = stick.getBoundingClientRect();
    const radius = box.width / 2;

    const x =
      (event.clientX - box.left - radius) /
      radius;

    const y =
      (event.clientY - box.top - radius) /
      radius;

    const length = Math.max(
      1,
      Math.hypot(x, y)
    );

    dx = x / length;
    dy = y / length;

    knob.style.transform = `
      translate(
        ${dx * radius * .52}px,
        ${dy * radius * .52}px
      )
    `;
  }

  function resetStick() {
    pointerId = null;

    dx = 0;
    dy = 0;

    knob.style.transform = '';

    for (const name of ['W', 'A', 'S', 'D']) {
      setKey(name, false);
    }
  }

  function reset() {
    resetStick();

    actions = 0;
    pauseQueued = false;

    setKey('E', false);
    setKey('ESC', false);
  }

  function stop(event) {
    event.preventDefault();
    event.stopPropagation();
  }

  stick.addEventListener('pointerdown', event => {
    stop(event);

    if (pointerId !== null) return;

    pointerId = event.pointerId;

    stick.setPointerCapture(pointerId);

    move(event);
  });

  stick.addEventListener('pointermove', event => {
    if (event.pointerId !== pointerId) return;

    stop(event);
    move(event);
  });

  for (const name of [
    'pointerup',
    'pointercancel',
    'lostpointercapture'
  ]) {
    stick.addEventListener(name, event => {
      if (event.pointerId === pointerId) {
        resetStick();
      }

      stop(event);
    });
  }

  use.addEventListener('pointerdown', event => {
    stop(event);

    actions = Math.min(
      10,
      actions + 1
    );
  });

  pause.addEventListener('pointerdown', event => {
    stop(event);

    pauseQueued = true;
  });

  layer.addEventListener('contextmenu', stop);

  const hide = () => {
    reset();
    layer.hidden = true;
  };

  const show = () => {
    layer.hidden = false;
  };

  window.addEventListener('blur', reset);

  document.addEventListener(
    'visibilitychange',
    reset
  );

  scene.events.on('pause', hide);
  scene.events.on('resume', show);

  scene.events.on('sleep', hide);
  scene.events.on('wake', show);

  scene.events.once('shutdown', () => {
    reset();

    closed = true;

    layer.remove();

    window.removeEventListener('blur', reset);

    document.removeEventListener(
      'visibilitychange',
      reset
    );

    scene.events.off('pause', hide);
    scene.events.off('resume', show);

    scene.events.off('sleep', hide);
    scene.events.off('wake', show);
  });

  return {
    before() {
      if (
        closed ||
        layer.hidden ||
        scene.finished ||
        scene.mazeTimeNotice
      ) {
        reset();
        return;
      }

      setKey('W', dy < -.27);
      setKey('S', dy > .27);

      setKey('A', dx < -.27);
      setKey('D', dx > .27);

      if (pauseQueued) {
        pauseQueued = false;

        setKey('ESC', true);

      } else if (actions > 0) {
        actions--;

        setKey('E', true);
      }
    },

    after() {
      if (!closed) {
        setKey('E', false);
        setKey('ESC', false);
      }
    }
  };
}

export function withMobileControls(SceneClass) {
  return class extends SceneClass {
    create(...args) {
      super.create(...args);

      this.mobileControls = isMobileDevice()
        ? makeControls(this)
        : null;
    }

    update(time, delta) {
      const controls = this.mobileControls;

      controls?.before();

      try {
        return super.update(time, delta);
      } finally {
        controls?.after();
      }
    }
  };
}