import { drawPlayerCharacter } from './sprites.js';
import { CHARACTER_MAP, MINI_BOSS_MAP, STAGE_BOSS_MAP, WORLDS } from './curriculum.js';
import { audioEngine } from './audio.js';
import { iconBack, iconLock, iconSword, iconTimer } from './icons.js';
import { isLevelUnlocked } from './questEngine.js';
import { DEFAULT_TIMER_CONFIG } from './constants.js';

const TIMER_OPTIONS = [15, 20, 30, 45];

/**
 * Tall DKC2-inspired vertical overworld canvas dimensions.
 * Stage 1 sits near the bottom; Stage 2 climbs mid-way; Stage 3 crowns the summit.
 * The viewport pans smoothly upward as the player climbs!
 */
const CANVAS_W = 360;
const CANVAS_H = 680;

const STAGE_COORDS = [
  { x: 112, y: 548 }, // Stage 1 (Base of the climb)
  { x: 244, y: 364 }, // Stage 2 (Mid-climb — Mini-Boss)
  { x: 176, y: 178 }, // Stage 3 (Summit — Stage Boss)
];

function esc(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function px(ctx, x, y, w, h, color) {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}

function getTierSummary(level, standardTimerSec) {
  const scale = standardTimerSec / DEFAULT_TIMER_CONFIG.novice;
  if (level.defaultTier === 'mastered') {
    const sec = Math.max(8, Math.round(DEFAULT_TIMER_CONFIG.mastered * scale));
    return `TRUE MASTERED · ${sec}s`;
  }
  if (level.defaultTier === 'adept') {
    const sec = Math.max(12, Math.round(DEFAULT_TIMER_CONFIG.adept * scale));
    return `ADEPT · ${sec}s`;
  }
  return `NOVICE · ${standardTimerSec}s`;
}

/**
 * Paints a tranquil, richly detailed DKC2-style vertical climbing biome map.
 * Zero frantic shaking — crisp, steady 16-bit pixel art!
 */
function drawVerticalZoneWorld(ctx, world, selectedStageIdx, skin, completedSet, unlockedFlags) {
  ctx.save();
  ctx.imageSmoothingEnabled = false;

  const biome = world.biome;

  // 1. Vertical sky/atmosphere gradient bands (summit sky at top -> deep foothills at bottom)
  const palettes = {
    bamboo_forest: ['#153340', '#1d4957', '#2b676e', '#26594f', '#1c4239', '#142d27'],
    mountain_shrine: ['#24163b', '#492457', '#7d335c', '#542648', '#331c3d', '#21132b'],
    castle_town: ['#090d21', '#131d42', '#1c2b59', '#1d2445', '#191a33', '#121226'],
    crimson_pass: ['#1c0912', '#471221', '#7d1c26', '#54151e', '#331018', '#1f0b11'],
  };
  const bands = palettes[biome] || palettes.bamboo_forest;
  const bandH = Math.ceil(CANVAS_H / bands.length);
  for (let i = 0; i < bands.length; i += 1) {
    px(ctx, 0, i * bandH, CANVAS_W, bandH + 1, bands[i]);
  }

  // Summit celestial focal point (sun / moon)
  if (biome === 'castle_town') {
    px(ctx, 260, 44, 48, 48, 'rgba(255, 224, 128, 0.16)');
    px(ctx, 270, 54, 28, 28, '#ffe078');
  } else if (biome === 'bamboo_forest') {
    px(ctx, 250, 42, 52, 52, 'rgba(255, 246, 206, 0.18)');
    px(ctx, 262, 54, 28, 28, '#fff7d6');
  } else {
    px(ctx, 146, 40, 68, 68, 'rgba(255, 198, 102, 0.18)');
    px(ctx, 160, 54, 40, 40, '#ffd975');
  }

  // 2. Vertical Biome Terraces & Landmarks (DKC2 upward island ascent feel)
  const terraceColors = {
    bamboo_forest: ['#234f42', '#2f6b56', '#468c6e', '#142b23'],
    mountain_shrine: ['#3a224d', '#543266', '#754b82', '#1d1029'],
    castle_town: ['#222c4d', '#2e3c66', '#445582', '#111529'],
    crimson_pass: ['#3b1620', '#59202b', '#802f36', '#1c090e'],
  }[biome] || ['#234f42', '#2f6b56', '#468c6e', '#142b23'];

  // 3 stepped cliff plateaus (Base, Mid, Summit)
  const plateaus = [
    { x: 24, y: 500, w: 312, h: 164 }, // Base terrace
    { x: 46, y: 318, w: 284, h: 196 }, // Mid terrace
    { x: 64, y: 136, w: 232, h: 192 }, // Summit plateau
  ];
  for (const p of plateaus) {
    px(ctx, p.x - 4, p.y - 4, p.w + 8, p.h + 8, terraceColors[3]);
    px(ctx, p.x, p.y, p.w, p.h, terraceColors[0]);
    px(ctx, p.x + 6, p.y + 6, p.w - 12, 16, terraceColors[2]);
    px(ctx, p.x + 6, p.y + 22, p.w - 12, p.h - 28, terraceColors[1]);
  }

  // Calm decorative biome landmarks (zero shaking!)
  if (biome === 'bamboo_forest') {
    const stalks = [36, 56, 304, 324, 48, 294, 78, 272];
    stalks.forEach((sx, idx) => {
      const topY = 120 + (idx % 3) * 84;
      px(ctx, sx, topY, 8, CANVAS_H - topY, '#14362d');
      px(ctx, sx + 2, topY, 3, CANVAS_H - topY, '#2b6b57');
      for (let ny = topY + 24; ny < CANVAS_H; ny += 34) {
        px(ctx, sx - 2, ny, 12, 3, '#0b1f19');
      }
    });
    // Summit Wooden Torii Arch behind Stage 3
    px(ctx, 146, 122, 60, 7, '#c92e36');
    px(ctx, 152, 134, 48, 5, '#c92e36');
    px(ctx, 156, 129, 7, 36, '#a6232a');
    px(ctx, 189, 129, 7, 36, '#a6232a');
  } else if (biome === 'mountain_shrine') {
    // Vermilion Torii Gates along the ascent
    const gates = [[82, 464], [250, 282], [150, 118]];
    for (const [gx, gy] of gates) {
      px(ctx, gx, gy, 54, 7, '#d42c34');
      px(ctx, gx + 6, gy + 11, 42, 5, '#d42c34');
      px(ctx, gx + 10, gy + 7, 6, 34, '#a62027');
      px(ctx, gx + 38, gy + 7, 6, 34, '#a62027');
    }
  } else if (biome === 'castle_town') {
    // Tiered Castle Keep crowning the summit
    px(ctx, 136, 108, 88, 36, '#1b2645');
    px(ctx, 128, 104, 104, 8, '#0f162b');
    px(ctx, 148, 84, 64, 22, '#243359');
    px(ctx, 140, 80, 80, 7, '#0f162b');
    px(ctx, 168, 116, 8, 10, '#ffcf66');
    px(ctx, 184, 116, 8, 10, '#ffcf66');
    // Warm street lanterns
    for (const [lx, ly] of [[68, 514], [284, 340], [92, 340], [260, 514]]) {
      px(ctx, lx, ly, 8, 12, '#e33245');
      px(ctx, lx + 2, ly + 3, 4, 6, '#ffe180');
    }
  } else {
    // Jagged volcanic ridges & Shogun summit citadel
    px(ctx, 140, 110, 80, 40, '#290d16');
    px(ctx, 132, 104, 96, 8, '#b81826');
    px(ctx, 152, 86, 56, 20, '#3b121e');
    px(ctx, 144, 80, 72, 7, '#e63946');
    px(ctx, 174, 94, 12, 8, '#f4b942');
  }

  // 3. Winding Stepped Path Climbing Upward: Stage 1 -> Stage 2 -> Stage 3
  for (let i = 0; i < STAGE_COORDS.length - 1; i += 1) {
    const a = STAGE_COORDS[i];
    const b = STAGE_COORDS[i + 1];
    const lit = completedSet.has(world.levels[i].id);
    const steps = 16;
    for (let s = 1; s < steps; s += 1) {
      const t = s / steps;
      // Gentle S-curve climb
      const bend = Math.sin(t * Math.PI) * (i % 2 === 0 ? 22 : -22);
      const sx = Math.round(a.x + (b.x - a.x) * t + bend);
      const sy = Math.round(a.y + (b.y - a.y) * t);
      px(ctx, sx - 6, sy - 4, 12, 8, '#0c0814');
      px(ctx, sx - 4, sy - 2, 8, 4, lit ? '#f4b942' : '#7b718f');
    }
  }

  // 4. Draw Stage Pedestals
  for (let i = 0; i < world.levels.length; i += 1) {
    const level = world.levels[i];
    const coord = STAGE_COORDS[i] || STAGE_COORDS[0];
    const isUnlocked = unlockedFlags[i];
    const isCleared = completedSet.has(level.id);
    const isSelected = i === selectedStageIdx;

    if (isSelected) {
      px(ctx, coord.x - 28, coord.y - 14, 56, 28, 'rgba(255, 230, 128, 0.28)');
      px(ctx, coord.x - 24, coord.y - 11, 48, 22, '#ffe680');
    }
    px(ctx, coord.x - 21, coord.y - 9, 42, 18, '#0b0712');
    const padColor = isCleared
      ? '#2ec4b6'
      : level.stageBossId
        ? '#e63946'
        : level.miniBossId
          ? '#f4b942'
          : isUnlocked
            ? '#e05360'
            : '#383047';
    px(ctx, coord.x - 18, coord.y - 6, 36, 12, padColor);
    px(ctx, coord.x - 12, coord.y - 4, 24, 4, isUnlocked ? '#fff4d4' : '#574e69');
  }

  // 5. Player Hero Sprite Standing Directly on the Active Stage Pad!
  const heroCoord = STAGE_COORDS[selectedStageIdx] || STAGE_COORDS[0];
  px(ctx, heroCoord.x - 15, heroCoord.y - 5, 30, 7, 'rgba(8, 5, 14, 0.65)');
  drawPlayerCharacter(
    ctx,
    skin,
    'idle',
    heroCoord.x - 22,
    heroCoord.y - 48,
    2.5,
    false,
  );

  ctx.restore();
}

/**
 * Zone-Specific Overworld (Donkey Kong Country 2 Inspiration):
 * - Top ~90% of screen: Tall vertical climbing map that scrolls smoothly upward as you progress.
 * - Bottom ~10% of screen: Compact 2-button bar (Zones + Play Stage).
 */
export function mountZoneMap(container, props) {
  const {
    worldIndex,
    progress,
    onStartLevel,
    onBackToJapan,
    onChangeTimer,
  } = props;

  const world = WORLDS[worldIndex] || WORLDS[0];
  const completedSet = new Set(progress.completedLevelIds || []);
  const unlockedFlags = world.levels.map((l) =>
    isLevelUnlocked(l, progress.completedLevelIds),
  );

  // Start on the highest unlocked stage (naturally guiding upward DKC2 progression!)
  let selectedStageIdx = 0;
  for (let i = world.levels.length - 1; i >= 0; i -= 1) {
    if (unlockedFlags[i]) {
      selectedStageIdx = i;
      break;
    }
  }

  const root = document.createElement('div');
  root.className = 'zone-overworld-screen screen-fade-in';
  container.appendChild(root);

  function scrollCameraToSelectedStage(smooth = true) {
    const scroller = root.querySelector('[data-zone-scroller]');
    if (!scroller) return;
    const coord = STAGE_COORDS[selectedStageIdx] || STAGE_COORDS[0];
    const ratioY = coord.y / CANVAS_H;
    const targetScrollTop = Math.max(
      0,
      scroller.scrollHeight * ratioY - scroller.clientHeight * 0.56,
    );
    scroller.scrollTo({
      top: targetScrollTop,
      behavior: smooth ? 'smooth' : 'auto',
    });
  }

  function render(smoothScroll = true) {
    const level = world.levels[selectedStageIdx] || world.levels[0];
    const isUnlocked = unlockedFlags[selectedStageIdx];
    const isCleared = completedSet.has(level.id);
    const miniBoss = level.miniBossId ? MINI_BOSS_MAP[level.miniBossId] : null;
    const stageBoss = level.stageBossId ? STAGE_BOSS_MAP[level.stageBossId] : null;

    root.innerHTML = `
      <!-- Top ~90% of screen: Vertical DKC2-Style Climbing Overworld -->
      <div class="zone-viewport">
        <!-- Compact Floating Top Header Strip -->
        <div class="zone-hud-strip pixel-panel">
          <div class="zone-hud-top">
            <div>
              <div class="zone-hud-kicker font-pixel">
                ZONE ${world.index} · ${esc(world.name)}
              </div>
              <div class="zone-hud-stage">
                <strong>${level.worldIndex}-${level.levelNumber} ${esc(level.name)}</strong>
                ${isCleared ? '<span class="zone-cleared-star">★</span>' : ''}
              </div>
            </div>
            <button
              type="button"
              class="timer-cycle-btn font-pixel"
              data-action="cycle-timer"
              title="Tap to adjust base timer"
            >
              ${iconTimer(15)}<span>${progress.standardTimerSec}s</span>
            </button>
          </div>
          <div class="zone-hud-meta">
            <span class="zone-tier-chip font-pixel">${esc(
              getTierSummary(level, progress.standardTimerSec),
            )}</span>
            <span class="zone-kana-preview">
              ${level.charIds
                .slice(0, 5)
                .map((cid) => (CHARACTER_MAP[cid] ? esc(CHARACTER_MAP[cid].glyph) : ''))
                .join(' ')}
            </span>
            ${
              miniBoss
                ? `<span class="zone-boss-tag">MINI-BOSS: ${esc(miniBoss.word)}</span>`
                : stageBoss
                  ? `<span class="zone-boss-tag zone-boss-tag--boss">BOSS: ${esc(stageBoss.bossName)}</span>`
                  : ''
            }
          </div>
        </div>

        <!-- Vertically Climbing Map Scroller -->
        <div class="zone-vertical-scroller" data-zone-scroller>
          <div class="zone-canvas-wrap">
            <canvas
              width="${CANVAS_W}"
              height="${CANVAS_H}"
              class="pixel-canvas zone-vertical-canvas"
              data-zone-canvas
            ></canvas>

            ${world.levels
              .map((lvl, idx) => {
                const coord = STAGE_COORDS[idx] || STAGE_COORDS[0];
                const unlocked = unlockedFlags[idx];
                const cleared = completedSet.has(lvl.id);
                const leftPct = ((coord.x / CANVAS_W) * 100).toFixed(2);
                const topPct = ((coord.y / CANVAS_H) * 100).toFixed(2);
                const labelText = cleared
                  ? `★ ${lvl.worldIndex}-${lvl.levelNumber}`
                  : unlocked
                    ? `${lvl.worldIndex}-${lvl.levelNumber}`
                    : `${iconLock(12)} ${lvl.worldIndex}-${lvl.levelNumber}`;
                return `
                  <button
                    type="button"
                    class="zone-stage-hotspot ${idx === selectedStageIdx ? 'is-selected' : ''} ${
                      unlocked ? '' : 'is-locked'
                    }"
                    style="left:${leftPct}%;top:${topPct}%;"
                    data-stage-idx="${idx}"
                    aria-label="Stage ${lvl.worldIndex}-${lvl.levelNumber}: ${esc(lvl.name)}"
                  >
                    <span class="zone-stage-pill font-pixel">
                      ${labelText}
                    </span>
                  </button>
                `;
              })
              .join('')}
          </div>
        </div>
      </div>

      <!-- Bottom ~10% of screen: Compact Stage Action Bar -->
      <footer class="zone-bottom-bar">
        <button
          type="button"
          class="pixel-btn pixel-btn--ghost zone-bar-btn"
          data-action="back-japan"
        >
          ${iconBack(16)}<span>ZONES</span>
        </button>
        <button
          type="button"
          class="pixel-btn pixel-btn--primary zone-bar-btn"
          data-action="play-stage"
          ${!isUnlocked ? 'disabled' : ''}
        >
          ${isUnlocked ? `${iconSword(18)}<span>PLAY ${level.worldIndex}-${level.levelNumber}</span>` : `${iconLock(15)}<span>LOCKED</span>`}
        </button>
      </footer>
    `;

    const canvas = root.querySelector('[data-zone-canvas]');
    if (canvas) {
      const ctx = canvas.getContext('2d');
      if (ctx) {
        drawVerticalZoneWorld(
          ctx,
          world,
          selectedStageIdx,
          progress.selectedSkin,
          completedSet,
          unlockedFlags,
        );
      }
    }

    window.requestAnimationFrame(() => scrollCameraToSelectedStage(smoothScroll));
  }

  root.addEventListener('click', (ev) => {
    const hotspot = ev.target.closest('[data-stage-idx]');
    if (hotspot) {
      audioEngine.unlock();
      audioEngine.playUiTap();
      selectedStageIdx = Number(hotspot.getAttribute('data-stage-idx')) || 0;
      render(true);
      return;
    }

    const actionBtn = ev.target.closest('[data-action]');
    if (!actionBtn || actionBtn.disabled) return;
    const action = actionBtn.getAttribute('data-action');
    audioEngine.unlock();

    if (action === 'back-japan') {
      audioEngine.playUiTap();
      onBackToJapan();
    } else if (action === 'play-stage') {
      const level = world.levels[selectedStageIdx];
      if (level && unlockedFlags[selectedStageIdx]) {
        audioEngine.playUiTap();
        onStartLevel(level);
      }
    } else if (action === 'cycle-timer') {
      audioEngine.playUiTap();
      const idx = TIMER_OPTIONS.indexOf(progress.standardTimerSec);
      const nextSec = TIMER_OPTIONS[(idx + 1) % TIMER_OPTIONS.length];
      onChangeTimer(nextSec);
    }
  });

  render(false);

  return () => {
    root.remove();
  };
}
