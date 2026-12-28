import { CHARACTERS, WORLDS } from './curriculum.js';
import { audioEngine } from './audio.js';
import { applyUnlockedCharacters, getDojoMasterySummary } from './dojoSrs.js';
import {
  createDefaultPlayerProgress,
  finalizeQuestProgress,
  isLevelUnlocked,
} from './questEngine.js';
import {
  clearCachedProgress,
  loadCachedProgress,
  saveCachedProgress,
} from './saveSystem.js';
import { mountDojoScreen } from './uiDojo.js';
import { mountJapanOverworld } from './uiJapanOverworld.js';
import { mountMainMenu } from './uiMainMenu.js';
import { mountQuestScreen } from './uiQuest.js';
import { mountSaveModal } from './uiSaveModal.js';
import { mountZoneMap } from './uiZoneMap.js';

function getLatestUnlockedZoneIndex(completedLevelIds) {
  const completedSet = new Set(completedLevelIds || []);
  for (let i = 0; i < WORLDS.length; i += 1) {
    const hasOpenIncomplete = WORLDS[i].levels.some(
      (l) => isLevelUnlocked(l, completedLevelIds) && !completedSet.has(l.id),
    );
    if (hasOpenIncomplete) return i;
  }
  return 0;
}

function bootKickana() {
  const rootEl = document.getElementById('root');
  if (!rootEl) return;

  rootEl.innerHTML = '';
  const shell = document.createElement('main');
  shell.className = 'kickana-shell';
  rootEl.appendChild(shell);

  let progress = loadCachedProgress();
  audioEngine.setMuted(Boolean(progress.audioMuted));

  // Navigation flow:
  // 'menu' -> 'japan' (Stylized Japan Overworld) -> 'zone' (DKC2 Vertical Stage Map) -> 'quest'
  // 'menu' -> 'dojo' (Training Dojo)
  let activeView = 'menu';
  let activeZoneIndex = getLatestUnlockedZoneIndex(progress.completedLevelIds);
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
      if (activeView === 'menu') renderView();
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
        activeZoneIndex = getLatestUnlockedZoneIndex(imported.completedLevelIds);
        showNotice(summary);
        renderView();
      },
      onResetProgress() {
        clearCachedProgress();
        const fresh = createDefaultPlayerProgress();
        commitProgress(fresh);
        activeZoneIndex = 0;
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
          activeView = 'zone';
          renderView();
        },
        onRetreatToMap() {
          activeLevel = null;
          activeView = 'zone';
          renderView();
        },
        onToggleMute() {
          commitProgress({ ...progress, audioMuted: !progress.audioMuted });
        },
      });
      return;
    }

    if (activeView === 'zone') {
      unmountCurrent = mountZoneMap(shell, {
        worldIndex: activeZoneIndex,
        progress,
        onStartLevel(level) {
          activeLevel = level;
          activeView = 'quest';
          renderView();
        },
        onBackToJapan() {
          activeView = 'japan';
          renderView();
        },
        onChangeTimer(seconds) {
          commitProgress({ ...progress, standardTimerSec: seconds });
          renderView();
        },
      });
      return;
    }

    if (activeView === 'japan') {
      unmountCurrent = mountJapanOverworld(shell, {
        progress,
        initialZoneIndex: activeZoneIndex,
        onSelectZone(zoneIdx) {
          activeZoneIndex = zoneIdx;
          activeView = 'zone';
          renderView();
        },
        onBackToMenu() {
          activeView = 'menu';
          renderView();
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
          activeView = 'menu';
          renderView();
        },
        onToggleMute() {
          commitProgress({ ...progress, audioMuted: !progress.audioMuted });
        },
      });
      return;
    }

    // Default: Simplified Main Menu
    unmountCurrent = mountMainMenu(shell, {
      progress,
      dueReviewCount: getDueReviewCount(),
      notice,
      onSelectSkin(skin) {
        commitProgress({ ...progress, selectedSkin: skin });
        renderView();
      },
      onOpenQuest() {
        activeZoneIndex = getLatestUnlockedZoneIndex(progress.completedLevelIds);
        activeView = 'japan';
        renderView();
      },
      onOpenTrain() {
        activeView = 'dojo';
        renderView();
      },
      onOpenSaveModal: openSaveModal,
      onToggleMute() {
        commitProgress({ ...progress, audioMuted: !progress.audioMuted });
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
