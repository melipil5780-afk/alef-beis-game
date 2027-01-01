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

import { ALEF_BEIS, FINALS, NEKUDOS, AFTER, nameOf, bare, nekOf, withNek, takes } from "./letters.js";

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

/* Written side by side these spell a Name, so they are never put next to each other: a yud and a hei, and
   two yuds, each with a nekudah. */
export const clash = (a, b) => { if(!a || !b) return false; const x = bare(a), y = bare(b); return x === "י" && (y === "ה" || y === "י") || x === "ה" && y === "י"; };
export const inOrder = cs => [...cs].sort((a, b) => AZ.indexOf(root(bare(a))) - AZ.indexOf(root(bare(b))) || LETTERS.indexOf(bare(a)) - LETTERS.indexOf(bare(b)) || NEK.indexOf(nekOf(a)) - NEK.indexOf(nekOf(b)));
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

/* ---------- does he still know it the next day? ----------
 *
 * A minute after she told him which one is hei, he finds hei. That says he was listening. Whether he has learned it shows the
 * next day, the first time she asks for it. So that first time is counted by itself: `kept` goes up when he still knew it and
 * down when he didn't. Until it is KEPT a letter is one he is still learning, however well it went the day before, and while
 * there are too many of those no new one comes (arrival). pick() sees to it that they are asked for early in the day.
 *
 * Until 31 December 2026 only what he got right on the day itself counted. Ten minutes a day are about 35 questions, and by that
 * reckoning everybody was ready for another letter nearly every day: a pretend child who loses most of it overnight had fourteen
 * letters after two weeks and knew six of them in the morning (node tools/pretend.mjs forget). Somebody who keeps them goes as
 * fast as before. A miss takes one morning off and not both: everybody taps the wrong one now and then, and starting again for
 * that held up the quickest child for nine days. Honey asks nothing, so it doesn't use up the first time. */
export const KEPT = 2;
const mornings = (hist, c) => { const a = hist[keyOf(c)] || {}; return a.kept ?? ((a.days | 0) > 1 || (a.box | 0) >= KNOWN ? KEPT : 0); };      /* saved before this was counted: found on two different days is as good */
export const keeps = (hist, c) => mornings(hist, c) >= KEPT;
/* he has answered. Out of two, luck is right every second time: that counts half */
function firstToday(s, id, ok, n){
  const had = mornings(s.hist, id), a = s.hist[id] || (s.hist[id] = blank());
  a.kept = !s.lastDay || a.met === s.lastDay || (a.box | 0) < EAR ? had : ok ? Math.min(KEPT, had + (n > 2 ? 1 : .5)) : Math.max(0, had - 1);
  a.met = s.lastDay; if(a.kept >= KEPT) a.had = 1;
}
/* and one he has kept is his, whatever he taps tomorrow */
export const his = (hist, c) => !!(hist[keyOf(c)] || {}).had || keeps(hist, c);

/* How many rounds a letter rests before it is worth asking again. The first rung of
   each level is short, because there is something new to it. */
export const BOX_GAP = [0, 2, 4,  3, 5, 8,  3, 6, 10,  5, 10, 16,  24];
export const TOP_BOX = BOX_GAP.length - 1;

/* ---------- the order ----------
 *
 * Alef-Beis, as it has always been taught, and never his own name's letters first as in the
 * English game. Names that sound alike are kept apart until he is ready (rivals). */
const RHYME = ["\uFB31בה\uFB44פ", "\uFB3Bכ\uFB4Aת", "טח", "\uFB3Bק", "\uFB2A\uFB2B", "זע", "ךכ", "םמ", "ןנ", "ףפ", "ץצ"];
export const rhymes = (a, b) => !!b && RHYME.some(g => g.includes(a) && g.includes(b));
/* with the same nekudah these read the same */
const SAME_READING = ["אע", "בו", "חכ", "ט\uFB4A", "\uFB3Bק", "ס\uFB2Bת"];
export const sameReading = (a, b) => a !== b && SAME_READING.some(g => g.includes(a) && g.includes(b));
export const teachOrder = () => AZ.slice();

/* His age, which only sets limits: the most letters he is ever asked to choose
   between, the usual number of days of play between new letters, and how many he may
   still be learning when another one comes. */
export const STAGES = {
  3: { label: "Just three",               most: 3, every: 2, still: 4 },
  4: { label: "Three and a half to four", most: 4, every: 2, still: 5 },
  5: { label: "Four and up",              most: 5, every: 1, still: 5 }
};
export const stageOf = n => STAGES[n] || STAGES[3];

export function blank(){ return {box:0, seen:0, right:0, wrong:0, last:-99, read:0}; }

