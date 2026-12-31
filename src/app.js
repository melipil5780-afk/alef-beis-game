import * as V from "./voice.js";
import * as S from "./sfx.js";
import * as Tune from "./music.js";
import * as L from "./learn.js";
import { ready as fontsReady } from "./glyph.js";
import { makePop }    from "./pop.js";
import { makeTrain }  from "./train.js";
import { makeHoney }  from "./honey.js";
import { makeBlast }  from "./blast.js";
import { friend, jiggle, sign, HUES } from "./art.js";
import { idOf, withNek } from "./letters.js";
import { makeDeep }   from "./deep.js";
import { makeStage, real } from "./stage.js";
import { rideFor, meadow, bedtime } from "./land.js";
import * as P         from "./path.js";
import * as Year      from "./year.js";
import { opening }    from "./open.js";
import { makeArrive } from "./arrive.js";
import * as R         from "./rows.js";
import { makeTank }   from "./tank.js";
import { makeTown }   from "./town.js";
import { makeLate }   from "./late.js";
import { chart }      from "./chart.js";

const $ = sel => document.querySelector(sel);
/* Who is playing. Three games in one, each with its own progress: `small` for three and four, the meadow; `big` for
   five and six, the Mitzvah Tank and the town; `late` for somebody older who is learning to read it now. */
const KEY = "alef-beis/v1", WHO = "alef-beis/who", VERSIONS = ["small", "big", "late"], keyOf = who => who === "small" ? KEY : KEY + "/" + who;
const kept = k => { try { return localStorage.getItem(k); } catch { return null; } }, started = who => { try { return !!JSON.parse(kept(keyOf(who)) || "{}").started; } catch { return false; } };

const blank = () => ({
    set: [],                  /* the letters he has. Every one of them came by parcel */
    soon: [],                 /* ones a grown-up asked for: they come next */
    off: [],                  /* ones a grown-up took out by hand: they stay out */
    auto: true,               /* new letters come by themselves */
    recent: [],               /* his last twenty answers, right or not */
    parcelDay: "",            /* the last day a parcel came, opened or not */
    clean: true,              /* saved since 22 December 2026: see below */
    since: 0,                 /* days of play since the last one came: see newDay in learn.js */
    nekSince: 0,              /* and since the last nekudah */
    did: 0,                   /* letters he has played with today */
    stage: 3,                 /* how old he is — see STAGES in learn.js */
    small: true,              /* the ones that come after too: veis after beis, the final mem after the mem */
    sounds: true,             /* ask with a kometz too, once he knows the name */
    missing: [],              /* not recorded yet: they wait until she has said them */
    praise: false,     /* "Clever boy!" — praise of him rather than of what he did */
    sayWord: true,
    sayIt: true,              /* "Now you say it!", and a quiet moment for him */
    still: false,
    flat: false,              /* plain drawings instead of 3D */
    sfx: true,
    music: true,              /* the tune on the opening page and in the meadow */
    hist: {},                 /* how he is with each of them, the nekudos too: learn.js */
    neks: [],                 /* the nekudos he has besides the kometz, in the order they came */
    nekSoon: [], nekOff: [],  /* the same as soon and off, for the nekudos */
    lit: {},                  /* which letters he has read with each */
    readable: [],             /* the ones she has recorded with every letter: not saved, see below */
    round: 0,
    read: [],                 /* the lessons done, by somebody learning it late: lessons.js */
    town: R.fresh(),          /* every letter with every nekudah, for five and six and for somebody learning it late: rows.js */
    path: P.fresh(),          /* where he is on it, what he likes best, and how tall his tree is: path.js */
    choose: 2,                /* places he chooses between: 2, 3 or all four */
    minutes: P.USUAL,         /* of playing in a day, then the letters go to sleep. 0: they never do */
    lastDay: "",              /* so a new day counts once, not once per tap */
    firstOfSession: true,
    started: false
  });
let pack = () => {}, land = null;          /* pack takes the meadow down when he goes into a game */

const app = {
  $,
  current: "start",
  reduced: window.matchMedia && window.matchMedia("(prefers-reduced-motion:reduce)").matches,
  who: "small",
  state: blank(),
  save(){
    try { localStorage.setItem(keyOf(app.who), JSON.stringify(app.state)); } catch {}
  },
  show(which){
    if(!["home", "town", "tank", "late", "who"].includes(which)) app.last = which;
    if(app.current === "town" && which !== "town") town.leave();
    app.current = which;
    Tune.want(which === "home" || which === "town");
    for(const el of document.querySelectorAll(".screen")) el.hidden = (el.dataset.screen !== which);
    pack(); land = null;
    if(which === "home") path();
  }
};

/* ---------- the path ----------
 * What stands on it today: path.js has the rules, land.js draws it. */
const host = $("#scHome"), tiles = [...host.querySelectorAll("[data-game]")], pal = $("#pal"), night = $("#night");
let openFrom = 0, settleBy = 0;      /* until when a tap on the path chooses nothing */
let arriving = null,          /* he has just come from a game: { walk, seen: the places that were there before } */
    every = false;            /* all of them and no bedtime, whatever the settings say: for the tests */
