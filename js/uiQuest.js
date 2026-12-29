import { renderHeartCanvas } from './sprites.js';
import { MINI_BOSS_MAP, STAGE_BOSS_MAP } from './curriculum.js';
import {
  createInitialVisualFx,
  renderQuestScene,
  stepVisualFx,
  triggerHeartPickupFx,
  triggerHurtFx,
  triggerSlashFx,
} from './animations.js';
import { audioEngine } from './audio.js';
import {
  collectHeartPickup,
  createQuestRunState,
  enterNextEvent,
  getQuestProgressRatio,
  getTotalHearts,
  resumeWalkingAfterResolution,
  startCombatPhase,
  submitAnswer,
  tickCombatTimer,
} from './questEngine.js';
import {
  iconBack,
  iconSoundOff,
  iconSoundOn,
} from './icons.js';
import { BASE_MAX_HEARTS } from './constants.js';

const VIRTUAL_W = 360;
const VIRTUAL_H = 260;

const WALK_DURATION_SEC = 1.45;
const SLOWMO_DURATION_SEC = 0.78;
const SLASH_RESOLVE_DURATION_SEC = 1.15;
const HURT_RESOLVE_DURATION_SEC = 0.95;
const HEART_PICKUP_DURATION_SEC = 1.25;

function esc(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function getTierBadgeMeta(tier) {
  switch (tier) {
    case 'mastered':
      return { label: 'TRUE MASTERED', cls: 'tier-pill tier-pill--mastered' };
    case 'adept':
      return { label: 'ADEPT', cls: 'tier-pill tier-pill--adept' };
    case 'miniboss':
      return { label: 'MINI-BOSS · WORD', cls: 'tier-pill tier-pill--miniboss' };
    case 'boss':
      return { label: 'STAGE BOSS', cls: 'tier-pill tier-pill--boss' };
    default:
      return { label: 'NOVICE', cls: 'tier-pill tier-pill--novice' };
  }
}

export function mountQuestScreen(container, props) {
  const { level, progress, onFinishQuest, onRetreatToMap, onToggleMute } = props;

  let runState = createQuestRunState(level, progress);
  const fx = createInitialVisualFx();
  let phaseTimer = 0;
  let spokenForCursor = -1;
  let finishedSoundPlayed = false;
  let shimmerTick = 0;
  let feedbackBanner = null;
  let rafId = 0;
  let shimmerId = 0;
  let lastTs = performance.now();

  audioEngine.unlock();
  audioEngine.startBgm(level.stageBossId ? 'boss' : 'quest');

  const root = document.createElement('div');
  root.className = 'screen-shell quest-shell screen-fade-in';
  root.innerHTML = `
    <header class="quest-hud-top pixel-panel">
      <div class="quest-hud-row">
        <button type="button" class="pixel-btn pixel-btn--sm pixel-btn--ghost" data-action="retreat">
          ${iconBack(15)}<span>ZONE</span>
        </button>
        <div class="quest-hud-title">
          <span class="quest-level-code">W${level.worldIndex}-${level.levelNumber}</span>
          <span class="quest-level-name">${esc(level.name)}</span>
        </div>
        <button type="button" class="pixel-btn pixel-btn--icon pixel-btn--ghost" data-action="mute" aria-label="${progress.audioMuted ? 'Unmute audio' : 'Mute audio'}">
          ${progress.audioMuted ? iconSoundOff(20) : iconSoundOn(20)}
        </button>
      </div>

      <div class="quest-hud-stats">
        <div class="hearts-cluster" data-hearts></div>
        <div class="quest-score-pill">
          <span class="quest-score-label">PTS</span>
          <span class="quest-score-val" data-score>0</span>
          <span class="quest-streak-chip" data-streak style="display:none"></span>
        </div>
      </div>

      <div class="timer-bar-container">
        <div class="timer-bar-meta">
          <span class="tier-pill tier-pill--walk" data-tier-pill>MARCHING ONWARD...</span>
          <span class="timer-sec-readout" data-timer-sec>0/0</span>
        </div>
        <div class="timer-bar-track">
          <div class="timer-bar-fill timer-bar-fill--safe" data-timer-fill style="width:0%"></div>
        </div>
      </div>
    </header>

    <section class="quest-stage-frame pixel-panel">
      <canvas width="${VIRTUAL_W}" height="${VIRTUAL_H}" class="quest-canvas pixel-canvas" data-quest-canvas></canvas>
      <button type="button" class="replay-audio-btn" data-action="replay" style="display:none">
        ${iconSoundOn(16)}<span>HEAR</span>
      </button>
      <div class="quest-overlay" data-overlay style="display:none"></div>
    </section>

    <section class="quest-controls-deck">
      <div class="quest-prompt-strip" data-prompt></div>
      <div class="choices-stack" data-choices role="group" aria-label="Phonetic answer choices"></div>
    </section>
  `;
  container.appendChild(root);

  const canvasEl = root.querySelector('[data-quest-canvas]');
  const heartsEl = root.querySelector('[data-hearts]');
  const scoreEl = root.querySelector('[data-score]');
  const streakEl = root.querySelector('[data-streak]');
  const tierPillEl = root.querySelector('[data-tier-pill]');
  const timerSecEl = root.querySelector('[data-timer-sec]');
  const timerFillEl = root.querySelector('[data-timer-fill]');
  const replayBtn = root.querySelector('[data-action="replay"]');
  const overlayEl = root.querySelector('[data-overlay]');
  const promptEl = root.querySelector('[data-prompt]');
  const choicesEl = root.querySelector('[data-choices]');
  const muteBtn = root.querySelector('[data-action="mute"]');

  function paintHearts() {
    heartsEl.innerHTML = '';
    for (let i = 0; i < BASE_MAX_HEARTS; i += 1) {
      const c = document.createElement('canvas');
      c.width = 22;
      c.height = 20;
      c.className = 'pixel-canvas';
      renderHeartCanvas(c, i < runState.baseHearts ? 'full' : 'empty', shimmerTick * 0.35);
      const span = document.createElement('span');
      span.className = 'heart-icon';
      span.appendChild(c);
      heartsEl.appendChild(span);
    }
    for (let i = 0; i < runState.bonusHearts; i += 1) {
      const c = document.createElement('canvas');
      c.width = 22;
      c.height = 20;
      c.className = 'pixel-canvas';
      renderHeartCanvas(c, 'bonus', (shimmerTick + i * 3) * 0.35);
      const span = document.createElement('span');
      span.className = 'heart-icon heart-icon--bonus';
      span.appendChild(c);
      heartsEl.appendChild(span);
    }
  }

  function syncTimerBarOnly() {
    const enc = runState.activeEncounter;
    if (!enc) return;
    const pct = Math.max(0, Math.min(100, (enc.timerRemainingSec / enc.timerMaxSec) * 100));
    timerFillEl.style.width = `${pct}%`;
    timerSecEl.textContent = `${Math.ceil(enc.timerRemainingSec)}s`;
    const urgent = pct <= 30;
    const warn = pct > 30 && pct <= 55;
    timerFillEl.className = `timer-bar-fill ${
      urgent ? 'timer-bar-fill--urgent' : warn ? 'timer-bar-fill--warn' : 'timer-bar-fill--safe'
    }`;
    timerSecEl.className = urgent
      ? 'timer-sec-readout timer-sec-readout--urgent'
      : 'timer-sec-readout';
  }

  function syncHudAndChoices() {
    paintHearts();
    scoreEl.textContent = String(runState.score);
    if (runState.streak >= 2) {
      streakEl.style.display = 'inline-block';
      streakEl.textContent = `${runState.streak}x`;
    } else {
      streakEl.style.display = 'none';
    }

    const enc = runState.activeEncounter;
    if (enc) {
      const meta = getTierBadgeMeta(enc.tier);
      tierPillEl.className = meta.cls;
      tierPillEl.textContent = meta.label;
      syncTimerBarOnly();
    } else {
      tierPillEl.className = 'tier-pill tier-pill--walk';
      tierPillEl.textContent =
        runState.phase === 'heart_pickup'
          ? 'SHRINE BLESSING'
          : runState.phase === 'stage_clear'
            ? 'STAGE CLEAR!'
            : runState.phase === 'stage_defeat'
              ? 'DEFEATED'
              : 'MARCHING ONWARD...';
      timerSecEl.className = 'timer-sec-readout';
      timerSecEl.textContent = `${runState.defeatedCombatEncounters}/${runState.totalCombatEncounters}`;
      timerFillEl.className = 'timer-bar-fill timer-bar-fill--safe';
      timerFillEl.style.width = `${Math.round(getQuestProgressRatio(runState) * 100)}%`;
    }

    replayBtn.style.display =
      enc && (runState.phase === 'combat' || runState.phase === 'slowmo_entry')
        ? 'inline-flex'
        : 'none';

    // Prompt strip
    if (feedbackBanner) {
      promptEl.className = `quest-prompt-strip quest-prompt-strip--${feedbackBanner.tone}`;
      promptEl.textContent = feedbackBanner.text;
    } else if (enc) {
      promptEl.className = 'quest-prompt-strip';
      promptEl.textContent =
        enc.kind === 'boss'
          ? 'Boss Sentence: Pick the matching English meaning!'
          : enc.kind === 'miniboss'
            ? 'Mini-Boss Word: Pick the matching word!'
            : `Match the spoken sound for 「${enc.displayGlyph}」`;
    } else {
      promptEl.className = 'quest-prompt-strip';
      promptEl.textContent = `${
        runState.skin === 'ninja' ? 'Ninja' : 'Samurai'
      } advancing across ${level.name}...`;
    }

    // 3 large thumb-friendly phonetic buttons
    const interactive = runState.phase === 'combat' && Boolean(enc);
    if (enc) {
      choicesEl.innerHTML = enc.choices
        .map((choice, idx) => {
          const isSelected = runState.lastChoiceId === choice.id;
          const showCorrect = runState.phase === 'slash_resolve' && choice.isCorrect;
          const showWrong =
            (runState.phase === 'hurt_resolve' || runState.phase === 'stage_defeat') &&
            isSelected &&
            !choice.isCorrect;
          return `
            <button
              type="button"
              class="answer-btn ${
                showCorrect
                  ? 'answer-btn--correct'
                  : showWrong
                    ? 'answer-btn--wrong'
                    : ''
              }"
              data-choice-id="${esc(choice.id)}"
              ${!interactive ? 'disabled' : ''}
            >
              <span class="answer-btn-key">${idx + 1}</span>
              <span class="answer-btn-content">
                <span class="answer-btn-label">${esc(choice.label)}</span>
                <span class="answer-btn-hint">${esc(choice.hint)}</span>
              </span>
            </button>
          `;
        })
        .join('');
    } else {
      choicesEl.innerHTML = `
        <div class="choices-standby pixel-panel">
          <div class="standby-pulse">⚔</div>
          <div class="standby-text">${
            runState.phase === 'heart_pickup'
              ? 'Shrine Spirit Heart Blessing!'
              : runState.phase === 'stage_clear'
                ? 'Victory! All encounters cleared!'
                : 'Watch the road — next character approaching...'
          }</div>
        </div>
      `;
    }

    // Terminal stage clear / defeat modal
    const isTerminal =
      runState.phase === 'stage_clear' || runState.phase === 'stage_defeat';
    if (isTerminal) {
      if (!finishedSoundPlayed) {
        finishedSoundPlayed = true;
        audioEngine.setSlowMoTempo(false);
        audioEngine.stopBgm();
        if (runState.phase === 'stage_clear') {
          audioEngine.playStageClear();
        } else {
          audioEngine.stopAllSpeech();
          audioEngine.playStageDefeat();
        }
      }
      const win = runState.phase === 'stage_clear';
      const collectedHtml =
        win && runState.collectedWordIds.length > 0
          ? `<div class="quest-reward-box">
               <span class="reward-tag">DOJO COLLECTIBLE UNLOCKED</span>
               ${runState.collectedWordIds
                 .map((wid) => {
                   const w = MINI_BOSS_MAP[wid];
                   return w
                     ? `<div class="reward-word"><strong>${esc(w.word)}</strong> (${esc(
                         w.romaji,
                       )}) — ${esc(w.english)}</div>`
                     : '';
                 })
                 .join('')}
             </div>`
          : '';
      const bonusHtml =
        win && runState.bonusHeartsEarned > 0
          ? `<div class="quest-reward-box quest-reward-box--bonus">
               +${runState.bonusHeartsEarned} Persistent Bonus Heart carries into your next level!
             </div>`
          : '';

      overlayEl.style.display = 'flex';
      overlayEl.innerHTML = `
        <div class="quest-result-card pixel-panel">
          <div class="quest-result-banner ${
            win ? 'quest-result-banner--win' : 'quest-result-banner--lose'
          }">
            ${win ? 'STAGE CLEARED!' : 'OUT OF HEARTS!'}
          </div>
          <p class="quest-result-subtitle">
            ${
              win
                ? `${esc(level.name)} conquered as ${
                    runState.skin === 'ninja' ? 'Ninja' : 'Samurai'
                  }!`
                : 'All hearts lost. Base hearts reset to 3 on your next attempt!'
            }
          </p>
          <div class="quest-result-grid">
            <div class="quest-result-stat"><span class="stat-k">SCORE</span><span class="stat-v">${runState.score}</span></div>
            <div class="quest-result-stat"><span class="stat-k">HEARTS LEFT</span><span class="stat-v">${getTotalHearts(runState)}</span></div>
            <div class="quest-result-stat"><span class="stat-k">BEST STREAK</span><span class="stat-v">${runState.bestStreak}x</span></div>
            <div class="quest-result-stat"><span class="stat-k">BONUS ♥</span><span class="stat-v">${runState.bonusHearts}</span></div>
          </div>
          ${collectedHtml}
          ${bonusHtml}
          <button type="button" class="pixel-btn pixel-btn--primary pixel-btn--lg" data-action="finish-quest">
            ${win ? 'CLAIM REWARDS & RETURN' : 'RETURN TO STAGE SELECT'}
          </button>
        </div>
      `;
    } else {
      overlayEl.style.display = 'none';
    }
  }

  function handleChoice(choiceId) {
    audioEngine.unlock();
    if (runState.phase !== 'combat' || !runState.activeEncounter) return;
    const encounter = runState.activeEncounter;
    const result = submitAnswer(runState, choiceId);
    phaseTimer = 0;
    runState = result.state;

    if (result.wasCorrect) {
      audioEngine.setSlowMoTempo(false);
      audioEngine.playSlash(runState.skin);
      audioEngine.playDefeatEcho(encounter.speechText);
      triggerSlashFx(fx, {
        skin: runState.skin,
        glyph: encounter.displayGlyph,
        romaji: encounter.answerRomaji,
        phoneticHint: encounter.answerHint,
        subLabel: encounter.subLabel,
        kind: encounter.kind,
        tier: encounter.tier,
        bannerText: result.collectedWordId
          ? 'WORD COLLECTED!'
          : result.defeatedBossId
            ? 'BOSS VANQUISHED!'
            : undefined,
      });

      if (result.collectedWordId) {
        const w = MINI_BOSS_MAP[result.collectedWordId];
        feedbackBanner = {
          text: w
            ? `Mini-Boss sliced! "${w.word}" (${w.english}) added to Dojo!`
            : 'Mini-Boss defeated! Word added to Dojo!',
          tone: 'bonus',
        };
      } else if (result.defeatedBossId) {
        const b = STAGE_BOSS_MAP[result.defeatedBossId];
        feedbackBanner = {
          text: b
            ? `${b.bossName} vanquished! "${b.english}"`
            : 'Stage Boss vanquished!',
          tone: 'bonus',
        };
      } else {
        feedbackBanner = {
          text: `Clean slice! ${encounter.displayGlyph} = ${encounter.answerRomaji} (${encounter.answerHint})`,
          tone: 'ok',
        };
      }
    } else {
      audioEngine.setSlowMoTempo(false);
      audioEngine.playHurt();
      triggerHurtFx(fx, '-1 HEART');
      feedbackBanner = {
        text: result.defeatedStage
          ? 'Out of hearts! Returning to Stage Select...'
          : 'Missed! Lost 1 heart — listen closely and strike again!',
        tone: 'err',
      };
    }

    syncHudAndChoices();
  }

  root.addEventListener('click', (ev) => {
    const choiceBtn = ev.target.closest('[data-choice-id]');
    if (choiceBtn && !choiceBtn.disabled) {
      handleChoice(choiceBtn.getAttribute('data-choice-id'));
      return;
    }
    const actionBtn = ev.target.closest('[data-action]');
    if (!actionBtn) return;
    const action = actionBtn.getAttribute('data-action');
    audioEngine.unlock();

    if (action === 'retreat') {
      audioEngine.playUiTap();
      audioEngine.stopAllSpeech();
      onRetreatToMap();
    } else if (action === 'mute') {
      onToggleMute();
      muteBtn.innerHTML = audioEngine.isMuted() ? iconSoundOff(20) : iconSoundOn(20);
    } else if (action === 'replay') {
      if (runState.activeEncounter) {
        audioEngine.speakJapanese(runState.activeEncounter.speechText, {
          rate: runState.activeEncounter.kind === 'boss' ? 0.84 : 0.9,
        });
      }
    } else if (action === 'finish-quest') {
      audioEngine.playUiTap();
      onFinishQuest(runState);
    }
  });

  function frame(nowTs) {
    const dt = Math.min(0.05, Math.max(0.001, (nowTs - lastTs) / 1000));
    lastTs = nowTs;

    if (runState.phase === 'walking') {
      phaseTimer += dt;
      if (phaseTimer >= WALK_DURATION_SEC) {
        phaseTimer = 0;
        runState = enterNextEvent(runState);

        if (runState.phase === 'slowmo_entry' && runState.activeEncounter) {
          audioEngine.playSlowMoEntry();
          audioEngine.setSlowMoTempo(true);
          if (spokenForCursor !== runState.cursor) {
            spokenForCursor = runState.cursor;
            audioEngine.speakJapanese(runState.activeEncounter.speechText, {
              rate: runState.activeEncounter.kind === 'boss' ? 0.86 : 0.92,
            });
          }
          feedbackBanner = null;
        } else if (runState.phase === 'heart_pickup') {
          const pickupRes = collectHeartPickup(runState);
          runState = pickupRes.state;
          audioEngine.playHeartPickup();
          triggerHeartPickupFx(fx, {
            isBonus: pickupRes.gainedBonus,
            collected: false,
            label: pickupRes.gainedBonus
              ? '+1 BONUS HEART!'
              : pickupRes.healedBase
                ? '+1 HEART RECOVERED!'
                : 'FULL HEARTS!',
          });
          feedbackBanner = {
            text: pickupRes.gainedBonus
              ? 'Shrine Spirit granted +1 Persistent Bonus Heart!'
              : pickupRes.healedBase
                ? 'Shrine Spirit restored +1 Heart!'
                : 'Hearts already full — onward!',
            tone: 'bonus',
          };
        }
        syncHudAndChoices();
      }
    } else if (runState.phase === 'slowmo_entry') {
      phaseTimer += dt;
      if (phaseTimer >= SLOWMO_DURATION_SEC) {
        phaseTimer = 0;
        runState = startCombatPhase(runState);
        syncHudAndChoices();
      }
    } else if (runState.phase === 'combat') {
      const tickRes = tickCombatTimer(runState, dt);
      runState = tickRes.state;
      if (tickRes.timedOut) {
        phaseTimer = 0;
        audioEngine.setSlowMoTempo(false);
        audioEngine.playHurt();
        triggerHurtFx(fx, 'TIME UP! -1 HEART');
        feedbackBanner = {
          text: 'Time expired! Lost 1 heart.',
          tone: 'err',
        };
        syncHudAndChoices();
      } else {
        syncTimerBarOnly();
      }
    } else if (runState.phase === 'slash_resolve') {
      phaseTimer += dt;
      if (phaseTimer >= SLASH_RESOLVE_DURATION_SEC) {
        phaseTimer = 0;
        runState = resumeWalkingAfterResolution(runState);
        syncHudAndChoices();
      }
    } else if (runState.phase === 'hurt_resolve') {
      phaseTimer += dt;
      if (phaseTimer >= HURT_RESOLVE_DURATION_SEC) {
        phaseTimer = 0;
        runState = resumeWalkingAfterResolution(runState);
        if (runState.phase === 'combat' && runState.activeEncounter) {
          audioEngine.setSlowMoTempo(true);
          audioEngine.speakJapanese(runState.activeEncounter.speechText, {
            rate: runState.activeEncounter.kind === 'boss' ? 0.86 : 0.92,
          });
        }
        syncHudAndChoices();
      }
    } else if (runState.phase === 'heart_pickup') {
      phaseTimer += dt;
      if (phaseTimer >= HEART_PICKUP_DURATION_SEC) {
        phaseTimer = 0;
        runState = resumeWalkingAfterResolution(runState);
        feedbackBanner = null;
        syncHudAndChoices();
      }
    }

    stepVisualFx(fx, dt, runState.phase, runState.level.biome);
    const ctx = canvasEl.getContext('2d');
    if (ctx) {
      renderQuestScene(
        ctx,
        VIRTUAL_W,
        VIRTUAL_H,
        {
          biome: runState.level.biome,
          skin: runState.skin,
          phase: runState.phase,
          encounter: runState.activeEncounter,
          fx,
          stageProgress: getQuestProgressRatio(runState),
          heartPickupIsBonus: runState.lastOutcome === 'bonus_heart',
        },
        nowTs / 1000,
      );
    }

    rafId = window.requestAnimationFrame(frame);
  }

  syncHudAndChoices();
  shimmerId = window.setInterval(() => {
    shimmerTick = (shimmerTick + 1) % 1000;
    paintHearts();
  }, 240);
  rafId = window.requestAnimationFrame(frame);

  return () => {
    window.cancelAnimationFrame(rafId);
    window.clearInterval(shimmerId);
    audioEngine.setSlowMoTempo(false);
    audioEngine.stopAllSpeech();
    audioEngine.stopBgm();
    root.remove();
  };
}
