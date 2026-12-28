import {
  drawParallaxBiome,
  renderHeartCanvas,
  renderSkinPreviewCanvas,
} from './sprites.js';
import {
  CHARACTER_MAP,
  MINI_BOSS_MAP,
  STAGE_BOSS_MAP,
  WORLDS,
} from './curriculum.js';
import { audioEngine } from './audio.js';
import { isLevelUnlocked } from './questEngine.js';
import { BASE_MAX_HEARTS, DEFAULT_TIMER_CONFIG } from './constants.js';

const TIMER_OPTIONS = [15, 20, 30, 45];
const WORLD_SHORT = {
  'world-1': 'Bamboo',
  'world-2': 'Shrine',
  'world-3': 'Castle',
  'world-4': 'Torii',
};

function getTierBadge(level, standardTimerSec) {
  const scale = standardTimerSec / DEFAULT_TIMER_CONFIG.novice;
  if (level.defaultTier === 'mastered') {
    const sec = Math.max(8, Math.round(DEFAULT_TIMER_CONFIG.mastered * scale));
    return { label: `TRUE MASTERED · ${sec}s`, cls: 'stage-tier-badge--mastered' };
  }
  if (level.defaultTier === 'adept') {
    const sec = Math.max(12, Math.round(DEFAULT_TIMER_CONFIG.adept * scale));
    return { label: `ADEPT · ${sec}s`, cls: 'stage-tier-badge--adept' };
  }
  return { label: `NOVICE · ${standardTimerSec}s`, cls: 'stage-tier-badge--novice' };
}

function getWorldNodePositions(world) {
  const xs = world.levels.map((l) => l.mapX);
  const ys = world.levels.map((l) => l.mapY);
  const minX = Math.min(...xs);
  const maxX = Math.max(...xs);
  const minY = Math.min(...ys);
  const maxY = Math.max(...ys);
  const spanX = Math.max(1, maxX - minX);
  const spanY = Math.max(1, maxY - minY);
  return world.levels.map((level) => ({
    level,
    xPct: Math.round(20 + ((level.mapX - minX) / spanX) * 60),
    yPct: Math.round(37 + ((level.mapY - minY) / spanY) * 43),
  }));
}

