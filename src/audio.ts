/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

// Procedural Music Box Happy Birthday with Web Audio API.
// Pure client-side synthesizer that requires no external audio assets.

interface MelodyNote {
  freq: number;
  dur: number; // in beats
}

// Frequencies for the music box (octave 4 and 5, transposed to C major for simplicity)
const G4 = 392.00;
const A4 = 440.00;
const B4 = 493.88;
const C5 = 523.25;
const D5 = 587.33;
const E5 = 659.25;
const F5 = 698.46;
const G5 = 783.99;

// Chords (harmony frequencies)
const C3 = 130.81;
const G3 = 196.00;
const F3 = 174.61;
const E3 = 164.81;
const A3 = 220.00;

// Music Box Melodic Line
const MELODY: MelodyNote[] = [
  // Happy Birthday to You
  { freq: G4, dur: 0.75 },
  { freq: G4, dur: 0.25 },
  { freq: A4, dur: 1.0 },
  { freq: G4, dur: 1.0 },
  { freq: C5, dur: 1.0 },
  { freq: B4, dur: 2.0 },

  // Happy Birthday to You
  { freq: G4, dur: 0.75 },
  { freq: G4, dur: 0.25 },
  { freq: A4, dur: 1.0 },
  { freq: G4, dur: 1.0 },
  { freq: D5, dur: 1.0 },
  { freq: C5, dur: 2.0 },

  // Happy Birthday Dear Someone
  { freq: G4, dur: 0.75 },
  { freq: G4, dur: 0.25 },
  { freq: G5, dur: 1.0 },
  { freq: E5, dur: 1.0 },
  { freq: C5, dur: 1.0 },
  { freq: B4, dur: 1.0 },
  { freq: A4, dur: 2.0 },

  // Happy Birthday to You
  { freq: F5, dur: 0.75 },
  { freq: F5, dur: 0.25 },
  { freq: E5, dur: 1.0 },
  { freq: C5, dur: 1.0 },
  { freq: D5, dur: 1.0 },
  { freq: C5, dur: 2.0 },
];

// Accompaniment root notes played at the beginning of each "measure"
// Melodic measures are roughly 3 beats long (3/4 time)
const BASS_LINE: { time: number; freq: number }[] = [
  { time: 0, freq: C3 },     // Bar 1
  { time: 3, freq: G3 },     // Bar 2
  { time: 6, freq: G3 },     // Bar 3
  { time: 9, freq: C3 },     // Bar 4
  { time: 12, freq: C3 },    // Bar 5
  { time: 15, freq: F3 },    // Bar 6
  { time: 18, freq: G3 },    // Bar 7
  { time: 21, freq: C3 },    // Bar 8
];

export class MusicBox {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private isPlaying = false;
  private timeouts: number[] = [];
  private onStopCallback: (() => void) | null = null;

  constructor() {
    // Lazy initialized on play to comply with browser autoplay sandbox policies
  }

  private init() {
    if (this.ctx) return;
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioContextClass) return;
    this.ctx = new AudioContextClass();
    this.masterGain = this.ctx.createGain();
    this.masterGain.connect(this.ctx.destination);
    // Lower gain for gentle sound
    this.masterGain.gain.setValueAtTime(0.35, this.ctx.currentTime);
  }

  public play(onStop?: () => void) {
    if (this.isPlaying) return;
    this.init();
    if (!this.ctx || !this.masterGain) return;

    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }

    this.isPlaying = true;
    this.onStopCallback = onStop || null;
    this.timeouts = [];

    const bpm = 110;
    const beatDuration = 60 / bpm; // duration of representing 1 beat in seconds

    let currentMelodyTime = 0.1; // start with slight offset

    // Define chimes play helper
    const playChime = (freq: number, startTime: number, duration: number, isBass = false) => {
      if (!this.ctx || !this.masterGain) return;
      const osc = this.ctx.createOscillator();
      const gainNode = this.ctx.createGain();

      // Combine wave types for a complex, sweet music box timbre
      // Triangle wave has a nice soft tone
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, this.ctx.currentTime + startTime);

      // Lowpass filter adds that round "toy chime" wooden resonance
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      // High notes don't get filtered too much, bass notes get warm filtering
      filter.frequency.setValueAtTime(isBass ? 300 : 1200, this.ctx.currentTime + startTime);

      // Connect nodes
      osc.connect(filter);
      filter.connect(gainNode);
      gainNode.connect(this.masterGain);

      // Pluck/envelope settings: instant attack, exponential decay for chime ringing
      const decayTime = isBass ? duration * 1.5 : duration * 0.9;
      const volume = isBass ? 0.35 : 0.45;

      gainNode.gain.setValueAtTime(0.001, this.ctx.currentTime + startTime);
      gainNode.gain.linearRampToValueAtTime(volume, this.ctx.currentTime + startTime + 0.01);
      gainNode.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + startTime + decayTime);

      // Play & stop
      osc.start(this.ctx.currentTime + startTime);
      osc.stop(this.ctx.currentTime + startTime + decayTime + 0.1);
    };

    // Play loop
    const playSong = () => {
      if (!this.isPlaying) return;
      currentMelodyTime = 0.1;

      // 1. Play Bass accompaniment
      BASS_LINE.forEach((bass) => {
        const scheduleTime = currentMelodyTime + bass.time * beatDuration;
        const durationSec = 3 * beatDuration;
        playChime(bass.freq, scheduleTime, durationSec, true);
        // Play an octave / relative fifth harmonic for beautiful warmth
        playChime(bass.freq * 2, scheduleTime + 0.1, durationSec * 0.8, true);
      });

      // 2. Play Melody line
      let accumulatedTime = 0;
      MELODY.forEach((note) => {
        const scheduleTime = currentMelodyTime + accumulatedTime * beatDuration;
        const durationSec = note.dur * beatDuration;
        
        // Main note
        playChime(note.freq, scheduleTime, durationSec, false);
        
        // Add subtle chime harmony (third/fifth/octave) at very low volume to create magical shimmer
        if (Math.random() > 0.4) {
          playChime(note.freq * 2, scheduleTime + 0.005, durationSec * 0.5, false);
        }

        accumulatedTime += note.dur;
      });

      // Schedule next repeat or end
      const totalSongDuration = accumulatedTime * beatDuration;
      const timeoutId = window.setTimeout(() => {
        if (this.isPlaying) {
          playSong();
        }
      }, (totalSongDuration + 2) * 1000); // 2 seconds empty pause after song
      
      this.timeouts.push(timeoutId);
    };

    playSong();
  }

  public stop() {
    this.isPlaying = false;
    this.timeouts.forEach((id) => clearTimeout(id));
    this.timeouts = [];
    if (this.onStopCallback) {
      this.onStopCallback();
    }
  }

  public isCurrentlyPlaying() {
    return this.isPlaying;
  }
}
