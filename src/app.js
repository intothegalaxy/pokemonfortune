const $ = id => document.getElementById(id);

const cardsById = new Map(CARDS.map(c => [c.id, c]));

// Unpack string-deduplicated bilingual readings
const readingsById = new Map();
{
  const { fields, pool, items } = READINGS_PACK;
  for (const [id, koIdx, enIdx] of items) {
    const ko = {};
    const en = {};
    for (let i = 0; i < fields.length; i++) {
      ko[fields[i]] = pool[koIdx[i]];
      en[fields[i]] = pool[enIdx[i]];
    }
    readingsById.set(id, { id, ko, en });
  }
}

const DRAW_DURATION_MS = 2800;
const PREF_KEY = 'pokeoracle.preferences.v1';

const RARE_KO = new Set(['AR', 'SAR', 'SR', 'UR', 'RR']);
const RARE_EN = new Set([
  'Illustration Rare',
  'Special Illustration Rare',
  'Ultra Rare',
  'Hyper Rare',
  'Double Rare',
  'Rare Holo',
  'Holo Rare V'
]);

const TYPE_META = {
  Fire: {
    ko: '불꽃 타입',
    en: 'Fire',
    color: '#e8835b',
    glow: 'rgba(232, 131, 91, 0.24)',
    tipKo: '불꽃의 기운이 더해져 망설이던 일에 추진력이 붙는 하루예요.',
    tipEn: 'A warm Fire spark lends momentum to anything you have been hesitating on.'
  },
  Water: {
    ko: '물 타입',
    en: 'Water',
    color: '#6fb4dc',
    glow: 'rgba(111, 180, 220, 0.24)',
    tipKo: '물의 흐름처럼 부드럽게 반응하면 예상 밖의 호의를 얻기 좋아요.',
    tipEn: 'Going with a calm Water flow invites unexpected kindness today.'
  },
  Lightning: {
    ko: '번개 타입',
    en: 'Lightning',
    color: '#ebd06b',
    glow: 'rgba(235, 208, 107, 0.24)',
    tipKo: '번뜩이는 아이디어나 반가운 연락이 기분 좋은 전환점이 돼요.',
    tipEn: 'A quick flash of inspiration or a welcome message can brighten your day.'
  },
  Grass: {
    ko: '풀 타입',
    en: 'Grass',
    color: '#79c296',
    glow: 'rgba(121, 194, 150, 0.24)',
    tipKo: '차분히 가꿔온 습관과 관계에서 잔잔한 보람을 느끼기 좋은 날이에요.',
    tipEn: 'Steady Grass energy rewards the habits and ties you have quietly tended.'
  },
  Psychic: {
    ko: '초 타입',
    en: 'Psychic',
    color: '#b896dc',
    glow: 'rgba(184, 150, 220, 0.25)',
    tipKo: '직감이 또렷해지는 흐름이라 조용히 생각하는 시간이 큰 힌트를 줘요.',
    tipEn: 'Clear Psychic intuition turns a quiet moment of reflection into a helpful clue.'
  },
  Darkness: {
    ko: '악 타입',
    en: 'Darkness',
    color: '#8f9cc4',
    glow: 'rgba(143, 156, 196, 0.24)',
    tipKo: '남의 시선보다 나만의 기준을 지킬 때 가장 단단한 선택이 나와요.',
    tipEn: 'Trusting your own quiet compass brings out your strongest choices today.'
  },
  Fighting: {
    ko: '격투 타입',
    en: 'Fighting',
    color: '#d69168',
    glow: 'rgba(214, 145, 104, 0.24)',
    tipKo: '몸을 조금 움직이거나 작은 목표 하나를 끝내면 기운이 확 살아나요.',
    tipEn: 'Finishing one concrete task or moving your body lifts your energy right away.'
  },
  Dragon: {
    ko: '드래곤 타입',
    en: 'Dragon',
    color: '#d9b56a',
    glow: 'rgba(217, 181, 106, 0.25)',
    tipKo: '눈앞의 작은 변수보다 큰 그림을 볼 때 여유와 행운이 함께 따라와요.',
    tipEn: 'Stepping back to see the bigger picture brings both calm and good timing.'
  },
  Colorless: {
    ko: '무색 타입',
    en: 'Colorless',
    color: '#cfd5e3',
    glow: 'rgba(207, 213, 227, 0.2)',
    tipKo: '어디에나 잘 스며드는 유연함이 오늘의 가장 편안한 무기예요.',
    tipEn: 'Easy adaptability is your quiet superpower in any setting today.'
  }
};

const TYPE_KEYS = Object.keys(TYPE_META);

const COLOR_OPTIONS = [
  { hex: '#ddcb92', ko: '샴페인 골드', en: 'Champagne gold' },
  { hex: '#b7acd7', ko: '라벤더', en: 'Lavender' },
  { hex: '#8fbaa4', ko: '세이지 그린', en: 'Sage green' },
  { hex: '#96b5cf', ko: '스카이 블루', en: 'Sky blue' },
  { hex: '#d2d6e2', ko: '실버', en: 'Silver' },
  { hex: '#ebdfcc', ko: '웜 아이보리', en: 'Warm ivory' },
  { hex: '#e2a38a', ko: '피치 코랄', en: 'Peach coral' },
  { hex: '#7fa8c9', ko: '미드나잇 블루', en: 'Midnight blue' }
];

const LUCKY_TIMES = [
  { ko: '오전 8시 – 10시', en: '8:00 – 10:00 AM' },
  { ko: '오전 11시 – 오후 1시', en: '11:00 AM – 1:00 PM' },
  { ko: '오후 2시 – 4시', en: '2:00 – 4:00 PM' },
  { ko: '오후 5시 – 7시', en: '5:00 – 7:00 PM' },
  { ko: '저녁 8시 – 10시', en: '8:00 – 10:00 PM' },
  { ko: '밤 10시 이후', en: 'After 10:00 PM' }
];

const VIBE_LEVELS = [
  { stars: 3, ko: '잔잔한 별빛', en: 'Gentle starlight' },
  { stars: 4, ko: '맑은 별빛', en: 'Clear starlight' },
  { stars: 5, ko: '빛나는 별빛', en: 'Radiant starlight' }
];

