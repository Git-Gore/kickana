export const LEITNER_BOX_INTERVALS_MS = [
  0,
  10 * 60 * 1000,
  60 * 60 * 1000,
  12 * 60 * 60 * 1000,
  2 * 24 * 60 * 60 * 1000,
  7 * 24 * 60 * 60 * 1000
];
export const MAX_LEITNER_BOX = LEITNER_BOX_INTERVALS_MS.length - 1;
export const TRUE_MASTERED_MIN_BOX = 4;
export const INCORRECT_RETRY_DELAY_MS = 60000;
export const DEFAULT_REVIEW_SESSION_LIMIT = 8;
const CONFUSION_GLYPH_MAP = {
  あ: ["お", "め", "ぬ", "の"],
  い: ["り", "こ", "け"],
  う: ["つ", "ら", "ふ"],
  え: ["ん", "そ", "う"],
  お: ["あ", "す", "む", "を"],
  か: ["が", "や", "り"],
  き: ["さ", "ち", "ら"],
  く: ["へ", "て", "し", "つ"],
  け: ["は", "ほ", "に", "い"],
  こ: ["い", "に", "た", "て"],
  さ: ["き", "ち", "ら"],
  し: ["つ", "ん", "く", "も"],
  す: ["む", "お", "ま", "み"],
  せ: ["も", "や", "さ"],
  そ: ["ろ", "る", "ん", "て"],
  た: ["な", "に", "こ"],
  ち: ["ら", "さ", "き"],
  つ: ["し", "う", "く"],
  て: ["と", "そ", "く", "こ"],
  と: ["て", "こ", "ひ"],
  な: ["た", "は", "ほ"],
  に: ["た", "こ", "け", "は"],
  ぬ: ["め", "ね", "の", "あ"],
  ね: ["れ", "わ", "ぬ"],
  の: ["め", "ぬ", "あ"],
  は: ["ほ", "ま", "け", "よ"],
  ひ: ["へ", "く", "て"],
  ふ: ["う", "ら", "す"],
  へ: ["く", "し", "て", "ひ"],
  ほ: ["は", "ま", "よ", "な"],
  ま: ["ほ", "は", "も", "よ"],
  み: ["す", "む", "ぬ"],
  む: ["す", "お", "み"],
  め: ["ぬ", "の", "あ"],
  も: ["ま", "し", "せ"],
  や: ["か", "ゆ", "よ"],
  ゆ: ["ぬ", "め", "や"],
  よ: ["は", "ほ", "ま"],
  ら: ["ち", "う", "さ"],
  り: ["い", "け", "に"],
  る: ["ろ", "そ", "ら"],
  れ: ["ね", "わ", "ぬ"],
  ろ: ["る", "そ", "ら"],
  わ: ["ね", "れ", "ぬ"],
  を: ["お", "ち", "あ"],
  ん: ["え", "そ", "し"],
  ア: ["マ", "ヤ", "ム", "ナ"],
  イ: ["ト", "ノ", "リ"],
  ウ: ["ワ", "フ", "ク", "ケ"],
  エ: ["工", "ユ", "コ", "ニ"],
  オ: ["ホ", "ネ", "ナ", "チ"],
  カ: ["力", "ク", "ケ", "ヤ"],
  キ: ["サ", "セ", "チ", "モ"],
  ク: ["ケ", "タ", "ワ", "フ"],
  ケ: ["ク", "タ", "テ", "ウ"],
  コ: ["ユ", "ヨ", "ロ", "ニ"],
  サ: ["セ", "ナ", "キ", "ケ"],
  シ: ["ツ", "ソ", "ン", "ミ"],
  ス: ["ヌ", "フ", "マ", "ク"],
  セ: ["ヒ", "サ", "ヤ", "キ"],
  ソ: ["ン", "シ", "ツ", "ノ"],
  タ: ["ク", "ヌ", "ケ", "メ"],
  チ: ["テ", "ナ", "モ", "オ"],
  ツ: ["シ", "ソ", "ン", "ミ"],
  テ: ["チ", "ナ", "ラ", "ケ"],
  ト: ["イ", "ノ", "ヒ", "レ"],
  ナ: ["メ", "チ", "サ", "オ"],
  ニ: ["ミ", "コ", "エ", "ユ"],
  ヌ: ["ス", "タ", "メ", "フ"],
  ネ: ["ホ", "オ", "ナ"],
  ノ: ["メ", "ソ", "ン", "フ"],
  ハ: ["ル", "ヘ", "ノ"],
  ヒ: ["セ", "ト", "レ"],
  フ: ["ワ", "ク", "ラ", "ス"],
  ヘ: ["ハ", "く", "ノ"],
  ホ: ["オ", "ネ", "ナ", "木"],
  マ: ["ア", "ム", "ス", "ヤ"],
  ミ: ["ニ", "シ", "エ", "ツ"],
  ム: ["マ", "ア", "レ", "ス"],
  メ: ["ナ", "ヌ", "ノ", "タ"],
  モ: ["チ", "ヨ", "テ", "キ"],
  ヤ: ["ア", "セ", "マ", "カ"],
  ユ: ["コ", "ヨ", "エ", "ニ"],
  ヨ: ["コ", "ユ", "モ", "ロ"],
  ラ: ["フ", "テ", "ワ", "ヲ"],
  リ: ["ル", "ソ", "イ", "ン"],
  ル: ["レ", "リ", "ハ"],
  レ: ["ル", "ム", "ヒ"],
  ロ: ["コ", "ヨ", "ユ"],
  ワ: ["ウ", "フ", "ク", "ラ"],
  ヲ: ["ラ", "テ", "フ", "ユ"],
  ン: ["ソ", "シ", "ツ", "ノ"],
  一: ["二", "三", "十"],
  二: ["一", "三", "土"],
  三: ["一", "二", "川"],
  日: ["月", "目", "田", "口"],
  月: ["日", "目", "明"],
  火: ["水", "木", "大", "人"],
  水: ["火", "川", "木", "小"],
  木: ["本", "林", "森", "火"],
  金: ["土", "銀", "鉄", "人"],
  土: ["上", "下", "山", "二"],
  山: ["川", "田", "土", "木"],
  川: ["山", "水", "三"],
  人: ["大", "入", "火", "天"],
  大: ["人", "天", "太", "火"],
  小: ["少", "水", "心"],
  口: ["日", "目", "田", "中"],
  目: ["日", "月", "口", "見"],
  上: ["下", "土", "一"],
  下: ["上", "土", "一"],
  刀: ["力", "剣", "忍"],
  力: ["刀", "九", "人"],
  剣: ["刀", "力", "侍"],
  侍: ["人", "忍", "剣"],
  忍: ["心", "刀", "侍"],
  心: ["忍", "小", "火"],
  花: ["木", "森", "草"],
  雨: ["水", "雪", "空", "風"],
  空: ["天", "風", "雨"],
  風: ["空", "雨", "火"],
  城: ["土", "町", "山"]
};
const FALLBACK_CHAR_DISTRACTORS = [
  { id: "fallback_ka", glyph: "か", romaji: "ka", hint: '"kah" as in karma' },
  { id: "fallback_sa", glyph: "さ", romaji: "sa", hint: '"sah" as in salsa' },
  { id: "fallback_ta", glyph: "た", romaji: "ta", hint: '"tah" as in taco' },
  { id: "fallback_na", glyph: "な", romaji: "na", hint: '"nah" as in nacho' },
  { id: "fallback_ma", glyph: "ま", romaji: "ma", hint: '"mah" as in mama' }
];
const FALLBACK_WORD_DISTRACTORS = [
  { label: "Mountain Wind", hint: 'yamakaze · "yah-mah-kah-zeh"' },
  { label: "Hidden Blade", hint: 'kakushiba · "kah-koo-shee-bah"' },
  { label: "Moonlit Night", hint: 'tsukiyo · "tsoo-kee-yoh"' },
  { label: "Crimson Lantern", hint: 'akachouchin · "ah-kah-choh-cheen"' }
];
function clampBox(box) {
  if (!Number.isFinite(box))
    return 0;
  return Math.max(0, Math.min(MAX_LEITNER_BOX, Math.floor(box)));
}
function normalizeText(value) {
  return value.trim().toLowerCase();
}
function getRomajiTokens(romaji) {
  return romaji.split(/[/,]/).map((part) => normalizeText(part)).filter(Boolean);
}
function shuffleArray(items, rng = Math.random) {
  const copy = [...items];
  for (let i = copy.length - 1;i > 0; i -= 1) {
    const raw = rng();
    const clamped = Number.isFinite(raw) ? Math.max(0, Math.min(0.999999999, raw)) : 0;
    const j = Math.floor(clamped * (i + 1));
    const tmp = copy[i];
    copy[i] = copy[j];
    copy[j] = tmp;
  }
  return copy;
}
function getRomajiVowel(romaji) {
  const clean = normalizeText(romaji);
  const match = clean.match(/[aeiou]$/);
  return match ? match[0] : "";
}
function getRomajiConsonant(romaji) {
  const clean = normalizeText(romaji);
  const match = clean.match(/^[^aeiou]+/);
  return match ? match[0] : "";
}
function isConfusionPair(a, b) {
  const aPairs = CONFUSION_GLYPH_MAP[a.glyph];
  if (aPairs && aPairs.includes(b.glyph))
    return true;
  const bPairs = CONFUSION_GLYPH_MAP[b.glyph];
  if (bPairs && bPairs.includes(a.glyph))
    return true;
  return false;
}
export function formatCharacterChoiceLabel(char) {
  if (char.script === "kanji" && char.meaning) {
    return `${char.romaji} (${char.meaning})`;
  }
  return char.romaji;
}
export function createInitialMastery(characterId, unlocked, now = Date.now()) {
  return {
    characterId,
    box: 0,
    correctStreak: 0,
    attempts: 0,
    nextReviewAt: now,
    lastReviewedAt: 0,
    unlocked
  };
}
export function recordDojoReview(record, wasCorrect, now = Date.now()) {
  const currentBox = clampBox(record.box);
  if (wasCorrect) {
    const nextBox = Math.min(MAX_LEITNER_BOX, currentBox + 1);
    const intervalMs = LEITNER_BOX_INTERVALS_MS[nextBox] ?? LEITNER_BOX_INTERVALS_MS[MAX_LEITNER_BOX];
    return {
      ...record,
      box: nextBox,
      correctStreak: record.correctStreak + 1,
      attempts: record.attempts + 1,
      unlocked: true,
      lastReviewedAt: now,
      nextReviewAt: now + intervalMs
    };
  }
  const droppedBox = currentBox <= 1 ? 0 : Math.max(1, currentBox - 2);
  return {
    ...record,
    box: droppedBox,
    correctStreak: 0,
    attempts: record.attempts + 1,
    lastReviewedAt: now,
    nextReviewAt: now + INCORRECT_RETRY_DELAY_MS
  };
}
export function isDueForReview(record, now = Date.now()) {
  if (!record.unlocked)
    return false;
  return now >= record.nextReviewAt;
}
export function getMasteryTierLabel(box) {
  const clamped = clampBox(box);
  if (clamped <= 1) {
    return {
      label: "Apprentice",
      isTrueMastered: false,
      questTier: "novice"
    };
  }
  if (clamped <= 3) {
    return {
      label: "Disciple",
      isTrueMastered: false,
      questTier: "adept"
    };
  }
  return {
    label: "True Mastered",
    isTrueMastered: true,
    questTier: "mastered"
  };
}
export function getCharacterQuestTier(characterId, mastery, fallbackTier = "novice") {
  const record = mastery[characterId];
  if (!record || !record.unlocked)
    return fallbackTier;
  return getMasteryTierLabel(record.box).questTier;
}
function selectDistractorChars(target, allChars, count, rng) {
  const usedRomaji = new Set([
    normalizeText(target.romaji),
    ...getRomajiTokens(target.romaji)
  ]);
  const usedLabels = new Set([normalizeText(formatCharacterChoiceLabel(target))]);
  const usedSpeech = new Set([normalizeText(target.speechText)]);
  const usedGlyphs = new Set([target.glyph]);
  const usedIds = new Set([target.id]);
  const targetVowel = getRomajiVowel(target.romaji);
  const targetConsonant = getRomajiConsonant(target.romaji);
  const scored = allChars.filter((candidate) => {
    if (usedIds.has(candidate.id))
      return false;
    if (usedGlyphs.has(candidate.glyph))
      return false;
    const normRomaji = normalizeText(candidate.romaji);
    if (usedRomaji.has(normRomaji))
      return false;
    if (getRomajiTokens(candidate.romaji).some((token) => usedRomaji.has(token)))
      return false;
    const normSpeech = normalizeText(candidate.speechText);
    if (normSpeech && usedSpeech.has(normSpeech))
      return false;
    const normLabel = normalizeText(formatCharacterChoiceLabel(candidate));
    if (usedLabels.has(normLabel))
      return false;
    return true;
  }).map((candidate) => {
    let score = 0;
    if (candidate.script === target.script) {
      score += 50;
    }
    if (isConfusionPair(target, candidate)) {
      score += 35;
    }
    if (candidate.group && candidate.group === target.group) {
      score += 22;
    }
    const candConsonant = getRomajiConsonant(candidate.romaji);
    const candVowel = getRomajiVowel(candidate.romaji);
    if (targetConsonant && candConsonant === targetConsonant) {
      score += 14;
    }
    if (targetVowel && candVowel === targetVowel) {
      score += 10;
    }
    const worldDistance = Math.abs(candidate.worldIndex - target.worldIndex);
    if (worldDistance === 0) {
      score += 12;
    } else if (worldDistance === 1) {
      score += 6;
    }
    score += rng() * 12;
    return { candidate, score };
  }).sort((a, b) => {
    if (b.score !== a.score)
      return b.score - a.score;
    return a.candidate.id.localeCompare(b.candidate.id);
  });
  const picked = [];
  for (const { candidate } of scored) {
    if (picked.length >= count)
      break;
    const normRomaji = normalizeText(candidate.romaji);
    const candTokens = getRomajiTokens(candidate.romaji);
    const normLabel = normalizeText(formatCharacterChoiceLabel(candidate));
    const normSpeech = normalizeText(candidate.speechText);
    if (usedGlyphs.has(candidate.glyph) || usedRomaji.has(normRomaji) || candTokens.some((token) => usedRomaji.has(token)) || normSpeech && usedSpeech.has(normSpeech) || usedLabels.has(normLabel)) {
      continue;
    }
    usedGlyphs.add(candidate.glyph);
    usedRomaji.add(normRomaji);
    for (const token of candTokens) {
      usedRomaji.add(token);
    }
    if (normSpeech) {
      usedSpeech.add(normSpeech);
    }
    usedLabels.add(normLabel);
    picked.push(candidate);
  }
  return picked;
}
export function buildCharacterChoices(target, allChars, rng = Math.random) {
  const distractors = selectDistractorChars(target, allChars, 2, rng);
  const options = [
    {
      id: target.id,
      label: formatCharacterChoiceLabel(target),
      hint: target.phoneticHint,
      isCorrect: true
    },
    ...distractors.map((char) => ({
      id: char.id,
      label: formatCharacterChoiceLabel(char),
      hint: char.phoneticHint,
      isCorrect: false
    }))
  ];
  if (options.length < 3) {
    const usedRomaji = new Set([
      normalizeText(target.romaji),
      ...distractors.map((d) => normalizeText(d.romaji))
    ]);
    for (const fallback of FALLBACK_CHAR_DISTRACTORS) {
      if (options.length >= 3)
        break;
      if (usedRomaji.has(normalizeText(fallback.romaji)))
        continue;
      usedRomaji.add(normalizeText(fallback.romaji));
      options.push({
        id: `${target.id}:${fallback.id}`,
        label: fallback.romaji,
        hint: fallback.hint,
        isCorrect: false
      });
    }
  }
  return shuffleArray(options, rng);
}
function buildAudioRecallChoices(target, allChars, rng = Math.random) {
  const distractors = selectDistractorChars(target, allChars, 2, rng);
  const formatAudioLabel = (char) => `${char.glyph} · ${formatCharacterChoiceLabel(char)}`;
  const options = [
    {
      id: target.id,
      label: formatAudioLabel(target),
      hint: target.phoneticHint,
      isCorrect: true
    },
    ...distractors.map((char) => ({
      id: char.id,
      label: formatAudioLabel(char),
      hint: char.phoneticHint,
      isCorrect: false
    }))
  ];
  if (options.length < 3) {
    const usedRomaji = new Set([
      normalizeText(target.romaji),
      ...distractors.map((d) => normalizeText(d.romaji))
    ]);
    for (const fallback of FALLBACK_CHAR_DISTRACTORS) {
      if (options.length >= 3)
        break;
      if (usedRomaji.has(normalizeText(fallback.romaji)))
        continue;
      usedRomaji.add(normalizeText(fallback.romaji));
      options.push({
        id: `${target.id}:${fallback.id}`,
        label: `${fallback.glyph} · ${fallback.romaji}`,
        hint: fallback.hint,
        isCorrect: false
      });
    }
  }
  return shuffleArray(options, rng);
}
function mergeCharacterPools(primary, secondary) {
  const byId = new Map;
  for (const char of secondary) {
    byId.set(char.id, char);
  }
  for (const char of primary) {
    byId.set(char.id, char);
  }
  return Array.from(byId.values());
}
export function buildUnlockSession(charsToUnlock, allChars, rng = Math.random) {
  if (charsToUnlock.length === 0)
    return [];
  const pool = mergeCharacterPools(charsToUnlock, allChars);
  const steps = [];
  for (const char of charsToUnlock) {
    steps.push({
      mode: "study_card",
      char,
      choices: []
    });
    steps.push({
      mode: "glyph_recall",
      char,
      choices: buildCharacterChoices(char, pool, rng)
    });
    steps.push({
      mode: "audio_recall",
      char,
      choices: buildAudioRecallChoices(char, pool, rng)
    });
  }
  return steps;
}
export function applyUnlockedCharacters(progress, unlockedCharIds, now = Date.now()) {
  if (unlockedCharIds.length === 0)
    return progress;
  const unlockedSet = new Set(progress.unlockedCharacterIds);
  const nextMastery = { ...progress.mastery };
  for (const charId of unlockedCharIds) {
    unlockedSet.add(charId);
    const existing = nextMastery[charId];
    if (!existing) {
      nextMastery[charId] = createInitialMastery(charId, true, now);
    } else if (!existing.unlocked) {
      nextMastery[charId] = {
        ...existing,
        unlocked: true
      };
    }
  }
  return {
    ...progress,
    unlockedCharacterIds: Array.from(unlockedSet),
    mastery: nextMastery,
    updatedAt: new Date(now).toISOString()
  };
}
export function buildReviewSession(unlockedChars, mastery, allChars, limit = DEFAULT_REVIEW_SESSION_LIMIT, now = Date.now(), rng = Math.random) {
  if (unlockedChars.length === 0 || limit <= 0)
    return [];
  const pool = mergeCharacterPools(unlockedChars, allChars);
  const ranked = unlockedChars.map((char) => {
    const record = mastery[char.id] ?? createInitialMastery(char.id, true, now);
    const due = isDueForReview(record, now);
    return { char, record, due };
  }).sort((a, b) => {
    if (a.due !== b.due)
      return a.due ? -1 : 1;
    const boxDiff = clampBox(a.record.box) - clampBox(b.record.box);
    if (boxDiff !== 0)
      return boxDiff;
    if (a.record.correctStreak !== b.record.correctStreak) {
      return a.record.correctStreak - b.record.correctStreak;
    }
    if (a.record.nextReviewAt !== b.record.nextReviewAt) {
      return a.record.nextReviewAt - b.record.nextReviewAt;
    }
    if (a.record.lastReviewedAt !== b.record.lastReviewedAt) {
      return a.record.lastReviewedAt - b.record.lastReviewedAt;
    }
    return a.char.id.localeCompare(b.char.id);
  });
  const selected = ranked.slice(0, Math.min(limit, ranked.length));
  return selected.map(({ char, record }, index) => {
    const useAudioRecall = clampBox(record.box) >= 1 && index % 2 === 1;
    if (useAudioRecall) {
      return {
        mode: "audio_recall",
        char,
        choices: buildAudioRecallChoices(char, pool, rng)
      };
    }
    return {
      mode: "glyph_recall",
      char,
      choices: buildCharacterChoices(char, pool, rng)
    };
  });
}
export function getDojoMasterySummary(unlockedChars, mastery, now = Date.now()) {
  const total = unlockedChars.length;
  if (total === 0) {
    return {
      total: 0,
      apprentice: 0,
      disciple: 0,
      trueMastered: 0,
      dueCount: 0,
      averageBox: 0,
      masteryPercent: 0
    };
  }
  let apprentice = 0;
  let disciple = 0;
  let trueMastered = 0;
  let dueCount = 0;
  let boxSum = 0;
  for (const char of unlockedChars) {
    const record = mastery[char.id] ?? createInitialMastery(char.id, true, now);
    const box = clampBox(record.box);
    boxSum += box;
    if (isDueForReview(record, now)) {
      dueCount += 1;
    }
    const tier = getMasteryTierLabel(box);
    if (tier.questTier === "mastered") {
      trueMastered += 1;
    } else if (tier.questTier === "adept") {
      disciple += 1;
    } else {
      apprentice += 1;
    }
  }
  const averageBox = boxSum / total;
  const masteryPercent = Math.round(boxSum / (total * MAX_LEITNER_BOX) * 100);
  return {
    total,
    apprentice,
    disciple,
    trueMastered,
    dueCount,
    averageBox,
    masteryPercent
  };
}
export function buildWordReviewDeck(collectedWords, rng = Math.random) {
  if (collectedWords.length === 0)
    return [];
  const unique = [];
  const seenIds = new Set;
  for (const word of collectedWords) {
    if (seenIds.has(word.id))
      continue;
    seenIds.add(word.id);
    unique.push(word);
  }
  return shuffleArray(unique, rng);
}
export function buildWordChoices(word, rng = Math.random) {
  const usedLabels = new Set([normalizeText(word.english)]);
  const options = [
    {
      id: `${word.id}:correct`,
      label: word.english,
      hint: `${word.romaji} · ${word.phoneticHint}`,
      isCorrect: true
    }
  ];
  const candidateDistractors = shuffleArray(word.distractors, rng);
  let distractorIdx = 0;
  for (const distractor of candidateDistractors) {
    if (options.length >= 3)
      break;
    const normLabel = normalizeText(distractor.label);
    if (!normLabel || usedLabels.has(normLabel))
      continue;
    usedLabels.add(normLabel);
    options.push({
      id: `${word.id}:d${distractorIdx}`,
      label: distractor.label,
      hint: distractor.hint,
      isCorrect: false
    });
    distractorIdx += 1;
  }
  if (options.length < 3) {
    for (const fallback of FALLBACK_WORD_DISTRACTORS) {
      if (options.length >= 3)
        break;
      const normLabel = normalizeText(fallback.label);
      if (usedLabels.has(normLabel))
        continue;
      usedLabels.add(normLabel);
      options.push({
        id: `${word.id}:fallback${distractorIdx}`,
        label: fallback.label,
        hint: fallback.hint,
        isCorrect: false
      });
      distractorIdx += 1;
    }
  }
  return shuffleArray(options, rng);
}
export function buildBossSentenceChoices(boss, rng = Math.random) {
  const usedLabels = new Set([normalizeText(boss.english)]);
  const options = [
    {
      id: `${boss.id}:correct`,
      label: boss.english,
      hint: boss.romaji,
      isCorrect: true
    }
  ];
  const candidateDistractors = shuffleArray(boss.distractors, rng);
  let distractorIdx = 0;
  for (const distractor of candidateDistractors) {
    if (options.length >= 3)
      break;
    const normLabel = normalizeText(distractor.label);
    if (!normLabel || usedLabels.has(normLabel))
      continue;
    usedLabels.add(normLabel);
    options.push({
      id: `${boss.id}:d${distractorIdx}`,
      label: distractor.label,
      hint: distractor.hint,
      isCorrect: false
    });
    distractorIdx += 1;
  }
  return shuffleArray(options, rng);
}
