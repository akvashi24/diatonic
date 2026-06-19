import { useState } from "react";

const OPEN_SEMITONES = [4, 9, 2, 7, 11, 4]; // E A D G B E (semitones from C)
const NOTE_NAMES = ["C","C#","D","D#","E","F","F#","G","G#","A","A#","B"];

function getNote(s: number, f: number): string {
  return NOTE_NAMES[(OPEN_SEMITONES[s] + f) % 12];
}

const COLORS = ["#dc2626", "#ca8a04", "#16a34a", "#0891b2", "#2563eb", "#9333ea"] as const;

type Note = { s: number; f: number };

// Am pentatonic box shapes (absolute frets, base key = Am / T=0)
// Shapes 1–5 ascending the neck; last entry is the open position (Shape 4 –12 frets)
const SHAPES: Note[][] = [
  [ // Shape 1
    {s:0,f:5},{s:0,f:8}, {s:1,f:5},{s:1,f:7},
    {s:2,f:5},{s:2,f:7}, {s:3,f:5},{s:3,f:7},
    {s:4,f:5},{s:4,f:8}, {s:5,f:5},{s:5,f:8},
  ],
  [ // Shape 2
    {s:0,f:8},{s:0,f:10}, {s:1,f:7},{s:1,f:10},
    {s:2,f:7},{s:2,f:10}, {s:3,f:7},{s:3,f:9},
    {s:4,f:8},{s:4,f:10}, {s:5,f:8},{s:5,f:10},
  ],
  [ // Shape 3
    {s:0,f:10},{s:0,f:12}, {s:1,f:10},{s:1,f:12},
    {s:2,f:10},{s:2,f:12}, {s:3,f:9}, {s:3,f:12},
    {s:4,f:10},{s:4,f:13}, {s:5,f:10},{s:5,f:12},
  ],
  [ // Shape 4
    {s:0,f:12},{s:0,f:15}, {s:1,f:12},{s:1,f:15},
    {s:2,f:12},{s:2,f:14}, {s:3,f:12},{s:3,f:14},
    {s:4,f:13},{s:4,f:15}, {s:5,f:12},{s:5,f:15},
  ],
  [ // Shape 5
    {s:0,f:15},{s:0,f:17}, {s:1,f:15},{s:1,f:17},
    {s:2,f:14},{s:2,f:17}, {s:3,f:14},{s:3,f:17},
    {s:4,f:15},{s:4,f:17}, {s:5,f:15},{s:5,f:17},
  ],
  [ // Open position
    {s:0,f:0},{s:0,f:3}, {s:1,f:0},{s:1,f:3},
    {s:2,f:0},{s:2,f:2}, {s:3,f:0},{s:3,f:2},
    {s:4,f:1},{s:4,f:3}, {s:5,f:0},{s:5,f:3},
  ],
];