const today = () => { const d = new Date(); return [d.getFullYear(), d.getMonth() + 1, d.getDate()].join("-"); };      /* his day, not Greenwich's: toISOString() started tomorrow at suppertime */
const asleep = () => !every && P.over(app.state.path, app.state.minutes);
let arrived = 0;
/* his train, for the simple pictures: with 3D it is a real one (land.js) */
const CART = `<svg class="cart" viewBox="0 0 220 100" aria-hidden="true"><path d="M96 78h30" stroke="#3b352e" stroke-width="6"/><rect x="6" y="52" width="92" height="28" rx="6" fill="#f6b93b"/><rect x="6" y="52" width="92" height="9" rx="4.5" fill="#ffd77f"/><rect x="118" y="76" width="92" height="8" rx="4" fill="#3b352e"/><rect x="150" y="42" width="56" height="35" rx="15" fill="#2f86c9"/><rect x="122" y="22" width="42" height="56" rx="6" fill="#2f86c9"/><rect x="130" y="31" width="25" height="20" rx="5" fill="#dff3fc"/><rect x="116" y="12" width="54" height="12" rx="6" fill="#3b352e"/><path d="M185 42V24" stroke="#3b352e" stroke-width="11"/><path d="M177 22h16" stroke="#f3cd62" stroke-width="7" stroke-linecap="round"/><path d="M174 43v33" stroke="#f3cd62" stroke-width="4"/>${[[28, 12], [76, 12], [134, 13], [166, 13], [195, 11]].map(([x, r]) => `<circle cx="${x}" cy="${97 - r}" r="${r}" fill="#3b352e"/><circle cx="${x}" cy="${97 - r}" r="${r * .55}" fill="#f3cd62"/>`).join("")}</svg>`;
function path(){
  const s = app.state, p = s.path, came = arriving, letters = s.set.length ? s.set : ["א"]; arriving = null;
  if(P.morning(p, today())) app.save();
  const dark = asleep(), all = every || s.choose >= P.GAMES.length, { places, back } = P.offer(p, all ? P.GAMES.length : s.choose), split = !dark && !all;
  host.classList.toggle("night", dark); night.hidden = !dark; pal.hidden = !split; Tune.want(!dark);
  if(split) host.dataset.places = places.length; else delete host.dataset.places;
  for(const t of tiles){ const g = t.dataset.game, n = places.indexOf(g);
    t.hidden = dark || n < 0 && g !== back; t.style.order = split ? n < 0 ? 9 : n : "";
    if(split) t.dataset.slot = n < 0 ? "back" : n; else delete t.dataset.slot;
    t.classList.toggle("born", !!(split && came && came.seen && !came.seen.includes(g))); }
  decorate(split, back, came);
  if(dark) return sleep(p, letters, came);
  /* he may still be tapping away at the game he was in: he sees where he is before a tap chooses for him */
  const ride = came && came.walk && split && !app.reduced, past = P.passed(p), took = !ride ? 0 : app.state.flat ? 1.4 : rideFor(past.length);
  openFrom = came && came.walk ? performance.now() + (ride ? took * 1000 - 350 : 700) : 0; settleBy = openFrom && openFrom + 1600;      /* with no ride (all four places, or less movement) too */
  /* the newest letter he has walks with him, and the others are at home in the places */
  const with_ = letters[letters.length - 1]; if(split){ pal.innerHTML = CART + friend(with_, HUES[letters.length % HUES.length]); pal.classList.toggle("ride", !!(came && came.walk) && !app.reduced); }
  const rest = letters.filter(c => c !== with_), at = p.step * 2 % Math.max(1, rest.length), others = all ? letters : rest.length ? [...rest.slice(at), ...rest.slice(0, at)] : letters;
  pack = real(app, "home", host, land = meadow(host, others, app.last, split ? { yom, late: P.late(p, s.minutes), tree: P.tall(p.tree), walk: !!ride, past, view: P.view(p), seed: p.step + p.tree, born: tiles.filter(t => t.classList.contains("born")).map(t => t.dataset.game), ducks: !!(came && came.walk) && Math.random() < .3 } : {}));
  clearTimeout(arrived); host.classList.toggle("riding", !!ride); host.style.setProperty("--ride", took - .2 + "s");
  if(ride){ chugs(took / .24 | 0, 120, 230); arrived = setTimeout(() => host.classList.remove("riding"), took * 1000 + 100); }
}
/* What the Jewish calendar has standing beside the path (year.js). Somebody who touches one hears what it is, or the
   greeting, and once a day she gives the greeting by herself. Until she has recorded them they only jump. */
const deck = $("#deck"), WORDS = { candles: "word-ner", fruittree: "word-etz" }; let yom = null, looking = null;      /* looking: a grown-up is having a look at one of them, from the settings */
function decorate(split, back, came){
  yom = split ? looking || Year.season(new Date()) : null; deck.innerHTML = ""; host.classList.toggle("back", !!back); if(!yom) return;
  for(const t of yom.things){ const b = document.createElement("button"); b.type = "button"; b.className = "deco"; b.dataset.thing = t; b.setAttribute("aria-label", Year.CALLED[t] || t); b.innerHTML = `<img src="art/things/${t}.webp" alt="" draggable="false">`;
    const says = [V.has(WORDS[t] || "word-" + t), V.has(yom.clip)].filter(Boolean); let n = 0;
    b.addEventListener("pointerdown", e => { e.preventDefault(); if(leaping) return; b.at = performance.now(); b.classList.remove("hop"); void b.offsetWidth; b.classList.add("hop"); S.toy(t); if(says.length && !V.talking()) V.say(says[n++ % says.length]); }); deck.append(b); }
  const s = app.state, here = yom; if(s.greeted === today() || looking || came && came.walk || !V.has(yom.clip)) return;
  s.greeted = today(); app.save(); V.wait(400).then(() => V.next(() => app.current === "home" && yom === here, here.clip));
}
/* any of them, whatever the day is */
app.yomtov = id => { looking = id ? Year.look(id) : null; app.show("home"); };
app.grows = () => land && land.grows ? land.grows() : [];      /* where the trees are: for the checks */
/* The end of the path. The tree grows, one after another they shut their eyes, and she says
   "All done!": here, and nowhere else. */
