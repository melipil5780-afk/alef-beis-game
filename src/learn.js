/* The teaching model. Pure functions, no DOM, no audio — so it can be tested.
 *
 * It follows him rather than a timetable:
 *   1. Every LETTER has its own level (LEVELS). He meets it, finds it by ear, finds
 *      it by its sound, and tells it from its lookalikes. T can be three levels on
 *      from N. A miss takes it back a step. He never sees any of this.
 *   2. How HE is doing lately (form) sets how many letters he chooses between and
 *      how fast new ones come. His age only sets the ceiling.
 *   3. New letters arrive one at a time, by themselves (arrival).
 *   4. What he gets right rests longer; what he misses comes back soon; and new
 *      ones are mixed in among ones he knows (pick).
 */

import { ALEF_BEIS, FINALS, AFTER, nameOf } from "./letters.js";

/* The twenty-two, in their order. */
export const AZ = ALEF_BEIS.map(l => l.ch).filter(c => !AFTER[c]);
/* The ones that come after another: without its dot (veis after beis), and the five that end a
   word. Each is a letter of its own, with its own name and its own levels. */
export const az = [...ALEF_BEIS, ...FINALS].map(l => l.ch).filter(c => AFTER[c]);
export const base = c => AFTER[c] || c;
export const little = c => !!AFTER[c];
export const LETTERS = [...ALEF_BEIS, ...FINALS].map(l => l.ch);
const ENDS = FINALS.map(l => l.ch);
/* how a grown-up reads it */
export const spell = c => `${nameOf(c)} (${c})`;

/* Letters children mix up, by shape. Only used once a letter is solid. */
const ALIKE = "א צע|\uFB31 ב\uFB3B\uFB44|ב \uFB31כנ|ג נז|ד רהך|ה חתד|ו זין|ז ון|ח הת|ט מס|י ו|\uFB3B כ\uFB31|כ \uFB3Bבפ|ל ך|מ טםס|נ גכ|ס םט|ע צא|\uFB44 פ\uFB3B|פ \uFB44כ|צ עץא|ק רך|ר דך|\uFB2A \uFB2B|\uFB2B \uFB2A|\uFB4A תח|ת \uFB4Aחה|ך רדן|ם סמ|ן וז|ף פך|ץ צע";
export const LOOKALIKE = Object.fromEntries(ALIKE.split("|").map(p => p.split(" ")).map(([c, l]) => [c, [...l]]));

/* Written side by side these spell a Name, so they are never put next to each other. */
const HOLY = "יה";
export const clash = (a, b) => !!a && !!b && HOLY.includes(a) && HOLY.includes(b);
export const inOrder = cs => [...cs].sort((a, b) => AZ.indexOf(root(a)) - AZ.indexOf(root(b)) || LETTERS.indexOf(a) - LETTERS.indexOf(b));
/* the same row without the second of them */
export const apart = cs => cs.filter((c, i) => !cs.slice(0, i).some(x => clash(x, c)));

/* Alike is alike whichever way round it is written above */
export const alike = (a, b) => LOOKALIKE[a].includes(b) || LOOKALIKE[b].includes(a);

/* ---------- the levels, one ladder for each letter ----------
 *
 * `box` counts right answers minus wrong ones, 0 to 12, three to a level. Finding a
 * letter you can also see at the top of the screen is matching, not knowing, so from
 * the second level on it is no longer shown. Then the sound, because practice at
 * sounds is what improves sounds (Piasta and Wagner, 2010) and until 21 December
 * 2026 he only ever heard them. Lookalikes last: shape is the main cause of mix-ups. */
export const LEVELS = [
  { from: 0,  name: "Meeting it",          how: "It is heard and seen." },
  { from: 3,  name: "Finding it by ear",   how: "You say its name. Nothing is shown." },
  { from: 6,  name: "With a kometz",       how: "You say the nekudah, the letter, and how they read together." },
  { from: 9,  name: "Telling it apart",    how: "Mixed in with letters that look like it." },
  { from: 12, name: "Knows it",            how: "It comes back now and then, so it stays." }
];
export const [MEET, EAR, SOUND, APART, KNOWN] = LEVELS.map(l => l.from);
export const levelOf = box => LEVELS.reduce((n, l, i) => box >= l.from ? i : n, 0);
/* Settled: he has found it by ear, not just matched it to the one at the top. Until
   then it counts as one he is still learning. */
