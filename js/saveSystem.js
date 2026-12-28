import {
  CHARACTER_MAP,
  MINI_BOSS_MAP,
  STAGE_BOSS_MAP,
  STARTER_CHARACTER_IDS,
  getAllLevels,
} from './curriculum.js';
import { createInitialMastery } from './dojoSrs.js';
import { createDefaultPlayerProgress } from './questEngine.js';
import { MAX_BONUS_HEARTS } from './constants.js';

export const STORAGE_KEY = 'kickana_save_v1';
export const SAVE_VERSION_PREFIX = 'KICKANA1';

/**
 * Simple deterministic 16-bit FNV-like checksum -> 4 uppercase hex chars.
 * Detects cut-off copy-pastes or corrupted save sequences.
 */
export function computeSaveChecksum(payloadBody) {
  let hash = 0x811c;
  for (let i = 0; i < payloadBody.length; i += 1) {
    hash ^= payloadBody.charCodeAt(i);
    hash = Math.imul(hash, 0x0101) & 0xffff;
    hash = ((hash << 5) | (hash >>> 11)) & 0xffff;
  }
  return hash.toString(16).toUpperCase().padStart(4, '0');
}

function clampInt(val, min, max, fallback) {
  const num = Number(val);
  if (!Number.isFinite(num)) return fallback;
  return Math.max(min, Math.min(max, Math.round(num)));
}

function sanitizeList(items, allowedSet) {
  const seen = new Set();
  const out = [];
  for (const raw of items) {
    const id = String(raw || '').trim();
    if (!id || seen.has(id)) continue;
    if (allowedSet && !allowedSet.has(id)) continue;
    seen.add(id);
    out.push(id);
  }
  return out;
}

/**
 * Encodes a PlayerProgress object into a compact, readable sequence of values:
 * KICKANA1|skin=S|bhearts=2|xp=480|timer=30|mute=0|chars=...|levels=...|words=...|bosses=...|mastery=...|chk=XXXX
 */
export function exportSaveSequence(progress) {
  const skinCode = progress.selectedSkin === 'ninja' ? 'N' : 'S';
  const bhearts = clampInt(progress.bonusHearts, 0, MAX_BONUS_HEARTS, 0);
  const xp = clampInt(progress.totalXp, 0, 9999999, 0);
  const timer = clampInt(progress.standardTimerSec, 10, 60, 30);
  const mute = progress.audioMuted ? '1' : '0';

  const chars = Array.from(
    new Set([...STARTER_CHARACTER_IDS, ...(progress.unlockedCharacterIds || [])]),
  ).join(',');
  const levels = Array.from(new Set(progress.completedLevelIds || [])).join(',');
  const words = Array.from(new Set(progress.collectedWordIds || [])).join(',');
  const bosses = Array.from(new Set(progress.completedBossIds || [])).join(',');

  // Compact mastery tuples: charId:box:streak:attempts
  const masteryParts = [];
  const masteryObj = progress.mastery || {};
  for (const charId of Object.keys(masteryObj).sort()) {
    const rec = masteryObj[charId];
    if (!rec || !CHARACTER_MAP[charId]) continue;
    const box = clampInt(rec.box, 0, 5, 0);
    const streak = clampInt(rec.correctStreak, 0, 9999, 0);
    const attempts = clampInt(rec.attempts, 0, 99999, 0);
    if (box === 0 && streak === 0 && attempts === 0) continue;
    masteryParts.push(`${charId}:${box}:${streak}:${attempts}`);
  }

  const body = [
    SAVE_VERSION_PREFIX,
    `skin=${skinCode}`,
    `bhearts=${bhearts}`,
    `xp=${xp}`,
    `timer=${timer}`,
    `mute=${mute}`,
    `chars=${chars}`,
    `levels=${levels}`,
    `words=${words}`,
    `bosses=${bosses}`,
    `mastery=${masteryParts.join(',')}`,
  ].join('|');

  const chk = computeSaveChecksum(body);
  return `${body}|chk=${chk}`;
}

