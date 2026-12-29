import {
  drawDojoBackdrop,
  drawPlayerCharacter,
  renderHeartCanvas,
} from './sprites.js';
import { audioEngine } from './audio.js';
import {
  iconSave,
  iconSoundOff,
  iconSoundOn,
  iconSword,
  iconTorii,
} from './icons.js';
import { BASE_MAX_HEARTS } from './constants.js';

function esc(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/**
 * Simplified, calm 16-bit Main Menu:
 * - Top half: Kickana crest, currently selected hero sprite showcase, and Samurai/Ninja toggle.
 * - Bottom half: 3 clean, thumb-friendly buttons (Quest, Train, Save/Load).
 */
export function mountMainMenu(container, props) {
  const {
    progress,
    dueReviewCount,
    notice,
    onSelectSkin,
    onOpenQuest,
    onOpenTrain,
    onOpenSaveModal,
    onToggleMute,
  } = props;

  const root = document.createElement('div');
  root.className = 'kickana-screen main-menu-screen screen-fade-in';
  container.appendChild(root);

  let idleTick = 0;
  let idleTimer = 0;

  function render() {
    const skinName =
      progress.selectedSkin === 'ninja' ? 'Shadow Ninja' : 'Wandering Samurai';

    root.innerHTML = `
      <!-- Top Half: Title Crest + Selected Hero Sprite + Sprite Toggle -->
      <section class="menu-top-half">
        <div class="menu-utility-bar">
          <div class="hearts-cluster" data-menu-hearts></div>
          <div class="menu-utility-right">
            <span class="xp-badge font-pixel">${progress.totalXp} XP</span>
            <button
              type="button"
              class="pixel-btn pixel-btn--icon pixel-btn--ghost"
              data-action="mute"
              aria-label="${progress.audioMuted ? 'Unmute audio' : 'Mute audio'}"
            >
              ${progress.audioMuted ? iconSoundOff(20) : iconSoundOn(20)}
            </button>
          </div>
        </div>

        <div class="menu-title-block">
          <h1 class="menu-logo font-pixel">KICKANA</h1>
          <div class="menu-subtitle font-dot-jp">キックかな · 16-BIT JAPANESE RPG</div>
        </div>

        <div class="menu-hero-stage pixel-panel pixel-panel--gold">
          <canvas
            width="280"
            height="136"
            class="pixel-canvas menu-hero-canvas"
            data-hero-canvas
          ></canvas>
          <div class="menu-hero-caption">
            <span class="menu-hero-name font-pixel">${esc(skinName)}</span>
          </div>
        </div>

        <div class="menu-skin-toggle" role="group" aria-label="Select character skin">
          <button
            type="button"
            class="menu-skin-btn ${
              progress.selectedSkin === 'samurai' ? 'menu-skin-btn--samurai' : ''
            }"
            data-skin="samurai"
          >
            SAMURAI
          </button>
          <button
            type="button"
            class="menu-skin-btn ${
              progress.selectedSkin === 'ninja' ? 'menu-skin-btn--ninja' : ''
            }"
            data-skin="ninja"
          >
            NINJA
          </button>
        </div>

        ${
          notice
            ? `<div class="map-notice-banner" role="status">${esc(notice)}</div>`
            : ''
        }
      </section>

      <!-- Bottom Half: 3 Clean Primary Buttons -->
      <section class="menu-bottom-half" aria-label="Main menu">
        <button
          type="button"
          class="pixel-btn pixel-btn--primary menu-main-btn"
          data-action="quest"
        >
          ${iconSword(22)}
          <span class="menu-btn-text">QUEST</span>
        </button>

        <button
          type="button"
          class="pixel-btn pixel-btn--gold menu-main-btn"
          data-action="train"
        >
          ${iconTorii(22)}
          <span class="menu-btn-text">TRAIN</span>
          ${
            dueReviewCount > 0
              ? `<span class="dojo-due-pill">${dueReviewCount}</span>`
              : ''
          }
        </button>

        <button
          type="button"
          class="pixel-btn pixel-btn--ghost menu-main-btn"
          data-action="save"
        >
          ${iconSave(22)}
          <span class="menu-btn-text">SAVE / LOAD</span>
        </button>
      </section>
    `;

    paintHearts();
    paintHero();
  }

  function paintHearts() {
    const cluster = root.querySelector('[data-menu-hearts]');
    if (!cluster) return;
    cluster.innerHTML = '';
    for (let i = 0; i < BASE_MAX_HEARTS; i += 1) {
      const c = document.createElement('canvas');
      c.width = 20;
      c.height = 18;
      c.className = 'pixel-canvas';
      renderHeartCanvas(c, 'full', 0);
      const span = document.createElement('span');
      span.className = 'heart-icon';
      span.appendChild(c);
      cluster.appendChild(span);
    }
    for (let i = 0; i < (progress.bonusHearts || 0); i += 1) {
      const c = document.createElement('canvas');
      c.width = 20;
      c.height = 18;
      c.className = 'pixel-canvas';
      renderHeartCanvas(c, 'bonus', 0);
      const span = document.createElement('span');
      span.className = 'heart-icon';
      span.title = 'Persistent Bonus Heart';
      span.appendChild(c);
      cluster.appendChild(span);
    }
  }

  function paintHero() {
    const canvas = root.querySelector('[data-hero-canvas]');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.imageSmoothingEnabled = false;
    // Calm, steady Dojo backdrop (fixed serene timestamp — no frantic animation)
    drawDojoBackdrop(ctx, 280, 136, 1.2);
    // Subtle calm breathing between idle and ready every ~1.4s
    const pose = idleTick % 4 === 3 ? 'ready' : 'idle';
    drawPlayerCharacter(ctx, progress.selectedSkin, pose, 104, 48, 4, false);
  }

  root.addEventListener('click', (ev) => {
    const skinBtn = ev.target.closest('[data-skin]');
    if (skinBtn) {
      const skin = skinBtn.getAttribute('data-skin');
      if (skin === 'samurai' || skin === 'ninja') {
        audioEngine.unlock();
        audioEngine.playSlash(skin);
        onSelectSkin(skin);
      }
      return;
    }

    const actionBtn = ev.target.closest('[data-action]');
    if (!actionBtn) return;
    const action = actionBtn.getAttribute('data-action');
    audioEngine.unlock();

    if (action === 'quest') {
      audioEngine.playUiTap();
      onOpenQuest();
    } else if (action === 'train') {
      audioEngine.playUiTap();
      onOpenTrain();
    } else if (action === 'save') {
      audioEngine.playUiTap();
      onOpenSaveModal();
    } else if (action === 'mute') {
      onToggleMute();
    }
  });

  render();
  // Relaxed 1.2s breathing tick (no fast 60fps menu loop)
  idleTimer = window.setInterval(() => {
    idleTick += 1;
    paintHero();
  }, 1200);

  return () => {
    window.clearInterval(idleTimer);
    root.remove();
  };
}
