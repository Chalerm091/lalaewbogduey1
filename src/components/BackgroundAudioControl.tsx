import React, { useEffect, useRef } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { AudioSettings } from '../types';
import { soundManager } from '../utils/audio';

interface BackgroundAudioControlProps {
  isPlaying: boolean;
  onToggle: () => void;
  hasEntered: boolean;
  audioSettings?: AudioSettings;
}

export const BackgroundAudioControl: React.FC<BackgroundAudioControlProps> = ({
  isPlaying,
  onToggle,
  hasEntered,
  audioSettings,
}) => {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const usingSynthFallbackRef = useRef<boolean>(false);

  const bgUrl = audioSettings?.bgMusicUrl || '/bg-sound.mp3';
  const targetVolume = audioSettings?.bgMusicVolume ?? 0.35;

  useEffect(() => {
    const audioEl = audioRef.current;

    if (!hasEntered) {
      // User is at Welcome Screen: pause and reset audio
      if (audioEl) {
        audioEl.pause();
        audioEl.currentTime = 0;
      }
      if (usingSynthFallbackRef.current) {
        soundManager.stopSynthAmbient();
      }
      return;
    }

    if (isPlaying) {
      if (audioEl) {
        audioEl.volume = targetVolume;
        const playPromise = audioEl.play();
        if (playPromise !== undefined) {
          playPromise
            .then(() => {
              usingSynthFallbackRef.current = false;
            })
            .catch(() => {
              // If the audio file /bg-sound.mp3 doesn't exist or failed to load, fall back to smooth synth ambient
              usingSynthFallbackRef.current = true;
              soundManager.startSynthAmbient(targetVolume * 0.15);
            });
        }
      } else {
        usingSynthFallbackRef.current = true;
        soundManager.startSynthAmbient(targetVolume * 0.15);
      }
    } else {
      if (audioEl) {
        audioEl.pause();
      }
      if (usingSynthFallbackRef.current) {
        soundManager.stopSynthAmbient();
      }
    }
  }, [isPlaying, hasEntered, bgUrl, targetVolume]);

  // Handle audio error gracefully by falling back to synthesized ambient
  const handleAudioError = () => {
    if (isPlaying && hasEntered) {
      usingSynthFallbackRef.current = true;
      soundManager.startSynthAmbient(targetVolume * 0.15);
    }
  };

  return (
    <>
      {/* Background Audio Element with dynamic URL */}
      <audio
        ref={audioRef}
        id="bg-sound"
        src={bgUrl}
        loop
        preload="auto"
        onError={handleAudioError}
        className="hidden"
      />

      {/* Floating Corner Background Sound Toggle Button - Only displayed once entered */}
      {hasEntered && (
        <div 
          className="fixed bottom-5 right-5 z-40 flex items-center gap-2"
          id="background-audio-controller"
        >
          <button
            onClick={onToggle}
            className={`group relative flex items-center gap-2.5 px-3.5 py-2.5 rounded-full text-xs font-medium backdrop-blur-md border transition-all duration-300 shadow-lg ${
              isPlaying
                ? 'bg-red-950/80 text-red-200 border-red-700/60 shadow-[0_0_20px_rgba(220,38,38,0.35)] hover:border-red-500 hover:bg-red-900/90'
                : 'bg-zinc-950/80 text-zinc-400 border-zinc-800 hover:text-zinc-200 hover:border-zinc-700 hover:bg-zinc-900/90'
            }`}
            title={isPlaying ? 'ปิดเสียงพื้นหลัง (Mute)' : 'เปิดเสียงพื้นหลัง (Unmute)'}
            id="bg-audio-toggle-btn"
            aria-label={isPlaying ? 'ปิดเสียงดนตรีพื้นหลัง' : 'เปิดเสียงดนตรีพื้นหลัง'}
          >
            {isPlaying ? (
              <>
                <Volume2 className="w-4 h-4 text-red-400 animate-pulse" />
                <span className="font-heading tracking-wide">เสียงบรรยากาศ (เปิดอยู่)</span>
                <span className="flex h-2 w-2 relative">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-red-500"></span>
                </span>
              </>
            ) : (
              <>
                <VolumeX className="w-4 h-4 text-zinc-500 group-hover:text-zinc-300 transition-colors" />
                <span className="font-heading tracking-wide text-zinc-400 group-hover:text-zinc-200 transition-colors">
                  เสียงพื้นหลัง (ปิดอยู่)
                </span>
              </>
            )}
          </button>
        </div>
      )}
    </>
  );
};
