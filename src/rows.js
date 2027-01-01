/* The chart: every letter with every nekudah. Only rules in here, no pictures and no sound, so it can be tested.
 *
 * The three- and four-year-old learns letters, one at a time, and then signs (learn.js). An older child, and
 * somebody learning it late, can see the whole of it and want to: there is a row for the names of the letters
 * and one for each nekudah, and a place in every row for each letter. That is the town in the game for five
 * and six (each row a street, each place a window), and the chart in the lessons.
 *
 *   - One row at a time, in cheder order. The next opens when three quarters of this one is lit AND he knows its
 *     nekudah (`sure`, below): one new sign, under all the letters, before there is another. So the next nekudah comes
 *     when this child is ready for it. Until 30 December 2026 the light was enough, and one who tapped anything had
 *     all nine in three months without knowing one: a lucky guess lights a window too. Knowing it means that he reads
 *     it right, when she says only "ga" and not its name, on three different days, as in the meadow.
 *   - A place is lit the first time it is read without help, and what is lit never goes out again.
 *   - The ones he knows, right again and again and on more than one day, get flowers under the window (`own`), and
 *     those stay as well.
 *   - Underneath, each place has a box from 0 to 5, which he never sees. Right goes up one, wrong goes down, and
 *     each box rests longer before it comes back: gaps that grow, which is what makes things stay.
 *   - A new one is read to him before the trip begins, and asked for on the way: told first, then asked.
 *   - Somebody who knew it already is not kept waiting. When it is all going well nothing is read to him first,
 *     and right the very first time counts double. So there is no test to take before he may begin.
 *   - Asked three ways, easiest first: `find` she says all of it, "Patach Gimmel, ga", and he looks for it;
 *     `hear` she says only "ga"; `bells` he sees it written and picks who says it. That last one is reading.
 *   - And once on a trip, `every`: a rule instead of one answer. Everybody with a patach, whoever they are. At
 *     five they can hold on to a rule and let go of it again; at three most can't yet (docs/roadmap.md).
 *   - What he mixes up comes back next to each other. */
import { ALEF_BEIS, bare, nekOf, withNek, takes } from "./letters.js";
import * as L from "./learn.js";
export { bare };

export const NAMES = "names", ROWS = [NAMES, ...L.NEK];
export const lettersOf = row => row === NAMES ? L.LETTERS : ALEF_BEIS.map(l => l.ch).filter(c => takes(c, row));
/* a place in the chart is written as what stands there: "ב", or "בַ" */
export const at = (row, c) => row === NAMES ? c : withNek(c, row);
export const rowOf = c => nekOf(c) || NAMES;

/* `trips`: how many turns he has taken, which is the clock everything rests by */
export const fresh = () => ({ cells: {}, lit: {}, own: {}, sure: {}, firm: {}, owed: {}, trips: 0, since: 0, recent: [], opened: [], coins: 0, brought: "", done: [] });
export function load(p){
  const t = fresh(); if(!p || typeof p !== "object") return t;
  for(const r of ROWS){
    const mine = new Set(lettersOf(r)), c = p.cells && p.cells[r]; if(c && typeof c === "object") for(const x in c) if(mine.has(x) && Array.isArray(c[x])) (t.cells[r] = t.cells[r] || {})[x] = [Math.max(0, Math.min(TOP, c[x][0] | 0)), c[x][1] | 0, String(c[x][2] || ""), String(c[x][3] || "")];
    for(const k of ["lit", "own"]) if(p[k] && typeof p[k][r] === "string") t[k][r] = [...new Set(p[k][r])].filter(x => mine.has(x)).join("");
  }
  for(const r of ROWS) if(p.sure && +p.sure[r] > 0) t.sure[r] = Math.min(MOST_SURE, +p.sure[r]);
  for(const r of ROWS) if(p.firm && Array.isArray(p.firm[r]) && p.firm[r][0] > 0) t.firm[r] = [Math.min(DAYS, p.firm[r][0] | 0), String(p.firm[r][1] || "")];
  for(const r of ROWS) if(p.owed && p.owed[r] | 0) t.owed[r] = Math.max(-OWED, Math.min(OWED, p.owed[r] | 0));
  t.since = Math.max(0, p.since | 0); t.trips = Math.max(0, p.trips | 0); t.coins = Math.max(0, p.coins | 0); t.brought = typeof p.brought === "string" ? p.brought : "";
  if(Array.isArray(p.recent)) t.recent = p.recent.map(x => x ? 1 : 0).slice(-LATELY);
  for(const k of ["opened", "done"]) if(Array.isArray(p[k])) t[k] = p[k].filter(r => ROWS.includes(r));
  return t;
}