const TEXT = {
  ko: {
    title: '포켓 오라클 · 오늘의 포켓몬 운세',
    description: '포켓몬 카드 한 장으로 만나는 오늘의 작은 힌트. 한국어와 영어로 즐기는 하루 한 장의 운세.',
    brandTag: '하루 한 장의 작은 마법',
    home: '포켓 오라클 홈',
    language: '언어 선택',
    dexButton: '도감',
    dexAria: '내 카드 도감 열기',
    soundOn: '효과음 끄기',
    soundOff: '효과음 켜기',
    headline: '오늘의 운세,<br><em>카드 한 장에 담아.</em>',
    subtitle: '지금 당신에게 필요한 작은 힌트.<br>포켓몬 카드가 오늘의 이야기를 들려드려요.',
    revealedHeadline: '오늘의 카드가 <em>도착했어요.</em>',
    revealedSubtitle: '잠깐 멈추고, 오늘의 작은 메시지를 읽어보세요.',
    previewHeadline: '도감 속 카드를 <em>다시 만나요.</em>',
    previewSubtitle: '이미 모아둔 카드의 메시지와 일러스트를 살펴보고 있어요.',
    previewBanner: '도감 또는 기록에서 저장된 카드를 보고 있어요.',
    returnToday: '오늘의 카드로 돌아가기',
    draw: '오늘의 운세 확인하기',
    redraw: '오늘의 카드 다시 보기',
    drawing: '오늘의 카드를 고르는 중',
    skip: '바로 보기',
    seconds: '초',
    loading: [
      '카드를 섞고 있어요…',
      '오늘의 기운을 읽고 있어요…',
      '당신을 위한 카드가 곧 나타나요…'
    ],
    dailyNote: '오늘의 카드는 같은 날 그대로 유지돼요.<br>Reset을 누르면 다른 카드를 뽑고 오늘의 카드로 저장해요.',
    storageWarning: '브라우저 저장이 제한되어 새로고침하면 카드와 도감이 유지되지 않을 수 있어요.',
    featureDaily: '하루 한 장',
    featureDeck: '360장의 포켓몬 카드',
    featureDex: '나만의 카드 도감',
    featurePrivate: '회원가입 없이',
    cardOfDay: '오늘의 카드',
    cardFromDex: '저장된 카드',
    imageLanguage: '한국어 카드',
    cardHint: '카드를 기울여 보거나 누르면 크게 볼 수 있어요.',
    messageLabel: '오늘 당신에게 보내는 메시지',
    loveLabel: '연애·관계',
    workLabel: '일·학업',
    moneyLabel: '금전운',
    colorLabel: '행운의 색',
    numberLabel: '행운의 숫자',
    timeLabel: '행운의 시간',
    synergyLabel: '찰떡 궁합 타입',
    adviceLabel: '오늘의 작은 실천',
    saveImageLabel: '카드 이미지 저장',
    savingImage: '이미지 만드는 중…',
    copyLabel: '운세 복사',
    shareLabel: '공유하기',
    resetLabel: '카드 리셋',
    landingResetLabel: 'Reset · 오늘의 카드 바꾸기',
    backLabel: '처음으로',
    resultNote: '그냥 다시 확인하면 같은 카드가 나와요. 다른 카드는 Reset 버튼으로 뽑아주세요.',
    disclaimer: '재미로 보는 운세입니다. 중요한 결정은 자신의 판단을 따르세요.',
    legal: '독립적인 팬 프로젝트로, The Pokémon Company와 관련이 없습니다. Pokémon 관련 이미지와 상표는 각 권리자에게 귀속됩니다.',
    aboutButton: '이용 안내 · 개인정보',
    sourceLink: '한국어 카드: 포켓몬코리아 ↗',
    close: '닫기',
    zoom: '카드 이미지 크게 보기',
    landing: '오늘의 카드 뽑기',
    result: '오늘의 운세 결과',
    progress: '카드 선택 진행률',
    copied: '오늘의 운세를 복사했어요.',
    copyError: '자동 복사가 제한돼 있어요. 운세 문구를 선택해 직접 복사해주세요.',
    imageSaved: '오늘의 운세 카드 이미지를 저장했어요.',
    imageError: '로컬 파일 모드에서는 이미지 저장이 제한될 수 있어요. 웹 서버나 GitHub Pages에서 이용해 주세요.',
    shared: '운세를 공유했어요.',
    announced: name => name + ' 카드가 나왔어요. 오늘의 운세를 확인해보세요.',
    dexTitle: '내 포켓몬 카드 도감',
    dexCollectedLabel: '수집한 카드',
    dexRareLabel: '희귀 카드',
    dexStreakLabel: '연속 출석',
    streakUnit: n => n + '일',
    tabCollection: '카드 도감',
    tabHistory: '운세 기록',
    scopeCollected: '수집함',
    scopeAll: '전체 360',
    allTypes: '전체 타입',
    dexEmptyCollected: '아직 모은 카드가 없어요. 오늘의 카드를 뽑아 첫 도감을 채워보세요!',
    dexEmptyFilter: '선택한 타입의 수집 카드가 아직 없어요.',
    historyEmpty: '아직 운세 기록이 없어요. 오늘의 카드를 확인하면 이곳에 차곡차곡 쌓여요.',
    lockedCard: '미수집 카드',
    aboutTitle: '작은 마법을 즐기는 방법',
    aboutHowTitle: '하루 한 장, 나만의 포켓몬 카드',
    aboutHow: '확인하기를 누르면 카드를 섞은 뒤 한 장의 실제 포켓몬 카드와 오늘의 운세를 보여줘요. 같은 기기와 브라우저에서는 같은 현지 날짜에 같은 카드가 유지되며, 이미 확인한 날에는 기다림 없이 바로 다시 볼 수 있습니다. Reset 버튼을 누르면 다른 카드로 재추첨해 오늘의 카드로 저장합니다. 뽑은 카드는 내 카드 도감과 최근 운세 기록에 자동으로 모입니다.',
    aboutPrivacyTitle: '내 기기 안에서만',
    aboutPrivacy: '언어 설정, 일일 선택용 무작위 값, 오늘의 카드 결과, 카드 도감 및 운세 기록만 이 브라우저의 로컬 저장소에 저장해요. 이름, 생년월일, 로그인 정보는 수집하지 않으며 서버로 전송하는 데이터나 추적 스크립트가 없습니다.',
    aboutCardsTitle: '카드와 언어 안내',
    aboutCards: '360장 각각의 실제 한국어판·영어판 카드 이미지를 포함해 인터넷 없이도 사용할 수 있어요. 언어를 바꾸면 같은 일러스트의 한국어판·영어판 카드와 해당 판본의 세트명·번호·레어도가 함께 바뀝니다. 영어 이미지는 TCGdex, 한국어 이미지는 포켓몬코리아 원본에서 가져왔으며 Pokémon 관련 권리는 각 권리자에게 있습니다.'
  },
  en: {
    title: 'Poké Oracle · Your daily Pokémon fortune',
    description: 'One Pokémon card, one little daily fortune. Discover a playful message in English or Korean.',
    brandTag: 'A LITTLE MAGIC, ONCE A DAY',
    home: 'Poké Oracle home',
    language: 'Choose language',
    dexButton: 'Dex',
    dexAria: 'Open my card collection',
    soundOn: 'Mute chimes',
    soundOff: 'Enable chimes',
    headline: 'A little magic.<br><em>One card for today.</em>',
    subtitle: 'A small hint for whatever lies ahead.<br>Let a Pokémon card tell today’s story.',
    revealedHeadline: 'Your card <em>has arrived.</em>',
    revealedSubtitle: 'Take a breath and read your little message for today.',
    previewHeadline: 'From your <em>collection.</em>',
    previewSubtitle: 'Revisiting a card and fortune saved in your Poké Oracle Dex.',
    previewBanner: 'Viewing a saved card from your Dex or history.',
    returnToday: 'Back to today’s card',
    draw: 'Reveal today’s fortune',
    redraw: 'See today’s card again',
    drawing: 'Choosing your card',
    skip: 'Skip',
    seconds: 's',
    loading: [
      'Shuffling the cards…',
      'Reading today’s energy…',
      'Your little message is almost here…'
    ],
    dailyNote: 'Your card stays the same throughout the day.<br>Reset draws another card and saves it as today’s card.',
    storageWarning: 'Browser storage is restricted. Your card and collection may not persist after a refresh.',
    featureDaily: 'One card a day',
    featureDeck: '360 Pokémon cards',
    featureDex: 'Personal card Dex',
    featurePrivate: 'No account needed',
    cardOfDay: 'Your card of the day',
    cardFromDex: 'Saved card',
    imageLanguage: 'English card',
    cardHint: 'Tilt the card or tap for a closer look.',
    messageLabel: 'A little message for you today',
    loveLabel: 'Love & ties',
    workLabel: 'Work & study',
    moneyLabel: 'Money',
    colorLabel: 'Lucky color',
    numberLabel: 'Lucky number',
    timeLabel: 'Lucky time',
    synergyLabel: 'Synergy type',
    adviceLabel: 'One little thing to try',
    saveImageLabel: 'Save card image',
    savingImage: 'Creating image…',
    copyLabel: 'Copy fortune',
    shareLabel: 'Share',
    resetLabel: 'Reset card',
    landingResetLabel: 'Reset · choose another card',
    backLabel: 'Back to start',
    resultNote: 'Checking again keeps today’s card. Use Reset to choose a different one.',
    disclaimer: 'For entertainment only. Use your own judgment for important decisions.',
    legal: 'An independent fan project, not affiliated with The Pokémon Company. Pokémon images and trademarks belong to their respective owners.',
    aboutButton: 'How it works · Privacy',
    sourceLink: 'Card data: TCGdex ↗',
    close: 'Close',
    zoom: 'View a larger card image',
    landing: 'Draw your daily card',
    result: 'Your daily fortune',
    progress: 'Card selection progress',
    copied: 'Your daily fortune has been copied.',
    copyError: 'Automatic copying is unavailable. Select the fortune text and copy it manually.',
    imageSaved: 'Your fortune card image has been saved.',
    imageError: 'Image export may be restricted in local file:// mode. Try via a web server or GitHub Pages.',
    shared: 'Your fortune has been shared.',
    announced: name => 'Your card is ' + name + '. Your daily fortune is ready.',
    dexTitle: 'My Pokémon Card Dex',
    dexCollectedLabel: 'Collected',
    dexRareLabel: 'Rare cards',
    dexStreakLabel: 'Daily streak',
    streakUnit: n => n + (n === 1 ? ' day' : ' days'),
    tabCollection: 'Card Dex',
    tabHistory: 'History',
    scopeCollected: 'Collected',
    scopeAll: 'All 360',
    allTypes: 'All types',
    dexEmptyCollected: 'No cards collected yet. Reveal today’s card to start your Dex!',
    dexEmptyFilter: 'No collected cards of this type yet.',
    historyEmpty: 'No fortune history yet. Reveal today’s card to start recording your days.',
    lockedCard: 'Undiscovered',
    aboutTitle: 'A little guide to the magic',
    aboutHowTitle: 'One card a day, plus your own Dex',
    aboutHow: 'Press Reveal to meet one real Pokémon card and its daily reading. The same device and browser receive the same card on the same local date, and revisiting later that day opens it right away. Reset draws a different card and saves it as today’s card. Every card you draw is saved automatically in your local Dex and fortune history.',
    aboutPrivacyTitle: 'Just on your device',
    aboutPrivacy: 'Your language preference, daily selection seed, today’s card, collection Dex, and history are stored only in this browser. We collect no personal details, and there are no server uploads or tracking scripts.',
    aboutCardsTitle: 'Artwork and languages',
    aboutCards: 'All 360 cards include real Korean and English scans for offline use. Switching languages changes the scan, set name, collector number, and rarity label to the corresponding edition while keeping your card and fortune unchanged. English scans are from TCGdex and Korean scans are official Pokémon Korea originals.'
  }
};

