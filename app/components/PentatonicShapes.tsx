import { useState } from "react";

const OPEN_SEMITONES = [4, 9, 2, 7, 11, 4]; // E A D G B E (semitones from C)
const NOTE_NAMES = ["C","C#","D","D#","E","F","F#","G","G#","A","A#","B"];

function getNote(s: number, f: number): string {
  return NOTE_NAMES[(OPEN_SEMITONES[s] + f) % 12];
}

const COLORS = ["#dc2626", "#ca8a04", "#16a34a", "#0891b2", "#2563eb", "#9333ea"] as const;

// Am pentatonic box shapes (absolute frets, base key = Am / T=0)
const SHAPES: { notes: { s: number; f: number }[] }[] = [
  { notes: [ // Shape 1
    { s:0,f:5 },{ s:0,f:8 }, { s:1,f:5 },{ s:1,f:7 },
    { s:2,f:5 },{ s:2,f:7 }, { s:3,f:5 },{ s:3,f:7 },
    { s:4,f:5 },{ s:4,f:8 }, { s:5,f:5 },{ s:5,f:8 },
  ]},
  { notes: [ // Shape 2
    { s:0,f:8 },{ s:0,f:10 }, { s:1,f:7 },{ s:1,f:10 },
    { s:2,f:7 },{ s:2,f:10 }, { s:3,f:7 },{ s:3,f:9 },
    { s:4,f:8 },{ s:4,f:10 }, { s:5,f:8 },{ s:5,f:10 },
  ]},
  { notes: [ // Shape 3
    { s:0,f:10 },{ s:0,f:12 }, { s:1,f:10 },{ s:1,f:12 },
    { s:2,f:10 },{ s:2,f:12 }, { s:3,f:9 }, { s:3,f:12 },
    { s:4,f:10 },{ s:4,f:13 }, { s:5,f:10 },{ s:5,f:12 },
  ]},
  { notes: [ // Shape 4
    { s:0,f:12 },{ s:0,f:15 }, { s:1,f:12 },{ s:1,f:15 },
    { s:2,f:12 },{ s:2,f:14 }, { s:3,f:12 },{ s:3,f:14 },
    { s:4,f:13 },{ s:4,f:15 }, { s:5,f:12 },{ s:5,f:15 },
  ]},
  { notes: [ // Shape 5
    { s:0,f:15 },{ s:0,f:17 }, { s:1,f:15 },{ s:1,f:17 },
    { s:2,f:14 },{ s:2,f:17 }, { s:3,f:14 },{ s:3,f:17 },
    { s:4,f:15 },{ s:4,f:17 }, { s:5,f:15 },{ s:5,f:17 },
  ]},
  { notes: [ // Open position — same pattern as Shape 4 one octave lower
    { s:0,f:0 },{ s:0,f:3 }, { s:1,f:0 },{ s:1,f:3 },
    { s:2,f:0 },{ s:2,f:2 }, { s:3,f:0 },{ s:3,f:2 },
    { s:4,f:1 },{ s:4,f:3 }, { s:5,f:0 },{ s:5,f:3 },
  ]},
];

// Extended note map: covers ±12 frets so shape lookups work for any transposition.
function buildExtendedNoteMap(): Map<string, string> {
  const map = new Map<string, string>();
  SHAPES.forEach((shape, i) => {
    const color = COLORS[i];
    shape.notes.forEach(({ s, f }) => {
      for (const offset of [-12, 0, 12]) {
        const key = `${s}-${f + offset}`;
        if (!map.has(key)) map.set(key, color);
      }
    });
  });
  return map;
}

const EXTENDED_NOTE_MAP = buildExtendedNoteMap();

const MINOR_INTERVALS = [0, 3, 5, 7, 10];
const MAJOR_INTERVALS = [0, 2, 4, 7,  9];

const FRET_MIN = 0;
const FRET_MAX = 17;
const FRET_COUNT = FRET_MAX - FRET_MIN + 1;

