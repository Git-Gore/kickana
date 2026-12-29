/**
 * Crisp, bold inline SVG icons for Kickana mobile buttons.
 * Always sharp, high-contrast, and thumb-readable on Android, iOS, and desktop
 * (never shrunken or dim like OS emoji glyphs inside pixel fonts).
 */

function svg(size, body, extraClass = '') {
  return `<svg class="ui-icon ${extraClass}" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="square" stroke-linejoin="miter" aria-hidden="true">${body}</svg>`;
}

export function iconSoundOn(size = 20) {
  return svg(
    size,
    '<polygon points="3,9 8,9 13,4 13,20 8,15 3,15" fill="currentColor" stroke="none"/><path d="M16.5 8.5a5 5 0 0 1 0 7"/><path d="M19.5 5.5a9.5 9.5 0 0 1 0 13"/>',
    'ui-icon--sound-on',
  );
}

export function iconSoundOff(size = 20) {
  return svg(
    size,
    '<polygon points="3,9 8,9 13,4 13,20 8,15 3,15" fill="currentColor" stroke="none"/><line x1="16" y1="8.5" x2="22" y2="15.5" stroke="#ff6673"/><line x1="22" y1="8.5" x2="16" y2="15.5" stroke="#ff6673"/>',
    'ui-icon--sound-off',
  );
}

export function iconBack(size = 16) {
  return svg(size, '<polyline points="15,5 8,12 15,19"/>');
}

export function iconNext(size = 16) {
  return svg(size, '<polyline points="9,5 16,12 9,19"/>');
}

export function iconSword(size = 18) {
  return svg(
    size,
    '<path d="M19 3l2 2-9.5 9.5-2-2L19 3z" fill="currentColor" stroke="none"/><line x1="7" y1="11" x2="13" y2="17"/><line x1="4" y1="20" x2="9" y2="15"/>',
  );
}

export function iconTorii(size = 18) {
  return svg(
    size,
    '<line x1="3" y1="6" x2="21" y2="6" stroke-width="3"/><line x1="5" y1="11" x2="19" y2="11"/><line x1="7" y1="6" x2="7" y2="20" stroke-width="2.6"/><line x1="17" y1="6" x2="17" y2="20" stroke-width="2.6"/><line x1="12" y1="6" x2="12" y2="11"/>',
  );
}

export function iconSave(size = 18) {
  return svg(
    size,
    '<path d="M4 4h13l3 3v13H4z"/><rect x="7" y="4" width="8" height="6" fill="currentColor" stroke="none"/><rect x="7" y="14" width="10" height="6"/>',
  );
}

export function iconTimer(size = 15) {
  return svg(
    size,
    '<circle cx="12" cy="13" r="8"/><polyline points="12,9 12,13 15,15"/><line x1="9" y1="3" x2="15" y2="3"/>',
  );
}

export function iconLock(size = 14) {
  return svg(
    size,
    '<rect x="5" y="11" width="14" height="10" rx="1"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
  );
}

export function iconDownload(size = 16) {
  return svg(
    size,
    '<line x1="12" y1="4" x2="12" y2="15"/><polyline points="7,11 12,16 17,11"/><line x1="4" y1="20" x2="20" y2="20"/>',
  );
}

export function iconUpload(size = 16) {
  return svg(
    size,
    '<line x1="12" y1="16" x2="12" y2="5"/><polyline points="7,9 12,4 17,9"/><line x1="4" y1="20" x2="20" y2="20"/>',
  );
}

export function iconCopy(size = 16) {
  return svg(
    size,
    '<rect x="9" y="9" width="11" height="11"/><path d="M5 15H4V4h11v1"/>',
  );
}

export function iconFolder(size = 16) {
  return svg(
    size,
    '<path d="M3 6h6l2 2h10v11H3z"/>',
  );
}

export function iconTrash(size = 16) {
  return svg(
    size,
    '<polyline points="4,7 20,7"/><path d="M9 7V4h6v3"/><path d="M6 7l1 13h10l1-13"/>',
  );
}
