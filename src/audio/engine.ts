import { PLAYLIST, TRACKS, type Bus, type DrumType, type Track, type Wave } from "./songs";

export type Sfx = "pop" | "drop" | "land" | "chime";

const LOOKAHEAD = 0.15;
const TICK_MS = 25;
/** Delays every off-beat sixteenth a little for a relaxed, swung feel. */
const SWING = 0.16;

interface ToneOptions {
  attack?: number;
  release?: number;
  slideTo?: number;
  vibrato?: boolean;
}

/**
 * A small Web Audio sequencer that plays the lo-fi tracks live, one after the
 * other, plus soft sound effects. Browsers only allow audio after the visitor
 * interacts with the page, so `unlock()` must run inside a click or key press.
 */
export class ChipEngine {
  private ctx: AudioContext | null = null;
  private master!: GainNode;
  private music!: GainNode;
  private effects!: GainNode;
  private buses!: Record<Bus | "drums", AudioNode>;
  private vibrato!: GainNode;
  private pulseWave!: PeriodicWave;
  private noise!: AudioBuffer;
  private trackIndex = 0;
  private loops = 0;
  private step = 0;
  private nextTime = 0;
  private timer: number | undefined;
  private file: HTMLAudioElement | null = null;
  private volume = 0.3;
  private listeners = new Set<(track: Track) => void>();
  playing = false;

  get unlocked() {
    return this.ctx !== null;
  }

  get track(): Track {
    return TRACKS[PLAYLIST[this.trackIndex]];
  }

  /** Called whenever the playlist moves to the next track. */
  onTrackChange(listener: (track: Track) => void) {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  unlock() {
    if (!this.ctx) {
      const AudioCtor =
        window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtor) return false;
      this.ctx = new AudioCtor();
      this.setup(this.ctx);
    }
    if (this.ctx.state === "suspended") void this.ctx.resume();
    return true;
  }

  private setup(ctx: AudioContext) {
    // master -> gentle low-pass for warmth -> compressor -> speakers
    const compressor = ctx.createDynamicsCompressor();
    compressor.threshold.value = -18;
    compressor.ratio.value = 3;
    compressor.connect(ctx.destination);
    const warmth = ctx.createBiquadFilter();
    warmth.type = "lowpass";
    warmth.frequency.value = 5200;
    warmth.connect(compressor);
    this.master = ctx.createGain();
    this.master.gain.value = this.volume;
    this.master.connect(warmth);

    this.music = ctx.createGain();
    this.music.gain.value = 0;
    this.music.connect(this.master);
    this.effects = ctx.createGain();
    this.effects.gain.value = 0.7;
    this.effects.connect(this.master);

    // Lead: dry plus a soft echo.
    const lead = ctx.createGain();
    lead.connect(this.music);
    const delay = ctx.createDelay(1);
    delay.delayTime.value = 0.42;
    const feedback = ctx.createGain();
    feedback.gain.value = 0.3;
    const wet = ctx.createGain();
    wet.gain.value = 0.22;
    const darken = ctx.createBiquadFilter();
    darken.type = "lowpass";
    darken.frequency.value = 2400;
    lead.connect(delay);
    delay.connect(darken).connect(feedback).connect(delay);
    darken.connect(wet).connect(this.music);

    // Pads: pulse waves through a low-pass filter so they sit softly underneath.
    const pad = ctx.createBiquadFilter();
    pad.type = "lowpass";
    pad.frequency.value = 1100;
    pad.Q.value = 0.4;
    pad.connect(this.music);

    const bass = ctx.createGain();
    bass.connect(this.music);
    const drums = ctx.createGain();
    drums.gain.value = 0.9;
    drums.connect(this.music);
    this.buses = { lead, pad, bass, drums };

    // Slow vibrato shared by the melody notes.
    const lfo = ctx.createOscillator();
    lfo.frequency.value = 4.6;
    this.vibrato = ctx.createGain();
    this.vibrato.gain.value = 6;
    lfo.connect(this.vibrato);
    lfo.start();

    const harmonics = 24;
    const real = new Float32Array(harmonics);
    const imag = new Float32Array(harmonics);
    for (let n = 1; n < harmonics; n++) real[n] = (2 / (n * Math.PI)) * Math.sin(n * Math.PI * 0.25);
    this.pulseWave = ctx.createPeriodicWave(real, imag);

    this.noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const data = this.noise.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  }

  /** Use the visitor's own music file instead of the built-in tracks. */
  useFile(url: string) {
    this.file = new Audio(url);
    this.file.loop = true;
    this.file.volume = this.volume;
  }

  setVolume(volume: number) {
    this.volume = volume;
    if (this.file) this.file.volume = volume;
    if (this.ctx) this.master.gain.setTargetAtTime(volume, this.ctx.currentTime, 0.05);
  }

  /** Starts (or resumes) the playlist where it left off. */
  play() {
    if (!this.unlock() || !this.ctx) return;
    this.playing = true;
    if (this.file) {
      void this.file.play().catch(() => {
        this.playing = false;
      });
      return;
    }
    window.clearInterval(this.timer);
    this.nextTime = this.ctx.currentTime + 0.08;
    this.timer = window.setInterval(() => this.schedule(), TICK_MS);
    this.music.gain.cancelScheduledValues(this.ctx.currentTime);
    this.music.gain.setTargetAtTime(1, this.ctx.currentTime, 0.6);
  }

