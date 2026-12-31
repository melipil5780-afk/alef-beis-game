/* Mum's voice. Every word the child hears is a real recording — nothing synthetic. */
import { CLIPS, pick as pickOne } from "./clips.js";
import { SOUNDS_AS, ALEF_BEIS, idOf, wordOf, nekOf, withNek, takes } from "./letters.js";
import { PARTS } from "./parts.js";

import { context, tapped } from "./sfx.js";

/* Two ways to play a clip, because of the iPhone.
 *
 * Safari on a phone or tablet only lets an <audio> element make a sound if that
 * very element was started by a finished tap. Touching down does not count, and
 * nor does "the next word in her sentence". So on every visit after the first,
 * most of what she says would have been silently refused. An audio context is
 * unlocked once, by any tap at all, and after that every clip plays, instantly.
 *
 * So clips are decoded into the context the sound effects already use, and the
 * <audio> element is kept only for the moment before a clip has been decoded.
 */
const cache = new Map();          /* name -> <audio>, the fallback */
const decoded = new Map();        /* name -> AudioBuffer, or null while it loads */
let busy = false;
let playing = null;               /* { name, stop } for whatever is sounding */

export function clip(name){
  let a = cache.get(name);
  if(!a){ a = new Audio("clips/" + name + ".mp3"); a.preload = "auto"; cache.set(name, a); }
  return a;
}

const Off = window.OfflineAudioContext || window.webkitOfflineAudioContext, READS = !!(Off && window.fetch), SOUNDS = READS && !!(window.AudioContext || window.webkitAudioContext);
/* What she is about to say is read in at once. What she may say later (warm) goes three at a time, and whatever is wanted
   sooner goes in front: all sixty together, with an <audio> for each of them, held an iPhone up for half a second at a
   time, just as the letters of the title were coming down and when he pressed play (31 December 2026). */
const later = []; let reading = 0;
function decode(name, whenever = false){
  if(!READS) return;
  if(decoded.has(name)){ const i = whenever ? -1 : later.indexOf(name); if(i >= 0){ later.splice(i, 1); read(name); } return; }
  decoded.set(name, null);
  if(whenever){ later.push(name); more(); } else read(name);
}
function more(){ while(reading < 3 && later.length){ reading++; read(later.shift()).then(() => { reading--; more(); }); } }
function read(name){
  return fetch("clips/" + name + ".mp3")
    .then(r => { if(!r.ok) throw 0; return r.arrayBuffer(); })
    .then(b => new Off(1, 1, 44100).decodeAudioData(b))
    .then(buf => { decoded.set(name, buf); })
    .catch(() => { decoded.delete(name); });          /* try again another time */
}

/* Waits for one that is on its way, but not for long. Nothing, if it didn't come */
async function arrives(name, ms){ const t = performance.now(); while(decoded.get(name) === null && performance.now() - t < ms) await wait(15); return decoded.get(name) || null; }

/* Have these in memory before they are wanted. The opening line comes with the very first
   tap: read beforehand, it goes through the same player as the music and starts at once. */
export const ready = (...names) => names.filter(Boolean).forEach(n => decode(n));

/* Called on every finished tap, anywhere. Cheap once things are running. */
let primed = false;
/* Speech, so it should be heard even with the iPhone's ringer switched to silent. Asking
   is enough when the game has the page to itself. Inside somebody else's page, as on the
   link, Safari quietly ignores it (it goes by whether the frame may use a microphone) and
   the switch then mutes everything but <audio>. So there an <audio> of nothing plays round
   and round while he is here, and that makes the whole page count as playing sound. */
let hum = null;
function outLoud(){
  const s = navigator.audioSession;
  try { if(s) s.type = "playback"; } catch {}
  if(!/^Apple/.test(navigator.vendor || "") || (s && s.type === "playback")) return;
  if(!hum){
    const n = 8000, b = new Uint8Array(44 + n).fill(128), v = new DataView(b.buffer);
    [["RIFF", 0], ["WAVEfmt ", 8], ["data", 36]].forEach(([t, at]) => [...t].forEach((c, i) => { b[at + i] = c.charCodeAt(0); }));
    v.setUint32(4, 36 + n, true); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
    v.setUint32(24, 8000, true); v.setUint32(28, 8000, true); v.setUint16(32, 1, true); v.setUint16(34, 8, true); v.setUint32(40, n, true);
    hum = document.createElement("audio"); hum.loop = true;
    hum.src = "data:audio/wav;base64," + btoa(String.fromCharCode(...b));
  }
  if(hum.paused) hum.play().catch(() => {});
}
document.addEventListener("visibilitychange", () => { if(document.hidden && hum) hum.pause(); });
function unlock(){
  outLoud();
  tapped();
  if(primed) return;
  primed = true;
  for(const a of cache.values()){ try { a.load(); } catch {} }
}
for(const e of ["touchend", "click", "keydown"])
  document.addEventListener(e, unlock, { capture: true, passive: true });

