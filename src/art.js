/* Pictures, and letters that are somebody.
 *
 * A picture says what the Hebrew word means before the English does. Kosher animals only,
 * and nothing frightening. */
import { wordOf, KOMETZ, bare, nekOf } from "./letters.js";
import { shape } from "./shapes.js";

/* A letter with its nekudah is there to be read, so it has no word and no picture */
export const wordFor = c => { const w = c.length > 1 ? null : wordOf(c); return w ? w[0] : null; };

const svg = body => `<svg viewBox="0 0 100 100" aria-hidden="true">${body}</svg>`;

const DRAWN = {
  gan: svg(`<path d="M4 92q46-14 92 0v6H4z" fill="#8cc56d"/><path d="M12 62h76v26H12z" fill="none"/><g fill="#fff" stroke="#c9b48c" stroke-width="2"><path d="M8 90V62l5-6 5 6v28zM26 90V62l5-6 5 6v28zM64 90V62l5-6 5 6v28zM82 90V62l5-6 5 6v28z"/><path d="M4 68h32v5H4zM64 68h32v5H64z"/></g>
    <g stroke="#3f8f45" stroke-width="4" fill="none" stroke-linecap="round"><path d="M50 92V44M50 74q-10-2-13-12M50 68q10-2 13-12M24 60V36M76 60V36"/></g>
    <g fill="#ef5d8c"><circle cx="50" cy="24" r="8"/><circle cx="39" cy="32" r="8"/><circle cx="43" cy="44" r="8"/><circle cx="57" cy="44" r="8"/><circle cx="61" cy="32" r="8"/></g><circle cx="50" cy="35" r="7" fill="#ffd44d"/>
    <g fill="#5a9fe0"><circle cx="24" cy="20" r="6"/><circle cx="16" cy="27" r="6"/><circle cx="19" cy="36" r="6"/><circle cx="29" cy="36" r="6"/><circle cx="32" cy="27" r="6"/></g><circle cx="24" cy="29" r="5" fill="#fff3bf"/>
    <g fill="#f6a623"><circle cx="76" cy="20" r="6"/><circle cx="68" cy="27" r="6"/><circle cx="71" cy="36" r="6"/><circle cx="81" cy="36" r="6"/><circle cx="84" cy="27" r="6"/></g><circle cx="76" cy="29" r="5" fill="#fff3bf"/>`),
  tallis: svg(`<path d="M12 14h76v66H12z" fill="#fffdf6" stroke="#cfc6b0" stroke-width="2.5"/><g fill="#2f3b52"><path d="M20 14h6v66h-6zM30 14h3v66h-3zM74 14h6v66h-6zM67 14h3v66h-3z"/></g><path d="M36 14h28v9H36z" fill="#d9dfe8" stroke="#aab4c4" stroke-width="2"/>
    <g stroke="#e9dfc4" stroke-width="5" stroke-linecap="round"><path d="M15 80v15M21 80v14M79 80v14M85 80v15"/></g><g stroke="#b7a983" stroke-width="1.5"><path d="M15 80v15M21 80v14M79 80v14M85 80v15M39 80v7M45 80v7M51 80v7M57 80v7M62 80v7"/></g>`),
  yeled: svg(`<path d="M20 98q2-26 30-26t30 26z" fill="#3d8fd1"/><path d="M42 66h16v12q-8 6-16 0z" fill="#efb98c"/><circle cx="50" cy="46" r="25" fill="#f8cda3"/><path d="M25 44q-2-28 25-28t25 28q-6-10-14-13-16 5-36 13z" fill="#6b4323"/><path d="M33 23q17-14 34 0-17 6-34 0z" fill="#1f3f73"/>
    <g fill="#332e27"><circle cx="41" cy="47" r="3.200"/><circle cx="59" cy="47" r="3.200"/></g><path d="M41 56q9 9 18 0" fill="none" stroke="#a3452f" stroke-width="3" stroke-linecap="round"/><g fill="#f2a58c" opacity=".7"><circle cx="34" cy="54" r="4"/><circle cx="66" cy="54" r="4"/></g>`),
  /* drawn, because the ready-made picture of a dress has no sleeves */
  simlah: svg(`<path d="M38 13L18 24 6 58l13 5 15-26zM62 13l20 11 12 34-13 5-15-26z" fill="#4f86d6" stroke="#2b5aa3" stroke-width="2.5" stroke-linejoin="round"/><path d="M4 57l14 6-2 6-14-6zM96 57l-14 6 2 6 14-6z" fill="#fff" stroke="#2b5aa3" stroke-width="2" stroke-linejoin="round"/>
    <path d="M36 12q14 7 28 0l6 38H30z" fill="#5f97e6" stroke="#2b5aa3" stroke-width="2.5" stroke-linejoin="round"/><path d="M30 54h40l18 40q-38 7-76 0z" fill="#5f97e6" stroke="#2b5aa3" stroke-width="2.5" stroke-linejoin="round"/><path d="M29 48h42v8H29z" fill="#f0c04a" stroke="#b98a1c" stroke-width="2"/>
    <path d="M35 10q15 9 30 0l2 9q-17 10-34 0z" fill="#fff" stroke="#2b5aa3" stroke-width="2" stroke-linejoin="round"/><g fill="#fff"><circle cx="50" cy="29" r="2.2"/><circle cx="50" cy="38" r="2.2"/></g><path d="M40 60l-9 34M50 60v36M60 60l9 34" stroke="#2b5aa3" stroke-width="1.8" opacity=".45"/><path d="M15 86q35 7 70 0" fill="none" stroke="#fff" stroke-width="3.5"/>`)
};
const EMOJI = {
  ohr:"💡", har:"⛰️", vered:"🌹", zayis:"🫒", kochov:"⭐", lev:"❤️", mayim:"💧", paamon:"🔔", tzipor:"🕊️", keshes:"🌈", shemesh:"☀️"
};

