/*
 * Two original, slow lo-fi chiptune pieces written for this site: soft
 * triangle melodies over warm seventh chords, made for listening in the
 * background. Not taken from any Pokémon soundtrack.
 *
 * Patterns are written one bar at a time, 16 sixteenth-note steps per bar:
 *   "C5" starts a note, "-" holds the previous note, "." is a rest.
 * Drum bars use "k" (soft kick), "r" (rim click), "h" (hi-hat) and ".".
 */

export type Wave = "sine" | "triangle" | "pulse";
export type Bus = "lead" | "pad" | "bass";
export type DrumType = "k" | "r" | "h";
export type TrackId = "cozy" | "lakeside";

export interface ToneEvent {
  kind: "tone";
  wave: Wave;
  bus: Bus;
  freq: number;
  steps: number;
  gate: number;
  volume: number;
  attack: number;
  release: number;
}
export interface DrumEvent {
  kind: "drum";
  type: DrumType;
  volume: number;
}
export type SongEvent = ToneEvent | DrumEvent;

export interface Track {
  id: TrackId;
  title: string;
  bpm: number;
  steps: number;
  /** How many times the track loops before the playlist moves on. */
  repeats: number;
  events: Map<number, SongEvent[]>;
}

interface Voice {
  wave: Wave;
  bus: Bus;
  volume: number;
  gate: number;
  attack: number;
  release: number;
  bars: string[];
}

const SEMITONES: Record<string, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };

export function noteFrequency(note: string) {
  const match = note.match(/^([A-G])(#|b)?(\d)$/);
  if (!match) throw new Error(`Bad note ${note}`);
  const [, letter, accidental, octave] = match;
  const midi = 12 * (Number(octave) + 1) + SEMITONES[letter] + (accidental === "#" ? 1 : accidental === "b" ? -1 : 0);
  return 440 * Math.pow(2, (midi - 69) / 12);
}

function tokens(bar: string) {
  const list = bar.trim().split(/\s+/);
  if (list.length !== 16) throw new Error(`A bar needs 16 steps, got ${list.length}: ${bar}`);
  return list;
}

const REST = ". . . . . . . . . . . . . . . .";
/** A chord tone held for the whole bar. */
const hold = (note: string) => `${note} - - - - - - - - - - - - - - -`;
/** Root for a dotted half, then the fifth: an unhurried bass line. */
const walk = (root: string, fifth: string) => `${root} - - - - - - - - - ${fifth} - - - . .`;
/** Quiet eighth-note plucks over a chord, for the second half of each piece. */
const pluck = (a: string, b: string, c: string) => `${a} - ${b} - ${c} - ${b} - ${a} - ${c} - ${b} - ${c} -`;

type Chord = { pad: [string, string, string]; root: string; fifth: string };

function build(
  id: TrackId,
  title: string,
  bpm: number,
  repeats: number,
  melody: string[],
  chords: Chord[],
  drums: string[],
): Track {
  const voices: Voice[] = [
    { wave: "triangle", bus: "lead", volume: 0.2, gate: 0.95, attack: 0.02, release: 0.35, bars: melody },
    ...[0, 1, 2].map(
      (i): Voice => ({
        wave: "pulse",
        bus: "pad",
        volume: 0.045,
        gate: 1,
        attack: 0.35,
        release: 0.8,
        bars: chords.map((c) => hold(c.pad[i])),
      }),
    ),
    {
      wave: "triangle",
      bus: "bass",
      volume: 0.22,
      gate: 0.9,
      attack: 0.03,
      release: 0.25,
      bars: chords.map((c) => walk(c.root, c.fifth)),
    },
    {
      wave: "sine",
      bus: "lead",
      volume: 0.05,
      gate: 0.35,
      attack: 0.01,
      release: 0.2,
      bars: chords.map((c, i) => (i >= chords.length / 2 ? pluck(...c.pad) : REST)),
    },
  ];

  const events = new Map<number, SongEvent[]>();
  const push = (step: number, event: SongEvent) => {
    const list = events.get(step) ?? [];
    list.push(event);
    events.set(step, list);
  };
  let steps = 0;
  for (const voice of voices) {
    const all = voice.bars.flatMap(tokens);
    steps = Math.max(steps, all.length);
    for (let i = 0; i < all.length; i++) {
      const token = all[i];
      if (token === "-" || token === ".") continue;
      let length = 1;
      while (all[i + length] === "-") length++;
      push(i, {
        kind: "tone",
        wave: voice.wave,
        bus: voice.bus,
        freq: noteFrequency(token),
        steps: length,
        gate: voice.gate,
        volume: voice.volume,
        attack: voice.attack,
        release: voice.release,
      });
    }
  }
  const volumes: Record<DrumType, number> = { k: 0.26, r: 0.05, h: 0.022 };
  const beat = drums.flatMap(tokens);
  for (let i = 0; i < steps; i++) {
    const token = beat[i % beat.length] as DrumType | ".";
    if (token !== ".") push(i, { kind: "drum", type: token, volume: volumes[token] });
  }
  return { id, title, bpm, steps, repeats, events };
}

const chord = (pad: [string, string, string], root: string, fifth: string): Chord => ({ pad, root, fifth });

const COZY = build(
  "cozy",
  "Cozy Route",
  84,
  2,
  [
    ". . A4 - - - C5 - - - E5 - - - - -",
    "D5 - - - - - B4 - - - G4 - - - . .",
    ". . F4 - A4 - C5 - - - - - D5 - C5 -",
    "B4 - - - - - - - G4 - - - - - . .",
    ". . D5 - - - F5 - - - A5 - - - G5 -",
    "E5 - - - - - C5 - - - - - . . . .",
    ". . Bb4 - D5 - F5 - - - E5 - D5 - - -",
    "C5 - - - - - - - - - - - . . . .",
    "C5 - - - - - A4 - - - C5 - E5 - - -",
    "G5 - - - - - E5 - D5 - - - B4 - - -",
    ". . . . A4 - - - F4 - - - A4 - C5 -",
    "E5 - - - - - D5 - - - - - . . . .",
    "D5 - - - F5 - - - A5 - - - - - G5 -",
    "A5 - - - G5 - E5 - - - - - C5 - - -",
    "D5 - - - - - Bb4 - - - A4 - G4 - - -",
    "G4 - - - - - - - . . . . . . . .",
  ],
  [
    chord(["A3", "C4", "E4"], "F2", "C3"), // Fmaj7
    chord(["G3", "B3", "D4"], "E2", "B2"), // Em7
    chord(["F3", "A3", "C4"], "D2", "A2"), // Dm7
    chord(["E3", "G3", "B3"], "C2", "G2"), // Cmaj7
    chord(["A3", "D4", "F4"], "Bb2", "F2"), // Bbmaj7
    chord(["G3", "C4", "E4"], "A2", "E2"), // Am7
    chord(["F3", "Bb3", "D4"], "G2", "D2"), // Gm7
    chord(["E3", "G3", "Bb3"], "C2", "G2"), // C7
    chord(["A3", "C4", "E4"], "F2", "C3"),
    chord(["G3", "B3", "D4"], "E2", "B2"),
    chord(["F3", "A3", "C4"], "D2", "A2"),
    chord(["E3", "G3", "B3"], "C2", "G2"),
    chord(["A3", "D4", "F4"], "Bb2", "F2"),
    chord(["G3", "C4", "E4"], "A2", "E2"),
    chord(["F3", "Bb3", "D4"], "G2", "D2"),
    chord(["E3", "G3", "Bb3"], "C2", "G2"),
  ],
  ["k . h . r . h . . . k . r . h ."],
);

const LAKESIDE = build(
  "lakeside",
  "Lakeside Evening",
  78,
  2,
  [
    "B4 - - - - - D5 - - - F#5 - - - - -",
    "E5 - - - C#5 - - - A4 - - - - - . .",
    ". . G4 - B4 - D5 - - - - - E5 - D5 -",
    "C#5 - - - - - - - E5 - - - - - . .",
    "F#5 - - - - - E5 - D5 - - - C#5 - - -",
    "D5 - - - - - B4 - - - - - F#4 - - -",
    "G4 - - - B4 - - - E5 - - - D5 - - -",
    "C#5 - - - - - - - - - - - . . . .",
    ". . D5 - - - B4 - - - D5 - G5 - - -",
    "F#5 - - - E5 - C#5 - - - - - A4 - - -",
    "B4 - - - - - G4 - - - B4 - D5 - - -",
    "E5 - - - - - - - C#5 - - - - - . .",
    "A5 - - - - - F#5 - - - E5 - D5 - - -",
    "F#5 - - - - - D5 - - - B4 - - - - -",
    "E5 - - - G5 - - - F#5 - E5 - D5 - - -",
    "D5 - - - - - - - . . . . . . . .",
  ],
  [
    chord(["F#3", "B3", "D4"], "G2", "D3"), // Gmaj7
    chord(["E3", "A3", "C#4"], "F#2", "C#3"), // F#m7
    chord(["D3", "G3", "B3"], "E2", "B2"), // Em7
    chord(["G3", "C#4", "E4"], "A2", "E2"), // A7
    chord(["F#3", "A3", "C#4"], "D2", "A2"), // Dmaj7
    chord(["A3", "D4", "F#4"], "B2", "F#2"), // Bm7
    chord(["G3", "B3", "D4"], "E2", "B2"), // Em7
    chord(["G3", "C#4", "E4"], "A2", "E2"), // A7
    chord(["F#3", "B3", "D4"], "G2", "D3"),
    chord(["E3", "A3", "C#4"], "F#2", "C#3"),
    chord(["D3", "G3", "B3"], "E2", "B2"),
    chord(["G3", "C#4", "E4"], "A2", "E2"),
    chord(["F#3", "A3", "C#4"], "D2", "A2"),
    chord(["A3", "D4", "F#4"], "B2", "F#2"),
    chord(["G3", "B3", "D4"], "E2", "B2"),
    chord(["G3", "C#4", "E4"], "A2", "E2"),
  ],
  ["k . h . r . h . k . . . r . h h"],
);

export const TRACKS: Record<TrackId, Track> = { cozy: COZY, lakeside: LAKESIDE };
/** Played in order, forever, without restarting when you change pages. */
export const PLAYLIST: TrackId[] = ["cozy", "lakeside"];
