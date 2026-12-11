// src/hooks/useAudio.js
// Global audio manager for the Median G8 module
// All audio is pre-generated MP3 files in /public/audio/

import { useContext } from 'react';
import { AudioContext } from '../context/AudioContext';

export function useAudio() {
  return useContext(AudioContext);
}