/* And the ones that are solid (things.js), by their word. Where nothing solid can stand, it is a photograph of it */
const SOLID = { bayis: "house", challah: "challah", deles: "door", etz: "fruittree", ner: "ner", rimon: "rimon", sukkah: "sukkah", torah: "torah",
  esrog: "esrog", kiddush: "kiddush", lulav: "lulav", menorah: "menorah", shofar: "shofar", tzitzis: "tzitzis" };
export const photo = thing => `<span class="pic" data-thing="${thing}"><img src="art/things/${thing}.webp" alt="" draggable="false"></span>`;

/* A picture of a word, or "" when there isn't one he should be shown. */
export function picture(word){
  if(SOLID[word]) return photo(SOLID[word]);
  if(DRAWN[word]) return `<span class="pic">${DRAWN[word]}</span>`;
  if(EMOJI[word]) return `<span class="pic" aria-hidden="true">${EMOJI[word]}</span>`;
  return "";
}

/* In the English game a letter could turn into its word. These stay exactly as they are written. */
export const suitFor = () => null;

/* ---------- a letter with eyes ----------
 * The eyes sit on top of the letter, never inside it, so the shape he is
 * learning stays exactly the shape he will see on a cereal box. */
export const HUES = [4, 28, 145, 205, 268, 328];
/* Green is a light colour: as light as the others it is a pale letter on the grass, and the dot of a beis hardly shows on its white */
export const deep = hue => hue > 90 && hue < 170 ? .70 : 1;
export const anyHue = () => HUES[Math.floor(Math.random() * HUES.length)];

/* The letters are drawn too, in shapes.js, the way a siddur prints them. The top of one is 65 above the line it stands on, and
   ך ן ף ץ ק go 23 below it. `size` is how big that is: half of it is a letter half as big */
export const GLYPH = { w: 100, h: 130, x: 50, y: 112, size: 122 };
/* where the eyes sit across: lamed's neck and the open side of a beis are left clear */
const EYES_AT = { "ל": 63, "\uFB31": 45, "ב": 45, "ר": 46, "ך": 46 };
/* ---------- the nekudos ----------
 * The nekudos are drawn here. In print they are
 * specks, and which speck it is is all there is to learn: telling the nekudos that look alike apart is
 * what holds children up in Hebrew (Ravid and Haimowitz, 2006). So a patach is two thirds as wide as
 * the letter, a kometz is a patach with something hanging from it that can't be missed, and they are the
 * same on every device. Measured from the middle of the letter and a little under its line.
 *   [x, y, r] is a dot, and [x, y, wide, high, stem] a bar with its top left corner there, and
 *   how far down from it the stem of a kometz reaches. */
