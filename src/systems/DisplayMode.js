export function installDisplayMode(game) {
  const root = document.getElementById('game');
  const styles = document.createElement('style');

  styles.textContent = `
    html, body {
      margin: 0;
      width: 100%;
      height: 100%;
      background: #101c30;
      overflow: hidden;
    }

    #game {
      position: fixed;
      left: 50%;
      top: 50%;
      transform: translate(-50%, -50%);

      width: min(100vw, 177.7778vh);
      height: min(100vh, 56.25vw);

      max-width: none;
      max-height: none;

      margin: 0;
      padding: 0;
      border: 0;

      overflow: hidden;
    }

    #game > canvas {
      display: block;
    }

    .game-display-button {
      position: fixed;
      right: 12px;
      bottom: 12px;

      z-index: 1000;

      width: 36px;
      height: 36px;

      background: #182e44;
      color: #f0d99c;

      border: 1px solid #c9ae72;
      border-radius: 5px;

      font: 23px Arial, sans-serif;
      cursor: pointer;
    }

    .game-display-button:hover {
      background: #345773;
    }
  `;

  document.head.append(styles);

  root.classList.remove('windowed');

  const button = document.createElement('button');

  button.type = 'button';
  button.className = 'game-display-button';

  document.body.append(button);

  let busy = false;
  let destroyed = false;

  function sync() {
    const full = Boolean(
      document.fullscreenElement
    );

    button.textContent = full
      ? '❐'
      : '⛶';

    button.title = full
      ? 'Выйти из полного экрана (Esc / F)'
      : 'Полный экран (F)';

    button.setAttribute(
      'aria-label',
      button.title
    );

    requestAnimationFrame(() => {
      if (!destroyed) {
        game.scale?.refresh?.();
      }
    });
  }

  // Переключение настоящего полного экрана.
  async function toggle() {
    if (busy) return;

    busy = true;

    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
      } else {
        await document.documentElement
          .requestFullscreen();
      }
    } catch (error) {
      console.warn(
        'Fullscreen:',
        error.message
      );
    } finally {
      busy = false;

      if (!destroyed) {
        sync();
      }
    }
  }

  // Управление клавиатурой.
  function onKey(event) {
    const full = Boolean(
      document.fullscreenElement
    );

    const toggleKey =
      event.code === 'KeyF' &&
      !event.ctrlKey &&
      !event.altKey &&
      !event.metaKey;

    const exitKey =
      event.key === 'Escape' && full;

    if (!toggleKey && !exitKey) {
      return;
    }

    event.preventDefault();
    event.stopImmediatePropagation();

    if (!event.repeat) {
      toggle();
    }
  }

  button.addEventListener(
    'click',
    toggle
  );

  document.addEventListener(
    'fullscreenchange',
    sync
  );

  window.addEventListener(
    'resize',
    sync
  );

  window.addEventListener(
    'keydown',
    onKey,
    true
  );

  sync();

  // Очистка при закрытии игры.
  game.events.once('destroy', () => {
    destroyed = true;

    window.removeEventListener(
      'keydown',
      onKey,
      true
    );

    window.removeEventListener(
      'resize',
      sync
    );

    document.removeEventListener(
      'fullscreenchange',
      sync
    );

    button.remove();
    styles.remove();
  });
}