export function isBusy(){ return busy; }
/* How far she is into this recording, in seconds. Null when it is not what is sounding. */
export const into = name => playing && playing.name === name ? playing.at() : null;
/* Is any sound of hers coming out at this moment? */
export const talking = () => busy || !!playing;
/* May what he touches be answered at once? Yes if she is quiet, or only at "Where is the...".
   Never in the middle of a name; but once the name is out, its sound gives way if he has
   already gone on to another one, the same as behind the doors. */
export const mayStop = () => !talking() || (playing ? /^prompt-(can|where)/.test(playing.name) || /^kometz-/.test(playing.name) && !playing.name.endsWith(LATE) && playing.at() * 1000 >= enough(playing.name) : /^letter-/.test(ended.name));

/* Stop talking, at once. A child's finger always wins over a recording that is
   still playing: nothing he touches should sit there doing nothing because she
   is mid-sentence. */
export function hush(){ turn++; busy = false; stopClip(); }

/* Just the clip that is sounding. say() uses this between its own lines; hush()
   also ends the sentence. They used to be one function, so pressing Home cut off
   one word and then she carried on with the next one over the menu. */
function stopClip(){ const p = playing; playing = null; if(p) p.stop(); }

/* What is really in a recording. Every clip has its own bit of quiet at each end and its
   own loudness, whichever day she made it, so "B ... b" came out with a different gap each
   time and "leaf" was half as loud as the cheer after it. Read once, in seconds:
   where her voice starts and ends, and how much to turn it up or down. */
const LEVEL = .22;
/* A phone's speaker hardly plays anything low, and "mmm", "B" and "moon" are mostly low.
   So most of how loud a clip counts as is what is left of it above about 500 Hz. */
const facts = new Map();
function about(name){
  if(facts.has(name)) return facts.get(name);
  const buf = decoded.get(name); if(!buf) return null;
  const d = buf.getChannelData(0), n = Math.round(buf.sampleRate / 100), loud = [], thin = [], k = 1 / (1 + 2 * Math.PI * 500 / buf.sampleRate); let peak = 0, hi = 0, was = 0, hi2 = 0, was2 = 0;
  for(let i = 0; i + n <= d.length; i += n){ let s = 0, h = 0; for(let j = i; j < i + n; j++){ const x = d[j]; s += x * x; const v = Math.abs(x); if(v > peak) peak = v;
    hi = k * (hi + x - was); was = x; hi2 = k * (hi2 + hi - was2); was2 = hi; h += hi2 * hi2; } loud.push(Math.sqrt(s / n)); thin.push(Math.sqrt(h / n)); }
  const most = l => [...l].sort((a, b) => b - a)[Math.floor(l.length * .05)] || 0;
  const top = most(loud), heard = top ** .3 * (most(thin) * 1.7) ** .7, floor = top * .04;
  const first = loud.findIndex(v => v > floor); let last = loud.length - 1; while(last > first && loud[last] <= floor) last--;
  const f = top && first >= 0
    ? { from: Math.max(0, first / 100 - .03), to: Math.min(buf.duration, (last + 1) / 100 + .08), gain: Math.max(.35, Math.min(LEVEL / heard, 5, .30 / top, .97 / peak)) }
    : { from: 0, to: buf.duration, gain: 1 };
  facts.set(name, f); return f;
}