const MOST = 7;
function sleep(p, letters, came){
  const was = P.tall(p.tree), grew = P.grow(p), tree = P.tall(p.tree), beds = night.querySelector(".beds"), fresh = !!(came && came.walk) && !app.reduced; if(grew) app.save();
  beds.innerHTML = ""; night.style.setProperty("--tree", grew ? was : tree); requestAnimationFrame(() => night.style.setProperty("--tree", tree));
  letters.slice(-MOST).forEach((c, i) => {
    const b = document.createElement("button"); b.type = "button"; b.className = "sleeper"; b.setAttribute("aria-label", "Letter " + c); b.innerHTML = friend(c, HUES[(i * 2 + 1) % HUES.length]);
    const f = b.firstChild, shut = on => f.classList.toggle("asleep", on); let nap = setTimeout(() => shut(true), fresh ? 1700 + i * 420 : 0);
    b.addEventListener("pointerdown", e => { e.preventDefault(); clearTimeout(nap); shut(false); b.hopped = performance.now(); if(host.classList.contains("real") === false) jiggle(f, app.reduced); V.label(c); nap = setTimeout(() => shut(true), 2200); });
    beds.appendChild(b);
  });
  pack = real(app, "home", host, bedtime(host, { tree, was: grew ? was : tree, fresh }));
  if(came){ const here = beds.firstChild; V.wait(fresh ? 1500 : 500).then(() => V.next(() => app.current === "home" && beds.firstChild === here, "prompt-alldone")); }
}
/* A game has come to the end of a round, and she has finished what she was saying. */
app.roundOver = game => {
  const s = app.state, all = P.GAMES.length, seen = P.offer(s.path, s.choose);
  P.finished(s.path, game, s.choose); app.save();
  const go = () => { arriving = { walk: true, seen: s.choose < all ? [...seen.places, seen.back] : null }; home(); if(!app.reduced) iris(innerWidth / 2, innerHeight / 2); };
  if(app.reduced) return go();
  const here = playing; iris(innerWidth / 2, innerHeight / 2, true); setTimeout(() => { if(playing === here && app.current === game) go(); else document.querySelector(".iris")?.remove(); }, 230);
};
pal.addEventListener("pointerdown", e => { e.preventDefault(); const c = pal.textContent.trim(), r = pal.getBoundingClientRect(); land && land.hop && land.hop(); if(!host.classList.contains("real")) jiggle(pal.querySelector(".friend"), app.reduced); if(e.clientX > r.right + 4) S.toot(); else S.hop(); V.label(c); });      /* the engine toots, and he hears whose train it is */

/* His letters from the very beginning. The switches stay as they are. */
function startOver(raw){
  try { localStorage.setItem(keyOf(app.who) + "/before", raw); } catch {}
  Object.assign(app.state, { hist: {}, set: [], soon: [], off: [], recent: [], since: 0, nekSince: 0, did: 0, round: 0, lastDay: "", parcelDay: "", tiredOn: "", forgive: true, rest: null, run: null, neks: [], nekSoon: [], nekOff: [], lit: {}, town: R.fresh(), read: [] });
  L.begin(app.state);
}

function wake(who){
app.who = who; for(const k of Object.keys(app.state)) delete app.state[k]; Object.assign(app.state, blank(), who === "small" ? {} : { stage: 5, choose: 4, minutes: who === "late" ? 0 : 15 });
try {
  const raw = localStorage.getItem(keyOf(who));
  if(raw){
    const p = JSON.parse(raw) || {};
    const s = app.state;
    s.hist = (p.hist && typeof p.hist === "object") ? p.hist : {};
    if(Array.isArray(p.set)) s.set = p.set.filter(c => L.LETTERS.includes(c));
    if(Array.isArray(p.off)) s.off = p.off;
    if(Array.isArray(p.soon)) s.soon = p.soon.filter(c => L.LETTERS.includes(c));
    if(Array.isArray(p.recent)) s.recent = p.recent;
    for(const k of ["neks", "nekSoon", "nekOff"]) if(Array.isArray(p[k])) s[k] = p[k].filter(id => id !== "kometz" && L.NEK.includes(id));
    s.lit = p.lit && typeof p.lit === "object" ? p.lit : {};
    s.auto = p.auto !== false;
    if(!p.recent){                       /* saved before the levels: any he has never met come by parcel */
      s.set = s.set.filter(c => L.card(s.hist, c).seen);
      if(p.bring) s.soon = [L.upcoming(s)].filter(Boolean);
    }
    s.since = (p.since == null ? p.days : p.since) | 0; s.nekSince = p.nekSince | 0;
    s.stage = [3,4,5].includes(p.stage | 0) ? (p.stage | 0) : 3;
    s.sounds = p.sounds !== false;
    s.small = p.small !== false;
    s.praise = !!p.praise;
    s.sayWord = p.sayWord !== false; s.sayIt = p.sayIt !== false;
    s.still = !!p.still;
    s.flat = !!p.flat;
    s.sfx = p.sfx !== false;
    s.music = p.music !== false;
    s.round = p.round | 0;
    s.did = p.did == null ? null : p.did | 0;
    s.lastDay = p.lastDay || "";
    s.parcelDay = p.parcelDay || "";
    s.tiredOn = p.tiredOn || ""; s.fresh = p.fresh | 0; s.forgive = p.forgive !== false; s.rest = p.rest ? { calm: p.rest.calm | 0 } : null;
    s.path = P.load(p.path);
    s.choose = P.CHOICES.includes(p.choose) ? p.choose : 2; s.minutes = P.minutes(p);
    s.started = !!p.started; s.greeted = p.greeted || ""; s.glad = p.glad || ""; s.town = R.load(p.town); s.read = Array.isArray(p.read) ? p.read.filter(x => typeof x === "string") : [];
    /* Everything before then was a grown-up trying it out, and she asked for it to start
       from the beginning. Once, and the old progress is put aside, not thrown away. */
    if(p.lastDay && !p.clean) startOver(raw);
  }
} catch {}
app.state.missing = L.LETTERS.filter(c => !V.recorded(c));
app.state.readable = L.NEK.filter(id => id !== "kometz" && V.readable(id));      /* a nekudah waits for its whole row */
app.state.neks = app.state.neks.filter(id => app.state.readable.includes(id));
L.begin(app.state);
app.save();
}
/* whoever it was the last time. Before there was a choice, there was only the one for three and four */
wake(VERSIONS.includes(kept(WHO)) ? kept(WHO) : "small");
/* Days he has played, not games: four games in one sitting is still one day. */
function countToday(){
  if(L.newDay(app.state, today())){ sitting = false; app.save(); }
}