// State
let lang = 'ko';
let seed = '';
let soundEnabled = false;
let storageAvailable = true;
let phase = 'idle'; // 'idle' | 'drawing' | 'revealed'
let dailyResult = null;
let cachedDailyResult = null;
let previewResult = null;
let seenDate = null;
let collection = {}; // { [cardId]: { firstDate, count } }
let history = []; // [{ date, cardId, colorIndex, number, timeIndex, synergyType, vibeIndex }]

let dexTab = 'collection';
let dexScope = 'collected';
let dexTypeFilter = 'ALL';

let drawTimer = null;
let progressTimer = null;
let drawStart = 0;
let toastTimer = null;
let audioCtx = null;

// Utility helpers
function newSeed() {
  try {
    const b = new Uint32Array(2);
    crypto.getRandomValues(b);
    return b[0].toString(36) + b[1].toString(36);
  } catch {
    return Math.random().toString(36).slice(2) + Date.now().toString(36);
  }
}

function localDateKey(date = new Date()) {
  return (
    date.getFullYear() +
    '-' +
    String(date.getMonth() + 1).padStart(2, '0') +
    '-' +
    String(date.getDate()).padStart(2, '0')
  );
}

function dateObject(key) {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, m - 1, d, 12);
}

function prettyDate(key) {
  return new Intl.DateTimeFormat(lang === 'ko' ? 'ko-KR' : 'en-US', {
    year: 'numeric',
    month: lang === 'ko' ? 'long' : 'short',
    day: 'numeric',
    weekday: 'long'
  }).format(dateObject(key));
}

function shortDate(key) {
  return new Intl.DateTimeFormat(lang === 'ko' ? 'ko-KR' : 'en-US', {
    month: 'short',
    day: 'numeric',
    weekday: 'short'
  }).format(dateObject(key));
}

function hash(text) {
  let value = 2166136261;
  for (let i = 0; i < text.length; i++) {
    value ^= text.charCodeAt(i);
    value = Math.imul(value, 16777619);
  }
  return value >>> 0;
}

function randomIndex(max) {
  try {
    const a = new Uint32Array(1);
    const limit = Math.floor(4294967296 / max) * max;
    do {
      crypto.getRandomValues(a);
    } while (a[0] >= limit);
    return a[0] % max;
  } catch {
    return Math.floor(Math.random() * max);
  }
}

function isRareCard(card) {
  return RARE_KO.has(card.rarityKo) || RARE_EN.has(card.rarityEn);
}

function cardEdition(card, targetLang = lang) {
  return targetLang === 'ko'
    ? {
        image: card.imageKo,
        set: card.setKo,
        number: card.numberKo,
        total: card.totalKo,
        rarity: card.rarityKo
      }
    : {
        image: card.image,
        set: card.set,
        number: card.number,
        total: card.total,
        rarity: card.rarityEn
      };
}

function preloadImage(src) {
  if (!src) return;
  const img = new Image();
  img.decoding = 'async';
  img.src = src;
}

function enrichResultFields(base) {
  const key = base.date;
  const card = cardsById.get(base.cardId);
  const timeIndex =
    Number.isInteger(base.timeIndex) && base.timeIndex >= 0 && base.timeIndex < LUCKY_TIMES.length
      ? base.timeIndex
      : hash(seed + '|time|' + key + '|' + base.cardId) % LUCKY_TIMES.length;

  let synergyType =
    typeof base.synergyType === 'string' && TYPE_META[base.synergyType] ? base.synergyType : null;
  if (!synergyType) {
    const otherTypes = TYPE_KEYS.filter(t => t !== (card?.type || 'Colorless'));
    synergyType = otherTypes[hash(seed + '|syn|' + key + '|' + base.cardId) % otherTypes.length];
  }

  let vibeIndex =
    Number.isInteger(base.vibeIndex) && base.vibeIndex >= 0 && base.vibeIndex < VIBE_LEVELS.length
      ? base.vibeIndex
      : null;
  if (vibeIndex === null) {
    const roll = hash(seed + '|vibe|' + key + '|' + base.cardId) % 10;
    // Gently uplifting distribution: 3★ (20%), 4★ (50%), 5★ (30%), boosted for rare cards
    vibeIndex = isRareCard(card) ? (roll < 4 ? 1 : 2) : roll < 2 ? 0 : roll < 7 ? 1 : 2;
  }

  return {
    date: base.date,
    cardId: base.cardId,
    colorIndex: base.colorIndex % COLOR_OPTIONS.length,
    number: base.number,
    timeIndex,
    synergyType,
    vibeIndex
  };
}

function validDailyResult(result, key = localDateKey()) {
  return (
    result &&
    result.date === key &&
    cardsById.has(result.cardId) &&
    Number.isInteger(result.colorIndex) &&
    result.colorIndex >= 0 &&
    result.colorIndex < COLOR_OPTIONS.length &&
    Number.isInteger(result.number) &&
    result.number >= 1 &&
    result.number <= 9
  );
}

