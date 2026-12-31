/* Learning it late: the lessons, and what is asked in each. Only words and rules in here, so it can be tested.
 *
 * Somebody older can be told how it works, and that is quicker than finding it out. So every lesson says its
 * rule in a line or two, shows three letters at a time and never more, and goes straight to reading: the letter
 * and its nekudah as one sound, for that is what reading is made of. Then he says each one out loud before he
 * hears it. What he knows comes back after longer and longer gaps (rows.js keeps count), and what he gets
 * wrong comes back in the same lesson. Why it is like this: docs/roadmap.md.
 *
 * How a nekudah sounds is never written down here. It is heard, from the recordings, and so it is always the
 * way she says it. */
import * as R from "./rows.js";
import * as L from "./learn.js";
import { ALEF_BEIS, nekOf } from "./letters.js";

const ALL = ALEF_BEIS.map(l => l.ch), part = (a, n) => Array.from({ length: Math.ceil(a.length / n) }, (_, i) => a.slice(i * n, i * n + n));
/* what to look at, and what it sounds like. In the order of the Alef-Beis, by what the letter is called in letters.js */
export const NOTES = {
  alef: "No sound of its own. You only hear the nekudah.", beis: "b. There is a dot inside.", veis: "v. The same letter without the dot.",
  gimmel: "g, as in good. It has a small foot.", daled: "d. The corner at the top right is sharp and sticks out.", hei: "h. The left leg doesn't touch the roof.",
  vov: "v. A straight line with a small head.", zayin: "z. The head goes over both sides.", ches: "ch, from the throat. Closed at the top, where hei is open.",
  tes: "t. Open at the top.", yud: "y. The smallest one. It hangs near the top.", kof: "k. Round, with a dot inside.", chof: "ch, the same sound as ches. Kof without the dot.",
  lamed: "l. The only one that reaches up above the others.", mem: "m. A small opening at the bottom left.", nun: "n. Narrow, with a foot along the bottom.",
  samech: "s. Round and closed.", ayin: "No sound of its own, like alef.", pei: "p. It curls inwards, with a dot inside.", fei: "f. Pei without the dot.",
  tzadik: "ts, as at the end of cats. Two arms on a bent back.", kuf: "k, the same sound as kof. Its leg goes down below the line.", reish: "r. The corner is round, where daled is sharp.",
  shin: "sh. The dot is on the right.", sin: "s. The dot is on the left.", tof: "t. With a dot inside.", sof: "s. Tof without the dot."
};
export const SIGNS = {
  kometz: "A line under the letter with a small stem in the middle.", patach: "One line under the letter. A kometz has a stem, a patach has none.", tzeirei: "Two dots under the letter, side by side.",
  segol: "Three dots under the letter, in a triangle. A tzeirei has only two.", sheva: "Two dots under the letter, one below the other. In a tzeirei they are side by side.", cholam: "One dot above the letter, on the left.",
  chirik: "One dot under the letter. When the dot is above, it is a cholam.", kubutz: "Three dots under the letter, on a slant. In a segol they make a triangle.", shuruk: "A vov with a dot in its middle, after the letter. It sounds the same as a kubutz."
};
const NAME = { kometz: "Kometz", patach: "Patach", tzeirei: "Tzeirei", segol: "Segol", sheva: "Sheva", cholam: "Cholam", chirik: "Chirik", kubutz: "Kubutz", shuruk: "Shuruk" };
export const nekName = id => NAME[id];

/* how it works, three letters at a time with a kometz, the five that change at the end of a word, and then the
   other nekudos, each under all the letters, nine at a time */
export const LESSONS = [
  { id: "how", title: "How it works", row: "kometz", cells: [], say: ["Hebrew is read from right to left.", "The big shapes are letters. The small signs with them are the nekudos, and they are the vowels.", "Say the letter and then its nekudah, as one sound. That is all there is to it, and there are 27 letters and 9 nekudos."] },
  ...part(ALL, 3).map((cs, i) => ({ id: "k" + (i + 1), title: "Three letters", row: "kometz", cells: cs.map(c => R.at("kometz", c)), say: i ? [] : ["Each one is said the way it is taught in cheder: the nekudah, the letter, and then the two together."] })),
  { id: "ends", title: "At the end of a word", row: R.NAMES, cells: L.LETTERS.filter(c => !ALL.includes(c)), say: ["Five letters look different when they are the last in a word. They sound the same."] },
  ...L.NEK.slice(1).flatMap(id => part(R.lettersOf(id), 9).map((cs, i, a) => ({ id: id + (i + 1), title: NAME[id] + (i ? `, part ${i + 1} of ${a.length}` : ""), row: id, cells: cs.map(c => R.at(id, c)), say: i ? [] : [SIGNS[id], id === "sheva" ? "Listen to how it sounds with three of them." : "It sounds the same with every letter. Listen to three of them."], first: !i })))
];
export const ready = (s, l) => l.row === R.NAMES || l.row === "kometz" || (s.readable || []).includes(l.row);
export const done = (s, l) => (s.read || []).includes(l.id);
/* the one to go on with: the first he hasn't done. None if it waits for a recording, or if all are done */
export const next = s => { const l = LESSONS.find(l => !done(s, l)); return l && ready(s, l) ? l : null; };
/* A lesson with a new nekudah, while the one before it doesn't come out right every time yet: that one, or null. The page
   then offers to go over it first. Only an offer: somebody older decides for himself */