const R = 6.5, BELOW = {
  kometz:  [[-19, 0, 38, 10.4, 25]],
  patach:  [[-19, 0, 38, 10.4, 0]],
  tzeirei: [[-11.5, 6, R], [11.5, 6, R]],
  segol:   [[-11.5, 5, R], [11.5, 5, R], [0, 22, R]],
  sheva:   [[0, 5, R], [0, 23, R]],
  chirik:  [[0, 7, R + .6]],
  kubutz:  [[-15.5, 2.5, R - .4], [0, 13.5, R - .4], [15.5, 24.5, R - .4]]
};
/* Below the line: drawn that much higher, and they stand on what hangs down, so no feet.
   A nekudah hangs below too: the letter hops up to make room for it. Yud floats, as yuds do. */
const HANGS = "קךןףץ", DROP = 20, LIFT = 25, SMALL = .80;
export const under = ch => !!BELOW[nekOf(ch)];
const hangs = ch => under(ch) || HANGS.includes(bare(ch));
/* Beside others they all stand on one line, as they do in a siddur, and what hangs down hangs down. `among` is "row" where all of
   them have the same nekudah, and "line" where each has its own */
export const lineOf = (ch, among) => GLYPH.y - (among === "line" || under(ch) ? LIFT : among || !hangs(ch) ? 0 : DROP);
/* how far a letter reaches to the left and the right of where it is written, how high, and how far down (yud's end is over the line) */
const reach = c => shape(c) || { l: 28, r: 28, top: 65, low: 0 };
/* The dot that makes a veis a beis and a sin a shin is as small in print as a nekudah. Here it is bigger, and `big` for something
   small, where every bit counts. The letters are drawn with room for it, a pei too: there it is squeezed in between the curl and the
   back in most print, runs together with them, and might as well be a fei */
const DOT = [6.4, 7.6];
const OVER = { "ו": 3, "ד": 4, "ר": 4, "ע": 4 };
/* On something small, a bubble or the side of a wagon, the nekudah is the smallest thing there is to see, and the one
   thing he is asked about. There it is drawn a quarter as big again, and a bar that much thicker still, with
   more air above it, or it runs together with the bottom of a beis: `big`. A lamed is so tall that it is written smaller there, and its
   nekudah with it: that one is made up for. */
const BIG = 1.25, bigFor = c => c === "ל" ? BIG * 1.13 : BIG, THICK = 1.2, DEEP = Math.max(...Object.values(BELOW).flat().map(m => m.length === 3 ? m[1] + m[2] : m[1] + Math.max(m[3], m[4])));
/* What there is to draw, in the picture friend() is drawn in: { type: [{ ch, x, y, size, sign }], marks: [dots and bars], own }.
   `sign` is a letter that belongs to the nekudah: the vov of a shuruk. `own` is the letter's own dot, if it has one */