// Load persisted preferences (backward compatible with v1)
try {
  const pref = JSON.parse(localStorage.getItem(PREF_KEY) || '{}');
  if (pref.language === 'en' || pref.language === 'ko') lang = pref.language;
  seed = typeof pref.seed === 'string' && pref.seed.length > 0 && pref.seed.length < 80 ? pref.seed : newSeed();
  soundEnabled = pref.sound === true;
  if (typeof pref.seenDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(pref.seenDate)) {
    seenDate = pref.seenDate;
  }
  if (pref.collection && typeof pref.collection === 'object') {
    for (const [id, entry] of Object.entries(pref.collection)) {
      if (cardsById.has(id) && entry && typeof entry.firstDate === 'string') {
        collection[id] = { firstDate: entry.firstDate, count: Math.max(1, Number(entry.count) || 1) };
      }
    }
  }
  if (Array.isArray(pref.history)) {
    history = pref.history
      .filter(h => h && typeof h.date === 'string' && cardsById.has(h.cardId))
      .slice(0, 60)
      .map(h => enrichResultFields({
        date: h.date,
        cardId: h.cardId,
        colorIndex: Number.isInteger(h.colorIndex) ? h.colorIndex : 0,
        number: Number.isInteger(h.number) && h.number >= 1 && h.number <= 9 ? h.number : 7,
        timeIndex: h.timeIndex,
        synergyType: h.synergyType,
        vibeIndex: h.vibeIndex
      }));
  }
  if (validDailyResult(pref.todayResult)) {
    cachedDailyResult = enrichResultFields(pref.todayResult);
    // Migrate existing users who already had todayResult before collection existed
    if (!collection[cachedDailyResult.cardId] && seenDate === cachedDailyResult.date) {
      collection[cachedDailyResult.cardId] = { firstDate: cachedDailyResult.date, count: 1 };
    }
  }
  savePreferences();
} catch {
  seed = newSeed();
  storageAvailable = false;
}

function savePreferences() {
  try {
    localStorage.setItem(
      PREF_KEY,
      JSON.stringify({
        seed,
        language: lang,
        sound: soundEnabled,
        seenDate,
        todayResult: cachedDailyResult,
        collection,
        history
      })
    );
  } catch {
    storageAvailable = false;
    const warn = $('storageWarning');
    if (warn) warn.hidden = false;
  }
}

function recordCollectionAndHistory(result) {
  if (!result || !cardsById.has(result.cardId)) return;
  const prev = collection[result.cardId];
  if (!prev) {
    collection[result.cardId] = { firstDate: result.date, count: 1 };
  } else {
    prev.count = (prev.count || 1) + 1;
  }
  const existingIdx = history.findIndex(h => h.date === result.date);
  const entry = { ...result };
  if (existingIdx >= 0) {
    history[existingIdx] = entry;
  } else {
    history.unshift(entry);
    history.sort((a, b) => (a.date < b.date ? 1 : -1));
    if (history.length > 60) history.length = 60;
  }
  savePreferences();
  updateDexBadge();
}

function computeStreak() {
  if (!history.length) return 0;
  const dates = new Set(history.map(h => h.date));
  const today = localDateKey();
  const cursor = dateObject(today);
  if (!dates.has(today)) {
    cursor.setDate(cursor.getDate() - 1);
    if (!dates.has(localDateKey(cursor))) return 0;
  }
  let streak = 0;
  while (dates.has(localDateKey(cursor))) {
    streak++;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

function makeDailyResult(key = localDateKey()) {
  if (validDailyResult(cachedDailyResult, key)) {
    return { ...cachedDailyResult };
  }
  const h = hash(seed + '|' + key);
  cachedDailyResult = enrichResultFields({
    date: key,
    cardId: CARDS[h % CARDS.length].id,
    colorIndex: hash(seed + '|color|' + key) % COLOR_OPTIONS.length,
    number: (hash(seed + '|number|' + key) % 9) + 1
  });
  savePreferences();
  return { ...cachedDailyResult };
}

function makeResetResult(key = localDateKey()) {
  const previous = makeDailyResult(key);
  const excluded = new Set([previous.cardId, dailyResult?.cardId]);
  const pool = CARDS.filter(c => !excluded.has(c.id));
  const picked = pool[randomIndex(pool.length)];
  const otherTypes = TYPE_KEYS.filter(t => t !== picked.type);
  cachedDailyResult = enrichResultFields({
    date: key,
    cardId: picked.id,
    colorIndex: randomIndex(COLOR_OPTIONS.length),
    number: randomIndex(9) + 1,
    timeIndex: randomIndex(LUCKY_TIMES.length),
    synergyType: otherTypes[randomIndex(otherTypes.length)],
    vibeIndex: isRareCard(picked) ? (randomIndex(10) < 4 ? 1 : 2) : randomIndex(10) < 2 ? 0 : randomIndex(10) < 7 ? 1 : 2
  });
  savePreferences();
  return { ...cachedDailyResult };
}

function activeResult() {
  return previewResult || dailyResult;
}

function activeReading() {
  const res = activeResult();
  return res ? readingsById.get(res.cardId)[lang] : null;
}

// Gentle Web Audio chime (only when user enables sound)
function playChime(type) {
  if (!soundEnabled) return;
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    if (!audioCtx) audioCtx = new AudioCtx();
    if (audioCtx.state === 'suspended') audioCtx.resume();
    const now = audioCtx.currentTime;
    const notes =
      type === 'rare'
        ? [523.25, 659.25, 783.99, 1046.5]
        : type === 'reveal'
          ? [440, 554.37, 659.25]
          : [392, 493.88];
    notes.forEach((freq, i) => {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + i * 0.085);
      gain.gain.setValueAtTime(0.0001, now + i * 0.085);
      gain.gain.exponentialRampToValueAtTime(0.055, now + i * 0.085 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.085 + 0.55);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(now + i * 0.085);
      osc.stop(now + i * 0.085 + 0.58);
    });
  } catch {
    // Ignore Web Audio errors gracefully
  }
}

// Render functions
function updateDexBadge() {
  const count = Object.keys(collection).length;
  $('dexCount').textContent = count + '/' + CARDS.length;
}

function renderResult() {
  const res = activeResult();
  if (!res) return;
  const card = cardsById.get(res.cardId);
  const r = activeReading();
  const color = COLOR_OPTIONS[res.colorIndex % COLOR_OPTIONS.length];
  const timeSlot = LUCKY_TIMES[res.timeIndex % LUCKY_TIMES.length];
  const typeInfo = TYPE_META[card.type] || TYPE_META.Colorless;
  const synergyInfo = TYPE_META[res.synergyType] || TYPE_META.Water;
  const vibe = VIBE_LEVELS[res.vibeIndex % VIBE_LEVELS.length];
  const edition = cardEdition(card, lang);
  const rare = isRareCard(card);
  const t = TEXT[lang];

  // Ambient plinth type glow & rare styling (outside card art)
  const plinth = $('cardPlinth');
  plinth.style.setProperty('--type-accent', typeInfo.color);
  plinth.style.setProperty('--type-glow', typeInfo.glow);
  plinth.classList.toggle('is-rare', rare);
  $('zoomCardWrap').classList.toggle('is-rare', rare);

  // Preview banner when viewing from Dex/History
  const isPreview = Boolean(previewResult);
  $('previewBanner').hidden = !isPreview;
  $('cardOfDay').textContent = isPreview ? t.cardFromDex : t.cardOfDay;
  $('resetButton').hidden = isPreview;
  $('resultNote').hidden = isPreview;

  // Clean real card image — zero logos stamped on top
  if ($('resultImage').getAttribute('src') !== edition.image) {
    $('resultImage').src = edition.image;
  }
  const altText = `${r.name} · ${edition.set} · ${edition.number}/${edition.total}`;
  $('resultImage').alt = altText;
  $('pokemonName').textContent = r.name;
  $('cardSet').textContent = `${edition.set} · ${edition.number} / ${edition.total}`;

  // Rarity label in plinth kicker (outside card art)
  const rarityEl = $('rarityTag');
  if (edition.rarity) {
    rarityEl.textContent = edition.rarity;
    rarityEl.hidden = false;
  } else {
    rarityEl.hidden = true;
  }

  // Type & Energy badges
  $('typeDot').style.setProperty('--dot-color', typeInfo.color);
  $('typeLabel').textContent = typeInfo[lang];
  $('energy').textContent = r.energy;

  // Reading content
  $('vibeStars').textContent = '★'.repeat(vibe.stars) + '☆'.repeat(5 - vibe.stars);
  $('vibeText').textContent = vibe[lang];
  $('readingTitle').textContent = r.title;
  $('fortuneMessage').textContent = r.message;
  $('loveText').textContent = r.love;
  $('workText').textContent = r.work;
  $('moneyText').textContent = r.money;
  $('adviceText').textContent = r.advice;
  $('synergyTip').textContent = lang === 'ko' ? typeInfo.tipKo : typeInfo.tipEn;

  // Lucky 4-tile grid
  $('luckyColor').textContent = color[lang];
  $('colorDot').style.setProperty('--lucky-color', color.hex);
  $('luckyNumber').textContent = String(res.number);
  $('luckyTime').textContent = timeSlot[lang];
  $('synergyDot').style.setProperty('--dot-color', synergyInfo.color);
  $('synergyType').textContent = synergyInfo[lang];

  // Zoom modal sync
  $('zoomCard').setAttribute('aria-label', `${t.zoom} · ${r.name}`);
  if ($('zoomImage').getAttribute('src') !== edition.image) {
    $('zoomImage').src = edition.image;
  }
  $('zoomImage').alt = altText;
  $('zoomCaption').textContent = `${r.name} · ${edition.set} · ${edition.number} / ${edition.total}${edition.rarity ? ' · ' + edition.rarity : ''}`;

  // Preload alternate language scan silently for instant switching
  preloadImage(cardEdition(card, lang === 'ko' ? 'en' : 'ko').image);
}

