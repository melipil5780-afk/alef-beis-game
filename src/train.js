/* The little ones' Mitzvah Tank.
 *
 * This replaced a shape-sorter: drag one small card into the right hole. A
 * three-year-old's drags mostly do not arrive, so what he was practising was
 * failing to drag.
 *
 * Now it is all taps. A long Mitzvah Tank pulls up with a seat for each letter, the
 * letters are waiting on the sidewalk, she calls one, and he taps it: it says its name and
 * jumps into its OWN seat. Then he honks, and off they drive past the houses, each with its mezuzah,
 * with a nigun from the loudspeaker. They come to a home, and there he does a mitzvah: he
 * lights the Shabbos candles, puts up the mezuzah, or brings the challah (deeds.js says which).
 *
 * The tank takes turns with the Mitzvah Train (byRail in deeds.js), because so many children love trains. That one is on its
 * way to the Beis Hamikdash. It goes from one mitzvah to the next, and after each of them the Beis Hamikdash is
 * nearer, shining on its mountain. After the second they get there, and the letters dance in front of it (yerushalayim.js).
 *
 * The seats are called wagons in here, and the cab the engine, whichever of the two it is.
 *
 * She asks for one letter after another until they are all aboard, straight away: he
 * should never sit looking at a tank that has gone quiet. Only the first one of a trip
 * says anything about what he knows, because after that there are fewer to choose from.
 * He taps the letter, or the seat with that letter on it. If he taps another, it says who it is and
 * stays on the sidewalk, and she asks again.
 * Then the right one hops as she says it, with its seat lit: after one of those if the
 * letter is still new to him, after two if he knows it (ask.js). (Until 23 December 2026 the
 * wrong one got on as well, so the train filled up and left whatever he tapped: he was
 * being paid for not listening.)
 * A letter he is only just meeting has its seat lit up; after that he has to listen.
 * Every third trip is the Alef-Beis itself: a run of letters in their order, asked for in order.
 *
 * It is read from the right, as Hebrew is: the first letter sits next to the driver.
 *
 * Everything else on the screen answers as well: the sky, the grass, the sun.
 */
import * as V from "./voice.js";
import * as S from "./sfx.js";
import * as L from "./learn.js";
import * as Tune from "./music.js";
import * as Year from "./year.js";
import { deed, atDoor, byRail, ROUND } from "./deeds.js";
import { makeAsk } from "./ask.js";
import { takes, withNek } from "./letters.js";
import { friend, jiggle, point, photo, picture, suitFor, wordFor, word, fitted, onWagon, under, BOARD, onBoard, HUES } from "./art.js";
import { follow, yourTurn } from "./tell.js";
import { real } from "./stage.js";
import { railway } from "./rail.js";

/* where they drive. The colours are in style.css */
const PLACES = ["meadow", "eretz", "autumn", "night", "snow"];
const TRIPS = ROUND;            /* in a round: one home, and another somewhere else */
const PAINT = ["#dd5347", "#3d7fa8", "#4f9d4b", "#8a5cc2", "#e08a2e"];
/* what she says when it is done, once she has recorded it: until then the word itself, if there is one */
const DONE = { candles: ["van-candles", "word-ner"] }, told = what => (DONE[what] || ["van-" + what, "word-" + what]).map(V.has).find(Boolean);

/* the flat pictures, for when there is no 3D. The solid one is van.js */
const wheel = (x, y, r) => `<g class="wheel"><circle cx="${x}" cy="${y}" r="${r}" fill="#2b2e34"/>
  <circle cx="${x}" cy="${y}" r="${r * .6}" fill="#d7dce3"/>
  <path d="M${x - r * .5} ${y}h${r}M${x} ${y - r * .5}v${r}" stroke="#8b919b" stroke-width="2.5"/></g>`;

const engineSvg = () => `<svg viewBox="0 0 120 120" aria-hidden="true">
  <rect x="62" y="-102" width="4" height="14" fill="#30343c"/><path d="M52 -110 78 -119v22l-26-6z" fill="#ffc928"/><path d="M-6 -88h100q8 0 10 9l12 84q8 4 8 14v89H-6z" fill="#f4f7fb"/><path d="M-6 -92h100q7 0 9 7H-6z" fill="#dbe3ec"/><rect x="-6" y="-82" width="107" height="8" fill="#1f6fd0"/><rect x="-6" y="-73" width="108" height="2" fill="#ffc928"/>
  <path d="M55 5V-68h41l9 73z" fill="#7fc4e8"/><path d="M78 5V-68" stroke="#dbe3ec" stroke-width="2.4"/><rect x="6" y="-66" width="39" height="170" rx="5" fill="#fff" stroke="#dbe3ec" stroke-width="2"/><rect x="11" y="-60" width="29" height="64" rx="5" fill="#7fc4e8"/><path d="M39 28v10" stroke="#30343c" stroke-width="3"/>
  <rect x="47" y="15" width="66" height="50" rx="9" fill="#1f6fd0"/><rect x="50" y="18" width="60" height="44" rx="7" fill="#fffdf6"/><g fill="#1f6fd0">${word("מצוה", 80, 37, 13)}${word("טנק", 80, 56, 13)}</g>
  <rect x="-6" y="98.5" width="130" height="6" fill="#1f6fd0"/><rect x="-6" y="95" width="130" height="2" fill="#ffc928"/><circle cx="119" cy="82" r="6" fill="#fff3c4" stroke="#d7dce3" stroke-width="2"/><rect x="108" y="103" width="18" height="8" rx="3" fill="#d7dce3"/>
  <circle cx="84" cy="105" r="18" fill="#30343c"/>${wheel(84, 105, 14)}</svg>`;

/* back: the window at the very back. axle: where on this one there is a wheel, if there is one. Behind whoever looks out there is
   a room with a light on: that is `.room`, under the letter, and the wall with the hole in it is over it */