/**
 * Generates the full human-readable .txt save file content containing helpful notes
 * and the single-line KICKANA1 sequence of values.
 */
export function exportSaveTextFileContent(progress) {
  const seq = exportSaveSequence(progress);
  const skinLabel = progress.selectedSkin === 'ninja' ? 'Ninja' : 'Samurai';
  const savedOn = new Date().toISOString().slice(0, 19).replace('T', ' ') + ' UTC';
  return [
    '# KICKANA SAVE FILE (v1)',
    `# Saved: ${savedOn}`,
    `# Hero: ${skinLabel} | Bonus Hearts: ${progress.bonusHearts || 0} | XP: ${progress.totalXp || 0}`,
    `# Unlocked Chars: ${(progress.unlockedCharacterIds || []).length} | Cleared Stages: ${(progress.completedLevelIds || []).length} | Words: ${(progress.collectedWordIds || []).length}`,
    '#',
    '# To restore your save on any device, upload this .txt file or paste the KICKANA1 line below into Kickana > Save / Load.',
    seq,
    '',
  ].join('\n');
}

/**
 * Decodes either a full .txt save file or a pasted KICKANA1|... save sequence.
 * Returns { ok: true, progress, summary } or { ok: false, error }.
 */
export function importSaveSequence(rawText, now = Date.now()) {
  if (typeof rawText !== 'string' || !rawText.trim()) {
    return { ok: false, error: 'Save data is empty. Paste a KICKANA1 sequence or choose a .txt save file.' };
  }

  const lines = rawText
    .replace(/\r\n/g, '\n')
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => line.length > 0 && !line.startsWith('#'));

  const seqLine = lines.find((line) => line.startsWith(`${SAVE_VERSION_PREFIX}|`));
  if (!seqLine) {
    return {
      ok: false,
      error: `Could not find a valid ${SAVE_VERSION_PREFIX}|... save sequence in that text.`,
    };
  }

  const tokens = seqLine.split('|');
  if (tokens[0] !== SAVE_VERSION_PREFIX) {
    return { ok: false, error: 'Unsupported save format version.' };
  }

  // Verify checksum if provided
  const lastToken = tokens[tokens.length - 1];
  let dataTokens = tokens.slice(1);
  if (lastToken && lastToken.startsWith('chk=')) {
    const providedChk = lastToken.slice(4).trim().toUpperCase();
    const bodyWithoutChk = tokens.slice(0, -1).join('|');
    const expectedChk = computeSaveChecksum(bodyWithoutChk);
    if (providedChk !== expectedChk) {
      return {
        ok: false,
        error: `Save sequence looks incomplete or modified (checksum mismatch: expected ${expectedChk}, got ${providedChk}). Make sure you copied the whole KICKANA1 line.`,
      };
    }
    dataTokens = tokens.slice(1, -1);
  }

  const map = new Map();
  for (const token of dataTokens) {
    const eqIdx = token.indexOf('=');
    if (eqIdx === -1) continue;
    const key = token.slice(0, eqIdx).trim();
    const val = token.slice(eqIdx + 1).trim();
    map.set(key, val);
  }

  const validLevelIds = new Set(getAllLevels().map((l) => l.id));
  const validCharIds = new Set(Object.keys(CHARACTER_MAP));
  const validWordIds = new Set(Object.keys(MINI_BOSS_MAP));
  const validBossIds = new Set(Object.keys(STAGE_BOSS_MAP));

  const base = createDefaultPlayerProgress(now);
  const skinRaw = (map.get('skin') || 'S').toUpperCase();
  const selectedSkin = skinRaw === 'N' || skinRaw === 'NINJA' ? 'ninja' : 'samurai';
  const bonusHearts = clampInt(map.get('bhearts'), 0, MAX_BONUS_HEARTS, 0);
  const totalXp = clampInt(map.get('xp'), 0, 9999999, 0);
  const standardTimerSec = clampInt(map.get('timer'), 10, 60, 30);
  const audioMuted = map.get('mute') === '1' || map.get('mute') === 'true';

  const parsedChars = sanitizeList(
    (map.get('chars') || '').split(','),
    validCharIds,
  );
  const unlockedCharacterIds = Array.from(
    new Set([...STARTER_CHARACTER_IDS, ...parsedChars]),
  );
  const completedLevelIds = sanitizeList(
    (map.get('levels') || '').split(','),
    validLevelIds,
  );
  const collectedWordIds = sanitizeList(
    (map.get('words') || '').split(','),
    validWordIds,
  );
  const completedBossIds = sanitizeList(
    (map.get('bosses') || '').split(','),
    validBossIds,
  );

  // Seed mastery for all unlocked characters, then apply imported mastery stats
  const mastery = { ...base.mastery };
  for (const charId of unlockedCharacterIds) {
    if (!mastery[charId]) {
      mastery[charId] = createInitialMastery(charId, true, now);
    }
  }

  const rawMastery = map.get('mastery') || '';
  if (rawMastery) {
    for (const entry of rawMastery.split(',')) {
      const [charId, boxStr, streakStr, attemptsStr] = entry.split(':');
      if (!charId || !validCharIds.has(charId)) continue;
      const box = clampInt(boxStr, 0, 5, 0);
      const correctStreak = clampInt(streakStr, 0, 9999, 0);
      const attempts = clampInt(attemptsStr, 0, 99999, correctStreak);
      if (!unlockedCharacterIds.includes(charId)) {
        unlockedCharacterIds.push(charId);
      }
      mastery[charId] = {
        characterId: charId,
        box,
        correctStreak,
        attempts: Math.max(attempts, correctStreak),
        nextReviewAt: now,
        lastReviewedAt: now,
        unlocked: true,
      };
    }
  }

  const progress = {
    selectedSkin,
    bonusHearts,
    unlockedCharacterIds,
    completedLevelIds,
    collectedWordIds,
    completedBossIds,
    totalXp,
    standardTimerSec,
    audioMuted,
    mastery,
    recentRuns: [],
    updatedAt: new Date(now).toISOString(),
  };

  const summary = `Loaded ${selectedSkin === 'ninja' ? 'Ninja' : 'Samurai'} · ${unlockedCharacterIds.length} chars · ${completedLevelIds.length} stages · ${bonusHearts} bonus ♥ · ${totalXp} XP`;
  return { ok: true, progress, summary };
}