export const SETTLED = EAR + 2;
/* and nobody "knows it" from one good afternoon: he has found it by ear, with nothing shown,
   on this many different days */
export const DAYS_TO_KNOW = 3;

/* How many rounds a letter rests before it is worth asking again. The first rung of
   each level is short, because there is something new to it. */
export const BOX_GAP = [0, 2, 4,  3, 5, 8,  3, 6, 10,  5, 10, 16,  24];
export const TOP_BOX = BOX_GAP.length - 1;

/* ---------- the order ----------
 *
 * Alef-Beis, as it has always been taught, and never his own name's letters first as in the
 * English game. Names that sound alike are kept apart until he is ready (rivals). */
const RHYME = ["\uFB31בה\uFB44פ", "\uFB3Bכ\uFB4Aת", "טח", "\uFB2A\uFB2B", "זע", "ךכ", "םמ", "ןנ", "ףפ", "ץצ"];
export const rhymes = (a, b) => !!b && RHYME.some(g => g.includes(a) && g.includes(b));
/* with the same nekudah these read the same */
const SAME_READING = ["אע", "בו", "חכ", "ט\uFB4A", "\uFB3Bק", "ס\uFB2Bת"];
export const teachOrder = () => AZ.slice();

/* His age, which only sets limits: the most letters he is ever asked to choose
   between, and the usual number of days of play between new letters. */
export const STAGES = {
  3: { label: "Just three",               most: 3, every: 2 },
  4: { label: "Three and a half to four", most: 4, every: 2 },
  5: { label: "Four and up",              most: 5, every: 1 }
};
export const stageOf = n => STAGES[n] || STAGES[3];

export function blank(){ return {box:0, seen:0, right:0, wrong:0, last:-99}; }

export function card(hist, c){
  var x = hist[c];
  if(!x) return blank();
  return {box:x.box|0, seen:x.seen|0, right:x.right|0, wrong:x.wrong|0,
          last:(x.last==null?-99:x.last|0)};
}

/* ---------- how he is doing ----------
 *
 * His last twenty answers. With two or three to choose from, a child who is only
 * guessing gets a third to a half of them right, so under 55% means it is too hard. */
export const LATELY = 20;
export function form(s){
  const r = s.recent || [], right = r.filter(Boolean).length, n = r.length;
  return { n, right, how: n < 12 ? "new" : right / n >= .85 ? "easy" : right / n < .55 ? "hard" : "well" };
}

/* How many letters he chooses between. A brand new letter gets one rival. */
const room = s => Math.min(stageOf(s.stage).most, { easy: 4, hard: 2 }[form(s).how] || 3);
export const choices = (s, c) => tired(s) || card(s.hist, c).box < 1 ? 2 : room(s);

/* The five that end a word have no nekudah to learn: that level isn't there for them. */
const vowels = (s, c) => s.sounds !== false && !ENDS.includes(c);

/* Ask for it with its kometz ("Kometz Beis, bo")? Always while he is learning that, and every other
   time that letter comes up after that, so that he keeps both. It goes by the letter's
   own answers: new and known letters take turns, so counting rounds would always land a
   known one on the same side, and so would counting looks (a cake is two of them, one to
   find it and one to feed it). */
export function bySound(s, c){
  const { box, right, wrong } = card(s.hist, c);
  return vowels(s, c) && box >= SOUND && (box < APART || (right + wrong) % 2 === 1);
}
/* And before that he hears it. From the very first time he finds a letter she also reads it to
   him with its kometz, every other time, taking turns with its word. Only to listen to: she
   doesn't ask for it that way until SOUND. In Hebrew a letter together with its vowel is the
   piece that children take hold of soonest (Share and Blum, 2005; Levin and others, 2006, where
   children taught the names came out with "bo" and not "b"), and it is how Alef-Beis is taught.
   Until 24 December 2026 the first four letters, which come without a parcel, were only ever
   named in three of the four games. Call it once his answer has been counted. */
