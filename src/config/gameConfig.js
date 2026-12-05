import { installMobilePolish, withMobilePolish } from '../systems/MobilePolish.js';
import Phaser from 'phaser';

import MenuScene from '../scenes/MenuScene.js';
import TutorialScene from '../scenes/TutorialScene.js';
import LevelSelectScene from '../scenes/LevelSelectScene.js';
import LeaderboardScene from '../scenes/LeaderboardScene.js';
import GameScene from '../scenes/GameScene.js';
import ResultScene from '../scenes/ResultScene.js';
import BossScene from '../scenes/BossScene.js';
import EndingScene from '../scenes/EndingScene.js';
import PauseScene, { withPause } from '../scenes/PauseScene.js';

import { withAudio } from '../systems/AudioSystem.js';
import { withMazeArt } from '../systems/MazeArt.js';
import { withCastleArt } from '../systems/CastleArt.js';

import { withBossAttacks } from '../systems/BossAttacks.js';
import { withBossExtraAttacks } from '../systems/BossExtraAttacks.js';
import { withBossRandomAttacks } from '../systems/BossRandomAttacks.js';
import { withBossRage } from '../systems/BossRage.js';

import {
  withSnowPlay,
  withSnowTutorial
} from '../systems/SnowPlay.js';

import { withResultForest } from '../systems/ResultForest.js';
import { withCandyBorder } from '../systems/CandyBorder.js';
import { withCastleDoor } from '../systems/CastleDoor.js';
import { withWeatherArt } from '../systems/WeatherArt.js';

import {
  withBossFinalTime,
  withEndingFinalTime
} from '../systems/FinalTime.js';

import {
  withCandyCollectibles,
  withCandyTutorial,
  withCandyResults
} from '../systems/CandyCollectibles.js';

import {
  installDisplayMode
} from '../systems/DisplayMode.js';

import {
  withGummyMarkers,
  withGummyTutorial
} from '../systems/GummyArt.js';

import {
  withKingHit,
  withKingLaugh
} from '../systems/KingReaction.js';

import {
  withNewRun,
  withMazeTime,
  withBossAttemptTime,
  withLevelTimeResults,
  withEndingLevelTime
} from '../systems/LevelTime.js';

import {
  isMobileDevice,
  installMobileLayout,
  withMobileControls
} from '../systems/MobileControls.js';

const mobile = isMobileDevice();

// Обычные уровни.
const Maze = withMazeArt(GameScene);
const MazeBorder = withCandyBorder(Maze);
const MazeSnow = withSnowPlay(MazeBorder);
const MazeCandy = withCandyCollectibles(MazeSnow);
const MazeDoor = withCastleDoor(MazeCandy);

const MazeWeather = withGummyMarkers(
  withWeatherArt(MazeDoor)
);

const MazeTimed = withMazeTime(MazeWeather);

const MazeMobile = withMobileControls(
  withPause(MazeTimed)
);

// Финальная битва.
const BossCastle = withCastleArt(BossScene);
const BossAttacks = withBossAttacks(BossCastle);
const BossRage = withBossRage(BossAttacks);
const BossExtra = withBossExtraAttacks(BossRage);
const BossRandom = withBossRandomAttacks(BossExtra);
const BossTime = withBossFinalTime(BossRandom);
const BossTimed = withBossAttemptTime(BossTime);
const BossHit = withKingHit(BossTimed);

const BossMobile = withMobileControls(
  withPause(BossHit)
);

// Концовки.
const Ending = withEndingLevelTime(
  withEndingFinalTime(
    withKingLaugh(EndingScene)
  )
);

// Результаты.
const Results = withLevelTimeResults(
  withCandyResults(
    withResultForest(ResultScene)
  )
);

const gameConfig = {
  type: Phaser.AUTO,

  parent: 'game',

  width: 1280,
  height: 720,

  backgroundColor: '#101c30',

  fps: {
    target: mobile ? 30 : 60,
    limit: 0,
    forceSetTimeOut: mobile,
    smoothStep: !mobile,
  },

  render: {
    pathDetailThreshold: mobile ? 2 : 1,
    antialias: !mobile,
    antialiasGL: !mobile,
  },

  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.NO_CENTER,
    expandParent: false,
  },

  callbacks: {
    preBoot(game) {
      installDisplayMode(game);
      installMobileLayout(game);
      installMobilePolish(game);
    },
  },

  physics: {
    default: 'arcade',

    arcade: {
      gravity: {
        x: 0,
        y: 0
      },

      debug: false,
    },
  },

  scene: [
    withAudio(
      withNewRun(MenuScene)
    ),

    withAudio(
      withGummyTutorial(
        withCandyTutorial(
          withSnowTutorial(TutorialScene)
        )
      )
    ),

    withAudio(
      withNewRun(LevelSelectScene)
    ),

    withAudio(LeaderboardScene),

    withAudio(withMobilePolish(MazeMobile)),

    withAudio(Results),

    withAudio(withMobilePolish(BossMobile)),

    withAudio(Ending),

    withAudio(PauseScene),
  ],
};

export default gameConfig;