import { CHARACTERS } from './curriculum.js';
import { audioEngine } from './audio.js';
import { applyUnlockedCharacters, getDojoMasterySummary } from './dojoSrs.js';
import {
  createDefaultPlayerProgress,
  finalizeQuestProgress,
} from './questEngine.js';
import {
  clearCachedProgress,
  loadCachedProgress,
  saveCachedProgress,
} from './saveSystem.js';
import { mountDojoScreen } from './uiDojo.js';
import { mountQuestScreen } from './uiQuest.js';
import { mountSaveModal } from './uiSaveModal.js';
import { mountWorldMapScreen } from './uiWorldMap.js';

function bootKickana() {
  const rootEl = document.getElementById('root');
  if (!rootEl) return;

  rootEl.innerHTML = '';
  const shell = document.createElement('main');
  shell.className = 'kickana-shell';
  rootEl.appendChild(shell);

  let progress = loadCachedProgress();
  audioEngine.setMuted(Boolean(progress.audioMuted));

  let activeView = 'map'; // 'map' | 'quest' | 'dojo'
  let activeLevel = null;
  let notice = null;
  let noticeTimer = 0;
  let unmountCurrent = null;
  let unmountModal = null;

  function showNotice(text) {
    notice = text;
    window.clearTimeout(noticeTimer);
    noticeTimer = window.setTimeout(() => {
      notice = null;
      if (activeView === 'map') renderView();
    }, 3200);
  }

  function commitProgress(nextProgress) {
    progress = {
      ...nextProgress,
      updatedAt: new Date().toISOString(),
    };
    audioEngine.setMuted(Boolean(progress.audioMuted));
    saveCachedProgress(progress);
  }

  function getDueReviewCount() {
    const unlockedSet = new Set(progress.unlockedCharacterIds);
    const unlockedChars = CHARACTERS.filter((c) => unlockedSet.has(c.id));
    return getDojoMasterySummary(unlockedChars, progress.mastery).dueCount;
  }

  function openSaveModal() {
    if (unmountModal) unmountModal();
    unmountModal = mountSaveModal(shell, {
      progress,
      onImportProgress(imported, summary) {
        commitProgress(imported);
        showNotice(summary);
        renderView();
      },
      onResetProgress() {
        clearCachedProgress();
        commitProgress(createDefaultPlayerProgress());
        showNotice('Progress reset to a brand-new journey!');
        renderView();
      },
      onClose() {
        if (unmountModal) {
          unmountModal();
          unmountModal = null;
        }
      },
    });
  }

  function renderView() {
    if (unmountCurrent) {
      unmountCurrent();
      unmountCurrent = null;
    }

    if (activeView === 'quest' && activeLevel) {
      unmountCurrent = mountQuestScreen(shell, {
        level: activeLevel,
        progress,
        onFinishQuest(finalState) {
          const finalized = finalizeQuestProgress(finalState, progress);
          commitProgress(finalized.progress);
          activeLevel = null;
          activeView = 'map';
          showNotice(
            finalState.phase === 'stage_clear'
              ? `Saved! Stage cleared (+${finalized.progress.totalXp - progress.totalXp >= 0 ? finalized.runRecord.score : finalized.runRecord.score} pts)`
              : 'Progress cached! Base hearts restored to 3.',
          );
          renderView();
        },
        onRetreatToMap() {
          activeLevel = null;
          activeView = 'map';
          renderView();
        },
        onToggleMute() {
          commitProgress({ ...progress, audioMuted: !progress.audioMuted });
        },
      });
      return;
    }

    if (activeView === 'dojo') {
      unmountCurrent = mountDojoScreen(shell, {
        getProgress: () => progress,
        onUpdateMastery(charId, updatedRecord, xpDelta) {
          commitProgress({
            ...progress,
            totalXp: progress.totalXp + Math.max(0, xpDelta),
            mastery: {
              ...progress.mastery,
              [charId]: updatedRecord,
            },
          });
        },
        onUnlockCharacters(characterIds, xpDelta) {
          const synced = applyUnlockedCharacters(progress, characterIds);
          commitProgress({
            ...synced,
            totalXp: synced.totalXp + Math.max(0, xpDelta),
          });
        },
        onBackToMap() {
          activeView = 'map';
          renderView();
        },
        onToggleMute() {
          commitProgress({ ...progress, audioMuted: !progress.audioMuted });
        },
      });
      return;
    }

    unmountCurrent = mountWorldMapScreen(shell, {
      progress,
      dueReviewCount: getDueReviewCount(),
      notice,
      onSelectSkin(skin) {
        commitProgress({ ...progress, selectedSkin: skin });
        renderView();
      },
      onStartLevel(level) {
        activeLevel = level;
        activeView = 'quest';
        renderView();
      },
      onOpenDojo() {
        activeView = 'dojo';
        renderView();
      },
      onOpenSaveModal: openSaveModal,
      onToggleMute() {
        commitProgress({ ...progress, audioMuted: !progress.audioMuted });
        renderView();
      },
      onChangeTimer(seconds) {
        commitProgress({ ...progress, standardTimerSec: seconds });
        showNotice(`Standard combat timer set to ${seconds}s`);
        renderView();
      },
    });
  }

  renderView();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', bootKickana);
} else {
  bootKickana();
}