export const hears = (s, c) => { const { box, seen } = card(s.hist, c); return vowels(s, c) && box < SOUND && seen % 2 === 1; };
/* The letters to put next to it: at most choices() of them in all. Ones that read the same
   with a kometz (tes and tof) are never up together when she asks that way. Before he is ready
   to tell lookalikes apart those keep away, and so do names that sound alike (beis, veis).
   After that the lookalikes come first: beis and veis side by side, with only the dot to go by.

   And nothing on the screen may give the answer away. Until 24 December 2026 a new letter
   was up nearly only when it was the answer (82 times in 100 for a new little one), so a
   boy who tapped "the new one" was right two times in three and climbed without listening.
   So each letter is owed: every time it is the answer it should also be up as a wrong one
   as often as luck would have it, and the ones owed most go first. `last`, just asked and
   never asked twice running, keeps out of the way if it can: it can't be the answer. */
export function rivals(s, c, sound, rnd = Math.random, last = null){
  const box = card(s.hist, c).box, ready = box >= APART, owed = x => (s.hist[x] || {}).owed || 0;
  const twin = x => clash(c, x) || sound && SAME_READING.some(g => g.includes(c) && g.includes(x));
  const cost = x => (ready ? 0 : alike(c, x) * 200 + rhymes(c, x) * 100) + (last && x === last) * 3 - owed(x);
  const all = shuffle(s.set.filter(x => x !== c && !twin(x)), rnd).sort((a, b) => cost(a) - cost(b)), n = choices(s, c) - 1;
  const row = xs => apart(xs).slice(0, n);
  if(!ready) return row(all);
  /* telling it apart: at least one that looks like it, and more often two */
  const like = all.filter(x => alike(c, x)), some = like.slice(0, Math.max(1, rnd() < .6 ? n : n - 1));
  return row(some.concat(all.filter(x => !some.includes(x))));
}

/* The next question, the same way in every game: which letter, by name or by sound, and
   what goes next to it. The first of a sitting is one he knows, and so is every one while
   he is tired. `pool`: the letters it may be, if not all of his. */
export function question(s, last = null, pool = s.set, rnd = Math.random){
  const other = pool.filter(c => c !== last && !clash(c, last));
  const ch = s.firstOfSession || tired(s) ? opener(s.hist, tired(s) && other.length ? other : pool, rnd) : pick(s.hist, pool, s.round, last, rnd);
  s.firstOfSession = false;
  const sound = bySound(s, ch), wrong = rivals(s, ch, sound, rnd, last);
  const owe = (c, n) => { const a = s.hist[c] || (s.hist[c] = blank()); a.owed = Math.max(-OWED, Math.min(OWED, (a.owed || 0) + n)); };
  owe(ch, wrong.length); for(const x of wrong) owe(x, -1);
  return { ch, sound, group: [ch, ...wrong] };
}
const OWED = 10;

/* He answered. How much does that say?
 *
 * It depends how likely the same tap was from a boy who doesn't know the letter. Say one
 * who knows it is right nine times in ten. Then, weighing the two against each other
 * (the logarithm of the odds, Wald's test, which is how a run of answers is judged):
 *
 *     right, out of two        +0.6         wrong, out of two        -1.6
 *     right, out of three      +1.0         wrong, out of three      -1.9
 *     right, out of four       +1.3         wrong, out of four       -2.0
 *
 * So a right one counts one, or a half when there were only two; a miss takes back two.
 * Three clear is twenty to one that it wasn't luck, and that is one level. While he can
 * see the letter at the top it is matching, and a right one simply counts one.
 *
 * `n` is how many there really were to choose from. With only one there was no choice, and
 * it says nothing.
 *
 * `tapped` is the one he took instead. If she asks for B and he taps E, he doesn't know E
 * either, or he would have left it alone: so that one goes back one step as well. Without
 * it, whichever letter a boy likes to tap is always right when its turn comes, and climbs. */
