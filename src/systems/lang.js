const LANGUAGES = ['ru', 'en', 'kk'];
const STORAGE_KEY = 'nutcracker-snow:language';

const messages = {
  title: [
    'ЩЕЛКУНЧИК',
    'THE NUTCRACKER',
    'ЩЕЛКУНЧИК',
  ],
  subtitle: ['РОЖДЕСТВЕНСКОЕ СПАСЕНИЕ', 'CHRISTMAS RESCUE', 'РОЖДЕСТВОНЫ ҚҰТҚАРУ'],
  story: [
    'Пройди пять испытаний и верни рождественское чудо.',
    'Complete five trials and bring back the Christmas miracle.',
    'Бес сынақтан өтіп, Рождество ғажайыбын қайтар.',
  ],

  play: ['ИГРАТЬ', 'PLAY', 'ОЙНАУ'],
  continue: ['ПРОДОЛЖИТЬ', 'CONTINUE', 'ЖАЛҒАСТЫРУ'],
  levels: ['УРОВНИ', 'LEVELS', 'ДЕҢГЕЙЛЕР'],
  records: ['РЕКОРДЫ', 'RECORDS', 'РЕКОРДТАР'],
  help: ['КАК ИГРАТЬ', 'HOW TO PLAY', 'ОЙЫН ЕРЕЖЕЛЕРІ'],
  menu: ['ГЛАВНОЕ МЕНЮ', 'MAIN MENU', 'БАСТЫ МӘЗІР'],
  back: ['НАЗАД В МЕНЮ', 'BACK TO MENU', 'МӘЗІРГЕ ҚАЙТУ'],
  start: ['НАЧАТЬ ИГРУ', 'START GAME', 'ОЙЫНДЫ БАСТАУ'],
  select: ['ВЫБОР УРОВНЯ', 'SELECT LEVEL', 'ДЕҢГЕЙДІ ТАҢДАУ'],
  next: ['СЛЕДУЮЩИЙ УРОВЕНЬ', 'NEXT LEVEL', 'КЕЛЕСІ ДЕҢГЕЙ'],
  retry: ['ПОВТОРИТЬ УРОВЕНЬ', 'RETRY LEVEL', 'ҚАЙТА ӨТУ'],
  replay: ['ИГРАТЬ СНОВА', 'PLAY AGAIN', 'ҚАЙТА ОЙНАУ'],

  passed: ['ПРОЙДЕН', 'COMPLETED', 'ӨТІЛДІ'],
  locked: ['ЗАКРЫТ', 'LOCKED', 'ЖАБЫҚ'],

  progress: [
    'Пройдено: {done}/{total}',
    'Completed: {done}/{total}',
    'Өтілді: {done}/{total}',
  ],

  score: ['Очки', 'Score', 'Ұпай'],
  time: ['Время', 'Time', 'Уақыт'],
  lives: ['Жизни', 'Lives', 'Өмір'],
  stars: ['Звёзды', 'Stars', 'Жұлдыздар'],
  level: ['Уровень', 'Level', 'Деңгей'],

  snowfall: ['Снегопад', 'Snowfall', 'Қар жаууы'],
  blizzard: ['Метель', 'Blizzard', 'Боран'],

  snowChange: [
    'Смена снега: {seconds} сек.',
    'Weather changes in {seconds}s',
    'Ауа райы {seconds} сек. кейін өзгереді',
  ],

  collectHint: [
    'Собери все звёзды и избегай мышей.',
    'Collect all the stars and avoid the mice.',
    'Барлық жұлдызды жинап, тышқандардан сақтан.',
  ],

  needStars: [
    'Сначала собери все звёзды!',
    'Collect all the stars first!',
    'Алдымен барлық жұлдызды жина!',
  ],

  exitHint: [
    'Все звёзды собраны! Найди выход.',
    'All stars collected! Find the exit.',
    'Барлық жұлдыз жиналды! Шығатын жолды тап.',
  ],

  deepSnow: [
    'Глубокий снег замедляет движение!',
    'Deep snow slows you down!',
    'Қалың қар қозғалысты баяулатады!',
  ],

  victory: ['ПОБЕДА!', 'VICTORY!', 'ЖЕҢІС!'],
  defeat: ['ПОРАЖЕНИЕ', 'DEFEAT', 'ЖЕҢІЛІС'],

  levelComplete: [
    'УРОВЕНЬ ПРОЙДЕН!',
    'LEVEL COMPLETE!',
    'ДЕҢГЕЙ АЯҚТАЛДЫ!',
  ],

  defeatText: [
    'Мыши остановили Щелкунчика.',
    'The mice stopped the Nutcracker.',
    'Тышқандар Щелкунчикті тоқтатты.',
  ],

  starPoints: [
    'Собранные звёзды',
    'Collected stars',
    'Жиналған жұлдыздар',
  ],

  healthPoints: [
    'Оставшиеся жизни',
    'Remaining lives',
    'Қалған өмірлер',
  ],

  completionPoints: [
    'Завершение уровня',
    'Level completion',
    'Деңгейді аяқтау',
  ],

  timePoints: [
    'Бонус времени',
    'Time bonus',
    'Уақыт бонусы',
  ],

  totalPoints: [
    'ИТОГО: {points}',
    'TOTAL: {points}',
    'БАРЛЫҒЫ: {points}',
  ],

  totalScore: [
    'Общий счёт: {points}',
    'Total score: {points}',
    'Жалпы ұпай: {points}',
  ],

  newRecord: [
    'НОВЫЙ ЛИЧНЫЙ РЕКОРД!',
    'NEW PERSONAL BEST!',
    'ЖАҢА ЖЕКЕ РЕКОРД!',
  ],

  noRecord: [
    'Результат не засчитывается при поражении.',
    'Defeated attempts are not recorded.',
    'Жеңілген әрекеттің нәтижесі есептелмейді.',
  ],

  leaderboard: [
    'ТАБЛИЦА РЕКОРДОВ',
    'LEADERBOARD',
    'РЕКОРДТАР КЕСТЕСІ',
  ],

  rank: ['МЕСТО', 'RANK', 'ОРЫН'],

  noRecords: [
    'Пройди уровень, чтобы установить первый рекорд.',
    'Complete this level to set your first record.',
    'Алғашқы рекордты орнату үшін деңгейді аяқта.',
  ],

  bestAttempts: [
    'Пять лучших попыток на этом устройстве.',
    'Five best attempts on this device.',
    'Осы құрылғыдағы ең үздік бес әрекет.',
  ],

  eggPrompt: [
    'Нажми E, чтобы прочитать секрет.',
    'Press E to discover the secret.',
    'Құпияны ашу үшін E пернесін бас.',
  ],

  menuEgg: [
    'Сделано с теплом в Караганде, Казахстан.',
    'Made with warmth in Karaganda, Kazakhstan.',
    'Қазақстанның Қарағанды қаласында жылулықпен жасалған.',
  ],

  egg1: [
    'Секрет: старый шахтёрский фонарь из Караганды.',
    'Secret: an old mining lantern from Karaganda.',
    'Құпия: Қарағандының ескі кенші шамы.',
  ],

  egg2: [
    'Даже здесь слышен ветер казахской степи.',
    'Even here, the wind of the Kazakh steppe can be heard.',
    'Бұл жерде де қазақ даласының желі естіледі.',
  ],

  egg3: [
    'Шанырак напоминает: дома всегда ждут.',
    'The shanyrak reminds us that home is always waiting.',
    'Шаңырақ үйде әрқашан күтетін жандар барын еске салады.',
  ],

  egg4: [
    'Кто-то оставил здесь старинную домбру.',
    'Someone left an old dombra here.',
    'Біреу осы жерге көне домбыра қалдырыпты.',
  ],

  egg5: [
    'Секретный запас баурсаков. Даже мыши его не нашли!',
    'A secret stash of baursaks. Even the mice missed it!',
    'Бауырсақтардың құпия қоры. Оны тышқандар да таппапты!',
  ],

  tutorial: [
    [
      'Пройди пять снежных испытаний.',
      '',
      'WASD или стрелки — движение. ESC — меню.',
      'Собирай звёзды, чтобы открыть выход.',
      'Снег меняет проходы и замедляет движение.',
      'Избегай патрулей и мышей-разведчиков.',
      'На каждом уровне у тебя три жизни.',
      '',
      'Звёзды, время и жизни влияют на рейтинг.',
      'Подойди к знаку KZ и нажми E, чтобы открыть секрет.',
      'После пятого лабиринта тебя ждёт Мышиный король.',
      'Прогресс и рекорды сохраняются автоматически.',
    ].join('\n'),

    [
      'Complete five snowy trials.',
      '',
      'WASD or arrow keys to move. ESC opens the menu.',
      'Collect stars to unlock the exit.',
      'Snow changes passages and slows movement.',
      'Avoid patrols and scout mice.',
      'You have three lives on each level.',
      '',
      'Stars, time and lives affect your score.',
      'Approach a KZ sign and press E to reveal a secret.',
      'The Mouse King awaits after the fifth maze.',
      'Progress and records are saved automatically.',
    ].join('\n'),

    [
      'Қарлы бес сынақтан өт.',
      '',
      'WASD немесе бағыттау пернелері — қозғалу. ESC — мәзір.',
      'Шығатын жолды ашу үшін жұлдыздарды жина.',
      'Қар жолдарды өзгертеді және қозғалысты баяулатады.',
      'Күзетші және барлаушы тышқандардан сақтан.',
      'Әр деңгейде үш өмірің бар.',
      '',
      'Жұлдыздар, уақыт және өмірлер ұпайға әсер етеді.',
      'KZ белгісіне жақындап, құпияны ашу үшін E пернесін бас.',
      'Бесінші лабиринттен кейін сені Тышқан патшасы күтеді.',
      'Прогресс пен рекордтар автоматты түрде сақталады.',
    ].join('\n'),
  ],
};