export function layout(ch, big = false, among){ const l = lay(ch, big, among), t = l.type[0], d = shape(t.ch)?.dot, k = t.size / GLYPH.size; l.own = d ? [[t.x + d[0] * k, t.y + d[1] * k, DOT[+big] * k]] : []; return l; }
function lay(ch, big, among){
  const c = bare(ch), id = nekOf(ch), g = big ? bigFor(c) : 1, y = lineOf(ch, among) - (big && under(ch) ? 1 : 0), at = (list, x, yy) => list.map(([a, b, ...m]) => [a * g + x, b * g + yy + (big && m.length > 1 ? 2.5 : 0), ...m.map((v, i) => v * g * (big && m.length > 1 && i === 1 ? THICK : 1))]);
  if(!id) return { type: [{ ch: c, x: GLYPH.x, y, size: GLYPH.size }], marks: [] };
  if(id === "shuruk"){      /* the two of them side by side, and small enough for that. The dot stands under the head of the vov, close to its leg */
    const L = reach(c), V = reach("ו"), k = SMALL, gap = 6, r = (R - .6) * g, leg = 1.95 * k + 4 + r, over = Math.max(0, leg + r - V.l * k), wide = (L.l + L.r + V.l + V.r) * k + gap + over, left = GLYPH.x - wide / 2, vx = left + over + V.l * k;
    return { type: [{ ch: c, x: left + wide - L.r * k, y, size: GLYPH.size * k }, { ch: "ו", x: vx, y, size: GLYPH.size * k, sign: true }], marks: [[vx - leg, y - 35.5 * k, r]] };
  }
  /* over the letter on the left, clear of the tip of its head. A lamed's neck is in the way there: beside it. A sin has its own dot there: beside that */
  if(id === "cholam"){ const L = reach(c), r = (R + .5) * g, more = r - 7; return { type: [{ ch: c, x: GLYPH.x, y, size: GLYPH.size }], marks: [[c === "\uFB2B" ? GLYPH.x + shape(c).dot[0] - DOT[+big] - r - 4 : Math.max(8, GLYPH.x - L.l - (c === "ל" ? 11 : 5)) - more, y - (c === "ל" ? 72 : 78) - more, r]] }; }
  /* a kuf's leg hangs down on the left: the nekudah goes under its roof, beside it, and a bar is shorter there so that it doesn't
     touch the leg. Where a letter stands on one leg, on its right side, it goes a little that way, as in a siddur */
  const kuf = c === "ק", list = kuf ? BELOW[id].map(m => m.length === 3 ? m : [m[0] * .8, m[1], m[2] * .8, ...m.slice(3)]) : BELOW[id], flat = list[0].length > 3;
  return { type: [{ ch: c, x: GLYPH.x, y, size: GLYPH.size }], marks: at(list, GLYPH.x + (kuf ? (big ? 17 : 13) + (id === "kubutz" ? 7 : flat ? 1 : 0) : OVER[c] || 0), y + 8) };
}
/* The room a big one takes, with whichever nekudah might hang there: so a row of them stands on one line. And how to
   fit it into a space, w by h or a ring of radius `ring`, with its middle at 0, 0: translate(x, y) scale(u) */
function room(ch){
  const { type, marks, own } = layout(ch, true), b = [99, 199, 0, 0], add = (l, t, r, d) => { b[0] = Math.min(b[0], l); b[1] = Math.min(b[1], t); b[2] = Math.max(b[2], r); b[3] = Math.max(b[3], d); };
  for(const l of type){ const r = reach(l.ch), k = l.size / GLYPH.size; add(l.x - r.l * k, l.y - r.top * k, l.x + r.r * k, l.y + r.low * k); }
  for(const [x, y, w, h, s] of [...own, ...marks]) h == null ? add(x - w, y - w, x + w, y + w) : add(x, y, x + w, y + Math.max(h, s));
  if(under(ch)) add(50, 50, 50, type[0].y + 8 + DEEP * bigFor(bare(ch))); return b;
}
export function sits(ch, { w, h, ring, most = 9 }){
  const [l, t, r, d] = room(ch), u = Math.min(most, ring ? ring / Math.hypot((r - l) / 2, (d - t) / 2) : Math.min(w / (r - l), h / (d - t))); return { u, x: -(l + r) / 2 * u, y: -(t + d) / 2 * u };
}
/* in a bubble whose radius is 100: as big as goes in, and none bigger than the rest of them, or a yud is as big as a long nun */
const ROUND = { ring: 82, most: 1.6 };
export const inBubble = ch => sits(ch, ROUND);
/* how far down its picture the ground is: under its feet, or under the lowest dot that hangs there, or that dot stands in the grass */
export const stands = ch => under(ch) ? .995 : .97;
/* the middle of all of it, up and down: for a letter painted on something */
export const middle = ch => lineOf(ch) - 32 + (under(ch) ? 19 : nekOf(ch) === "cholam" ? -5 : nekOf(ch) === "shuruk" ? 8 : 0);
/* the shape of a dot or a bar, for a picture and for a canvas */
const shapes = marks => marks.map(m => m.length === 3 ? `<circle cx="${m[0]}" cy="${m[1]}" r="${m[2]}"/>` : `<path d="${bar(m)}"/>`).join("");
const bar = ([x, y, w, h, s]) => `M${x} ${y}h${w}v${h}${s ? `h${(h - w) / 2}v${s - h}h${-h}v${h - s}h${(h - w) / 2}` : `h${-w}`}z`;
/* one letter: its outline, where it is written and as big as it is there */
const two = v => +v.toFixed(2), sized = new Map();
const outline = (c, k) => { const id = c + k; if(!sized.has(id)) sized.set(id, k === 1 ? shape(c).d : shape(c).d.replace(/-?[\d.]+/g, n => two(n * k))); return sized.get(id); };
const typed = (l, more = "") => `<path class="ch" transform="translate(${two(l.x)} ${two(l.y)})" d="${outline(l.ch, l.size / GLYPH.size)}" ${more}/>`;
/* a word, on the side of a tank: its middle at x, on the line y, `high` from there to the top */
export function word(text, x, y, high, more = ""){ const k = high / 65, gap = 7 * k, all = [...text].map(c => [c, (shape(c).l + shape(c).r) * k]); let at = x + (all.reduce((s, a) => s + a[1], 0) + gap * (all.length - 1)) / 2;
  return all.map(([c, w]) => { at -= w; const l = typed({ ch: c, x: at + shape(c).l * k, y, size: GLYPH.size * k }, more); at -= gap; return l; }).join(""); }