const CW = 42;
const CH = 30;
const ML = 28;
const MT = 20;
const MR = 18;
const MB = 26;
const DR = 10;
const NS = 6;

const SVG_W = ML + FRET_COUNT * CW + MR;
const SVG_H = MT + (NS - 1) * CH + MB;

const STR_LABELS = ["e", "B", "G", "D", "A", "E"];
const MARKER_FRETS = new Set([5, 7, 9, 15, 17]);
const DOUBLE_MARKER_FRETS = new Set([12]);

function fretX(fret: number) { return ML + (fret - FRET_MIN) * CW + CW / 2; }
function stringY(si: number) { return MT + si * CH; }

export function PentatonicShapes() {
  const [mode, setMode] = useState<"minor" | "major">("minor");
  const [transpose, setTranspose] = useState(0);

  const minorRootIdx = ((9 + transpose) % 12 + 12) % 12;
  const majorRootIdx = ((0 + transpose) % 12 + 12) % 12;
  const rootNote  = mode === "minor" ? NOTE_NAMES[minorRootIdx] : NOTE_NAMES[majorRootIdx];
  const baseIdx   = mode === "minor" ? minorRootIdx : majorRootIdx;
  const intervals = mode === "minor" ? MINOR_INTERVALS : MAJOR_INTERVALS;

  const title    = mode === "minor"
    ? `${NOTE_NAMES[minorRootIdx]}m Pentatonic`
    : `${NOTE_NAMES[majorRootIdx]} Major Pentatonic`;
  const subtitle = intervals.map(n => NOTE_NAMES[(baseIdx + n) % 12]).join(" · ");

  // Which note names are in the current scale
  const scaleNotes = new Set(intervals.map(n => NOTE_NAMES[(baseIdx + n) % 12]));

  return (
    <main className="min-h-screen bg-[#111008] flex flex-col items-center justify-center px-4 py-14">
      <header className="text-center mb-10">
        <h1 className="text-4xl font-extrabold tracking-[0.2em] text-[#92400e] mb-2">
          {title}
        </h1>
        <p className="text-sm tracking-[0.4em] text-[#6b5844]">{subtitle}</p>
      </header>

      <div className="flex items-center gap-3 mb-10">
        <button
          onClick={() => setTranspose(t => t - 1)}
          className="px-3 py-2 bg-[#1a1610] border border-[#302820] rounded-lg text-[#7a6a55] hover:text-[#c8b89a] text-base transition-colors"
        >
          ←
        </button>
        <div className="flex rounded-lg overflow-hidden border border-[#302820] text-sm font-semibold">
          <button
            onClick={() => setMode("minor")}
            className={`px-6 py-2 transition-colors ${
              mode === "minor"
                ? "bg-[#92400e] text-white"
                : "bg-[#1a1610] text-[#6b5844] hover:text-[#b09878]"
            }`}
          >
            Minor
          </button>
          <button
            onClick={() => setMode("major")}
            className={`px-6 py-2 transition-colors ${
              mode === "major"
                ? "bg-[#92400e] text-white"
                : "bg-[#1a1610] text-[#6b5844] hover:text-[#b09878]"
            }`}
          >
            Major
          </button>
        </div>
        <button
          onClick={() => setTranspose(t => t + 1)}
          className="px-3 py-2 bg-[#1a1610] border border-[#302820] rounded-lg text-[#7a6a55] hover:text-[#c8b89a] text-base transition-colors"
        >
          →
        </button>
      </div>

      <div className="overflow-x-auto w-full flex justify-center">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width={SVG_W}
          height={SVG_H}
          viewBox={`0 0 ${SVG_W} ${SVG_H}`}
        >
          <rect width={SVG_W} height={SVG_H} fill="#1a1610" rx={12} />
          <rect x={ML} y={MT} width={FRET_COUNT * CW} height={(NS - 1) * CH} fill="#0e0c07" rx={3} />

          {/* Fret wires */}
          {Array.from({ length: FRET_COUNT + 1 }, (_, i) => {
            const x = ML + i * CW;
            return i === 0 ? (
              <rect key={i} x={x - 2.5} y={MT} width={5} height={(NS - 1) * CH} fill="#7a6a55" rx={2} />
            ) : (
              <line key={i} x1={x} y1={MT} x2={x} y2={MT + (NS - 1) * CH} stroke="#2a2218" strokeWidth={1.5} />
            );
          })}

          {/* Fret numbers */}
          {Array.from({ length: FRET_COUNT }, (_, i) => (
            <text
              key={i}
              x={ML + i * CW + CW / 2}
              y={SVG_H - 7}
              textAnchor="middle"
              fill="#4a3c2c"
              fontSize={9}
              fontFamily="monospace"
              fontWeight={600}
            >
              {FRET_MIN + i}
            </text>
          ))}

          {/* Neck position markers */}
          {Array.from({ length: FRET_COUNT }, (_, i) => {
            const fret = FRET_MIN + i;
            const x = ML + i * CW + CW / 2;
            const midY = MT + 2 * CH + CH / 2;
            if (DOUBLE_MARKER_FRETS.has(fret)) {
              return (
                <g key={fret}>
                  <circle cx={x} cy={MT + 1.5 * CH} r={3.5} fill="#2a2218" />
                  <circle cx={x} cy={MT + 3.5 * CH} r={3.5} fill="#2a2218" />
                </g>
              );
            }
            if (MARKER_FRETS.has(fret)) {
              return <circle key={fret} cx={x} cy={midY} r={3.5} fill="#2a2218" />;
            }
            return null;
          })}

          {/* Strings */}
          {Array.from({ length: NS }, (_, si) => {
            const y = stringY(si);
            return (
              <g key={si}>
                <line
                  x1={ML} y1={y} x2={ML + FRET_COUNT * CW} y2={y}
                  stroke="#38302a"
                  strokeWidth={(0.5 + si * 0.32).toFixed(2)}
                />
                <text x={ML - 6} y={y + 4} textAnchor="end" fill="#38302a" fontSize={9} fontFamily="monospace">
                  {STR_LABELS[si]}
                </text>
              </g>
            );
          })}

          {/* Notes — every scale note on every fret, colored by shape */}
          {Array.from({ length: NS }, (_, si) =>
            Array.from({ length: FRET_COUNT }, (_, fi) => {
              const s = 5 - si; // si=0 is high e (top); s=0 is low E
              const f = FRET_MIN + fi;
              const noteName = getNote(s, f);
              if (!scaleNotes.has(noteName)) return null;

              const dotColor = EXTENDED_NOTE_MAP.get(`${s}-${f - transpose}`) ?? "#475569";
              const isRoot = noteName === rootNote;
              const cx = fretX(f);
              const cy = stringY(si);

              return isRoot ? (
                <g key={`${si}-${fi}`}>
                  <circle cx={cx} cy={cy} r={DR} fill="#fbbf24" />
                  <circle cx={cx} cy={cy} r={DR - 4} fill="none" stroke="rgba(255,255,255,0.3)" strokeWidth={1} />
                </g>
              ) : (
                <g key={`${si}-${fi}`}>
                  <circle cx={cx} cy={cy} r={DR} fill={dotColor} stroke="rgba(255,255,255,0.1)" strokeWidth={1} />
                  <circle cx={cx - 3} cy={cy - 3} r={Math.round(DR * 0.38)} fill="rgba(255,255,255,0.16)" />
                </g>
              );
            })
          )}
        </svg>
      </div>

      <div className="mt-10 flex items-center gap-2 text-xs text-[#6b5844] px-6 py-3 bg-[#1a1610] rounded-xl border border-[#302820]">
        <svg width={14} height={14} viewBox="0 0 14 14">
          <circle cx={7} cy={7} r={6} fill="#fbbf24" />
        </svg>
        Root ({rootNote})
      </div>
    </main>
  );
}