const LATE = "#read";      /* on the end of a name: only the reading, from inside "Kometz Beis, bo" */
export function play(asked){
  return new Promise(res => {
    stopClip();
    if(document.hidden) return res();            /* never from a hidden tab */
    const name = asked.replace(LATE, ""), skip = asked === name ? 0 : Math.max(0, PARTS[name.replace("kometz-", "")][1] - .06);
    let t = 0, over = false, halt = () => {};
    const me = { name: asked, at: () => 0, stop(){ if(over) return; over = true; clearTimeout(t); halt(); if(playing === me) playing = null; res(); }, end(){ if(!over) ended = { name: asked, at: performance.now() }; me.stop(); } };
    playing = me;

    decode(name);
    const c = context(); let buf = decoded.get(name);
    const go = () => {
      const src = c.createBufferSource(), g = c.createGain();
      const { from: first, to, gain } = about(name), from = Math.max(first, skip);
      src.buffer = buf; g.gain.value = gain; src.connect(g); g.connect(c.destination);
      src.onended = me.end;
      /* a few milliseconds of fade, or being cut short makes a click */
      halt = () => { try { const now = c.currentTime;
        g.gain.setValueAtTime(gain, now); g.gain.linearRampToValueAtTime(0, now + .02); src.stop(now + .03); } catch {} };
      src.start(0, from, to - from);
      const t0 = c.currentTime; me.at = () => from + c.currentTime - t0;
      t = setTimeout(me.stop, (to - from) * 1000 + 700);
    };
    if(c && buf && c.state === "running") return go();
    /* just back from a call, or his very first tap: it is on its way, and an <audio> would
       be refused, so she waits for it a moment rather than say nothing */
    if(c && buf) return void Promise.race([c.resume().catch(() => {}), wait(500)]).then(() => { if(over) return; if(c.state === "running") go(); else element(); });
    /* it is still being read in: a moment, and it is here. An iPhone refuses the <audio> unless he has lifted his finger that very
       moment, so the first time in a day she stood at the pushka and said nothing. On a slow line it may take longer, and then she is late rather than silent */
    if(c && c.state === "running" && buf === null) return void arrives(name, 4000).then(b => { if(over) return; buf = b; if(b && c.state === "running") go(); else element(); });
    element();
    function element(){
    const a = clip(name);
    a.onended = me.end;
    halt = () => { a.onended = null; try { a.pause(); a.currentTime = 0; } catch {} };
    try { a.currentTime = skip; } catch {}
    me.at = () => a.currentTime;
    const p = a.play();
    if(p && p.catch) p.catch(me.stop);
    t = setTimeout(me.stop, 9000);
    }
  });
}

export const wait = ms => new Promise(r => setTimeout(r, ms));

/* Say several things in a row, with a breath between. */
/* Returns true if she got to the end, false if his finger cut her off. Anything
   that happens *after* a line must check, or an interrupted sentence will carry
   on and move the screen out from under him. That bug cost an afternoon. */
export async function say(...names){
  busy = true;
  const mine = ++turn;
  try {
    const lines = names.filter(Boolean); ready(...lines.filter(x => typeof x === "string").map(x => x.replace(LATE, "")));      /* all of it, from the start: when it is the second one's turn it is there */
    /* straight after something else she said, she takes the same breath as between two
       lines. Not when he has just touched something: that is answered at once */
    const since = performance.now() - ended.at, rest = ended.name ? breath(ended.name, lines.find(x => typeof x === "string") || "") - since : 0;
    if(rest > 20 && performance.now() - finger > 250){ await wait(rest); if(turn !== mine) return false; }
    for(const [i, n] of lines.entries()){
      if(typeof n === "function"){ n(); continue; }          /* something to do as she gets to that word */
      const next = lines.slice(i + 1).find(x => typeof x === "string");
      await play(n);
      /* nobody heard it if he is out of the app: that is not a question asked */
      if(turn !== mine || document.hidden) return false;
      if(next) await wait(breath(n, next));
      if(turn !== mine) return false;
    }
    return turn === mine;
  } finally { if(turn === mine) busy = false; }
}
let turn = 0;
let ended = { name: "", at: 0 }, finger = 0;       /* the last line she got to the end of, and his last touch */
document.addEventListener("pointerdown", () => { finger = performance.now(); }, { capture: true, passive: true });
/* The quiet between two of her lines, on top of the tenth of a second or so left on the
   clips themselves. A name and its sound belong together; a new thought gets longer. */
const breath = (a, b) => /^prompt-(can|where)/.test(a) || /^nekudah-/.test(a) && /^letter-/.test(b) ? 110 : /^word-/.test(a) && /^english-/.test(b) ? 260 : /^cheer-/.test(a) || /^cheer-/.test(b) ? 300 : 230;

/* She asks for a letter: by its name, or once he is learning its sound, by its name and
   then its sound. Never the bare sound: "Where is the... ah?" is not what an A is called.

   `heard` is called once enough of the letter has been said to answer it. It used to be
   when she had finished, so a boy quick enough to pop it while she was still saying
   "nnnn" got nothing for knowing. `named` is called as she begins to say it: that is when a
   letter he needs to see comes into view, so he sees it and hears it together. Resolves
   true if she got to the end. */
