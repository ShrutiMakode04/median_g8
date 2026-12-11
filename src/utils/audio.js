// Audio utility — no audio files needed, just stub methods
// Voice/audio is intentionally disabled for this module as per requirements

let _muted = false;

export function playAudio(/* key */) {
  // Audio disabled for this module version
}

export function stopNarration() {
  // Audio disabled
}

export function setMuted(val) {
  _muted = val;
}

export function isAudioMuted() {
  return _muted;
}