/* A new letter is his from now on, in every game. */
app.join = c => {
  if(L.NEK.includes(c)) L.joinNek(app.state, c); else L.join(app.state, c);
  app.save();
  warm();
};
/* her clips for his letters, and for the one after, so its parcel is never silent */
const warm = () => app.who === "late" ? V.ready("letter-alef") : V.warm(app.state.set.concat(L.upcoming(app.state) || []), [...(app.state.neks || []), L.nextNek(app.state)].filter(Boolean));

S.enable(app.state.sfx);
Tune.enable(app.state.music);
/* both ready before he opens a game. A device that can't do it just gets the drawings */
const solid = () => { if(!app.state.flat){ makeDeep(); setTimeout(makeStage, 60); } };
solid();

const games = {
  pop:    makePop(app),
  train:  makeTrain(app),
  honey:  makeHoney(app),
  blast:  makeBlast(app),
  tank:   makeTank(app)
};
const town = makeTown(app), late = makeLate(app);
const parcel = games.arrive = makeArrive(app);
let playing = null, sitting = false;

function open(which){
  V.hush();                       /* his tap wins over anything still playing */
  if(playing && games[playing]) games[playing].leave();
  playing = which;
  countToday();                   /* on a home screen it can stay open for days */
  /* He starts with one he knows well: once, when he sits down to play. Rounds are short, and
     an easy one at the start of each would be one question in four that teaches him nothing. */
  if(!sitting) app.state.firstOfSession = true;
  sitting = true;
  const start = () => { playing = which; games[which].enter(); };
  const newcomer = app.who === "small" ? L.newcomer(app.state) : null;      /* a nekudah when it is time for one, or else a letter. In the town they come to him another way */
  if(!newcomer) return start();
  /* one parcel a day at most, whether he opens it or goes home: he came to play */
  app.state.parcelDay = app.state.lastDay; app.save();
  playing = "arrive";
  parcel.enter(newcomer, () => { parcel.leave(); start(); });
}
/* He wanders off, or a phone call arrives, and the tab goes to the background.
   Stop everything that moves or speaks until he comes back. */
document.addEventListener("visibilitychange", () => {
  const g = playing && games[playing];
  if(document.hidden){ V.hush(); sitting = false; }
  /* it was left lying on the path overnight: good morning */
  if(!document.hidden && app.current === "home" && app.state.path.day !== today()) app.show("home");
  if(!document.hidden && app.current === "town" && P.morning(app.state.path, today())){ app.save(); town.again(); }
  if(!g) return;
  if(document.hidden) g.freeze && g.freeze();
  else g.thaw && g.thaw();
});
/* His minutes. Only while he is in a game, with the screen on, and somebody has touched it lately. */
const NOBODY = 45000; let ticked = performance.now(), touched = ticked, unsaved = 0;
document.addEventListener("pointerdown", () => { touched = performance.now(); }, { capture: true, passive: true });
setInterval(() => {
  const t = performance.now(), ms = Math.min(2000, t - ticked); ticked = t;      /* a tablet that was asleep has not been played on */
  if(!playing || every || document.hidden || !panel.hidden || t - touched > NOBODY) return;
  P.spend(app.state.path, ms); if(++unsaved >= 5){ unsaved = 0; app.save(); }
}, 1000);
function home(){
  V.hush();
  if(playing && games[playing]) games[playing].leave();
  const was = playing || app.current; playing = null;
  if(app.who === "late") return late.enter();
  if(app.who === "big" && ["tank", "town"].includes(was) && !asleep()) return town.enter();
  app.show("home");
}
/* the page each of them begins on */
function front(){
  if(playing && games[playing]){ V.hush(); games[playing].leave(); } playing = null;
  if(app.who === "late") return late.enter();
  if(app.who === "big" && !asleep()) return town.enter();
  arriving = { walk: false }; app.show("home");
}
app.front = front; app.wake = wake; app.countToday = countToday;
/* The tank drives off down a street, and comes back to the town. There is a park as well: the meadow with its four games */
app.trip = (row, r) => { V.hush(); town.leave(); countToday(); sitting = true; playing = "tank"; games.tank.enter(row); if(!app.reduced && r) iris(r.left + r.width / 2, r.top + r.height / 2); };
app.tripOver = came => {
  const go = () => { games.tank.leave(); playing = null; app.save(); if(asleep()){ arriving = { walk: true, seen: null }; app.show("home"); } else town.enter(came); if(!app.reduced) iris(innerWidth / 2, innerHeight / 2); };
  if(app.reduced) return go(); iris(innerWidth / 2, innerHeight / 2, true); setTimeout(() => { if(playing === "tank" && app.current === "tank") go(); else document.querySelector(".iris")?.remove(); }, 230);
};
app.park = () => { V.hush(); arriving = { walk: false }; app.show("home"); if(!app.reduced) iris(innerWidth * .2, innerHeight * .9); };
$("#toTown").addEventListener("click", () => { if(app.who !== "big" || asleep()) return; V.hush(); S.honk(); town.enter(); if(!app.reduced) iris(40, 40); });
/* Who is playing? In the settings. Three to four, unless a grown-up says something else */
app.choose = who => { if(!VERSIONS.includes(who)) return; app.save(); try { localStorage.setItem(WHO, who); } catch {} wake(who); warm(); S.enable(app.state.sfx); Tune.enable(app.state.music); document.body.dataset.who = who; };
document.body.dataset.who = app.who;
for(const b of document.querySelectorAll("#who [data-who]")) b.addEventListener("click", () => { S.sparkle(); app.choose(b.dataset.who); app.state.started = true; app.save(); front(); if(!app.reduced){ const r = b.getBoundingClientRect(); iris(r.left + r.width / 2, r.top + r.height / 2); } });

/* Into a game through a circle that opens from the place he tapped. The game is
   already there and already listening: this only lies on top, and touches go through it. */
function iris(x, y, shut){
  document.querySelector(".iris")?.remove();
  const i = document.createElement("i"); i.className = shut ? "iris shut" : "iris"; i.style.left = x + "px"; i.style.top = y + "px";
  if(!shut) i.addEventListener("animationend", () => i.remove()); document.body.append(i);
}