/* The letter and its nekudah, as they go inside a picture. `more` is the colours */
const written = (ch, more = "", big = false, under = more, among) => {
  const { type, marks, own } = layout(ch, big, among);
  return `<g class="let">${type.filter(l => !l.sign).map(l => typed(l, more)).join("")}${own.length ? `<g ${more.replace(/ ?(stroke|paint)[\w-]*="[^"]*"/g, "")}>${shapes(own)}</g>` : ""}</g>${marks.length ? `<g class="mark" ${under}>${type.filter(l => l.sign).map(l => typed(l)).join("")}${shapes(marks)}</g>` : ""}`; };
/* A letter, with or without its nekudah, as a picture in the colour of the writing round it: on a bubble, a card, a sign.
   `wide` is the room there is for it, where a letter has 100. A cholam is out on the left, on a sin so far out that it was off its card:
   that one moves over, and beside others (`among`) they all do, or the dot is as near to the next one as to its own */
export const sign = (ch, big = false, among, wide = 100) => { const left = 50 - wide / 2 - (nekOf(ch) !== "cholam" ? 0 : bare(ch) === "\uFB2B" ? 10 : among ? 5 : 0);
  return `<svg class="sign" data-ch="${ch}" viewBox="${left} ${big ? `2 ${wide} 132` : `0 ${wide} ${GLYPH.h}`}" aria-hidden="true">${written(ch, `fill="currentColor"`, big, undefined, among)}</svg>`; };
/* the same on a card in a row of cards: with room at either side, for a shuruk is as wide as that */
export const onCard = (ch, among = "line") => sign(ch, false, among, 114);
/* The same, as big as goes into a space: in a drawing with its middle at 0, 0, or by itself in a ring or a square */
export const fitted = (ch, space, more = `fill="currentColor"`) => { const p = sits(ch, space), n = v => +v.toFixed(4); return `<g transform="translate(${n(p.x)} ${n(p.y)}) scale(${n(p.u)})">${written(ch, more, true)}</g>`; };
const small = (ch, round) => `<svg class="sign small" data-ch="${ch}" viewBox="-100 -100 200 200" aria-hidden="true">${fitted(ch, round ? ROUND : { w: 176, h: 176, most: 1.7 })}</svg>`;
/* A nekudah by itself, in a box of 100, with an empty tile where the letter goes. Without the tile a cholam and a chirik
   would both be one dot. { tile: [x, y, size], type, marks } */
export function alone(id){
  const k = 1.5;
  if(id === "cholam") return { tile: [36, 36, 44], type: [], marks: [[21, 23, 9]] };
  if(id === "shuruk") return { tile: [51, 26, 44], type: [{ ch: "ו", x: 33, y: 71, size: 66, sign: true }], marks: [[13, 47, 7.5]] };
  return { tile: [28, 10, 44], type: [], marks: BELOW[id].map(m => m.length === 3 ? [m[0] * k + 50, m[1] * k + 60, m[2] * k] : [m[0] * k + 50, m[1] * k + 60, ...m.slice(2).map(v => v * k)]) };
}
export const nekudah = (id, tile = true) => { const a = alone(id), [x, y, s] = a.tile; return `<svg class="nekudah" viewBox="0 0 100 100" aria-hidden="true">${tile ? `<rect class="tile" x="${x}" y="${y}" width="${s}" height="${s}" rx="9"/>` : ""}<g class="sign">${a.type.map(l => typed(l)).join("")}${shapes(a.marks)}</g></svg>`; };
/* On the train: a letter by itself is painted on the side of its wagon. One with a nekudah has a board of its own, light, with dark
   writing, from the rim nearly down to the rails: on the paint a segol was three specks. The wheels move out for it. */
export const BOARD = { x: 50, y: 31.5, w: 54, h: 56, wheel: 33, on: { w: 47, h: 50, most: .52 } };
export const onBoard = ch => nekOf(ch) === "cholam" ? { ...BOARD.on, w: 45 } : BOARD.on;      /* its dot is out in the corner, and the corners are round */
/* on a bubble (round) and in the row: always a picture, as big as goes in, with its own dot the big one. And on the side of a flat wagon: `size` high, on the line y, its middle at x */
export const print = (el, ch, round = false) => { el.innerHTML = ch ? small(ch, round) : ""; };
export const onWagon = (ch, x, y, size, more) => { const k = size / GLYPH.size; return `<g transform="translate(${x - GLYPH.x * k} ${y - GLYPH.y * k}) scale(${k})">${written(ch, more, false, more, "row")}</g>`; };
/* The same on a canvas, which is how the stage reads its letters. `nek: false` leaves the nekudah out, and `fat` makes
   all of it that much wider. `big`: with the nekudah as it is on something small */
const paths = new Map(), path = c => { if(!paths.has(c)) paths.set(c, new Path2D(shape(c).d)); return paths.get(c); };
export function ink(g, ch, nek = true, fat = 0, big = false){
  if(!shape(bare(ch))){ g.font = `800 ${GLYPH.size * .72}px "Baloo 2",sans-serif`; g.textAlign = "center"; g.textBaseline = "alphabetic"; g.fillText(ch, GLYPH.x, GLYPH.y); return; }      /* the 7, 7 and 0 of 770 */
  const { type, marks, own } = layout(ch, big); g.lineJoin = "round";
  for(const l of type) if(nek || !l.sign){ const k = l.size / GLYPH.size; g.save(); g.translate(l.x, l.y); g.scale(k, k); if(fat){ g.lineWidth = fat / k; g.stroke(path(l.ch)); } g.fill(path(l.ch)); g.restore(); }
  g.lineWidth = fat; for(const m of nek ? own.concat(marks) : own){ g.beginPath(); if(m.length === 3) g.arc(m[0], m[1], m[2], 0, 6.2832); else { const [x, y, w, h, s] = m; g.rect(x, y, w, h); if(s) g.rect(x + (w - h) / 2, y + h - 1, h, s - h + 1); } if(fat) g.stroke(); g.fill(); }
}
/* The eyes look over the top of it: the shape he is learning is never covered. The thin ones have
   theirs right above; a shin's look out between its dot and its head. */
const THIN = "יוזן";
const eyesUp = ch => (nekOf(ch) === "shuruk" ? 51.5 : THIN.includes(bare(ch)) ? 32 : 36.5) - (GLYPH.y - lineOf(ch));

let worn = 0;
/* They make room for a cholam, and go in between when there is a dot on either side: with a shin's own dot behind the
   eyes, a shin with a cholam is a sin. Beside the vov of a shuruk they keep off the vov, and off a lamed's neck */
function eyesAt(ch){
  const id = nekOf(ch), c = bare(ch), up = eyesUp(ch), l = layout(ch), dots = [...l.own, ...(id === "cholam" ? l.marks : [])].filter(d => Math.abs(d[1] - up) < 11.5 + d[2]);
  const [t, v] = l.type, clear = v ? [v.x + reach(v.ch).r * SMALL + 25.5, c === "ל" ? t.x - reach(c).l * SMALL + 13 + 25.5 : 0] : [];
  const from = Math.max(...dots.filter(d => d[0] < 50).map(d => d[0] + d[2] + 27), ...clear, 0), to = Math.min(...dots.filter(d => d[0] >= 50).map(d => d[0] - d[2] - 27), 100), e = (EYES_AT[c] || 50) + (id === "cholam" ? THIN.includes(c) ? 20 : 13 : id === "shuruk" ? 9 : 0);
  return +(from > to ? (from + to) / 2 : Math.max(from, Math.min(to, e))).toFixed(1);
}
/* and the feet are under its own legs: a daled's under its one leg, on the right */
const feetAt = ch => { const t = layout(ch).type[0], k = t.size / GLYPH.size; return (shape(t.ch)?.feet || [-14, 14]).map(x => +(t.x + x * k).toFixed(1)); };
export function friend(ch, hue = anyHue(), suit = null){
  const id_ = nekOf(ch), e = eyesAt(ch), up = eyesUp(ch);
  const eye = x => `<g class="eye"><circle cx="${x}" cy="${up}" r="11.5" fill="#fff" stroke="#332e27" stroke-width="2"/>
    <g class="pupil"><circle cx="${x}" cy="${up + 1}" r="5.6" fill="#332e27"/><circle cx="${x + 2}" cy="${up - 1.2}" r="1.9" fill="#fff"/></g></g>`;
  /* the nekudah is a deep shade of the letter's own colour, so it is seen at once: an orange dot on white was the faintest thing there */
  const colour = (c, l) => `fill="hsl(${hue} ${c} ${Math.round(l * deep(hue))}%)" stroke="#fff" stroke-width="7" stroke-linejoin="round" paint-order="stroke"`;
  /* its costume, if this one is to have one: see costume.js and dress() */
  const id = "cut" + (suit ? ++worn : ""), letter = suit && typed({ ch, x: GLYPH.x, y: lineOf(ch), size: GLYPH.size });
  return `<svg class="friend${suit?.face ? " faced" : ""}${suit?.feet === false ? " barefoot" : ""}" data-ch="${ch}" viewBox="0 0 ${GLYPH.w} ${GLYPH.h}" aria-hidden="true">
    ${hangs(ch) || bare(ch) === "י" ? "" : `<g class="feet">${feetAt(ch).map(x => `<ellipse cx="${x}" cy="120" rx="12" ry="6.5" fill="hsl(${hue} 60% 32%)"/>`).join("")}</g>`}
    ${suit ? `<g class="suit">${suit.under}</g>` : ""}
    ${written(ch, colour("74%", 47), false, colour("84%", 26))}
    ${suit ? `<clipPath id="${id}">${letter}</clipPath><g class="suit"><g clip-path="url(#${id})">${suit.paint}</g>${suit.over}</g>` : ""}
    <g class="eyes">${eye(e - 12.5)}${eye(e + 12.5)}</g>
    <path class="shut" d="M${e - 21} ${up}q8.500 8 17 0M${e + 4} ${up}q8.500 8 17 0" fill="none" stroke="#332e27" stroke-width="4" stroke-linecap="round"/></svg>`;
}

/* ---------- small motions shared by the games ---------- */
export function jiggle(el, reduced){
  if(reduced || !el || !el.animate) return;
  el.animate([
    { transform: "translateY(0) scale(1,1)" },
    { transform: "translateY(0) scale(1.14,.84)", offset: .2 },
    { transform: "translateY(-24%) scale(.93,1.1)", offset: .5 },
    { transform: "translateY(0) scale(1.1,.88)", offset: .78 },
    { transform: "translateY(0) scale(1,1)" }
  ], { duration: 520, easing: "ease-out" });
}

/* The same friend with its nekudah, or without it again. `ch` says which one; a letter by itself gets a kometz */
export function point(svg, ch, on){
  const hue = /hsl\((\d+)/.exec(svg.querySelector(".ch").getAttribute("fill"))[1], t = document.createElement("div");
  const c = !on ? bare(ch) : ch.length > 1 ? ch : ch + KOMETZ; t.innerHTML = friend(c, +hue); svg.innerHTML = t.firstElementChild.innerHTML; svg.dataset.ch = c; svg._3d = null;
}

/* What she is asking for, at the top of the screen. The letter itself while he is
   meeting it, or when he needs help. After that an ear: this one is for listening. */
const EAR = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" role="img" aria-label="Listen"><path d="M6 9.500a6 6 0 0 1 12 0c0 4-3.500 4.500-3.500 7.500a3.500 3.500 0 0 1-6.500 1.500"/><path d="M9 9.500a3 3 0 0 1 6 0c0 1.800-2 2-2 3.700"/></svg>`;
export const listening = el => ({
  show(ch, listen){ if(ch && listen) el.innerHTML = EAR; else print(el, ch); el.className = ch ? "ask chip" : "ask"; }
});