const HOLE = "M17 -118h66a13 13 0 0 1 13 13V-11a13 13 0 0 1-13 13H17a13 13 0 0 1-13-13V-105a13 13 0 0 1 13-13z";
const room = back => `<svg class="room" viewBox="0 0 100 62" aria-hidden="true"><rect x="${back ? 1 : -1}" y="-120" width="${back ? 100 : 102}" height="124" fill="#ffe9bd"/><rect x="12" y="-34" width="76" height="36" rx="6" fill="#5d8fd0"/><rect x="10" y="-38" width="80" height="7" rx="3.5" fill="#9dbbe3"/></svg>`;
const wagonSvg = (ch, c, back, axle) => { const nek = ch.length > 1, b = BOARD, x = back ? -6 : -1, w = back ? 107 : 102; return `<svg viewBox="0 0 100 62" aria-hidden="true">
  ${back ? `<path d="M2 -146v-34" stroke="#d7dce3" stroke-width="3"/><path d="M1 -180h-30l6 10-6 10H1z" fill="#ff8a2a"/>` : ""}<path fill-rule="evenodd" d="M${x} -142h${w}V50H${x}z${HOLE}" fill="#f4f7fb"/><rect x="${x}" y="-146" width="${w}" height="7" rx="${back ? 3 : 0}" fill="#dbe3ec"/><rect x="${x}" y="-136" width="${w}" height="8" fill="#1f6fd0"/><rect x="${x}" y="-127" width="${w}" height="2" fill="#ffc928"/><path data-paint d="${HOLE}" fill="${c}" fill-opacity="0" stroke="${c}" stroke-width="5"/>
  <rect x="${x}" y="40.5" width="${w}" height="6" fill="#1f6fd0"/><rect x="${x}" y="37" width="${w}" height="2" fill="#ffc928"/>${back ? `<rect x="-7" y="22" width="5" height="11" rx="2" fill="#e8503f"/>` : ""}
  <rect x="7" y="8" width="86" height="34" rx="6" fill="${c}" stroke="#fff" stroke-width="2"/>
  ${nek ? "" : onWagon(ch, 50, 38, 38, `fill="#fff"`)}
  ${axle ? `<circle cx="${axle}" cy="47" r="17" fill="#30343c"/>${wheel(axle, 47, 14)}` : ""}
  ${nek ? `<rect x="${b.x - b.w / 2}" y="${b.y - b.h / 2}" width="${b.w}" height="${b.h}" rx="8" fill="#fffaf0" stroke="#3b352e" stroke-opacity=".45" stroke-width="2"/><g transform="translate(${b.x} ${b.y})">${fitted(ch, onBoard(ch), `fill="#2b2a33"`)}</g>` : ""}</svg>`; };

/* and the train's. The solid one is loco.js, and it is measured the same */
const spokes = (x, y, r, c) => `<g class="wheel"><circle cx="${x}" cy="${y}" r="${r}" fill="#d7dce3"/><circle cx="${x}" cy="${y}" r="${r * .78}" fill="${c}"/><path d="${[0, 60, 120].map(a => { const p = a * Math.PI / 180, u = Math.cos(p) * r * .78, v = Math.sin(p) * r * .78; return `M${(x - u).toFixed(1)} ${(y - v).toFixed(1)}L${(x + u).toFixed(1)} ${(y + v).toFixed(1)}`; }).join("")}" stroke="#f3c244" stroke-width="${r * .13}"/><circle cx="${x}" cy="${y}" r="${r * .22}" fill="#f3c244"/></g>`;
const locoSvg = () => `<svg viewBox="0 0 120 120" aria-hidden="true">
  <path d="M112 98h9l9 20h-22z" fill="#e8503f"/><rect x="4" y="82" width="110" height="9" rx="3" fill="#2e333d"/><rect x="46" y="32" width="65" height="48" rx="9" fill="#2272d3"/><path d="M106 32q8 2 8 10v28q0 8-8 10z" fill="#173f7d"/>
  <path d="M55 32v48M93 32v48" stroke="#f3c244" stroke-width="3.4"/><path d="M86 34l-3-27h24l-3 27z" fill="#173f7d"/><rect x="80" y="2" width="30" height="7" rx="3" fill="#f3c244"/><path d="M65 33a10 13 0 0 1 20 0z" fill="#f3c244"/><circle cx="112" cy="27" r="7" fill="#fff3bf" stroke="#f3c244" stroke-width="3"/>
  <rect x="3" y="6" width="46" height="37" fill="#f6f8fb"/><rect x="3" y="42" width="46" height="41" fill="#2272d3"/><path d="M3 42h46" stroke="#f3c244" stroke-width="2.6"/><rect x="11" y="13" width="30" height="24" rx="5" fill="#8fd0ee" stroke="#f3c244" stroke-width="3"/><rect x="-2" y="0" width="56" height="7" rx="3.5" fill="#173f7d"/><rect x="16" y="-10" width="3" height="10" fill="#2e333d"/><path d="M12 -12 34 -20v20z" fill="#ffc928"/>
  <rect x="48" y="44" width="54" height="26" rx="6" fill="#fffdf6" stroke="#f3c244" stroke-width="3"/><g fill="#1f5fb8">${word("מצוה", 75, 63.5, 12.5)}</g><path d="M2 82h114" stroke="#f3c244" stroke-width="2"/>${spokes(26, 101, 18, "#184f92")}${spokes(66, 101, 18, "#184f92")}${spokes(98, 108, 11, "#184f92")}</svg>`;
const truckSvg = (ch, c) => { const nek = ch.length > 1, b = BOARD, out = nek ? b.wheel : 25; return `<svg viewBox="0 0 100 62" aria-hidden="true">
  <rect x="-6" y="40" width="112" height="5" fill="#2e333d"/><path data-paint d="M4 3h92l-7 39H11z" fill="${c}"/><rect x="0" y="0" width="100" height="7" rx="3.5" fill="#f6f8fb"/><path d="M3 8.4h94" stroke="#f3c244" stroke-width="2"/>${nek ? "" : onWagon(ch, 50, 38, 40, `fill="#fff"`)}
  ${spokes(50 - out, 49, 12, "#3b4350")}${spokes(50 + out, 49, 12, "#3b4350")}
  ${nek ? `<rect x="${b.x - b.w / 2}" y="${b.y - b.h / 2}" width="${b.w}" height="${b.h}" rx="8" fill="#fffaf0" stroke="#3b352e" stroke-opacity=".45" stroke-width="2"/><g transform="translate(${b.x} ${b.y})">${fitted(ch, onBoard(ch), `fill="#2b2a33"`)}</g>` : ""}</svg>`; };

