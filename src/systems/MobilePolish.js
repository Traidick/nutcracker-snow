import Phaser from 'phaser';
import { isMobileDevice } from './MobileControls.js';

const MOBILE_SPEED = 0.85;

export function installMobilePolish(game) {
  if (!isMobileDevice()) return;

  const textPrototype = Phaser.GameObjects.Text.prototype;
  const originalSetColor = textPrototype.setColor;
  function setColorIfChanged(color) {
    if (typeof color === 'string' && this.style?.color === color) return this;
    return originalSetColor.call(this, color);
  }
  textPrototype.setColor = setColorIfChanged;
  game.events.once('destroy', () => {
    if (textPrototype.setColor === setColorIfChanged) {
      textPrototype.setColor = originalSetColor;
    }
  });
  console.info('nutcracker-mobile-lite-v8');

  const style = document.createElement('style');
  style.id = 'nutcracker-mobile-polish-v7';
  style.textContent = '.mobile-controls .mobile-pause { display: none !important; }';
  document.head.append(style);
  game.events.once('destroy', () => style.remove());
}

export function withMobilePolish(SceneClass) {
  return class extends SceneClass {
    movePlayer(delta) {
      if (!isMobileDevice()) return super.movePlayer(delta);
      const body = this.player?.body;
      if (!body) return super.movePlayer(delta * MOBILE_SPEED);
      super.movePlayer(delta);
      body.setVelocity(
        body.velocity.x * MOBILE_SPEED,
        body.velocity.y * MOBILE_SPEED
      );
    }
  };
}