/**
 * Loads progress from built-in browser localStorage cache (falls back safely to default progress).
 */
export function loadCachedProgress(storage = typeof localStorage !== 'undefined' ? localStorage : null) {
  const fallback = createDefaultPlayerProgress();
  if (!storage) return fallback;
  try {
    const raw = storage.getItem(STORAGE_KEY);
    if (!raw) return fallback;
    const decoded = importSaveSequence(raw);
    return decoded.ok ? decoded.progress : fallback;
  } catch {
    return fallback;
  }
}

/**
 * Saves progress into the built-in browser localStorage cache as our compact KICKANA1 sequence.
 */
export function saveCachedProgress(progress, storage = typeof localStorage !== 'undefined' ? localStorage : null) {
  if (!storage) return false;
  try {
    storage.setItem(STORAGE_KEY, exportSaveSequence(progress));
    return true;
  } catch {
    return false;
  }
}

export function clearCachedProgress(storage = typeof localStorage !== 'undefined' ? localStorage : null) {
  if (!storage) return;
  try {
    storage.removeItem(STORAGE_KEY);
  } catch {
    // ignore storage errors
  }
}

/**
 * Downloads the player's save sequence as a plain .txt file.
 */
export function downloadSaveTextFile(progress) {
  if (typeof document === 'undefined' || typeof Blob === 'undefined') return;
  const content = exportSaveTextFileContent(progress);
  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const dateTag = new Date().toISOString().slice(0, 10).replace(/-/g, '');
  const link = document.createElement('a');
  link.href = url;
  link.download = `kickana-save-${dateTag}.txt`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
