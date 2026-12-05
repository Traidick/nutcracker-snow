import { LEVELS } from '../config/level.js';

const MUSIC_VOLUME = 0.35;
const EFFECTS_VOLUME = 0.65;

const AUDIO_PATH = `${import.meta.env.BASE_URL}assets/audio/`;

const MUSIC = [
  'music_menu',

  'music_boss',
];

const EFFECTS = [
  'click',
  'step1',
  'step2',
  'step3',
  'deep_step',
  'ice',
  'star',
  'secret',
  'weather',
  'hurt',
  'pickup',
  'throw',
  'hit',
  'level_clear',
  'victory',
  'defeat',
];

const MENU_SCENES = [
  'MenuScene',
  'TutorialScene',
  'LevelSelectScene',
  'LeaderboardScene',
  'ResultScene',
];

const audioStates = new WeakMap();

function getAudioState(scene) {
  const manager = scene.sound;

  if (audioStates.has(manager)) {
    return audioStates.get(manager);
  }

  const state = {
    track: null,
    music: null,
    volumeFactor: 1,
    pendingClick: false,
  };

  audioStates.set(manager, state);

  if (manager.locked) {
    manager.once('unlocked', () => {
      startMusic(scene, state);

      if (state.pendingClick) {
        state.pendingClick = false;

        playEffect(scene, 'click', 0.4);
      }
    });
  }

  return state;
}

function preloadAudio(scene) {
  for (const key of MUSIC) {
    if (scene.cache.audio.exists(key)) {
      continue;
    }

    if (key === 'music_menu') { scene.load.audio(key, AUDIO_PATH + 'warm-christmas-tale.mp3'); continue; }
    scene.load.audio(key, [
      `${AUDIO_PATH}${key}.ogg`,
      `${AUDIO_PATH}${key}.mp3`,
    ]);
  }

  for (const key of EFFECTS) {
    if (scene.cache.audio.exists(key)) {
      continue;
    }

    scene.load.audio(
      key,
      `${AUDIO_PATH}${key}.wav`
    );
  }
}

function startMusic(scene, state) {
  if (
    !state.track ||
    scene.sound.locked ||
    state.music
  ) {
    return;
  }

  if (!scene.cache.audio.exists(state.track)) {
    return;
  }

  state.music = scene.sound.add(state.track, {
    loop: true,
    volume: MUSIC_VOLUME * state.volumeFactor,
  });

  state.music.play();
}

function setMusic(scene, track) {
  const state = getAudioState(scene);

  state.volumeFactor = 1;

  if (state.track === track && state.music) {
    state.music.setVolume(MUSIC_VOLUME);
    return;
  }

  if (state.music) {
    state.music.stop();
    state.music.destroy();

    state.music = null;
  }

  state.track = track;

  startMusic(scene, state);
}

function setMusicVolume(scene, factor) {
  const state = getAudioState(scene);

  state.volumeFactor = factor;

  if (state.music) {
    state.music.setVolume(
      MUSIC_VOLUME * factor
    );
  }
}

function playEffect(scene, key, volume = 1, rate = 1) {
  if (!scene.cache.audio.exists(key)) {
    return;
  }

  if (scene.sound.locked) {
    if (key === 'click') {
      getAudioState(scene).pendingClick = true;
    }

    return;
  }

  scene.sound.play(key, {
    volume: EFFECTS_VOLUME * volume,
    rate,
  });
}

function stopMovementSounds(scene) {
  const sounds = [
    'step1',
    'step2',
    'step3',
    'deep_step',
    'ice',
    'weather',
    'throw',
  ];

  for (const key of sounds) {
    scene.sound.stopByKey(key);
  }
}

function readGameState(scene) {
  return {
    x: scene.player?.x ?? 0,
    y: scene.player?.y ?? 0,

    stars: scene.collectedStars ?? 0,
    health: scene.health ?? 3,

    weather: scene.snow?.phase ?? 0,

    secret: scene.pashalka?.active ?? false,
    collected: scene.pashalka?.collected ?? false,

    tile: scene.getPlayerTile?.() ?? '.',

    kingHealth: scene.kingHealth ?? 5,

    hasBall: scene.hasBall ?? false,
    enemyShot: scene.enemyShot ?? null,
    playerShot: scene.playerShot ?? null,
  };
}

class GameAudio {
  constructor(scene) {
    this.scene = scene;

    this.sceneKey = scene.sys.settings.key;

    this.isMaze = this.sceneKey === 'GameScene';
    this.isBoss = this.sceneKey === 'BossScene';

    this.previous = readGameState(scene);

    this.stepDistance = 0;
    this.stepIndex = 0;
    this.idleTime = 0;
  }

  update(delta) {
    if (!this.isMaze && !this.isBoss) {
      return;
    }

    const scene = this.scene;

    const current = readGameState(scene);
    const previous = this.previous;

    this.previous = current;

    if (scene.pauseRequested) {
      return;
    }

    if (this.isMaze) {
      this.updateMaze(current, previous);
    }

    if (current.secret) {
      this.stepDistance = 0;
      return;
    }

    if (current.health < previous.health) {
      playEffect(scene, 'hurt', 0.9);
    }

    if (this.isBoss) {
      this.updateBoss(current, previous);
    }

    if (scene.finished) {
      return;
    }

    this.updateSteps(
      current,
      previous,
      delta
    );
  }

