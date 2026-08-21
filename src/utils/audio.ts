// Web Audio API interaction sound effects & custom audio player for shrine actions
class SoundEngine {
  private ctx: AudioContext | null = null;
  private synthAmbientOsc1: OscillatorNode | null = null;
  private synthAmbientOsc2: OscillatorNode | null = null;
  private synthAmbientGain: GainNode | null = null;
  private isSynthPlaying: boolean = false;
  private currentPreviewAudio: HTMLAudioElement | null = null;

  private initContext() {
    try {
      if (!this.ctx && typeof window !== 'undefined') {
        const AudioContextClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (AudioContextClass) {
          this.ctx = new AudioContextClass();
        }
      }
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
    } catch {
      // Audio context might fail in some iframe environments or before user gesture
    }
  }

  // Play custom incense button SFX (either uploaded URL/base64 or sacred synthesizer chime)
  playIncenseSfx(customUrl?: string, volume: number = 0.85): Promise<void> {
    return new Promise((resolve) => {
      this.initContext();

      if (customUrl && customUrl.trim() && customUrl.startsWith('data:audio') || customUrl?.startsWith('http') || customUrl?.startsWith('/')) {
        try {
          const audio = new Audio(customUrl);
          audio.volume = Math.min(1, Math.max(0, volume));
          audio.onended = () => resolve();
          audio.onerror = () => {
            // Fallback to synth sound
            this.playIncenseChimeSynth();
            resolve();
          };
          audio.play().catch(() => {
            this.playIncenseChimeSynth();
            resolve();
          });
          return;
        } catch {
          this.playIncenseChimeSynth();
          resolve();
          return;
        }
      }

      // Default high-quality sacred sound
      this.playIncenseChimeSynth();
      resolve();
    });
  }

  // Dedicated Rich Incense Chime Synthesizer
  private playIncenseChimeSynth() {
    try {
      this.initContext();
      if (!this.ctx) return;

      const now = this.ctx.currentTime;
      
      // Layer 1: Gong Bell Body
      const osc1 = this.ctx.createOscillator();
      const osc2 = this.ctx.createOscillator();
      const gainBell = this.ctx.createGain();

      osc1.type = 'sine';
      osc1.frequency.setValueAtTime(220, now); // A3
      osc1.frequency.exponentialRampToValueAtTime(210, now + 2.5);

      osc2.type = 'triangle';
      osc2.frequency.setValueAtTime(440, now); // A4
      osc2.frequency.exponentialRampToValueAtTime(430, now + 2.0);

      gainBell.gain.setValueAtTime(0.3, now);
      gainBell.gain.exponentialRampToValueAtTime(0.001, now + 2.8);

      osc1.connect(gainBell);
      osc2.connect(gainBell);
      gainBell.connect(this.ctx.destination);

      osc1.start(now);
      osc2.start(now);
      osc1.stop(now + 3.0);
      osc2.stop(now + 3.0);

      // Layer 2: Crystal Incense Sparkle / Chime
      const oscChime = this.ctx.createOscillator();
      const gainChime = this.ctx.createGain();
      oscChime.type = 'sine';
      oscChime.frequency.setValueAtTime(1046.5, now); // C6
      oscChime.frequency.exponentialRampToValueAtTime(523.25, now + 1.2);

      gainChime.gain.setValueAtTime(0.18, now);
      gainChime.gain.exponentialRampToValueAtTime(0.0001, now + 1.5);

      oscChime.connect(gainChime);
      gainChime.connect(this.ctx.destination);

      oscChime.start(now);
      oscChime.stop(now + 1.6);
    } catch {}
  }