export function makeTrain(app){
  const world = app.$("#train");
  let life = 0, phase = "", crowd = [], wagons = [], train = null, engine = null;
  let target = null, last = null, trips = 0, round = 0, idle = 0, puffs = 0, auto = 0, size = {};
  let place = 0, spelling = false, sound = false, brought = "", visit = null;
  let byTrain = false, company = null, turned = false;      /* this round it is the train. company: who is dancing in front of the Beis Hamikdash, or on the way there. turned: the tablet, while they were in a home */
  const horn = () => byTrain ? S.toot() : S.honk();
  /* the train's second ride is through Eretz Yisroel, for that is where it is going */
  const where = () => !byTrain ? PLACES[place] : round ? "eretz" : PLACES[place] === "eretz" ? "meadow" : PLACES[place];
  const setting = () => { world.dataset.place = where(); world.dataset.near = round; };
  let wanted = null;                  /* the letter this train was made up for */
  let asks = 0;
  const q = makeAsk(app, V.mayStop);             /* what counts as an answer: ask.js */
  let fair = false;                   /* everybody was still waiting when she asked, so it was a real choice */

  /* a run of the Alef-Beis, as many as the train can carry, each time from further on */
  /* Once there is a nekudah besides the kometz, every other such train is a row of that: "Patach Alef, a. Patach
     Beis, ba", which is how a row has always been read in cheder. */
  let from = 0, rows = 0;
  const inOrder = () => {
    const s = app.state, id = (s.neks || []).length && s.sounds !== false && rows++ % 2 === 0 ? L.turnOf(s, rows >> 1) : null;
    const wide = world.clientWidth, most = wide > 700 ? 6 : wide < (id ? 420 : 380) ? 3 : 4, all = id ? L.inOrder(L.ready(s).filter(c => takes(c, id))) : L.AZ.filter(c => s.set.includes(c)), mine = L.apart(all);
    if(mine.length < 3) return null;
    if(from + 3 > mine.length) from = 0;
    const row = mine.slice(from, from + most); from += most; return id ? row.map(c => withNek(c, id)) : row;
  };

  const choose = () => {
    const row = trips % 3 === 1 && inOrder();
    spelling = !!row;
    sound = false;
    if(row) return row;
    const s = app.state;
    const next = L.question(s, last); wanted = next.ch; sound = next.sound;      /* the first one is one he knows, as in the other games */
    /* four wagons across a phone held upright would be too small to read a nekudah on, and across the smallest phones for his finger */
    return L.inOrder(world.clientWidth < (next.ch.length > 1 ? 420 : 380) ? next.group.slice(0, 3) : next.group);      /* the one she asks for is the first of them */
  };

  function measure(n){
    const W = world.clientWidth, H = world.clientHeight;
    const rail = H * .52, edge = app.edges(), free = W - edge.side * 2;
    const u  = byTrain ? Math.min(free / (n + 1.46), rail / 2.05, 170) : Math.min(free / (n + 1.32), rail / 2.55, 170);      /* the whole of the tank is 2.4 high, loudspeakers and all, and a letter sitting in a wagon 1.8 */
    /* what stands beside a letter, a shuruk or a cholam, keeps off the edge too. On a phone held lying there is little room under the road, and they take all of it */
    const low = H < 480, under = H - rail - edge.b, cu = Math.min(free / (n + .15), low ? under * .93 / 1.3 : (H - rail) * .8 / 1.3, 200);
    size = { W, H, rail, u, cu, free, mid: rail + (low ? under * .5 : (H - rail) * .54) };
  }

  function build(letters){
    world.querySelectorAll(".train,.waiting").forEach(e => e.remove());
    measure(letters.length);
    const { u, W, rail, H, cu } = size;
    const c = trips % PAINT.length;

    train = document.createElement("div");
    train.className = "train";
    train.style.cssText = `top:${rail - u * 1.2}px;height:${u * 1.2}px;` +
      `left:${(W - u * (letters.length + 1.2)) / 2}px`;
    wagons = letters.map((ch, i) => {
      const el = document.createElement("button");
      el.type = "button"; el.className = "wagon"; el.style.width = u + "px";
      el.setAttribute("aria-label", (byTrain ? "Wagon " : "Seat ") + ch); el.dataset.ch = ch;
      const seat = `<span class="seat${under(ch) ? " high" : ""}" style="width:${u * .84}px;height:${u * 1.09}px"></span>`, col = PAINT[(c + i + 1) % PAINT.length], back = i === letters.length - 1;
      el.innerHTML = byTrain ? seat + truckSvg(ch, col) : room(back) + seat + wagonSvg(ch, col, back, letters.length < 2 ? 28 : back ? 86 : i === letters.length - 2 ? 14 : 0);
      const w = { ch, el, seat: el.querySelector(".seat"), full: false, taken: false };
      el.addEventListener("pointerdown", e => { e.preventDefault(); tapWagon(w); });
      train.prepend(el);                /* the first one next to the driver, and the rest to the left of it */
      return w;
    });
    engine = document.createElement("button");
    engine.type = "button"; engine.className = "engine"; engine.style.width = u * 1.2 + "px";
    engine.setAttribute("aria-label", byTrain ? "Blow the whistle" : "Honk the horn");
    engine.innerHTML = byTrain ? locoSvg() : engineSvg();
    engine.addEventListener("pointerdown", e => { e.preventDefault(); tapEngine(); });
    train.appendChild(engine);
    world.appendChild(train);

    crowd = L.shuffle(letters).map((ch, i) => {
      const el = document.createElement("button");
      el.type = "button"; el.className = "waiting";
      el.setAttribute("aria-label", "Letter " + ch);
      const hue = HUES[(trips * 3 + i * 2 + 1) % HUES.length];
      el.innerHTML = friend(ch, hue);
      const x = W / 2 + (i - (letters.length - 1) / 2) * Math.min(cu * 1.1, size.free / letters.length);
      el.style.cssText = `width:${cu}px;height:${cu * 1.3}px;left:${x - cu / 2}px;` +
        `top:${size.mid - cu * .65}px;animation-delay:${i * .12}s`;
      const f = { ch, el, hue, gone: false };
      el.addEventListener("pointerdown", e => { e.preventDefault(); tapFriend(f); });
      world.appendChild(el);
      return f;
    });
  }

  /* ---------- the motor, or the steam ---------- */
  function puff(){
    if(app.reduced || !train) return;
    const a = (byTrain ? engine : train).getBoundingClientRect(), b = world.getBoundingClientRect();
    if(a.left > b.right || a.left < b.left - size.u) return;
    const p = document.createElement("i"), s = size.u * (byTrain ? .22 + Math.random() * .16 : .13 + Math.random() * .09);
    p.className = "puff";
    p.style.cssText = `width:${s}px;height:${s}px;` + (byTrain ? `left:${a.left - b.left + a.width * .79 - s / 2}px;top:${a.top - b.top - s * .5}px` : `left:${a.left - b.left - s * .8}px;top:${a.bottom - b.top - s * 1.1}px`);
    world.appendChild(p);
    setTimeout(() => p.remove(), 1300);
  }
  let hums = 0;
  function roll(on){
    clearInterval(puffs);
    if(train) train.classList.toggle("rolling", on);
    if(on && byTrain) puffs = setInterval(() => { puff(); S.chug(); }, 270);
    else if(on){ hums = 0; S.motor(); puffs = setInterval(() => { puff(); if(++hums % 3 === 0) S.motor(); }, 300); }
  }

  function slide(from, to, ms, easing){
    if(app.reduced) return V.wait(300);
    const a = train.animate([{ transform: `translateX(${from}px)` }, { transform: `translateX(${to}px)` }],
                            { duration: ms, easing, fill: "both" });
    return a.finished.catch(() => {});
  }

  /* ---------- one trip ---------- */
  /* `on`: the train as it was before he turned the tablet round: { row, gone } */
  async function trip(on = null){
    const me = life;
    phase = "arrive"; target = null; q.stop(); world.classList.remove("out"); { const s = world.querySelector(".stop"); s.replaceWith(s.cloneNode()); }      /* a new stop, with its own pavement */
    build(on ? on.row : choose());
    V.ready(V.has("van-here"), told(deed(app.state.deeds, app.season(), brought)), V.has("tank-mitzvah"), byTrain && V.has("van-moshiach"));      /* what she says at the end of this trip */
    if(on){
      for(const w of wagons) if(on.gone.includes(w.ch)){ const f = crowd.find(f => f.ch === w.ch); f.gone = true; f.el.remove(); w.taken = w.full = true; w.seat.innerHTML = friend(w.ch, f.hue, suitFor(w.ch)); }
      phase = "load"; if(crowd.every(f => f.gone)) return ready();
      await finishing(); if(me === life && phase === "load" && !target){ ask(); nudgeLater(); } return;
    }
    roll(true);
    V.next(() => me === life && phase === "arrive", V.has("react-here"));
    await slide(-size.W * 1.1, 0, 1700, "cubic-bezier(.2,.7,.3,1)");
    if(me !== life) return;
    roll(false); S.clunk();
    phase = "load";
    await V.wait(200);
    await finishing();
    if(me !== life || phase !== "load") return;
    if(!target) ask();
    nudgeLater();
  }

  /* never start a sentence on top of the last one */
  const finishing = () => V.done();

  function ask(){
    const left = crowd.filter(f => !f.gone).map(f => f.ch);
    if(!left.length) return;
    /* the Alef-Beis goes in order, so she asks for the next one */
    target = spelling ? wagons.find(w => !w.taken).ch : left.includes(wanted) ? wanted : left[Math.floor(Math.random() * left.length)];
    fair = left.length > 1 && (spelling || left.length === crowd.length);
    /* that one goes by name, so it can't count for a letter whose kometz he is on */
    const s = app.state;
    const read = target.length > 1;      /* with a nekudah: the whole of it, or just how it reads if that is what this train was made up for */
    q.start(target, read ? !spelling && target === wanted ? sound : true : !spelling && L.bySound(s, target) && !left.some(c => L.sameReading(c, target)), fair && !(read && spelling) && (!spelling || s.set.includes(target) && L.card(s.hist, target).box < L.SOUND), left.length);
    /* "Kometz Daled, do": then they all have their kometz under them while she asks, so that he sees what he hears. And by name they are plain */
    if(!read) for(const f of crowd) if(!f.gone) kometz(f, q.sound);
    askFor(target);
    nudgeLater();
  }
  const kometz = (f, on) => { const svg = f.el.firstChild, c = on && takes(f.ch, "kometz") ? withNek(f.ch, "kometz") : f.ch; if(svg.dataset.ch !== c) point(svg, c, c.length > 1); };
  async function askFor(ch){
    const me = life;
    const mine = ++asks, still = () => me === life && phase === "load" && ch === target && mine === asks;
    const owed = q.held(c => crowd.some(f => f.ch === c && !f.gone));
    if(owed){ jiggle(crowd.find(f => f.ch === owed && !f.gone).el.firstChild, app.reduced); await V.say(V.nameClip(owed)); await V.wait(300); await finishing(); if(!still()) return; }
    const ok = await V.question(ch, q.sound, q.asking(still), () => { if(still()) if(q.helped) hint(); else if(q.shown()) light(ch); });      /* its wagon lights up as she says it, and when he needs it so does the letter */
    /* something cut her off: she asks again */
    if(!ok && still()){ await V.wait(1400); if(still() && !V.talking() && !document.hidden) askFor(ch); }
  }

  function light(ch){
    const w = wagons.find(w => w.ch === ch && !w.taken);
    if(w){ w.el.classList.add("wanted"); jiggle(w.el, app.reduced); }
  }
  /* this one! */
  function hint(){
    q.helped = true; light(target);
    const f = crowd.find(f => f.ch === target && !f.gone); if(f) f.el.classList.add("called");      /* a light on it, and it hops until he comes */
  }

  /* Nobody has touched anything for a while: they all hop, so it is plain that these are
     for tapping, and which one is still his to find. She asks again every other time, and
     only after that does the right one hop by itself. */
  function nudgeLater(n = 0){
    clearTimeout(idle);
    if(n > 5) return;            /* nobody there: wait quietly until he touches it */
    const me = life;
    idle = setTimeout(() => {
      if(me !== life || phase !== "load" || document.hidden) return;
      if(!target && !V.talking()) return ask();
      if(n > 2 && target) hint(); else for(const f of crowd) if(!f.gone) jiggle(f.el.firstChild, app.reduced);
      if(n % 2 && target && !V.talking()) askFor(target);
      nudgeLater(n + 1);
    }, 4500);
  }

  async function tapFriend(f){
    if(f.gone) return;
    if(phase !== "load" || !target){          /* still pulling in, or she hasn't called one yet: it answers anyway */
      jiggle(f.el.firstChild, app.reduced);
      if(!V.label(f.ch)){ S.drop(); q.hold(f.ch); }
      return;
    }
    const me = life, s = app.state, how = q.tap(f.ch), real = fair, asked = q.sound;
    if(how === "early"){ jiggle(f.el.firstChild, app.reduced); if(!q.heard && !V.talking()) askFor(target); return; }      /* he hasn't heard which one yet: she finishes asking */
    if(how === "wrong" || how === "told"){      /* told: she had only got to "Where is the..." */
      if(how === "wrong") S.bonk(); jiggle(f.el.firstChild, app.reduced);
      nudgeLater();
      const mine = ++asks;                    /* whatever she was in the middle of asking, this is the one that asks again */
      await V.say(...(how === "wrong" ? V.called(f.ch, !!asked) : [V.nameClip(f.ch)])); await V.wait(500); await finishing();
      if(me === life && phase === "load" && target && mine === asks && !document.hidden) askFor(target);
      return;
    }
    f.gone = true;
    for(const x of crowd) x.el.classList.remove("called");
    f.el.style.pointerEvents = "none";
    if(real){ s.round++; last = target; }
    target = null;
    app.save();
    for(const w of wagons) w.el.classList.remove("wanted");
    S.drop(); S.sparkle();
    const lastOne = crowd.every(x => x.gone);
    const w = wagons.find(x => x.ch === f.ch && !x.taken); let due = false, reads = false;        /* due: she is at its word, and it is still in the air. reads: she is reading it with its kometz */
    const read = () => follow(w.seat.firstChild, f.ch, { off: f.ch.length < 2, reduced: app.reduced });
    w.taken = true;
    const spoken = V.found(f.ch, asked, real ? V.cheer(s.praise, q.how, q.need()) : null, s.sayWord ? V.wordLines(f.ch, L.card(s.hist, f.ch).box < L.APART) : null,
      () => { if(f.ch.length > 1 || asked){ reads = true; if(w.full) read(); } else if(w.full) jiggle(w.seat.firstChild, app.reduced); }, () => { due = true; if(w.full) showWord(w); },
      !asked && L.hears(s, f.ch) && (() => { reads = true; if(w.full) read(); }));          /* the rest sparkle: praise every time would only hold him up, and the last one was no choice at all */
    nudgeLater();

    await hop(f.el, w.seat);
    if(me !== life) return;
    f.el.remove();
    w.seat.innerHTML = friend(f.ch, f.hue, suitFor(f.ch));
    w.full = true;
    if(due) showWord(w);
    if(reads) read();
    S.clunk();
    jiggle(w.el, app.reduced);
    if(lastOne){ await spoken; if(me === life) ready(); }
    else { await spoken; await V.wait(250); await finishing(); if(me === life && phase === "load" && !target) ask(); }
  }

  /* its picture, on the word: over its head, or it is the picture itself */
  const SHOWN = 1200;                /* gone again by the time she asks for the next one */
  function showWord(w){
    const f = w.seat.firstChild;
    if(suitFor(w.ch)){ f.classList.add("dressed"); setTimeout(() => f.classList.remove("dressed"), SHOWN); return; }
    const p = picture(wordFor(w.ch)); if(!p) return;
    const r = w.seat.getBoundingClientRect(), o = world.getBoundingClientRect(), k = r.width * 1.25, e = document.createElement("i");
    /* sideways on a phone there is no sky to put it in: then it goes under the wagon */
    const over = r.y - o.y - world.clientTop - k * 1.02, y = over > 0 ? over : w.el.getBoundingClientRect().bottom - o.y - world.clientTop + 4;
    e.className = "treat"; e.innerHTML = p;
    e.style.cssText = `left:${r.x - o.x - world.clientLeft + r.width / 2 - k / 2}px;top:${y}px;width:${k}px;height:${k}px;font-size:${k * .84}px`;
    world.appendChild(e); setTimeout(() => e.remove(), SHOWN);
  }

  function hop(el, seat){
    if(app.reduced) return Promise.resolve();
    const a = el.getBoundingClientRect(), b = seat.getBoundingClientRect();
    const dx = b.left + b.width / 2 - a.left - a.width / 2;
    const dy = b.top + b.height / 2 - a.top - a.height / 2;
    const k = b.width / a.width;      /* up to the window, and in through it: the roof is right above */
    el.style.zIndex = 5;
    if(byTrain) return el.animate([      /* up over the edge of the wagon, and down into it */
      { transform: "translate(0,0) scale(1.12,.82)", offset: 0 },
      { transform: `translate(${dx * .55}px,${Math.min(dy, 0) - a.height * .5}px) scale(${(1 + k) / 2})`, offset: .55, easing: "ease-in" },
      { transform: `translate(${dx}px,${dy}px) scale(${k})`, offset: 1 }
    ], { duration: 720, easing: "ease-out", fill: "forwards" }).finished.catch(() => {});
    return el.animate([
      { transform: "translate(0,0) scale(1.12,.82)", offset: 0 },
      { transform: `translate(${dx * .72}px,${dy * 1.02}px) scale(${.35 + k * .65})`, offset: .55, easing: "ease-in-out" },
      { transform: `translate(${dx}px,${dy}px) scale(${k})`, offset: .82 },
      { transform: `translate(${dx}px,${dy}px) scale(${k})`, offset: 1 }
    ], { duration: 720, easing: "ease-out", fill: "forwards" }).finished.catch(() => {});
  }

  /* All aboard. He honks, and off it goes; if he does not, it goes by itself. */
  function ready(){
    phase = "ready";
    clearTimeout(idle);
    engine.classList.add("go");
    const me = life;
    finishing().then(() => { if(me === life && phase === "ready") V.say(V.has("react-ready")); });      /* he may have just touched a wagon */
    auto = setTimeout(() => { if(me === life && phase === "ready") depart(); }, 6000);
  }

  /* ---------- the ride ----------
   * The tank stays where it is and the country goes past, each layer at its
   * own speed. The layers are CSS loops that sit paused until they are wanted. */
  let scenery = [], rate = 0, ramp = 0, boost = 0;
  const pace = () => Math.max(1, Math.min(2.4, size.W / 420));
  function setRate(r){
    rate = r;
    for(const a of scenery){ a.playbackRate = Math.max(.001, r * pace()); if(r > .02) a.play(); else a.pause(); }
  }
  function goTo(to, ms = 900){
    if(app.reduced) return;
    clearInterval(ramp);
    const from = rate, t0 = performance.now();
    ramp = setInterval(() => {
      const k = Math.min(1, (performance.now() - t0) / ms);
      setRate(from + (to - from) * k);
      if(k >= 1) clearInterval(ramp);
    }, 40);
  }
  const speed = () => 240 * pace();                   /* what the near ground does, px a second */

  const RIDE = 4600;                 /* at least this long on the road, however few letters she reads off */
  async function depart(){
    const me = life;
    clearTimeout(auto);
    phase = "go"; world.classList.add("out");
    engine.classList.remove("go"); world.querySelectorAll(".treat").forEach(e => e.remove());
    horn(); puff();
    await V.wait(650);
    if(me !== life) return;

    roll(true); Tune.want(true); const t0 = performance.now();      /* the nigun, from the loudspeaker on the roof */
    scenery = world.getAnimations ? world.getAnimations({ subtree: true }).filter(a => /^go-/.test(a.animationName || "")) : [];
    setRate(0); goTo(1);
    world.querySelectorAll(".flower,.balloon").forEach(blowPast);

    /* she reads off who is on board, and each one jumps as it is called */
    await readOff(me);
    if(me !== life) return;
    await V.wait(app.reduced ? 200 : Math.max(600, RIDE - (performance.now() - t0)));
    if(me !== life) return;
    goTo(0, 1100); clearTimeout(boost); horn();
    await V.wait(app.reduced ? 60 : 1150);
    if(me !== life) return;
    roll(false); clearInterval(ramp); setRate(0); Tune.want(false);
    return visitThem(me);
  }
  /* at somebody's home, and then on: to the next stop, or it was the last one */
  async function visitThem(me){
    await bring(me);
    if(me !== life) return;
    round++;
    if(round >= TRIPS){ if(byTrain) await goThere(me); if(me !== life) return; trips++; return app.roundOver("train"); }
    trips++; place = (place + 1) % PLACES.length; setting();
    leaveHome(); trip();
  }

  /* ---------- to the Beis Hamikdash ----------
   * Both mitzvos are done, and now the train goes all the way, with everybody still on it. It grows on its mountain as they come,
   * and then they are there: its gates open, and they dance. */
  const aboard = () => wagons.map(w => ({ ch: w.ch, hue: crowd.find(f => f.ch === w.ch).hue }));
  /* the same ones in the same seats, at the size the screen has now */
  function seat(who){ build(who.map(c => c.ch)); wagons.forEach((w, i) => { const f = crowd.find(f => f.ch === w.ch); f.gone = true; f.hue = who[i].hue; f.el.remove(); w.taken = w.full = true; w.seat.innerHTML = friend(w.ch, f.hue, suitFor(w.ch)); }); turned = false; }
  async function goThere(me, on = null){
    company = on || aboard();
    if(!on){
      phase = "go"; if(turned) seat(company);
      train.style.visibility = ""; leaveHome(); setting(); world.dataset.near = 3; horn(); puff();
      await V.wait(app.reduced ? 60 : 450); if(me !== life) return;
      roll(true); Tune.want(true); setRate(0); goTo(1.25, 700);
      await V.wait(app.reduced ? 500 : 3100); if(me !== life) return;
      goTo(0, 900); horn(); await V.wait(app.reduced ? 60 : 900); if(me !== life) return;
      roll(false); clearInterval(ramp); setRate(0);
    }
    phase = "there"; dance(); Tune.want(true);
    const there = () => me === life && phase === "there";
    await V.wait(app.reduced ? 100 : 1100); if(!there()) return;      /* the gates open */
    S.sparkle(); await V.next(there, V.has("van-moshiach") || V.has("react-wow")); if(!there()) return;
    await V.wait(app.reduced ? 2200 : 5600); if(!there()) return;
    Tune.want(false);
  }
  function dance(){
    const { W, H } = size, wide = W > H, n = company.length, g = Math.min(W / (n + .3), H * (wide ? .185 : .155), 170), foot = H * (wide ? .955 : .89);
    world.querySelectorAll(".indoors,.deed,.guest").forEach(e => e.remove()); world.classList.add("inside"); if(train) train.style.visibility = "hidden";
    const back = document.createElement("i"); back.className = "indoors arrived"; world.appendChild(back);
    company.forEach(({ ch, hue }, i) => { const e = document.createElement("button"); e.type = "button"; e.className = "guest dancing"; e.setAttribute("aria-label", "Letter " + ch); e.innerHTML = friend(ch, hue); e.dataset.foot = foot;
      e.style.cssText = `width:${g}px;height:${g * 1.3}px;left:${W / 2 + ((n - 1) / 2 - i) * Math.min(g * 1.2, W / n) - g / 2}px;top:${foot - g * 1.3}px;--late:${i * .13}s`;
      e.addEventListener("pointerdown", ev => { ev.preventDefault(); jiggle(e.firstChild, app.reduced); if(!V.label(ch)) S.drop(); }); world.appendChild(e); });
  }

  /* ---------- in the home ----------
   * The thing he has brought is there, and the letters stand round it. He touches it and the mitzvah is done: the
   * candles burn, the mezuzah is up. If he doesn't, it waits a little, and then it happens by itself: nobody
   * can miss a mitzvah in here. */
  function furnish(){
    const { W, H } = size, wide = W > H, door = atDoor(visit.thing), s = Math.min(W * (wide ? .26 : .46), H * (wide ? .38 : .27), 330), cx = door ? W * (wide ? .30 : .215) : W / 2, foot = H * (wide ? (door ? .66 : .60) : door ? .60 : .555);
    world.querySelectorAll(".indoors,.deed,.guest").forEach(e => e.remove()); world.classList.add("inside");
    const back = document.createElement("i"); back.className = "indoors"; back.dataset.door = +door; world.appendChild(back);
    const b = document.createElement("button"), wide_ = door ? Math.min(s, W * (wide ? .20 : .36)) : s; b.type = "button"; b.className = "deed" + (visit.done ? " done" : ""); b.dataset.thing = visit.thing; if(visit.lit) b.dataset.lit = visit.lit; b.setAttribute("aria-label", Year.CALLED[visit.thing] || visit.thing[0].toUpperCase() + visit.thing.slice(1)); b.innerHTML = photo(visit.thing);
    b.style.cssText = `width:${wide_}px;height:${wide_}px;left:${cx - wide_ / 2}px;top:${foot - wide_}px`; b.addEventListener("pointerdown", e => { e.preventDefault(); visit.touch(); }); world.appendChild(b);
    const n = visit.who.length, g = Math.min(W / (n + .3), H * (wide ? .25 : .20), 170);
    visit.guests = visit.who.map(({ ch, hue }, i) => { const e = document.createElement("button"); e.type = "button"; e.className = "guest"; e.setAttribute("aria-label", "Letter " + ch); e.innerHTML = friend(ch, hue); e.style.cssText = `width:${g}px;height:${g * 1.3}px;left:${W / 2 + ((n - 1) / 2 - i) * Math.min(g * 1.12, W / n) - g / 2}px;top:${H * (wide ? .965 : .925) - g * 1.3}px;animation-delay:${i * .09}s`;
      e.addEventListener("pointerdown", ev => { ev.preventDefault(); jiggle(e.firstChild, app.reduced); if(!V.label(ch)) S.drop(); }); world.appendChild(e); return e; });      /* the first one on the right, as they sat */
    return b;
  }
  function leaveHome(){ visit = null; world.classList.remove("inside"); world.querySelectorAll(".indoors,.deed,.guest").forEach(e => e.remove()); }
  async function bring(me){
    const s = app.state, season = app.season(), what = deed(s.deeds, season, brought); brought = what; phase = "home";
    let go = () => {}; const touched = new Promise(r => { go = r; });
    visit = { thing: what, who: aboard(), done: false, guests: [], lit: what === "menorah" ? Math.max(1, season && season.lit || 1) : 0, touch(){ if(visit && !visit.done) go(); else S.tick(3); } };
    let el = furnish(); train.style.visibility = "hidden"; V.next(() => me === life && phase === "home" && !visit.done, V.has("van-here"));
    /* the thing itself hops, so that it is plain what to touch */
    const poke = n => { idle = setTimeout(() => { if(me !== life || phase !== "home" || visit.done) return; if(n > 1) return go(); jiggle(world.querySelector(".deed .pic"), app.reduced); S.tick(n); poke(n + 1); }, n ? 2600 : 3200); }; clearTimeout(idle); visit.wait = () => { clearTimeout(idle); poke(0); }; poke(0);
    await touched; if(me !== life) return;
    clearTimeout(idle); visit.done = true; s.deeds++; app.save(); el = world.querySelector(".deed"); el.classList.add("done"); S.toy(what);
    await V.wait(app.reduced ? 200 : 760); if(me !== life) return;
    if(what !== "candles" && what !== "menorah") S.clunk(); S.sparkle(); visit.guests.forEach((e, i) => setTimeout(() => { if(me === life) jiggle(e.firstChild, app.reduced); }, i * 130));
    await V.next(() => me === life, told(what)); if(me !== life) return;
    await V.next(() => me === life, round >= TRIPS - 1 && V.has("tank-mitzvah") || V.has(["react-wow", "react-ooh", "react-lookatthat"][trips % 3])); if(me !== life) return;
    await V.wait(app.reduced ? 500 : 1300);
  }

  /* She reads off who is on board. Once in a round the last of them is his, if it is one he is well on with: "Now you say it!", it
     leans over to him, and only then she names it. Remembering it, with the answer straight after, makes it stay better than hearing
     it once more, for children of this age too (Fritz and others, 2007; Kliegl, Abel and Bäuml, 2018) */
  let his = false;
  async function readOff(me){
    await finishing();           /* let "ready!" finish if he was quick */
    if(me !== life) return;
    for(const w of wagons){
      if(!his && w === wagons.at(-1) && app.state.sayIt && L.canSay(app.state, w.ch)){ his = true; await yourTurn(w.seat.firstChild, { here: () => me === life, reduced: app.reduced }); if(me !== life) return; }
      jiggle(w.seat.firstChild, app.reduced);
      if(!await V.next(() => me === life, V.nameClip(w.ch))) return;
    }
  }

  function tapEngine(){
    if(phase === "ready") return depart();
    horn(); puff();
    jiggle(engine.firstChild, app.reduced);
    if(phase === "go" && rate > .5){                  /* faster! */
      goTo(1.9, 250);
      clearTimeout(boost);
      const me = life;
      boost = setTimeout(() => { if(me === life && rate > 1) goTo(1, 600); }, 1100);
    }
  }

  /* ---------- everything answers ---------- */
  function thing(cls, x, y, html, ms){
    const e = document.createElement("i");
    e.className = cls; e.innerHTML = html || "";
    e.style.left = x + "px"; e.style.top = y + "px";
    world.appendChild(e);
    setTimeout(() => e.remove(), ms);
    return e;
  }
  /* things standing in the grass go past with it */
  function blowPast(e){
    if(app.reduced) return;
    e.animate([{ translate: "0 0" }, { translate: -size.W * 1.3 + "px 0" }], { duration: size.W * 1.3 / speed() * 1000, fill: "forwards" });
  }
  function flower(x, y){
    if(world.querySelectorAll(".flower").length > 14) world.querySelector(".flower").remove();
    const h = world.dataset.place === "snow" ? 205 : [340, 48, 280, 15, 200][Math.floor(Math.random() * 5)];
    const petals = [0, 72, 144, 216, 288].map(a => `<ellipse cx="20" cy="9" rx="7" ry="9" transform="rotate(${a} 20 20)"/>`).join("");
    const f = thing("flower", x, y, `<svg viewBox="0 0 40 40"><g fill="hsl(${h} 85% 76%)">${petals}</g><circle cx="20" cy="20" r="6" fill="#ffd23f"/></svg>`, 9000);
    if(rate > .5) blowPast(f);
    S.drop();
  }
  function balloon(x, y){
    const h = [4, 48, 145, 205, 328][Math.floor(Math.random() * 5)];
    const b = thing("balloon", x, y, `<svg viewBox="0 0 60 90"><path d="M30 62q8 12 0 26" stroke="#fff" stroke-width="2" fill="none"/><path d="M26 66h8l-4-7z" fill="hsl(${h} 75% 52%)"/><ellipse cx="30" cy="32" rx="25" ry="30" fill="hsl(${h} 80% 62%)"/><ellipse cx="21" cy="20" rx="6" ry="9" fill="#fff" opacity=".6"/></svg>`, 6000);
    b.addEventListener("pointerdown", e => { e.preventDefault(); e.stopPropagation(); S.pop(1); b.remove(); if(!target) V.reactIfQuiet("pop"); });
    S.drop();
  }
  /* In a home and in front of the Beis Hamikdash: light, wherever he touches, and every one a note higher */
  let notes = 0;
  function glint(x, y){
    const had = world.querySelectorAll(".glint"); if(had.length > 7) had[0].remove();
    thing("glint", x, y, `<svg viewBox="-50 -50 100 100"><g fill="#ffd34d">${[0, 45, 90, 135, 180, 225, 270, 315].map((a, i) => `<path transform="rotate(${a}) translate(0 ${i % 2 ? -34 : -24}) scale(${i % 2 ? .8 : 1.15})" d="M0-8L2-2 8 0 2 2 0 8-2 2-8 0-2-2z"/>`).join("")}</g></svg>`, 1150);
    S.chime(notes++);
  }
  function rain(cloud){
    const c = cloud.getBoundingClientRect(), b = world.getBoundingClientRect();
    if(!app.reduced) for(let i = 0; i < 12; i++){
      const d = thing("rain", c.left - b.left + Math.random() * c.width, c.bottom - b.top, "", 1500);
      d.style.animationDelay = Math.random() * .5 + "s"; d.style.setProperty("--fall", size.H * .4 + "px");
    }
    S.splash();
  }
  world.addEventListener("pointerdown", e => {
    if(e.target.closest("button")) return;
    e.preventDefault();
    if(phase === "load") nudgeLater();
    if(e.target.classList.contains("sunny")){ jiggle(e.target, app.reduced); S.sparkle(); if(!target) V.reactIfQuiet("tickle"); return; }
    if(e.target.classList.contains("cloud")) return rain(e.target);
    if(e.target.classList.contains("goal")){ jiggle(e.target, app.reduced); S.sparkle(); if(!target) V.reactIfQuiet("tickle"); return; }      /* the Beis Hamikdash, on its mountain */
    const b = world.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top;
    if(phase === "home" || phase === "there") return glint(x, y);
    if(y > size.rail + 20) flower(x, y); else balloon(x, y);
  });

  function tapWagon(w){
    if(w.full) jiggle(w.seat.firstChild, app.reduced);
    else jiggle(w.el, app.reduced);
    /* its letter is on it: he has shown her which one it is just as well as by touching the letter itself */
    const f = phase === "load" && target && !w.taken && crowd.find(f => f.ch === w.ch && !f.gone); if(f) return tapFriend(f);
    if(target || !V.label(w.ch)) S.tick(3);          /* not while she wants one of them, or is reading off who is on board */
  }

  /* turning the tablet round: start the trip again at the new size */
  let rt = 0;
  window.addEventListener("resize", () => {
    if(app.current !== "train") return;
    clearTimeout(rt);
    rt = setTimeout(() => {
      if(app.current !== "train" || (size.W === world.clientWidth && size.H === world.clientHeight)) return;
      if(phase === "home" && visit){ measure(visit.who.length); turned = true; furnish(); return; }      /* he is still in the same home */
      if(phase === "there"){ measure(company.length); dance(); return; }
      if(phase === "go" && round >= TRIPS){ const who = company; stop(); const me = life; measure(who.length); goThere(me, who).then(() => { if(me === life){ trips++; app.roundOver("train"); } }); return; }      /* nearly there: then they are there */
      if(phase === "go"){ const who = aboard(); stop(); seat(who); visitThem(life); return; }      /* on their way with something in the tank: then they are there, and nobody misses the mitzvah */
      const on = phase === "load" || phase === "ready" ? { row: wagons.map(w => w.ch), gone: wagons.filter(w => w.taken).map(w => w.ch) } : null;      /* nobody he has put on has to get off */
      stop(); trip(on);
    }, 250);
  });

  function stop(){
    life++;
    clearTimeout(idle); clearTimeout(auto); clearInterval(puffs); clearInterval(ramp); clearTimeout(boost);
    setRate(0); scenery = []; leaveHome(); Tune.want(false);
    world.querySelectorAll(".train,.waiting,.puff,.flower,.balloon,.rain,.treat").forEach(e => e.remove());
    train = engine = null; crowd = []; wagons = [];
  }
  /* the same, solid: see rail.js */
  const solid = railway(world, { rate: () => rate, speed, fast: () => .8, out: () => phase === "go" /* on the way, and not at a stop */ });
  let down = () => {};

  return {
    enter(){ stop(); round = 0; his = turned = false; byTrain = byRail(app.state.deeds); world.dataset.ride = byTrain ? "train" : "tank"; app.show("train"); setting(); trip(); down(); down = real(app, "train", world, solid); },
    freeze(){ V.hush(); clearInterval(puffs); clearTimeout(idle); },
    thaw(){ if(phase === "home" && visit && !visit.done) visit.wait(); if(phase === "load"){ if(target) askFor(target); nudgeLater(); } if(train && train.classList.contains("rolling")) roll(true); },
    leave(){ stop(); down(); }
  };
}
