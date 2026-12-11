/**
 * Web Audio API Sound Effects Synthesizer
 * Provides crisp audio cues for:
 * - Correct answer (chime)
 * - Wrong answer
 * - Badge unlocked (fanfare sparkle)
 * - 10 interactions / mission completed (victory)
 * - Daily check-in (+50 XP)
 */

class SoundEffectsEngine {
  private ctx: AudioContext | null = null;
  public enabled: boolean = true;

  constructor() {
    // Check saved audio preference
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('max10_sound_enabled');
      if (saved !== null) {
        this.enabled = saved === 'true';
      }
    }
  }

  public setEnabled(enabled: boolean) {
    this.enabled = enabled;
    if (typeof window !== 'undefined') {
      localStorage.setItem('max10_sound_enabled', String(enabled));
    }
  }

  private getAudioContext(): AudioContext | null {
    if (!this.enabled || typeof window === 'undefined') return null;
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioContextClass) return null;

    if (!this.ctx || this.ctx.state === 'closed') {
      this.ctx = new AudioContextClass();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  /**
   * Correct Answer: high pleasant double chime (E5 -> G5)
   */
  public playCorrect() {
    const ctx = this.getAudioContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(659.25, now); // E5
    osc.frequency.exponentialRampToValueAtTime(783.99, now + 0.12); // G5

    gain.gain.setValueAtTime(0.18, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + 0.36);
  }

  /**
   * Wrong Answer: gentle low buzz
   */
  public playWrong() {
    const ctx = this.getAudioContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(220, now);
    osc.frequency.linearRampToValueAtTime(175, now + 0.25);

    gain.gain.setValueAtTime(0.12, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + 0.3);
  }

  /**
   * Badge Unlocked: Magical sparkle chime (C5 -> E5 -> G5 -> C6)
   */
  public playBadgeUnlocked() {
    const ctx = this.getAudioContext();
    if (!ctx) return;

    const notes = [523.25, 659.25, 783.99, 1046.5]; // C5, E5, G5, C6
    const now = ctx.currentTime;

    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + idx * 0.09);

      gain.gain.setValueAtTime(0.16, now + idx * 0.09);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.09 + 0.4);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now + idx * 0.09);
      osc.stop(now + idx * 0.09 + 0.42);
    });
  }

  /**
   * 10 Interactions / Daily Mission Complete: Victory Fanfare
   */
  public playMissionComplete() {
    const ctx = this.getAudioContext();
    if (!ctx) return;

    const chords = [
      { f: 523.25, t: 0.0 }, // C5
      { f: 659.25, t: 0.12 }, // E5
      { f: 783.99, t: 0.24 }, // G5
      { f: 1046.5, t: 0.38 }, // C6
      { f: 1318.5, t: 0.52 }, // E6
    ];

    const now = ctx.currentTime;
    chords.forEach(({ f, t }) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f, now + t);

      gain.gain.setValueAtTime(0.2, now + t);
      gain.gain.exponentialRampToValueAtTime(0.001, now + t + 0.5);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now + t);
      osc.stop(now + t + 0.52);
    });
  }

  /**
   * Daily Check-in (+50 XP): Crisp bell sound
   */
  public playCheckInReward() {
    const ctx = this.getAudioContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(880, now); // A5
    osc.frequency.exponentialRampToValueAtTime(1174.66, now + 0.15); // D6

    gain.gain.setValueAtTime(0.18, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.4);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + 0.42);
  }

  /**
   * Study Schedule Alert (30 mins before exam or homework deadline): Melodic alert chime
   */
  public playStudyAlert() {
    const ctx = this.getAudioContext();
    if (!ctx) return;

    const notes = [
      { f: 587.33, t: 0.0, d: 0.25 }, // D5
      { f: 783.99, t: 0.12, d: 0.35 }, // G5
      { f: 880.0, t: 0.24, d: 0.35 }, // A5
      { f: 1174.66, t: 0.36, d: 0.55 }, // D6
    ];

    const now = ctx.currentTime;
    notes.forEach(({ f, t, d }) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, now + t);

      gain.gain.setValueAtTime(0.2, now + t);
      gain.gain.exponentialRampToValueAtTime(0.001, now + t + d);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now + t);
      osc.stop(now + t + d + 0.02);
    });
  }

  /**
   * Subtle crisp UI/reel tick sound
   */
  public playClick() {
    const ctx = this.getAudioContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(920, now);
    osc.frequency.exponentialRampToValueAtTime(520, now + 0.04);

    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.045);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + 0.05);
  }

  private mythicAudio: HTMLAudioElement | null = null;

  /**
   * Offline Web Audio Victory Bell fallback (used only if external audio cannot play)
   */
  private playOfflineVictoryBell() {
    const ctx = this.getAudioContext();
    if (!ctx) return;

    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }

    const now = ctx.currentTime;
    const bellNotes = [
      { f: 523.25, t: 0.0, d: 0.65 },  // C5
      { f: 659.25, t: 0.1, d: 0.65 },  // E5
      { f: 783.99, t: 0.2, d: 0.75 },  // G5
      { f: 1046.5, t: 0.32, d: 1.4 },  // C6
      { f: 1567.98, t: 0.32, d: 1.2 }, // G6 harmonic shimmer
    ];

    bellNotes.forEach(({ f, t, d }) => {
      try {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(f, now + t);
        gain.gain.setValueAtTime(0.001, now + t);
        gain.gain.linearRampToValueAtTime(0.22, now + t + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.001, now + t + d);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + t);
        osc.stop(now + t + d + 0.03);
      } catch {}
    });
  }

  /**
   * Mythic Victory Bell sound effect (real Mixkit victory bell audio with offline fallback)
   */
  public playMythicVictoryBell() {
    if (!this.enabled || typeof window === 'undefined') return;

    // Cancel any leftover TTS speech so nothing reads aloud
    try {
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    } catch {}

    try {
      if (this.mythicAudio) {
        this.mythicAudio.pause();
        this.mythicAudio.currentTime = 0;
      }
    } catch {}

    const primaryUrl = 'https://assets.mixkit.co/active_storage/sfx/600/600-preview.mp3';
    const backupUrl = 'https://assets.mixkit.co/active_storage/sfx/2015/2015-preview.mp3';

    try {
      const sfx = new Audio(primaryUrl);
      sfx.volume = 0.9;
      this.mythicAudio = sfx;

      let fallbackTriggered = false;
      const triggerFallback = () => {
        if (fallbackTriggered) return;
        fallbackTriggered = true;
        try {
          const backupSfx = new Audio(backupUrl);
          backupSfx.volume = 0.9;
          this.mythicAudio = backupSfx;
          backupSfx.play().catch(() => {
            this.playOfflineVictoryBell();
          });
        } catch {
          this.playOfflineVictoryBell();
        }
      };

      sfx.addEventListener('error', triggerFallback, { once: true });
      const playPromise = sfx.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(triggerFallback);
      }
    } catch {
      this.playOfflineVictoryBell();
    }
  }

  /**
   * Mythic Celebration sound trigger (delegates to real Victory Bell audio)
   */
  public playRonaldoSiuCelebration() {
    this.playMythicVictoryBell();
  }
}

export const soundEffects = new SoundEffectsEngine();

