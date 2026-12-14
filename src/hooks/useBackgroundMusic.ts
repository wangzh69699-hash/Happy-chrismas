import { useCallback, useEffect, useRef, useState } from 'react';
import musicUrl from '../assets/audio/winter_starlight.wav';

export interface BackgroundMusicState {
  isPlaying: boolean;
  isMuted: boolean;
  togglePlay: () => void;
  toggleMute: () => void;
  unlockOnGesture: () => void;
}

declare global {
  interface Window {
    WeixinJSBridge?: {
      invoke?: (api: string, params: Record<string, unknown>, cb: () => void) => void;
    };
  }
}

const TARGET_VOLUME = 0.52;

export function useBackgroundMusic(): BackgroundMusicState {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const userPausedRef = useRef<boolean>(false);
  const isMutedRef = useRef<boolean>(false);
  const wasPlayingBeforeHideRef = useRef<boolean>(false);
  const fadeTimerRef = useRef<number | null>(null);

  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);

  const fadeVolumeIn = useCallback((audio: HTMLAudioElement) => {
    if (fadeTimerRef.current !== null) {
      window.clearInterval(fadeTimerRef.current);
      fadeTimerRef.current = null;
    }
    audio.volume = 0.05;
    let step = 0;
    fadeTimerRef.current = window.setInterval(() => {
      step += 1;
      const nextVol = Math.min(TARGET_VOLUME, 0.05 + (TARGET_VOLUME - 0.05) * (step / 12));
      audio.volume = nextVol;
      if (step >= 12 && fadeTimerRef.current !== null) {
        window.clearInterval(fadeTimerRef.current);
        fadeTimerRef.current = null;
      }
    }, 60);
  }, []);

  const attemptPlay = useCallback(async () => {
    const audio = audioRef.current;
    if (!audio || userPausedRef.current) return false;
    if (!audio.paused) {
      setIsPlaying(true);
      return true;
    }

    try {
      audio.muted = isMutedRef.current;
      await audio.play();
      fadeVolumeIn(audio);
      setIsPlaying(true);
      return true;
    } catch {
      // Blocked by browser autoplay policy — stay silent until user interacts
      setIsPlaying(false);
      return false;
    }
  }, [fadeVolumeIn]);

  useEffect(() => {
    const audio = new Audio(musicUrl);
    audio.loop = true;
    audio.preload = 'auto';
    audio.volume = TARGET_VOLUME;
    audio.setAttribute('playsinline', 'true');
    audio.setAttribute('webkit-playsinline', 'true');
    audioRef.current = audio;

    const handlePlay = () => setIsPlaying(true);
    const handlePause = () => setIsPlaying(false);
    audio.addEventListener('play', handlePlay);
    audio.addEventListener('pause', handlePause);

    // Attempt silent-safe autoplay if allowed by browser
    void attemptPlay();

    // WeChat built-in browser autoplay bridge
    const handleWeixinReady = () => {
      if (window.WeixinJSBridge?.invoke) {
        try {
          window.WeixinJSBridge.invoke('getNetworkType', {}, () => {
            void attemptPlay();
          });
        } catch {
          void attemptPlay();
        }
      } else {
        void attemptPlay();
      }
    };
    document.addEventListener('WeixinJSBridgeReady', handleWeixinReady);

    // Pause cleanly when page enters background on mobile
    const handleVisibility = () => {
      const el = audioRef.current;
      if (!el) return;
      if (document.hidden) {
        wasPlayingBeforeHideRef.current = !el.paused;
        if (!el.paused) {
          el.pause();
        }
      } else if (wasPlayingBeforeHideRef.current && !userPausedRef.current) {
        void attemptPlay();
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      if (fadeTimerRef.current !== null) {
        window.clearInterval(fadeTimerRef.current);
      }
      document.removeEventListener('WeixinJSBridgeReady', handleWeixinReady);
      document.removeEventListener('visibilitychange', handleVisibility);
      audio.removeEventListener('play', handlePlay);
      audio.removeEventListener('pause', handlePause);
      audio.pause();
      audio.src = '';
      audioRef.current = null;
    };
  }, [attemptPlay]);

  const unlockOnGesture = useCallback(() => {
    const audio = audioRef.current;
    if (!audio || userPausedRef.current || !audio.paused) return;
    void attemptPlay();
  }, [attemptPlay]);

  const togglePlay = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;

    if (!audio.paused) {
      userPausedRef.current = true;
      audio.pause();
      setIsPlaying(false);
    } else {
      userPausedRef.current = false;
      // If user explicitly clicks Play while muted, unmute gently
      if (isMutedRef.current) {
        isMutedRef.current = false;
        audio.muted = false;
        setIsMuted(false);
      }
      void attemptPlay();
    }
  }, [attemptPlay]);

  const toggleMute = useCallback(() => {
    const audio = audioRef.current;
    const nextMuted = !isMutedRef.current;
    isMutedRef.current = nextMuted;
    setIsMuted(nextMuted);

    if (audio) {
      audio.muted = nextMuted;
      // If unmuting while paused and not explicitly paused, start softly
      if (!nextMuted && audio.paused && !userPausedRef.current) {
        void attemptPlay();
      }
    }
  }, [attemptPlay]);

  return {
    isPlaying,
    isMuted,
    togglePlay,
    toggleMute,
    unlockOnGesture,
  };
}