export function answer(s, c, ok, n = Math.min(choices(s, c), s.set.length), tapped = null){
  if(n < 2) return helped(s, c);
  if(tired(s)) return resting(s, c, ok);
  const was = card(s.hist, c).box, half = ok && was >= EAR && n <= 2 && !(s.hist[c] || {}).half;
  watch(s, c, ok, n);
  if(!ok && tapped && tapped !== c) mistook(s, tapped);
  const a = grade(s.hist, c, ok, s.round, 2, half ? 0 : 1);
  a.half = half ? 1 : 0;
  if(ok && was >= EAR && s.lastDay && a.on !== s.lastDay){ a.on = s.lastDay; a.days = (a.days | 0) + 1; }
  if(was < KNOWN && a.box >= KNOWN && s.lastDay && a.days < DAYS_TO_KNOW) a.box = KNOWN - 1;
  played(s);
  if(!vowels(s, c) && a.box >= SOUND && a.box < APART) a.box = ok ? APART : was >= APART ? a.box - 3 : SOUND - 1;      /* no sounds: that level isn't there, so it is stepped over both ways */
  s.recent = (s.recent || []).concat(ok ? 1 : 0).slice(-LATELY);
  if(s.run && s.run.t >= ENOUGH && s.run.missed.length >= 3) enough(s);
  return a;
}

/* ---------- when he has had enough ----------
 *
 * A wrong tap can mean he doesn't know it, or that he has stopped listening. One day of
 * tapping anything used to take one letter in seven down a level. What tells the two apart
 * is WHICH ones he misses: forgetting is one letter, and a boy who has had enough misses all
 * kinds that he knew yesterday. So, over the letters he is well on with (SOUND and up), the
 * same odds as above are added up the other way round (a running sum that never goes below
 * nothing: Page's CUSUM, the usual way to notice that something has changed). When three
 * different ones have been missed and it is far likelier that he is guessing:
 *   - everything since the first of those misses is taken back, the lucky ones too;
 *   - nothing counts, up or down, and he gets easy ones: two to choose from, one of them
 *     showing at the top, all letters he knows;
 *   - until he finds CALM of them running, or it is another day;
 *   - no new letter comes that day, and the settings say so.
 * Not again until he has played on FRESH more days, and not after a week away: then it is likelier that he has
 * forgotten, and the letters should come down so that he learns them again. */
export const ENOUGH = 5, CALM = 4, AWAY = 7, FRESH = 3;
export const tired = s => !!s.rest;
function watch(s, c, ok, n){
  if(s.forgive === false) return;
  const a = s.hist[c] || blank(), run = s.run, box = run && run.was[c] ? run.was[c].box : a.box;
  const strong = box >= SOUND;
  if(!run && (ok || !strong)) return;
  const r = run || (s.run = { t: 0, missed: [], was: {}, recent: (s.recent || []).slice() });
  if(!r.was[c]) r.was[c] = { ...a };
  if(!strong) return;
  r.t += ok ? -Math.log(.9 * n) : Math.log((1 - 1 / n) / .1);
  if(!ok && !r.missed.includes(c)) r.missed.push(c);
  if(r.t <= 0) s.run = null;
}
function mistook(s, x){
  const a = s.hist[x] || (s.hist[x] = blank());
  if(s.run && !s.run.was[x]) s.run.was[x] = { ...a };
  if((a.box | 0) < SETTLED) return;                      /* still new: nobody has said he knows it */
  a.box--; a.half = 0;
  if(!vowels(s, x) && a.box >= SOUND && a.box < APART) a.box = SOUND - 1;
}
function enough(s){
  for(const c in s.run.was){ const { last, seen, owed } = s.hist[c]; s.hist[c] = { ...s.run.was[c], last, seen, owed }; }
  s.recent = s.run.recent; s.run = null;
  s.rest = { calm: 0 }; s.tiredOn = s.lastDay;
}
function resting(s, c, ok){
  s.rest.calm = ok ? s.rest.calm + 1 : 0;
  if(s.rest.calm >= CALM) s.rest = null;
  return helped(s, c);
}

/* He found it, but only once the game had shown him which one it was. That is help, not
   knowing: it moves nothing up and nothing down, and he is asked again another time. */
export function helped(s, c){
  const a = touched(s.hist, c);
  a.last = s.round; played(s);
  return a;
}