function renderStatic() {
  const t = TEXT[lang];
  const todayKey = localDateKey();
  const hasSeenToday = seenDate === todayKey && validDailyResult(cachedDailyResult, todayKey);

  document.documentElement.lang = lang;
  document.title = t.title;
  const descMeta = document.querySelector('meta[name="description"]');
  if (descMeta) descMeta.content = t.description;

  const textMap = {
    brandTag: t.brandTag,
    dexButtonLabel: t.dexButton,
    dailyNote: t.dailyNote,
    featureDaily: t.featureDaily,
    featureDeck: t.featureDeck,
    featureDex: t.featureDex,
    featurePrivate: t.featurePrivate,
    imageLanguage: t.imageLanguage,
    cardHint: t.cardHint,
    messageLabel: t.messageLabel,
    loveLabel: t.loveLabel,
    workLabel: t.workLabel,
    moneyLabel: t.moneyLabel,
    colorLabel: t.colorLabel,
    numberLabel: t.numberLabel,
    timeLabel: t.timeLabel,
    synergyLabel: t.synergyLabel,
    adviceLabel: t.adviceLabel,
    saveImageLabel: t.saveImageLabel,
    copyLabel: t.copyLabel,
    shareLabel: t.shareLabel,
    resetLabel: t.resetLabel,
    landingResetLabel: t.landingResetLabel,
    backLabel: t.backLabel,
    resultNote: t.resultNote,
    disclaimer: t.disclaimer,
    legal: t.legal,
    aboutButton: t.aboutButton,
    sourceLink: t.sourceLink,
    aboutTitle: t.aboutTitle,
    aboutHowTitle: t.aboutHowTitle,
    aboutHow: t.aboutHow,
    aboutPrivacyTitle: t.aboutPrivacyTitle,
    aboutPrivacy: t.aboutPrivacy,
    aboutCardsTitle: t.aboutCardsTitle,
    aboutCards: t.aboutCards,
    skipButton: t.skip,
    previewBannerText: t.previewBanner,
    returnTodayButton: t.returnToday,
    dexDialogTitle: t.dexTitle,
    dexStatCollectedLabel: t.dexCollectedLabel,
    dexStatRareLabel: t.dexRareLabel,
    dexStatStreakLabel: t.dexStreakLabel,
    tabCollection: t.tabCollection,
    tabHistory: t.tabHistory,
    scopeCollected: t.scopeCollected,
    scopeAll: t.scopeAll
  };

  for (const [id, value] of Object.entries(textMap)) {
    const el = $(id);
    if (!el) continue;
    if (id === 'dailyNote') el.innerHTML = value;
    else el.textContent = value;
  }

  $('sourceLink').href = lang === 'ko' ? 'https://pokemoncard.co.kr/cards' : 'https://tcgdex.dev/';
  $('homeBrand').setAttribute('aria-label', t.home);
  $('dexButton').setAttribute('aria-label', t.dexAria);
  document.querySelector('.languages').setAttribute('aria-label', t.language);
  document.querySelectorAll('[data-lang]').forEach(b => {
    const active = b.dataset.lang === lang;
    b.classList.toggle('active', active);
    b.setAttribute('aria-pressed', String(active));
  });
  document.querySelectorAll('.close-modal').forEach(b => b.setAttribute('aria-label', t.close));

  // Sound icon state
  $('soundToggle').setAttribute('aria-pressed', String(soundEnabled));
  $('soundToggle').setAttribute('aria-label', soundEnabled ? t.soundOn : t.soundOff);
  $('soundIcon').innerHTML = `<use href="#${soundEnabled ? 'i-sound-on' : 'i-sound-off'}"/>`;

  $('landing').setAttribute('aria-label', t.landing);
  $('result').setAttribute('aria-label', t.result);
  $('imageDialog').setAttribute('aria-label', t.zoom);
  $('drawProgress').setAttribute('aria-label', t.progress);
  $('intro').classList.toggle('en', lang === 'en');
  $('reading').classList.toggle('en', lang === 'en');

  // Headline & date
  const cur = activeResult();
  if (phase === 'revealed') {
    $('pageTitle').innerHTML = previewResult ? t.previewHeadline : t.revealedHeadline;
    $('pageSubtitle').innerHTML = previewResult ? t.previewSubtitle : t.revealedSubtitle;
    $('dateLabel').textContent = prettyDate(cur ? cur.date : todayKey);
  } else {
    $('pageTitle').innerHTML = t.headline;
    $('pageSubtitle').innerHTML = t.subtitle;
    $('dateLabel').textContent = prettyDate(todayKey);
  }

  // Landing controls
  $('drawLabel').textContent = phase === 'drawing' ? t.drawing : hasSeenToday ? t.redraw : t.draw;
  $('landingResetButton').hidden = !hasSeenToday || phase === 'drawing';
  $('storageWarning').textContent = t.storageWarning;
  $('storageWarning').hidden = storageAvailable;
  $('shareButton').hidden = typeof navigator.share !== 'function';

  updateDexBadge();
  renderTypeFilterOptions();

  if (phase === 'drawing') updateProgress();
  if (cur) renderResult();
  if ($('dexDialog').open) renderDexModal();
}

function setLanguage(next) {
  if (next !== 'ko' && next !== 'en') return;
  lang = next;
  savePreferences();
  renderStatic();
}

function showToast(message) {
  $('toast').textContent = message;
  $('toast').classList.add('visible');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => $('toast').classList.remove('visible'), 3200);
}

// Draw & Reveal flow
function updateProgress() {
  const elapsed = Math.max(0, performance.now() - drawStart);
  const pct = Math.min(100, (elapsed / DRAW_DURATION_MS) * 100);
  const stage = Math.min(2, Math.floor((elapsed / DRAW_DURATION_MS) * 3));
  $('progressFill').style.transform = 'scaleX(' + pct / 100 + ')';
  $('drawProgress').setAttribute('aria-valuenow', String(Math.round(pct)));
  const message = TEXT[lang].loading[stage];
  if ($('loadingMessage').textContent !== message) $('loadingMessage').textContent = message;
  $('countdown').textContent = Math.max(1, Math.ceil((DRAW_DURATION_MS - elapsed) / 1000)) + TEXT[lang].seconds;
}