/* ---------- home ---------- */
let leaping = 0;
function chugs(n, from, gap){ const here = land; for(let i = 0; i < n; i++) setTimeout(() => { if(app.current === "home" && land === here) S.chug(); }, from + i * gap); }
document.addEventListener("pointerdown", () => { const t = performance.now(); if(t < openFrom) openFrom = Math.min(settleBy, Math.max(openFrom, t + 500)); }, { capture: true, passive: true });
for(const btn of document.querySelectorAll("[data-game]")){
  btn.addEventListener("click", () => {
    if(performance.now() < openFrom) return;
    if(leaping) return;                      /* the sheep is on its way: the first place he tapped wins */
    const game = btn.dataset.game, r = btn.getBoundingClientRect(), here = land;
    const go = () => { leaping = 0; if(app.current !== "home" || here !== land) return; open(game); if(!app.reduced) iris(r.left + r.width / 2, r.top + r.height / 2); };
    const wait = land ? land.leap(game) : 0;
    if(!wait) return go();
    V.hush(); Tune.want(false); if(pal.hidden) S.hop(); else { if(game !== "train") S.toot(); chugs(5, 60, 190); setTimeout(S.hop, wait.hit - 340); }
    setTimeout(() => S.landed(game), wait.hit); leaping = setTimeout(go, wait.all);
  });
  btn.addEventListener("pointerdown", () => btn.classList.add("down"));
  for(const e of ["pointerup", "pointercancel", "pointerleave"]) btn.addEventListener(e, () => btn.classList.remove("down"));
}
/* The way home lies on top of the game. In the middle of quick tapping it is a miss, not a wish */
let busyAt = -1e9, missed = -1e9;      /* missed: when. It is about that one tap, not whichever comes next */
document.addEventListener("pointerdown", e => { const t = performance.now(), way = e.target.closest?.("[data-home]"); if(way) missed = t - busyAt < 500 ? t : -1e9; else if(playing) busyAt = t; }, { capture: true, passive: true });
for(const btn of document.querySelectorAll("[data-home]")){
  btn.addEventListener("click", () => { const slip = performance.now() - missed < 1000; missed = -1e9; if(!slip) home(); });
}

/* ---------- grown-up settings ---------- */
const panel = $("#panel"), letterGrid = $("#letterGrid"), littleGrid = $("#littleGrid"), warn = $("#warn");

/* Green: he has it. Outlined: it is on its way. Tap to add or take out. */
const NEKS = Object.fromEntries(L.NEK.map(id => [id, L.nekName(id)]));
function drawNekudos(){
  const s = app.state, grid = $("#nekGrid"); grid.innerHTML = "";
  for(const id of L.NEK){
    const b = document.createElement("button"), has = L.neksOf(s).includes(id), coming = s.nekSoon.includes(id), can = id === "kometz" || s.readable.includes(id);
    b.type = "button"; b.innerHTML = `<span>${sign(withNek("א", id), true)}</span>${NEKS[id]}`; b.setAttribute("aria-pressed", has ? "true" : "false"); b.classList.toggle("coming", coming); b.disabled = !can || id === "kometz";
    b.setAttribute("aria-label", NEKS[id] + (coming ? ", coming next" : can ? "" : ", not recorded yet"));
    b.addEventListener("click", () => {
      if(has){ s.neks = s.neks.filter(x => x !== id); s.nekOff.push(id); } else if(coming) s.nekSoon = s.nekSoon.filter(x => x !== id); else { s.nekSoon.push(id); s.nekOff = s.nekOff.filter(x => x !== id); s.parcelDay = ""; }
      drawNekudos(); refreshProgress(); app.save(); warm();
    });
    grid.append(b);
  }
  $("#nekNow").textContent = nekNews(s);
}
/* where he is with them, and what the next one waits for */
function nekNews(s){
  const left = L.NEK.filter(id => id !== "kometz" && !s.readable.includes(id)), more = left.length === L.NEK.length - 1 ? "The other nekudos come once you have recorded their rows (npm run record)." : L.nekPlan(s) || (left.length ? `Still to record: ${left.map(id => NEKS[id]).join(", ")}.` : s.neks.length < L.NEK.length - 1 ? "" : s.neks.every(id => L.card(s.hist, id).box >= L.KNOWN) ? "All nine nekudos are known. The town, for ages 5 to 6, takes every letter with every one of them." : "All nine nekudos are in play.");
  const on = s.neks.map(id => `${NEKS[id]}: ${L.LEVELS[L.levelOf(L.card(s.hist, id).box)].name.toLowerCase().replace("with a kometz", "by how it reads")}, read with ${(s.lit[id] || "").length} letters.`);
  return [...on, more].filter(Boolean).join(" ");
}
function drawLetters(){
  drawNekudos();
  const s = app.state;
  letterGrid.innerHTML = littleGrid.innerHTML = ""; $("#unsaid").hidden = !s.missing.length;
  for(const c of L.LETTERS){
    const b = document.createElement("button"), has = s.set.includes(c), coming = s.soon.includes(c);
    b.type = "button";
    b.textContent = c;
    b.setAttribute("aria-pressed", has ? "true" : "false");
    b.classList.toggle("coming", coming);
    if(coming) b.setAttribute("aria-label", L.spell(c) + ", coming next"); else if(L.little(c)) b.setAttribute("aria-label", L.spell(c));
    b.addEventListener("click", () => {
      warn.textContent = "";
      if(has){
        if(s.set.length <= 2){ warn.textContent = "Keep at least two letters."; return; }
        s.set = s.set.filter(x => x !== c);
        s.off.push(c);                    /* and it doesn't creep back by itself */
      } else if(coming) s.soon = s.soon.filter(x => x !== c);
      else { s.soon.push(c); s.parcelDay = ""; s.off = s.off.filter(x => x !== c); }
      drawLetters(); refreshProgress(); app.save();
      warm();
    });
    (L.little(c) ? littleGrid : letterGrid).appendChild(b);
  }
}

