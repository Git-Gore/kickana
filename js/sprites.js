export function drawPixelSprite(ctx, grid, palette, x, y, pixelSize, flipX = false) {
  const rows = grid.length;
  if (rows === 0)
    return;
  const cols = grid[0].length;
  const ps = Math.max(1, Math.round(pixelSize));
  const originX = Math.round(x);
  const originY = Math.round(y);
  ctx.save();
  ctx.imageSmoothingEnabled = false;
  for (let row = 0;row < rows; row++) {
    const line = grid[row];
    const py = originY + row * ps;
    let col = 0;
    while (col < cols) {
      const ch = line[col];
      if (!ch || ch === "." || ch === " ") {
        col++;
        continue;
      }
      let runEnd = col + 1;
      while (runEnd < cols && line[runEnd] === ch) {
        runEnd++;
      }
      const color = palette[ch];
      if (color) {
        ctx.fillStyle = color;
        const runLen = runEnd - col;
        const drawCol = flipX ? cols - runEnd : col;
        ctx.fillRect(originX + drawCol * ps, py, runLen * ps, ps);
      }
      col = runEnd;
    }
  }
  ctx.restore();
}
function fillPx(ctx, x, y, w, h, color) {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}
function drawDitherBand(ctx, width, y, px, color, density = 1) {
  ctx.fillStyle = color;
  const step = px * 2;
  const ry = Math.round(y);
  for (let x = 0;x < width; x += step) {
    ctx.fillRect(Math.round(x), ry, px, px);
    if (density === 2) {
      ctx.fillRect(Math.round(x + px), ry + px, px, px);
    }
  }
}
export const SAMURAI_PALETTE = {
  k: "#14101c",
  r: "#8a1722",
  R: "#d42636",
  H: "#f5555d",
  g: "#b57816",
  G: "#f7c93e",
  Y: "#fff4a8",
  d: "#231e36",
  D: "#3d365c",
  w: "#cfd6e6",
  W: "#ffffff",
  s: "#c98e63",
  S: "#f2c39b",
  b: "#84a0bf",
  B: "#e6f4ff",
  h: "#4a1b28",
  f: "#ff8a47"
};
export const NINJA_PALETTE = {
  k: "#0c0e18",
  n: "#181e3b",
  N: "#2b376b",
  I: "#4a5da3",
  c: "#961526",
  C: "#e3243b",
  F: "#ff6675",
  p: "#889eb8",
  P: "#e6f3ff",
  s: "#c48b62",
  S: "#f2c39b",
  W: "#ffffff",
  b: "#6992ba",
  a: "#38e4ff",
  A: "#bdfbff",
  g: "#32384f"
};
export const SAMURAI_SPRITES = {
  idle: [
    "....k......k......",
    "...kYk....kYk.....",
    "...kGgk..kgGk.....",
    "....kGgkGkgk......",
    "...krrRRRRrrk.....",
    "..krRRHHRRRRrk....",
    "..kdrkSWkSSk..kB..",
    "..kdrkkssssk.kBbk.",
    ".krRRkgGGGgrkBbk..",
    ".kRHRkRHRRRkBbk...",
    ".krrkkRGRRGRGk....",
    "..kkkwwWWWWwhk....",
    "..kRRrWWWWwkhk....",
    ".krRRkddddk.k.....",
    ".kddDkkddDk.......",
    "..kddk.kddk.......",
    "..kRgk.kRgk.......",
    "..kkkk.kkkk......."
  ],
  walk1: [
    ".....k......k.....",
    "....kYk....kYk....",
    "....kGgk..kgGk....",
    ".....kGgkGkgk.....",
    "....krrRRRRrrk....",
    "...krRRHHRRRRrk...",
    "...kdrkSWkSSk.....",
    "...kdrkkssssk..kB.",
    "..krRRkgGGGgrkkBbk",
    "..kRHRkRHRRRkBbk..",
    "..krrkkRGRRGRGk...",
    "...kkkwwWWWWwhk...",
    "...kRRrWWWWwkhk...",
    "..krRRkddddk......",
    ".kddDkk.kddDk.....",
    ".kddk....kddk.....",
    ".kRgk....kRgk.....",
    ".kkkk.....kkkk...."
  ],
  walk2: [
    "....k......k......",
    "...kYk....kYk.....",
    "...kGgk..kgGk.....",
    "....kGgkGkgk......",
    "...krrRRRRrrk.....",
    "..krRRHHRRRRrk....",
    "..kdrkSWkSSk......",
    "..kdrkkssssk...kB.",
    ".krRRkgGGGgrk.kBbk",
    ".kRHRkRHRRRkkBbk..",
    ".krrkkRGRRGRGk....",
    "..kkkwwWWWWwhk....",
    "..kRRrWWWWwkhk....",
    "..krRRkddddk......",
    "...kddDkkdDk......",
    "...kddk.kddk......",
    "..kRgk...kRgk.....",
    "..kkkk...kkkk....."
  ],
  ready: [
    "..................",
    "....k......k......",
    "...kYk....kYk.....",
    "...kGgk..kgGk.....",
    "....kGgkGkgk......",
    "...krrRRRRrrk.....",
    "..krRRHHRRRRrk....",
    "..kdrkSWkSSk......",
    "..kdrkkssssk......",
    ".krRRkgGGGgrk..kBB",
    ".kRHRkRHRRRkGkBBbk",
    ".krrkkWWWWwwhhbbk.",
    "..kRRrWWWWwkkhhk..",
    ".krRRkddddk.......",
    ".kddDk..kddDk.....",
    "kddk.....kddk.....",
    "kRgk.....kRgk.....",
    "kkkk.....kkkk....."
  ],
  slash: [
    "............fYY...",
    ".....k.....k.fYYB.",
    "....kYk...kYk.fYBB",
    "....kGgk.kgGk..YBB",
    ".....kGgkGkgk..fBB",
    "....krrRRRRrrk.fBB",
    "...krRRHHRRRRrkYBB",
    "...kdrkSWkSSk.YBBb",
    "...kdrkksssskYBBb.",
    "..krRRkgGGGgYBBb..",
    "..kRHRkRHRRkhGb...",
    "..krrkkWWWWwhk....",
    "...kRRrWWWWwk.....",
    "..krRRkddddk......",
    ".kddDk..kddDk.....",
    "kddk.....kddk.....",
    "kRgk.....kRgk.....",
    "kkkk.....kkkk....."
  ],
  hurt: [
    "..................",
    "..k......k........",
    ".kYk....kYk.......",
    ".kGgk..kgGk.......",
    "..kGgkGkgk........",
    ".krrRRRRrrk.......",
    "krRRHHRRRRrk......",
    "kdrkSkWSkSk..k....",
    "kdrkkssssk..kBk...",
    ".kRRkgGGGgrkBbk...",
    ".kHRkRHRRRkGhk....",
    "..kkwwWWWWwhk.....",
    "..kRRrWWWWwk......",
    "..krRkddddk.......",
    ".kddDk.kddDk......",
    ".kddk...kddk......",
    "kRgk.....kRgk.....",
    "kkkk.....kkkk....."
  ],
  victory: [
    ".............Y....",
    "............YBY...",
    "....k......k.B....",
    "...kYk....kYkB....",
    "...kGgk..kgGkB....",
    "....kGgkGkgk.B....",
    "...krrRRRRrrkB....",
    "..krRRHHRRRRrb....",
    "..kdrkSWkSSk.G....",
    "..kdrkksssskhhk...",
    ".krRRkgGGGgrRrk...",
    ".kRHRkRHRRRkrrk...",
    "..kkkwwWWWWwkk....",
    "..kRRrWWWWwk......",
    "..krRRkddddk......",
    "..kddk..kddk......",
    "..kRgk..kRgk......",
    "..kkkk..kkkk......"
  ],
  defeat: [
    "..................",
    "..................",
    "..................",
    "..................",
    ".....k......k.....",
    "....kGk....kGk....",
    "....kggk..kggk....",
    ".....kggkGkgk.....",
    "....krrRRRRrrk....",
    "...krRRrRRRrrk....",
    "...kdrkkssssk.....",
    "..krRRkgGGGgrk.k..",
    "..krrkkRHRRrk.kGk.",
    "..kRRrwwWWWWkkhhk.",
    ".krRRkdddddkk.kBk.",
    ".kddDkkddddk..kBk.",
    "..kRgk.kRgk...kBk.",
    "..kkkk.kkkk....k.."
  ]
};
export const NINJA_SPRITES = {
  idle: [
    "..................",
    ".....kkkkkk.......",
    "....kNIIINNk......",
    "...kNnnppPPnk.....",
    "...kNnSWkSSnk.....",
    "...kNnnnnnnnk.....",
    ".kCkkcCCCCcCk.....",
    "kFCkccNNNNNnk..kP.",
    "kcCk.kNIINNgk.kPbk",
    ".kk..kNNNNNgkkPbk.",
    ".....knggggngPgk..",
    ".....kNNNNNNkpk...",
    "....kNNnkkNNnk....",
    "....kNNk..kNNk....",
    "....kggk..kggk....",
    "...knnk....knnk...",
    "...kggk....kggk...",
    "...kkkk....kkkk..."
  ],
  walk1: [
    "..................",
    "......kkkkkk......",
    ".....kNIIINNk.....",
    "....kNnnppPPnk....",
    "....kNnSWkSSnk....",
    "..kCkNnnnnnnnk....",
    "kFCCkcCCCCcCk.....",
    "kcckkcNNNNNnk...kP",
    ".kk..kNIINNgk..kPb",
    ".....kNNNNNgk.kPbk",
    ".....knggggngkPgk.",
    "....kNNNNNNkkpk...",
    "...kNNnk.kNNnk....",
    "..kNNk....kNNk....",
    "..kggk....kggk....",
    ".knnk......knnk...",
    ".kggk......kggk...",
    ".kkkk......kkkk..."
  ],
  walk2: [
    "......kkkkkk......",
    ".....kNIIINNk.....",
    "....kNnnppPPnk....",
    "....kNnSWkSSnk....",
    "....kNnnnnnnnk....",
    ".kCCkcCCCCcCk.....",
    "kFFCkccNNNNnk..kP.",
    ".kcckkNIINNgk.kPbk",
    ".....kNNNNNgkkPbk.",
    ".....knggggngPgk..",
    ".....kNNNNNNkpk...",
    "....kNNnkkNNnk....",
    "....kNNk.kNNk.....",
    "....kggk.kggk.....",
    "...knnk...knnk....",
    "...kggk...kggk....",
    "...kkkk...kkkk....",
    ".................."
  ],
  ready: [
    "..................",
    "..................",
    ".....kkkkkk.......",
    "....kNIIINNk......",
    "...kNnnppPPnk.....",
    "...kNnSWkSSnk.....",
    ".kCkkNnnnnnnk.....",
    "kFCCkcCCCCcCk.....",
    "kcckkcNIINNnk..kPP",
    ".kk..kNNNNNgkkPPbk",
    "....kNnggggngggbk.",
    "....kNNNNNNk.kkk..",
    "...kNNnk.kNNnk....",
    "..kNNk....kNNk....",
    ".kggk......kggk...",
    ".knnk......knnk...",
    "kggk........kggk..",
    "kkkk........kkkk.."
  ],
  slash: [
    "............aAA...",
    "...........aAAAP..",
    ".....kkkkkk.aAAPP.",
    "....kNIIINNk.AAPP.",
    "...kNnnppPPnkaAPP.",
    "kCCkNnSWkSSnkaAPP.",
    "kFFkNnnnnnnnkAAPPb",
    ".kcckcCCCCcCAAPPb.",
    "..kk.kNIINNAAPPb..",
    ".....kNNNNNgpgb...",
    "....kNnggggngk....",
    "...kNNNNNNkk......",
    "..kNNnk..kNNnk....",
    ".kNNk.....kNNk....",
    ".kggk......kggk...",
    "knnk........knnk..",
    "kggk........kggk..",
    "kkkk........kkkk.."
  ],
  hurt: [
    "..................",
    "...kkkkkk.........",
    "..kNIIINNk........",
    ".kNnnppPPnk.......",
    ".kNnSkWSknk.......",
    ".kNnnnnnnnk..k....",
    "kCkccCCCCcCkkPk...",
    "kFCkcNNNNNnkPbk...",
    ".kckkNIINNgkgk....",
    "...kNNNNNNgk......",
    "...knggggngk......",
    "...kNNNNNNk.......",
    "..kNNnk.kNNk......",
    "..kNNk...kNNk.....",
    ".kggk.....kggk....",
    ".knnk.....knnk....",
    "kggk.......kggk...",
    "kkkk.......kkkk..."
  ],
  victory: [
    "..............A...",
    ".............APA..",
    ".....kkkkkk...P...",
    "....kNIIINNk..P...",
    "...kNnnppPPnk.P...",
    "...kNnSWkSSnk.b...",
    "kCCkNnnnnnnnk.b...",
    "kFFkcCCCCcCkkpgk..",
    ".kcckcNIINNNkNNk..",
    "..kk.kNNNNNNkggk..",
    ".....knggggngkk...",
    ".....kNNNNNNk.....",
    "....kNNnk.kNNk....",
    "....kNNk..kNNk....",
    "....kggk..kggk....",
    "...knnk....knnk...",
    "...kggk....kggk...",
    "...kkkk....kkkk..."
  ],
  defeat: [
    "..................",
    "..................",
    "..................",
    "..................",
    "..................",
    ".....kkkkkk.......",
    "....kNIIINNk......",
    "...kNnnppPPnk.....",
    "...kNnnnnnnnk.....",
    "...kNcCCCCcCk.....",
    "..kcckNNNNNnk.....",
    ".kcckkNIINNnk.k...",
    ".kk..knggggngkpk..",
    "....kNNNNNNnk.kPk.",
    "...kNNnkkNNnk..kPk",
    "...kggk..kggk...k.",
    "..knnk...knnk.....",
    "..kkkk...kkkk....."
  ]
};
export const CHARACTER_SPRITES = {
  samurai: { palette: SAMURAI_PALETTE, poses: SAMURAI_SPRITES },
  ninja: { palette: NINJA_PALETTE, poses: NINJA_SPRITES }
};
export function resolvePlayerPose(animState, timeSec) {
  switch (animState) {
    case "walk":
      return Math.floor(timeSec * 6) % 2 === 0 ? "walk1" : "walk2";
    case "slowmo":
    case "ready":
      return "ready";
    case "slash":
      return "slash";
    case "hurt":
      return "hurt";
    case "victory":
      return "victory";
    case "defeat":
      return "defeat";
    case "idle":
    default:
      return "idle";
  }
}
export function drawPlayerCharacter(ctx, skin, pose, x, y, pixelSize, flipX = false) {
  const spriteSet = CHARACTER_SPRITES[skin];
  const grid = spriteSet.poses[pose];
  drawPixelSprite(ctx, grid, spriteSet.palette, x, y, pixelSize, flipX);
}
export const HEART_FULL_PALETTE = {
  k: "#240b16",
  d: "#8f1328",
  r: "#e0243d",
  h: "#ff667a",
  w: "#fff0f3"
};
export const HEART_EMPTY_PALETTE = {
  k: "#161324",
  d: "#2c2742",
  r: "#3d3759",
  h: "#564f78",
  w: "#6e6694"
};
export const BONUS_HEART_PALETTE = {
  k: "#1b1a36",
  g: "#c78c18",
  G: "#ffd94a",
  Y: "#fff7b8",
  c: "#1896b8",
  C: "#42e8ff",
  W: "#e8ffff"
};
export const HEART_GRID = [
  ".kkk...kkk.",
  "krrrk.krrrk",
  "krwhrkrhrrk",
  "krwrrrrrrdk",
  "krrrrrrrrdk",
  ".krrrrrrdk.",
  "..krrrrdk..",
  "...krrdk...",
  "....kdk....",
  ".....k....."
];
export const BONUS_HEART_GRID = [
  ".kkk...kkk.",
  "kGGgk.kgGGk",
  "kGWCgkGCCCk",
  "kGWWCGCCCck",
  "kGCCCCCCCck",
  ".kGCCCCCck.",
  "..kGCCCck..",
  "...kGCck...",
  "....kck....",
  ".....k....."
];
export const BONUS_HEART_SHIMMER_GRID = [
  ".kkk...kkk.",
  "kYYGk.kGYYk",
  "kYWWGkgCWCk",
  "kGWWCGWWCck",
  "kGCCCWWCCck",
  ".kGCCCWCck.",
  "..kGCCCck..",
  "...kGCck...",
  "....kck....",
  ".....k....."
];
export function drawHeartIcon(ctx, variant, x, y, pixelSize, timeSec = 0) {
  if (variant === "bonus") {
    const shimmer = Math.floor(timeSec * 3.5) % 2 === 1;
    drawPixelSprite(ctx, shimmer ? BONUS_HEART_SHIMMER_GRID : BONUS_HEART_GRID, BONUS_HEART_PALETTE, x, y, pixelSize);
    return;
  }
  drawPixelSprite(ctx, HEART_GRID, variant === "full" ? HEART_FULL_PALETTE : HEART_EMPTY_PALETTE, x, y, pixelSize);
}
export function drawBonusHeartOrb(ctx, centerX, centerY, pixelSize, timeSec) {
  const ps = Math.max(1, Math.round(pixelSize));
  const bobY = Math.round(Math.sin(timeSec * 4.2) * ps * 1.5);
  const cx = Math.round(centerX);
  const cy = Math.round(centerY + bobY);
  ctx.save();
  ctx.imageSmoothingEnabled = false;
  const pulse = 0.25 + 0.15 * Math.sin(timeSec * 5.5);
  ctx.fillStyle = `rgba(66, 232, 255, ${pulse.toFixed(2)})`;
  ctx.fillRect(cx - ps * 8, cy - ps * 7, ps * 16, ps * 14);
  ctx.fillStyle = `rgba(255, 217, 74, ${(pulse * 0.9).toFixed(2)})`;
  ctx.fillRect(cx - ps * 7, cy - ps * 6, ps * 14, ps * 12);
  const heartW = 11 * ps;
  const heartH = 10 * ps;
  drawHeartIcon(ctx, "bonus", cx - heartW / 2, cy - heartH / 2, ps, timeSec);
  for (let i = 0;i < 4; i++) {
    const angle = timeSec * 2.6 + i * Math.PI / 2;
    const sx = Math.round(cx + Math.cos(angle) * ps * 8.5);
    const sy = Math.round(cy + Math.sin(angle) * ps * 6.5);
    ctx.fillStyle = i % 2 === 0 ? "#fff7b8" : "#e8ffff";
    ctx.fillRect(sx, sy, ps, ps);
  }
  ctx.restore();
}
export const LANTERN_CAP_PALETTE = {
  k: "#16111f",
  g: "#b87d1a",
  G: "#f5c842",
  r: "#9e1c2b",
  R: "#e33245",
  y: "#ffd97a",
  w: "#fff5d6"
};
export const LANTERN_CAP_GRID = [
  ".....kGGk.....",
  "....kGkkGk....",
  "..kkkkkkkkkk..",
  ".kggGGGGGGggk.",
  "krrrRRRRRRrrrk",
  ".kkyywwwwyykk."
];
export const LANTERN_BASE_GRID = [
  ".krrrRRRRrrrk.",
  "..kggGGGGggk..",
  "....kkGGkk....",
  ".....kRRk.....",
  ".....krRk....."
];
export const ONI_CREST_PALETTE = {
  k: "#1a0f1c",
  g: "#b57814",
  G: "#f7c83b",
  Y: "#fff4a8",
  r: "#941826",
  R: "#e32b3e",
  w: "#fff5e0",
  c: "#42e8ff"
};
export const ONI_CREST_GRID = [
  "..kY........Yk..",
  ".kGYk..kk..kYGk.",
  ".kGgk.kGGk.kgGk.",
  "..kGgkGGGGkgGk..",
  "..krrRRRRRRrrk..",
  ".krRkkRGGkRkkRk.",
  ".krRkYkRRkYkRRk.",
  ".krrRRRRRRRRrrk.",
  "..krkwwkkwwkrk..",
  "...krrkkkkrrk...",
  "....kkkkkkkk...."
];
export const SHOGUN_CREST_PALETTE = {
  k: "#140c18",
  r: "#7d111e",
  R: "#cc1f32",
  H: "#f74d5a",
  g: "#b57814",
  G: "#f7ca3e",
  Y: "#fff6b5",
  w: "#ffffff"
};
export const SHOGUN_CREST_GRID = [
  ".kY............Yk.",
  "kGYk....kk....kYGk",
  "kGgk...kYYk...kgGk",
  ".kGgk.kGYYGk.kgGk.",
  "..kGgkGGYYGGkgGk..",
  "...krrRRRRRRrrk...",
  "..krRRHHRRRHRRrk..",
  ".krRRkGGGGGGkRRrk.",
  ".krrkGrrYYrrGkrrk.",
  "..kk.krrRRrrk.kk..",
  ".....kggGGggk.....",
  "......kkkkkk......"
];
export function drawEnemyCarrier(ctx, kind, centerX, centerY, boxWidth, boxHeight, timeSec, tier = "novice", pixelSize = 3) {
  const ps = Math.max(2, Math.round(pixelSize));
  const floatOffset = Math.round(Math.sin(timeSec * (kind === "boss" ? 2.4 : 3.2)) * ps * 1.4);
  const cx = Math.round(centerX);
  const cy = Math.round(centerY + floatOffset);
  const w = Math.round(boxWidth);
  const h = Math.round(boxHeight);
  const left = Math.round(cx - w / 2);
  const top = Math.round(cy - h / 2);
  ctx.save();
  ctx.imageSmoothingEnabled = false;
  if (kind === "character") {
    const auraColor = tier === "mastered" ? "rgba(235, 74, 118, 0.24)" : tier === "adept" ? "rgba(110, 148, 255, 0.22)" : "rgba(255, 206, 92, 0.22)";
    const trimColor = tier === "mastered" ? "#e63956" : tier === "adept" ? "#5882e8" : "#d98a2b";
    const pulse = Math.round((Math.sin(timeSec * 4.5) * 0.5 + 0.5) * ps);
    fillPx(ctx, left - ps * 2 - pulse, top - ps - pulse, w + ps * 4 + pulse * 2, h + ps * 2 + pulse * 2, auraColor);
    fillPx(ctx, left - ps, top - ps, w + ps * 2, h + ps * 2, "#1a1224");
    fillPx(ctx, left, top, w, h, "#fbf0d4");
    ctx.fillStyle = "rgba(201, 152, 86, 0.25)";
    for (let ry = top + ps * 4;ry < top + h - ps * 3; ry += ps * 4) {
      ctx.fillRect(left + ps * 2, Math.round(ry), w - ps * 4, Math.max(1, Math.round(ps * 0.5)));
    }
    fillPx(ctx, left, top, ps, h, trimColor);
    fillPx(ctx, left + w - ps, top, ps, h, trimColor);
    fillPx(ctx, left + ps * 2, top + ps, w - ps * 4, ps, "#e8cfa0");
    fillPx(ctx, left + ps * 2, top + h - ps * 2, w - ps * 4, ps, "#e0c089");
    const capW = LANTERN_CAP_GRID[0].length * ps;
    drawPixelSprite(ctx, LANTERN_CAP_GRID, LANTERN_CAP_PALETTE, cx - capW / 2, top - LANTERN_CAP_GRID.length * ps + ps, ps);
    drawPixelSprite(ctx, LANTERN_BASE_GRID, LANTERN_CAP_PALETTE, cx - capW / 2, top + h - ps, ps);
  } else if (kind === "miniboss") {
    const glowAlpha = 0.22 + 0.1 * Math.sin(timeSec * 4.8);
    fillPx(ctx, left - ps * 4, top - ps * 3, w + ps * 8, h + ps * 6, `rgba(255, 200, 56, ${glowAlpha.toFixed(2)})`);
    fillPx(ctx, left - ps * 2, top - ps * 2, w + ps * 4, h + ps * 4, "rgba(255, 240, 158, 0.16)");
    fillPx(ctx, left - ps, top - ps, w + ps * 2, h + ps * 2, "#1e1218");
    fillPx(ctx, left, top, w, h, "#fce9b3");
    fillPx(ctx, left, top, w, ps * 2, "#d4921c");
    fillPx(ctx, left, top + h - ps * 2, w, ps * 2, "#d4921c");
    fillPx(ctx, left + ps, top + ps * 2, ps, h - ps * 4, "#e6b138");
    fillPx(ctx, left + w - ps * 2, top + ps * 2, ps, h - ps * 4, "#e6b138");
    const rollerH = h + ps * 5;
    const rollerTop = top - Math.round(ps * 2.5);
    const drawRoller = (rx) => {
      fillPx(ctx, rx - ps, rollerTop - ps, ps * 4, rollerH + ps * 2, "#1a0e16");
      fillPx(ctx, rx, rollerTop, ps * 2, rollerH, "#7d2028");
      fillPx(ctx, rx, rollerTop, ps, rollerH, "#b8323e");
      fillPx(ctx, rx - ps, rollerTop, ps * 4, ps * 2, "#f7c93e");
      fillPx(ctx, rx - ps, rollerTop + rollerH - ps * 2, ps * 4, ps * 2, "#f7c93e");
    };
    drawRoller(left - ps * 2);
    drawRoller(left + w);
    const oniW = ONI_CREST_GRID[0].length * ps;
    const oniH = ONI_CREST_GRID.length * ps;
    drawPixelSprite(ctx, ONI_CREST_GRID, ONI_CREST_PALETTE, cx - oniW / 2, top - oniH + ps * 2, ps);
  } else {
    const auraPulse = 0.25 + 0.12 * Math.sin(timeSec * 5.2);
    fillPx(ctx, left - ps * 5, top - ps * 4, w + ps * 10, h + ps * 9, `rgba(220, 32, 54, ${auraPulse.toFixed(2)})`);
    fillPx(ctx, left - ps * 3, top - ps * 2, w + ps * 6, h + ps * 5, "rgba(255, 204, 64, 0.18)");
    fillPx(ctx, left - ps * 5, top - ps * 3, w + ps * 10, ps * 3, "#170d18");
    fillPx(ctx, left - ps * 4, top - ps * 2, w + ps * 8, ps, "#f7ca3e");
    const sway = Math.round(Math.sin(timeSec * 4) * ps * 0.7);
    fillPx(ctx, left - ps * 4 + sway, top, ps * 2, ps * 5, "#d42636");
    fillPx(ctx, left - ps * 4 + sway, top + ps * 4, ps * 2, ps * 2, "#f7ca3e");
    fillPx(ctx, left + w + ps * 2 + sway, top, ps * 2, ps * 5, "#d42636");
    fillPx(ctx, left + w + ps * 2 + sway, top + ps * 4, ps * 2, ps * 2, "#f7ca3e");
    fillPx(ctx, left - ps * 2, top - ps, w + ps * 4, h + ps * 3, "#140b16");
    fillPx(ctx, left - ps, top, w + ps * 2, h + ps, "#8c1522");
    fillPx(ctx, left, top + ps, w, h - ps, "#241121");
    fillPx(ctx, left, top + ps, w, ps, "#f7ca3e");
    fillPx(ctx, left, top + h - ps, w, ps, "#f7ca3e");
    fillPx(ctx, left, top + ps, ps, h - ps, "#f7ca3e");
    fillPx(ctx, left + w - ps, top + ps, ps, h - ps, "#f7ca3e");
    const tailY = top + h + ps * 2;
    fillPx(ctx, left - ps, tailY, ps * 5, ps * 3, "#8c1522");
    fillPx(ctx, left + w - ps * 4, tailY, ps * 5, ps * 3, "#8c1522");
    fillPx(ctx, cx - ps * 3, tailY, ps * 6, ps * 4, "#cc1f32");
    fillPx(ctx, cx - ps * 2, tailY + ps * 3, ps * 4, ps, "#f7ca3e");
    const crestW = SHOGUN_CREST_GRID[0].length * ps;
    const crestH = SHOGUN_CREST_GRID.length * ps;
    drawPixelSprite(ctx, SHOGUN_CREST_GRID, SHOGUN_CREST_PALETTE, cx - crestW / 2, top - crestH + ps, ps);
  }
  ctx.restore();
}
export function drawDojoBackdrop(ctx, width, height, timeSec) {
  const w = Math.round(width);
  const h = Math.round(height);
  const px = Math.max(2, Math.round(Math.min(w, h) / 96));
  ctx.save();
  ctx.imageSmoothingEnabled = false;
  const floorY = Math.round(h * 0.68);
  const beamH = Math.round(h * 0.11);
  fillPx(ctx, 0, 0, w, floorY, "#2e2226");
  fillPx(ctx, 0, beamH, w, floorY - beamH, "#4a3531");
  fillPx(ctx, 0, beamH, w, Math.round((floorY - beamH) * 0.35), "#59423a");
  const screenTop = beamH + px * 3;
  const screenH = floorY - screenTop - px * 4;
  const sideMargin = Math.round(w * 0.05);
  const screenW = Math.round(w * 0.25);
  const drawShojiScreen = (sx) => {
    fillPx(ctx, sx - px, screenTop - px, screenW + px * 2, screenH + px * 2, "#241714");
    fillPx(ctx, sx, screenTop, screenW, screenH, "#ebd8ad");
    fillPx(ctx, sx, screenTop, screenW, Math.round(screenH * 0.45), "#f5e7c1");
    const sway = Math.round(Math.sin(timeSec * 1.1 + sx) * px * 0.6);
    fillPx(ctx, sx + Math.round(screenW * 0.3) + sway, screenTop, px * 2, screenH, "rgba(138, 130, 102, 0.28)");
    fillPx(ctx, sx + Math.round(screenW * 0.65) + sway, screenTop + px * 4, px * 2, screenH - px * 4, "rgba(138, 130, 102, 0.22)");
    const cols = 3;
    const rows = 5;
    for (let c = 1;c < cols; c++) {
      fillPx(ctx, sx + Math.round(screenW * c / cols), screenTop, px, screenH, "#6b4736");
    }
    for (let r = 1;r < rows; r++) {
      fillPx(ctx, sx, screenTop + Math.round(screenH * r / rows), screenW, px, "#6b4736");
    }
    const kickH = Math.round(screenH * 0.18);
    fillPx(ctx, sx, screenTop + screenH - kickH, screenW, kickH, "#4f3227");
    fillPx(ctx, sx, screenTop + screenH - kickH, screenW, px, "#241714");
  };
  drawShojiScreen(sideMargin);
  drawShojiScreen(w - sideMargin - screenW);
  const alcoveW = Math.round(w * 0.34);
  const alcoveX = Math.round((w - alcoveW) / 2);
  fillPx(ctx, alcoveX - px * 2, beamH, alcoveW + px * 4, floorY - beamH, "#261816");
  fillPx(ctx, alcoveX, beamH + px * 2, alcoveW, floorY - beamH - px * 2, "#3d2a26");
  const scrollW = Math.round(alcoveW * 0.56);
  const scrollH = Math.round((floorY - beamH) * 0.66);
  const scrollX = Math.round((w - scrollW) / 2);
  const scrollY = beamH + px * 5;
  fillPx(ctx, scrollX - px, scrollY - px, scrollW + px * 2, scrollH + px * 2, "#1d1212");
  fillPx(ctx, scrollX, scrollY, scrollW, scrollH, "#8c2832");
  fillPx(ctx, scrollX + px * 2, scrollY + px * 3, scrollW - px * 4, scrollH - px * 6, "#f5e7c4");
  fillPx(ctx, scrollX - px * 2, scrollY - px, scrollW + px * 4, px * 2, "#2b1814");
  fillPx(ctx, scrollX - px * 2, scrollY + scrollH - px, scrollW + px * 4, px * 2, "#2b1814");
  fillPx(ctx, scrollX - px * 2, scrollY + scrollH - px, px * 2, px * 2, "#e3b036");
  fillPx(ctx, scrollX + scrollW, scrollY + scrollH - px, px * 2, px * 2, "#e3b036");
  const inkX = scrollX + Math.round(scrollW * 0.28);
  const inkW = Math.round(scrollW * 0.44);
  const inkY = scrollY + Math.round(scrollH * 0.22);
  fillPx(ctx, inkX + px, inkY, inkW - px * 2, px * 2, "#1f191d");
  fillPx(ctx, Math.round(w / 2) - px, inkY, px * 2, Math.round(scrollH * 0.42), "#1f191d");
  fillPx(ctx, inkX, inkY + px * 5, inkW, px * 2, "#1f191d");
  fillPx(ctx, inkX + px, inkY + px * 9, inkW - px * 2, px * 2, "#1f191d");
  fillPx(ctx, inkX - px, inkY + px * 13, inkW + px * 2, px * 2, "#1f191d");
  fillPx(ctx, scrollX + px * 3, scrollY + scrollH - px * 6, px * 2, px * 2, "#c92634");
  const standW = Math.round(alcoveW * 0.62);
  const standX = Math.round((w - standW) / 2);
  const standY = floorY - px * 7;
  fillPx(ctx, standX, standY + px * 4, standW, px * 2, "#1f1310");
  fillPx(ctx, standX + px * 3, standY, px * 2, px * 5, "#2b1914");
  fillPx(ctx, standX + standW - px * 5, standY, px * 2, px * 5, "#2b1914");
  fillPx(ctx, standX - px, standY, standW + px * 2, px * 2, "#181421");
  fillPx(ctx, standX + px * 2, standY, Math.round(standW * 0.65), px, "#9e1c2b");
  fillPx(ctx, standX + Math.round(standW * 0.68), standY - px, px, px * 3, "#f0be3c");
  fillPx(ctx, 0, 0, w, beamH, "#261714");
  fillPx(ctx, 0, beamH - px * 2, w, px * 2, "#3d241e");
  fillPx(ctx, 0, beamH - px, w, px, "#170d0c");
  const pillarW = px * 3;
  fillPx(ctx, 0, 0, pillarW, floorY, "#261714");
  fillPx(ctx, w - pillarW, 0, pillarW, floorY, "#261714");
  fillPx(ctx, alcoveX - pillarW, 0, pillarW, floorY, "#2b1a16");
  fillPx(ctx, alcoveX + alcoveW, 0, pillarW, floorY, "#2b1a16");
  const flicker = 0.85 + 0.15 * Math.sin(timeSec * 6.5) * Math.cos(timeSec * 3.1);
  const lanternPositions = [Math.round(w * 0.18), Math.round(w * 0.82)];
  for (const lx of lanternPositions) {
    const sway = Math.round(Math.sin(timeSec * 1.8 + lx) * px * 0.6);
    const ly = beamH + px * 4;
    fillPx(ctx, lx, beamH, px, px * 4, "#170d0c");
    fillPx(ctx, lx - px * 11 + sway, ly - px * 4, px * 22, px * 18, `rgba(255, 178, 72, ${(0.11 * flicker).toFixed(3)})`);
    fillPx(ctx, lx - px * 7 + sway, ly - px * 2, px * 14, px * 13, `rgba(255, 214, 118, ${(0.16 * flicker).toFixed(3)})`);
    fillPx(ctx, lx - px * 3 + sway, ly, px * 6, px * 8, "#1f1215");
    fillPx(ctx, lx - px * 2 + sway, ly + px, px * 4, px * 6, "#e33b3b");
    fillPx(ctx, lx - px + sway, ly + px * 2, px * 2, px * 4, "#ffdc80");
    fillPx(ctx, lx - px * 2 + sway, ly, px * 4, px, "#f0be3c");
    fillPx(ctx, lx - px * 2 + sway, ly + px * 7, px * 4, px, "#f0be3c");
  }
  fillPx(ctx, 0, floorY, w, px * 2, "#1f1411");
  const floorH = h - floorY;
  const bandColors = ["#7c8a47", "#899950", "#738042", "#82914b"];
  const bandCount = 5;
  for (let i = 0;i < bandCount; i++) {
    const by = floorY + px * 2 + Math.round((floorH - px * 2) * i / bandCount);
    const nextY = floorY + px * 2 + Math.round((floorH - px * 2) * (i + 1) / bandCount);
    const bh = Math.max(px, nextY - by);
    fillPx(ctx, 0, by, w, bh, bandColors[i % bandColors.length]);
    ctx.fillStyle = "rgba(220, 232, 150, 0.14)";
    for (let ty = by + px;ty < nextY - px; ty += px * 2) {
      ctx.fillRect(0, Math.round(ty), w, Math.max(1, Math.round(px * 0.5)));
    }
    fillPx(ctx, 0, by, w, px, "#2c2738");
  }
  const seam1 = Math.round(w * 0.33);
  const seam2 = Math.round(w * 0.67);
  fillPx(ctx, seam1, floorY + px * 2, px * 2, Math.round(floorH * 0.42), "#2c2738");
  fillPx(ctx, seam2, floorY + px * 2, px * 2, Math.round(floorH * 0.42), "#2c2738");
  fillPx(ctx, Math.round(w * 0.5), floorY + Math.round(floorH * 0.42), px * 2, Math.round(floorH * 0.58), "#2c2738");
  ctx.fillStyle = "rgba(255, 235, 175, 0.55)";
  for (let i = 0;i < 12; i++) {
    const mx = (i * 83 + timeSec * (6 + i % 4 * 2)) % (w + 16) - 8;
    const my = beamH + px * 4 + (i * 59 + Math.sin(timeSec * 0.9 + i) * 14) % Math.max(20, floorY - beamH - px * 8);
    ctx.fillRect(Math.round(mx), Math.round(my), px, px);
  }
  ctx.restore();
}
function wrapMod(value, period) {
  return (value % period + period) % period;
}
function drawPixelTorii(ctx, centerX, groundY, scale, px, vermilion, darkTrim, highlight) {
  const s = Math.max(1, Math.round(scale * px));
  const cx = Math.round(centerX);
  const gy = Math.round(groundY);
  const gateH = s * 15;
  const gateW = s * 14;
  const topY = gy - gateH;
  fillPx(ctx, cx - s * 4, topY + s * 2, s * 2, gateH - s * 2, vermilion);
  fillPx(ctx, cx + s * 2, topY + s * 2, s * 2, gateH - s * 2, vermilion);
  fillPx(ctx, cx - s * 4, topY + s * 2, Math.max(1, Math.round(s * 0.6)), gateH - s * 2, highlight);
  fillPx(ctx, cx + s * 2, topY + s * 2, Math.max(1, Math.round(s * 0.6)), gateH - s * 2, highlight);
  fillPx(ctx, cx - s * 4 - 1, gy - s * 2, s * 2 + 2, s * 2, darkTrim);
  fillPx(ctx, cx + s * 2 - 1, gy - s * 2, s * 2 + 2, s * 2, darkTrim);
  fillPx(ctx, cx - s * 6, topY + s * 4, s * 12, s * 2, vermilion);
  fillPx(ctx, cx - s, topY + s * 2, s * 2, s * 3, darkTrim);
  fillPx(ctx, cx - Math.round(s * 0.5), topY + s * 3, s, s, "#f5c842");
  fillPx(ctx, cx - Math.round(gateW / 2), topY + s, gateW, s * 2, vermilion);
  fillPx(ctx, cx - Math.round(gateW / 2) - s, topY, gateW + s * 2, s, darkTrim);
  fillPx(ctx, cx - Math.round(gateW / 2) - s * 2, topY - s, s * 2, s, darkTrim);
  fillPx(ctx, cx + Math.round(gateW / 2), topY - s, s * 2, s, darkTrim);
}
function drawStoneLantern(ctx, x, groundY, px, timeSec) {
  const rx = Math.round(x);
  const gy = Math.round(groundY);
  const flicker = Math.sin(timeSec * 1.6 + rx * 0.05) > -0.65;
  fillPx(ctx, rx - px * 3, gy - px * 2, px * 6, px * 2, "#4a4d5c");
  fillPx(ctx, rx - px, gy - px * 7, px * 2, px * 5, "#686d80");
  fillPx(ctx, rx - px * 2, gy - px * 10, px * 4, px * 3, "#575b6e");
  fillPx(ctx, rx - px, gy - px * 9, px * 2, px * 2, flicker ? "#ffe07d" : "#f5c258");
  fillPx(ctx, rx - px * 4, gy - px * 11, px * 8, px * 5, "rgba(255, 200, 92, 0.16)");
  fillPx(ctx, rx - px * 3, gy - px * 11, px * 6, px, "#454857");
  fillPx(ctx, rx - px * 2, gy - px * 12, px * 4, px, "#686d80");
  fillPx(ctx, rx - px, gy - px * 13, px * 2, px, "#858ba1");
}
export function drawParallaxBiome(ctx, width, height, biome, scrollX, timeSec, slowMoFactor) {
  const w = Math.round(width);
  const h = Math.round(height);
  const px = Math.max(2, Math.round(Math.min(w, h) / 110));
  const groundY = Math.round(h * 0.76);
  const slowClamped = Math.max(0, Math.min(1, slowMoFactor));
  ctx.save();
  ctx.imageSmoothingEnabled = false;
  if (biome === "bamboo_forest") {
    const skyBands = ["#14303d", "#1c4754", "#2a6670", "#488c8c", "#7eb8aa", "#b8deca"];
    const bandH = Math.ceil(groundY / skyBands.length);
    for (let i = 0;i < skyBands.length; i++) {
      const by = i * bandH;
      fillPx(ctx, 0, by, w, bandH + 1, skyBands[i]);
      if (i > 0)
        drawDitherBand(ctx, w, by - px, px, skyBands[i], 1);
    }
    const sunX = Math.round(w * 0.72);
    const sunY = Math.round(groundY * 0.28);
    fillPx(ctx, sunX - px * 8, sunY - px * 8, px * 16, px * 16, "rgba(255, 246, 206, 0.25)");
    fillPx(ctx, sunX - px * 5, sunY - px * 5, px * 10, px * 10, "#fff7d6");
    const fujiPeriod = Math.max(w * 1.4, 340);
    const fujiBaseX = Math.round(w * 0.45 - wrapMod(scrollX * 0.08, fujiPeriod) + fujiPeriod * 0.25);
    const drawFuji = (fx) => {
      const peakY = Math.round(groundY * 0.34);
      const peakH = groundY - peakY;
      for (let row = 0;row < peakH; row += px) {
        const t = row / peakH;
        const halfW = Math.round(px * 4 + t * t * px * 42 + t * px * 26);
        const isSnow = t < 0.28 || t < 0.35 && row / px % 2 === 0;
        fillPx(ctx, fx - halfW, peakY + row, halfW * 2, px, isSnow ? "#e4f2f0" : "#355c6e");
      }
    };
    drawFuji(fujiBaseX);
    drawFuji(fujiBaseX - fujiPeriod);
    drawFuji(fujiBaseX + fujiPeriod);
    const hillOffset = scrollX * 0.16;
    for (let x = 0;x < w; x += px * 2) {
      const wx = x + hillOffset;
      const hillH = Math.round(px * 14 + Math.sin(wx * 0.012) * px * 5 + Math.cos(wx * 0.029) * px * 3);
      fillPx(ctx, x, groundY - hillH, px * 2, hillH, "#255259");
    }
    fillPx(ctx, 0, groundY - px * 10, w, px * 10, "rgba(196, 232, 218, 0.22)");
    const midStep = px * 14;
    const midScroll = scrollX * 0.38;
    const midBaseIdx = Math.floor(midScroll / midStep);
    const midOff = wrapMod(midScroll, midStep);
    for (let i = -1;i < Math.ceil(w / midStep) + 2; i++) {
      const bx = Math.round(i * midStep - midOff);
      const seed = wrapMod(midBaseIdx + i, 5);
      const stalkW = px * (seed % 2 === 0 ? 2 : 3);
      const topY = Math.round(groundY * 0.06 + seed * px * 3);
      fillPx(ctx, bx, topY, stalkW, groundY - topY, "#2b6b57");
      fillPx(ctx, bx, topY, px, groundY - topY, "#499974");
      for (let ny = topY + px * 8;ny < groundY - px * 4; ny += px * 9) {
        fillPx(ctx, bx - 1, ny, stalkW + 2, px, "#194238");
        if ((Math.floor(ny / px) + seed) % 2 === 0) {
          fillPx(ctx, bx + stalkW, ny - px, px * 4, px, "#58ab7e");
          fillPx(ctx, bx + stalkW + px, ny - px * 2, px * 3, px, "#7bc993");
        }
      }
    }
    const fgStep = px * 26;
    const fgOff = wrapMod(scrollX * 0.72, fgStep);
    for (let i = -1;i < Math.ceil(w / fgStep) + 2; i++) {
      const bx = Math.round(i * fgStep - fgOff);
      const stalkW = px * 4;
      fillPx(ctx, bx, 0, stalkW, groundY, "#14362d");
      fillPx(ctx, bx + px, 0, px, groundY, "#235947");
      for (let ny = px * 6;ny < groundY; ny += px * 11) {
        fillPx(ctx, bx - px, ny, stalkW + px * 2, px, "#0c211c");
      }
      fillPx(ctx, bx - px * 5, px * 3, px * 10, px * 2, "#174034");
      fillPx(ctx, bx + px * 2, px * 6, px * 9, px * 2, "#1f5443");
    }
    fillPx(ctx, 0, groundY, w, h - groundY, "#24302b");
    fillPx(ctx, 0, groundY, w, px * 2, "#3d6e4c");
    fillPx(ctx, 0, groundY + px * 2, w, px, "#13241c");
    const tileW = px * 12;
    const roadOff = wrapMod(scrollX, tileW);
    for (let i = -1;i < Math.ceil(w / tileW) + 2; i++) {
      const tx = Math.round(i * tileW - roadOff);
      fillPx(ctx, tx + px, groundY + px * 4, tileW - px * 2, px * 5, "#596662");
      fillPx(ctx, tx + px, groundY + px * 4, tileW - px * 2, px, "#7d8c86");
      fillPx(ctx, tx + px * 3, groundY + px * 11, tileW - px * 3, px * 5, "#46524e");
    }
    ctx.fillStyle = "rgba(163, 227, 180, 0.72)";
    for (let i = 0;i < 4; i++) {
      const lx = wrapMod(i * 97 - timeSec * (9 - slowClamped * 6) - scrollX * 0.28, w + 24) - 12;
      const ly = wrapMod(i * 53 + timeSec * (5 - slowClamped * 3) + Math.sin(timeSec * 0.8 + i) * 4, groundY);
      ctx.fillRect(Math.round(lx), Math.round(ly), px * 2, px);
    }
  } else if (biome === "mountain_shrine") {
    const skyBands = ["#24163b", "#452254", "#7a305c", "#b84b52", "#e37e49", "#f7be65"];
    const bandH = Math.ceil(groundY / skyBands.length);
    for (let i = 0;i < skyBands.length; i++) {
      const by = i * bandH;
      fillPx(ctx, 0, by, w, bandH + 1, skyBands[i]);
      if (i > 0)
        drawDitherBand(ctx, w, by - px, px, skyBands[i], 1);
    }
    const sunX = Math.round(w * 0.5);
    const sunY = Math.round(groundY * 0.58);
    fillPx(ctx, sunX - px * 11, sunY - px * 11, px * 22, px * 22, "rgba(255, 210, 110, 0.22)");
    fillPx(ctx, sunX - px * 7, sunY - px * 7, px * 14, px * 14, "#ffe285");
    ctx.fillStyle = "#fff5cc";
    for (let i = 0;i < 10; i++) {
      const sx = (i * 53 + 17) % w;
      const sy = (i * 29 + 8) % Math.round(groundY * 0.34);
      if (Math.sin(timeSec * 0.8 + i) > -0.5) {
        ctx.fillRect(sx, sy, px, px);
      }
    }
    const farOff = scrollX * 0.12;
    for (let x = 0;x < w; x += px * 2) {
      const wx = x + farOff;
      const mh = Math.round(px * 22 + Math.sin(wx * 0.011) * px * 9 + Math.cos(wx * 0.025) * px * 5);
      fillPx(ctx, x, groundY - mh, px * 2, mh, "#3e224d");
    }
    const midOff = scrollX * 0.28;
    for (let x = 0;x < w; x += px * 2) {
      const wx = x + midOff;
      const mh = Math.round(px * 12 + Math.sin(wx * 0.018 + 1.4) * px * 5 + Math.cos(wx * 0.04) * px * 2);
      fillPx(ctx, x, groundY - mh, px * 2, mh, "#2c1738");
    }
    fillPx(ctx, 0, groundY - px * 7, w, px * 7, "rgba(247, 170, 96, 0.18)");
    const toriiStep = px * 42;
    const toriiOff = wrapMod(scrollX * 0.62, toriiStep);
    for (let i = -1;i < Math.ceil(w / toriiStep) + 2; i++) {
      const tx = Math.round(i * toriiStep - toriiOff);
      drawPixelTorii(ctx, tx, groundY, 2.2, px, "#d42c34", "#1d1221", "#ff6454");
      drawStoneLantern(ctx, tx + Math.round(toriiStep * 0.5), groundY, px, timeSec);
    }
    fillPx(ctx, 0, groundY, w, h - groundY, "#2e2536");
    fillPx(ctx, 0, groundY, w, px * 2, "#695770");
    fillPx(ctx, 0, groundY + px * 2, w, px, "#1c1524");
    const cobbleStep = px * 9;
    const roadOff = wrapMod(scrollX, cobbleStep);
    for (let i = -1;i < Math.ceil(w / cobbleStep) + 2; i++) {
      const cx = Math.round(i * cobbleStep - roadOff);
      fillPx(ctx, cx + px, groundY + px * 4, cobbleStep - px * 2, px * 4, "#5c5069");
      fillPx(ctx, cx + px, groundY + px * 4, cobbleStep - px * 2, px, "#867894");
      fillPx(ctx, cx + px * 4, groundY + px * 10, cobbleStep - px * 2, px * 4, "#473d52");
    }
    for (let i = 0;i < 5; i++) {
      const sx = wrapMod(i * 79 - timeSec * (11 - slowClamped * 7) - scrollX * 0.3, w + 20) - 10;
      const sy = wrapMod(i * 47 + timeSec * (6 - slowClamped * 4) + Math.sin(timeSec * 0.9 + i) * 4, groundY);
      ctx.fillStyle = i % 2 === 0 ? "rgba(255, 184, 207, 0.78)" : "rgba(255, 227, 237, 0.78)";
      ctx.fillRect(Math.round(sx), Math.round(sy), px * 2, px);
    }
  } else if (biome === "castle_town") {
    const skyBands = ["#090c1f", "#101736", "#18244d", "#243566", "#33477a"];
    const bandH = Math.ceil(groundY / skyBands.length);
    for (let i = 0;i < skyBands.length; i++) {
      const by = i * bandH;
      fillPx(ctx, 0, by, w, bandH + 1, skyBands[i]);
      if (i > 0)
        drawDitherBand(ctx, w, by - px, px, skyBands[i], 1);
    }
    for (let i = 0;i < 20; i++) {
      const sx = (i * 71 + 13) % w;
      const sy = (i * 37 + 9) % Math.round(groundY * 0.56);
      const twinkle = Math.sin(timeSec * 0.9 + i * 1.7);
      ctx.fillStyle = twinkle > 0.2 ? "#fff8cc" : "#8da9e6";
      ctx.fillRect(sx, sy, px, px);
    }
    const moonX = Math.round(w * 0.76);
    const moonY = Math.round(groundY * 0.24);
    fillPx(ctx, moonX - px * 10, moonY - px * 10, px * 20, px * 20, "rgba(255, 224, 128, 0.14)");
    fillPx(ctx, moonX - px * 6, moonY - px * 6, px * 12, px * 12, "#ffe078");
    fillPx(ctx, moonX - px * 5, moonY - px * 7, px * 10, px * 14, "#ffe078");
    fillPx(ctx, moonX - px * 7, moonY - px * 5, px * 14, px * 10, "#ffe078");
    fillPx(ctx, moonX - px * 3, moonY - px * 4, px * 4, px * 3, "#fff6c7");
    fillPx(ctx, moonX + px * 2, moonY + px, px * 3, px * 2, "#e3ba52");
    const castlePeriod = Math.max(w * 1.1, 280);
    const castleOff = wrapMod(scrollX * 0.14, castlePeriod);
    for (let i = -1;i <= 2; i++) {
      const cx = Math.round(i * castlePeriod - castleOff + castlePeriod * 0.4);
      fillPx(ctx, cx - px * 18, groundY - px * 10, px * 36, px * 10, "#131b33");
      const tiers = [
        { tw: 24, th: 8, y: groundY - px * 18 },
        { tw: 18, th: 7, y: groundY - px * 25 },
        { tw: 12, th: 6, y: groundY - px * 31 }
      ];
      for (const t of tiers) {
        fillPx(ctx, cx - Math.round(t.tw * px / 2), t.y, t.tw * px, t.th * px, "#1c2747");
        fillPx(ctx, cx - Math.round((t.tw + 6) * px / 2), t.y, (t.tw + 6) * px, px * 2, "#0e1429");
        fillPx(ctx, cx - Math.round((t.tw + 8) * px / 2), t.y - px, px * 2, px, "#0e1429");
        fillPx(ctx, cx + Math.round((t.tw + 4) * px / 2), t.y - px, px * 2, px, "#0e1429");
        fillPx(ctx, cx - px * 3, t.y + px * 3, px * 2, px * 2, "#ffcf66");
        fillPx(ctx, cx + px, t.y + px * 3, px * 2, px * 2, "#ffcf66");
      }
      fillPx(ctx, cx - px * 4, groundY - px * 33, px * 2, px * 2, "#f5c842");
      fillPx(ctx, cx + px * 2, groundY - px * 33, px * 2, px * 2, "#f5c842");
    }
    const houseStep = px * 28;
    const houseScroll = scrollX * 0.48;
    const houseBaseIdx = Math.floor(houseScroll / houseStep);
    const houseOff = wrapMod(houseScroll, houseStep);
    for (let i = -1;i < Math.ceil(w / houseStep) + 2; i++) {
      const hx = Math.round(i * houseStep - houseOff);
      const houseSeed = wrapMod(houseBaseIdx + i, 2);
      const houseH = px * (16 + houseSeed * 4);
      const roofY = groundY - houseH;
      fillPx(ctx, hx + px * 2, roofY + px * 4, houseStep - px * 4, houseH - px * 4, "#211c2e");
      fillPx(ctx, hx, roofY + px * 2, houseStep, px * 3, "#13101f");
      fillPx(ctx, hx + px * 2, roofY, houseStep - px * 4, px * 2, "#2d3759");
      fillPx(ctx, hx + px * 5, groundY - px * 9, px * 7, px * 6, "#f5b84c");
      fillPx(ctx, hx + px * 8, groundY - px * 9, px, px * 6, "#3b251c");
      fillPx(ctx, hx + px * 5, groundY - px * 6, px * 7, px, "#3b251c");
      fillPx(ctx, hx + houseStep - px * 8, roofY + px * 5, px * 3, px * 4, "#e33245");
      fillPx(ctx, hx + houseStep - px * 7, roofY + px * 6, px, px * 2, "#ffe180");
      fillPx(ctx, hx + houseStep - px * 10, roofY + px * 4, px * 7, px * 6, "rgba(255, 160, 72, 0.14)");
    }
    fillPx(ctx, 0, groundY, w, h - groundY, "#2e1d18");
    fillPx(ctx, 0, groundY - px * 4, w, px, "#b82534");
    fillPx(ctx, 0, groundY - px * 5, w, px, "#1a0f12");
    const postStep = px * 18;
    const roadOff = wrapMod(scrollX, postStep);
    for (let i = -1;i < Math.ceil(w / postStep) + 2; i++) {
      const rx = Math.round(i * postStep - roadOff);
      fillPx(ctx, rx, groundY - px * 6, px * 2, px * 6, "#593327");
      fillPx(ctx, rx, groundY - px * 7, px * 2, px, "#f2c144");
    }
    fillPx(ctx, 0, groundY, w, px * 2, "#6e4532");
    const plankStep = px * 7;
    const plankOff = wrapMod(scrollX, plankStep);
    for (let i = -1;i < Math.ceil(w / plankStep) + 2; i++) {
      const pxPos = Math.round(i * plankStep - plankOff);
      fillPx(ctx, pxPos, groundY + px * 2, plankStep - px, px * 8, "#543426");
      fillPx(ctx, pxPos, groundY + px * 2, plankStep - px, px, "#7d503a");
    }
    fillPx(ctx, 0, groundY + px * 11, w, h - (groundY + px * 11), "#111b36");
    for (let i = 0;i < 6; i++) {
      const wx = wrapMod(i * 64 - scrollX * 0.65 + Math.sin(timeSec * 0.7 + i) * 3, w);
      fillPx(ctx, wx, groundY + px * 13 + i % 3 * px * 2, px * 5, px, "rgba(255, 206, 98, 0.28)");
    }
  } else {
    const skyBands = ["#1a0912", "#3d0f1e", "#751824", "#b82c25", "#e36324", "#f7b245"];
    const bandH = Math.ceil(groundY / skyBands.length);
    for (let i = 0;i < skyBands.length; i++) {
      const by = i * bandH;
      fillPx(ctx, 0, by, w, bandH + 1, skyBands[i]);
      if (i > 0)
        drawDitherBand(ctx, w, by - px, px, skyBands[i], 1);
    }
    const sunX = Math.round(w * 0.48);
    const sunY = Math.round(groundY * 0.44);
    fillPx(ctx, sunX - px * 12, sunY - px * 12, px * 24, px * 24, "rgba(255, 140, 48, 0.22)");
    fillPx(ctx, sunX - px * 8, sunY - px * 8, px * 16, px * 16, "#ffd257");
    fillPx(ctx, sunX - px * 6, sunY - px * 6, px * 12, px * 12, "#fff0a6");
    const peakOff = scrollX * 0.14;
    for (let x = 0;x < w; x += px * 2) {
      const wx = x + peakOff;
      const jag = Math.abs(wx * 0.03 % 2 - 1);
      const mh = Math.round(px * 16 + jag * px * 20 + Math.sin(wx * 0.015) * px * 6);
      fillPx(ctx, x, groundY - mh, px * 2, mh, "#2b0d17");
    }
    fillPx(ctx, 0, groundY - px * 6, w, px * 6, "rgba(255, 102, 42, 0.24)");
    const passStep = px * 46;
    const passOff = wrapMod(scrollX * 0.55, passStep);
    for (let i = -1;i < Math.ceil(w / passStep) + 2; i++) {
      const ax = Math.round(i * passStep - passOff);
      drawPixelTorii(ctx, ax, groundY, 2.5, px, "#b81826", "#14080d", "#f54c4c");
      const pineX = ax + Math.round(passStep * 0.52);
      fillPx(ctx, pineX - px, groundY - px * 16, px * 3, px * 16, "#1a0c12");
      fillPx(ctx, pineX - px * 6, groundY - px * 13, px * 7, px * 2, "#1a0c12");
      fillPx(ctx, pineX, groundY - px * 16, px * 6, px * 2, "#1a0c12");
      fillPx(ctx, pineX - px * 9, groundY - px * 16, px * 10, px * 3, "#172421");
      fillPx(ctx, pineX - px * 2, groundY - px * 20, px * 11, px * 4, "#1f302b");
      fillPx(ctx, pineX - px * 5, groundY - px * 23, px * 10, px * 3, "#172421");
      fillPx(ctx, pineX - px * 5, groundY - px * 23, px * 10, px, "#7d2028");
    }
    fillPx(ctx, 0, groundY, w, h - groundY, "#1c1218");
    fillPx(ctx, 0, groundY, w, px * 2, "#4a262c");
    fillPx(ctx, 0, groundY + px * 2, w, px, "#ff5e2b");
    const stoneStep = px * 13;
    const roadOff = wrapMod(scrollX, stoneStep);
    for (let i = -1;i < Math.ceil(w / stoneStep) + 2; i++) {
      const sx = Math.round(i * stoneStep - roadOff);
      fillPx(ctx, sx + px, groundY + px * 4, stoneStep - px * 2, px * 5, "#362730");
      fillPx(ctx, sx + px, groundY + px * 4, stoneStep - px * 2, px, "#59424d");
      fillPx(ctx, sx + px * 4, groundY + px * 11, stoneStep - px * 3, px * 5, "#291d24");
    }
    for (let i = 0;i < 6; i++) {
      const ex = wrapMod(i * 71 - scrollX * 0.35 + Math.sin(timeSec * 0.9 + i) * 5, w);
      const ey = wrapMod(groundY - (timeSec * (11 - slowClamped * 7) + i * 47) % (groundY + 12), groundY + 12);
      ctx.fillStyle = i % 3 === 0 ? "rgba(255, 242, 166, 0.78)" : i % 2 === 0 ? "rgba(255, 145, 56, 0.72)" : "rgba(255, 68, 56, 0.68)";
      ctx.fillRect(Math.round(ex), Math.round(ey), px, px);
    }
  }
  if (slowClamped > 0.01) {
    ctx.fillStyle = `rgba(10, 12, 28, ${(0.28 * slowClamped).toFixed(3)})`;
    ctx.fillRect(0, 0, w, h);
    const barH = Math.round(px * 4 * slowClamped);
    ctx.fillStyle = "#090914";
    ctx.fillRect(0, 0, w, barH);
    ctx.fillRect(0, h - barH, w, barH);
    ctx.fillStyle = `rgba(255, 240, 190, ${(0.18 * slowClamped).toFixed(3)})`;
    for (let i = 0;i < 6; i++) {
      const sy = Math.round((i + 0.5) * groundY / 6);
      const len = Math.round(w * (0.09 + i * 7 % 5 * 0.02));
      const slide = Math.round(wrapMod(timeSec * 40 + i * 23, px * 8));
      ctx.fillRect(slide, sy, len, px);
      ctx.fillRect(w - len - slide, sy + px * 2, len, px);
    }
  }
  ctx.restore();
}
const PREVIEW_CYCLE_POSES = [
  "idle",
  "idle",
  "idle",
  "ready"
];
export function renderSkinPreviewCanvas(canvas, skin, animFrame) {
  const ctx = canvas.getContext("2d");
  if (!ctx)
    return;
  const w = canvas.width;
  const h = canvas.height;
  ctx.save();
  ctx.imageSmoothingEnabled = false;
  ctx.clearRect(0, 0, w, h);
  const isSamurai = skin === "samurai";
  const bgTop = isSamurai ? "#2a131c" : "#111630";
  const bgBottom = isSamurai ? "#471b24" : "#1d2752";
  const borderCol = isSamurai ? "#f7c93e" : "#38e4ff";
  const px = Math.max(1, Math.floor(Math.min(w, h) / 22));
  fillPx(ctx, 0, 0, w, Math.round(h * 0.65), bgTop);
  fillPx(ctx, 0, Math.round(h * 0.65), w, h - Math.round(h * 0.65), bgBottom);
  fillPx(ctx, 0, Math.round(h * 0.78), w, px, isSamurai ? "#7a2c36" : "#354887");
  const spritePx = Math.max(1, Math.floor(Math.min(w, h) / 20));
  const spriteW = 18 * spritePx;
  const spriteH = 18 * spritePx;
  const drawX = Math.round((w - spriteW) / 2);
  const drawY = Math.round((h - spriteH) / 2) + Math.round(spritePx * 0.4);
  fillPx(ctx, drawX + spritePx * 3, drawY + spriteH - spritePx, spriteW - spritePx * 6, spritePx * 2, "rgba(8, 8, 16, 0.5)");
  const poseIdx = Math.abs(Math.floor(animFrame)) % PREVIEW_CYCLE_POSES.length;
  const pose = PREVIEW_CYCLE_POSES[poseIdx];
  drawPlayerCharacter(ctx, skin, pose, drawX, drawY, spritePx, false);
  fillPx(ctx, px, px, px * 2, px, borderCol);
  fillPx(ctx, px, px, px, px * 2, borderCol);
  fillPx(ctx, w - px * 3, px, px * 2, px, borderCol);
  fillPx(ctx, w - px * 2, px, px, px * 2, borderCol);
  ctx.restore();
}
export function renderHeartCanvas(canvas, variant, timeSec = 0) {
  const ctx = canvas.getContext("2d");
  if (!ctx)
    return;
  const w = canvas.width;
  const h = canvas.height;
  ctx.save();
  ctx.imageSmoothingEnabled = false;
  ctx.clearRect(0, 0, w, h);
  const ps = Math.max(1, Math.floor(Math.min(w / 11, h / 10)));
  const drawX = Math.round((w - 11 * ps) / 2);
  const drawY = Math.round((h - 10 * ps) / 2);
  drawHeartIcon(ctx, variant, drawX, drawY, ps, timeSec);
  ctx.restore();
}