  stop() {
    this.playing = false;
    if (this.file) {
      this.file.pause();
      return;
    }
    if (!this.ctx) return;
    this.music.gain.setTargetAtTime(0, this.ctx.currentTime, 0.25);
    const timer = this.timer;
    window.setTimeout(() => {
      if (!this.playing) window.clearInterval(timer);
    }, 1200);
  }

  suspend() {
    if (this.file && this.playing) this.file.pause();
    void this.ctx?.suspend();
  }

  resume() {
    if (this.file && this.playing) void this.file.play().catch(() => undefined);
    void this.ctx?.resume();
  }

  private schedule() {
    const ctx = this.ctx;
    if (!ctx) return;
    while (this.nextTime < ctx.currentTime + LOOKAHEAD) {
      const track = this.track;
      const stepLength = 60 / track.bpm / 4;
      const at = this.nextTime + (this.step % 4 === 2 ? stepLength * SWING : 0);
      for (const event of track.events.get(this.step) ?? []) {
        if (event.kind === "tone") {
          this.tone(this.buses[event.bus], event.wave, event.freq, at, event.steps * stepLength * event.gate, event.volume, {
            attack: event.attack,
            release: event.release,
            vibrato: event.bus === "lead",
          });
        } else {
          this.drum(this.buses.drums, event.type, at, event.volume);
        }
      }
      this.nextTime += stepLength;
      this.step += 1;
      if (this.step >= track.steps) {
        this.step = 0;
        this.loops += 1;
        if (this.loops >= track.repeats) {
          this.loops = 0;
          this.trackIndex = (this.trackIndex + 1) % PLAYLIST.length;
          const next = this.track;
          this.listeners.forEach((listener) => listener(next));
        }
      }
    }
  }

  private tone(out: AudioNode, wave: Wave, freq: number, time: number, duration: number, volume: number, options: ToneOptions = {}) {
    const ctx = this.ctx!;
    const attack = options.attack ?? 0.01;
    const release = options.release ?? 0.15;
    const osc = ctx.createOscillator();
    if (wave === "pulse") osc.setPeriodicWave(this.pulseWave);
    else osc.type = wave;
    osc.frequency.setValueAtTime(freq, time);
    if (options.slideTo) osc.frequency.exponentialRampToValueAtTime(options.slideTo, time + duration);
    if (options.vibrato) {
      this.vibrato.connect(osc.detune);
      osc.onended = () => this.vibrato.disconnect(osc.detune);
    }
    const gain = ctx.createGain();
    const end = time + Math.max(attack + 0.02, duration);
    gain.gain.setValueAtTime(0, time);
    gain.gain.linearRampToValueAtTime(volume, time + attack);
    gain.gain.setTargetAtTime(volume * 0.75, time + attack, 0.4);
    gain.gain.setTargetAtTime(0, end, release / 3);
    osc.connect(gain).connect(out);
    osc.start(time);
    osc.stop(end + release + 0.1);
  }

  private drum(out: AudioNode, type: DrumType, time: number, volume: number) {
    const ctx = this.ctx!;
    if (type === "k") {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(95, time);
      osc.frequency.exponentialRampToValueAtTime(48, time + 0.18);
      gain.gain.setValueAtTime(volume, time);
      gain.gain.exponentialRampToValueAtTime(0.001, time + 0.3);
      osc.connect(gain).connect(out);
      osc.start(time);
      osc.stop(time + 0.32);
      return;
    }
    const source = ctx.createBufferSource();
    source.buffer = this.noise;
    const filter = ctx.createBiquadFilter();
    if (type === "h") {
      filter.type = "highpass";
      filter.frequency.value = 8000;
    } else {
      filter.type = "bandpass";
      filter.frequency.value = 2600;
      filter.Q.value = 5;
    }
    const gain = ctx.createGain();
    const length = type === "h" ? 0.035 : 0.05;
    gain.gain.setValueAtTime(volume, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + length);
    source.connect(filter).connect(gain).connect(out);
    source.start(time, Math.random() * 0.5);
    source.stop(time + length + 0.02);
  }

  sfx(name: Sfx) {
    const ctx = this.ctx;
    if (!ctx || ctx.state !== "running") return;
    const t = ctx.currentTime + 0.01;
    const out = this.effects;
    switch (name) {
      case "pop":
        this.tone(out, "sine", 784, t, 0.09, 0.12, { release: 0.2 });
        this.tone(out, "sine", 1175, t + 0.08, 0.12, 0.1, { release: 0.3 });
        break;
      case "drop":
        this.tone(out, "sine", 660, t, 0.16, 0.09, { release: 0.2, slideTo: 440 });
        break;
      case "land":
        this.drum(out, "k", t, 0.3);
        break;
      case "chime":
        [1047, 1319, 1568, 2093].forEach((f, i) =>
          this.tone(out, "sine", f, t + i * 0.12, 0.35, 0.07, { attack: 0.01, release: 0.9 }),
        );
        break;
    }
  }
}

export const engine = new ChipEngine();
