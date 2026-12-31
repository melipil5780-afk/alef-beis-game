/* Learning it late: a quiet page in words, for somebody older who is learning to read it now.
 *
 * Nobody here is called a child, nothing jumps, and it doesn't talk until it is asked to. What a lesson is made
 * of, and why, is in lessons.js. This is what it looks like: the page to begin from, with the whole chart on it,
 * and the cards of a sitting, one at a time.
 *
 *   teach  what is new, told in a line or two
 *   hear   the recording says it, and it is found among three or four
 *   say    it is read out loud first, and then heard. Whether it was right, only the reader can say
 *   line   six of them, read from right to left without stopping, as on a page */
import * as V from "./voice.js";
import * as S from "./sfx.js";
import * as R from "./rows.js";
import * as Z from "./lessons.js";
import * as L from "./learn.js";
import { sign, onCard, nekudah } from "./art.js";
import { nameOf, idOf, nekOf, bare } from "./letters.js";
import { chart } from "./chart.js";

const EAR = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6 9H3v6h3l5 4V5z" fill="currentColor" stroke="none"/><path d="M16 9a4 4 0 0 1 0 6"/><path d="M19 6.500a8 8 0 0 1 0 11"/></svg>`;
const CROSS = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>`;
const what = c => nekOf(c) ? Z.nekName(nekOf(c)) + " " + nameOf(c) : nameOf(c);
const note = c => Z.NOTES[idOf(c)] || (L.little(bare(c)) ? `${nameOf(L.base(bare(c)))}, at the end of a word.` : "");
/* the whole of it: "Kometz Beis, bo". And only how it reads: "bo" */
const whole = c => V.called(c, c.length > 1), only = c => V.called(c, V.ONLY);

export function makeLate(app){
  const root = app.$("#late"); let life = 0, cards = [], all = 1, lesson = null, before = 0, keys = {}, wide = 0, shown = [];
  const $ = q => root.querySelector(q), on = (q, f) => { const b = typeof q === "string" ? $(q) : q; if(b) b.addEventListener("click", f); return b; };
  const say = async (...clips) => { V.hush(); return V.say(...clips.filter(Boolean)); };
  const focus = q => { const b = $(q); if(b) b.focus({ preventScroll: true }); };
  /* the page is new: from the top, and nothing of the old one goes on */
  function page(html, name){ life++; keys = {}; root.className = name; root.innerHTML = html; root.scrollTop = 0; app.$("#scLate").scrollTop = 0; return life; }

  /* ---------- the page to begin from ---------- */
  function front(){
    const s = app.state, n = Z.known(s), l = Z.next(s), due = Z.due(s, 99).length, waits = !l && Z.LESSONS.find(l => !Z.done(s, l)), begun = (s.read || []).length > 0; lesson = null; cards = [];
    const shaky = Z.before(s, l), small = l && (l.cells.length ? l.cells : Z.LESSONS[1].cells).slice(0, 9); V.ready(...L.NEK.map(V.nekClip)); V.readyFor([...Z.due(s, 8), ...(small || [])]);
    const next = shaky ? `<div class="next"><div class="words"><p class="k">Before the next lesson</p><h3>Go over ${Z.nekName(shaky)}</h3><p>It doesn't come out right every time yet. Once it does, ${Z.nekName(l.row)} is easier to tell apart from it.</p></div><div class="few" dir="rtl">${nekudah(shaky)}</div><button type="button" class="main" id="lateShaky">Go over it</button></div><button type="button" class="second" id="lateGo">Go on to ${Z.nekName(l.row)} anyway</button>`
      : l ? `<div class="next"><div class="words"><p class="k">${begun ? "Next lesson" : "First lesson"}</p><h3>${l.title}</h3><p>${begun && due ? `First ${Math.min(8, due)} from before, then ${l.cells.length} new ones.` : l.cells.length ? `${l.cells.length} new ones.` : "And then the first three letters."} About five minutes.</p></div><div class="few" dir="rtl">${small.map(c => sign(c, false, "row")).join("")}</div><button type="button" class="main" id="lateGo">${begun ? "Start" : "Begin"}</button></div>`
      : waits ? `<div class="next"><div class="words"><p class="k">Next lesson</p><h3>${waits.title}</h3><p>It opens as soon as its readings are recorded. Until then, going over what you know keeps it.</p></div><div class="few" dir="rtl">${nekudah(waits.row)}</div><button type="button" class="main" id="lateOver">Go over it</button></div>`
      : `<div class="next"><div class="words"><p class="k">All the lessons are done</p><h3>Every letter with every nekudah</h3><p>Go over it now and then, and it stays. Reading words comes after this.</p></div><button type="button" class="main" id="lateOver">Go over it</button></div>`;
    page(`<header class="top"><h2>Learn to read</h2><p>${n ? `You can read <b>${n}</b> of ${Z.TOTAL}.` : `${R.lettersOf("kometz").length} letters and ${L.NEK.length} nekudos, three at a time. A few minutes a day is enough.`}</p>${n ? `<div class="bar" aria-hidden="true"><i style="width:${n / Z.TOTAL * 100}%"></i></div>` : ""}</header>
      ${next}${l && due && !shaky ? `<button type="button" class="second" id="lateOver">Only go over what I know</button>` : ""}
      <section class="whole"><h3>Every letter with every nekudah</h3><p>${n ? "Tap one you have read to hear it. Dark: read. Green: known, right again and again on more than one day." : "This fills up as you go. Tap a letter to hear its name."}</p><div class="hold"></div></section>
      <details><summary>All the lessons</summary><ol>${Z.LESSONS.map((x, i) => `<li><button type="button" data-lesson="${i}" ${Z.ready(s, x) ? "" : "disabled"}><span>${x.title}${Z.ready(s, x) ? "" : " (not recorded yet)"}</span><span class="cs" dir="rtl">${x.row === R.NAMES || x.row === "kometz" ? x.cells.map(bare).join(" ") : ""}</span><em>${Z.done(s, x) ? "done" : ""}</em></button></li>`).join("")}</ol></details>`, "front");
    draw(); on("#lateGo", () => begin(l)); on("#lateOver", () => begin(null)); on("#lateShaky", () => begin(null, shaky)); for(const b of root.querySelectorAll("[data-lesson]")) on(b, () => begin(Z.LESSONS[+b.dataset.lesson]));
  }
  function draw(){ const h = $(".hold"); if(h){ wide = root.clientWidth; chart(h, app.state.town, h.clientWidth); } }
  /* the settings are in the corner. Not on top of the chart */
  app.$("#scLate").addEventListener("scroll", e => document.body.classList.toggle("down", e.currentTarget.scrollTop > 30), { passive: true });
  addEventListener("resize", () => { if(app.current === "late" && $(".hold") && root.clientWidth !== wide) draw(); });

  /* ---------- a sitting ---------- */
  function begin(l, row = null){
    app.countToday(); lesson = l; cards = l ? Z.sitting(app.state, l) : Z.practice(app.state, Math.random, 10, row); all = Math.max(1, cards.length); before = Z.known(app.state);
    V.readyFor([...cards.map(x => x.c), ...(l ? l.cells : [])]); step();
  }
  const frame = (html, name) => { const me = page(`<header class="topbar"><button type="button" class="icon" id="lateStop" aria-label="Stop for now">${CROSS}</button><div class="bar" role="progressbar" aria-label="How far" aria-valuemin="0" aria-valuemax="${all}" aria-valuenow="${Math.max(0, all - cards.length)}"><i style="width:${Math.max(3, (1 - cards.length / all) * 100)}%"></i></div></header><div class="card">${html}</div>`, "sit " + name); on("#lateStop", () => { V.hush(); app.save(); front(); }); return me; };
  function step(){ app.save(); const x = cards[0]; if(!x) return end(); ({ teach, hear, say: read, line })[x.kind](x); }
  function go(){ cards.shift(); step(); }
  /* he, or she, had it or not. A card that was missed comes back in a moment */
  function mark(x, ok, tapped = null, group = null){ R.answer(app.state, x.c, ok, tapped, false, group); cards.shift(); if(!ok){ Z.again(cards, x); all++; } }

  /* what is new */
  function teach(x){
    const l = x.lesson, pages = []; for(const c of l.cells) R.meet(app.state, c);
    if(!l.cells.length) pages.push(() => `<h3>How it works</h3>${HOW}<ul>${l.say.map(t => `<li>${t}</li>`).join("")}</ul>`);
    else if(l.row === "kometz" || l.row === R.NAMES) l.cells.forEach((c, i) => pages.push(() => `<p class="k">New: ${i + 1} of ${l.cells.length}</p><div class="big" role="img" aria-label="${what(c)}">${sign(c)}</div><h3>${nameOf(c)}</h3><p>${note(c)}</p>${!i && l.say.length ? `<p class="soft">${l.say.join(" ")}</p>` : ""}<button type="button" class="ear" data-say="${c}">${EAR}<span>Hear it</span></button>`));
    else {
      if(l.first) pages.push(() => `<p class="k">A new nekudah</p><div class="big">${nekudah(l.row)}</div><h3>${Z.nekName(l.row)}</h3><p>${l.say[0]}</p><p class="soft">${l.say[1]}</p><div class="three" dir="rtl">${l.cells.slice(1, 4).map(c => `<button type="button" class="ear tall" data-say="${c}" aria-label="Hear ${what(c)}">${sign(c)}${EAR}</button>`).join("")}</div>`);
      pages.push(() => `<p class="k">${Z.nekName(l.row)}</p><h3>These ${l.cells.length} now</h3><p>${l.first ? "You know these letters already. Try each one, and tap it to hear if you were right." : "The same nekudah with the next letters. Try each one, and tap it to hear."}</p><div class="nine" dir="rtl">${l.cells.map(c => `<button type="button" data-say="${c}" data-only="1" aria-label="Hear ${what(c)}">${onCard(c, "row")}</button>`).join("")}</div>`);
    }
    let i = 0; const show = () => {
      const last = i === pages.length - 1, me = frame(`${pages[i]()}<div class="foot"><button type="button" class="main" id="lateNext">${!last ? "Next" : l.cells.length ? "Start reading" : "The first letters"}</button></div>`, "teach");
      for(const b of root.querySelectorAll("[data-say]")) on(b, () => { b.classList.add("on"); setTimeout(() => b.classList.remove("on"), 500); say(...(b.dataset.only ? only : whole)(b.dataset.say)); });
      on("#lateNext", () => { V.hush(); if(!last){ i++; return show(); } if(!l.cells.length){ done(l); return begin(Z.next(app.state)); } go(); }); focus("#lateNext");
      const first = l.cells.length && !l.first && (l.row === "kometz" || l.row === R.NAMES) ? l.cells[i] : null; if(first) V.wait(350).then(() => { if(me === life) say(...whole(first)); }); else if(l.first && !i) V.wait(350).then(() => { if(me === life) say(V.nekClip(l.row)); });
    }; show();
  }

  /* she says it, and it is found */
  function hear(x){
    const few = L.shuffle(R.group(app.state, x.c, "hear", 4, Math.random, Z.met(app.state)), Math.random); let over = false; shown = few; V.readyFor(few);
    const me = frame(`<p class="k">Listen, and tap the one you hear</p><button type="button" class="ear round" id="lateEar" aria-label="Hear it again">${EAR}</button><div class="pick n${few.length}" dir="rtl">${few.map((c, i) => `<button type="button" data-i="${i}" aria-label="${i + 1}">${sign(c)}</button>`).join("")}</div><div class="foot"><p class="tell" aria-live="polite"></p></div>`, "hear");
    const ask = () => say(...only(x.c)); on("#lateEar", ask); V.wait(300).then(() => { if(me === life && !over) ask(); });
    const tap = i => { const c = few[i]; if(over || !c) return; over = true; const b = $(`[data-i="${i}"]`), right = $(`[data-i="${few.indexOf(x.c)}"]`); right.classList.add("yes"); $(".pick").classList.add("over");
      if(c === x.c){ mark(x, true, null, few); S.tick(4); return void V.wait(750).then(() => { if(me === life) step(); }); }
      b.classList.add("no"); mark(x, false, c, few); $(".tell").innerHTML = `You tapped <b>${what(c)}</b>. This was <b>${what(x.c)}</b>.<small>${why(x.c, c)}</small>`; $(".foot").insertAdjacentHTML("beforeend", `<button type="button" class="main" id="lateNext">Go on</button>`); on("#lateNext", () => { V.hush(); step(); }); focus("#lateNext"); keys.Enter = null;
      V.wait(200).then(() => { if(me === life) say(...only(c), ...whole(x.c)); }); };
    few.forEach((_, i) => { on(`[data-i="${i}"]`, () => tap(i)); keys[i + 1] = () => tap(i); }); keys[" "] = ask;
  }
  /* what to look at, to tell the two apart */
  const why = (right, took) => { const letter = bare(right) !== bare(took), t = letter ? Z.NOTES[idOf(right)] || note(right) : Z.SIGNS[nekOf(right)]; return t ? `${letter ? nameOf(right) : Z.nekName(nekOf(right))}: ${t}` : ""; };

  /* read out loud first, and then heard */
  function read(x){
    const isNew = R.cell(app.state.town, x.c)[0] < 2;
    const me = frame(`<p class="k">Say it out loud, then check</p><div class="big" role="img" aria-label="${x.c}">${sign(x.c)}</div><h3 class="tell" aria-live="polite">&nbsp;</h3><div class="foot"><button type="button" class="main" id="lateCheck">Check</button></div>`, "say");
    const check = () => { if(me !== life) return; keys = {}; $(".tell").textContent = what(x.c); say(...(isNew ? whole : only)(x.c));
      $(".foot").innerHTML = `<button type="button" class="ear" id="lateEar">${EAR}<span>Again</span></button><div class="two"><button type="button" class="second" id="lateNo">Not yet</button><button type="button" class="main" id="lateYes">I had it</button></div>`;
      const say2 = ok => { if(me !== life) return; V.hush(); mark(x, ok); if(ok) S.tick(3); step(); }; on("#lateEar", () => say(...whole(x.c))); on("#lateYes", () => say2(true)); on("#lateNo", () => say2(false)); keys = { 1: () => say2(false), 2: () => say2(true), " ": () => say(...whole(x.c)) }; focus("#lateYes"); };
    on("#lateCheck", check); focus("#lateCheck");
  }

  /* a line, from right to left */
  function line(){
    const cs = Z.line(app.state, lesson ? lesson.cells : []); if(!cs) return go(); V.readyFor(cs);
    const missed = new Set(), me = frame(`<p class="k">Read the line out loud, from right to left</p><div class="reads" dir="rtl">${cs.map((c, i) => `<button type="button" data-i="${i}" disabled aria-pressed="false" aria-label="${i + 1}">${onCard(c)}</button>`).join("")}</div><p class="tell soft" aria-live="polite">Without stopping, if you can. Then check.</p><div class="foot"><button type="button" class="main" id="lateCheck">Check</button></div>`, "aloud");
    const b = i => $(`.reads [data-i="${i}"]`);
    on("#lateCheck", async () => {
      $(".foot").innerHTML = ""; $(".tell").textContent = "Listen.";
      for(const [i, c] of cs.entries()){ if(me !== life) return; b(i).classList.add("now"); await say(...only(c)); await V.wait(60); if(me !== life) return; b(i).classList.remove("now"); }
      $(".tell").textContent = "Tap any you didn't have. They come back sooner."; $(".foot").innerHTML = `<button type="button" class="main" id="lateNext">I had them all</button>`; focus("#lateNext");
      cs.forEach((c, i) => { b(i).disabled = false; on(b(i), () => { missed.has(c) ? missed.delete(c) : missed.add(c); b(i).setAttribute("aria-pressed", missed.has(c) ? "true" : "false"); $("#lateNext").textContent = missed.size ? "Go on" : "I had them all"; say(...only(c)); }); });
      on("#lateNext", () => { V.hush(); for(const c of cs) R.answer(app.state, c, !missed.has(c)); go(); });
    }); focus("#lateCheck");
  }

  const done = l => { const s = app.state; s.read = s.read || []; if(l && !s.read.includes(l.id)) s.read.push(l.id); app.save(); };
  function end(){
    done(lesson); R.arrive(app.state); app.save(); const n = Z.known(app.state), more = n - before, l = Z.next(app.state);
    page(`<div class="card end"><p class="k">Done</p><div class="count"><b>${n}</b><span>of ${Z.TOTAL}</span></div><h3>${more > 0 ? `${more} more than before.` : "What you know stays when you come back to it."}</h3><p>${n >= Z.TOTAL ? "You can read every letter with every nekudah." : "A little every day stays with you better than a lot at once."}</p><div class="foot"><button type="button" class="main" id="lateBack">Back to the chart</button>${l && !Z.before(app.state, l) ? `<button type="button" class="second" id="lateMore">One more lesson</button>` : ""}</div></div>`, "sit over"); S.glow(2);
    on("#lateBack", front); on("#lateMore", () => begin(l)); focus("#lateBack");
  }

  addEventListener("keydown", e => { if(app.current !== "late" || e.metaKey || e.ctrlKey || e.altKey || !app.$("#panel").hidden) return; const f = keys[e.key]; if(!f || e.key === " " && e.target.closest("button")) return; e.preventDefault(); f(); });
  return {
    enter(){ app.show("late"); front(); }, leave(){ life++; V.hush(); cards = []; }, again: front,
    look: () => ({ kind: (cards[0] || {}).kind || "", c: (cards[0] || {}).c || "", left: cards.length, all, lesson: lesson && lesson.id, shown })
  };
}
/* what is what, on one letter, and which way it goes */
const HOW = `<svg class="how" viewBox="0 0 340 130" aria-hidden="true"><g fill="none" stroke="#2f6a91" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M76 46h16M76 98h16"/><path d="M322 108H214M224 100l-10 8 10 8"/></g><g class="lab" font-size="15" fill="#5d5346" text-anchor="end"><text x="68" y="51">letter</text><text x="68" y="103">nekudah</text></g><svg x="88" y="4" width="94" height="122" viewBox="0 0 100 130" color="#332e27">${sign(R.at("kometz", R.lettersOf("kometz")[1])).replace(/^<svg[^>]*>|<\/svg>$/g, "")}</svg><g font-size="56" fill="#332e27" text-anchor="middle"><text x="308" y="84">א</text><text x="268" y="84">בּ</text><text x="230" y="84">ג</text></g></svg>`;