export const TOP = 5, KNOWN = 4;
const GAP = [0, 1, 3, 7, 16, 36];            /* how many turns each box rests */
const LATELY = 12, OWED = 10, LOOKS = 2, THIRD = 1 / 3;
const blank = () => [0, -99, "", ""];        /* box, when, the last day it went up, what he took instead */
export const cell = (t, c) => (t.cells[rowOf(c)] || {})[bare(c)] || blank();
export const isLit = (t, c) => (t.lit[rowOf(c)] || "").includes(bare(c));
export const isOwn = (t, c) => (t.own[rowOf(c)] || "").includes(bare(c)), ownOf = (t, row) => (t.own[row] || "").length;
export const litOf = (t, row) => (t.lit[row] || "").length;
export const share = (t, row) => litOf(t, row) / lettersOf(row).length;
export const whole = (t, row) => litOf(t, row) >= lettersOf(row).length;
export const overdue = (t, c) => { const [box, when] = cell(t, c); return t.trips - when - GAP[box]; };

/* The rows there are: the names, the kometz, and whichever others she has recorded */
export const recorded = s => ROWS.filter(r => r === NAMES || r === "kometz" || (s.readable || []).includes(r));
export const NEXT_AT = .75;
/* Does he know this nekudah, or was it luck? Every answer where the nekudah told them apart is weighed, right a little
   and wrong a lot, as in learn.js. At SURE it is four hundred to one that he isn't guessing. After LONG trips in the same
   street a little less is enough, so that one nekudah he mixes up doesn't hold up all the rest.
   But one who guesses all day long tries often enough to get there once: of sixteen pretend children who tap anything,
   eleven had the patach in ninety days. So it has to have come out right on DAYS different days (`firm`: how many so far,
   and the last of them). Then none has it, and a quick child waits one day longer. */
export const SURE = 6, LONG = 40, DAYS = 3; const MOST_SURE = 8;
/* A nekudah is weighed more strictly than a letter: set against a child who reads it half of the time, and not against one who
   only guesses. Guessing is easy to tell from knowing, but half knowing isn't, and with the old nekudos coming back as often
   as they do now (see trip()) that let the next one in while he still read the last one half of the time. 2.7 puts it on
   the same scale: seven in a row out of three, twelve out of two, and a miss takes back four or five of them */
const half = n => (1 + 1 / n) / 2, worth = (row, ok, n) => row === NAMES ? L.weight(ok, n) : 2.7 * (ok ? Math.log(.9 / half(n)) : -Math.log((1 - half(n)) / .1));
export const comesOut = (t, row) => (t.sure[row] || 0) >= (t.since >= LONG ? SURE - 2 : SURE);
export const isSure = (t, row) => comesOut(t, row) && (t.firm[row] || [0])[0] >= DAYS;
export function openRows(s){
  const t = s.town, all = recorded(s), out = [];
  for(const [i, r] of all.entries()) if(!i || t.opened.includes(r) || out.includes(all[i - 1]) && share(t, all[i - 1]) >= NEXT_AT && isSure(t, all[i - 1])) out.push(r);
  return out;
}
/* The one to go on with: the first with something still dark, or else the last one, if the next is waiting for him to know it better, or else the one that has waited longest */
export const current = s => { const o = openRows(s), last = o[o.length - 1]; return o.find(r => !whole(s.town, r)) || (o.length < recorded(s).length && !isSure(s.town, last) ? last : o[s.town.trips % o.length]); };

