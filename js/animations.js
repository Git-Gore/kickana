import {
  drawBonusHeartOrb,
  drawEnemyCarrier,
  drawHeartIcon,
  drawParallaxBiome,
  drawPlayerCharacter,
  resolvePlayerPose
} from "./sprites.js";
const VIRTUAL_W = 360;
const VIRTUAL_H = 260;
const PC_ANCHOR_X = 72;
const PC_FEET_Y = 208;
const ENEMY_CHAR_X = 242;
const ENEMY_CHAR_Y = 118;
const ENEMY_MINIBOSS_X = 232;
const ENEMY_MINIBOSS_Y = 114;
const ENEMY_BOSS_X = 222;
const ENEMY_BOSS_Y = 110;
function nextRand(fx) {
  let s = fx.rngState + 1831565813 | 0;
  fx.rngState = s;
  s = Math.imul(s ^ s >>> 15, 1 | s);
  s = s + Math.imul(s ^ s >>> 7, 61 | s) ^ s;
  return ((s ^ s >>> 14) >>> 0) / 4294967296;
}
function clamp(v, min, max) {
  return v < min ? min : v > max ? max : v;
}
function easeOutCubic(t) {
  const inv = 1 - clamp(t, 0, 1);
  return 1 - inv * inv * inv;
}
function easeOutQuad(t) {
  const inv = 1 - clamp(t, 0, 1);
  return 1 - inv * inv;
}
function getEnemyLayoutVirtual(kind) {
  if (kind === "boss") {
    return { cx: ENEMY_BOSS_X, cy: ENEMY_BOSS_Y, boxW: 206, boxH: 100 };
  }
  if (kind === "miniboss") {
    return { cx: ENEMY_MINIBOSS_X, cy: ENEMY_MINIBOSS_Y, boxW: 164, boxH: 90 };
  }
  return { cx: ENEMY_CHAR_X, cy: ENEMY_CHAR_Y, boxW: 106, boxH: 94 };
}
export function createInitialVisualFx() {
  return {
    scrollX: 0,
    slowMoFactor: 0,
    enemyEnterProgress: 0,
    pcOffsetX: 0,
    pcOffsetY: 0,
    screenShakeX: 0,
    screenShakeY: 0,
    screenFlashColor: null,
    screenFlashAlpha: 0,
    slashFx: null,
    splitGlyphFx: null,
    koEchoFx: null,
    hurtFx: null,
    heartPickupFx: null,
    particles: [],
    floatingTexts: [],
    ambientSpawnAccum: 0,
    confettiSpawnAccum: 0,
    streakSpawnAccum: 0,
    lastPhase: "walking",
    rngState: 1369949169
  };
}
export function triggerSlashFx(fx, params) {
  const kind = params.kind ?? "character";
  const tier = params.tier ?? "novice";
  const layout = getEnemyLayoutVirtual(kind);
  const isSamurai = params.skin === "samurai";
  fx.slashFx = {
    skin: params.skin,
    elapsedSec: 0,
    durationSec: 0.56,
    targetX: layout.cx,
    targetY: layout.cy
  };
  fx.splitGlyphFx = {
    glyph: params.glyph,
    subLabel: params.subLabel,
    kind,
    tier,
    elapsedSec: 0,
    durationSec: 0.92,
    sliceAngle: isSamurai ? -0.36 : -0.52,
    whiteFlashSec: 0.11,
    centerX: layout.cx,
    centerY: layout.cy,
    boxW: layout.boxW,
    boxH: layout.boxH
  };
  fx.koEchoFx = {
    glyph: params.glyph,
    romaji: params.romaji,
    phoneticHint: params.phoneticHint ?? "",
    elapsedSec: 0,
    durationSec: 1.85,
    originX: layout.cx,
    originY: layout.cy,
    accentColor: isSamurai ? "#ffd94a" : "#42e8ff"
  };
  fx.pcOffsetX = isSamurai ? 20 : 28;
  fx.pcOffsetY = isSamurai ? -2 : -4;
  fx.screenFlashColor = isSamurai ? "#fff2b2" : "#c4fbff";
  fx.screenFlashAlpha = 0.28;
  for (let i = 0;i < 6; i++) {
    fx.particles.push({
      x: PC_ANCHOR_X - 10 + nextRand(fx) * 14,
      y: PC_FEET_Y - 2 - nextRand(fx) * 5,
      vx: -36 - nextRand(fx) * 42,
      vy: -14 - nextRand(fx) * 26,
      size: 2 + Math.floor(nextRand(fx) * 2),
      color: i % 2 === 0 ? "#e8dec5" : "#b8ad95",
      alpha: 0.85,
      ageSec: 0,
      maxAgeSec: 0.34 + nextRand(fx) * 0.2,
      gravity: 48,
      kind: "dust",
      swayPhase: 0,
      swayAmp: 0,
      ambient: false
    });
  }
  const sparkPalette = isSamurai ? ["#fffbe0", "#ffd94a", "#ff8533", "#e3263b"] : ["#e8ffff", "#42e8ff", "#6c8cff", "#ffffff"];
  const sparkCount = kind === "boss" ? 32 : kind === "miniboss" ? 26 : 20;
  for (let i = 0;i < sparkCount; i++) {
    const angle = nextRand(fx) * Math.PI * 2;
    const speed = 55 + nextRand(fx) * 135;
    fx.particles.push({
      x: layout.cx + (nextRand(fx) - 0.5) * 28,
      y: layout.cy + (nextRand(fx) - 0.5) * 24,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 24,
      size: nextRand(fx) > 0.65 ? 3 : 2,
      color: sparkPalette[Math.floor(nextRand(fx) * sparkPalette.length)],
      alpha: 1,
      ageSec: 0,
      maxAgeSec: 0.38 + nextRand(fx) * 0.42,
      gravity: 165,
      kind: "spark",
      swayPhase: 0,
      swayAmp: 0,
      ambient: false
    });
  }
  if (params.bannerText) {
    fx.floatingTexts.push({
      text: params.bannerText,
      x: layout.cx,
      y: layout.cy - 44,
      vy: -26,
      color: isSamurai ? "#ffe26a" : "#7ef2ff",
      outlineColor: "#160d1c",
      ageSec: 0,
      maxAgeSec: 1.05,
      fontSize: 11
    });
  }
}
export function triggerHurtFx(fx, label = "-1 HEART", kind = "character") {
  const origin = getEnemyLayoutVirtual(kind);
  fx.hurtFx = {
    elapsedSec: 0,
    durationSec: 0.68,
    shakeIntensity: 7,
    sourceX: origin.cx,
    sourceY: origin.cy
  };
  fx.pcOffsetX = -18;
  fx.pcOffsetY = -5;
  fx.screenFlashColor = "#e6223a";
  fx.screenFlashAlpha = 0.42;
  fx.floatingTexts.push({
    text: label,
    x: PC_ANCHOR_X + 6,
    y: PC_FEET_Y - 76,
    vy: -30,
    color: "#ff5266",
    outlineColor: "#1b0812",
    ageSec: 0,
    maxAgeSec: 1.15,
    fontSize: 11
  });
  const burstPalette = ["#ff425c", "#ffae38", "#fff0a8", "#c832ff"];
  for (let i = 0;i < 18; i++) {
    const fromEnemy = i < 10;
    const startX = fromEnemy ? origin.cx - 24 : PC_ANCHOR_X + 10;
    const startY = fromEnemy ? origin.cy + (nextRand(fx) - 0.5) * 26 : PC_FEET_Y - 36;
    const vx = fromEnemy ? -190 - nextRand(fx) * 110 : (nextRand(fx) - 0.65) * 120;
    const vy = fromEnemy ? 24 + (nextRand(fx) - 0.5) * 58 : -40 - nextRand(fx) * 85;
    fx.particles.push({
      x: startX,
      y: startY,
      vx,
      vy,
      size: nextRand(fx) > 0.5 ? 3 : 2,
      color: burstPalette[Math.floor(nextRand(fx) * burstPalette.length)],
      alpha: 1,
      ageSec: 0,
      maxAgeSec: 0.32 + nextRand(fx) * 0.34,
      gravity: fromEnemy ? 25 : 170,
      kind: "spark",
      swayPhase: 0,
      swayAmp: 0,
      ambient: false
    });
  }
}
function spawnHeartCollectBurst(fx, isBonus, label) {
  const cx = PC_ANCHOR_X + 26;
  const cy = PC_FEET_Y - 36;
  fx.screenFlashColor = isBonus ? "#7ef4ff" : "#ffd86b";
  fx.screenFlashAlpha = 0.24;
  fx.floatingTexts.push({
    text: label,
    x: PC_ANCHOR_X + 22,
    y: PC_FEET_Y - 78,
    vy: -28,
    color: isBonus ? "#5ef0ff" : "#ff6b82",
    outlineColor: "#160d1f",
    ageSec: 0,
    maxAgeSec: 1.35,
    fontSize: isBonus ? 10 : 11
  });
  const palette = isBonus ? ["#fff7b8", "#ffd94a", "#42e8ff", "#e8ffff"] : ["#fff0f3", "#ff667a", "#e0243d", "#ffd94a"];
  for (let i = 0;i < 26; i++) {
    const angle = i / 26 * Math.PI * 2 + nextRand(fx) * 0.25;
    const speed = 38 + nextRand(fx) * 96;
    fx.particles.push({
      x: cx + (nextRand(fx) - 0.5) * 8,
      y: cy + (nextRand(fx) - 0.5) * 8,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 22,
      size: i % 3 === 0 ? 3 : 2,
      color: palette[i % palette.length],
      alpha: 1,
      ageSec: 0,
      maxAgeSec: 0.52 + nextRand(fx) * 0.4,
      gravity: 95,
      kind: "spark",
      swayPhase: 0,
      swayAmp: 0,
      ambient: false
    });
  }
}
export function triggerHeartPickupFx(fx, options = {}) {
  const isBonus = Boolean(options.isBonus);
  const collected = Boolean(options.collected);
  const label = options.label ?? (isBonus ? "+1 BONUS HEART!" : "+1 HEART");
  fx.heartPickupFx = {
    isBonus,
    approachProgress: collected ? 1 : 0,
    collected,
    collectElapsedSec: 0,
    durationSec: 0.95,
    label
  };
  if (collected) {
    spawnHeartCollectBurst(fx, isBonus, label);
  }
}
function spawnAmbientParticle(fx, biome) {
  if (biome === "bamboo_forest") {
    const isMist = nextRand(fx) < 0.22;
    if (isMist) {
      fx.particles.push({
        x: VIRTUAL_W + 24,
        y: 138 + nextRand(fx) * 52,
        vx: -18 - nextRand(fx) * 14,
        vy: 0,
        size: 16 + Math.floor(nextRand(fx) * 12),
        color: "#d4f2e6",
        alpha: 0.16,
        ageSec: 0,
        maxAgeSec: 6.5,
        gravity: 0,
        kind: "mist",
        swayPhase: nextRand(fx) * Math.PI * 2,
        swayAmp: 3,
        ambient: true
      });
    } else {
      fx.particles.push({
        x: nextRand(fx) * (VIRTUAL_W + 40),
        y: -8,
        vx: -22 - nextRand(fx) * 18,
        vy: 14 + nextRand(fx) * 14,
        size: 3,
        color: nextRand(fx) > 0.45 ? "#8be0a4" : "#58b87d",
        alpha: 0.9,
        ageSec: 0,
        maxAgeSec: 7.5,
        gravity: 0,
        kind: "leaf",
        swayPhase: nextRand(fx) * Math.PI * 2,
        swayAmp: 16,
        ambient: true
      });
    }
  } else if (biome === "mountain_shrine") {
    fx.particles.push({
      x: nextRand(fx) * (VIRTUAL_W + 40),
      y: -8,
      vx: -26 - nextRand(fx) * 20,
      vy: 16 + nextRand(fx) * 16,
      size: nextRand(fx) > 0.5 ? 3 : 2,
      color: nextRand(fx) > 0.4 ? "#ffb8d0" : "#ffe6ef",
      alpha: 0.92,
      ageSec: 0,
      maxAgeSec: 6.8,
      gravity: 0,
      kind: "petal",
      swayPhase: nextRand(fx) * Math.PI * 2,
      swayAmp: 20,
      ambient: true
    });
  } else if (biome === "castle_town") {
    const isPetal = nextRand(fx) < 0.35;
    fx.particles.push({
      x: nextRand(fx) * VIRTUAL_W,
      y: isPetal ? -6 : PC_FEET_Y - 12 - nextRand(fx) * 40,
      vx: isPetal ? -20 - nextRand(fx) * 15 : -8 + (nextRand(fx) - 0.5) * 14,
      vy: isPetal ? 14 + nextRand(fx) * 12 : -18 - nextRand(fx) * 16,
      size: 2,
      color: isPetal ? "#ffd0e2" : nextRand(fx) > 0.4 ? "#ffd466" : "#ff8a42",
      alpha: 0.88,
      ageSec: 0,
      maxAgeSec: 5.2,
      gravity: 0,
      kind: isPetal ? "petal" : "ember",
      swayPhase: nextRand(fx) * Math.PI * 2,
      swayAmp: 10,
      ambient: true
    });
  } else {
    fx.particles.push({
      x: nextRand(fx) * (VIRTUAL_W + 20),
      y: PC_FEET_Y + 4,
      vx: -18 - nextRand(fx) * 22,
      vy: -24 - nextRand(fx) * 28,
      size: nextRand(fx) > 0.7 ? 3 : 2,
      color: nextRand(fx) > 0.65 ? "#fff0a6" : nextRand(fx) > 0.3 ? "#ff7e33" : "#ff3b3b",
      alpha: 0.92,
      ageSec: 0,
      maxAgeSec: 4.8,
      gravity: -4,
      kind: "ember",
      swayPhase: nextRand(fx) * Math.PI * 2,
      swayAmp: 14,
      ambient: true
    });
  }
}
export function stepVisualFx(fx, dtSec, phase, biome = "bamboo_forest") {
  const dt = clamp(dtSec, 0, 0.05);
  if (phase !== fx.lastPhase) {
    if (phase === "slowmo_entry") {
      fx.enemyEnterProgress = 0;
    } else if (phase === "walking") {
      fx.enemyEnterProgress = 0;
    } else if (phase === "heart_pickup" && !fx.heartPickupFx) {
      triggerHeartPickupFx(fx, { isBonus: false, collected: false });
    }
    fx.lastPhase = phase;
  }
  let targetSlowMo = 0;
  let scrollSpeed = 0;
  if (phase === "walking") {
    targetSlowMo = 0;
    scrollSpeed = 68;
  } else if (phase === "heart_pickup") {
    targetSlowMo = 0;
    scrollSpeed = fx.heartPickupFx?.collected ? 42 : 60;
  } else if (phase === "slowmo_entry") {
    targetSlowMo = 1;
    scrollSpeed = 68 * (1 - fx.slowMoFactor * 0.88);
    fx.enemyEnterProgress = clamp(fx.enemyEnterProgress + dt / 0.62, 0, 1);
  } else if (phase === "combat") {
    targetSlowMo = 0.24;
    scrollSpeed = 0;
    fx.enemyEnterProgress = 1;
  } else if (phase === "slash_resolve") {
    targetSlowMo = 0;
    const slashElapsed = fx.slashFx?.elapsedSec ?? 1;
    scrollSpeed = slashElapsed > 0.36 ? 44 : 0;
  } else if (phase === "hurt_resolve") {
    targetSlowMo = 0.18;
    scrollSpeed = 0;
  } else {
    targetSlowMo = 0;
    scrollSpeed = 0;
  }
  const slowRate = phase === "slowmo_entry" ? 5.2 : 4.2;
  fx.slowMoFactor += (targetSlowMo - fx.slowMoFactor) * Math.min(1, dt * slowRate);
  if (Math.abs(fx.slowMoFactor - targetSlowMo) < 0.005) {
    fx.slowMoFactor = targetSlowMo;
  }
  fx.scrollX += scrollSpeed * dt;
  const decay = Math.exp(-8.5 * dt);
  fx.pcOffsetX *= decay;
  fx.pcOffsetY *= decay;
  if (Math.abs(fx.pcOffsetX) < 0.15)
    fx.pcOffsetX = 0;
  if (Math.abs(fx.pcOffsetY) < 0.15)
    fx.pcOffsetY = 0;
  let activeShake = 0;
  if (fx.slashFx) {
    fx.slashFx.elapsedSec += dt;
    if (fx.slashFx.elapsedSec < 0.16) {
      activeShake = Math.max(activeShake, 3.5 * (1 - fx.slashFx.elapsedSec / 0.16));
    }
    if (fx.slashFx.elapsedSec >= fx.slashFx.durationSec) {
      fx.slashFx = null;
    }
  }
  if (fx.splitGlyphFx) {
    fx.splitGlyphFx.elapsedSec += dt;
    if (fx.splitGlyphFx.elapsedSec >= fx.splitGlyphFx.durationSec) {
      fx.splitGlyphFx = null;
    }
  }
  if (fx.koEchoFx) {
    fx.koEchoFx.elapsedSec += dt;
    if (fx.koEchoFx.elapsedSec >= fx.koEchoFx.durationSec) {
      fx.koEchoFx = null;
    }
  }
  if (fx.hurtFx) {
    fx.hurtFx.elapsedSec += dt;
    const progress = clamp(fx.hurtFx.elapsedSec / fx.hurtFx.durationSec, 0, 1);
    activeShake = Math.max(activeShake, fx.hurtFx.shakeIntensity * (1 - progress));
    if (fx.hurtFx.elapsedSec >= fx.hurtFx.durationSec) {
      fx.hurtFx = null;
    }
  }
  if (fx.heartPickupFx) {
    const hp = fx.heartPickupFx;
    if (!hp.collected) {
      hp.approachProgress = clamp(hp.approachProgress + dt / 0.72, 0, 1);
      if (hp.approachProgress >= 1) {
        hp.collected = true;
        spawnHeartCollectBurst(fx, hp.isBonus, hp.label);
      }
    } else {
      hp.collectElapsedSec += dt;
      if (hp.collectElapsedSec >= hp.durationSec) {
        fx.heartPickupFx = null;
      }
    }
  }
  if (activeShake > 0.25) {
    fx.screenShakeX = (nextRand(fx) * 2 - 1) * activeShake;
    fx.screenShakeY = (nextRand(fx) * 2 - 1) * activeShake * 0.75;
  } else {
    fx.screenShakeX = 0;
    fx.screenShakeY = 0;
  }
  if (fx.screenFlashAlpha > 0) {
    fx.screenFlashAlpha = Math.max(0, fx.screenFlashAlpha - dt * 1.45);
    if (fx.screenFlashAlpha <= 0.005) {
      fx.screenFlashAlpha = 0;
      fx.screenFlashColor = null;
    }
  }
  const ambientCount = fx.particles.reduce((acc, p) => p.ambient ? acc + 1 : acc, 0);
  fx.ambientSpawnAccum += dt;
  if (fx.ambientSpawnAccum >= 0.24 && ambientCount < 24) {
    fx.ambientSpawnAccum = 0;
    spawnAmbientParticle(fx, biome);
  }
  if (phase === "slowmo_entry") {
    fx.streakSpawnAccum += dt;
    if (fx.streakSpawnAccum >= 0.055 && fx.particles.length < 110) {
      fx.streakSpawnAccum = 0;
      const isSakura = nextRand(fx) < 0.45;
      fx.particles.push({
        x: VIRTUAL_W + 18,
        y: 22 + nextRand(fx) * (PC_FEET_Y - 36),
        vx: isSakura ? -160 - nextRand(fx) * 90 : -260 - nextRand(fx) * 140,
        vy: isSakura ? 26 + nextRand(fx) * 22 : 18 + nextRand(fx) * 14,
        size: isSakura ? 3 : 12 + Math.floor(nextRand(fx) * 18),
        color: isSakura ? "#ffc4da" : "#fff4d6",
        alpha: isSakura ? 0.9 : 0.45,
        ageSec: 0,
        maxAgeSec: 0.75,
        gravity: 0,
        kind: isSakura ? "petal" : "streak",
        swayPhase: nextRand(fx) * Math.PI * 2,
        swayAmp: isSakura ? 12 : 0,
        ambient: false
      });
    }
  }
  if (phase === "stage_clear") {
    fx.confettiSpawnAccum += dt;
    if (fx.confettiSpawnAccum >= 0.065 && fx.particles.length < 110) {
      fx.confettiSpawnAccum = 0;
      const confettiColors = ["#ffd94a", "#fff4a8", "#ffb8d0", "#ffe3ed", "#ff667a", "#42e8ff"];
      fx.particles.push({
        x: nextRand(fx) * VIRTUAL_W,
        y: -8,
        vx: (nextRand(fx) - 0.5) * 42,
        vy: 34 + nextRand(fx) * 38,
        size: nextRand(fx) > 0.5 ? 3 : 2,
        color: confettiColors[Math.floor(nextRand(fx) * confettiColors.length)],
        alpha: 0.95,
        ageSec: 0,
        maxAgeSec: 3.6 + nextRand(fx) * 1.4,
        gravity: 12,
        kind: "confetti",
        swayPhase: nextRand(fx) * Math.PI * 2,
        swayAmp: 24,
        ambient: false
      });
    }
  }
  const ambientTimeScale = 1 - fx.slowMoFactor * 0.72;
  for (let i = fx.particles.length - 1;i >= 0; i--) {
    const p = fx.particles[i];
    const stepDt = p.ambient ? dt * ambientTimeScale : dt;
    p.ageSec += stepDt;
    if (p.ageSec >= p.maxAgeSec || p.x < -48 || p.x > VIRTUAL_W + 48 || p.y < -48 || p.y > VIRTUAL_H + 32) {
      fx.particles.splice(i, 1);
      continue;
    }
    p.vy += p.gravity * stepDt;
    const sway = p.swayAmp > 0 ? Math.sin(p.ageSec * 3.2 + p.swayPhase) * p.swayAmp : 0;
    p.x += (p.vx + sway) * stepDt;
    p.y += p.vy * stepDt;
  }
  for (let i = fx.floatingTexts.length - 1;i >= 0; i--) {
    const ft = fx.floatingTexts[i];
    ft.ageSec += dt;
    if (ft.ageSec >= ft.maxAgeSec) {
      fx.floatingTexts.splice(i, 1);
      continue;
    }
    ft.y += ft.vy * dt;
    ft.vy *= Math.exp(-1.8 * dt);
  }
}
function wrapJapaneseLines(ctx, text, maxWidth, maxLines) {
  if (ctx.measureText(text).width <= maxWidth || maxLines <= 1) {
    return [text];
  }
  const chars = Array.from(text);
  const lines = [];
  let current = "";
  for (let i = 0;i < chars.length; i++) {
    const next = current + chars[i];
    if (current.length > 0 && ctx.measureText(next).width > maxWidth && lines.length < maxLines - 1) {
      lines.push(current);
      current = chars[i];
    } else {
      current = next;
    }
  }
  if (current)
    lines.push(current);
  return lines;
}
function drawAdaptiveEncounterGlyph(ctx, glyph, kind, centerX, centerY, boxW, boxH, subLabel, badgeLabel, overrideColor) {
  const padX = Math.max(10, Math.round(boxW * 0.12));
  const maxTextW = Math.max(24, boxW - padX * 2);
  const isBoss = kind === "boss";
  const charLen = Array.from(glyph).length;
  ctx.save();
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  const primaryColor = overrideColor ?? (isBoss ? "#fff7dc" : "#1a1020");
  const shadowColor = overrideColor ? "rgba(255, 255, 255, 0.7)" : isBoss ? "#120612" : "rgba(255, 245, 220, 0.75)";
  if (kind === "character" && charLen <= 2) {
    const targetSize = Math.round(Math.min(boxH * 0.58, maxTextW * (charLen === 1 ? 0.85 : 0.52)));
    const fontSize = clamp(targetSize, 22, 62);
    ctx.font = `900 ${fontSize}px "Noto Sans JP", "DotGothic16", sans-serif`;
    const textY = Math.round(centerY - (subLabel ? boxH * 0.06 : 0));
    ctx.fillStyle = shadowColor;
    ctx.fillText(glyph, Math.round(centerX) + 1, textY + 2);
    ctx.fillStyle = primaryColor;
    ctx.fillText(glyph, Math.round(centerX), textY);
  } else if (kind === "miniboss" || charLen <= 6) {
    let fontSize = Math.round(Math.min(boxH * 0.42, 34));
    ctx.font = `900 ${fontSize}px "Noto Sans JP", "DotGothic16", sans-serif`;
    while (fontSize > 14 && ctx.measureText(glyph).width > maxTextW) {
      fontSize -= 2;
      ctx.font = `900 ${fontSize}px "Noto Sans JP", "DotGothic16", sans-serif`;
    }
    const textY = Math.round(centerY - (subLabel ? boxH * 0.08 : 0));
    ctx.fillStyle = shadowColor;
    ctx.fillText(glyph, Math.round(centerX) + 1, textY + 2);
    ctx.fillStyle = primaryColor;
    ctx.fillText(glyph, Math.round(centerX), textY);
  } else {
    let fontSize = Math.round(Math.min(boxH * 0.27, 22));
    ctx.font = `700 ${fontSize}px "Noto Sans JP", "DotGothic16", sans-serif`;
    let lines = wrapJapaneseLines(ctx, glyph, maxTextW, 2);
    while (fontSize > 12 && lines.some((line) => ctx.measureText(line).width > maxTextW)) {
      fontSize -= 1;
      ctx.font = `700 ${fontSize}px "Noto Sans JP", "DotGothic16", sans-serif`;
      lines = wrapJapaneseLines(ctx, glyph, maxTextW, 2);
    }
    const lineHeight = Math.round(fontSize * 1.32);
    const totalH = lines.length * lineHeight;
    const baseCenterY = centerY - (subLabel || badgeLabel ? Math.round(boxH * 0.07) : 0);
    const startY = Math.round(baseCenterY - totalH / 2 + lineHeight / 2);
    for (let i = 0;i < lines.length; i++) {
      const ly = startY + i * lineHeight;
      ctx.fillStyle = shadowColor;
      ctx.fillText(lines[i], Math.round(centerX) + 1, ly + 2);
      ctx.fillStyle = primaryColor;
      ctx.fillText(lines[i], Math.round(centerX), ly);
    }
  }
  const footerText = subLabel || badgeLabel;
  if (footerText && !overrideColor) {
    const maxFooterW = Math.max(24, boxW - 18);
    let subSize = clamp(Math.round(boxH * 0.125), 9, 12);
    ctx.font = `800 ${subSize}px "Noto Sans JP", system-ui, sans-serif`;
    while (subSize > 8 && ctx.measureText(footerText).width > maxFooterW) {
      subSize -= 1;
      ctx.font = `800 ${subSize}px "Noto Sans JP", system-ui, sans-serif`;
    }
    ctx.fillStyle = isBoss ? "#f7ca3e" : "#7a3b26";
    ctx.fillText(footerText, Math.round(centerX), Math.round(centerY + boxH * 0.35), maxFooterW);
  }
  ctx.restore();
}
function drawSamuraiSlashVfx(ctx, slash, scaleX, scaleY, px) {
  const t = clamp(slash.elapsedSec / slash.durationSec, 0, 1);
  if (t >= 1)
    return;
  const cx = Math.round(slash.targetX * scaleX);
  const cy = Math.round(slash.targetY * scaleY);
  const radius = Math.round(Math.min(scaleX, scaleY) * 58);
  const sweep = easeOutCubic(Math.min(1, t / 0.42));
  const fade = t < 0.35 ? 1 : clamp(1 - (t - 0.35) / 0.65, 0, 1);
  ctx.save();
  ctx.imageSmoothingEnabled = false;
  ctx.globalAlpha = fade;
  const startAngle = -Math.PI * 0.88;
  const endAngle = startAngle + Math.PI * 1.08 * sweep;
  const steps = 22;
  for (let i = 0;i <= steps; i++) {
    const frac = i / steps;
    const ang = startAngle + (endAngle - startAngle) * frac;
    const profile = Math.sin(frac * Math.PI);
    const thickness = Math.max(px, Math.round(profile * px * 5.5));
    const sx = Math.round(cx + Math.cos(ang) * radius * 1.15 - radius * 0.18);
    const sy = Math.round(cy + Math.sin(ang) * radius * 0.82);
    ctx.fillStyle = "#d42238";
    ctx.fillRect(sx - thickness, sy - thickness, thickness * 2 + px, thickness * 2 + px);
    ctx.fillStyle = "#ff9838";
    ctx.fillRect(sx - Math.round(thickness * 0.72), sy - Math.round(thickness * 0.72), Math.max(px, Math.round(thickness * 1.5)), Math.max(px, Math.round(thickness * 1.5)));
    ctx.fillStyle = frac > 0.45 ? "#fffbe0" : "#ffd94a";
    ctx.fillRect(sx - Math.round(thickness * 0.35), sy - Math.round(thickness * 0.35), Math.max(px, Math.round(thickness * 0.8)), Math.max(px, Math.round(thickness * 0.8)));
  }
  if (t < 0.32) {
    const glintAlpha = 1 - t / 0.32;
    ctx.globalAlpha = glintAlpha;
    const arm = Math.round(px * (10 + t * 24));
    ctx.fillStyle = "#fff9d6";
    ctx.fillRect(cx - arm, cy - px, arm * 2, px * 2);
    ctx.fillRect(cx - px, cy - Math.round(arm * 0.7), px * 2, Math.round(arm * 1.4));
  }
  ctx.restore();
}
function drawNinjaSlashVfx(ctx, slash, scaleX, scaleY, px) {
  const t = clamp(slash.elapsedSec / slash.durationSec, 0, 1);
  if (t >= 1)
    return;
  const cx = Math.round(slash.targetX * scaleX);
  const cy = Math.round(slash.targetY * scaleY);
  const spanX = Math.round(52 * scaleX);
  const spanY = Math.round(44 * scaleY);
  const fade = t < 0.38 ? 1 : clamp(1 - (t - 0.38) / 0.62, 0, 1);
  const drawRazorLine = (x1, y1, x2, y2, progress) => {
    if (progress <= 0)
      return;
    const p = easeOutCubic(clamp(progress, 0, 1));
    const segments = 20;
    for (let i = 0;i <= segments; i++) {
      const f = i / segments * p;
      const sx = Math.round(x1 + (x2 - x1) * f);
      const sy = Math.round(y1 + (y2 - y1) * f);
      const edgeTaper = Math.sin(i / segments * Math.PI);
      const w = Math.max(px, Math.round((1.2 + edgeTaper * 2.8) * px));
      ctx.fillStyle = "#2c42a8";
      ctx.fillRect(sx - w, sy - w, w * 2, w * 2);
      ctx.fillStyle = "#38e4ff";
      const cw = Math.max(px, Math.round(w * 0.65));
      ctx.fillRect(sx - cw, sy - cw, cw * 2, cw * 2);
      ctx.fillStyle = "#ebffff";
      ctx.fillRect(sx - Math.round(px * 0.5), sy - Math.round(px * 0.5), px, px);
    }
  };
  ctx.save();
  ctx.imageSmoothingEnabled = false;
  ctx.globalAlpha = fade;
  drawRazorLine(cx - spanX, cy - spanY, cx + spanX, cy + spanY, t / 0.22);
  drawRazorLine(cx + spanX, cy - spanY * 0.9, cx - spanX, cy + spanY * 0.9, (t - 0.08) / 0.22);
  if (t >= 0.08 && t < 0.42) {
    const f = 1 - (t - 0.08) / 0.34;
    ctx.globalAlpha = f;
    const d = Math.round(px * (5 + (1 - f) * 8));
    ctx.fillStyle = "#e8ffff";
    ctx.fillRect(cx - d, cy - px, d * 2, px * 2);
    ctx.fillRect(cx - px, cy - d, px * 2, d * 2);
  }
  ctx.restore();
}
function drawSplitGlyphEffect(ctx, split, scaleX, scaleY, px) {
  const t = clamp(split.elapsedSec / split.durationSec, 0, 1);
  if (t >= 1)
    return;
  const cx = Math.round(split.centerX * scaleX);
  const cy = Math.round(split.centerY * scaleY);
  const boxW = Math.round(split.boxW * scaleX);
  const boxH = Math.round(split.boxH * scaleY);
  const slideEase = easeOutCubic(t);
  const alpha = t < 0.28 ? 1 : clamp(1 - (t - 0.28) / 0.72, 0, 1);
  const isWhiteFlash = split.elapsedSec < split.whiteFlashSec;
  const angle = split.sliceAngle;
  const cosA = Math.cos(angle);
  const sinA = Math.sin(angle);
  const sepDist = slideEase * Math.round(22 * Math.min(scaleX, scaleY));
  const shearDist = slideEase * Math.round(14 * Math.min(scaleX, scaleY));
  const dropY = t * t * Math.round(28 * scaleY);
  const clipSpan = Math.max(boxW, boxH) * 1.6;
  const isBoss = split.kind === "boss";
  const cardBg = isWhiteFlash ? "#ffffff" : isBoss ? "#2b1328" : split.kind === "miniboss" ? "#fce9b3" : "#fbf0d4";
  const cardBorder = isWhiteFlash ? "#fff6bd" : isBoss ? "#f7ca3e" : "#1a1224";
  const renderHalf = (side) => {
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    ctx.globalAlpha = alpha;
    const dx = Math.round(side * (-sinA * sepDist + cosA * shearDist));
    const dy = Math.round(side * (cosA * sepDist + sinA * shearDist) + (side === 1 ? dropY : -sepDist * 0.25));
    const rot = side * slideEase * 0.16;
    ctx.translate(cx + dx, cy + dy);
    ctx.rotate(rot);
    ctx.beginPath();
    if (side === -1) {
      ctx.moveTo(-clipSpan * cosA, -clipSpan * sinA);
      ctx.lineTo(clipSpan * cosA, clipSpan * sinA);
      ctx.lineTo(clipSpan * cosA + clipSpan * sinA, clipSpan * sinA - clipSpan * cosA);
      ctx.lineTo(-clipSpan * cosA + clipSpan * sinA, -clipSpan * sinA - clipSpan * cosA);
    } else {
      ctx.moveTo(-clipSpan * cosA, -clipSpan * sinA);
      ctx.lineTo(clipSpan * cosA, clipSpan * sinA);
      ctx.lineTo(clipSpan * cosA - clipSpan * sinA, clipSpan * sinA + clipSpan * cosA);
      ctx.lineTo(-clipSpan * cosA - clipSpan * sinA, -clipSpan * sinA + clipSpan * cosA);
    }
    ctx.closePath();
    ctx.clip();
    const halfW = Math.round(boxW / 2);
    const halfH = Math.round(boxH / 2);
    ctx.fillStyle = cardBorder;
    ctx.fillRect(-halfW - px, -halfH - px, boxW + px * 2, boxH + px * 2);
    ctx.fillStyle = cardBg;
    ctx.fillRect(-halfW, -halfH, boxW, boxH);
    drawAdaptiveEncounterGlyph(ctx, split.glyph, split.kind, 0, 0, boxW, boxH, split.subLabel, undefined, isWhiteFlash ? "#ffffff" : undefined);
    ctx.restore();
  };
  renderHalf(-1);
  renderHalf(1);
  if (t < 0.26) {
    ctx.save();
    ctx.globalAlpha = 1 - t / 0.26;
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = Math.max(2, px * 1.4);
    ctx.beginPath();
    const lineHalf = Math.round(Math.max(boxW, boxH) * 0.72);
    ctx.moveTo(cx - cosA * lineHalf, cy - sinA * lineHalf);
    ctx.lineTo(cx + cosA * lineHalf, cy + sinA * lineHalf);
    ctx.stroke();
    ctx.restore();
  }
}
function drawKoEchoVisuals(ctx, echo, scaleX, scaleY, px) {
  const t = clamp(echo.elapsedSec / echo.durationSec, 0, 1);
  if (t >= 1)
    return;
  const ox = Math.round(echo.originX * scaleX);
  const oy = Math.round(echo.originY * scaleY);
  const scaleMin = Math.min(scaleX, scaleY);
  ctx.save();
  ctx.imageSmoothingEnabled = false;
  for (let i = 0;i < 4; i++) {
    const ringStart = i * 0.12;
    const rt = clamp((t - ringStart) / 0.65, 0, 1);
    if (rt <= 0 || rt >= 1)
      continue;
    const ease = easeOutCubic(rt);
    const radius = Math.round((16 + ease * 88) * scaleMin);
    const ringAlpha = (1 - rt) * (i === 0 ? 0.58 : 0.36);
    ctx.strokeStyle = i % 2 === 0 ? echo.accentColor : "#ffffff";
    ctx.globalAlpha = ringAlpha;
    ctx.lineWidth = Math.max(px, Math.round(px * (1.8 - rt)));
    ctx.beginPath();
    ctx.arc(ox, oy, radius, 0, Math.PI * 2);
    ctx.stroke();
  }
  for (let i = 0;i < 2; i++) {
    const gt = clamp((t - i * 0.16) / 0.62, 0, 1);
    if (gt <= 0 || gt >= 1)
      continue;
    const glyphScale = 1 + easeOutQuad(gt) * (0.45 + i * 0.25);
    ctx.save();
    ctx.globalAlpha = (1 - gt) * 0.26;
    ctx.translate(ox, Math.round(oy - gt * 16 * scaleY));
    ctx.scale(glyphScale, glyphScale);
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    const isShort = Array.from(echo.glyph).length <= 2;
    const baseSize = Math.round((isShort ? 36 : 18) * scaleMin);
    ctx.font = `900 ${baseSize}px "Noto Sans JP", "DotGothic16", sans-serif`;
    ctx.fillStyle = echo.accentColor;
    ctx.fillText(echo.glyph, 0, 0);
    ctx.restore();
  }
  const cleanRomaji = echo.romaji.trim();
  if (cleanRomaji.length > 0) {
    const echoes = [
      { text: `${cleanRomaji.toUpperCase()}!`, delay: 0.04, driftX: 0, fontMul: 1 },
      { text: `${cleanRomaji.toLowerCase()}...`, delay: 0.22, driftX: -22, fontMul: 0.82 },
      { text: `${cleanRomaji.toLowerCase()}...`, delay: 0.42, driftX: 20, fontMul: 0.68 }
    ];
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    for (let i = 0;i < echoes.length; i++) {
      const e = echoes[i];
      const et = clamp((t - e.delay) / 0.62, 0, 1);
      if (et <= 0 || et >= 1)
        continue;
      const fade = et < 0.15 ? et / 0.15 : 1 - (et - 0.15) / 0.85;
      const ex = Math.round(ox + (e.driftX + Math.sin(et * 5 + i) * 5) * scaleX);
      const ey = Math.round(oy - (22 + easeOutQuad(et) * 56 + i * 10) * scaleY);
      const fontSize = Math.max(8, Math.round(12 * e.fontMul * scaleMin));
      ctx.globalAlpha = clamp(fade * (1 - i * 0.16), 0, 1);
      ctx.font = `700 ${fontSize}px "Press Start 2P", monospace`;
      ctx.fillStyle = "#120b1a";
      ctx.fillText(e.text, ex - 1, ey);
      ctx.fillText(e.text, ex + 1, ey);
      ctx.fillText(e.text, ex, ey - 1);
      ctx.fillText(e.text, ex, ey + 1);
      ctx.fillStyle = i === 0 ? echo.accentColor : "#f7f4ff";
      ctx.fillText(e.text, ex, ey);
    }
  }
  ctx.restore();
}
function drawHurtProjectileBurst(ctx, hurt, scaleX, scaleY, px) {
  const t = clamp(hurt.elapsedSec / 0.34, 0, 1);
  if (t >= 1)
    return;
  const startX = hurt.sourceX * scaleX;
  const startY = hurt.sourceY * scaleY;
  const endX = (PC_ANCHOR_X + 6) * scaleX;
  const endY = (PC_FEET_Y - 36) * scaleY;
  const bx = Math.round(startX + (endX - startX) * easeOutCubic(t));
  const by = Math.round(startY + (endY - startY) * easeOutCubic(t));
  ctx.save();
  ctx.imageSmoothingEnabled = false;
  ctx.globalAlpha = 1 - t * 0.35;
  const trailLen = Math.round(26 * scaleX * (1 - t * 0.5));
  ctx.fillStyle = "#c81d38";
  ctx.fillRect(bx - px * 2, by - px * 2, trailLen + px * 4, px * 4);
  ctx.fillStyle = "#ff6b4a";
  ctx.fillRect(bx - px, by - px, Math.round(trailLen * 0.7) + px * 2, px * 2);
  ctx.fillStyle = "#fff5b8";
  ctx.fillRect(bx, by - Math.round(px * 0.5), px * 3, px);
  ctx.restore();
}
function drawHeartOrbApproach(ctx, pickup, width, scaleX, scaleY, px, timeSec) {
  if (!pickup.collected) {
    const startX = width + 24 * scaleX;
    const targetX = (PC_ANCHOR_X + 26) * scaleX;
    const orbX = Math.round(startX + (targetX - startX) * easeOutQuad(pickup.approachProgress));
    const orbY = Math.round((PC_FEET_Y - 36) * scaleY);
    const orbPx = Math.max(2, Math.round(px * 1.15));
    if (pickup.isBonus) {
      drawBonusHeartOrb(ctx, orbX, orbY, orbPx, timeSec);
    } else {
      const bobY = Math.round(Math.sin(timeSec * 4.5) * orbPx * 1.5);
      const cy = orbY + bobY;
      const pulse = 0.24 + 0.14 * Math.sin(timeSec * 5.2);
      ctx.save();
      ctx.imageSmoothingEnabled = false;
      ctx.fillStyle = `rgba(255, 96, 128, ${pulse.toFixed(2)})`;
      ctx.fillRect(orbX - orbPx * 8, cy - orbPx * 7, orbPx * 16, orbPx * 14);
      ctx.fillStyle = `rgba(255, 224, 120, ${(pulse * 0.85).toFixed(2)})`;
      ctx.fillRect(orbX - orbPx * 6, cy - orbPx * 5, orbPx * 12, orbPx * 10);
      const heartW = 11 * orbPx;
      const heartH = 10 * orbPx;
      drawHeartIcon(ctx, "full", orbX - heartW / 2, cy - heartH / 2, orbPx, timeSec);
      for (let i = 0;i < 4; i++) {
        const ang = timeSec * 2.8 + i * Math.PI / 2;
        const sx = Math.round(orbX + Math.cos(ang) * orbPx * 8);
        const sy = Math.round(cy + Math.sin(ang) * orbPx * 6);
        ctx.fillStyle = i % 2 === 0 ? "#fff0f3" : "#ffd94a";
        ctx.fillRect(sx, sy, orbPx, orbPx);
      }
      ctx.restore();
    }
  } else {
    const t = clamp(pickup.collectElapsedSec / 0.45, 0, 1);
    if (t < 1) {
      const cx = Math.round((PC_ANCHOR_X + 26) * scaleX);
      const cy = Math.round((PC_FEET_Y - 36) * scaleY);
      const r = Math.round((8 + easeOutCubic(t) * 44) * Math.min(scaleX, scaleY));
      ctx.save();
      ctx.globalAlpha = (1 - t) * 0.7;
      ctx.strokeStyle = pickup.isBonus ? "#42e8ff" : "#ffd94a";
      ctx.lineWidth = Math.max(2, px);
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
  }
}
function drawSlowMoOverlay(ctx, width, height, slowMoFactor, phase, timeSec, px) {
  if (slowMoFactor <= 0.04)
    return;
  ctx.save();
  ctx.imageSmoothingEnabled = false;
  const vigAlpha = (phase === "slowmo_entry" ? 0.42 : 0.18) * slowMoFactor;
  const edgeW = Math.round(width * 0.14);
  const edgeH = Math.round(height * 0.14);
  ctx.fillStyle = `rgba(10, 8, 22, ${vigAlpha.toFixed(3)})`;
  ctx.fillRect(0, 0, edgeW, height);
  ctx.fillRect(width - edgeW, 0, edgeW, height);
  ctx.fillRect(0, 0, width, edgeH);
  ctx.fillRect(0, height - edgeH, width, edgeH);
  if (phase === "slowmo_entry") {
    ctx.strokeStyle = `rgba(255, 244, 210, ${(0.24 * slowMoFactor).toFixed(3)})`;
    ctx.lineWidth = Math.max(1, Math.round(px * 0.75));
    for (let i = 0;i < 8; i++) {
      const phaseShift = (timeSec * 3.5 + i * 0.37) % 1;
      const startX = width - Math.round(phaseShift * width * 0.45) + i % 2 * 28;
      const startY = Math.round(i / 8 * height * 0.72);
      const len = Math.round(width * (0.16 + i % 3 * 0.05));
      ctx.beginPath();
      ctx.moveTo(startX, startY);
      ctx.lineTo(startX - len, startY + Math.round(len * 0.22));
      ctx.stroke();
    }
  }
  ctx.restore();
}
function drawParticles(ctx, particles, scaleX, scaleY, px) {
  if (particles.length === 0)
    return;
  ctx.save();
  ctx.imageSmoothingEnabled = false;
  for (let i = 0;i < particles.length; i++) {
    const p = particles[i];
    const lifeFrac = clamp(p.ageSec / p.maxAgeSec, 0, 1);
    const fade = lifeFrac > 0.7 ? 1 - (lifeFrac - 0.7) / 0.3 : 1;
    const x = Math.round(p.x * scaleX);
    const y = Math.round(p.y * scaleY);
    const size = Math.max(1, Math.round(p.size * Math.min(scaleX, scaleY) * 0.9));
    ctx.globalAlpha = clamp(p.alpha * fade, 0, 1);
    ctx.fillStyle = p.color;
    if (p.kind === "streak") {
      ctx.fillRect(x, y, Math.max(px * 4, size), Math.max(1, Math.round(px * 0.6)));
    } else if (p.kind === "mist") {
      ctx.fillRect(x, y, size * 2, Math.max(px * 2, Math.round(size * 0.45)));
    } else if (p.kind === "leaf" || p.kind === "petal") {
      ctx.fillRect(x, y, Math.max(px, size + 1), Math.max(1, Math.round(size * 0.7)));
    } else {
      ctx.fillRect(x, y, size, size);
    }
  }
  ctx.restore();
}
function drawFloatingTexts(ctx, texts, scaleX, scaleY) {
  if (texts.length === 0)
    return;
  const scaleMin = Math.min(scaleX, scaleY);
  ctx.save();
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  for (let i = 0;i < texts.length; i++) {
    const ft = texts[i];
    const lifeFrac = clamp(ft.ageSec / ft.maxAgeSec, 0, 1);
    const alpha = lifeFrac < 0.1 ? lifeFrac / 0.1 : lifeFrac > 0.65 ? 1 - (lifeFrac - 0.65) / 0.35 : 1;
    const x = Math.round(ft.x * scaleX);
    const y = Math.round(ft.y * scaleY);
    const size = Math.max(8, Math.round(ft.fontSize * scaleMin));
    ctx.globalAlpha = clamp(alpha, 0, 1);
    ctx.font = `700 ${size}px "Press Start 2P", monospace`;
    ctx.fillStyle = ft.outlineColor;
    ctx.fillText(ft.text, x - 1, y);
    ctx.fillText(ft.text, x + 1, y);
    ctx.fillText(ft.text, x, y - 1);
    ctx.fillText(ft.text, x, y + 1);
    ctx.fillText(ft.text, x, y + 2);
    ctx.fillStyle = ft.color;
    ctx.fillText(ft.text, x, y);
  }
  ctx.restore();
}
function resolveEffectiveAnimState(scene) {
  if (scene.playerAnimState) {
    return scene.playerAnimState;
  }
  switch (scene.phase) {
    case "walking":
    case "heart_pickup":
      return "walk";
    case "slowmo_entry":
      return "slowmo";
    case "combat":
      return "ready";
    case "slash_resolve":
      return scene.fx.slashFx ? "slash" : "walk";
    case "hurt_resolve":
      return "hurt";
    case "stage_clear":
      return "victory";
    case "stage_defeat":
      return "defeat";
    default:
      return "idle";
  }
}
export function renderQuestScene(ctx, width, height, scene, timeSec) {
  const w = Math.max(1, Math.round(width));
  const h = Math.max(1, Math.round(height));
  const scaleX = w / VIRTUAL_W;
  const scaleY = h / VIRTUAL_H;
  const px = Math.max(2, Math.round(Math.min(w, h) / 110));
  const { fx, biome, skin, phase, encounter } = scene;
  ctx.save();
  ctx.imageSmoothingEnabled = false;
  const shakeX = Math.round(fx.screenShakeX * scaleX);
  const shakeY = Math.round(fx.screenShakeY * scaleY);
  if (shakeX !== 0 || shakeY !== 0) {
    ctx.translate(shakeX, shakeY);
  }
  drawParallaxBiome(ctx, w, h, biome, fx.scrollX, timeSec, fx.slowMoFactor);
  drawSlowMoOverlay(ctx, w, h, fx.slowMoFactor, phase, timeSec, px);
  if (phase === "stage_clear") {
    const beamX = Math.round(PC_ANCHOR_X * scaleX);
    const pulse = 0.12 + 0.06 * Math.sin(timeSec * 3.5);
    ctx.fillStyle = `rgba(255, 224, 118, ${pulse.toFixed(3)})`;
    ctx.fillRect(beamX - px * 16, 0, px * 32, Math.round(h * 0.8));
    ctx.fillStyle = `rgba(255, 248, 196, ${(pulse * 0.85).toFixed(3)})`;
    ctx.fillRect(beamX - px * 9, 0, px * 18, Math.round(h * 0.8));
  }
  const charPx = Math.max(2, Math.round(Math.min(w, h) / 68));
  const spriteW = 18 * charPx;
  const spriteH = 18 * charPx;
  const animState = resolveEffectiveAnimState(scene);
  const pose = resolvePlayerPose(animState, timeSec);
  const walkBob = animState === "walk" ? Math.round(Math.abs(Math.sin(timeSec * 11)) * -charPx * 0.5) : animState === "idle" || animState === "ready" ? Math.round(Math.sin(timeSec * 3.4) * charPx * 0.25) : 0;
  const pcCenterX = Math.round((PC_ANCHOR_X + fx.pcOffsetX) * scaleX);
  const pcFeetY = Math.round((PC_FEET_Y + fx.pcOffsetY) * scaleY);
  const pcDrawX = Math.round(pcCenterX - spriteW / 2);
  const pcDrawY = Math.round(pcFeetY - spriteH + walkBob);
  ctx.fillStyle = "rgba(10, 8, 18, 0.48)";
  ctx.fillRect(Math.round(pcCenterX - spriteW * 0.34), Math.round(PC_FEET_Y * scaleY - charPx), Math.round(spriteW * 0.68), charPx * 2);
  if (skin === "ninja" && fx.slashFx && fx.slashFx.elapsedSec < 0.38) {
    const trailFade = 1 - fx.slashFx.elapsedSec / 0.38;
    for (let i = 1;i <= 3; i++) {
      ctx.save();
      ctx.globalAlpha = trailFade * (0.34 - i * 0.08);
      drawPlayerCharacter(ctx, skin, "slash", pcDrawX - Math.round(i * 11 * scaleX), pcDrawY + Math.round(i * 1.5), charPx, false);
      ctx.restore();
    }
  }
  const hurtFlicker = fx.hurtFx !== null && fx.hurtFx.elapsedSec < 0.45 && Math.floor(fx.hurtFx.elapsedSec * 22) % 2 === 0;
  if (hurtFlicker) {
    ctx.save();
    ctx.globalAlpha = 0.72;
    drawPlayerCharacter(ctx, skin, pose, pcDrawX, pcDrawY, charPx, false);
    ctx.fillStyle = "rgba(255, 68, 92, 0.28)";
    ctx.fillRect(pcDrawX + charPx * 2, pcDrawY + charPx * 2, spriteW - charPx * 4, spriteH - charPx * 3);
    ctx.restore();
  } else {
    drawPlayerCharacter(ctx, skin, pose, pcDrawX, pcDrawY, charPx, false);
  }
  if (phase === "slowmo_entry" && fx.slowMoFactor > 0.35) {
    const glintPulse = Math.sin(timeSec * 14) * 0.5 + 0.5;
    const gx = pcDrawX + Math.round(spriteW * 0.92);
    const gy = pcDrawY + Math.round(spriteH * 0.52);
    ctx.save();
    ctx.globalAlpha = 0.45 + glintPulse * 0.55;
    ctx.fillStyle = skin === "samurai" ? "#fff4a8" : "#bdfbff";
    ctx.fillRect(gx - px * 3, gy, px * 6, px);
    ctx.fillRect(gx, gy - px * 3, px, px * 6);
    ctx.restore();
  }
  const showActiveEnemy = encounter !== null && (phase === "slowmo_entry" || phase === "combat" || phase === "hurt_resolve") && fx.splitGlyphFx === null;
  if (showActiveEnemy && encounter) {
    const layout = getEnemyLayoutVirtual(encounter.kind);
    const boxW = Math.round(layout.boxW * scaleX);
    const boxH = Math.round(layout.boxH * scaleY);
    const targetX = Math.round(layout.cx * scaleX);
    const targetY = Math.round(layout.cy * scaleY);
    const enterEase = phase === "slowmo_entry" ? easeOutCubic(fx.enemyEnterProgress) : 1;
    const offscreenX = w + Math.round(boxW * 0.72);
    const drawCx = Math.round(offscreenX + (targetX - offscreenX) * enterEase);
    const carrierPx = Math.max(2, Math.round(px * 1.2));
    const timerRatio = encounter.timerMaxSec > 0 ? clamp(encounter.timerRemainingSec / encounter.timerMaxSec, 0, 1) : 1;
    const isDanger = phase === "combat" && timerRatio < 0.3;
    const dangerUrgency = isDanger ? clamp(1 - timerRatio / 0.3, 0, 1) : 0;
    const dangerJitterX = isDanger && timerRatio < 0.14 ? Math.round(Math.sin(timeSec * 52) * px * 0.85) : 0;
    if (phase === "slowmo_entry" && enterEase < 0.94) {
      ctx.save();
      ctx.globalAlpha = 0.16 * (1 - enterEase);
      drawEnemyCarrier(ctx, encounter.kind, drawCx + Math.round(18 * scaleX), targetY, boxW, boxH, timeSec, encounter.tier, carrierPx);
      ctx.restore();
    }
    if (isDanger) {
      const pulse = 0.2 + (0.24 + dangerUrgency * 0.2) * (Math.sin(timeSec * (8 + dangerUrgency * 10)) * 0.5 + 0.5);
      const pad = Math.round(px * (5 + dangerUrgency * 3));
      ctx.fillStyle = `rgba(235, 34, 62, ${pulse.toFixed(3)})`;
      ctx.fillRect(Math.round(drawCx - boxW / 2) - pad, Math.round(targetY - boxH / 2) - pad, boxW + pad * 2, boxH + pad * 2);
    }
    drawEnemyCarrier(ctx, encounter.kind, drawCx + dangerJitterX, targetY, boxW, boxH, timeSec, encounter.tier, carrierPx);
    const floatOffset = Math.round(Math.sin(timeSec * (encounter.kind === "boss" ? 2.4 : 3.2)) * carrierPx * 1.4);
    drawAdaptiveEncounterGlyph(ctx, encounter.displayGlyph, encounter.kind, drawCx + dangerJitterX, targetY + floatOffset, boxW, boxH, encounter.subLabel, encounter.kind === "boss" ? encounter.badgeLabel : undefined);
  }
  if (fx.heartPickupFx) {
    drawHeartOrbApproach(ctx, fx.heartPickupFx, w, scaleX, scaleY, px, timeSec);
  }
  if (fx.splitGlyphFx) {
    drawSplitGlyphEffect(ctx, fx.splitGlyphFx, scaleX, scaleY, px);
  }
  if (fx.slashFx) {
    if (fx.slashFx.skin === "samurai") {
      drawSamuraiSlashVfx(ctx, fx.slashFx, scaleX, scaleY, px);
    } else {
      drawNinjaSlashVfx(ctx, fx.slashFx, scaleX, scaleY, px);
    }
  }
  if (fx.hurtFx) {
    drawHurtProjectileBurst(ctx, fx.hurtFx, scaleX, scaleY, px);
  }
  if (fx.koEchoFx) {
    drawKoEchoVisuals(ctx, fx.koEchoFx, scaleX, scaleY, px);
  }
  drawParticles(ctx, fx.particles, scaleX, scaleY, px);
  drawFloatingTexts(ctx, fx.floatingTexts, scaleX, scaleY);
  if (phase === "stage_defeat") {
    ctx.fillStyle = "rgba(18, 8, 24, 0.52)";
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = "rgba(140, 22, 42, 0.16)";
    ctx.fillRect(0, Math.round(h * 0.55), w, Math.round(h * 0.45));
  }
  if (fx.screenFlashColor && fx.screenFlashAlpha > 0.005) {
    ctx.save();
    ctx.globalAlpha = clamp(fx.screenFlashAlpha, 0, 0.75);
    ctx.fillStyle = fx.screenFlashColor;
    ctx.fillRect(-shakeX, -shakeY, w, h);
    ctx.restore();
  }
  ctx.restore();
}