/* What he is on with every letter, hardest thing first, and what comes next. */
function refreshProgress(){
  const s = app.state, next = L.upcoming(s);
  $("#report").textContent = L.report(s); $("#together").textContent = L.together(s);
  const chips = cs => cs.map(c => `<i>${c}</i>`).join("");
  $("#ladder").innerHTML = L.LEVELS.map((l, i) => {
    if(!s.sounds && l.from === L.SOUND) return "";
    const on = s.set.filter(c => L.levelOf(L.card(s.hist, c).box) === i);
    return `<li${on.length ? "" : ' class="none"'}><b>${l.name}</b><span>${l.how}</span><div>${chips(on)}</div></li>`;
  }).reverse().join("");
  $("#suggest").hidden = !next;
  if(!next) return;
  $("#suggestTitle").textContent = "Next letter: " + L.spell(next);
  $("#suggestText").textContent = L.plan(s);
  $("#order").innerHTML = chips(L.queue(s));
  $("#suggestBtn").hidden = !!L.arrival(s);
  $("#suggestBtn").textContent = "Bring " + L.spell(next) + " next time";
  $("#suggestBtn").onclick = () => { s.soon = [next, ...s.soon.filter(c => c !== next)]; s.parcelDay = ""; app.save(); drawLetters(); refreshProgress(); };
}

/* Two taps, so a stray one can't do it */
const over = $("#startOver"), OVER = over.textContent;
let sure = 0;
const calm = () => { clearTimeout(sure); sure = 0; over.textContent = OVER; };
over.addEventListener("click", () => {
  if(!sure){ over.textContent = "Tap again to clear the progress"; sure = setTimeout(calm, 5000); return; }
  calm(); startOver(JSON.stringify(app.state)); app.save(); warm();
  drawLetters(); refreshProgress();
  $("#said").textContent = app.who === "small" ? "Done. Starting again with " + app.state.set.join(", ") + "." : "Done. It starts again from the beginning."; fill();
});

$("#ageSeg").addEventListener("click", e => {
  const b = e.target.closest("button[data-stage]");
  if(!b) return;
  app.state.stage = b.dataset.stage | 0;
  for(const x of $("#ageSeg").children) x.setAttribute("aria-pressed", x === b ? "true" : "false");
  app.save(); refreshProgress();
});

function toggle(id, get, set){
  const el = $(id);
  el.addEventListener("click", () => {
    set(!get());
    el.setAttribute("aria-pressed", get() ? "true" : "false");
    app.save();
  });
}
toggle("#swAuto",   () => app.state.auto,    v => { app.state.auto = v; refreshProgress(); });
toggle("#swSmall",  () => app.state.small,   v => { app.state.small = v; refreshProgress(); });
toggle("#swSounds", () => app.state.sounds,  v => { app.state.sounds = v; refreshProgress(); });
toggle("#swStill",  () => app.state.still,   v => app.state.still = v);
toggle("#swFlat",   () => app.state.flat,    v => { app.state.flat = v; solid(); if(app.current === "home") app.show("home"); town.again(); });
toggle("#swSfx",    () => app.state.sfx,     v => { app.state.sfx = v; S.enable(v); });
toggle("#swMusic",  () => app.state.music,   v => { app.state.music = v; Tune.enable(v); });
toggle("#swPraise", () => app.state.praise,  v => app.state.praise = v);
toggle("#swWord",   () => app.state.sayWord, v => app.state.sayWord = v);
toggle("#swSay",    () => app.state.sayIt,   v => app.state.sayIt = v);

/* Held, not tapped. It sits in the corner little hands rest on, and one tap used
   to drop him into a page of settings. A keyboard still opens it directly. */
let holdT = 0, holder = null, elsewhere = -1e9;
/* the path: how many places, how many minutes, and waking them up again */
function drawPath(){
  const s = app.state, p = s.path, names = Object.fromEntries([...$("#opens").children].map(b => [b.dataset.open, b.textContent]));
  for(const [id, v] of [["#chooseSeg", s.choose], ["#minutesSeg", s.minutes]]) for(const b of $(id).children) b.setAttribute("aria-pressed", +b.dataset.n === v ? "true" : "false");
  const now = Year.season(new Date()); $("#yomNow").textContent = now ? `Out today: ${now.name}.` : "Nothing is out today.";
  $("#pathNow").textContent = [p.fav && "The favourite so far: " + names[p.fav] + ".", P.over(p, s.minutes) ? "Today's " + s.minutes + " minutes are up. The letters are asleep until tomorrow." : `Played today: ${Math.floor(p.used / 60)} ${s.minutes ? `of ${s.minutes} minutes` : p.used >= 60 && p.used < 120 ? "minute" : "minutes"}.`, p.tree && `The tree has grown ${p.tree} time${p.tree > 1 ? "s" : ""}: once for every day that got to the end.`].filter(Boolean).join(" ");
  $("#pathAgain").hidden = !P.over(p, s.minutes); $("#pathAgain").textContent = `Wake them up: ${s.minutes} more minutes today`;
}
for(const [id, key] of [["#chooseSeg", "choose"], ["#minutesSeg", "minutes"]]) $(id).addEventListener("click", e => { const b = e.target.closest("button[data-n]"); if(!b) return; app.state[key] = +b.dataset.n; app.save(); drawPath(); if(app.current === "home") app.show("home"); });
$("#pathAgain").addEventListener("click", () => { P.again(app.state.path); app.save(); closePanel(); if(app.current === "home") app.show("home"); });
$("#opens").addEventListener("click", e => { const b = e.target.closest("[data-open]"); if(!b || !app.state.started) return; closePanel(); open(b.dataset.open); });

/* what the calendar brings, any of it, for a grown-up who wants to see */
for(const y of [Year.SHABBOS, ...Year.YEAR]){ const b = document.createElement("button"); b.type = "button"; b.textContent = y.name; b.dataset.yom = y.id; $("#yoms").append(b); }
$("#yoms").addEventListener("click", e => { const b = e.target.closest("[data-yom]"); if(!b || !app.state.started) return; closePanel(); app.yomtov(b.dataset.yom); });

