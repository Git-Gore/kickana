import {
  CHARACTERS,
  CHARACTER_MAP,
  MINI_BOSS_MAP,
  STAGE_BOSS_MAP,
  STARTER_CHARACTER_IDS,
  getAllLevels
} from "./curriculum.js";
import {
  TRUE_MASTERED_MIN_BOX,
  buildBossSentenceChoices,
  buildCharacterChoices,
  buildWordChoices,
  createInitialMastery,
  recordDojoReview
} from "./dojoSrs.js";
import {
  BASE_MAX_HEARTS,
  DEFAULT_TIMER_CONFIG,
  MAX_BONUS_HEARTS
} from "./constants.js";
const MAX_RECENT_RUNS = 20;
const BASE_POINTS_BY_TIER = {
  novice: 100,
  adept: 150,
  mastered: 220,
  miniboss: 350,
  boss: 600
};
function clampBonusHearts(value) {
  if (!Number.isFinite(value))
    return 0;
  return Math.max(0, Math.min(MAX_BONUS_HEARTS, Math.floor(value)));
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
function appendUnique(items, additions) {
  const set = new Set(items);
  for (const id of additions) {
    set.add(id);
  }
  return Array.from(set);
}
export function createDefaultPlayerProgress(now = Date.now()) {
  const mastery = {};
  for (const id of STARTER_CHARACTER_IDS) {
    mastery[id] = createInitialMastery(id, true, now);
  }
  return {
    selectedSkin: "samurai",
    bonusHearts: 0,
    unlockedCharacterIds: [...STARTER_CHARACTER_IDS],
    completedLevelIds: [],
    collectedWordIds: [],
    completedBossIds: [],
    totalXp: 0,
    standardTimerSec: DEFAULT_TIMER_CONFIG.novice,
    audioMuted: false,
    mastery,
    recentRuns: [],
    updatedAt: new Date(now).toISOString()
  };
}
export function buildTimerConfig(standardTimerSec) {
  const base = Number.isFinite(standardTimerSec) && standardTimerSec > 0 ? Math.round(standardTimerSec) : DEFAULT_TIMER_CONFIG.novice;
  return {
    novice: base,
    adept: Math.max(12, Math.round(base * (20 / 30))),
    mastered: Math.max(8, Math.round(base * (10 / 30))),
    miniboss: Math.max(15, Math.round(base * (25 / 30))),
    boss: Math.max(20, Math.round(base * (35 / 30)))
  };
}
export function isLevelUnlocked(level, completedLevelIds) {
  if (level.prereqLevelIds.length === 0) {
    return true;
  }
  const completedSet = new Set(completedLevelIds);
  return level.prereqLevelIds.every((prereqId) => completedSet.has(prereqId));
}
export function getUnlockedLevels(completedLevelIds) {
  return getAllLevels().filter((level) => isLevelUnlocked(level, completedLevelIds));
}
function resolveCharacterEncounterTier(charId, defaultTier, mastery) {
  const record = mastery[charId];
  if (record && record.box >= TRUE_MASTERED_MIN_BOX) {
    return "mastered";
  }
  return defaultTier;
}
function drawLevelCharacterIds(charIds, count, rng) {
  const validPool = charIds.filter((id) => Boolean(CHARACTER_MAP[id]));
  if (validPool.length === 0 || count <= 0) {
    return [];
  }
  const drawn = [];
  while (drawn.length < count) {
    const batch = shuffleArray(validPool, rng);
    if (drawn.length > 0 && batch.length > 1 && batch[0] === drawn[drawn.length - 1]) {
      const swapTarget = batch[batch.length - 1];
      batch[batch.length - 1] = batch[0];
      batch[0] = swapTarget;
    }
    for (const id of batch) {
      if (drawn.length >= count)
        break;
      drawn.push(id);
    }
  }
  return drawn;
}
function buildEncounterQueue(level, mastery, rng) {
  const drawnCharIds = drawLevelCharacterIds(level.charIds, level.encounterCount, rng);
  const charEncounters = drawnCharIds.map((charId) => ({
    kind: "character",
    charId,
    tier: resolveCharacterEncounterTier(charId, level.defaultTier, mastery)
  }));
  const midIndex = Math.ceil(charEncounters.length / 2);
  const firstHalf = charEncounters.slice(0, midIndex);
  const secondHalf = charEncounters.slice(midIndex);
  const queue = [...firstHalf];
  if (level.hasHeartPickup) {
    queue.push({ kind: "heart_pickup" });
  }
  if (level.miniBossId && MINI_BOSS_MAP[level.miniBossId]) {
    queue.push({ kind: "miniboss", miniBossId: level.miniBossId });
  }
  queue.push(...secondHalf);
  if (level.stageBossId && STAGE_BOSS_MAP[level.stageBossId]) {
    queue.push({ kind: "boss", stageBossId: level.stageBossId });
  }
  return queue;
}
export function createQuestRunState(level, progress, rng = Math.random) {
  const carriedBonusHearts = clampBonusHearts(progress.bonusHearts);
  const timerConfig = buildTimerConfig(progress.standardTimerSec);
  const queue = buildEncounterQueue(level, progress.mastery, rng);
  const totalCombatEncounters = queue.filter((item) => item.kind !== "heart_pickup").length;
  return {
    level,
    skin: progress.selectedSkin,
    phase: "walking",
    timerConfig,
    baseHearts: BASE_MAX_HEARTS,
    maxBaseHearts: BASE_MAX_HEARTS,
    bonusHearts: carriedBonusHearts,
    startingBonusHearts: carriedBonusHearts,
    bonusHeartsEarned: 0,
    tookDamage: false,
    queue,
    cursor: 0,
    activeEncounter: null,
    heartPickupResolved: false,
    score: 0,
    streak: 0,
    bestStreak: 0,
    correctCount: 0,
    incorrectCount: 0,
    totalCombatEncounters,
    defeatedCombatEncounters: 0,
    lastChoiceId: null,
    lastOutcome: null,
    characterResults: [],
    collectedWordIds: [],
    defeatedBossIds: []
  };
}
function getTierBadgeLabel(tier) {
  switch (tier) {
    case "mastered":
      return "TRUE MASTERED · FAST";
    case "adept":
      return "ADEPT";
    case "novice":
    default:
      return "NOVICE";
  }
}
function buildActiveEncounter(queued, timerConfig, rng) {
  if (queued.kind === "character") {
    const char = CHARACTER_MAP[queued.charId];
    if (!char)
      return null;
    const timerMaxSec = timerConfig[queued.tier];
    return {
      kind: "character",
      tier: queued.tier,
      displayGlyph: char.glyph,
      subLabel: char.group,
      badgeLabel: getTierBadgeLabel(queued.tier),
      speechText: char.speechText,
      answerRomaji: char.romaji,
      answerHint: char.phoneticHint,
      answerMeaning: char.meaning,
      charId: char.id,
      choices: buildCharacterChoices(char, CHARACTERS, rng),
      timerMaxSec,
      timerRemainingSec: timerMaxSec
    };
  }
  if (queued.kind === "miniboss") {
    const miniBoss = MINI_BOSS_MAP[queued.miniBossId];
    if (!miniBoss)
      return null;
    const timerMaxSec = timerConfig.miniboss;
    const subLabel = miniBoss.kanjiForm && miniBoss.kanjiForm !== miniBoss.word ? `Word Mini-Boss · ${miniBoss.kanjiForm}` : "Word Mini-Boss";
    return {
      kind: "miniboss",
      tier: "miniboss",
      displayGlyph: miniBoss.word,
      subLabel,
      badgeLabel: "MINI-BOSS",
      speechText: miniBoss.speechText,
      answerRomaji: miniBoss.romaji,
      answerHint: miniBoss.phoneticHint,
      answerMeaning: miniBoss.english,
      miniBoss,
      choices: buildWordChoices(miniBoss, rng),
      timerMaxSec,
      timerRemainingSec: timerMaxSec
    };
  }
  const stageBoss = STAGE_BOSS_MAP[queued.stageBossId];
  if (!stageBoss)
    return null;
  const timerMaxSec = timerConfig.boss;
  return {
    kind: "boss",
    tier: "boss",
    displayGlyph: stageBoss.japanese,
    subLabel: `${stageBoss.bossName} · ${stageBoss.bossTitle}`,
    badgeLabel: "STAGE BOSS",
    speechText: stageBoss.speechText,
    answerRomaji: stageBoss.romaji,
    answerHint: stageBoss.phoneticHint,
    answerMeaning: stageBoss.english,
    stageBoss,
    choices: buildBossSentenceChoices(stageBoss, rng),
    timerMaxSec,
    timerRemainingSec: timerMaxSec
  };
}
function transitionToStageClear(state, nextCursor) {
  const earnsPerfectBonus = state.level.awardsBonusHeartOnPerfect && !state.tookDamage && state.bonusHearts < MAX_BONUS_HEARTS;
  return {
    ...state,
    phase: "stage_clear",
    cursor: nextCursor,
    activeEncounter: null,
    heartPickupResolved: false,
    bonusHearts: earnsPerfectBonus ? state.bonusHearts + 1 : state.bonusHearts,
    bonusHeartsEarned: earnsPerfectBonus ? state.bonusHeartsEarned + 1 : state.bonusHeartsEarned
  };
}
export function enterNextEvent(state, rng = Math.random) {
  if (state.phase !== "walking") {
    return state;
  }
  let cursor = state.cursor;
  while (cursor < state.queue.length) {
    const nextEvent = state.queue[cursor];
    if (nextEvent.kind === "heart_pickup") {
      return {
        ...state,
        cursor,
        phase: "heart_pickup",
        activeEncounter: null,
        heartPickupResolved: false,
        lastChoiceId: null,
        lastOutcome: null
      };
    }
    const activeEncounter = buildActiveEncounter(nextEvent, state.timerConfig, rng);
    if (activeEncounter) {
      return {
        ...state,
        cursor,
        phase: "slowmo_entry",
        activeEncounter,
        heartPickupResolved: false,
        lastChoiceId: null,
        lastOutcome: null
      };
    }
    cursor += 1;
  }
  return transitionToStageClear(state, cursor);
}
export function startCombatPhase(state) {
  if (state.phase !== "slowmo_entry" || !state.activeEncounter) {
    return state;
  }
  return {
    ...state,
    phase: "combat"
  };
}
function applyOneHeartDamage(state, outcome, choiceId, timerRemainingSec) {
  const absorbedByBonus = state.bonusHearts > 0;
  const nextBonusHearts = absorbedByBonus ? state.bonusHearts - 1 : state.bonusHearts;
  const nextBaseHearts = absorbedByBonus ? state.baseHearts : Math.max(0, state.baseHearts - 1);
  const totalHearts = nextBaseHearts + nextBonusHearts;
  const defeated = totalHearts <= 0;
  const nextActiveEncounter = state.activeEncounter && timerRemainingSec !== undefined ? { ...state.activeEncounter, timerRemainingSec } : state.activeEncounter;
  const nextCharacterResults = state.activeEncounter?.charId ? [
    ...state.characterResults,
    { charId: state.activeEncounter.charId, wasCorrect: false }
  ] : state.characterResults;
  return {
    ...state,
    phase: defeated ? "stage_defeat" : "hurt_resolve",
    baseHearts: nextBaseHearts,
    bonusHearts: nextBonusHearts,
    tookDamage: true,
    streak: 0,
    incorrectCount: state.incorrectCount + 1,
    activeEncounter: nextActiveEncounter,
    lastChoiceId: choiceId,
    lastOutcome: outcome,
    characterResults: nextCharacterResults
  };
}
export function tickCombatTimer(state, deltaSec) {
  if (state.phase !== "combat" || !state.activeEncounter || !Number.isFinite(deltaSec) || deltaSec <= 0) {
    return { state, timedOut: false };
  }
  const nextRemaining = Math.max(0, state.activeEncounter.timerRemainingSec - deltaSec);
  if (nextRemaining > 0) {
    return {
      state: {
        ...state,
        activeEncounter: {
          ...state.activeEncounter,
          timerRemainingSec: nextRemaining
        }
      },
      timedOut: false
    };
  }
  return {
    state: applyOneHeartDamage(state, "timeout", null, 0),
    timedOut: true
  };
}
export function submitAnswer(state, choiceId) {
  if (state.phase !== "combat" || !state.activeEncounter) {
    return {
      state,
      wasCorrect: false,
      defeatedStage: state.phase === "stage_defeat"
    };
  }
  const encounter = state.activeEncounter;
  const selectedChoice = encounter.choices.find((choice) => choice.id === choiceId);
  if (!selectedChoice) {
    return {
      state,
      wasCorrect: false,
      defeatedStage: false
    };
  }
  if (selectedChoice.isCorrect) {
    const basePoints = BASE_POINTS_BY_TIER[encounter.tier];
    const speedRatio = encounter.timerMaxSec > 0 ? encounter.timerRemainingSec / encounter.timerMaxSec : 0;
    const speedBonus = Math.round(Math.max(0, Math.min(1, speedRatio)) * 50);
    const streakBonus = state.streak * 25;
    const nextStreak = state.streak + 1;
    const nextCharacterResults = encounter.charId ? [...state.characterResults, { charId: encounter.charId, wasCorrect: true }] : state.characterResults;
    const collectedWordId = encounter.kind === "miniboss" && encounter.miniBoss ? encounter.miniBoss.id : undefined;
    const defeatedBossId = encounter.kind === "boss" && encounter.stageBoss ? encounter.stageBoss.id : undefined;
    const nextCollectedWordIds = collectedWordId ? appendUnique(state.collectedWordIds, [collectedWordId]) : state.collectedWordIds;
    const nextDefeatedBossIds = defeatedBossId ? appendUnique(state.defeatedBossIds, [defeatedBossId]) : state.defeatedBossIds;
    const nextState = {
      ...state,
      phase: "slash_resolve",
      score: state.score + basePoints + speedBonus + streakBonus,
      streak: nextStreak,
      bestStreak: Math.max(state.bestStreak, nextStreak),
      correctCount: state.correctCount + 1,
      defeatedCombatEncounters: state.defeatedCombatEncounters + 1,
      lastChoiceId: choiceId,
      lastOutcome: "correct",
      characterResults: nextCharacterResults,
      collectedWordIds: nextCollectedWordIds,
      defeatedBossIds: nextDefeatedBossIds
    };
    return {
      state: nextState,
      wasCorrect: true,
      defeatedStage: false,
      collectedWordId,
      defeatedBossId
    };
  }
  const hurtState = applyOneHeartDamage(state, "incorrect", choiceId);
  return {
    state: hurtState,
    wasCorrect: false,
    defeatedStage: hurtState.phase === "stage_defeat"
  };
}
export function collectHeartPickup(state) {
  if (state.phase !== "heart_pickup" || state.heartPickupResolved) {
    return {
      state,
      healedBase: false,
      gainedBonus: false
    };
  }
  if (state.baseHearts < BASE_MAX_HEARTS) {
    return {
      state: {
        ...state,
        baseHearts: Math.min(BASE_MAX_HEARTS, state.baseHearts + 1),
        heartPickupResolved: true,
        lastOutcome: "healed"
      },
      healedBase: true,
      gainedBonus: false
    };
  }
  if (state.bonusHearts < MAX_BONUS_HEARTS) {
    return {
      state: {
        ...state,
        bonusHearts: Math.min(MAX_BONUS_HEARTS, state.bonusHearts + 1),
        bonusHeartsEarned: state.bonusHeartsEarned + 1,
        heartPickupResolved: true,
        lastOutcome: "bonus_heart"
      },
      healedBase: false,
      gainedBonus: true
    };
  }
  return {
    state: {
      ...state,
      score: state.score + 100,
      heartPickupResolved: true,
      lastOutcome: "healed"
    },
    healedBase: false,
    gainedBonus: false
  };
}
export function resumeWalkingAfterResolution(state) {
  if (state.phase === "slash_resolve" || state.phase === "heart_pickup") {
    const nextCursor = state.cursor + 1;
    if (nextCursor >= state.queue.length) {
      return transitionToStageClear(state, nextCursor);
    }
    return {
      ...state,
      phase: "walking",
      cursor: nextCursor,
      activeEncounter: null,
      heartPickupResolved: false,
      lastChoiceId: null,
      lastOutcome: null
    };
  }
  if (state.phase === "hurt_resolve") {
    if (state.baseHearts + state.bonusHearts <= 0) {
      return {
        ...state,
        phase: "stage_defeat"
      };
    }
    if (!state.activeEncounter) {
      return {
        ...state,
        phase: "walking",
        lastChoiceId: null,
        lastOutcome: null
      };
    }
    return {
      ...state,
      phase: "combat",
      activeEncounter: {
        ...state.activeEncounter,
        timerRemainingSec: state.activeEncounter.timerMaxSec
      },
      lastChoiceId: null,
      lastOutcome: null
    };
  }
  return state;
}
export function getTotalHearts(state) {
  return state.baseHearts + state.bonusHearts;
}
export function getQuestProgressRatio(state) {
  if (state.queue.length === 0)
    return 1;
  if (state.phase === "stage_clear")
    return 1;
  return Math.max(0, Math.min(1, state.cursor / state.queue.length));
}
export function finalizeQuestProgress(state, progress, now = Date.now()) {
  const cleared = state.phase === "stage_clear";
  const completedAt = new Date(now).toISOString();
  const totalAttempts = state.correctCount + state.incorrectCount;
  const accuracy = totalAttempts > 0 ? Math.round(state.correctCount / totalAttempts * 100) : cleared ? 100 : 0;
  const runRecord = {
    id: `run-${state.level.id}-${now}`,
    levelId: state.level.id,
    skin: state.skin,
    outcome: cleared ? "cleared" : "defeated",
    score: state.score,
    heartsRemaining: state.baseHearts + state.bonusHearts,
    bonusHeartsEarned: state.bonusHeartsEarned,
    accuracy,
    completedAt
  };
  const nextMastery = { ...progress.mastery };
  for (const result of state.characterResults) {
    const existing = nextMastery[result.charId] ?? createInitialMastery(result.charId, true, now);
    nextMastery[result.charId] = recordDojoReview(existing, result.wasCorrect, now);
  }
  let nextUnlockedCharacterIds = progress.unlockedCharacterIds;
  let nextCompletedLevelIds = progress.completedLevelIds;
  let nextCollectedWordIds = progress.collectedWordIds;
  let nextCompletedBossIds = progress.completedBossIds;
  let xpAward = Math.round(state.score * 0.1);
  if (cleared) {
    nextCompletedLevelIds = appendUnique(progress.completedLevelIds, [state.level.id]);
    nextCollectedWordIds = appendUnique(progress.collectedWordIds, state.collectedWordIds);
    nextCompletedBossIds = appendUnique(progress.completedBossIds, state.defeatedBossIds);
    const validLevelCharIds = state.level.charIds.filter((id) => Boolean(CHARACTER_MAP[id]));
    nextUnlockedCharacterIds = appendUnique(progress.unlockedCharacterIds, validLevelCharIds);
    for (const charId of validLevelCharIds) {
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
    const flawlessBonusXp = state.tookDamage ? 0 : 50;
    xpAward = Math.round(state.score * 0.25) + 100 + flawlessBonusXp;
  }
  const nextRecentRuns = [runRecord, ...progress.recentRuns].slice(0, MAX_RECENT_RUNS);
  const nextProgress = {
    ...progress,
    bonusHearts: clampBonusHearts(state.bonusHearts),
    unlockedCharacterIds: nextUnlockedCharacterIds,
    completedLevelIds: nextCompletedLevelIds,
    collectedWordIds: nextCollectedWordIds,
    completedBossIds: nextCompletedBossIds,
    totalXp: progress.totalXp + xpAward,
    mastery: nextMastery,
    recentRuns: nextRecentRuns,
    updatedAt: completedAt
  };
  return {
    progress: nextProgress,
    runRecord
  };
}
