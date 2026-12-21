/**
 * One-click video sound control for Xiaohongshu video notes:
 * Supports both ByteDance xgplayer (.xgplayer.xgplayer-volume-muted + xg-volume > xg-icon)
 * and native HTMLVideoElement (#noteContainer video#video-track).
 */

export function findActiveVideos(doc = document) {
  if (!doc) return [];
  const inModal = Array.from(doc.querySelectorAll('#noteContainer video'));
  if (inModal.length > 0) return inModal;
  return Array.from(doc.querySelectorAll('video#video-track'));
}

export function findXgPlayerControl(doc = document) {
  if (!doc) return null;
  const player =
    doc.querySelector('#noteContainer .xgplayer') ||
    doc.querySelector('.xgplayer');
  if (!player) return null;
  const icon =
    player.querySelector('.xgplayer-volume .xgplayer-icon') ||
    player.querySelector('xg-volume xg-icon') ||
    player.querySelector('.xgplayer-volume');
  return {
    player,
    icon,
    isMuted: player.classList.contains('xgplayer-volume-muted'),
  };
}

export function getActiveMediaAnchor(doc = document) {
  const xg = findXgPlayerControl(doc);
  if (xg?.player) return xg.player;
  const videos = findActiveVideos(doc);
  return videos[0] || null;
}

export function applyVideoSoundMode(mode, doc = document) {
  if (!mode || mode === 'native') return 0;
  const shouldMute = mode === 'muted';

  const xg = findXgPlayerControl(doc);
  if (xg && xg.icon) {
    if (xg.isMuted !== shouldMute) {
      xg.icon.click();
    }
    return 1;
  }

  const videos = findActiveVideos(doc);
  videos.forEach((video) => {
    if (!shouldMute && video.volume === 0) {
      video.volume = 0.8;
    }
    if (video.muted !== shouldMute) {
      video.muted = shouldMute;
      video.dispatchEvent(new Event('volumechange', { bubbles: true }));
    }
  });
  return videos.length;
}

export function getEffectiveVideoMuted(config, doc = document) {
  if (config.videoSoundMode === 'muted') return true;
  if (config.videoSoundMode === 'unmuted') return false;
  const xg = findXgPlayerControl(doc);
  if (xg) return xg.isMuted;
  const videos = findActiveVideos(doc);
  return videos.length > 0 ? Boolean(videos[0].muted) : false;
}

export function toggleVideoSound(config, doc = document) {
  const xg = findXgPlayerControl(doc);
  const videos = findActiveVideos(doc);
  const currentlyMuted = xg
    ? xg.isMuted
    : videos.length > 0
      ? Boolean(videos[0].muted)
      : config.videoSoundMode === 'muted';

  const nextMuted = !currentlyMuted;
  const nextMode = nextMuted ? 'muted' : 'unmuted';

  applyVideoSoundMode(nextMode, doc);
  return {
    nextMode,
    muted: nextMuted,
    hasVideo: Boolean(xg || videos.length > 0),
  };
}
