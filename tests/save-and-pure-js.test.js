import { describe, expect, test } from 'bun:test';
import {
  CHARACTERS,
  MINI_BOSS_WORDS,
  STAGE_BOSS_SENTENCES,
  WORLDS,
  getLevelById,
} from '../js/curriculum.js';
import {
  applyUnlockedCharacters,
  buildUnlockSession,
  recordDojoReview,
} from '../js/dojoSrs.js';
import {
  collectHeartPickup,
  createDefaultPlayerProgress,
  createQuestRunState,
  enterNextEvent,
  finalizeQuestProgress,
  isLevelUnlocked,
  resumeWalkingAfterResolution,
  startCombatPhase,
  submitAnswer,
  tickCombatTimer,
} from '../js/questEngine.js';
import {
  STORAGE_KEY,
  clearCachedProgress,
  exportSaveSequence,
  exportSaveTextFileContent,
  importSaveSequence,
  loadCachedProgress,
  saveCachedProgress,
} from '../js/saveSystem.js';

function createMemoryStorage() {
  const store = new Map();
  return {
    getItem: (k) => (store.has(k) ? store.get(k) : null),
    setItem: (k, v) => store.set(k, String(v)),
    removeItem: (k) => store.delete(k),
  };
}

describe('Kickana Pure-JS Save System (Built-In Cache + .txt Sequence Export/Import)', () => {
  test('exports and imports a full player profile cleanly via KICKANA1 sequence and .txt file', () => {
    let p = createDefaultPlayerProgress(1700000000000);
    p.selectedSkin = 'ninja';
    p.bonusHearts = 2;
    p.totalXp = 1245;
    p.standardTimerSec = 20;
    p.audioMuted = true;
    p = applyUnlockedCharacters(p, ['h-ka', 'h-ki', 'k-a', 'kj-yama']);
    p.completedLevelIds = ['w1-l1', 'w1-l2'];
    p.collectedWordIds = ['mb-w1-aka'];
    p.completedBossIds = ['boss-w1-tengu'];
    p.mastery['h-a'] = recordDojoReview(
      recordDojoReview(p.mastery['h-a'], true, 1700000001000),
      true,
      1700000002000,
    );

    const seq = exportSaveSequence(p);
    expect(seq.startsWith('KICKANA1|')).toBe(true);
    expect(seq).toContain('skin=N');
    expect(seq).toContain('bhearts=2');
    expect(seq).toContain('xp=1245');
    expect(seq).toContain('timer=20');
    expect(seq).toContain('chk=');

    const txtFile = exportSaveTextFileContent(p);
    expect(txtFile).toContain('# KICKANA SAVE FILE');
    expect(txtFile).toContain(seq);

    const imported = importSaveSequence(txtFile);
    expect(imported.ok).toBe(true);
    expect(imported.progress.selectedSkin).toBe('ninja');
    expect(imported.progress.bonusHearts).toBe(2);
    expect(imported.progress.totalXp).toBe(1245);
    expect(imported.progress.standardTimerSec).toBe(20);
    expect(imported.progress.audioMuted).toBe(true);
    expect(imported.progress.unlockedCharacterIds).toContain('kj-yama');
    expect(imported.progress.completedLevelIds).toEqual(['w1-l1', 'w1-l2']);
    expect(imported.progress.collectedWordIds).toEqual(['mb-w1-aka']);
    expect(imported.progress.completedBossIds).toEqual(['boss-w1-tengu']);
    expect(imported.progress.mastery['h-a'].box).toBe(2);
    expect(imported.progress.mastery['h-a'].correctStreak).toBe(2);
  });

  test('detects tampered or truncated checksums and rejects invalid input politely', () => {
    const p = createDefaultPlayerProgress();
    const seq = exportSaveSequence(p);
    const broken = seq.replace(/chk=[0-9A-F]{4}$/, 'chk=0000');
    const res = importSaveSequence(broken);
    expect(res.ok).toBe(false);
    expect(res.error).toContain('checksum mismatch');

    expect(importSaveSequence('').ok).toBe(false);
    expect(importSaveSequence('hello world').ok).toBe(false);
  });

  test('auto-saves and restores progress from built-in browser cache (localStorage)', () => {
    const mem = createMemoryStorage();
    const p = createDefaultPlayerProgress();
    p.selectedSkin = 'ninja';
    p.bonusHearts = 3;
    p.totalXp = 555;

    expect(saveCachedProgress(p, mem)).toBe(true);
    expect(mem.getItem(STORAGE_KEY)).toContain('KICKANA1|');

    const loaded = loadCachedProgress(mem);
    expect(loaded.selectedSkin).toBe('ninja');
    expect(loaded.bonusHearts).toBe(3);
    expect(loaded.totalXp).toBe(555);

    clearCachedProgress(mem);
    const reset = loadCachedProgress(mem);
    expect(reset.selectedSkin).toBe('samurai');
    expect(reset.bonusHearts).toBe(0);
  });
});