/* A nekudah has a card of its own, by its name, just like a letter: "ba" is about the patach (see THE NEKUDOS) */
export const keyOf = c => c.length === 1 ? c : NEK.includes(c) ? c : nekOf(c);
export function card(hist, c){
  var x = hist[keyOf(c)];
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

/* all of his that take a nekudah */
export const withNekudos = set => { const l = set.filter(c => !ENDS.includes(c)); return l.length ? l : set; };

/* Ask for it with its kometz ("Kometz Beis, bo")? Always while he is learning that, and every other
   time that letter comes up after that, so that he keeps both. It goes by the letter's
   own answers: new and known letters take turns, so counting rounds would always land a
   known one on the same side, and so would counting looks (a cake is two of them, one to
   find it and one to feed it). */
export function bySound(s, c){
  const { box, right, wrong } = card(s.hist, c);
  return s.kometz !== false && vowels(s, c) && box >= SOUND && !untold(s, c) && (box < APART || (right + wrong) % 2 === 1);
}
/* And before that he hears it. Once he finds a letter by ear she also reads it to him with its
   kometz, every other time, taking turns with its word. Only to listen to: she doesn't ask for it
   that way until SOUND. In Hebrew a letter together with its vowel is the piece that children take
   hold of soonest (Share and Blum, 2005; Levin and others, 2006, where children taught the names
   came out with "bo" and not "b").

   But not before he knows the letter by itself. The letters by themselves, the nekudos by themselves,
   and only after that the two together: so the Rebbe explained the way it has always been taught (30
   Menachem Av 5742; docs/teaching-model.md, 6k). From 24 to 31 December 2026 he heard "Kometz Beis,
   bo" the first time he ever met a beis. The kometz says who it is in the siddur (blast.js), or comes by parcel to
   somebody who doesn't go there (kometzDue). Until then (`s.kometz` is false) no letter is read to him with it, or asked that way,
   in any game. Call it once his answer has been counted.

   And always told before asked. `read` on a letter's card: at which look she read it to him after he had found it. While it is 0 she
   asks for that letter by its name, whatever else he can do with it. If she hasn't when he gets to SOUND, she does so there and then;
   and the letters he knew that well before the kometz came she reads to him the next time he finds them, also when finding it doesn't count
   (on the tank most don't). Cards from before 31 December 2026 have no `read`, and go on as they were. */
export const hears = (s, c) => { if(c.length > 1) return false; const { box, seen } = card(s.hist, c), { read } = s.hist[c] || {}; return s.kometz !== false && vowels(s, c) && box >= EAR && (box < SOUND ? seen % 2 === 1 : read === 0 || read === seen); };
const untold = (s, c) => (s.hist[c] || {}).read === 0;
/* The siddur is where a letter and its nekudah come together: so only for letters he already finds by ear. joins(): those,
   once there are two of them, or null */
export const joins = s => { const l = withNekudos(s.set).filter(c => card(s.hist, c).box >= EAR); return l.length > 1 ? l : null; };
/* But first he learns several letters. The Rebbe wrote to a teacher that a child needn't have all the letters before the nekudos: once he has
   learned several, he may learn the nekudos for those, and how the two go together (docs/teaching-model.md, 6k). Several, here: his first
   four have come, and he finds three of them by ear. That is on his second day, or the third. Until then the path doesn't lead to the siddur,
   and no parcel brings the kometz. Fewer will do if a grown-up has given him fewer. Until 31 December 2026 two were enough, and the kometz
   came on his very first day */
export const SEVERAL = 3;
export const several = s => { const l = joins(s); return !!l && (s.set.length >= START_SET || s.auto === false || !upcoming(s)) && l.length >= Math.min(SEVERAL, withNekudos(s.set).length); };
/* Has he letters to learn that the siddur can't help him with? The ones he doesn't find by ear yet, and the five that end a word */
export const elsewhere = s => { const here = joins(s) || []; return s.set.some(c => !here.includes(c) && card(s.hist, c).box < KNOWN); };
/* She has read it to him with its kometz, whether or not it was the turn for it: in the siddur she always does */
export const told = (s, c) => { const a = s.hist[c]; if(a && a.read === 0) a.read = a.seen; };
/* The letters to put next to it: at most choices() of them in all. Ones that read the same
   with a kometz (tes and tof) are never up together when she asks that way. Before he is ready
   to tell lookalikes apart those keep away, and so do names that sound alike (beis, veis).
   After that the lookalikes come first: beis and veis side by side, with only the dot to go by.

   And nothing on the screen may give the answer away. Until 24 December 2026 a new letter
   was up nearly only when it was the answer (82 times in 100 for a new little one), so a
   boy who tapped "the new one" was right two times in three and climbed without listening.
   So each letter is owed: every time it is the answer it should also be up as a wrong one
   as often as luck would have it, and the ones owed most go first. `last`, just asked and
   never asked twice running, keeps out of the way if it can: it can't be the answer.

   Asked with a kometz they all wear one, and the five that end a word can't. One of those without it would plainly not
   be the right one, so they wait for a question by name (31 December 2026). */
export function rivals(s, c, sound, rnd = Math.random, last = null, pool = s.set){
  const box = card(s.hist, c).box, ready = box >= APART, owed = x => (s.hist[x] || {}).owed || 0;
  const twin = x => clash(c, x) || sound && sameReading(c, x);
  const cost = x => (ready ? 0 : alike(c, x) * 200 + rhymes(c, x) * 100) + (last && x === last) * 3 - owed(x);
  const may = pool.filter(x => x !== c && !twin(x)), wear = sound ? may.filter(x => !ENDS.includes(x)) : may;
  const all = shuffle(wear.length ? wear : may, rnd).sort((a, b) => cost(a) - cost(b)), n = choices(s, c) - 1;
  const row = xs => apart(xs).slice(0, n);
  if(!ready) return row(all);
  /* telling it apart: at least one that looks like it, and more often two */
  const like = all.filter(x => alike(c, x)), some = like.slice(0, Math.max(1, rnd() < .6 ? n : n - 1));
  return row(some.concat(all.filter(x => !some.includes(x))));
}

/* The next question, the same way in every game: which letter, by name or by sound, and
   what goes next to it. The first of a sitting is one he knows, and so is every one while
   he is tired. `pool`: the letters it may be, if not all of his. */
export function question(s, last = null, pool = s.set, rnd = Math.random, same = false){
  const owe = (c, n) => { const a = s.hist[c] || (s.hist[c] = blank()); a.owed = Math.max(-OWED, Math.min(OWED, (a.owed || 0) + n)); };
  if(!s.firstOfSession && nekTurn(s, rnd)){      /* a nekudah is owed the same way, under the letter she names: the others are about the letter */
    const q = reading(s, last, rnd, { same }), wrong = q.group.filter(x => x !== q.ch && bare(x) === bare(q.ch)).map(nekOf);
    owe(nekOf(q.ch), wrong.length); for(const x of wrong) owe(x, -1); return q;
  }
  const other = pool.filter(c => c !== last && !clash(c, last));
  const ch = s.firstOfSession || tired(s) ? opener(s.hist, tired(s) && other.length ? other : pool, rnd) : pick(s.hist, pool, s.round, last, rnd, s.lastDay);
  s.firstOfSession = false;
  const sound = bySound(s, ch), wrong = rivals(s, ch, sound, rnd, last, pool);
  owe(ch, wrong.length); for(const x of wrong) owe(x, -1);
  return { ch, sound, group: [ch, ...wrong] };
}
const OWED = 10, LOOKS = 2, THIRD = 1 / 3;

/* Bubbles: who is on the next one that comes up out of the water? null: nobody, a clear one.
 *
 * All that he is to choose between comes up while she is still busy with the last one, and in no order of its own. Sent up
 * only as she asked, the right one was always the newest, and wasn't there yet when he heard its name. Sent up first, it was
 * always the highest: right four times in five, where luck is right every second time (30 December 2026). Either is a trick
 * he could learn instead of the letter. test/fair.test.mjs keeps it so.
 *
 * `all` says how many of one there are, `near` how many of those he can still get to, and `live` that she has asked. */
/* And how low a bubble still has to be to count as one he can get to. By the time it floats off, the next with that letter must be there, whole: so the
   bigger they are for the screen, the sooner. Until 31 December 2026 it was the top third on every screen, and on a computer or a phone on its side
   there was now and then (twice in a hundred questions) only one letter up. `beat`: how long it can take till the next one sets off, in seconds */
export const inReach = ({ y, r, vy }, high, beat) => y > Math.max(high * .3, r * 3.1 + vy * beat);
const CLEAR = .15;      /* clear on purpose. More turn out clear once there are enough letters up */
export function riser({ target, group, live }, all, near, rnd = Math.random){
  const one = l => l[Math.floor(rnd() * l.length)]; if(live && !near(target)) return target;
  const away = group.filter(c => !near(c)); if(away.length) return one(away);
  if(rnd() < CLEAR) return null;
  /* Three B's at once look like a fault and not like a choice. A flat cap of two didn't hold up: with a full field there are
     more letters up than that, so it was always used up and fell back to chance, clumps and all */
  const most = group.length < 3 ? 3 : 2, pool = group.filter(c => all(c) < 3 && near(c) < most);
  return pool.length ? one(pool) : null;
}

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
export const weight = (ok, n) => ok ? Math.log(.9 * n) : -Math.log((1 - 1 / n) / .1);
export function answer(s, c, ok, n = Math.min(choices(s, c), s.set.length), tapped = null){
  if(c.length > 1) return answerNek(s, c, ok, n, tapped);
  if(n < 2) return helped(s, c);
  if(tired(s)) return resting(s, c, ok);
  const was = card(s.hist, c).box, half = ok && was >= EAR && n <= 2 && !(s.hist[c] || {}).half;
  watch(s, c, ok, n);
  if(!ok && tapped && tapped !== c) mistook(s, tapped);
  firstToday(s, c, ok, n);
  const a = grade(s.hist, c, ok, s.round, 2, half ? 0 : 1);
  a.half = half ? 1 : 0;
  if(ok && was >= EAR && s.lastDay && a.on !== s.lastDay){ a.on = s.lastDay; a.days = (a.days | 0) + 1; }
  if(was < KNOWN && a.box >= KNOWN && s.lastDay && (a.days < DAYS_TO_KNOW || !keeps(s.hist, c))) a.box = KNOWN - 1;
  played(s);
  if(!vowels(s, c) && a.box >= SOUND && a.box < APART) a.box = ok ? APART : was >= APART ? a.box - 3 : SOUND - 1;      /* no sounds: that level isn't there, so it is stepped over both ways */
  if(ok && a.read === 0 && hears(s, c)) a.read = a.seen;      /* and now she reads it to him */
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
  r.t -= weight(ok, n);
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
  for(const c in s.run.was){ const { last, seen, owed, met, read } = s.hist[c]; s.hist[c] = { ...s.run.was[c], last, seen, owed, met, read }; }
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
  if(a.times && a.met !== s.lastDay) a.times = 0;      /* a new day: a nekudah is counted from the beginning (owing) */
  a.last = s.round; a.met = s.lastDay; played(s);
  return a;
}

/* ---------- when new letters come ----------
 *
 * On his very first day there are two, and nothing is asked. Alef lies in the honey (honey.js), and she says who it is, and
 * then Beis the same way. After that he plays, with just those two. Gimmel and daled come by parcel, each with its own hello:
 * as soon as he has found the ones he has a few times, or the next day. Somebody of three was handed four letters at once
 * until 31 December 2026, and the first he heard of three of them was a question. A few to begin with, and each new one in
 * among the ones he knows, is what helped kindergartners who were behind to learn letter sounds from a computer (Volpe and
 * others, 2011; DuBois, Volpe and Hemphill, 2014: small studies). Whoever is older starts with all four.
 *
 * After that he sets the pace:
 *   - one a day at the most, and that only while he keeps the last ones from one day to the next (KEPT, above): with
 *     `still` others that he is still learning none comes. A pretend child who remembers well gets five a week that way, and
 *     one who doesn't three (Piasta and Wagner's preschoolers got three or four);
 *   - every other day at three if he only plays a little (newDay), and none while he is finding it hard;
 *   - never two in a day, and a parcel he walks away from waits for another day;
 *   - but after STUCK_AFTER days of play one comes anyway. A hard letter must not
 *     hold up the rest, and honey never asks him anything, so a boy
 *     who only likes that would otherwise stay on four for ever;
 *   - except while his answers are mostly wrong, or there is one more than that he is still learning. A boy
 *     tapping anything used to be handed the whole alphabet that way.
 *
 * test/learn.test.mjs plays whole months. */
export const START = AZ.slice(0, 4), START_SET = START.length, FIRST = 2, FOUND = 2;      /* FOUND: this many times each, and the next of the first four may come */
export const STUCK_AFTER = 5;
const atOnce = s => stageOf(s.stage).still;
export const isNew = (hist, c) => card(hist, c).box < SETTLED;
/* the ones he is still learning: new, or he doesn't keep them yet from one day to the next */
export const learning = (hist, set) => set.filter(c => isNew(hist, c) || !keeps(hist, c));
/* Can he be asked to say it himself, before she does? Once he has found it by ear. With a nekudah: once he reads that letter
   with its kometz, and finds that nekudah by ear */
export const canSay = (s, c) => card(s.hist, bare(c)).box >= (c.length > 1 ? SOUND : EAR + 1) && (c.length < 2 || nekOf(c) === "kometz" || card(s.hist, nekOf(c)).box >= EAR + 1);
export const every = s => form(s).how === "easy" ? 1 : stageOf(s.stage).every;

/* How much he plays sets the pace too. A day he plays counts one, a day he plays a lot
   counts two, and a day he only opened it and wandered off counts nothing. */
export const PLENTY = 20;
export const played = s => { s.did = (s.did | 0) + 1; };
export function newDay(s, day){
  if(s.lastDay === day) return false;
  const away = daysBetween(s.lastDay, day) >= AWAY;
  if(s.lastDay) s.since += s.did == null ? 1 : s.did >= PLENTY ? 2 : s.did > 0 ? 1 : 0;
  if(s.lastDay && s.did) s.nekSince = (s.nekSince | 0) + 1;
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
  const first = mixed.filter(c => START.includes(c));      /* gimmel and daled before veis */
  return soon.filter(c => !s.set.includes(c) && !(s.off || []).includes(c) && !(s.missing || []).includes(c)).concat(first, mixed.filter(c => !first.includes(c)));
}
export const upcoming = s => queue(s)[0] || null;

/* ---------- THE NEKUDOS ----------
 *
 * Kometz comes with the letters themselves (SOUND). Then the others, one at a time, in the order
 * of the cheder, and each under every letter he knows: "Patach Alef, a. Patach Beis, ba." That is
 * how it has always been taught, and it is what the day-school reading teachers who went back to
 * teaching step by step do too: one new sign, with all the letters, read as one piece.
 *
 * So he learns nine signs and not two hundred and forty readings, and it is the SIGN that has the
 * ladder: seen at the top (Meeting it), then only heard, "Patach Beis, ba", then by "ba" alone,
 * then among the ones that look like it. The letter under question is always one he knows well.
 * What stands next to it is the same letter with another nekudah, another letter with the same one,
 * and one that is both, so whatever he takes instead says which of the two he mixed up. */
export const NEK = NEKUDOS.map(n => n.id);
/* The ones he has, in the order they came. `s.neks` is without the kometz, which comes by itself */
export const neksOf = s => ["kometz", ...(s.neks || [])];
/* Signs that look alike, and signs that sound alike: how much so is a matter of where one is from, so by ear alone they are never up together */
const NEK_ALIKE = { kometz: ["patach"], patach: ["kometz"], tzeirei: ["segol", "sheva"], segol: ["tzeirei", "kubutz"], sheva: ["tzeirei", "chirik"], cholam: ["chirik", "shuruk"], chirik: ["cholam", "sheva"], kubutz: ["segol"], shuruk: ["cholam"] };
const NEK_SOUND = [["kubutz", "shuruk"], ["tzeirei", "cholam"], ["sheva", "segol"], ["sheva", "chirik"]];
export const looksLike = (a, b) => NEK_ALIKE[a].includes(b) || NEK_ALIKE[b].includes(a);
export const soundsLike = (a, b) => a !== b && NEK_SOUND.some(p => p.includes(a) && p.includes(b));
/* would two readings sound the same, or as good as? */
export const sameSound = (a, b) => { const x = bare(a), y = bare(b), m = nekOf(a), n = nekOf(b); return a !== b && (x === y || sameReading(x, y)) && (m === n || soundsLike(m, n)); };

/* The nekudah to read a letter with when nothing is being asked, for the n-th time: the newest every other time, and
   the ones before it in between */
export const turnOf = (s, n) => { const have = neksOf(s); return n % 2 ? have[(n >> 1) % have.length] : have[have.length - 1]; };
/* letters that are solid enough to put any nekudah under */
export const ready = s => s.set.filter(c => !ENDS.includes(c) && card(s.hist, c).box >= SOUND);
const pickFrom = (list, rnd) => list[Math.floor(rnd() * list.length)];
/* Is this question about a nekudah? Every other one while one is new, one in three after that, and none while he is tired.

   And every other one until the nekudah he is learning now has come up DAILY times that day, in whichever game he plays. Half of
   those are about that one; in the other half it stands there as a wrong one, so always taking the newest gains nobody anything.
   In ten minutes of bubbles he is asked some ninety things, and it came up often enough by itself. On the tank, where most of the
   time goes into driving and the mitzvah, nine of his answers count, and one of them was about it. So a child who only ever wants
   the tank needed 154 days for all nine, where the bubbles take 56: now it is 125, and 65 instead of 85 for one who plays everything.
   Nobody gets the next one before he knows the last. A slow child's last letters come one to three days later for it, and his last
   nekudah a week to ten days sooner; with three questions out of four about a nekudah it held up the letters for a month
   (node tools/pretend.mjs likes, forget; 1 January 2027) */
export const DAILY = 4;
const owing = s => { const id = (s.neks || [])[(s.neks || []).length - 1], a = s.hist[id] || {}; return !!id && !knowsNek(s, id) && (a.met === s.lastDay ? a.times | 0 : 0) < DAILY; };
function nekTurn(s, rnd){
  if(!(s.neks || []).length || tired(s) || s.sounds === false || ready(s).length < 3) return false;
  return rnd() < (owing(s) || s.neks.some(id => isNew(s.hist, id)) ? .5 : .34);
}
/* "Which one is ba?": { ch: the reading, sound: true for the whole of it and "only" for how it reads, group }.
   `same`: all of them the one letter, each with another nekudah (the siddur) */
export function reading(s, last = null, rnd = Math.random, { id = null, letters = ready(s), most = null, same = false } = {}){
  const have = neksOf(s), box = x => card(s.hist, x).box;
  if(!id){      /* the newest most of all, and otherwise whichever has waited longest */
    const newest = have[have.length - 1], rest = have.slice(0, -1).sort((a, b) => overdue(s.hist, b, s.round) - overdue(s.hist, a, s.round));
    id = rnd() < (isNew(s.hist, newest) ? .75 : owing(s) ? .5 : .4) ? newest : rest[0];
  }
  const known = letters.filter(c => takes(c, id)), was = last && bare(last), free = known.filter(c => c !== was && !clash(c, was)), open = free.length ? free : known;
  /* mostly a letter he hasn't read with this one yet, so that in the end he has read every letter with every nekudah */
  const unread = open.filter(c => !((s.lit || {})[id] || "").includes(c)), ch = pickFrom(unread.length && rnd() < .6 ? unread : open, rnd), c = withNek(ch, id);
  const b = box(id), n = most || (b < 1 ? 2 : room(s)), only = byReading(s, id), sound = only ? "only" : true;
  /* The other signs. While this one is new, the ones that don't look like it if there are any, and once he tells it apart more often
     the ones that do. And before the rest those that are owed (see rivals): the newest stood under her letter nearly only when it
     was the answer, and so always taking the newest got a pretend child four or five nekudos he couldn't read */
  const signed = x => x && takes(ch, x) && withNek(ch, x), owed = x => (s.hist[x] || {}).owed || 0, cost = x => (looksLike(id, x) ? b >= APART ? -LOOKS : 200 : 0) - owed(x);
  const signs = shuffle(have.filter(x => x !== id && signed(x)), rnd).sort((x, y) => cost(x) - cost(y));
  const other = shuffle(known.filter(x => x !== ch && !clash(x, ch) && !(b < APART && (alike(ch, x) || sameReading(ch, x)))), rnd), group = [c];
  const add = x => { if(x && group.length < n && !group.includes(x) && !group.some(g => clash(g, x)) && !group.some(g => (only || bare(g) !== bare(x)) && sameSound(g, x))) group.push(x); };      /* two that sound the same are never up together. The one letter with a kubutz and a shuruk may be, while she says which nekudah */
  if(same){ for(const x of signs) if(group.length < Math.max(2, Math.min(3, n)) && signed(x) && !(only && group.some(g => sameSound(g, signed(x))))) group.push(signed(x)); return { ch: c, sound, group }; }
  /* The same letter with another sign: with two to choose from this is the question. With more, now and then that letter with a
     third one as well, and otherwise other letters, and what those wear is drawn by lot from what is up already. Until 30 December
     2026 they wore the right sign. Then the right one was always the one that was like both of the others, and a child who tapped
     that was right 93 times in 100 without listening, and was given all nine */
  add(signed(signs[0])); if(n > 2 && rnd() < THIRD) add(signed(signs[1]));
  const worn = () => shuffle([...new Set(group.map(nekOf))], rnd), dress = (x, id) => takes(x, id) && withNek(x, id);
  if(group.length === n - 2 && other[0]) for(const x of worn()) add(dress(other[0], x));      /* two letters and two signs, each with each */
  for(const x of other) add(dress(x, worn()[0]));
  add(signed(signs[1])); for(const x of other) add(withNek(x, id));
  return { ch: c, sound, group };
}
/* Does she ask for it by how it reads alone ("ba"), without the name of the nekudah? From SOUND on, and at the top every other time */
const byReading = (s, id) => { const { box, right, wrong } = card(s.hist, id); return box >= SOUND && (box < APART || (right + wrong) % 2 === 1); };
/* He answered one. The sign goes up or down as a letter does. If he took another letter with the very same sign, he
   knows the sign, and it is the letter that goes back. */
function answerNek(s, c, ok, n, tapped){
  if(n < 2) return helped(s, c);
  if(tired(s)) return resting(s, c, ok);
  const id = nekOf(c), was = card(s.hist, id).box, only = byReading(s, id);
  if(!ok && tapped && tapped.length > 1 && nekOf(tapped) === id && bare(tapped) !== bare(c)){ touched(s.hist, id).last = s.round; return answer(s, bare(c), false, n, bare(tapped)); }
  if(!ok && tapped && tapped.length > 1 && nekOf(tapped) !== id) mistook(s, nekOf(tapped));
  const again = !!s.lastDay && (s.hist[id] || {}).met === s.lastDay; firstToday(s, id, ok, n); s.hist[id].times = again ? (s.hist[id].times | 0) + 1 : 1;      /* how often today */
  const half = ok && was >= EAR && n <= 2 && !(s.hist[id] || {}).half, a = grade(s.hist, id, ok, s.round, 2, half ? 0 : 1);
  a.half = half ? 1 : 0;
  if(ok && was >= EAR && s.lastDay && a.on !== s.lastDay){ a.on = s.lastDay; a.days = (a.days | 0) + 1; }
  if(was < KNOWN && a.box >= KNOWN && s.lastDay && (a.days < DAYS_TO_KNOW || !keeps(s.hist, id))) a.box = KNOWN - 1;
  if(only) a.lately = [...(a.lately || []), ok ? n : -n].slice(-READS.last);      /* right or not, and out of how many: see reads() */
  if(ok && was >= EAR){ const l = s.lit || (s.lit = {}); if(!(l[id] || "").includes(bare(c))) l[id] = (l[id] || "") + bare(c); }      /* which letters he has read it with */
  played(s); s.recent = (s.recent || []).concat(ok ? 1 : 0).slice(-LATELY);
  return a;
}
/* The nekudah that comes next, or null: `s.readable` are the ones she has recorded with every letter */
export const nextNek = s => NEK.find(id => id !== "kometz" && (s.readable || []).includes(id) && !(s.neks || []).includes(id) && !(s.nekOff || []).includes(id)) || null;
/* ---------- when the next nekudah comes ----------
 *
 * When this child is ready for it, whatever his age and however many days it has been:
 *   - the first one after the kometz when he knows enough letters well (LETTERS_FIRST): by ear, and with
 *     their kometz, right again and again. Fewer when it is all going easily. His age only sets how many;
 *   - each one after that when he KNOWS the one before it: right again and again, among the ones that look like
 *     it, and on three different days, which is the top of its ladder; and when he READS it, by itself: out of
 *     his last ten answers when she said only "ba", see reads();
 *   - never while one he had before has slipped, while it is all hard for him, or while too many letters are new;
 *   - after NEK_STUCK days with the same one it is enough that he reads it nearly half of the time without luck, and
 *     after twice as many that he finds it when she names it: the next one may look nothing like the ones he mixes
 *     up. Not even then if he doesn't know it by its name;
 *   - and while one is new it counts as two new letters, so that fewer of those come with it.
 * A grown-up can bring one at any time, or take one out.
 *
 * Until 30 December 2026 the next came as soon as he had found the last one three times by ear. Playing it through
 * with pretend children (test/nekudos.test.mjs) showed what that did: one who needs more time was given three new
 * ones in ten days, and knew the first of them one time in three. Then it went by the ladder alone. That was right for
 * most, but one who mixes up the signs climbed it by their names ("Patach Beis, ba"), and could read the last one
 * by itself only half the time when the next one came. So it looks at the reading as well. */
export const LETTERS_FIRST = { 3: [16, 12], 4: [14, 10], 5: [10, 8] }, NEK_STUCK = 30;      /* the second number: when it is easy for him */
export const lettersFirst = s => (LETTERS_FIRST[s.stage] || LETTERS_FIRST[3])[form(s).how === "easy" ? 1 : 0];
export const lettersKnown = s => s.set.filter(c => card(s.hist, c).box >= APART && keeps(s.hist, c)).length;
const newNek = s => (s.neks || []).some(id => isNew(s.hist, id));
/* How well does he read it by itself? Out of his last ten answers when she said only "ba". 1 is always and 0 is no better than
   luck: with two to choose from half of them come out right without knowing anything, with four a quarter. Six in a row are
   enough for one who has hardly ever missed it. One who has could do that by luck, so he is asked ten times */
export const READS = { last: 10, few: 6, misses: 2, sure: .75, half: .4 };
export function reads(s, id){
  const l = (s.hist[id] || {}).lately; if(!l) return 1;      /* saved before this was kept: the ladder alone */
  if(l.length < (card(s.hist, id).wrong <= READS.misses ? READS.few : READS.last)) return 0; let got = 0, of = 0; for(const x of l){ const luck = 1 / Math.abs(x); got += (x > 0) - luck; of += 1 - luck; } return Math.max(0, got / of);
}
const knowsNek = (s, id) => {
  const { box } = card(s.hist, id), well = reads(s, id), long = s.nekSince | 0;
  return box >= KNOWN && well >= READS.sure || box >= SOUND && (long >= NEK_STUCK && well >= READS.half || long >= NEK_STUCK * 2);
};
/* What it is still waiting for: more "letters", the one "before" it, one that has "slipped". "" when it is time */
export function nekWaits(s){
  const have = s.neks || [], last = have[have.length - 1];
  return lettersKnown(s) < lettersFirst(s) ? "letters" : last && !knowsNek(s, last) ? "before" : have.some(id => id !== last && card(s.hist, id).box < SOUND) ? "slipped" : "";
}
const askedNek = s => (s.nekSoon || []).find(id => !(s.neks || []).includes(id));
export function nekArrival(s, anyDay = false){
  const asked = askedNek(s), next = asked || nextNek(s); if(!next || s.sounds === false || s.kometz === false || doneToday(s) && !anyDay) return null;      /* the kometz is always the first */
  if(asked) return ready(s).length >= 3 ? next : null;
  if(s.auto === false || tooMuch(s) || learning(s.hist, s.set).length >= atOnce(s) || tiredToday(s) || s.since < every(s) && !anyDay) return null;
  return nekWaits(s) ? null : next;
}
/* The kometz mostly says who it is in the siddur. Somebody who knows several letters and still hasn't been there the next day gets it by
   parcel, the way the other nekudos come: he may love the tank and nothing else, and he should learn to read too */
export const kometzDue = s => s.kometz === false && s.sounds !== false && s.since > 0 && !doneToday(s) && !tiredToday(s) && several(s);
/* What is in the parcel today, if there is one: a letter a grown-up asked for, then a nekudah when it is time for one, or else the next letter */
export const newcomer = s => { const c = arrival(s); return c && (s.soon || []).includes(c) ? c : nekArrival(s) || (kometzDue(s) ? "kometz" : c); };
export function joinNek(s, id){
  if(id === "kometz") s.kometz = true;
  if(!neksOf(s).includes(id)) (s.neks || (s.neks = [])).push(id);
  s.nekSoon = (s.nekSoon || []).filter(x => x !== id); s.since = s.nekSince = 0; touched(s.hist, id).met = s.lastDay;
}

/* The letters he starts with: FIRST of them for a little one, or all of START. Any a grown-up asked for still come by parcel. */
export function begin(s, many = START_SET){
  const least = s.auto === false || (s.off || []).length ? 2 : many;      /* fewer, if a grown-up took some out */
  const next = () => START.concat(queue(s)).find(c => !little(c) && !s.set.includes(c) && !(s.off || []).includes(c) && !(s.soon || []).includes(c));
  while(s.set.length < least && next()) s.set.push(next());
  return s;
}

/* Nobody has ever told him about any of his letters. Then it is Honey first: there she says who each of them is, and asks nothing */
export const newborn = s => s.set.length > 0 && s.set.every(c => !card(s.hist, c).seen);

/* The letter that should arrive right now, or null. `since` is how many new days he
   has played on since the last one came. */
const doneToday = s => !!s.parcelDay && s.parcelDay === s.lastDay;
const opening = (s, next) => s.set.length < START_SET && START.includes(next);      /* he is still on his way to the first four */
export function arrival(s, anyDay = false){
  const next = upcoming(s);
  if(!next || (doneToday(s) && !anyDay)) return null;
  if((s.soon || []).includes(next)) return next;
  if(s.auto === false) return null;
  if(tooMuch(s) || tiredToday(s)) return null;
  if(opening(s, next)) return s.since > 0 || s.set.every(c => card(s.hist, c).right >= FOUND) ? next : null;
  if(s.since >= STUCK_AFTER) return next;
  return s.since >= every(s) && learning(s.hist, s.set).length + (newNek(s) ? 2 : 0) < atOnce(s) ? next : null;
}
/* Not another one yet, however long it has been. Never for a boy who is hardly ever asked. */
const tooMuch = s => form(s).how === "hard" || form(s).how !== "new" && learning(s.hist, s.set).length > atOnce(s);

export const tiredToday = s => !!s.tiredOn && s.tiredOn === s.lastDay;

/* It has arrived: his from now on. */
export function join(s, c){
  if(!s.set.includes(c)) s.set.push(c);
  s.soon = (s.soon || []).filter(x => x !== c);
  s.since = 0;
  touched(s.hist, c).met = s.lastDay;
}

const list = a => a.length < 2 ? a.join("") : a.slice(0, -1).join(", ") + " and " + a[a.length - 1];
const days = n => n === 1 ? "1 more day of play" : n + " more days of play";

/* When the next one comes, in words, for the grown-up. */
export function plan(s){
  const next = upcoming(s);
  if(!next) return !s.small || az.every(c => s.set.includes(c)) ? "Every letter is in play." : "The Alef-Beis is in play. The others come as each letter they belong to is known.";
  const it = spell(next);
  const sign = !(s.soon || []).includes(next) && (nekArrival(s, true) || (kometzDue(s) ? "kometz" : null));
  if(sign && arrival(s, true)) return it + " comes after " + nekName(sign) + ", which is next.";
  if(arrival(s)) return it + " will be waiting the next time a game is opened.";
  if(arrival(s, true)) return it + " comes the next day of play.";
  if(s.auto === false) return "Switched off, so " + spell(next) + " only comes if you bring it.";
  if(tiredToday(s)) return it + " waits for another day, because today was enough.";
  const busy = learning(s.hist, s.set).map(spell).concat((s.neks || []).filter(id => isNew(s.hist, id)).map(nekName)), late = days(STUCK_AFTER - s.since);
  if(form(s).how === "hard") return it + " is waiting, because it is hard just now. It comes when it gets easier.";
  const still = it + " is waiting, because these are still being learned: " + list(busy) + ". It comes when one of those is known by ear, and still known on the next two days";
  if(tooMuch(s)) return still + ".";
  if(opening(s, next)) return it + " comes as soon as " + list(s.set.map(spell)) + " have each been found a few times, or else the next day of play.";
  if(learning(s.hist, s.set).length + (newNek(s) ? 2 : 0) >= atOnce(s)) return still + ", or after " + late + ".";
  const left = every(s) - s.since;
  return it + " comes after " + days(left) + (left > 1 ? ", or sooner with a lot of play." : ".");
}

/* ---------- has he got there? ----------
 * The road has two ends: every letter is his, and later every nekudah as well. That night, under the tree, it is a siyum (sleep() in
 * app.js), once for the letters and once for the nekudos. `s.siyum` has the ones there have been. */
/* One that ends a word, or has a dot, and hasn't come because the letter it belongs to isn't known well enough just now. Nothing is upcoming
   then, and until 1 January 2027 the siyum could be four days before his last letter */
const awaited = s => !!s.small && az.some(c => !s.set.includes(c) && !(s.off || []).includes(c) && !(s.missing || []).includes(c));
export function siyum(s){
  const been = s.siyum || []; if(!been.includes("letters")) return AZ.every(c => s.set.includes(c)) && !upcoming(s) && !awaited(s) && s.set.every(c => his(s.hist, c)) ? "letters" : "";
  const signs = s.neks || []; return !been.includes("nekudos") && signs.length === NEK.length - 1 && signs.every(id => his(s.hist, id)) && knowsNek(s, signs[signs.length - 1]) ? "nekudos" : "";
}
/* Where he is on the way, from the alef to the last nekudah, for the grown-up */
export function road(s){
  const all = AZ.concat(s.small === false ? [] : az).filter(c => s.set.includes(c) || !(s.off || []).includes(c)), sure = s.set.filter(c => his(s.hist, c)).length, neks = neksOf(s).filter(id => id !== "kometz" || s.kometz), own = neks.filter(id => id === "kometz" ? s.set.some(c => card(s.hist, c).box >= APART) : his(s.hist, id)).length;
  const come = (n, m, what) => (n < m ? `${n} of the ${m} ${what} ${n === 1 ? "has" : "have"} come so far` : `All ${m} ${what} have come`), many = (n, m) => n === m && n > 1 ? "all of them are" : n ? n + (n > 1 ? " are" : " is") : "none is";
  /* in the first days there can't be one yet: then it says so, and not that he knows none */
  return come(s.set.length, all.length, "letters") + (sure ? ", and " + many(sure, s.set.length) + " still known from one day to the next. " : ". It takes a few days to see which of them stay. ") +
    (neks.length > 1 ? come(neks.length, NEK.length, "nekudos") + ", and " + many(own, neks.length) + " known." : `The nekudos begin with the kometz, and the others come once ${lettersFirst(s)} letters are known well.`) +
    /* both siyumim: this is the end of it, and a grown-up wants to know what now */
    ((s.siyum || []).includes("nekudos") ? " That is the whole road, from the first alef to the last nekudah. The games keep going over it, so that it stays. What comes next is reading every letter with every nekudah: that is the game for ages 5 to 6, at the top of this page." : "");
}

/* The same for the nekudos: how he is with each he has, and when the next one comes */
export const nekName = id => NEKUDOS.find(n => n.id === id).name.replace(/ \(.*/, "");
export function nekPlan(s){
  const next = askedNek(s) || nextNek(s); if(!next) return "";
  const it = nekName(next), last = (s.neks || []).slice(-1)[0], why = nekWaits(s), n = lettersFirst(s);
  if(s.sounds === false) return "The other nekudos wait while \u201CWith a kometz too\u201D is off.";
  if(askedNek(s) && ready(s).length < 3) return it + " comes as soon as three letters are known with a kometz.";
  if(nekArrival(s)) return it + " will be waiting the next time a game is opened.";
  if(nekArrival(s, true)) return it + " comes the next day of play.";
  if(s.auto === false) return "Switched off, so " + it + " only comes if you tap it.";
  if(tiredToday(s)) return it + " waits for another day, because today was enough.";
  if(form(s).how === "hard") return it + " is next. It waits, because it is hard just now.";
  if(why === "letters") return `${it} is next. It comes when ${n} letters are known well. So far: ${lettersKnown(s)}.`;
  if(why === "before") return `${it} is next. It comes when ${nekName(last)} is known: right again and again by how it reads, on three different days.`;
  if(why === "slipped") return `${it} is next. It waits while ${list((s.neks || []).filter(id => id !== last && card(s.hist, id).box < SOUND).map(nekName))} ${(s.neks || []).filter(id => id !== last && card(s.hist, id).box < SOUND).length > 1 ? "are" : "is"} gone over again.`;
  return it + " is next. It comes when fewer letters are still being learned.";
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
    : lately + (f.how === "easy" ? "That is easy" + (more ? ", so a new letter can come every day, as long as the last ones are still known the next day." : ".")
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
   knowing, and if it is one he keeps missing, half of everything goes wrong.
   `today`: one he doesn't keep yet, and hasn't been asked for today, has its turn like a new one: that is when it shows. */
const REST_NEW = 3;
export function pick(hist, set, round, avoid, rnd, today = ""){
  rnd = rnd || Math.random;
  let pool = set.filter(c => c !== avoid && !clash(c, avoid));
  if(!pool.length) pool = set.filter(c => c !== avoid);
  if(!pool.length) pool = set;
  if(!pool.length) return null;

  const first = c => !!today && !keeps(hist, c) && (hist[keyOf(c)] || {}).met !== today;
  const fresh = pool.filter(c => isNew(hist, c) || first(c)), known = pool.filter(c => !fresh.includes(c));
  const rested = fresh.filter(c => first(c) || overdue(hist, c, round) >= 0 && round - card(hist, c).last >= REST_NEW);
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
export function grade(hist, c, ok, round, cost = 1, gain = 1){ c = keyOf(c);
  var a = hist[c] || (hist[c] = blank());
  a.seen = (a.seen|0) + 1;
  if(ok){ a.right = (a.right|0) + 1; a.box = Math.min(TOP_BOX, (a.box|0) + gain); }
  else  { a.wrong = (a.wrong|0) + 1; a.box = Math.max(0, (a.box|0) - cost); }
  a.last = round;
  return a;
}

/* Something he simply played with rather than was tested on still counts as a look. */
export function touched(hist, c){ c = keyOf(c);
  var a = hist[c] || (hist[c] = blank());
  a.seen = (a.seen|0) + 1;
  return a;
}