const cog = $("#cog");
/* And by itself. A hand that rests there while the other one plays is not a grown-up holding it */
const busy = e => { if(e.type === "pointermove" ? holder === null || e.pointerId === holder : cog.contains(e.target)) return; elsewhere = performance.now(); letGo(); };
for(const e of ["pointerdown", "pointermove"]) document.addEventListener(e, busy, { capture: true, passive: true });
cog.addEventListener("pointerdown", e => {
  if(performance.now() - elsewhere < 500) return;
  holder = e.pointerId; cog.classList.add("holding");
  holdT = setTimeout(() => { letGo(); openPanel(); }, 800);
});
function letGo(){ clearTimeout(holdT); holder = null; cog.classList.remove("holding"); }
for(const e of ["pointerup", "pointerleave", "pointercancel"]) cog.addEventListener(e, letGo);
cog.addEventListener("contextmenu", e => e.preventDefault());
cog.addEventListener("click", e => {
  if(e.detail === 0) return openPanel();
  $("#hold").hidden = false;
  clearTimeout(cog.t); cog.t = setTimeout(() => { $("#hold").hidden = true; }, 1800);
});
let openedAt = 0;
function openPanel(){
  calm();
  openedAt = Date.now();
  if(app.state.started) home();        /* or the game talks on behind the settings */
  $("#hold").hidden = true;
  $("#said").textContent = "";
  panel.hidden = false;                /* before it is filled: the chart asks how wide it may be */
  fill(); $(".sheet").scrollTop = 0;
}
/* Whose game it is. Another one is there at once, behind the settings, with its own progress */
const WHOSE = { small: "The meadow: one letter at a time, in four little games. It starts with four letters, א בּ ג ד, and the rest come one at a time, in the order of the Alef-Beis.", big: "The Mitzvah Tank: it goes from house to house, and every house is a letter with a nekudah. The four little games are there too, in the park.", late: "Short lessons in words, for somebody older who is learning to read it now." };
$("#whoSeg").addEventListener("click", e => { const b = e.target.closest("[data-who]"); if(!b || b.dataset.who === app.who) return; V.hush(); town.leave(); app.choose(b.dataset.who); app.state.started = true; app.save(); start.hidden = true; front(); fill(); });
/* what the next street is waiting for */
function streetNews(s, open, can){
  const t = s.town, next = can.find(r => !open.includes(r)); if(!next) return can.length < R.ROWS.length ? "" : R.ROWS.every(r => R.whole(t, r)) ? "Every letter with every nekudah has been read. The trips go on, and bring back whatever hasn't come up for a while, so that it stays. Reading words is what comes after this." : "All ten streets are open. When every window is lit, every letter has been read with every nekudah."; const last = open[open.length - 1], name = r => r === R.NAMES ? "the letters" : NEKS[r], n = Math.ceil(R.NEXT_AT * R.lettersOf(last).length);
  return `${NEKS[next]} is next. It opens by itself when ${name(last)} ${last === R.NAMES ? "are" : "is"} known: ${n} windows lit (${R.litOf(t, last)} so far), and ${last === R.NAMES ? "found" : "read"} right nearly every time on three different days (${(t.firm[last] || [0])[0]} so far). Or tap it to open it now.`;
}
/* the town in the settings: the chart, and the streets, which a grown-up can open sooner */
function drawTown(){
  const s = app.state, t = s.town, known = L.NEK.reduce((n, id) => n + R.ownOf(t, id), 0), all = L.NEK.reduce((n, id) => n + R.lettersOf(id).length, 0), lit = L.NEK.reduce((n, id) => n + R.litOf(t, id), 0), open = R.openRows(s), can = R.recorded(s), left = R.ROWS.filter(r => !can.includes(r));
  $("#townNow").textContent = `${R.litOf(t, R.NAMES)} of ${R.lettersOf(R.NAMES).length} letters by name. ${lit} of ${all} read with a nekudah` + (known ? `, and ${known} of them known.` : ".") + (t.trips ? ` ${t.trips} ${t.trips === 1 ? "trip" : "trips"} so far.` : "");
  chart($("#townChart"), t, $("#townChart").clientWidth - 8);
  const grid = $("#streets"); grid.innerHTML = "";
  for(const row of R.ROWS){ const b = document.createElement("button"), on = open.includes(row), name = row === R.NAMES ? "The letters" : NEKS[row]; b.type = "button"; b.dataset.row = row; b.innerHTML = `<span>${row === R.NAMES ? sign("א", true) : sign(withNek("א", row), true)}</span>${name}`; b.setAttribute("aria-pressed", on ? "true" : "false"); b.disabled = !can.includes(row) || on;
    b.setAttribute("aria-label", name + (on ? ", open" : can.includes(row) ? ", not open yet" : ", not recorded yet")); b.addEventListener("click", () => { t.opened.push(row); app.save(); drawTown(); }); grid.append(b); }
  $("#streetsNow").textContent = [streetNews(s, open, can), left.length && `Still to record: ${left.map(id => NEKS[id]).join(", ")} (npm run record).`].filter(Boolean).join(" ");
}
function fill(){
  warn.textContent = "";
  for(const b of $("#whoSeg").children) b.setAttribute("aria-pressed", b.dataset.who === app.who ? "true" : "false"); $("#whoNow").textContent = WHOSE[app.who]; $("#panelDone").textContent = app.who === "late" ? "Back to the lessons" : "Back to the games";
  if(app.who === "big") drawTown();
  drawLetters();
  refreshProgress();
  drawPath();
  $("#swAuto").setAttribute("aria-pressed",   app.state.auto    ? "true" : "false");
  $("#swSmall").setAttribute("aria-pressed",  app.state.small   ? "true" : "false");
  $("#swSounds").setAttribute("aria-pressed", app.state.sounds  ? "true" : "false");
  $("#swStill").setAttribute("aria-pressed",  app.state.still   ? "true" : "false");
  $("#swFlat").setAttribute("aria-pressed",   app.state.flat    ? "true" : "false");
  $("#swSfx").setAttribute("aria-pressed",    app.state.sfx     ? "true" : "false");
  $("#swMusic").setAttribute("aria-pressed",  app.state.music   ? "true" : "false");
  $("#swPraise").setAttribute("aria-pressed", app.state.praise  ? "true" : "false");
  $("#swWord").setAttribute("aria-pressed",   app.state.sayWord ? "true" : "false");
  $("#swSay").setAttribute("aria-pressed",    app.state.sayIt   ? "true" : "false"); $("#rowSay").hidden = !V.yoursClip();
  for(const x of $("#ageSeg").children)
    x.setAttribute("aria-pressed", (x.dataset.stage | 0) === app.state.stage ? "true" : "false");
}
function closePanel(){ panel.hidden = true; if(!app.state.started) return; if(app.who === "late" && app.current === "late") late.again(); else town.again(); }
$("#panelDone").addEventListener("click", closePanel);
panel.addEventListener("click", e => { /* the finger that opened it is still coming up */
  if(e.target === panel && Date.now() - openedAt > 900) closePanel(); });