  // Start smooth synthetic mystic ambient as fallback for background music
  startSynthAmbient(volume: number = 0.05) {
    try {
      this.initContext();
      if (!this.ctx || this.isSynthPlaying) return;

      const now = this.ctx.currentTime;
      this.synthAmbientGain = this.ctx.createGain();
      this.synthAmbientGain.gain.setValueAtTime(0.001, now);
      this.synthAmbientGain.gain.exponentialRampToValueAtTime(Math.max(0.001, volume), now + 1.5);

      this.synthAmbientOsc1 = this.ctx.createOscillator();
      this.synthAmbientOsc1.type = 'sine';
      this.synthAmbientOsc1.frequency.setValueAtTime(65.41, now); // C2 gentle temple root

      this.synthAmbientOsc2 = this.ctx.createOscillator();
      this.synthAmbientOsc2.type = 'sine';
      this.synthAmbientOsc2.frequency.setValueAtTime(130.81, now); // C3 gentle harmonic

      this.synthAmbientOsc1.connect(this.synthAmbientGain);
      this.synthAmbientOsc2.connect(this.synthAmbientGain);
      this.synthAmbientGain.connect(this.ctx.destination);

      this.synthAmbientOsc1.start(now);
      this.synthAmbientOsc2.start(now);
      this.isSynthPlaying = true;
    } catch {}
  }

  stopSynthAmbient() {
    try {
      if (this.synthAmbientGain && this.ctx) {
        const now = this.ctx.currentTime;
        this.synthAmbientGain.gain.setValueAtTime(this.synthAmbientGain.gain.value, now);
        this.synthAmbientGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.6);
        setTimeout(() => {
          try {
            this.synthAmbientOsc1?.stop();
            this.synthAmbientOsc2?.stop();
          } catch {}
          this.synthAmbientOsc1 = null;
          this.synthAmbientOsc2 = null;
          this.synthAmbientGain = null;
          this.isSynthPlaying = false;
        }, 700);
      }
    } catch {}
  }

  // Play a resonant temple bell / shrine gong sound
  playGongSound() {
    try {
      this.initContext();
      if (!this.ctx) return;

      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const osc2 = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      // Deep temple bell tone (around 145Hz root, 290Hz overtone)
      osc.type = 'sine';
      osc.frequency.setValueAtTime(146.83, now); // D3
      osc.frequency.exponentialRampToValueAtTime(140, now + 3.0);

      osc2.type = 'triangle';
      osc2.frequency.setValueAtTime(293.66, now); // D4
      osc2.frequency.exponentialRampToValueAtTime(280, now + 2.5);

      gain.gain.setValueAtTime(0.35, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 3.5);

      osc.connect(gain);
      osc2.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(now);
      osc2.start(now);
      osc.stop(now + 3.6);
      osc2.stop(now + 3.6);
    } catch {}
  }

  // Play high sacred bowl / incense chime
  playSacredChime() {
    try {
      this.initContext();
      if (!this.ctx) return;

      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(880, now); // A5
      osc.frequency.exponentialRampToValueAtTime(440, now + 1.8);

      gain.gain.setValueAtTime(0.2, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 2.0);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(now);
      osc.stop(now + 2.1);
    } catch {}
  }

  // Camera snap sound for photo proof upload
  playCameraClick() {
    try {
      this.initContext();
      if (!this.ctx) return;

      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'square';
      osc.frequency.setValueAtTime(1200, now);
      osc.frequency.exponentialRampToValueAtTime(200, now + 0.08);

      gain.gain.setValueAtTime(0.25, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 0.09);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(now);
      osc.stop(now + 0.1);
    } catch {}
  }

  // Stop any active audio preview in admin
  stopPreviewAudio() {
    if (this.currentPreviewAudio) {
      try {
        this.currentPreviewAudio.pause();
        this.currentPreviewAudio.currentTime = 0;
      } catch {}
      this.currentPreviewAudio = null;
    }
  }

  // Play an audio preview element
  playAudioElement(url: string, volume: number = 0.5, loop: boolean = false, onEnded?: () => void): HTMLAudioElement {
    this.stopPreviewAudio();
    const audio = new Audio(url);
    audio.volume = Math.min(1, Math.max(0, volume));
    audio.loop = loop;
    audio.onended = () => {
      onEnded?.();
    };
    audio.play().catch((err) => {
      console.warn('Audio preview play error:', err);
      onEnded?.();
    });
    this.currentPreviewAudio = audio;
    return audio;
  }
}

export const soundManager = new SoundEngine();
