import { drawPlayerCharacter } from './sprites.js';
import { WORLDS } from './curriculum.js';
import { audioEngine } from './audio.js';
import { iconBack, iconLock, iconNext } from './icons.js';
import { isLevelUnlocked } from './questEngine.js';

const MAP_W = 360;
const MAP_H = 520;

/**
 * Stylized positions of the 4 Feudal Japan Zones across the island chain
 * (climbing southwest -> northeast across Kyushu, Kansai, Edo, and Northern Peaks).
 */
const JAPAN_ZONE_NODES = [
  { worldIndex: 0, x: 96, y: 404, badge: '1', accent: '#2ec4b6' }, // Emerald Bamboo Grove (SW)
  { worldIndex: 1, x: 174, y: 304, badge: '2', accent: '#e37e49' }, // Misty Mountain Shrine (Central)
  { worldIndex: 2, x: 244, y: 214, badge: '3', accent: '#f4b942' }, // Lantern Castle Town (Edo)
  { worldIndex: 3, x: 214, y: 112, badge: '4', accent: '#e63946' }, // Crimson Torii Pass (North)
];

function esc(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function pxRect(ctx, x, y, w, h, color) {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}

/**
 * Draws a calm, stylized 16-bit pixel-art map of Feudal Japan with linked Zone routes.
 */
function drawStylizedJapanMap(ctx, selectedIdx, skin, completedSet, unlockedZoneFlags) {
  ctx.save();
  ctx.imageSmoothingEnabled = false;

  // 1. Deep Indigo Feudal Sea
  pxRect(ctx, 0, 0, MAP_W, MAP_H, '#122238');
  pxRect(ctx, 0, 0, MAP_W, 140, '#162a45');
  pxRect(ctx, 0, 380, MAP_W, 140, '#0f1d30');

  // Calm static wave dashes across the sea
  const waves = [
    [28, 74], [296, 86], [42, 168], [312, 174], [34, 266],
    [304, 286], [280, 372], [44, 466], [292, 458], [168, 462],
  ];
  for (const [wx, wy] of waves) {
    pxRect(ctx, wx, wy, 18, 2, 'rgba(130, 184, 224, 0.24)');
    pxRect(ctx, wx + 4, wy + 4, 10, 2, 'rgba(130, 184, 224, 0.16)');
  }

  // Stylized compass rose in top-left sea
  pxRect(ctx, 28, 92, 2, 24, 'rgba(244, 185, 66, 0.45)');
  pxRect(ctx, 17, 103, 24, 2, 'rgba(244, 185, 66, 0.45)');
  pxRect(ctx, 26, 101, 6, 6, '#f4b942');

  // 2. Stylized 16-bit Pixel Islands of Japan (coastline shadow -> shore -> terrain)
  const islandBlocks = [
    // Kyushu (Southwest — Zone 1: Bamboo Grove)
    [62, 380, 64, 58, '#2d6e58', '#428f6e'],
    [72, 434, 42, 22, '#245948', '#33755a'],
    [52, 396, 18, 30, '#2d6e58', '#3b8265'],
    // Shikoku
    [130, 372, 54, 30, '#387556', '#4d9168'],
    // Western & Central Honshu (Zone 2: Mountain Shrine)
    [108, 322, 92, 42, '#4c7056', '#678d67'],
    [146, 276, 104, 52, '#5a6354', '#7b7c62'],
    // Eastern Honshu / Kanto / Edo (Zone 3: Castle Town)
    [206, 200, 74, 86, '#5c6b58', '#7d8a68'],
    [252, 248, 34, 34, '#4e5f52', '#6a7a61'],
    // Northern Honshu / Tohoku (Zone 4: Crimson Torii Pass)
    [194, 114, 60, 92, '#69464c', '#8c5a57'],
    [186, 86, 66, 36, '#7a3c42', '#a84f4a'],
    // Hokkaido silhouette at top-right
    [232, 34, 72, 42, '#3d5066', '#566e85'],
    [264, 22, 30, 16, '#4c6278', '#6a8299'],
  ];

  // Coastal foam/shadow outline pass
  for (const [x, y, w, h] of islandBlocks) {
    pxRect(ctx, x - 6, y - 4, w + 12, h + 10, 'rgba(92, 166, 204, 0.22)');
    pxRect(ctx, x - 3, y - 2, w + 6, h + 6, '#0a1322');
  }
  // Landmass fill + highlight ridges
  for (const [x, y, w, h, baseCol, topCol] of islandBlocks) {
    pxRect(ctx, x, y, w, h, baseCol);
    pxRect(ctx, x + 4, y + 4, Math.max(8, w - 10), Math.max(6, h - 12), topCol);
  }

  // Iconic miniature pixel Mt. Fuji near Central/East Honshu
  pxRect(ctx, 210, 274, 26, 8, '#364d63');
  pxRect(ctx, 214, 266, 18, 8, '#46617a');
  pxRect(ctx, 218, 260, 10, 6, '#eef7f7');

  // Tiny pixel bamboo tufts in Zone 1, Torii hint in Zone 2 & 4, Castle roof in Zone 3
  pxRect(ctx, 74, 392, 3, 18, '#1a4236');
  pxRect(ctx, 82, 388, 3, 20, '#235947');
  pxRect(ctx, 198, 290, 14, 3, '#d42c34');
  pxRect(ctx, 200, 293, 3, 9, '#d42c34');
  pxRect(ctx, 207, 293, 3, 9, '#d42c34');
  pxRect(ctx, 264, 202, 16, 4, '#1b2238');
  pxRect(ctx, 266, 206, 12, 8, '#f5e8c7');
  pxRect(ctx, 232, 98, 16, 3, '#e63946');
  pxRect(ctx, 234, 101, 3, 9, '#e63946');
  pxRect(ctx, 243, 101, 3, 9, '#e63946');

  // 3. Linked Route Paths Connecting Zones 1 -> 2 -> 3 -> 4
  for (let i = 0; i < JAPAN_ZONE_NODES.length - 1; i += 1) {
    const a = JAPAN_ZONE_NODES[i];
    const b = JAPAN_ZONE_NODES[i + 1];
    const unlockedNext = unlockedZoneFlags[i + 1];
    const steps = 12;
    for (let s = 1; s < steps; s += 1) {
      const t = s / steps;
      const dx = Math.round(a.x + (b.x - a.x) * t);
      const dy = Math.round(a.y + (b.y - a.y) * t);
      pxRect(ctx, dx - 3, dy - 3, 6, 6, '#0b0814');
      pxRect(
        ctx,
        dx - 2,
        dy - 2,
        4,
        4,
        unlockedNext ? '#f4b942' : '#6b657d',
      );
    }
  }

  // 4. Draw Zone Medallions on the Map
  for (let i = 0; i < JAPAN_ZONE_NODES.length; i += 1) {
    const node = JAPAN_ZONE_NODES[i];
    const world = WORLDS[node.worldIndex];
    const isUnlocked = unlockedZoneFlags[i];
    const isSelected = i === selectedIdx;
    const allCleared = world.levels.every((l) => completedSet.has(l.id));

    // Selection ring (steady, calm — no jarring flashing)
    if (isSelected) {
      pxRect(ctx, node.x - 19, node.y - 11, 38, 22, 'rgba(255, 230, 128, 0.32)');
      pxRect(ctx, node.x - 16, node.y - 9, 32, 18, '#ffe680');
    }
    pxRect(ctx, node.x - 14, node.y - 7, 28, 14, '#0c0814');
    pxRect(
      ctx,
      node.x - 12,
      node.y - 5,
      24,
      10,
      allCleared ? '#2ec4b6' : isUnlocked ? node.accent : '#393247',
    );
    pxRect(
      ctx,
      node.x - 8,
      node.y - 3,
      16,
      4,
      allCleared ? '#a7f3d0' : isUnlocked ? '#fff4d1' : '#574f68',
    );
  }

  // 5. Draw Player Character Sprite Standing Directly on the Active Zone!
  const activeNode = JAPAN_ZONE_NODES[selectedIdx] || JAPAN_ZONE_NODES[0];
  // Soft shadow directly under the hero's feet
  pxRect(ctx, activeNode.x - 13, activeNode.y - 3, 26, 6, 'rgba(8, 5, 14, 0.65)');
  drawPlayerCharacter(
    ctx,
    skin,
    'idle',
    activeNode.x - 18,
    activeNode.y - 38,
    2,
    false,
  );

  // Classic 16-bit parchment map border
  ctx.strokeStyle = '#9c6a12';
  ctx.lineWidth = 4;
  ctx.strokeRect(2, 2, MAP_W - 4, MAP_H - 4);

  ctx.restore();
}

/**
 * Japan Overworld (Zone Select) Screen:
 * - Stylized map of Japan with 4 linked zones & hero sprite standing on the current zone.
 * - Bottom bar: Select Zone + Back to Menu.
 */
export function mountJapanOverworld(container, props) {
  const {
    progress,
    initialZoneIndex = 0,
    onSelectZone,
    onBackToMenu,
  } = props;

  const completedSet = new Set(progress.completedLevelIds || []);
  const unlockedZoneFlags = WORLDS.map((w) =>
    w.levels.some((l) => isLevelUnlocked(l, progress.completedLevelIds)),
  );

  let selectedIdx = Math.max(0, Math.min(WORLDS.length - 1, initialZoneIndex));

  const root = document.createElement('div');
  root.className = 'overworld-screen screen-fade-in';
  container.appendChild(root);

  function render() {
    const world = WORLDS[selectedIdx];
    const isUnlocked = unlockedZoneFlags[selectedIdx];
    const clearedCount = world.levels.filter((l) => completedSet.has(l.id)).length;

    root.innerHTML = `
      <div class="overworld-map-area">
        <canvas
          width="${MAP_W}"
          height="${MAP_H}"
          class="pixel-canvas overworld-canvas"
          data-japan-canvas
        ></canvas>

        <!-- Compact Floating Zone Plaque -->
        <div class="overworld-plaque pixel-panel pixel-panel--gold">
          <div class="overworld-plaque-top">
            <span class="overworld-kicker font-pixel">ZONE ${world.index} OF ${WORLDS.length}</span>
            <span class="overworld-clear-count font-pixel">${clearedCount}/${world.levels.length} ★</span>
          </div>
          <div class="overworld-plaque-title">
            <span class="overworld-name">${esc(world.name)}</span>
            <span class="overworld-jp font-dot-jp">${esc(world.jpName)}</span>
          </div>
          <div class="overworld-plaque-sub">${esc(world.scriptFocus)}</div>
        </div>

        <!-- Invisible Thumb-Friendly Hit Targets Over Each Japan Zone Node -->
        ${JAPAN_ZONE_NODES.map((node, idx) => {
          const w = WORLDS[node.worldIndex];
          const unlocked = unlockedZoneFlags[idx];
          const leftPct = ((node.x / MAP_W) * 100).toFixed(2);
          const topPct = ((node.y / MAP_H) * 100).toFixed(2);
          return `
            <button
              type="button"
              class="japan-zone-hotspot ${idx === selectedIdx ? 'is-active' : ''} ${
                unlocked ? '' : 'is-locked'
              }"
              style="left:${leftPct}%;top:${topPct}%;"
              data-zone-idx="${idx}"
              aria-label="Zone ${w.index}: ${esc(w.name)}${unlocked ? '' : ' (Locked)'}"
            >
              <span class="zone-hotspot-tag font-pixel">
                ${unlocked ? `Z${w.index}` : `🔒 Z${w.index}`}
              </span>
            </button>
          `;
        }).join('')}
      </div>

      <!-- Compact Bottom Footer (~12% of screen): Back to Menu & Select Zone -->
      <footer class="overworld-footer">
        <button
          type="button"
          class="pixel-btn pixel-btn--ghost overworld-footer-btn"
          data-action="back-menu"
        >
          ${iconBack(16)}<span>MENU</span>
        </button>
        <button
          type="button"
          class="pixel-btn pixel-btn--primary overworld-footer-btn"
          data-action="select-zone"
          ${!isUnlocked ? 'disabled' : ''}
        >
          ${isUnlocked ? `<span>SELECT ZONE</span>${iconNext(16)}` : `${iconLock(15)}<span>LOCKED</span>`}
        </button>
      </footer>
    `;

    const canvas = root.querySelector('[data-japan-canvas]');
    if (canvas) {
      const ctx = canvas.getContext('2d');
      if (ctx) {
        drawStylizedJapanMap(
          ctx,
          selectedIdx,
          progress.selectedSkin,
          completedSet,
          unlockedZoneFlags,
        );
      }
    }
  }

  root.addEventListener('click', (ev) => {
    const hotspot = ev.target.closest('[data-zone-idx]');
    if (hotspot) {
      audioEngine.unlock();
      audioEngine.playUiTap();
      selectedIdx = Number(hotspot.getAttribute('data-zone-idx')) || 0;
      render();
      return;
    }

    const actionBtn = ev.target.closest('[data-action]');
    if (!actionBtn || actionBtn.disabled) return;
    const action = actionBtn.getAttribute('data-action');
    audioEngine.unlock();
    audioEngine.playUiTap();

    if (action === 'back-menu') {
      onBackToMenu();
    } else if (action === 'select-zone') {
      if (unlockedZoneFlags[selectedIdx]) {
        onSelectZone(selectedIdx);
      }
    }
  });

  render();

  return () => {
    root.remove();
  };
}