const levelNames = [
  [
    'Заснеженный двор',
    'Snowy Courtyard',
    'Қарлы аула',
  ],
  [
    'Ледяной лабиринт',
    'Ice Maze',
    'Мұзды лабиринт',
  ],
  [
    'Внешние стены замка',
    'Outer Castle Walls',
    'Қамалдың сыртқы қабырғалары',
  ],
  [
    'Снежные ворота',
    'Snow Gates',
    'Қарлы қақпалар',
  ],
  [
    'Зимние галереи',
    'Winter Galleries',
    'Қысқы галереялар',
  ],
];

let language = 'ru';

try {
  const saved = localStorage.getItem(STORAGE_KEY);

  if (LANGUAGES.includes(saved)) {
    language = saved;
  }
} catch {
  // Русский язык используется по умолчанию.
}

export function getLanguage() {
  return language;
}

export function setLanguage(value) {
  if (!LANGUAGES.includes(value)) return;

  language = value;

  try {
    localStorage.setItem(STORAGE_KEY, value);
  } catch {
    // Язык сохраняется в текущей сессии.
  }

  updateDocument();
}

export function t(key, params = {}) {
  const index = LANGUAGES.indexOf(language);
  const values = messages[key];

  const text = values?.[index] ?? values?.[0] ?? key;

  return text.replace(/\{(\w+)\}/g, (match, name) =>
    Object.hasOwn(params, name)
      ? String(params[name])
      : match
  );
}

export function levelName(index) {
  return levelNames[index]?.[
    LANGUAGES.indexOf(language)
  ] ?? `Level ${index + 1}`;
}

function updateDocument() {
  if (typeof document === 'undefined') return;

  document.documentElement.lang = language;
  document.title = `${t('title')}: ${t('subtitle')}`;
}

updateDocument();