const ENOUGH = 600;          /* near the end of the name. A tap before that was on its way before he heard it */
/* The same for each recording, in milliseconds. "Kometz Beis, bo" begins with a word that is the same
   for all of them, and so do "Final Mem" and "Final Nun": 600 there was before he could know which. */
export function enough(name = ""){
  const id = name.replace(/^\w+?-/, "");
  if(/^kometz-/.test(name) && PARTS[id]) return Math.min(PARTS[id][0] * 1000 + ENOUGH, PARTS[id][1] * 1000);
  return /^letter-final-/.test(name) ? 850 : ENOUGH;
}
export function question(c, sound, heard, named = () => {}){
  let mine = 0;
  const lines = called(c, sound), knows = ms => () => setTimeout(() => { if(turn === mine && !document.hidden) heard(); }, ms);
  /* "Patach Beis, ba": after the nekudah and the letter's name he can know which one */
  const line = lines.length === 3 ? say(ask(), named, lines[0], knows(ENOUGH), lines[1], lines[2]) : say(ask(), named, knows(c.length > 1 && sound === ONLY ? 350 : enough(lines[0] || "")), ...lines);
  mine = turn;
  return line;
}

/* Fire and forget — used for the little labels that must not block play. */
export function blurt(name){ if(name){ turn++; busy = false; play(name); } }

/* A letter he touches while nothing is being asked says who it is, but never on top of her:
   drummed on, they used to cut each other off and he heard "b", "d", "b" and no names.
   False if she was talking; then it only wobbles. */
export function label(c){ if(!free()) return false; blurt(nameClip(c)); return true; }

/* She has something to say next. Until she does, what he touches makes no more words: a boy
   who never stopped tapping kept her saying names, and the next question never came. */
let kept = 0;
export const keep = (ms = 500) => { kept = performance.now() + ms; };
const free = () => !talking() && performance.now() >= kept;

/* Waits for her to finish, but not for ever. The sentence she is in she may always finish: a whole question takes more
   than four seconds, and when he turned the tablet round it was asked again on top of its own last syllable */
export async function done(ms = 2500){ const t = performance.now(), mine = turn; while(talking() && performance.now() - t < (turn === mine ? 9000 : ms)){ keep(200); await wait(60); } }
/* Says it as soon as she has finished what she is saying, if he is still here. */
export async function next(here, ...names){ await done(); return here() && say(...names); }

/* Things to tell him, one after another, when his finger is quicker than her voice. */
export function makeLine(){
  let jobs = [], going = null;
  const go = async () => { while(jobs.length) try { await jobs.shift().f(); } catch(e){ console.error(e); } going = null; };      /* one that goes wrong must not silence the rest */
  return {
    add(f, key){ if(!jobs.some(j => key && j.key === key)) jobs.push({ f, key }); return going || (going = go()); },
    only(f){ jobs = []; return this.add(f); },
    waiting: () => jobs.length, busy: () => !!going, clear(){ jobs = []; }
  };
}

/* Every one of these is null when she has not recorded it, and say() steps over nothing. */
export const letterClip = c => has("letter-" + idOf(c));
/* "Kometz Beis, bo": the nekudah, the letter, and the two together. Never a bare sound. */
export const kometzClip = c => has("kometz-" + idOf(c));
/* The other nekudos are put together out of three of hers: "Patach" ... "Beis" ... "ba". */
export const nekClip = id => has("nekudah-" + id);
/* A reading alone, "ba". For a kometz that is the end of the long recording: play() begins there. A nekudah that sounds the same as another one is read with that one's. */
export const readClip = c => { const id = nekOf(c); return id === "kometz" ? PARTS[idOf(c)] && kometzClip(c) && kometzClip(c) + LATE : has((SOUNDS_AS[id] || id) + "-" + idOf(c)); };
/* the whole of it, or nothing at all if any of it is missing */
export const spoken = c => { const id = nekOf(c); if(id === "kometz") return [kometzClip(c)].filter(Boolean); const all = [nekClip(id), letterClip(c), readClip(c)]; return all.every(Boolean) ? all : []; };
/* May this nekudah be taught? Only once every reading of it is recorded, and its name */
export const readable = id => ALEF_BEIS.every(l => !takes(l.ch, id) || spoken(withNek(l.ch, id)).length > 0);
/* what a thing says when he only touches it: its name, or how it reads if it has a nekudah */
export const nameClip = c => c.length > 1 ? readClip(c) : letterClip(c);
export const wordClip   = c => { const w = wordOf(c); return w && has("word-" + w[0]); };
/* and what it means, for a child who doesn't know the word */
export const englishClip = c => { const w = wordOf(c); return w && has("english-" + w[0]); };
export const recorded = c => !!letterClip(c);

