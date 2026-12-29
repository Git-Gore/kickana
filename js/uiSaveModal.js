import { audioEngine } from './audio.js';
import {
  iconCopy,
  iconDownload,
  iconFolder,
  iconSave,
  iconTrash,
  iconUpload,
} from './icons.js';
import {
  downloadSaveTextFile,
  exportSaveSequence,
  importSaveSequence,
} from './saveSystem.js';

/**
 * Renders the 16-bit Save / Load Scroll modal (built-in browser cache + .txt export & import).
 */
export function mountSaveModal(container, { progress, onImportProgress, onResetProgress, onClose }) {
  const currentSeq = exportSaveSequence(progress);

  const overlay = document.createElement('div');
  overlay.className = 'save-modal-overlay';
  overlay.setAttribute('role', 'dialog');
  overlay.setAttribute('aria-modal', 'true');
  overlay.setAttribute('aria-label', 'Save and Load Progress');

  overlay.innerHTML = `
    <div class="save-modal-card pixel-panel pixel-panel--gold">
      <div class="save-modal-header">
        <span class="font-pixel save-modal-title">${iconSave(16)}<span>SAVE & LOAD</span></span>
        <button type="button" class="pixel-btn pixel-btn--sm pixel-btn--ghost" data-action="close" aria-label="Close save menu">X</button>
      </div>

      <p class="save-modal-note">
        Progress auto-saves in this browser's built-in cache. Export a <strong>.txt</strong> save file anytime to back up or move your game to another phone or computer!
      </p>

      <div class="save-section">
        <div class="save-section-label font-pixel">EXPORT SAVE (.TXT)</div>
        <textarea class="save-code-box" readonly rows="3" aria-label="Your current save sequence"></textarea>
        <div class="save-btn-row">
          <button type="button" class="pixel-btn pixel-btn--gold pixel-btn--sm" data-action="download">${iconDownload(15)}<span>DOWNLOAD .TXT</span></button>
          <button type="button" class="pixel-btn pixel-btn--cyan pixel-btn--sm" data-action="copy">${iconCopy(15)}<span>COPY CODE</span></button>
        </div>
      </div>

      <div class="save-section">
        <div class="save-section-label font-pixel">IMPORT SAVE (.TXT OR CODE)</div>
        <label class="pixel-btn pixel-btn--ghost pixel-btn--sm save-file-label">
          ${iconFolder(15)}<span>CHOOSE .TXT FILE</span>
          <input type="file" accept=".txt,text/plain" class="save-file-input" />
        </label>
        <textarea class="save-code-box save-import-box" rows="3" placeholder="Paste KICKANA1|... save sequence here"></textarea>
        <button type="button" class="pixel-btn pixel-btn--primary pixel-btn--sm" data-action="import">${iconUpload(15)}<span>RESTORE SAVE</span></button>
      </div>

      <div class="save-status-msg" aria-live="polite"></div>

      <div class="save-footer-row">
        <button type="button" class="pixel-btn pixel-btn--danger pixel-btn--sm" data-action="reset">${iconTrash(15)}<span>RESET SAVE</span></button>
        <button type="button" class="pixel-btn pixel-btn--ghost pixel-btn--sm" data-action="close">DONE</button>
      </div>
    </div>
  `;

  const exportBox = overlay.querySelector('.save-code-box');
  const importBox = overlay.querySelector('.save-import-box');
  const fileInput = overlay.querySelector('.save-file-input');
  const statusEl = overlay.querySelector('.save-status-msg');
  let resetArmed = false;

  exportBox.value = currentSeq;

  const setStatus = (text, tone = 'info') => {
    statusEl.textContent = text;
    statusEl.className = `save-status-msg save-status-msg--${tone}`;
  };

  const applyImport = (rawText) => {
    const result = importSaveSequence(rawText);
    if (!result.ok) {
      audioEngine.playHurt();
      setStatus(result.error, 'err');
      return;
    }
    audioEngine.playDojoUnlock();
    setStatus(result.summary, 'ok');
    onImportProgress(result.progress, result.summary);
    window.setTimeout(() => onClose(), 900);
  };

  overlay.addEventListener('click', (ev) => {
    if (ev.target === overlay) {
      audioEngine.playUiTap();
      onClose();
      return;
    }
    const btn = ev.target.closest('[data-action]');
    if (!btn) return;
    const action = btn.getAttribute('data-action');
    audioEngine.unlock();

    if (action === 'close') {
      audioEngine.playUiTap();
      onClose();
    } else if (action === 'download') {
      audioEngine.playUiTap();
      downloadSaveTextFile(progress);
      setStatus('Downloaded kickana-save.txt! Keep it safe to restore anytime.', 'ok');
    } else if (action === 'copy') {
      audioEngine.playUiTap();
      exportBox.select();
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard
          .writeText(currentSeq)
          .then(() => setStatus('Save sequence copied to clipboard!', 'ok'))
          .catch(() => {
            document.execCommand('copy');
            setStatus('Save sequence selected & copied!', 'ok');
          });
      } else {
        document.execCommand('copy');
        setStatus('Save sequence copied!', 'ok');
      }
    } else if (action === 'import') {
      applyImport(importBox.value);
    } else if (action === 'reset') {
      if (!resetArmed) {
        resetArmed = true;
        btn.textContent = '⚠ TAP AGAIN TO RESET';
        setStatus('Tap Reset again to erase browser cache and start fresh.', 'err');
      } else {
        audioEngine.playHurt();
        onResetProgress();
        onClose();
      }
    }
  });

  fileInput.addEventListener('change', (ev) => {
    const file = ev.target.files && ev.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const text = String(reader.result || '');
      importBox.value = text;
      applyImport(text);
    };
    reader.onerror = () => {
      setStatus('Could not read that file. Please try another .txt save file.', 'err');
    };
    reader.readAsText(file);
  });

  container.appendChild(overlay);
  return () => overlay.remove();
}