export const before = (s, l) => { const id = l && l.first ? L.NEK[L.NEK.indexOf(l.row) - 1] : null; return id && !R.comesOut(s.town, id) ? id : null; };
/* the nekudos he has met, for what stands next to what */
export const met = s => L.NEK.filter(id => R.litOf(s.town, id) >= 3);

/* what has rested long enough */
export function due(s, most = 8){
  const t = s.town, out = []; for(const row of R.ROWS) for(const ch in t.cells[row] || {}){ const c = R.at(row, ch); if(R.lettersOf(row).includes(ch) && (row === R.NAMES ? ready(s, { row }) : ready(s, { row })) && R.overdue(t, c) >= 0) out.push(c); }
  return out.sort((a, b) => R.overdue(t, b) - R.overdue(t, a) || R.cell(t, a)[0] - R.cell(t, b)[0]).slice(0, most);
}
/* The last thing in a sitting: a line to read from right to left without stopping, the way it stands on a page.
   Half of it from what is newest, and never the same letter or the same sound twice running. */
export const LINE = 6;
export function line(s, fresh = [], rnd = Math.random, n = LINE){
  const t = s.town, all = L.NEK.flatMap(id => [...(t.lit[id] || "")].map(c => R.at(id, c))); if(all.length < n) return null;
  const now = L.shuffle(all.filter(c => fresh.includes(c)), rnd).slice(0, n / 2 | 0), bag = [...now, ...L.shuffle(all.filter(c => !now.includes(c)), rnd).sort((a, b) => R.cell(t, a)[0] - R.cell(t, b)[0]).slice(0, n - now.length)];
  /* the best of a few ways to lay them out */
  let best = null, least = 99; for(let k = 0; k < 24 && least; k++){ const r = L.shuffle(bag, rnd), bad = r.filter((c, i) => i && near(r[i - 1], c)).length; if(bad < least){ best = r; least = bad; } } return best;
}
const near = (a, b) => R.bare(a) === R.bare(b) || L.sameSound(a, b);
/* One sitting: first what comes back, then the lesson, then the new ones mixed with old ones.
   [{ kind: "teach" | "hear" | "say" | "line", c }]. hear: she says it, he finds it. say: he says it, and then he hears it. */
export function sitting(s, lesson = next(s), rnd = Math.random){
  const old = due(s, lesson ? 8 : 18), out = old.map((c, i) => ({ c, kind: R.cell(s.town, c)[0] < 2 && i % 2 ? "hear" : "say" })); if(!lesson) return out.length ? [...out, { kind: "line" }] : out;
  out.push({ kind: "teach", lesson }); const cs = lesson.cells, few = cs.length <= 5, more = L.shuffle(old.filter(c => !cs.includes(c)), rnd).slice(0, 3), mixed = few ? [...cs.map(c => ({ c, kind: "hear" })), ...L.shuffle(cs, rnd).map(c => ({ c, kind: "say" })), ...L.shuffle(cs, rnd).slice(0, 3).map(c => ({ c, kind: "say" }))] : [...L.shuffle(cs, rnd).slice(0, 4).map(c => ({ c, kind: "hear" })), ...L.shuffle(cs, rnd).map(c => ({ c, kind: "say" }))];
  /* never the same one twice running */
  for(let i = 1; i < mixed.length; i++) if(mixed[i].c === mixed[i - 1].c){ const j = mixed.findIndex((x, k) => k > i && x.c !== mixed[i].c); if(j > 0) [mixed[i], mixed[j]] = [mixed[j], mixed[i]]; }
  more.forEach((c, i) => mixed.splice(4 + i * 3, 0, { c, kind: "say" })); return [...out, ...mixed, ...(cs.length ? [{ kind: "line" }] : [])];
}
/* Only going over it, with no lesson: what has rested long enough, or else what has rested longest. With a `row`: that
   nekudah, the ones he is least sure of first */
export function practice(s, rnd = Math.random, least = 10, row = null){
  const t = s.town, list = row ? L.shuffle(R.lettersOf(row).map(c => R.at(row, c)).filter(c => R.isLit(t, c)), rnd).sort((a, b) => R.cell(t, a)[0] - R.cell(t, b)[0]).slice(0, least + 4) : due(s, 18); if(list.length < least){ const rest = R.ROWS.filter(r => ready(s, { row: r })).flatMap(r => R.lettersOf(r).map(c => R.at(r, c))).filter(c => R.isLit(t, c) && !list.includes(c)).sort((a, b) => R.overdue(t, b) - R.overdue(t, a)); list.push(...rest.slice(0, least - list.length)); }
  const out = L.shuffle(list, rnd).map((c, i) => ({ c, kind: R.cell(t, c)[0] < 2 && i % 2 ? "hear" : "say" })); return out.length ? [...out, { kind: "line" }] : out;
}
/* he didn't have that one: it comes back three cards later, and always before the line at the end */
export function again(cards, x){ const end = cards.length && cards[cards.length - 1].kind === "line" ? cards.length - 1 : cards.length; cards.splice(Math.min(3, end), 0, x); }
export const known = s => L.NEK.reduce((n, id) => n + R.litOf(s.town, id), 0), TOTAL = L.NEK.reduce((n, id) => n + R.lettersOf(id).length, 0);
export const kindOfRow = c => nekOf(c) || R.NAMES;
