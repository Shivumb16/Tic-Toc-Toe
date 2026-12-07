import { createAudioPlayer } from 'expo-audio';
import * as Haptics from 'expo-haptics';

const SOUND_ASSETS = {
  moveX: require('../assets/move-x.wav'),
  moveO: require('../assets/move-o.wav'),
  win: require('../assets/win.wav'),
  draw: require('../assets/draw.wav'),
  click: require('../assets/click.wav')
};

const playerCache = {};

function getPlayer(type) {
  if (!playerCache[type] && SOUND_ASSETS[type]) {
    playerCache[type] = createAudioPlayer(SOUND_ASSETS[type]);
  }
  return playerCache[type];
}

export async function playSound(type, enabled = true) {
  if (!enabled) return;
  try {
    const player = getPlayer(type);
    if (!player) return;
    await player.seekTo(0);
    player.play();
  } catch {
    // Gracefully ignore audio errors on simulators without audio hardware
  }
}

export async function triggerHaptic(type = 'light', enabled = true) {
  if (!enabled) return;
  try {
    if (type === 'success') {
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } else if (type === 'warning') {
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
    } else if (type === 'medium') {
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    } else {
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
  } catch {
    // Gracefully ignore on unsupported platforms
  }
}

export function releaseAllSounds() {
  Object.keys(playerCache).forEach((key) => {
    try {
      playerCache[key]?.release?.();
      delete playerCache[key];
    } catch {
      // Ignore release errors
    }
  });
}