function esc(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function mountWorldMapScreen(container, props) {
  const {
    progress,
    dueReviewCount,
    notice,
    onSelectSkin,
    onStartLevel,
    onOpenDojo,
    onOpenSaveModal,
    onToggleMute,
    onChangeTimer,
  } = props;

  const completedSet = new Set(progress.completedLevelIds || []);

  // Pick initial world: first world with an unlocked incomplete level, else world 0
  let selectedWorldIdx = 0;
  for (let i = 0; i < WORLDS.length; i += 1) {
    const hasOpen = WORLDS[i].levels.some(
      (l) => isLevelUnlocked(l, progress.completedLevelIds) && !completedSet.has(l.id),
    );
    if (hasOpen) {
      selectedWorldIdx = i;
      break;
    }
  }
  let selectedLevelId = WORLDS[selectedWorldIdx].levels[0].id;
  for (const lvl of WORLDS[selectedWorldIdx].levels) {
    if (isLevelUnlocked(lvl, progress.completedLevelIds) && !completedSet.has(lvl.id)) {
      selectedLevelId = lvl.id;
      break;
    }
  }

  let rafId = 0;
  let shimmerInterval = 0;
  let animFrame = 0;
  let scrollX = 0;
  let lastTs = performance.now();

  const root = document.createElement('div');
  root.className = 'kickana-screen world-map-screen';
  container.appendChild(root);

  function render() {
    const world = WORLDS[selectedWorldIdx];
    const nodes = getWorldNodePositions(world);
    const selectedLevel =
      world.levels.find((l) => l.id === selectedLevelId) || world.levels[0];
    const selectedUnlocked = isLevelUnlocked(selectedLevel, progress.completedLevelIds);
    const selectedCleared = completedSet.has(selectedLevel.id);
    const tierInfo = getTierBadge(selectedLevel, progress.standardTimerSec);
    const miniBoss = selectedLevel.miniBossId
      ? MINI_BOSS_MAP[selectedLevel.miniBossId]
      : null;
    const stageBoss = selectedLevel.stageBossId
      ? STAGE_BOSS_MAP[selectedLevel.stageBossId]
      : null;

    const svgLines = [];
    for (let i = 0; i < nodes.length - 1; i += 1) {
      const a = nodes[i];
      const b = nodes[i + 1];
      const lit = completedSet.has(a.level.id);
      svgLines.push(
        `<line x1="${a.xPct}" y1="${a.yPct}" x2="${b.xPct}" y2="${b.yPct}" stroke="${
          lit ? '#f4b942' : '#53436e'
        }" stroke-width="3.2" stroke-dasharray="4 3" stroke-linecap="square" />`,
      );
    }

    const totalLevelsCleared = progress.completedLevelIds.length;

    root.innerHTML = `
      <header class="map-topbar pixel-panel">
        <div class="map-topbar-row">
          <div class="brand-crest">
            <span class="brand-title font-pixel">KICKANA</span>
            <span class="brand-jp font-dot-jp">キックかな</span>
          </div>
          <div class="topbar-actions">
            <button type="button" class="pixel-btn pixel-btn--gold pixel-btn--sm" data-action="save-modal">
              💾 SAVE
            </button>
            <button type="button" class="pixel-btn pixel-btn--ghost pixel-btn--sm" data-action="mute" aria-label="Toggle audio">
              ${progress.audioMuted ? '🔇' : '🔊'}
            </button>
          </div>
        </div>

        <div class="map-stats-row">
          <div class="hearts-cluster" data-hearts-cluster></div>
          <div class="map-xp-timer">
            <span class="xp-badge font-pixel">${progress.totalXp} XP</span>
            <button type="button" class="timer-cycle-btn font-pixel" data-action="cycle-timer" title="Tap to change standard combat timer">
              ⏱ ${progress.standardTimerSec}s
            </button>
          </div>
        </div>

        ${
          notice
            ? `<div class="map-notice-banner" role="status">${esc(notice)}</div>`
            : ''
        }
      </header>

      <!-- Samurai / Ninja Skin Toggle right on Level Select -->
      <section class="skin-toggle-bar pixel-panel">
        <div class="skin-preview-wrap">
          <canvas width="54" height="54" class="pixel-canvas skin-preview-canvas" data-skin-canvas></canvas>
          <div class="skin-preview-meta">
            <span class="font-pixel skin-preview-label">HERO SKIN</span>
            <span class="skin-preview-name">${
              progress.selectedSkin === 'ninja' ? 'Shadow Ninja' : 'Wandering Samurai'
            }</span>
          </div>
        </div>
        <div class="skin-btn-group" role="group" aria-label="Choose Hero Skin">
          <button type="button" class="skin-pill ${
            progress.selectedSkin === 'samurai' ? 'skin-pill--active-samurai' : ''
          }" data-skin="samurai">
            ⚔ SAMURAI
          </button>
          <button type="button" class="skin-pill ${
            progress.selectedSkin === 'ninja' ? 'skin-pill--active-ninja' : ''
          }" data-skin="ninja">
            ✦ NINJA
          </button>
        </div>
      </section>

      <!-- 4 Feudal Japan World Tabs -->
      <nav class="world-tabs" aria-label="Feudal Japan Worlds">
        ${WORLDS.map((w, idx) => {
          const clearedInWorld = w.levels.filter((l) => completedSet.has(l.id)).length;
          const worldUnlocked = w.levels.some((l) =>
            isLevelUnlocked(l, progress.completedLevelIds),
          );
          return `
            <button type="button" class="world-tab ${
              idx === selectedWorldIdx ? 'world-tab--active' : ''
            } ${!worldUnlocked ? 'world-tab--locked' : ''}" data-world-idx="${idx}">
              <span class="world-tab-num font-pixel">W${w.index}</span>
              <span class="world-tab-name">${esc(WORLD_SHORT[w.id] || w.name)}</span>
              <span class="world-tab-prog">${clearedInWorld}/${w.levels.length}</span>
            </button>
          `;
        }).join('')}
      </nav>

      <!-- Live 16-Bit Parallax Overworld Map -->
      <section class="world-map-stage pixel-panel">
        <canvas width="360" height="176" class="pixel-canvas world-map-bg" data-map-bg></canvas>
        <div class="world-map-header-overlay">
          <span class="world-banner-title font-pixel">${esc(world.name)}</span>
          <span class="world-banner-jp font-dot-jp">${esc(world.jpName)}</span>
        </div>

        <svg class="world-path-svg" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          ${svgLines.join('')}
        </svg>

        ${nodes
          .map(({ level, xPct, yPct }) => {
            const unlocked = isLevelUnlocked(level, progress.completedLevelIds);
            const cleared = completedSet.has(level.id);
            const isSelected = level.id === selectedLevel.id;
            const icon = level.stageBossId
              ? '👹'
              : level.miniBossId
                ? '📜'
                : cleared
                  ? '★'
                  : unlocked
                    ? `${level.levelNumber}`
                    : '🔒';
            return `
              <button
                type="button"
                class="map-node ${isSelected ? 'map-node--selected' : ''} ${
                  cleared
                    ? 'map-node--cleared'
                    : unlocked
                      ? 'map-node--open'
                      : 'map-node--locked'
                }"
                style="left:${xPct}%;top:${yPct}%"
                data-level-id="${level.id}"
                aria-label="World ${level.worldIndex} Level ${level.levelNumber}: ${esc(level.name)}"
              >
                <span class="map-node-icon">${icon}</span>
                <span class="map-node-tag font-pixel">${level.worldIndex}-${level.levelNumber}</span>
              </button>
            `;
          })
          .join('')}
      </section>

      <!-- Warm Scroll Parchment Stage Brief -->
      <section class="stage-brief pixel-scroll-card">
        <div class="stage-brief-top">
          <div>
            <div class="stage-brief-kicker font-pixel">
              STAGE ${selectedLevel.worldIndex}-${selectedLevel.levelNumber} ${
                selectedCleared ? '· ★ CLEARED' : selectedUnlocked ? '· READY' : '· LOCKED'
              }
            </div>
            <h2 class="stage-brief-title">${esc(selectedLevel.name)}</h2>
            <p class="stage-brief-sub">${esc(selectedLevel.subtitle)}</p>
          </div>
          <span class="stage-tier-badge font-pixel ${tierInfo.cls}">${tierInfo.label}</span>
        </div>

        <div class="stage-char-strip">
          ${selectedLevel.charIds
            .slice(0, 8)
            .map((cid) => {
              const ch = CHARACTER_MAP[cid];
              return ch
                ? `<span class="stage-char-chip" title="${esc(ch.romaji)}">${esc(ch.glyph)}</span>`
                : '';
            })
            .join('')}
        </div>

        <div class="stage-badges-row">
          ${
            miniBoss
              ? `<span class="stage-feature-chip">📜 Mini-Boss Word: ${esc(miniBoss.word)}</span>`
              : ''
          }
          ${
            stageBoss
              ? `<span class="stage-feature-chip stage-feature-chip--boss">👹 Boss: ${esc(stageBoss.bossName)}</span>`
              : ''
          }
          ${
            selectedLevel.awardsBonusHeartOnPerfect
              ? `<span class="stage-feature-chip stage-feature-chip--heart">💎 Flawless = +1 Bonus ♥</span>`
              : ''
          }
        </div>

        <div class="stage-cta-row">
          <button
            type="button"
            class="pixel-btn pixel-btn--primary pixel-btn--lg"
            data-action="start-quest"
            ${!selectedUnlocked ? 'disabled' : ''}
          >
            ${selectedUnlocked ? '⚔ START QUEST' : '🔒 CLEAR PRIOR STAGE'}
          </button>
          <button type="button" class="pixel-btn pixel-btn--gold pixel-btn--lg" data-action="open-dojo">
            ⛩ DOJO ${dueReviewCount > 0 ? `<span class="dojo-due-pill">${dueReviewCount}</span>` : ''}
          </button>
        </div>

        <div class="map-progress-foot">
          <span>Unlocked: <strong>${progress.unlockedCharacterIds.length}/55</strong></span>
          <span>Words: <strong>${progress.collectedWordIds.length}/4</strong></span>
          <span>Cleared: <strong>${totalLevelsCleared}/12</strong></span>
        </div>
      </section>
    `;

    paintHearts();
    paintSkinCanvas();
  }

  function paintHearts() {
    const cluster = root.querySelector('[data-hearts-cluster]');
    if (!cluster) return;
    cluster.innerHTML = '';
    for (let i = 0; i < BASE_MAX_HEARTS; i += 1) {
      const c = document.createElement('canvas');
      c.width = 22;
      c.height = 20;
      c.className = 'pixel-canvas';
      renderHeartCanvas(c, 'full', animFrame * 0.35);
      const span = document.createElement('span');
      span.className = 'heart-icon';
      span.appendChild(c);
      cluster.appendChild(span);
    }
    for (let i = 0; i < (progress.bonusHearts || 0); i += 1) {
      const c = document.createElement('canvas');
      c.width = 22;
      c.height = 20;
      c.className = 'pixel-canvas';
      renderHeartCanvas(c, 'bonus', (animFrame + i * 2) * 0.35);
      const span = document.createElement('span');
      span.className = 'heart-icon heart-icon--bonus';
      span.title = 'Persistent Bonus Heart';
      span.appendChild(c);
      cluster.appendChild(span);
    }
  }

  function paintSkinCanvas() {
    const canvas = root.querySelector('[data-skin-canvas]');
    if (!canvas) return;
    renderSkinPreviewCanvas(canvas, progress.selectedSkin, animFrame);
  }

  function loop(nowTs) {
    const dt = Math.min(0.05, Math.max(0.001, (nowTs - lastTs) / 1000));
    lastTs = nowTs;
    scrollX += dt * 18;
    const bgCanvas = root.querySelector('[data-map-bg]');
    if (bgCanvas) {
      const ctx = bgCanvas.getContext('2d');
      if (ctx) {
        drawParallaxBiome(
          ctx,
          360,
          176,
          WORLDS[selectedWorldIdx].biome,
          scrollX,
          nowTs / 1000,
          0,
        );
      }
    }
    rafId = window.requestAnimationFrame(loop);
  }

  root.addEventListener('click', (ev) => {
    const worldBtn = ev.target.closest('[data-world-idx]');
    if (worldBtn) {
      audioEngine.unlock();
      audioEngine.playUiTap();
      selectedWorldIdx = Number(worldBtn.getAttribute('data-world-idx')) || 0;
      const w = WORLDS[selectedWorldIdx];
      selectedLevelId = w.levels[0].id;
      for (const l of w.levels) {
        if (isLevelUnlocked(l, progress.completedLevelIds) && !completedSet.has(l.id)) {
          selectedLevelId = l.id;
          break;
        }
      }
      render();
      return;
    }

    const nodeBtn = ev.target.closest('[data-level-id]');
    if (nodeBtn) {
      audioEngine.unlock();
      audioEngine.playUiTap();
      selectedLevelId = nodeBtn.getAttribute('data-level-id');
      render();
      return;
    }

    const skinBtn = ev.target.closest('[data-skin]');
    if (skinBtn) {
      const nextSkin = skinBtn.getAttribute('data-skin');
      if (nextSkin === 'samurai' || nextSkin === 'ninja') {
        audioEngine.unlock();
        audioEngine.playSlash(nextSkin);
        onSelectSkin(nextSkin);
      }
      return;
    }

    const actionBtn = ev.target.closest('[data-action]');
    if (!actionBtn) return;
    const action = actionBtn.getAttribute('data-action');
    audioEngine.unlock();

    if (action === 'start-quest') {
      const world = WORLDS[selectedWorldIdx];
      const level = world.levels.find((l) => l.id === selectedLevelId) || world.levels[0];
      if (isLevelUnlocked(level, progress.completedLevelIds)) {
        audioEngine.playUiTap();
        onStartLevel(level);
      }
    } else if (action === 'open-dojo') {
      audioEngine.playUiTap();
      onOpenDojo();
    } else if (action === 'save-modal') {
      audioEngine.playUiTap();
      onOpenSaveModal();
    } else if (action === 'mute') {
      onToggleMute();
    } else if (action === 'cycle-timer') {
      audioEngine.playUiTap();
      const idx = TIMER_OPTIONS.indexOf(progress.standardTimerSec);
      const nextSec = TIMER_OPTIONS[(idx + 1) % TIMER_OPTIONS.length];
      onChangeTimer(nextSec);
    }
  });

  render();
  shimmerInterval = window.setInterval(() => {
    animFrame = (animFrame + 1) % 1000;
    paintSkinCanvas();
    paintHearts();
  }, 240);
  rafId = window.requestAnimationFrame(loop);

  return () => {
    window.cancelAnimationFrame(rafId);
    window.clearInterval(shimmerInterval);
    root.remove();
  };
}