/* ---------- when new letters come ----------
 *
 * The first four, alef, beis, gimmel and daled, are simply there: he taps a game and it is the game. They used to come
 * by parcel too, two before his very first game and one before each of the next, and it
 * was all parcels and no playing. He meets them by matching what he sees (Meeting it, in
 * LEVELS), so nothing is asked that he can't answer. After that he sets the pace:
 *   - usually one every other day that he plays (Piasta and Wagner's preschoolers got
 *     three or four a week), daily from four years old, if he finds it easy, or if he
 *     plays a lot (newDay);
 *   - none while he is still meeting NEW_AT_ONCE others, or finding it hard;
 *   - never two in a day, and a parcel he walks away from waits for another day;
 *   - but after STUCK_AFTER days of play one comes anyway. A hard letter must not
 *     hold up the rest, and the bath and the doors never ask him anything, so a boy
 *     who only likes those would otherwise stay on four for ever;
 *   - except while his answers are mostly wrong, or MOST_NEW are still new to him. A boy
 *     tapping anything used to be handed the whole alphabet that way.
 *
 * test/learn.test.mjs plays whole months. */
export const START = AZ.slice(0, 4), START_SET = START.length;
export const NEW_AT_ONCE = 4;
export const MOST_NEW = 5;
export const STUCK_AFTER = 5;
export const isNew = (hist, c) => card(hist, c).box < SETTLED;
export const learning = (hist, set) => set.filter(c => isNew(hist, c));
export const every = s => form(s).how === "easy" ? 1 : stageOf(s.stage).every;

/* How much he plays sets the pace too. A day he plays counts one, a day he plays a lot
   counts two, and a day he only opened it and wandered off counts nothing. */
export const PLENTY = 20;
export const played = s => { s.did = (s.did | 0) + 1; };
export function newDay(s, day){
  if(s.lastDay === day) return false;
  const away = daysBetween(s.lastDay, day) >= AWAY;
  if(s.lastDay) s.since += s.did == null ? 1 : s.did >= PLENTY ? 2 : s.did > 0 ? 1 : 0;
  if(away) s.since = 0;                                  /* back after a week or more: the ones he had come first */
  s.fresh = s.tiredOn && s.tiredOn === s.lastDay ? 1 : (s.fresh || 0) + 1;      /* days he has played since */
  s.forgive = !away && (!s.tiredOn || s.fresh > FRESH);
  s.run = s.rest = null;
  s.did = 0; s.lastDay = day;
  return true;
}

/* days are written year-month-day; anything else counts as the next day */
const daysBetween = (a, b) => { const t = d => { const [y, m, n] = String(d).split("-").map(Number); return Date.UTC(y, m - 1, n); }; return Math.round((t(b) - t(a)) / 864e5) || 1; };

/* ---------- the ones that come after another ----------
 *
 * Veis after beis, final mem after mem: each comes once he is well on with the one it belongs
 * to, and never while another that looks like it is still new to him. Two of the twenty-two
 * in between, while there are any, so that the Alef-Beis keeps moving. */
export function smallNext(s){
  if(!s.small) return [];
  const has = c => s.set.includes(c);
  return az.filter(c => has(base(c)) && card(s.hist, base(c)).box >= SOUND)
    .filter(c => !LETTERS.some(x => x !== c && alike(c, x) && has(x) && isNew(s.hist, x))).sort((a, b) => AZ.indexOf(root(a)) - AZ.indexOf(root(b)));
}
const root = c => AFTER[c] ? root(AFTER[c]) : c;

/* The letters still to come, in order: any a grown-up asked for, then the
   Alef-Beis, with the ones he is ready for in among them. `missing`: not recorded yet, so they wait. */
