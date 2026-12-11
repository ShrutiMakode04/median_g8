// src/context/AudioContext.jsx
// Global mute/unmute + play audio clips for the Median G8 module

import { createContext, useState, useRef, useCallback } from 'react';

export const AudioContext = createContext({
  muted: false,
  toggleMute: () => {},
  play: () => Promise.resolve(),
  stop: () => {},
});

export function AudioProvider({ children }) {
  const [muted, setMuted] = useState(false);
  const currentAudio = useRef(null);
  // Generation counter — each new play() call increments this.
  // Cancelled play() calls from unmounted components are ignored.
  const generation = useRef(0);

  const stop = useCallback(() => {
    generation.current += 1; // invalidate any pending plays
    if (currentAudio.current) {
      currentAudio.current.pause();
      currentAudio.current.currentTime = 0;
      currentAudio.current = null;
    }
  }, []);

  const play = useCallback((key) => {
    return new Promise((resolve) => {
      if (muted) { resolve(); return; }

      // Stop whatever is playing
      if (currentAudio.current) {
        currentAudio.current.pause();
        currentAudio.current.currentTime = 0;
        currentAudio.current = null;
      }

      generation.current += 1;
      const myGen = generation.current;

      const audio = new Audio(`/audio/${key}.mp3`);
      audio.volume = 1.0;
      currentAudio.current = audio;

      audio.onended = () => {
        if (generation.current === myGen) {
          currentAudio.current = null;
        }
        resolve();
      };
      audio.onerror = () => {
        currentAudio.current = null;
        resolve();
      };

      audio.play().catch(() => {
        currentAudio.current = null;
        resolve();
      });
    });
  }, [muted]);

  const toggleMute = useCallback(() => {
    setMuted(prev => {
      const nowMuted = !prev;
      if (nowMuted) {
        generation.current += 1;
        if (currentAudio.current) {
          currentAudio.current.pause();
          currentAudio.current = null;
        }
      }
      return nowMuted;
    });
  }, []);

  return (
    <AudioContext.Provider value={{ muted, toggleMute, play, stop }}>
      {children}
    </AudioContext.Provider>
  );
}
