import { drawDojoBackdrop, drawPlayerCharacter } from './sprites.js';
import {
  CHARACTERS,
  CHARACTER_MAP,
  MINI_BOSS_WORDS,
  getNextUnlockableChars,
} from './curriculum.js';
import { audioEngine } from './audio.js';
import { iconBack, iconSoundOff, iconSoundOn } from './icons.js';
import {
  MAX_LEITNER_BOX,
  buildReviewSession,
  buildUnlockSession,
  buildWordChoices,
  buildWordReviewDeck,
  createInitialMastery,
  getDojoMasterySummary,
  getMasteryTierLabel,
  recordDojoReview,
} from './dojoSrs.js';

const UNLOCK_BATCH_SIZE = 3;

function esc(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function renderStars(box) {
  const clamped = Math.max(0, Math.min(MAX_LEITNER_BOX, Math.floor(box)));
  let html = '<span class="star-row">';
  for (let i = 0; i < MAX_LEITNER_BOX; i += 1) {
    html += `<span class="${i < clamped ? 'star-pip--filled' : 'star-pip--empty'}">★</span>`;
  }
  html += '</span>';
  return html;
}

export function mountDojoScreen(container, props) {
  const {
    getProgress,
    onUpdateMastery,
    onUnlockCharacters,
    onBackToMap,
    onToggleMute,
  } = props;

  let activeTab = 'unlock'; // 'unlock' | 'review' | 'archive'
  let archiveFilter = 'all'; // 'all' | 'hiragana' | 'katakana' | 'kanji' | 'words'
  let inspectedCharId = null;
  let heroPose = 'idle';
  let poseTimeout = 0;

  // Active drill state for Unlock or Review sessions
  let drill = null; // { kind: 'unlock'|'review', steps, index, charIds, correctCount, feedback }
  let wordQuiz = null; // { deck, index, choices, selectedId, correctCount, finished }

  let rafId = 0;

  audioEngine.unlock();
  audioEngine.startBgm('dojo');

  const root = document.createElement('div');
  root.className = 'kickana-screen dojo-screen screen-fade-in';
  container.appendChild(root);

  function flashHeroPose(pose) {
    heroPose = pose;
    window.clearTimeout(poseTimeout);
    poseTimeout = window.setTimeout(() => {
      heroPose = 'idle';
    }, 900);
  }

  function startUnlockDrill() {
    const progress = getProgress();
    const batch = getNextUnlockableChars(progress.unlockedCharacterIds, UNLOCK_BATCH_SIZE);
    if (batch.length === 0) return;
    const steps = buildUnlockSession(batch, CHARACTERS);
    drill = {
      kind: 'unlock',
      steps,
      index: 0,
      charIds: batch.map((c) => c.id),
      correctCount: 0,
      feedback: null,
      finished: false,
    };
    if (steps[0]) {
      audioEngine.speakJapanese(steps[0].char.speechText, { rate: 0.88 });
    }
    render();
  }

  function startReviewDrill() {
    const progress = getProgress();
    const unlockedSet = new Set(progress.unlockedCharacterIds);
    const unlockedChars = CHARACTERS.filter((c) => unlockedSet.has(c.id));
    const steps = buildReviewSession(unlockedChars, progress.mastery, CHARACTERS, 8);
    if (steps.length === 0) return;
    drill = {
      kind: 'review',
      steps,
      index: 0,
      charIds: [],
      correctCount: 0,
      feedback: null,
      finished: false,
    };
    if (steps[0]) {
      audioEngine.speakJapanese(steps[0].char.speechText, { rate: 0.9 });
    }
    render();
  }

  function startWordQuiz() {
    const progress = getProgress();
    const collectedSet = new Set(progress.collectedWordIds);
    const collected = MINI_BOSS_WORDS.filter((w) => collectedSet.has(w.id));
    if (collected.length === 0) return;
    const deck = buildWordReviewDeck(collected);
    wordQuiz = {
      deck,
      index: 0,
      choices: buildWordChoices(deck[0]),
      selectedId: null,
      correctCount: 0,
      finished: false,
    };
    audioEngine.speakJapanese(deck[0].speechText, { rate: 0.88 });
    render();
  }

  function renderDrillBody() {
    if (drill.finished) {
      const unlockedList = drill.charIds
        .map((id) => CHARACTER_MAP[id])
        .filter(Boolean);
      return `
        <div class="dojo-card pixel-scroll-card dojo-celebrate">
          <div class="dojo-badge font-pixel">${
            drill.kind === 'unlock' ? 'CHARACTERS UNLOCKED!' : 'SRS REVIEW COMPLETE!'
          }</div>
          <p class="dojo-sub">
            ${
              drill.kind === 'unlock'
                ? 'These characters are now synced to Quest Mode & your Scroll Archive!'
                : `You mastered ${drill.correctCount} of ${drill.steps.length} active recall drills.`
            }
          </p>
          ${
            unlockedList.length > 0
              ? `<div class="unlock-batch-preview">
                  ${unlockedList
                    .map(
                      (c) => `
                      <div class="unlock-batch-chip">
                        <span class="unlock-batch-chip__glyph">${esc(c.glyph)}</span>
                        <span class="unlock-batch-chip__romaji">${esc(c.romaji)}</span>
                      </div>`,
                    )
                    .join('')}
                </div>`
              : ''
          }
          <button type="button" class="pixel-btn pixel-btn--primary pixel-btn--lg" data-action="close-drill">
            RETURN TO DOJO HUB
          </button>
        </div>
      `;
    }

    const step = drill.steps[drill.index];
    const ch = step.char;
    const progressText = `STEP ${drill.index + 1} / ${drill.steps.length}`;

    if (step.mode === 'study_card') {
      return `
        <div class="dojo-card pixel-scroll-card">
          <div class="dojo-card-top">
            <span class="dojo-badge font-pixel">STUDY CARD · ${esc(ch.script.toUpperCase())}</span>
            <span class="dojo-step-count font-pixel">${progressText}</span>
          </div>
          <div class="study-glyph-hero">
            <span class="study-glyph">${esc(ch.glyph)}</span>
            <div class="study-reading">
              <span class="study-romaji">${esc(ch.romaji)}${
                ch.meaning ? ` — ${esc(ch.meaning)}` : ''
              }</span>
              <span class="study-hint">${esc(ch.phoneticHint)}</span>
            </div>
          </div>
          <button type="button" class="pixel-btn pixel-btn--cyan pixel-btn--sm" data-action="hear-step">
            🔊 HEAR PRONUNCIATION
          </button>
          <div class="study-mnemonic-box">
            <strong>Memory Hook:</strong> ${esc(ch.mnemonic)}
          </div>
          <div class="study-stroke-box">
            <strong>Shape Clue:</strong> ${esc(ch.strokeHint)}
          </div>
          <button type="button" class="pixel-btn pixel-btn--primary pixel-btn--lg" data-action="next-step">
            GOT IT — TEST ME NEXT ▶
          </button>
        </div>
      `;
    }

    const isAudio = step.mode === 'audio_recall';
    return `
      <div class="dojo-card pixel-panel">
        <div class="dojo-card-top">
          <span class="dojo-badge font-pixel">${
            isAudio ? 'LISTENING RECALL' : 'VISUAL RECALL'
          }</span>
          <span class="dojo-step-count font-pixel">${progressText}</span>
        </div>

        <div class="recall-prompt-box">
          ${
            isAudio
              ? `<button type="button" class="pixel-btn pixel-btn--gold pixel-btn--lg" data-action="hear-step">
                   🔊 TAP TO HEAR SYLLABLE
                 </button>
                 <p class="recall-sub">Which character matches the spoken sound?</p>`
              : `<div class="recall-big-glyph">${esc(ch.glyph)}</div>
                 <button type="button" class="pixel-btn pixel-btn--ghost pixel-btn--sm" data-action="hear-step">🔊 Hear Hint</button>`
          }
        </div>

        <div class="choices-stack">
          ${step.choices
            .map((opt, idx) => {
              const fb = drill.feedback;
              const isSelected = fb && fb.choiceId === opt.id;
              const cls =
                fb && opt.isCorrect
                  ? 'answer-btn--correct'
                  : fb && isSelected && !opt.isCorrect
                    ? 'answer-btn--wrong'
                    : '';
              return `
                <button type="button" class="answer-btn ${cls}" data-drill-choice="${esc(opt.id)}" ${
                  fb ? 'disabled' : ''
                }>
                  <span class="answer-btn-key">${idx + 1}</span>
                  <span class="answer-btn-content">
                    <span class="answer-btn-label">${esc(opt.label)}</span>
                    <span class="answer-btn-hint">${esc(opt.hint)}</span>
                  </span>
                </button>
              `;
            })
            .join('')}
        </div>

        ${
          drill.feedback
            ? `<div class="dojo-feedback-bar ${
                drill.feedback.ok ? 'dojo-feedback-bar--ok' : 'dojo-feedback-bar--err'
              }">
                <span>${esc(drill.feedback.message)}</span>
                <button type="button" class="pixel-btn pixel-btn--gold pixel-btn--sm" data-action="next-step">
                  NEXT ▶
                </button>
              </div>`
            : ''
        }
      </div>
    `;
  }

  function renderWordQuizBody() {
    if (wordQuiz.finished) {
      return `
        <div class="dojo-card pixel-scroll-card dojo-celebrate">
          <div class="dojo-badge font-pixel">WORD DRILL COMPLETE!</div>
          <p class="dojo-sub">Score: ${wordQuiz.correctCount} / ${wordQuiz.deck.length} Mini-Boss words recalled!</p>
          <button type="button" class="pixel-btn pixel-btn--primary pixel-btn--lg" data-action="close-word-quiz">
            BACK TO SCROLL ARCHIVE
          </button>
        </div>
      `;
    }

    const w = wordQuiz.deck[wordQuiz.index];
    return `
      <div class="dojo-card pixel-panel">
        <div class="dojo-card-top">
          <span class="dojo-badge font-pixel">MINI-BOSS WORD QUIZ</span>
          <span class="dojo-step-count font-pixel">${wordQuiz.index + 1} / ${wordQuiz.deck.length}</span>
        </div>
        <div class="recall-prompt-box">
          <div class="recall-big-glyph recall-big-glyph--word">${esc(w.word)}</div>
          <button type="button" class="pixel-btn pixel-btn--ghost pixel-btn--sm" data-action="hear-word">🔊 Hear Word</button>
        </div>
        <div class="choices-stack">
          ${wordQuiz.choices
            .map((opt, idx) => {
              const sel = wordQuiz.selectedId === opt.id;
              const cls =
                wordQuiz.selectedId && opt.isCorrect
                  ? 'answer-btn--correct'
                  : wordQuiz.selectedId && sel && !opt.isCorrect
                    ? 'answer-btn--wrong'
                    : '';
              return `
                <button type="button" class="answer-btn ${cls}" data-word-choice="${esc(opt.id)}" ${
                  wordQuiz.selectedId ? 'disabled' : ''
                }>
                  <span class="answer-btn-key">${idx + 1}</span>
                  <span class="answer-btn-content">
                    <span class="answer-btn-label">${esc(opt.label)}</span>
                    <span class="answer-btn-hint">${esc(opt.hint)}</span>
                  </span>
                </button>
              `;
            })
            .join('')}
        </div>
        ${
          wordQuiz.selectedId
            ? `<button type="button" class="pixel-btn pixel-btn--gold pixel-btn--lg" data-action="next-word">NEXT WORD ▶</button>`
            : ''
        }
      </div>
    `;
  }

  function render() {
    const progress = getProgress();
    const unlockedSet = new Set(progress.unlockedCharacterIds);
    const unlockedChars = CHARACTERS.filter((c) => unlockedSet.has(c.id));
    const nextBatch = getNextUnlockableChars(
      progress.unlockedCharacterIds,
      UNLOCK_BATCH_SIZE,
    );
    const summary = getDojoMasterySummary(unlockedChars, progress.mastery);
    const collectedSet = new Set(progress.collectedWordIds);
    const collectedWords = MINI_BOSS_WORDS.filter((w) => collectedSet.has(w.id));

    let bodyHtml = '';

    if (drill) {
      bodyHtml = renderDrillBody();
    } else if (wordQuiz) {
      bodyHtml = renderWordQuizBody();
    } else if (activeTab === 'unlock') {
      bodyHtml = `
        <div class="dojo-card pixel-scroll-card">
          <div class="dojo-badge font-pixel">LEARN & UNLOCK</div>
          <h2 class="dojo-heading">Structured Dojo Lesson</h2>
          <p class="dojo-sub">
            Study visual memory hooks, hear authentic pronunciation, and pass active recall before facing new characters under Quest Mode's timer!
          </p>
          ${
            nextBatch.length > 0
              ? `
                <div class="unlock-batch-preview">
                  ${nextBatch
                    .map(
                      (c) => `
                      <div class="unlock-batch-chip">
                        <span class="unlock-batch-chip__glyph">${esc(c.glyph)}</span>
                        <span class="unlock-batch-chip__romaji">${esc(c.romaji)}</span>
                      </div>`,
                    )
                    .join('')}
                </div>
                <button type="button" class="pixel-btn pixel-btn--primary pixel-btn--lg" data-action="start-unlock">
                  ⛩ BEGIN 3-CHARACTER LESSON
                </button>
              `
              : `<p class="dojo-sub"><strong>All 55 characters unlocked!</strong> Head to SRS Review or Quest Mode to reach True Mastered rank!</p>`
          }
        </div>
      `;
    } else if (activeTab === 'review') {
      bodyHtml = `
        <div class="dojo-card pixel-panel">
          <div class="dojo-badge font-pixel">SPACED REPETITION (SRS)</div>
          <div class="dojo-stats-grid">
            <div class="dojo-stat-box"><span class="stat-k">UNLOCKED</span><span class="stat-v">${unlockedChars.length}</span></div>
            <div class="dojo-stat-box"><span class="stat-k">DUE NOW</span><span class="stat-v">${summary.dueCount}</span></div>
            <div class="dojo-stat-box"><span class="stat-k">TRUE MASTERED</span><span class="stat-v">${summary.masteredCount}</span></div>
          </div>
          <p class="dojo-sub">
            Reach Box 4–5 (<strong>True Mastered</strong>) to unlock blazing 10-second master challenges in Quest Mode!
          </p>
          <button type="button" class="pixel-btn pixel-btn--gold pixel-btn--lg" data-action="start-review">
            ⚔ START SRS DRILL (${Math.min(8, unlockedChars.length)} CARDS)
          </button>
        </div>
      `;
    } else {
      // Scroll Archive
      const inspected = inspectedCharId ? CHARACTER_MAP[inspectedCharId] : null;
      const filteredChars = CHARACTERS.filter((c) =>
        archiveFilter === 'all' ? true : c.script === archiveFilter,
      );

      bodyHtml = `
        <div class="archive-filters">
          ${[
            ['all', 'All (55)'],
            ['hiragana', 'Hiragana'],
            ['katakana', 'Katakana'],
            ['kanji', 'Kanji'],
            ['words', `Words (${collectedWords.length})`],
          ]
            .map(
              ([k, lbl]) => `
              <button type="button" class="archive-filter-btn ${
                archiveFilter === k ? 'archive-filter-btn--active' : ''
              }" data-filter="${k}">${lbl}</button>`,
            )
            .join('')}
        </div>

        ${
          archiveFilter === 'words'
            ? `
              <div class="word-scroll-list">
                ${
                  collectedWords.length > 0
                    ? `<button type="button" class="pixel-btn pixel-btn--primary pixel-btn--lg" data-action="start-word-quiz">⚔ PRACTICE COLLECTED WORDS</button>`
                    : ''
                }
                ${MINI_BOSS_WORDS.map((w) => {
                  const owned = collectedSet.has(w.id);
                  if (!owned) {
                    return `
                      <div class="word-scroll-item word-scroll-item--locked">
                        <div class="word-scroll-item__main">
                          <strong>🔒 World ${w.worldIndex} Mini-Boss Word</strong>
                          <span>Defeat World ${w.worldIndex}-2 Mini-Boss in Quest Mode to collect!</span>
                        </div>
                      </div>
                    `;
                  }
                  return `
                    <div class="word-scroll-item pixel-scroll-card">
                      <div class="word-scroll-item__main">
                        <div class="word-scroll-item__jp">
                          <span class="word-scroll-item__word">${esc(w.word)}</span>
                          ${
                            w.kanjiForm
                              ? `<span class="word-scroll-item__kanji">(${esc(w.kanjiForm)})</span>`
                              : ''
                          }
                        </div>
                        <div class="word-scroll-item__en">${esc(w.english)}</div>
                        <div class="word-scroll-item__phonetic">${esc(w.romaji)} · ${esc(w.phoneticHint)}</div>
                      </div>
                      <button type="button" class="pixel-btn pixel-btn--cyan pixel-btn--sm" data-speak="${esc(w.speechText)}">🔊</button>
                    </div>
                  `;
                }).join('')}
              </div>
            `
            : `
              ${
                inspected
                  ? `
                    <div class="dojo-card pixel-scroll-card archive-inspect-card">
                      <div class="study-glyph-hero">
                        <span class="study-glyph">${esc(inspected.glyph)}</span>
                        <div class="study-reading">
                          <span class="study-romaji">${esc(inspected.romaji)}${
                            inspected.meaning ? ` — ${esc(inspected.meaning)}` : ''
                          }</span>
                          <span class="study-hint">${esc(inspected.phoneticHint)}</span>
                          <span>${renderStars((progress.mastery[inspected.id] || {}).box || 0)} · ${esc(
                            getMasteryTierLabel((progress.mastery[inspected.id] || {}).box || 0).label,
                          )}</span>
                        </div>
                      </div>
                      <div class="study-mnemonic-box">${esc(inspected.mnemonic)}</div>
                      <div class="save-btn-row">
                        <button type="button" class="pixel-btn pixel-btn--cyan pixel-btn--sm" data-speak="${esc(inspected.speechText)}">🔊 HEAR</button>
                        <button type="button" class="pixel-btn pixel-btn--ghost pixel-btn--sm" data-action="close-inspect">CLOSE</button>
                      </div>
                    </div>
                  `
                  : ''
              }
              <div class="archive-char-grid">
                ${filteredChars
                  .map((c) => {
                    const unlocked = unlockedSet.has(c.id);
                    const box = (progress.mastery[c.id] || {}).box || 0;
                    return `
                      <button
                        type="button"
                        class="archive-char-tile ${unlocked ? '' : 'is-locked'} ${
                          box >= 4 ? 'is-mastered' : ''
                        } ${inspectedCharId === c.id ? 'is-selected' : ''}"
                        data-inspect-char="${c.id}"
                        ${!unlocked ? 'disabled' : ''}
                      >
                        <span class="archive-char-tile__glyph">${esc(c.glyph)}</span>
                        <span class="archive-char-tile__romaji">${unlocked ? esc(c.romaji) : '🔒'}</span>
                        <span class="archive-char-tile__stars">${'★'.repeat(box)}</span>
                      </button>
                    `;
                  })
                  .join('')}
              </div>
            `
        }
      `;
    }

    root.innerHTML = `
      <header class="dojo-topbar pixel-panel">
        <button type="button" class="pixel-btn pixel-btn--sm pixel-btn--ghost" data-action="back">
          ${iconBack(15)}<span>MENU</span>
        </button>
        <div class="dojo-title-wrap">
          <span class="font-pixel dojo-title">TRAINING DOJO</span>
          <span class="font-dot-jp dojo-jp">道場</span>
        </div>
        <button type="button" class="pixel-btn pixel-btn--icon pixel-btn--ghost" data-action="mute" aria-label="${progress.audioMuted ? 'Unmute audio' : 'Mute audio'}">
          ${progress.audioMuted ? iconSoundOff(20) : iconSoundOn(20)}
        </button>
      </header>

      <section class="dojo-banner pixel-panel">
        <canvas width="360" height="120" class="pixel-canvas dojo-canvas" data-dojo-canvas></canvas>
      </section>

      <nav class="dojo-tabs">
        <button type="button" class="dojo-tab ${
          activeTab === 'unlock' ? 'dojo-tab--active' : ''
        }" data-tab="unlock">UNLOCK</button>
        <button type="button" class="dojo-tab ${
          activeTab === 'review' ? 'dojo-tab--active' : ''
        }" data-tab="review">REVIEW (${summary.dueCount})</button>
        <button type="button" class="dojo-tab ${
          activeTab === 'archive' ? 'dojo-tab--active' : ''
        }" data-tab="archive">SCROLLS</button>
      </nav>

      <section class="dojo-body">
        ${bodyHtml}
      </section>
    `;
  }

  root.addEventListener('click', (ev) => {
    const tabBtn = ev.target.closest('[data-tab]');
    if (tabBtn) {
      audioEngine.unlock();
      audioEngine.playUiTap();
      activeTab = tabBtn.getAttribute('data-tab');
      drill = null;
      wordQuiz = null;
      render();
      return;
    }

    const filterBtn = ev.target.closest('[data-filter]');
    if (filterBtn) {
      audioEngine.unlock();
      audioEngine.playUiTap();
      archiveFilter = filterBtn.getAttribute('data-filter');
      inspectedCharId = null;
      render();
      return;
    }

    const inspectBtn = ev.target.closest('[data-inspect-char]');
    if (inspectBtn && !inspectBtn.disabled) {
      audioEngine.unlock();
      audioEngine.playUiTap();
      const cid = inspectBtn.getAttribute('data-inspect-char');
      inspectedCharId = cid;
      const ch = CHARACTER_MAP[cid];
      if (ch) audioEngine.speakJapanese(ch.speechText, { rate: 0.9 });
      render();
      return;
    }

    const speakBtn = ev.target.closest('[data-speak]');
    if (speakBtn) {
      audioEngine.unlock();
      audioEngine.speakJapanese(speakBtn.getAttribute('data-speak'), { rate: 0.88 });
      return;
    }

    const drillChoiceBtn = ev.target.closest('[data-drill-choice]');
    if (drillChoiceBtn && drill && !drill.feedback) {
      audioEngine.unlock();
      const choiceId = drillChoiceBtn.getAttribute('data-drill-choice');
      const step = drill.steps[drill.index];
      const picked = step.choices.find((c) => c.id === choiceId);
      const ok = Boolean(picked && picked.isCorrect);
      const progress = getProgress();
      const existing =
        progress.mastery[step.char.id] || createInitialMastery(step.char.id, true);
      const updated = recordDojoReview(existing, ok);

      if (ok) {
        drill.correctCount += 1;
        audioEngine.playSlash(progress.selectedSkin);
        audioEngine.speakJapanese(step.char.speechText, { rate: 0.92 });
        flashHeroPose('victory');
      } else {
        audioEngine.playHurt();
        flashHeroPose('hurt');
      }

      if (drill.kind === 'review') {
        onUpdateMastery(step.char.id, updated, ok ? 25 : 5);
      }

      drill.feedback = {
        choiceId,
        ok,
        message: ok
          ? `Correct! ${step.char.glyph} = ${step.char.romaji} (${step.char.phoneticHint})`
          : `Answer: ${step.char.glyph} = ${step.char.romaji} (${step.char.phoneticHint})`,
      };
      render();
      return;
    }

    const wordChoiceBtn = ev.target.closest('[data-word-choice]');
    if (wordChoiceBtn && wordQuiz && !wordQuiz.selectedId) {
      audioEngine.unlock();
      const cid = wordChoiceBtn.getAttribute('data-word-choice');
      const picked = wordQuiz.choices.find((c) => c.id === cid);
      const ok = Boolean(picked && picked.isCorrect);
      wordQuiz.selectedId = cid;
      if (ok) {
        wordQuiz.correctCount += 1;
        audioEngine.playSlash(getProgress().selectedSkin);
        flashHeroPose('victory');
      } else {
        audioEngine.playHurt();
        flashHeroPose('hurt');
      }
      render();
      return;
    }

    const actionBtn = ev.target.closest('[data-action]');
    if (!actionBtn) return;
    const action = actionBtn.getAttribute('data-action');
    audioEngine.unlock();

    if (action === 'back') {
      audioEngine.playUiTap();
      onBackToMap();
    } else if (action === 'mute') {
      onToggleMute();
      render();
    } else if (action === 'start-unlock') {
      audioEngine.playUiTap();
      startUnlockDrill();
    } else if (action === 'start-review') {
      audioEngine.playUiTap();
      startReviewDrill();
    } else if (action === 'start-word-quiz') {
      audioEngine.playUiTap();
      startWordQuiz();
    } else if (action === 'hear-step' && drill) {
      const step = drill.steps[drill.index];
      if (step) audioEngine.speakJapanese(step.char.speechText, { rate: 0.86 });
    } else if (action === 'hear-word' && wordQuiz) {
      const w = wordQuiz.deck[wordQuiz.index];
      if (w) audioEngine.speakJapanese(w.speechText, { rate: 0.86 });
    } else if (action === 'next-step' && drill) {
      audioEngine.playUiTap();
      drill.index += 1;
      drill.feedback = null;
      if (drill.index >= drill.steps.length) {
        drill.finished = true;
        if (drill.kind === 'unlock') {
          audioEngine.playDojoUnlock();
          flashHeroPose('victory');
          onUnlockCharacters(drill.charIds, 80);
        }
      } else {
        const nextStep = drill.steps[drill.index];
        audioEngine.speakJapanese(nextStep.char.speechText, { rate: 0.9 });
      }
      render();
    } else if (action === 'next-word' && wordQuiz) {
      audioEngine.playUiTap();
      wordQuiz.index += 1;
      wordQuiz.selectedId = null;
      if (wordQuiz.index >= wordQuiz.deck.length) {
        wordQuiz.finished = true;
      } else {
        const w = wordQuiz.deck[wordQuiz.index];
        wordQuiz.choices = buildWordChoices(w);
        audioEngine.speakJapanese(w.speechText, { rate: 0.88 });
      }
      render();
    } else if (action === 'close-drill') {
      audioEngine.playUiTap();
      drill = null;
      render();
    } else if (action === 'close-word-quiz') {
      audioEngine.playUiTap();
      wordQuiz = null;
      render();
    } else if (action === 'close-inspect') {
      inspectedCharId = null;
      render();
    }
  });

  function loop(nowTs) {
    const canvas = root.querySelector('[data-dojo-canvas]');
    if (canvas) {
      const ctx = canvas.getContext('2d');
      if (ctx) {
        const t = nowTs / 1000;
        drawDojoBackdrop(ctx, 360, 120, t);
        const progress = getProgress();
        drawPlayerCharacter(ctx, progress.selectedSkin, heroPose, 152, 46, 3, false);
      }
    }
    rafId = window.requestAnimationFrame(loop);
  }

  render();
  rafId = window.requestAnimationFrame(loop);

  return () => {
    window.cancelAnimationFrame(rafId);
    window.clearTimeout(poseTimeout);
    audioEngine.stopAllSpeech();
    audioEngine.stopBgm();
    root.remove();
  };
}