export function queue(s){
  const soon = s.soon || [], out = c => s.set.includes(c) || (s.off || []).includes(c) || soon.includes(c) || (s.missing || []).includes(c);
  const large = teachOrder().filter(c => !out(c)), small = smallNext(s).filter(c => !out(c)), mixed = [];
  let since = s.set.slice(-2).findIndex(little, 0) < 0 ? 2 : s.set.length && little(s.set[s.set.length - 1]) ? 0 : 1;
  while(large.length || small.length){
    if(small.length && (since >= 2 || !large.length)){ mixed.push(small.shift()); since = 0; } else { mixed.push(large.shift()); since++; }
  }
  return soon.filter(c => !s.set.includes(c) && !(s.off || []).includes(c) && !(s.missing || []).includes(c)).concat(mixed);
}
export const upcoming = s => queue(s)[0] || null;

/* The letters he starts with. Any a grown-up asked for still come by parcel. */
export function begin(s){
  const least = s.auto === false || (s.off || []).length ? 2 : START_SET;      /* fewer, if a grown-up took some out */
  const next = () => START.concat(queue(s)).find(c => !little(c) && !s.set.includes(c) && !(s.off || []).includes(c) && !(s.soon || []).includes(c));
  while(s.set.length < least && next()) s.set.push(next());
  return s;
}

/* The letter that should arrive right now, or null. `since` is how many new days he
   has played on since the last one came. */
const doneToday = s => !!s.parcelDay && s.parcelDay === s.lastDay;
export function arrival(s, anyDay = false){
  const next = upcoming(s);
  if(!next || (doneToday(s) && !anyDay)) return null;
  if((s.soon || []).includes(next)) return next;
  if(s.auto === false) return null;
  if(tooMuch(s) || tiredToday(s)) return null;
  if(s.since >= STUCK_AFTER) return next;
  return s.since >= every(s) && learning(s.hist, s.set).length < NEW_AT_ONCE ? next : null;
}
/* Not another one yet, however long it has been. Never for a boy who is hardly ever asked. */
const tooMuch = s => form(s).how === "hard" || form(s).how !== "new" && learning(s.hist, s.set).length >= MOST_NEW;

export const tiredToday = s => !!s.tiredOn && s.tiredOn === s.lastDay;

/* It has arrived: his from now on. */
export function join(s, c){
  if(!s.set.includes(c)) s.set.push(c);
  s.soon = (s.soon || []).filter(x => x !== c);
  s.since = 0;
  touched(s.hist, c);
}

const list = a => a.length < 2 ? a.join("") : a.slice(0, -1).join(", ") + " and " + a[a.length - 1];
const days = n => n === 1 ? "1 more day of play" : n + " more days of play";

/* When the next one comes, in words, for the grown-up. */
export function plan(s){
  const next = upcoming(s);
  if(!next) return !s.small || az.every(c => s.set.includes(c)) ? "Every letter is in play." : "The Alef-Beis is in play. The others come as each letter they belong to is known.";
  const it = spell(next);
  if(arrival(s)) return it + " will be waiting the next time a game is opened.";
  if(arrival(s, true)) return it + " comes the next day of play.";
  if(s.auto === false) return "Switched off, so " + spell(next) + " only comes if you bring it.";
  if(tiredToday(s)) return it + " waits for another day, because today was enough.";
  const busy = learning(s.hist, s.set).map(spell), late = days(STUCK_AFTER - s.since);
  if(form(s).how === "hard") return it + " is waiting, because it is hard just now. It comes when it gets easier.";
  if(tooMuch(s)) return it + " is waiting, because these are still new: " + list(busy) + ". It comes when one of those can be found by ear.";
  if(busy.length >= NEW_AT_ONCE) return it + " is waiting, because these are still new: " + list(busy) +
    ". It comes when one of those can be found by ear, or after " + late + ".";
  const left = every(s) - s.since;
  return it + " comes after " + days(left) + (left > 1 ? ", or sooner with a lot of play." : ".");
}

/* Something to do together with the letter he is busy with, away from the screen. Hearing it is
   the game's part. Saying it himself, to somebody who answers, is what a game can't give him. */
export function together(s){
  const c = learning(s.hist, s.set).pop() || s.set[s.set.length - 1]; if(!c) return "";
  const look = `Right now: ${spell(c)}. `;
  return look + (ENDS.includes(c) ? "Find it together in a siddur or a Chumash. It only ever comes at the end of a word."
    : `Find it together in a siddur or a Chumash. Then teach it out loud: say \u201CKometz ${nameOf(c)}\u201D and how they read together, and let your child say it back to you.`);
}

