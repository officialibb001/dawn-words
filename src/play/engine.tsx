import { useEffect } from "react";
import { buzz, sound, type Song } from "./fx";
import { shuffled } from "./random";
import { SUBJECT } from "./identity";

export const song: Song = {
  bpm: 112, root: 60, scale: [0, 2, 4, 5, 7, 9, 11],
  bass: [0, null, null, 4, null, null, 3, null, 0, null, null, 4, null, null, 5, null],
  lead: [4, null, 5, 7, null, 9, 7, null, 5, null, 4, null, 2, null, 4, null, 7, null, 9, 11, null, 9, 7, null, 5, null, 7, null, 4, null, null, null],
  drums: "k-h-s-h-k-h-s-hh", bassWave: "triangle", leadWave: "square", volume: 0.6,
};

const NOTE_COLORS = ["#ffe27a", "#ffb3c7", "#a8e0ff", "#b9f0b0"];
const levels = [
  [{ word: "NOTE", clue: "A brief record you make in class." }, { word: "HALL", clue: "A large room where a lecture or exam can take place." }],
  [{ word: "BOARD", clue: "The surface a lecturer writes on at the front of class." }, { word: "FRESH", clue: "New or recently made, like notes you just wrote." }],
  [{ word: "HOSTEL", clue: "A building where students can live on campus." }, { word: "PENCIL", clue: "Something to write with that you can erase." }],
  [{ word: "FACULTY", clue: "A university division that groups related departments." }, { word: "HANDOUT", clue: "A sheet the tutor gives out to the class." }],
  [{ word: "LECTURER", clue: "The person who gives the lecture." }, { word: "REGISTER", clue: "A list where the class signs to record attendance." }],
  [{ word: "TIMETABLE", clue: "The schedule that tells you when each class meets." }, { word: "COURSEWORK", clue: "Assigned work you complete as part of a course." }],
];

function mixed(word: string) {
  const letters = shuffled([...word]);
  if (letters.join("") === word) letters.push(letters.shift()!);
  return letters;
}

export function fresh() {
  const words = levels.map((level) => shuffled(level)[0]);
  return { words, index: 0, score: 0, chosen: [] as number[], tiles: mixed(words[0].word),
    detail: "Put the letters in order.", feedback: false, solved: 0, over: "" };
}
export type State = ReturnType<typeof fresh>;
type Update = (next: State, input?: boolean) => void;

function select(g: State, index: number): State {
  if (g.feedback || index < 0 || g.chosen.includes(index)) return g;
  // A letter placed in its right spot scores a point at once, so progress shows as you go.
  const right = g.tiles[index] === g.words[g.index].word[g.chosen.length];
  return { ...g, chosen: [...g.chosen, index], score: g.score + Number(right) };
}
function undo(g: State): State {
  if (g.feedback || !g.chosen.length) return g;
  const last = g.chosen.length - 1;
  const right = g.tiles[g.chosen[last]] === g.words[g.index].word[last];
  return { ...g, chosen: g.chosen.slice(0, -1), score: g.score - Number(right) };
}
function answer(g: State, reveal = false): State {
  if (g.feedback || (!reveal && g.chosen.length !== g.tiles.length)) return g;
  const word = g.words[g.index].word;
  const correct = reveal ? 0 : g.chosen.filter((tile, index) => g.tiles[tile] === word[index]).length;
  const solved = correct === word.length;
  // Letters in the right place scored as they were placed; a solved word adds its bonus.
  const points = solved ? 10 + word.length * 2 : 0;
  return { ...g, score: g.score + points, solved: g.solved + Number(solved), feedback: true,
    detail: solved ? "Correct! +" + points : word + (correct ? " · " + correct + " in the right place" : " was the answer.") };
}
function advance(g: State): State {
  if (g.index === g.words.length - 1) return { ...g, over: g.solved + " of " + g.words.length + " words solved." };
  const index = g.index + 1;
  return { ...g, index, feedback: false, tiles: mixed(g.words[index].word), chosen: [], detail: "Put the letters in order." };
}

export function Board({ state, update }: { state: State; update: Update; level?: number }) {
  useEffect(() => {
    const key = (event: KeyboardEvent) => {
      if (event.repeat || event.altKey || event.ctrlKey || event.metaKey) return;
      if (event.key === "Enter" && !(event.target instanceof HTMLButtonElement)) {
        update(state.feedback ? advance(state) : answer(state));
      } else if (event.key === "Backspace" && state.chosen.length && !state.feedback) {
        event.preventDefault();
        update(undo(state));
      } else if (/^[a-z]$/i.test(event.key)) {
        update(select(state, state.tiles.findIndex((letter, i) => letter === event.key.toUpperCase() && !state.chosen.includes(i))));
      }
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [state, update]);

  const ok = state.feedback && state.detail.startsWith("Correct!");
  useEffect(() => {
    if (!state.feedback) return;
    if (ok) { sound.win(); buzz([15, 30, 15, 30, 40]); } else { sound.error(); buzz(60); }
  }, [state.feedback]);

  const word = state.words[state.index].word;
  return <div className="notes board-shell" data-game-area>
    <div className="notes-head">
      <h2>{SUBJECT} · Word {state.index + 1}</h2>
      <div className="marks" aria-hidden>{state.words.map((_, i) => <i key={i} data-done={i < state.index || (i === state.index && state.feedback)} data-now={i === state.index} />)}</div>
    </div>
    <div className="page" data-state={state.feedback ? (ok ? "ok" : "no") : "open"}>
      <p className="clue"><mark>{state.words[state.index].clue}</mark></p>
      <div className="slots" aria-label="Your answer">{state.tiles.map((_, i) => {
        const letter = state.tiles[state.chosen[i]];
        const missed = state.feedback && !ok;
        const right = letter === word[i];
        return <b key={i + ":" + (letter ?? "")} data-filled={Boolean(letter) || missed} data-right={state.feedback && right} data-key={missed && !right}>
          {missed && !right ? word[i] : letter ?? "·"}
        </b>;
      })}</div>
      <p className="board-info" aria-live="polite">{state.detail}</p>
      {state.feedback && <div className="verdict" aria-hidden data-ok={ok}>{ok ? "CORRECT" : "NOT QUITE"}</div>}
    </div>
    <div className="tray" aria-label="Letter tiles">{state.tiles.map((letter, i) => <button type="button" key={i}
      style={{ ["--note" as string]: NOTE_COLORS[i % NOTE_COLORS.length], ["--turn" as string]: ((i * 7) % 5 - 2) * 1.8 + "deg" }}
      disabled={state.feedback || state.chosen.includes(i)} onClick={() => update(select(state, i))}>{letter}</button>)}</div>
    {state.feedback ? <button type="button" className="board-action" onClick={() => update(advance(state))}>
      {state.index === state.words.length - 1 ? "See result" : "Next word"}
    </button> : <div className="letter-actions">
      <button type="button" disabled={!state.chosen.length} onClick={() => update(undo(state))}>Undo</button>
      <button type="button" onClick={() => update(answer(state, true))}>Reveal</button>
      <button type="button" className="board-action" disabled={state.chosen.length !== state.tiles.length} onClick={() => update(answer(state))}>Check</button>
    </div>}
  </div>;
}