/* "Now you say it!" Null until she has recorded it, and then nobody is asked to */
export const yoursClip = () => has("prompt-yousayit");
/* What is heard for a letter: its name, or its name with a kometz once that is being learned. For one with a nekudah it is
   the whole of it ("Patach Beis, ba"), or with ONLY just how it reads ("ba") */
export const ONLY = "only";
export const called = (c, kometz) => c.length > 1 ? kometz === ONLY ? [readClip(c)] : spoken(c) : [kometz && kometzClip(c) || letterClip(c)];
/* These letters and readings are coming: whatever may be said of them, in memory before it is wanted */
export const readyFor = cs => ready(...cs.filter(Boolean).flatMap(c => [...called(c, c.length > 1), nameClip(c)]).map(n => n && n.replace(LATE, "")));
/* its word, and the English after it while the letter is still new */
export const wordLines = (c, english) => { const w = c.length < 2 && wordClip(c); return w ? [w, english && englishClip(c)].filter(Boolean) : []; };

/* Found, in every game: what it is called, then its word, and then how well that went.
   `onName` and `onWord` are for the eyes: the letter hops as she names it, and its picture
   comes on the word itself. `onRead`, when he is to hear it read with its kometz as well: that
   comes straight after the name, in place of the word. */
export const found = (c, kometz, cheer, words, onName = () => {}, onWord = () => {}, onRead = null) => {
  const read = onRead && kometzClip(c);
  return say(onName, ...called(c, c.length > 1 || kometz), ...(read ? [onRead, read] : words ? [onWord, ...words] : []), cheer);
};

/* Sound tied to the finger.
 * Endless Alphabet's one great idea: while the child is moving the letter, the
 * letter keeps speaking. Rather than looping a clip into a machine-gun, this
 * re-triggers it every time the finger has travelled far enough — so the sound
 * is caused by his own movement, which is the whole point.
 */
export function dragVoice(name, perPx = 170, minGap = 420){
  let travel = 0, last = 0, px = null, py = null;
  return {
    start(x, y){ px = x; py = y; travel = 0; last = Date.now(); if(free()) blurt(name); },
    move(x, y){
      if(px === null){ px = x; py = y; return; }
      travel += Math.hypot(x - px, y - py); px = x; py = y;
      const now = Date.now();
      if(travel >= perPx && now - last >= minGap && free()){ travel = 0; last = now; blurt(name); }
    },
    stop(){ px = py = null; }
  };
}

export function warm(set, neks = []){
  /* Everything she has actually recorded, from the generated manifest, rather
     than a list written out by hand here — that list went stale the moment a
     new clip was added, and the failure was silent. */
  const names = [].concat(CLIPS.react, CLIPS.cheer, CLIPS.retry, CLIPS.prompt,
                          []);
  for(const c of set) names.push(letterClip(c), kometzClip(c), wordClip(c), englishClip(c), ...neks.filter(id => id !== "kometz" && takes(c, id)).map(id => readClip(withNek(c, id))));
  for(const id of ["kometz", ...neks]) names.push(nekClip(id));
  for(const n of names) if(n){ decode(n, true); if(!SOUNDS) clip(n); }      /* an <audio> for each only where nothing else can play */
}

/* Praise. Every recording but one names what he DID ("You found it!").
 * "Clever boy!" is praise of the child rather than the act, which the evidence
 * says builds less persistence. It is off unless a grown-up asks for it. */
const PERSON = "cheer-6";
/* "You kept going." and "That was a tricky one." are for when it was, and he did. */
const EFFORT = ["cheer-16", "cheer-17"];
/* Every one of them comes round before any comes again, so he never hears the same praise
   twice running. */
const bags = {};
function fromBag(key, list){
  if(!list.length) return null;
  let left = (bags[key] || []).filter(n => list.includes(n));
  if(!left.length) left = list.filter(n => n !== bags[key + "/last"] || list.length < 2);
  const n = pickOne(left); bags[key] = left.filter(x => x !== n); bags[key + "/last"] = n;
  return n;
}
/* "You looked carefully." and "Well spotted!" say what we want him to do, so they are only
   said when he did it. */