/* how it has been going: under 55 in 100 it is too hard, over 85 too easy */
export function form(t){ const r = t.recent, n = r.length, right = r.filter(Boolean).length; return n < 6 ? "new" : right / n >= .85 ? "easy" : right / n < .55 ? "hard" : "well"; }

/* ---------- a turn ---------- */
export const STOPS = 6;
/* What one trip is made of: [{ c, kind }]. The first is one he knows, if he knows any; then new ones and old ones by turns. */
export function trip(s, row = current(s), rnd = Math.random, n = STOPS){
  const t = s.town, how = form(t), all = lettersOf(row).map(c => at(row, c)), out = [];
  const dark = all.filter(c => !isLit(t, c)), lit = all.filter(c => isLit(t, c)), older = openRows(s).filter(r => r !== row).flatMap(r => lettersOf(r).map(c => at(r, c)).filter(c => isLit(t, c)));
  const due = xs => L.shuffle(xs, rnd).sort((a, b) => overdue(t, b) - overdue(t, a));
  const news = dark.slice(0, how === "easy" ? 4 : how === "hard" ? 1 : 3), mine = due(lit), before = due(older), add = c => { if(c && out.length < n && !out.includes(c)) out.push(c); };
  add(how === "hard" ? before[0] || mine[0] : mine[0] || before[0]);
  /* Every other one of those from the rows before this one. Mixed practice keeps them apart; and while two in three were about
     the newest nekudah, always taking the newest was right three times in four without listening */
  const olds = []; for(let i = 0; i < n * 2; i++){ const c = (i % 2 ? mine : before).find(c => !olds.includes(c) && !out.includes(c)) || mine.concat(before).find(c => !olds.includes(c) && !out.includes(c)); if(c) olds.push(c); }
  while(out.length < n && (news.length || olds.length)){ if(news.length && (out.length % 2 || !olds.length || news.length >= n - out.length)) add(news.shift()); else add(olds.shift()); }
  /* a row with nothing to go back to yet: more new ones */
  for(const c of dark) add(c); for(const c of all) add(c);
  const kinds = out.map(c => kindOf(t, c, rnd));
  /* every trip has something in it to read by himself, once there is anything he could */
  if(!kinds.includes("bells")){ const i = out.findIndex((c, i) => i && isLit(t, c)); if(i > 0) kinds[i] = "bells"; }
  return out.map((c, i) => ({ c, kind: kinds[i] }));
}
export function kindOf(t, c, rnd = Math.random){
  const [box] = cell(t, c); if(box < 1) return "find";
  if(rowOf(c) === NAMES) return rnd() < .5 ? "find" : "bells";
  return box < 2 ? rnd() < .7 ? "hear" : "bells" : rnd() < .45 ? "hear" : "bells";
}
/* the new ones of a trip, which she reads to him before they drive off. None when it is all going well */
export const news = (s, stops) => form(s.town) === "easy" ? [] : stops.map(x => x.c).filter(c => c && cell(s.town, c)[1] === -99).slice(0, 3);
export function meet(s, c){ const row = rowOf(c), rows = s.town.cells[row] || (s.town.cells[row] = {}); if(!rows[bare(c)]) rows[bare(c)] = [0, s.town.trips, "", ""]; }
/* a stop with a rule: which nekudah, or null if there isn't enough to choose from yet */
export function rule(s, row, rnd = Math.random){
  if(row === NAMES || form(s.town) === "hard") return null; const with_ = r => litOf(s.town, r) >= 4;
  const open = openRows(s).filter(r => r !== NAMES && with_(r)); return open.length ? L.shuffle(open, rnd)[0] : null;
}
/* who lives on that street: some with that nekudah, and some without: another one, or none at all */
export function crowd(s, id, n, rnd = Math.random){
  const t = s.town, others = openRows(s).filter(r => r !== NAMES && r !== id && litOf(t, r) >= 4), k = Math.min(n - 1, 2 + (n > 3 && rnd() < .4 ? 1 : 0)), has = L.shuffle([...(t.lit[id] || "")], rnd), out = has.slice(0, k).map(c => withNek(c, id));
  const rest = L.shuffle(lettersOf(NAMES).filter(c => isLit(t, c) && !out.some(x => bare(x) === c)), rnd);
  for(const c of rest){ if(out.length >= n) break; const signs = others.filter(r => takes(c, r)); out.push(signs.length ? withNek(c, L.shuffle(signs, rnd)[0]) : c); }
  return L.shuffle(out, rnd);
}
/* who stands next to it: at most n of them in all */
export function group(s, c, kind, n = 3, rnd = Math.random, open = openRows(s)){
  const t = s.town, row = rowOf(c), ch = bare(c), [box, , , mixed] = cell(t, c), out = [c], names = row === NAMES;
  const same = (a, b) => names ? false : L.sameSound(a, b) && (kind !== "find" || bare(a) !== bare(b));
  const add = x => { if(x && out.length < n && !out.includes(x) && !out.some(y => L.clash(x, y)) && !out.some(y => same(x, y))) out.push(x); };
  const letters = L.shuffle(lettersOf(row).filter(x => x !== ch), rnd), met = letters.filter(x => isLit(t, at(row, x)) || isLit(t, x)), pool = met.length >= 4 ? met : letters;
  const like = pool.filter(x => L.alike(ch, x)), unlike = pool.filter(x => !L.alike(ch, x) && !L.rhymes(ch, x)), hard = box >= 2;
  if(mixed) add(mixed);
  if(names){ if(box >= 1) add(at(row, like[0])); for(const x of unlike) add(at(row, x)); for(const x of letters) add(at(row, x)); return out; }
  /* The same letter with another nekudah: once it isn't new, more often the one that looks like it. And whichever is right today
     is as often the wrong one another time (`owed`, as in learn.js) */
  const cost = r => (L.looksLike(row, r) ? hard ? -LOOKS : 200 : 0) - (t.owed[r] || 0), signs = L.shuffle(open.filter(r => r !== NAMES && r !== row && takes(ch, r)), rnd).sort((a, b) => cost(a) - cost(b));
  if(signs[0]) add(withNek(ch, signs[0])); if(n > 2 && rnd() < THIRD && signs[1]) add(withNek(ch, signs[1]));
  /* and what the other letters wear is drawn by lot from what is up already: see reading() in learn.js */
  const worn = () => L.shuffle([...new Set(out.map(rowOf))], rnd), dress = (x, r) => x && takes(x, r) && withNek(x, r), others = [...new Set([hard && like[0], ...unlike].filter(Boolean))];
  if(out.length === n - 2) for(const r of worn()) add(dress(others[0], r));      /* two letters and two nekudos, each with each */
  for(const x of others) add(dress(x, worn()[0])); for(const x of [...unlike, ...letters]) add(at(row, x));
  return out;
}
/* how many to choose from */
export const many = s => ({ hard: 2, new: 3, well: 3, easy: 4 })[form(s.town)];