describe('Kickana Pure-JS Core Gameplay Mechanics', () => {
  test('full Quest loop: timeout loses 1 heart, 3rd heart triggers stage_defeat, base hearts reset to 3 while bonus hearts persist', () => {
    const level = getLevelById('w1-l1');
    const progress = createDefaultPlayerProgress();
    progress.bonusHearts = 1;

    let state = createQuestRunState(level, progress);
    expect(state.baseHearts).toBe(3);
    expect(state.bonusHearts).toBe(1);

    state = startCombatPhase(enterNextEvent(state));
    // Expire timer -> consumes bonus heart first
    let tick = tickCombatTimer(state, 35);
    expect(tick.timedOut).toBe(true);
    expect(tick.state.bonusHearts).toBe(0);
    expect(tick.state.baseHearts).toBe(3);

    // Lose 3 base hearts via wrong answers -> stage_defeat
    state = resumeWalkingAfterResolution(tick.state);
    for (let i = 0; i < 3; i += 1) {
      const wrong = state.activeEncounter.choices.find((c) => !c.isCorrect);
      const ans = submitAnswer(state, wrong.id);
      state = ans.state;
      if (i < 2) state = resumeWalkingAfterResolution(state);
    }
    expect(state.phase).toBe('stage_defeat');
    expect(state.baseHearts).toBe(0);

    const fin = finalizeQuestProgress(state, progress);
    const nextRun = createQuestRunState(level, fin.progress);
    expect(nextRun.baseHearts).toBe(3);
    expect(nextRun.bonusHearts).toBe(0);
  });

  test('mid-stage heart pickup, Mini-Boss collectible word, Stage Boss, Dojo unlocks, and branching map work in pure JS', () => {
    expect(CHARACTERS.length).toBe(55);
    expect(MINI_BOSS_WORDS.length).toBe(4);
    expect(STAGE_BOSS_SENTENCES.length).toBe(4);
    expect(WORLDS.length).toBe(4);

    // Unlock session builds 3 steps per char
    const steps = buildUnlockSession(CHARACTERS.slice(5, 8), CHARACTERS);
    expect(steps.length).toBe(9);

    // Heart pickup grants persistent bonus heart when base hearts are full
    const level2 = getLevelById('w1-l2');
    let state = createQuestRunState(level2, createDefaultPlayerProgress());
    const pickup = collectHeartPickup({ ...state, phase: 'heart_pickup' });
    expect(pickup.gainedBonus).toBe(true);
    expect(pickup.state.bonusHearts).toBe(1);

    // Branching world map unlocks
    expect(isLevelUnlocked(getLevelById('w1-l1'), [])).toBe(true);
    expect(isLevelUnlocked(getLevelById('w1-l3'), ['w1-l1', 'w1-l2'])).toBe(true);
    expect(isLevelUnlocked(getLevelById('w2-l1'), ['w1-l1', 'w1-l2'])).toBe(true);
  });
});