/* How he is doing, and what the game is doing about it. Only a grown-up sees this. */
export function report(s){
  const f = form(s), more = !!upcoming(s);
  const lately = f.right + " of the last " + f.n + " answers were right. ";
  const enough = tiredToday(s) ? "Last time looked like enough for one day: letters already known kept being missed. Those misses were not counted, and easy ones came instead. " : "";
  return enough + (f.how === "new" ? "Too soon to say. After about twelve answers the game starts to fit itself to the child."
    : lately + (f.how === "easy" ? "That is easy" + (more ? ", so new letters can come every day." : ".")
    : f.how === "hard" ? "That is hard, so there are fewer to choose from" + (more ? ", and new letters wait." : ".")
    : "That is a good level, so it stays as it is.") + " There are up to " + room(s) + " letters to choose from.");
}

export function overdue(hist, c, round){
  var a = card(hist,c);
  return (round - a.last) - BOX_GAP[Math.min(a.box, TOP_BOX)];
}

/* Pick what to ask for. After a letter he is still learning comes one he knows,
   so at least every other question is one he can win and the old letters keep
   getting reviewed. Within each kind, whichever has waited longest is likeliest.
   `avoid` is the letter just asked: never the same one twice running, big or little. And a new one
   rests at least two questions, longer as he gets it: asked every other time, which is
   what happened when only one was new, he is answering from a moment ago and not from
   knowing, and if it is one he keeps missing, half of everything goes wrong. */
const REST_NEW = 3;
export function pick(hist, set, round, avoid, rnd){
  rnd = rnd || Math.random;
  let pool = set.filter(c => c !== avoid && !clash(c, avoid));
  if(!pool.length) pool = set.filter(c => c !== avoid);
  if(!pool.length) pool = set;
  if(!pool.length) return null;

  const fresh = learning(hist, pool), known = pool.filter(c => !fresh.includes(c));
  const rested = fresh.filter(c => overdue(hist, c, round) >= 0 && round - card(hist, c).last >= REST_NEW);
  const from = !known.length ? fresh : !rested.length || (avoid && isNew(hist, avoid)) ? known : rested;
  const due = from.filter(c => overdue(hist, c, round) >= 0), use = due.length ? due : from;

  let tot = 0;
  const w = use.map(c => {
    const x = Math.max(1, overdue(hist, c, round) + 1) * (card(hist, c).box ? 1 : 2);
    tot += x; return x; });
  let r = rnd() * tot;
  for(let i = 0; i < use.length; i++){ r -= w[i]; if(r <= 0) return use[i]; }
  return use[use.length - 1];
}

/* Open a session on something he knows, so the first thing that happens is a win. One of
   his strongest, not the strongest: that one went up again for being asked, so it was
   the same letter every time he opened the game. */
export function opener(hist, set, rnd = Math.random){
  const top = Math.max(...set.map(c => card(hist, c).box)), good = set.filter(c => card(hist, c).box >= Math.min(top, Math.max(top - 2, SETTLED)));
  return good[Math.floor(rnd() * good.length)];
}

export function shuffle(a, rnd){
  rnd = rnd || Math.random; a = a.slice();
  for(var i=a.length-1;i>0;i--){ var j=Math.floor(rnd()*(i+1)), t=a[i]; a[i]=a[j]; a[j]=t; }
  return a;
}

/* Record an answer and move the letter up or down a box. */
export function grade(hist, c, ok, round, cost = 1, gain = 1){
  var a = hist[c] || (hist[c] = blank());
  a.seen = (a.seen|0) + 1;
  if(ok){ a.right = (a.right|0) + 1; a.box = Math.min(TOP_BOX, (a.box|0) + gain); }
  else  { a.wrong = (a.wrong|0) + 1; a.box = Math.max(0, (a.box|0) - cost); }
  a.last = round;
  return a;
}

/* Something he simply played with rather than was tested on still counts as a look. */
export function touched(hist, c){
  var a = hist[c] || (hist[c] = blank());
  a.seen = (a.seen|0) + 1;
  return a;
}
