import { getLanguage } from './lang.js';

const messages = {
  boss: [
    'МЫШИНЫЙ КОРОЛЬ',
    'MOUSE KING',
    'ТЫШҚАН ПАТШАСЫ',
  ],
  player: [
    'ЩЕЛКУНЧИК',
    'NUTCRACKER',
    'ЩЕЛКУНЧИК',
  ],
  arena: [
    'ФИНАЛЬНАЯ БИТВА',
    'FINAL BATTLE',
    'ШЕШУШІ ШАЙҚАС',
  ],
  dodge: [
    'Уклонись от снежка!',
    'Dodge the snowball!',
    'Қар добынан жалтар!',
  ],
  pickup: [
    'Подойди к снежку и нажми E.',
    'Approach the snowball and press E.',
    'Қар добына жақындап, E пернесін бас.',
  ],
  aim: [
    'Прицелься и удерживай ЛКМ для набора силы.',
    'Aim and hold the left mouse button to charge.',
    'Көздеп, күш жинау үшін тінтуірдің сол жақ батырмасын басып тұр.',
  ],
  release: [
    'Отпусти ЛКМ, чтобы бросить снежок.',
    'Release the mouse button to throw.',
    'Қар добын лақтыру үшін батырманы босат.',
  ],
  power: [
    'Сила броска',
    'Throw power',
    'Лақтыру күші',
  ],
  vulnerable: [
    'Король уязвим!',
    'The King is vulnerable!',
    'Патша осал!',
  ],
  protected: [
    'Дождись броска короля.',
    'Wait for the King to throw.',
    'Патшаның қар добын лақтыруын күт.',
  ],
  missed: [
    'Промах!',
    'Missed!',
    'Мүлт кетті!',
  ],
  hit: [
    'Попадание!',
    'Direct hit!',
    'Дәл тиді!',
  ],
  evaded: [
    'Король увернулся!',
    'The King dodged!',
    'Патша жалтарып кетті!',
  ],
  phaseTwo: [
    'Король разозлился!',
    'The King is furious!',
    'Патша ашуланды!',
  ],
  controls: [
    'WASD / стрелки — движение   |   E — подбор   |   ЛКМ — бросок',
    'WASD / arrows — move   |   E — pick up   |   LMB — throw',
    'WASD / бағыттау пернелері — қозғалу   |   E — алу   |   Тінтуір — лақтыру',
  ],
  freedom: [
    'Игрушки снова свободны!',
    'The toys are free again!',
    'Ойыншықтар қайтадан еркін!',
  ],
  captured: [
    'Щелкунчик оказался в плену...',
    'The Nutcracker has been captured...',
    'Щелкунчик тұтқынға түсті...',
  ],
  victoryStory: [
    'Рождественское чудо спасено.',
    'The Christmas miracle has been saved.',
    'Рождество ғажайыбы құтқарылды.',
  ],
  retryBoss: [
    'ПОВТОРИТЬ БИТВУ',
    'RETRY BATTLE',
    'ҚАЙТА ШАЙҚАСУ',
  ],
};

export function bt(key) {
  const language = getLanguage();

  const index =
    language === 'en' ? 1 :
    language === 'kk' ? 2 : 0;

  return messages[key]?.[index] ?? key;
}