/* ---------- boot ---------- */
/* The opening comes up every time the game is started, as it does in any game. One tap
   and he is in, and that tap is also what lets a phone make any sound at all. */
const start = $("#start"), go = $("#go");
let hello = null, going = 0, met = null;
function title(){
  app.current = "start"; Tune.want(true); start.hidden = false;
  if(!app.state.flat){ start.classList.add("soon"); setTimeout(() => start.classList.remove("soon"), 2000); }
  pack = real(app, "start", start, app.hello = hello = opening(start));
}
go.addEventListener("click", () => {
  if(going) return;
  /* It is the one for three and four until a grown-up says something else in the settings. More than one of them
     has played on this tablet: whose turn is it? */
  app.state.started = true; app.save(); const theirs = VERSIONS.filter(started), first = theirs.length > 1;
  for(const b of document.querySelectorAll("#who [data-who]")) b.hidden = !theirs.includes(b.dataset.who);
  app.save();
  warm();
  const r = go.getBoundingClientRect();
  P.morning(app.state.path, today()); const night_ = asleep();
  const enter = () => { going = 0; start.hidden = true; if(first) app.show("who"); else front(); if(!app.reduced) iris(r.left + r.width / 2, r.top + r.width / 2); };
  const wait = hello ? hello.go() : 0;
  S.hop();
  /* She is glad to see him, once a day, whatever he did yesterday: that isn't something to be earned. Then she talks
     while it happens, not before it. Somebody who is learning it late has come to read */
  if(app.who !== "late"){
    const glad = app.state.glad !== today() && V.has("prompt-happy"); if(glad){ app.state.glad = today(); app.save(); }
    if(glad || !night_) V.say(glad, night_ ? null : "prompt-letsplay");
  }
  if(!wait) return enter();
  setTimeout(() => S.landed("in"), 60);
  setTimeout(() => iris(r.left + r.width / 2, r.top + r.width / 2, true), wait - 240);
  going = setTimeout(enter, wait);
});
go.addEventListener("pointerdown", () => go.classList.add("down"));
for(const e of ["pointerup", "pointercancel", "pointerleave"]) go.addEventListener(e, () => go.classList.remove("down"));
/* the letters are there to be touched too: they jump, and she says who it is */
start.addEventListener("pointerdown", e => { met = going || e.target.closest("#go") || !hello ? null : hello.poke(e.clientX, e.clientY); });
start.addEventListener("click", e => {
  if(going || !met || e.target.closest("#go")) return;
  S.hop(); if(met !== "sheep"){ V.hush(); V.say("letter-" + idOf(met)); }
  met = null;
});

fontsReady().then(() => {
  if(app.state.started) warm();
  /* #path goes straight to it, and #meadow to all the places at once: for the tests, and for working on it */
  every = location.hash === "#meadow";
  if(app.state.started && ["#meadow", "#path"].includes(location.hash)){ start.hidden = true; return app.show("home"); }
  if(app.state.started && location.hash === "#front"){ start.hidden = true; return front(); }
  V.ready("prompt-letsplay", V.has("prompt-happy"), ...L.START.map(c => "letter-" + idOf(c)));
  for(const el of document.querySelectorAll(".screen")) el.hidden = true;
  title();
});

app.games = games; app.town = town; app.late = late; app.idOf = idOf; window.app = app;   /* handy when poking at it in the console */

/* ---------- carry the whole game onto the device ----------
   Registered quietly and allowed to fail: on file://, in a sandboxed frame, or
   anywhere without a secure context there is simply no service worker, and the
   game must still run exactly as before. Nothing here is on the path to a tap. */
const local = ["localhost", "127.0.0.1"].includes(location.hostname);
if("serviceWorker" in navigator){
  if(local){
    /* on the Mac it is served from the folder: an offline copy would only ever
       be an old one */
    navigator.serviceWorker.getRegistrations().then(rs => rs.forEach(r => r.unregister())).catch(() => {});
  } else {
    const had = navigator.serviceWorker.controller;
    navigator.serviceWorker.addEventListener("controllerchange", () => {
      if(had && !playing && panel.hidden) location.reload();       /* a new version, and he is not in a game */
    });
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("sw.js", { scope: "./" }).catch(() => {});
    });
  }
}

/* ---------- a tablet in a three-year-old's hands ----------
   Two fingers must not zoom the page, a long press must not open a menu, and
   the things that answer to a touch must answer to a keyboard too. */
for(const e of ["gesturestart", "gesturechange", "dblclick", "dragstart"])
  document.addEventListener(e, x => x.preventDefault());
document.addEventListener("contextmenu", e => { if(!e.target.closest("#panel")) e.preventDefault(); });
document.addEventListener("touchmove", e => { if(e.touches.length > 1 && !e.target.closest("#panel")) e.preventDefault(); }, { passive: false });
document.addEventListener("click", e => {
  const b = e.detail === 0 && e.target.closest && e.target.closest(".bub,.wagon,.waiting,.engine,.duck,.pad,.sweet,.deco,.house,.rv,.coin,.pushka,.choice,.slip");
  if(b) b.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true, cancelable: true }));
});