  updateMaze(current, previous) {
    const scene = this.scene;

    if (current.stars > previous.stars) {
      playEffect(scene, 'star', 0.8);
    }

    if (current.weather !== previous.weather) {
      playEffect(scene, 'weather', 0.65);
    }

    if (
      current.collected &&
      !previous.collected
    ) {
      stopMovementSounds(scene);

      setMusicVolume(scene, 0.35);

      playEffect(scene, 'secret', 0.9);
    }

    if (
      previous.secret &&
      !current.secret
    ) {
      setMusicVolume(scene, 1);
    }
  }

  updateBoss(current, previous) {
    const scene = this.scene;

    if (
      current.hasBall &&
      !previous.hasBall
    ) {
      playEffect(scene, 'pickup', 0.7);
    }

    if (
      current.enemyShot &&
      current.enemyShot !== previous.enemyShot
    ) {
      playEffect(scene, 'throw', 0.75);
    }

    if (
      current.playerShot &&
      current.playerShot !== previous.playerShot
    ) {
      playEffect(scene, 'throw', 0.65, 1.15);
    }

    if (current.kingHealth < previous.kingHealth) {
      playEffect(scene, 'hit', 0.9);
    }

    if (
      previous.enemyShot &&
      !current.enemyShot &&
      current.health === previous.health
    ) {
      playEffect(scene, 'hit', 0.25);
    }
  }

  updateSteps(current, previous, delta) {
    const movement = Math.hypot(
      current.x - previous.x,
      current.y - previous.y
    );

    if (movement < 0.1) {
      this.idleTime += delta;

      if (this.idleTime > 150) {
        this.stepDistance = 0;
      }

      return;
    }

    this.idleTime = 0;

    this.stepDistance += movement;

    const deepSnow = current.tile === 'D';

    const ice =
      current.tile === 'A' ||
      current.tile === 'B';

    const stepLength = deepSnow
      ? 30
      : ice
        ? 70
        : 48;

    if (this.stepDistance < stepLength) {
      return;
    }

    this.stepDistance %= stepLength;

    if (deepSnow) {
      playEffect(
        this.scene,
        'deep_step',
        0.45,
        0.9 + Math.random() * 0.15
      );

      return;
    }

    if (ice) {
      playEffect(
        this.scene,
        'ice',
        0.5
      );

      return;
    }

    const sound = `step${this.stepIndex + 1}`;

    this.stepIndex =
      (this.stepIndex + 1) % 3;

    playEffect(
      this.scene,
      sound,
      0.42,
      0.9 + Math.random() * 0.2
    );
  }

  reset() {
    this.previous = readGameState(this.scene);

    this.stepDistance = 0;
    this.idleTime = 0;
  }
}

export function withAudio(SceneClass) {
  return class extends SceneClass {
    preload(...args) {
      super.preload?.(...args);

      if (this.sys.settings.key === 'MenuScene') {
        preloadAudio(this);
      }
    }

    create(...args) {
      super.create(...args);

      const key = this.sys.settings.key;

      this.gameAudio = new GameAudio(this);

      if (MENU_SCENES.includes(key)) {
        setMusic(this, 'music_menu');
      }

      if (key === 'GameScene') {
        setMusic(this, 'music_menu');
      }

      if (key === 'BossScene') {
        setMusic(this, 'music_boss');
      }

      if (key === 'EndingScene') {
        setMusic(this, null);

        playEffect(
          this,
          this.won ? 'victory' : 'defeat',
          0.95
        );
      }

      if (key === 'ResultScene') {
        if (this.failed) {
          playEffect(this, 'defeat', 0.9);
        } else if (
          this.levelIndex < LEVELS.length - 1
        ) {
          playEffect(this, 'level_clear', 0.9);
        }
      }

      if (key === 'PauseScene') {
        playEffect(this, 'click', 0.4);
      }

      const onButton = (pointer, object) => {
        if (object.input?.cursor !== 'pointer') {
          return;
        }

        if (
          key === 'GameScene' ||
          key === 'BossScene'
        ) {
          return;
        }

        playEffect(this, 'click', 0.45);
      };

      const onPause = () => {
        stopMovementSounds(this);

        setMusicVolume(this, 0.3);
      };

      const onResume = () => {
        setMusicVolume(this, 1);

        this.gameAudio.reset();
      };

      this.input.on(
        'gameobjectdown',
        onButton
      );

      this.events.on('pause', onPause);
      this.events.on('resume', onResume);

      this.events.once('shutdown', () => {
        this.input.off(
          'gameobjectdown',
          onButton
        );

        this.events.off('pause', onPause);
        this.events.off('resume', onResume);

        if (
          key === 'GameScene' ||
          key === 'BossScene'
        ) {
          stopMovementSounds(this);
        }
      });
    }

    update(time, delta) {
      super.update?.(time, delta);

      this.gameAudio?.update(delta);
    }
  };
}
