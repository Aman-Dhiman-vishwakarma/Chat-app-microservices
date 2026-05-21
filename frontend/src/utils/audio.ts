// lib/audio.ts
let audio: HTMLAudioElement | null = null;
let isUnlocked = false;
let isSoundEnabled = true; // ← new

export const initAudio = () => {
  audio = new Audio("/sounds/notification.mp3");
  audio.load();
};

export const unlockAudio = () => {
  audio?.play()
    .then(() => {
      audio?.pause();
      if (audio) audio.currentTime = 0;
      isUnlocked = true;
      isSoundEnabled = true; // ← enable
    })
    .catch(console.error);
};

export const disableAudio = () => {
  isSoundEnabled = false; // ← disable
};

export const playNotification = () => {
  if (!isUnlocked || !audio || !isSoundEnabled) return; // ← check
  audio.currentTime = 0;
  audio.play().catch(console.error);
};