const CAREFUL = ["cheer-11", "cheer-12"];
/* She says something nice when it tells him something: that he has got better at it. And more
   while it is new or hard for him, when a three-year-old needs it from outside, fading as he
   gets to know the letter and finding it is the fun of it. Said every time it stops meaning
   anything, and it held up the game: his letter, its word and the sparkle are there whatever
   she says. `how` is from ask.js:
     "now"      with this one he knows the letter: always, and it tells him so
     "hard"     he missed this one last time and knows it now: always
     "up"       he has just gone up a step with it: always
     "waited"   he listened first: now and then, and it may be for looking carefully
     ""         now and then
     "helped"   she had shown him which one: nothing. It used to be always, so a boy who tapped
                everything till one worked was praised every time, and one who listened one
                time in three
   Nothing comes back when there is nothing to say. */
let quiet = 0, gap = 1;
export const OFTEN = [[1, 2], [2, 4], [4, 6]];      /* one in how many: new or hard for him, getting there, knows it */
export function cheer(allowPerson, how = "", need = 1){
  if(how === "helped") return null;
  const [least, most] = OFTEN[need];
  if(how === "now" && has("grow-now")){ quiet = 0; return "grow-now"; }
  if(how !== "hard" && how !== "up" && how !== "now" && ++quiet < Math.min(gap, most)) return null;
  quiet = 0; gap = least + Math.floor(Math.random() * (most - least + 1));
  const effort = CLIPS.cheer.filter(n => EFFORT.includes(n)), careful = CLIPS.cheer.filter(n => CAREFUL.includes(n));
  if(how === "hard" && effort.length && Math.random() < 0.6) return fromBag("effort", effort);
  if(how === "waited" && careful.length && Math.random() < 0.4) return fromBag("careful", careful);
  if(allowPerson && Math.random() < 0.25) return PERSON;
  const action = CLIPS.cheer.filter(n => n !== PERSON && !EFFORT.includes(n) && !CAREFUL.includes(n));
  return fromBag("cheer", action) || pickOne(CLIPS.cheer);
}

export const retry = () => pickOne(CLIPS.retry);

const ASKS = ["prompt-canyoufind","prompt-whereis"];
export const ask = () => ASKS[Math.floor(Math.random() * ASKS.length)];

/* ---------- the half-second ones ----------
 *
 * These play the instant he touches anything at all, right or wrong, letter or
 * empty water. A thing that answers every touch is the whole difference between
 * a toy and a worksheet, and it is what the game was missing.
 *
 * Two rules keep it from becoming noise: never the same one twice running, and
 * never on top of something she is in the middle of saying — a reaction must
 * not talk over the letter he just asked for. */
let lastReact = null, reactedAt = -9999;

/* What fits what he touched. They used to come out of one bag, so a balloon could say
   "Shhh..." or "Ready?", and an empty bubble "You got it!" while she was asking for a
   letter, which told him he was right. The rest of the recordings belong to one moment
   each ("Here it comes!" is the train) and are only ever played there. Never "Aah!":
   to somebody learning letters, that is the sound of one. */
const FITS = {
  pop:    ["pop", "wow", "haha", "ooh"],                  /* an empty bubble, a balloon */
  air:    ["haha", "ooh", "wow"],                         /* between the bubbles. Not "Splash!": they float outside 770 now */
  tickle: ["haha", "silly", "boing"],                     /* a letter, the sun, a door he shuts */
  pour:   ["more", "wow", "ooh"],
  poured: ["wow", "lookatthat", "ooh"],                   /* the last of the cake, sprinkles */
};
const AGAIN = 2200;                    /* patting the air is not a conversation, and she has a letter to ask for */

/* For a touch that is just a touch. Skipped while she is talking, so the game
   never shouts over itself. */
export function reactIfQuiet(what){
  if(!free() || performance.now() - reactedAt < AGAIN) return false;      /* a blurted letter counts too: "D" was being cut off by "ooh" */
  const all = FITS[what].map(n => has("react-" + n)).filter(Boolean), n = pickOne(all.filter(n => n !== lastReact)) || all[0];
  if(!n) return false;                 /* none recorded yet: stay silent */
  lastReact = n; reactedAt = performance.now();
  play(n);
  return true;
}

/* A clip by name, but only if she has recorded it; otherwise nothing, and
   say() steps over nothing. */
export const has = n => (Object.values(CLIPS).some(v => Array.isArray(v) && v.includes(n)) ? n : null);