function triggerCardFlip() {
  const flipper = $('cardFlipper');
  flipper.classList.remove('flip-enter');
  // Force reflow so animation restarts cleanly
  void flipper.offsetWidth;
  flipper.classList.add('flip-enter');
}

function startDraw(forceReset = false) {
  if (phase !== 'idle') return;
  const todayKey = localDateKey();
  previewResult = null;

  // If user already revealed today's card and isn't resetting, open instantly!
  if (forceReset !== true && seenDate === todayKey && validDailyResult(cachedDailyResult, todayKey)) {
    dailyResult = makeDailyResult(todayKey);
    reveal(false);
    return;
  }

  phase = 'drawing';
  dailyResult = forceReset === true ? makeResetResult(todayKey) : makeDailyResult(todayKey);

  // Immediately preload the selected card scan during the shuffle animation!
  const card = cardsById.get(dailyResult.cardId);
  if (card) preloadImage(cardEdition(card, lang).image);

  playChime('shuffle');
  drawStart = performance.now();
  $('drawButton').disabled = true;
  $('landingResetButton').disabled = true;
  $('main').classList.add('drawing');
  $('drawArrow').hidden = true;
  $('loadingPanel').hidden = false;
  $('landing').setAttribute('aria-busy', 'true');
  renderStatic();
  updateProgress();
  progressTimer = setInterval(updateProgress, 80);
  drawTimer = setTimeout(() => reveal(true), DRAW_DURATION_MS);
}

function reveal(animateFlip = true) {
  clearInterval(progressTimer);
  clearTimeout(drawTimer);
  phase = 'revealed';

  if (!previewResult && dailyResult) {
    const isFreshReveal = seenDate !== dailyResult.date || animateFlip;
    seenDate = dailyResult.date;
    if (isFreshReveal) {
      recordCollectionAndHistory(dailyResult);
    } else {
      savePreferences();
    }
  }

  $('main').classList.remove('drawing');
  $('main').classList.add('revealed');
  $('landing').setAttribute('aria-busy', 'false');
  $('landing').hidden = true;
  $('result').hidden = false;
  $('loadingPanel').hidden = true;
  $('drawButton').disabled = false;
  $('landingResetButton').disabled = false;
  $('drawArrow').hidden = false;

  renderStatic();

  if (animateFlip) {
    triggerCardFlip();
    const card = cardsById.get(activeResult().cardId);
    playChime(card && isRareCard(card) ? 'rare' : 'reveal');
    if (navigator.vibrate) {
      try {
        navigator.vibrate(card && isRareCard(card) ? [18, 40, 24] : 18);
      } catch {
        // Ignore vibrate block
      }
    }
  }

  $('announcement').textContent = TEXT[lang].announced(activeReading().name);
  $('readingTitle').focus({ preventScroll: true });
  window.scrollTo({
    top: 0,
    behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'
  });
}

function backToStart() {
  if (phase === 'drawing') return;
  phase = 'idle';
  previewResult = null;
  $('main').classList.remove('revealed');
  $('landing').hidden = false;
  $('result').hidden = true;
  $('drawButton').disabled = false;
  $('landingResetButton').disabled = false;
  $('drawArrow').hidden = false;
  $('loadingPanel').hidden = true;
  $('announcement').textContent = '';
  renderStatic();
  window.scrollTo({
    top: 0,
    behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'
  });
  $('drawButton').focus({ preventScroll: true });
}

function openCardPreview(resultObj) {
  previewResult = enrichResultFields(resultObj);
  $('dexDialog').close();
  reveal(true);
}

// Interactive 3D tilt + clean light sheen (never alters card artwork at rest)
function bindTiltEffect(target, maxTilt = 10, applyTransform = true) {
  const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

  function onMove(clientX, clientY) {
    if (reduced()) return;
    const rect = target.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const x = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    const y = Math.max(0, Math.min(1, (clientY - rect.top) / rect.height));
    target.style.setProperty('--mx', (x * 100).toFixed(1) + '%');
    target.style.setProperty('--my', (y * 100).toFixed(1) + '%');
    target.style.setProperty('--shine-opacity', '1');
    if (applyTransform) {
      const ry = (x - 0.5) * maxTilt * 2;
      const rx = (0.5 - y) * maxTilt * 2;
      target.classList.add('tilting');
      target.style.setProperty('--rx', rx.toFixed(2) + 'deg');
      target.style.setProperty('--ry', ry.toFixed(2) + 'deg');
    }
  }

  function onLeave() {
    target.classList.remove('tilting');
    target.style.setProperty('--rx', '0deg');
    target.style.setProperty('--ry', '0deg');
    target.style.setProperty('--shine-opacity', '0');
  }

  target.addEventListener('pointermove', e => {
    if (e.pointerType === 'mouse' || e.buttons > 0) onMove(e.clientX, e.clientY);
  });
  target.addEventListener('pointerleave', onLeave);
  target.addEventListener('pointercancel', onLeave);
}

// Copy & Share
function fortuneCopyText() {
  const res = activeResult();
  if (!res) return '';
  const t = TEXT[lang];
  const r = activeReading();
  const card = cardsById.get(res.cardId);
  const color = COLOR_OPTIONS[res.colorIndex % COLOR_OPTIONS.length];
  const timeSlot = LUCKY_TIMES[res.timeIndex % LUCKY_TIMES.length];
  const synergyInfo = TYPE_META[res.synergyType] || TYPE_META.Water;
  const vibe = VIBE_LEVELS[res.vibeIndex % VIBE_LEVELS.length];
  const edition = cardEdition(card, lang);

  const lines = [
    `Poké Oracle · ${prettyDate(res.date)}`,
    `${r.name} (${edition.set} ${edition.number}/${edition.total})`,
    `${'★'.repeat(vibe.stars)}${'☆'.repeat(5 - vibe.stars)} ${vibe[lang]}`,
    '',
    r.title,
    r.message,
    '',
    `${t.loveLabel}: ${r.love}`,
    `${t.workLabel}: ${r.work}`,
    `${t.moneyLabel}: ${r.money}`,
    '',
    `${t.colorLabel}: ${color[lang]} · ${t.numberLabel}: ${res.number}`,
    `${t.timeLabel}: ${timeSlot[lang]} · ${t.synergyLabel}: ${synergyInfo[lang]}`,
    `${t.adviceLabel}: ${r.advice}`
  ];

  if (location.protocol === 'http:' || location.protocol === 'https:') {
    lines.push('', location.origin + location.pathname);
  }
  lines.push('', t.disclaimer);
  return lines.join('\n');
}

async function copyFortune() {
  const text = fortuneCopyText();
  if (!text) return;
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
    } else {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.cssText = 'position:fixed;left:-9999px;top:0';
      document.body.appendChild(ta);
      ta.select();
      const copied = document.execCommand('copy');
      ta.remove();
      if (!copied) throw new Error('Copy unavailable');
      $('copyButton').focus();
    }
    showToast(TEXT[lang].copied);
  } catch {
    showToast(TEXT[lang].copyError);
  }
}

async function shareFortune() {
  if (typeof navigator.share !== 'function') return;
  const res = activeResult();
  if (!res) return;
  const r = activeReading();
  try {
    const payload = {
      title: `Poké Oracle · ${r.name}`,
      text: fortuneCopyText()
    };
    if (location.protocol === 'http:' || location.protocol === 'https:') {
      payload.url = location.origin + location.pathname;
    }
    await navigator.share(payload);
    showToast(TEXT[lang].shared);
  } catch (e) {
    if (e && e.name !== 'AbortError') showToast(TEXT[lang].copyError);
  }
}