/* `group`: what he chose between. None at all when he read it out by himself, and that says the most.
   `kind`: when she had said the name of the nekudah too (`find`), a right one says that he knows its name, and nothing about
   reading it. Counted, it let a pretend child who knew all the names and could hardly read them into street after street.
   (In the first street, of the letters themselves, the name is what there is to know.) */
function weigh(t, c, ok, tapped, group, kind){
  const row = rowOf(c), signs = !!group && group.some(x => rowOf(x) !== row), n = !group ? 4 : signs ? group.filter(x => bare(x) === bare(c)).length : group.length;
  const add = (r, x) => { t.sure[r] = Math.max(0, Math.min(MOST_SURE, (t.sure[r] || 0) + x)); };
  if(ok){ if(n > 1 && (kind !== "find" || row === NAMES)) add(row, worth(row, true, n)); return; }
  const took = tapped ? rowOf(tapped) : row; if(signs && took === row) return;      /* the right nekudah on another letter: that is about the letter */
  const miss = worth(row, false, Math.max(2, n)); add(row, miss); if(took !== row) add(took, miss);      /* he doesn't read the one he took either: whoever always takes the newest is right whenever its turn comes */
}
/* He answered. `helped`: he had been shown. Gives back { lit: it has just been lit, box } */
export function answer(s, c, ok, tapped = null, helped = false, group = null, kind = null){
  const t = s.town, row = rowOf(c), ch = bare(c), had = cell(t, c), first = had[1] === -99, a = had.slice(), rows = t.cells[row] || (t.cells[row] = {}); let lit = false;
  if(ok && !helped){
    a[0] = Math.min(TOP, a[0] + (first ? 2 : 1)); if(a[0] >= KNOWN && had[0] < KNOWN && a[2] && a[2] === s.lastDay) a[0] = KNOWN - 1;      /* nobody knows it from one afternoon */
    a[2] = s.lastDay || ""; a[3] = ""; if(!isLit(t, c)){ t.lit[row] = (t.lit[row] || "") + ch; lit = true; } if(a[0] >= KNOWN && !isOwn(t, c)) t.own[row] = (t.own[row] || "") + ch;
  } else if(!ok){
    a[0] = Math.max(0, a[0] - (a[0] > 2 ? 2 : 1));
    if(tapped && tapped !== c){ a[3] = tapped; const b = cell(t, tapped); if(b[0] > 1){ b[0]--; (t.cells[rowOf(tapped)] || (t.cells[rowOf(tapped)] = {}))[bare(tapped)] = b; } }      /* he doesn't know that one either, or he would have left it alone */
  }
  a[1] = t.trips; rows[ch] = a;
  if(group) for(const x of group) if(x !== c && row !== NAMES && bare(x) === ch){ const r = rowOf(x), o = (r, k) => { t.owed[r] = Math.max(-OWED, Math.min(OWED, (t.owed[r] || 0) + k)); }; o(row, 1); o(r, -1); }
  if(!helped){ t.recent = t.recent.concat(ok ? 1 : 0).slice(-LATELY); weigh(t, c, ok, tapped, group, kind); }
  sync(s, c); return { lit, box: a[0] };
}
/* and what he knows here he knows in the meadow, where the four games go by learn.js */
function sync(s, c){
  const t = s.town, ch = bare(c), up = (key, box) => { const h = s.hist[key] || (s.hist[key] = L.blank()); if(h.box < box){ h.box = box; h.seen = Math.max(h.seen | 0, 1); } };
  if(isLit(t, ch) || rowOf(c) !== NAMES && isLit(t, c)){ if(!s.set.includes(ch)) s.set.push(ch); const k = isLit(t, withNekSafe(ch)); up(ch, k ? 9 : 6); if(k) s.hist[ch].read ||= 1; }
  if(litOf(t, "kometz")) s.kometz = true;      /* they have met: no need to say who it is again (blast.js) */
  s.neks = openRows(s).filter(r => r !== NAMES && r !== "kometz" && litOf(t, r) >= 6); for(const id of s.neks) up(id, Math.min(9, Math.round(share(t, id) * 9)));
}
const withNekSafe = ch => takes(ch, "kometz") ? withNek(ch, "kometz") : ch;
/* the trip is over: time has gone by. `finished`: rows that have just been lit from one end to the other */
export function arrive(s){ const t = s.town; t.trips++; t.since++; for(const r of ROWS) if(comesOut(t, r)){ const f = t.firm[r] || (t.firm[r] = [0, ""]); if(f[1] !== s.lastDay && f[0] < DAYS) t.firm[r] = [f[0] + 1, s.lastDay]; }
  for(const r of openRows(s)) if(!t.opened.includes(r)){ t.opened.push(r); if(r !== NAMES) t.since = 0; }      /* once it is open it stays open */
  const finished = openRows(s).filter(r => whole(t, r) && !t.done.includes(r)); t.done.push(...finished); return finished; }
/* all of it */
export const everything = s => ROWS.every(r => whole(s.town, r));