// Covers ±12 frets so shape color lookups work for any transposition.
function buildExtendedNoteMap(): Map<string, string> {
  const map = new Map<string, string>();
  SHAPES.forEach((notes, i) => {
    const color = COLORS[i];
    notes.forEach(({ s, f }) => {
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
const MINOR_DEGREE_NAMES  = ["I", "♭III", "IV", "V", "♭VII"];
const MAJOR_DEGREE_NAMES  = ["I",  "II", "III", "V",   "VI"];
// Diatonic triad third (semitones) per degree: 3=minor, 4=major
const MINOR_TRIAD_THIRDS  = [3, 4, 3, 3, 4]; // i, ♭III, iv, v, ♭VII
const MAJOR_TRIAD_THIRDS  = [4, 3, 3, 4, 3]; // I, ii, iii, V, vi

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
  const [triadDegreeIdx, setTriadDegreeIdx] = useState<number | null>(null);

  const intervals    = mode === "minor" ? MINOR_INTERVALS : MAJOR_INTERVALS;
  const degreeNames  = mode === "minor" ? MINOR_DEGREE_NAMES : MAJOR_DEGREE_NAMES;
  const baseIdx      = (((mode === "minor" ? 9 : 0) + transpose) % 12 + 12) % 12;
  const rootNote     = NOTE_NAMES[baseIdx];

  const noteNames  = intervals.map(n => NOTE_NAMES[(baseIdx + n) % 12]);
  const title      = `${rootNote}${mode === "minor" ? "m" : " Major"} Pentatonic`;
  const subtitle   = noteNames.join(" · ");
  const scaleNotes = new Set(noteNames);

  const triadInterval = triadDegreeIdx !== null ? intervals[triadDegreeIdx] : null;
  const triadThird    = triadDegreeIdx !== null
    ? (mode === "minor" ? MINOR_TRIAD_THIRDS : MAJOR_TRIAD_THIRDS)[triadDegreeIdx]
    : 4;
  const triadRoot     = triadInterval !== null ? (baseIdx + triadInterval) % 12 : null;
  const triadRootName = triadRoot !== null ? NOTE_NAMES[triadRoot] : null;
  const triadNotes    = triadRoot !== null ? new Set([
    triadRootName!,
    NOTE_NAMES[(triadRoot + triadThird) % 12],
    NOTE_NAMES[(triadRoot + 7) % 12],
  ]) : null;

  return (
    <main className="min-h-screen bg-[#111008] flex flex-col items-center justify-center px-4 py-14">
      <header className="text-center mb-10">
        <h1 className="text-4xl font-extrabold tracking-[0.2em] text-[#d97706] mb-2">
          {title}
        </h1>
        <p className="text-sm tracking-[0.4em] text-[#a07850]">{subtitle}</p>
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
                ? "bg-[#d97706] text-black"
                : "bg-[#1a1610] text-[#6b5844] hover:text-[#b09878]"
            }`}
          >
            Minor
          </button>
          <button
            onClick={() => setMode("major")}
            className={`px-6 py-2 transition-colors ${
              mode === "major"
                ? "bg-[#d97706] text-black"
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

      <div className="flex items-center gap-2 mb-10">
        {intervals.map((_, i) => (
          <button
            key={i}
            onClick={() => setTriadDegreeIdx(prev => prev === i ? null : i)}
            className={`flex flex-col items-center gap-0.5 px-3 py-2 rounded-lg border text-xs font-semibold transition-colors ${
              triadDegreeIdx === i
                ? "bg-[#d97706] border-[#d97706] text-black"
                : "bg-[#1a1610] border-[#302820] text-[#6b5844] hover:text-[#b09878]"
            }`}
          >
            <span>{degreeNames[i]}</span>
            <span className="opacity-70">{noteNames[i]}</span>
          </button>
        ))}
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
          {/* Triad overlay — G, B, e strings only */}
          {triadNotes && [0, 1, 2].flatMap(si =>
            Array.from({ length: FRET_COUNT }, (_, fi) => {
              const noteName = getNote(5 - si, fi);
              if (!triadNotes.has(noteName)) return null;
              const ringColor = noteName === triadRootName ? "#fbbf24" : "rgba(255,255,255,0.85)";
              return (
                <circle
                  key={`triad-${si}-${fi}`}
                  cx={fretX(fi)} cy={stringY(si)}
                  r={DR + 3}
                  fill="none"
                  stroke={ringColor}
                  strokeWidth={1.5}
                />
              );
            })
          )}
        </svg>
      </div>

      <div className="mt-10 flex items-center gap-4 text-xs text-[#6b5844] px-6 py-3 bg-[#1a1610] rounded-xl border border-[#302820]">
        <svg width={14} height={14} viewBox="0 0 14 14">
          <circle cx={7} cy={7} r={6} fill="#fbbf24" />
        </svg>
        Root
        <span className="text-[#302820] mx-1">|</span>
        <svg width={14} height={14} viewBox="0 0 14 14">
          <circle cx={7} cy={7} r={5} fill="none" stroke="#fbbf24" strokeWidth={1.5} />
        </svg>
        Triad root
        <span className="text-[#302820] mx-1">|</span>
        <svg width={14} height={14} viewBox="0 0 14 14">
          <circle cx={7} cy={7} r={5} fill="none" stroke="rgba(255,255,255,0.85)" strokeWidth={1.5} />
        </svg>
        Triad chord tone
      </div>
    </main>
  );
}