// Client-side Fortune Card Image Export (1080x1350 PNG — clean real card art, zero logos on card)
function drawRoundedRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function wrapLines(ctx, text, maxWidth, maxLines) {
  const tokens = lang === 'ko' ? text.split(' ') : text.split(' ');
  const lines = [];
  let line = '';
  for (const word of tokens) {
    const test = line ? line + ' ' + word : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = word;
      if (lines.length === maxLines - 1) break;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines.slice(0, maxLines);
}

async function saveFortuneImage() {
  const res = activeResult();
  if (!res) return;
  const btn = $('saveImageButton');
  const labelEl = $('saveImageLabel');
  btn.disabled = true;
  labelEl.textContent = TEXT[lang].savingImage;

  try {
    const card = cardsById.get(res.cardId);
    const r = activeReading();
    const edition = cardEdition(card, lang);
    const typeInfo = TYPE_META[card.type] || TYPE_META.Colorless;
    const color = COLOR_OPTIONS[res.colorIndex % COLOR_OPTIONS.length];
    const timeSlot = LUCKY_TIMES[res.timeIndex % LUCKY_TIMES.length];
    const vibe = VIBE_LEVELS[res.vibeIndex % VIBE_LEVELS.length];

    const img = await new Promise((resolve, reject) => {
      const i = new Image();
      i.onload = () => resolve(i);
      i.onerror = reject;
      i.src = edition.image;
    });

    const W = 1080;
    const H = 1350;
    const canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d');
    const sans = '-apple-system, BlinkMacSystemFont, "Apple SD Gothic Neo", "Malgun Gothic", sans-serif';

    // Background
    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, '#192030');
    bg.addColorStop(1, '#121724');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Subtle type aura behind the card
    const aura = ctx.createRadialGradient(W / 2, 430, 40, W / 2, 430, 420);
    aura.addColorStop(0, typeInfo.glow);
    aura.addColorStop(1, 'rgba(23, 29, 43, 0)');
    ctx.fillStyle = aura;
    ctx.fillRect(0, 0, W, H);

    // Outer double hairline frame
    ctx.strokeStyle = 'rgba(229, 208, 149, 0.35)';
    ctx.lineWidth = 2;
    drawRoundedRect(ctx, 42, 42, W - 84, H - 84, 28);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
    ctx.lineWidth = 1;
    drawRoundedRect(ctx, 56, 56, W - 112, H - 112, 20);
    ctx.stroke();

    // Header brand & date
    ctx.textAlign = 'center';
    ctx.fillStyle = '#e5d095';
    ctx.font = `600 26px Georgia, serif`;
    ctx.fillText('POKÉ ORACLE', W / 2, 114);

    ctx.fillStyle = '#a9b0c4';
    ctx.font = `500 22px ${sans}`;
    ctx.fillText(prettyDate(res.date), W / 2, 152);

    // Real Pokémon card image cleanly framed (NO logos overlaid!)
    const cardH = 540;
    const cardW = Math.round(cardH * (734 / 1024));
    const cardX = Math.round((W - cardW) / 2);
    const cardY = 188;

    ctx.save();
    ctx.shadowColor = 'rgba(4, 7, 15, 0.6)';
    ctx.shadowBlur = 40;
    ctx.shadowOffsetY = 18;
    drawRoundedRect(ctx, cardX, cardY, cardW, cardH, 20);
    ctx.fillStyle = '#1b2232';
    ctx.fill();
    ctx.restore();

    ctx.save();
    drawRoundedRect(ctx, cardX, cardY, cardW, cardH, 20);
    ctx.clip();
    ctx.drawImage(img, cardX, cardY, cardW, cardH);
    ctx.restore();

    // Card name & set metadata below card
    ctx.fillStyle = '#f6f2e9';
    ctx.font = `700 40px ${sans}`;
    ctx.fillText(r.name, W / 2, 788);

    ctx.fillStyle = '#9ea6bc';
    ctx.font = `500 21px ${sans}`;
    const metaLine = `${edition.set} · ${edition.number} / ${edition.total}${edition.rarity ? ' · ' + edition.rarity : ''}  ·  ${'★'.repeat(vibe.stars)}${'☆'.repeat(5 - vibe.stars)}`;
    ctx.fillText(metaLine, W / 2, 826);

    // Energy pill
    ctx.font = `600 21px ${sans}`;
    const energyLabel = `✦ ${r.energy}`;
    const pillW = Math.min(W - 180, ctx.measureText(energyLabel).width + 54);
    ctx.fillStyle = 'rgba(229, 208, 149, 0.12)';
    ctx.strokeStyle = 'rgba(229, 208, 149, 0.42)';
    ctx.lineWidth = 1.5;
    drawRoundedRect(ctx, (W - pillW) / 2, 850, pillW, 46, 23);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#e5d095';
    ctx.fillText(energyLabel, W / 2, 881);

    // Fortune title
    ctx.fillStyle = '#f6f2e9';
    ctx.font = lang === 'en' ? `400 36px Georgia, serif` : `700 34px ${sans}`;
    const titleLines = wrapLines(ctx, r.title, W - 180, 2);
    let y = 958;
    for (const line of titleLines) {
      ctx.fillText(line, W / 2, y);
      y += 46;
    }

    // Fortune message
    ctx.fillStyle = '#c4cada';
    ctx.font = `400 24px ${sans}`;
    const msgLines = wrapLines(ctx, r.message, W - 200, 3);
    y += 12;
    for (const line of msgLines) {
      ctx.fillText(line, W / 2, y);
      y += 38;
    }

    // Lucky bar
    const barY = 1170;
    ctx.fillStyle = 'rgba(32, 39, 55, 0.9)';
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
    ctx.lineWidth = 1.5;
    drawRoundedRect(ctx, 96, barY, W - 192, 82, 16);
    ctx.fill();
    ctx.stroke();

    const t = TEXT[lang];
    const items = [
      { label: t.colorLabel, value: color[lang], dot: color.hex },
      { label: t.numberLabel, value: String(res.number) },
      { label: t.timeLabel, value: timeSlot[lang] }
    ];
    const colW = (W - 192) / items.length;
    items.forEach((item, idx) => {
      const cx = 96 + colW * idx + colW / 2;
      ctx.fillStyle = '#8f96ad';
      ctx.font = `500 18px ${sans}`;
      ctx.fillText(item.label, cx, barY + 30);
      ctx.fillStyle = '#f6f2e9';
      ctx.font = `600 22px ${sans}`;
      ctx.fillText(item.value, cx, barY + 62);
    });

    // Subtle footer
    ctx.fillStyle = '#7e869c';
    ctx.font = `500 18px ${sans}`;
    ctx.fillText(
      lang === 'ko' ? 'Poké Oracle · 하루 한 장의 작은 마법' : 'Poké Oracle · A little magic, once a day',
      W / 2,
      1286
    );

    const blob = await new Promise((resolve, reject) => {
      canvas.toBlob(b => (b ? resolve(b) : reject(new Error('toBlob failed'))), 'image/png');
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `poke-oracle-${res.date}.png`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
    showToast(TEXT[lang].imageSaved);
  } catch {
    showToast(TEXT[lang].imageError);
  } finally {
    btn.disabled = false;
    labelEl.textContent = TEXT[lang].saveImageLabel;
  }
}

// Dex & History Modal
function renderTypeFilterOptions() {
  const select = $('typeFilter');
  const current = dexTypeFilter;
  const opts = [`<option value="ALL">${TEXT[lang].allTypes}</option>`];
  for (const key of TYPE_KEYS) {
    opts.push(`<option value="${key}">${TYPE_META[key][lang]}</option>`);
  }
  select.innerHTML = opts.join('');
  select.value = current;
}

function renderDexModal() {
  const t = TEXT[lang];
  const ownedIds = Object.keys(collection);
  const ownedCount = ownedIds.length;
  const rareCount = ownedIds.filter(id => {
    const c = cardsById.get(id);
    return c && isRareCard(c);
  }).length;
  const streak = computeStreak();

  $('dexStatCollected').textContent = `${ownedCount} / ${CARDS.length}`;
  $('dexStatRare').textContent = String(rareCount);
  $('dexStatStreak').textContent = t.streakUnit(streak);
  $('dexProgressFill').style.width = `${Math.round((ownedCount / CARDS.length) * 100)}%`;

  // Tabs state
  $('tabCollection').classList.toggle('active', dexTab === 'collection');
  $('tabCollection').setAttribute('aria-selected', String(dexTab === 'collection'));
  $('tabHistory').classList.toggle('active', dexTab === 'history');
  $('tabHistory').setAttribute('aria-selected', String(dexTab === 'history'));
  $('panelCollection').hidden = dexTab !== 'collection';
  $('panelHistory').hidden = dexTab !== 'history';

  // Scope chips
  $('scopeCollected').classList.toggle('active', dexScope === 'collected');
  $('scopeAll').classList.toggle('active', dexScope === 'all');

  if (dexTab === 'collection') {
    const grid = $('dexGrid');
    const empty = $('dexEmpty');
    const list = CARDS.filter(c => {
      if (dexScope === 'collected' && !collection[c.id]) return false;
      if (dexTypeFilter !== 'ALL' && c.type !== dexTypeFilter) return false;
      return true;
    });

    if (!list.length) {
      grid.innerHTML = '';
      empty.textContent = ownedCount === 0 ? t.dexEmptyCollected : t.dexEmptyFilter;
      empty.hidden = false;
      return;
    }

    empty.hidden = true;
    const frag = document.createDocumentFragment();
    for (const card of list) {
      const owned = Boolean(collection[card.id]);
      const edition = cardEdition(card, lang);
      const reading = readingsById.get(card.id)[lang];
      const item = document.createElement(owned ? 'button' : 'div');
      item.className = 'dex-item ' + (owned ? 'owned' : 'locked');
      if (owned) {
        item.type = 'button';
        item.addEventListener('click', () => {
          const histMatch = history.find(h => h.cardId === card.id);
          const date = histMatch ? histMatch.date : collection[card.id].firstDate;
          openCardPreview(
            histMatch ||
              enrichResultFields({
                date,
                cardId: card.id,
                colorIndex: hash(seed + '|dex|' + card.id) % COLOR_OPTIONS.length,
                number: (hash(seed + '|dexn|' + card.id) % 9) + 1
              })
          );
        });
      }

      const thumb = document.createElement('div');
      thumb.className = 'dex-thumb';
      if (owned) {
        const img = document.createElement('img');
        img.src = edition.image;
        img.alt = reading.name;
        img.loading = 'lazy';
        img.decoding = 'async';
        thumb.appendChild(img);
      } else {
        thumb.innerHTML = '<svg aria-hidden="true"><use href="#card-back"/></svg>';
      }

      const name = document.createElement('div');
      name.className = 'dex-item-name';
      name.textContent = owned ? reading.name : `#${String(card.dexId).padStart(3, '0')}`;

      const meta = document.createElement('div');
      meta.className = 'dex-item-meta';
      meta.textContent = owned
        ? `${edition.number}/${edition.total}${edition.rarity ? ' · ' + edition.rarity : ''}`
        : t.lockedCard;

      item.append(thumb, name, meta);
      frag.appendChild(item);
    }
    grid.innerHTML = '';
    grid.appendChild(frag);
  } else {
    const listEl = $('historyList');
    const empty = $('historyEmpty');
    if (!history.length) {
      listEl.innerHTML = '';
      empty.textContent = t.historyEmpty;
      empty.hidden = false;
      return;
    }
    empty.hidden = true;
    const frag = document.createDocumentFragment();
    for (const entry of history) {
      const card = cardsById.get(entry.cardId);
      if (!card) continue;
      const edition = cardEdition(card, lang);
      const reading = readingsById.get(card.id)[lang];
      const vibe = VIBE_LEVELS[(entry.vibeIndex ?? 1) % VIBE_LEVELS.length];

      const row = document.createElement('button');
      row.type = 'button';
      row.className = 'history-row';
      row.addEventListener('click', () => openCardPreview(entry));

      const img = document.createElement('img');
      img.src = edition.image;
      img.alt = reading.name;
      img.loading = 'lazy';
      img.decoding = 'async';

      const info = document.createElement('div');
      info.innerHTML = `
        <div class="history-date">${shortDate(entry.date)}</div>
        <div class="history-name"></div>
        <div class="history-title"></div>
      `;
      info.querySelector('.history-name').textContent = reading.name;
      info.querySelector('.history-title').textContent = reading.title;

      const stars = document.createElement('div');
      stars.className = 'history-stars';
      stars.setAttribute('aria-hidden', 'true');
      stars.textContent = '★'.repeat(vibe.stars) + '☆'.repeat(5 - vibe.stars);

      row.append(img, info, stars);
      frag.appendChild(row);
    }
    listEl.innerHTML = '';
    listEl.appendChild(frag);
  }
}

// Event bindings
$('drawButton').addEventListener('click', () => startDraw(false));
$('skipButton').addEventListener('click', () => {
  if (phase === 'drawing') reveal(true);
});
$('backButton').addEventListener('click', backToStart);
$('resetButton').addEventListener('click', () => {
  if (phase === 'drawing') return;
  backToStart();
  startDraw(true);
});
$('landingResetButton').addEventListener('click', () => startDraw(true));
$('returnTodayButton').addEventListener('click', () => {
  previewResult = null;
  dailyResult = makeDailyResult(localDateKey());
  reveal(true);
});
$('homeBrand').addEventListener('click', backToStart);
$('copyButton').addEventListener('click', copyFortune);
$('shareButton').addEventListener('click', shareFortune);
$('saveImageButton').addEventListener('click', saveFortuneImage);

$('soundToggle').addEventListener('click', () => {
  soundEnabled = !soundEnabled;
  savePreferences();
  renderStatic();
  if (soundEnabled) playChime('shuffle');
});

$('dexButton').addEventListener('click', () => {
  renderDexModal();
  $('dexDialog').showModal();
});

$('aboutButton').addEventListener('click', () => $('aboutDialog').showModal());
$('zoomCard').addEventListener('click', () => $('imageDialog').showModal());

document.querySelectorAll('[data-lang]').forEach(b =>
  b.addEventListener('click', () => setLanguage(b.dataset.lang))
);

document.querySelectorAll('[data-close]').forEach(b =>
  b.addEventListener('click', () => $(b.dataset.close).close())
);

document.querySelectorAll('.dex-tab').forEach(tab =>
  tab.addEventListener('click', () => {
    dexTab = tab.dataset.tab;
    renderDexModal();
  })
);

document.querySelectorAll('[data-scope]').forEach(chip =>
  chip.addEventListener('click', () => {
    dexScope = chip.dataset.scope;
    renderDexModal();
  })
);

$('typeFilter').addEventListener('change', e => {
  dexTypeFilter = e.target.value;
  renderDexModal();
});

for (const d of [$('aboutDialog'), $('imageDialog'), $('dexDialog')]) {
  d.addEventListener('click', e => {
    if (e.target === d) {
      const r = d.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) {
        d.close();
      }
    }
  });
}

bindTiltEffect($('zoomCard'), 10, true);
bindTiltEffect($('zoomCardWrap'), 0, false);

document.addEventListener('visibilitychange', () => {
  if (!document.hidden && phase === 'idle') renderStatic();
});
window.addEventListener('focus', () => {
  if (phase === 'idle') renderStatic();
});

renderStatic();
