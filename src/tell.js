/* Everything about one letter: its name, then with its kometz (not the first time: see hears() in learn.js), then its word and what
 * that means.
 *
 * She names it plain. For "Kometz Beis, bo" the nekudah appears under it, and goes again, so
 * the last thing seen is the letter itself. The other nekudos are read the same way. */
import * as V from "./voice.js";
import { idOf, nekOf, KOMETZ } from "./letters.js";
import { PARTS } from "./parts.js";
import { point, jiggle } from "./art.js";

const HOLD = 1500, HIS = 2800;      /* how long she is quiet for him to say it */

/* "Kometz ... Beis ... bo": the nekudah lights up, then the letter, then the two of them together
 * with a hop, each as she says it. The rest goes pale meanwhile. Children learned most from a
 * Hebrew letters game when what they heard lit up as they heard it (Elimelech and Aram, 2019).
 *
 * Call it just before that recording begins. It goes by where she is in the recording, so it
 * stays with her whatever the phone is doing. `off`: the kometz goes again when she has done. */
export async function follow(svg, ch, { off = false, reduced = false } = {}){
  if(!svg) return; const c = ch.length > 1 ? ch : ch + KOMETZ, now = saying(c);
  if(svg.dataset.ch !== c) point(svg, c, true);
  if(V.spoken(c).length){
    if(!now()) svg.dataset.lit = "mark";
    for(const t = performance.now(); !now() && performance.now() - t < 600;) await V.wait(20);
    /* between two recordings she takes a breath: that is not the end of it */
    for(let was = "", heard = performance.now(); performance.now() - heard < 450; await V.wait(30)){
      const is = now(); if(!is) continue; heard = performance.now(); if(is === was) continue;
      svg.dataset.lit = was = is; if(is === "both") jiggle(svg, reduced);
    }
    delete svg.dataset.lit;
  }
  if(off){ await V.wait(350); point(svg, c, false); }
}
/* What she is at just now. "Kometz Beis, bo" is one recording, and parts.js knows its moments; the other nekudos are
   three, one after another: the nekudah, the letter, and how they read. */
function saying(c){
  if(nekOf(c) === "kometz"){ const clip = V.kometzClip(c), at = PARTS[idOf(c)]; return () => { const s = clip && at ? V.into(clip) : null; return s == null ? "" : s < at[0] ? "mark" : s < at[1] ? "letter" : "both"; }; }
  const [n, l, r] = V.spoken(c); return () => !r ? "" : V.into(n) != null ? "mark" : V.into(l) != null ? "letter" : V.into(r) != null ? "both" : "";
}

/* "Now you say it!", and then quiet, with the letter leaning over to him to hear. Saying a thing
 * aloud helps it stay. Nothing listens and nothing is judged: a child who only watches has done
 * nothing wrong, and gets everything that comes next just the same. So no "You said it!" either,
 * which she couldn't know. A tap once it is his turn means he is ready to go on. */
export async function yourTurn(svg, { here = () => true, reduced = false } = {}){
  const line = V.yoursClip(); if(!line || !svg || !here()) return;
  if(!await V.say(line) || !here()) return;
  let go = false; const from = performance.now(), tap = () => { if(performance.now() - from > 900) go = true; };
  document.addEventListener("pointerdown", tap, { capture: true, passive: true });
  const lean = reduced ? null : svg.animate([{ transform: "none" }, { transform: "scale(1.16) rotate(-7deg)", offset: .16 }, { transform: "scale(1.16) rotate(-4deg)", offset: .5 }, { transform: "scale(1.16) rotate(-7deg)", offset: .84 }, { transform: "none" }], { duration: HIS, easing: "ease-in-out" });
  while(!go && here() && performance.now() - from < HIS){ V.keep(200); await V.wait(60); }
  document.removeEventListener("pointerdown", tap, { capture: true }); if(go) lean?.cancel();
}

/* `here` says whether this is still the screen. Resolves true if she got to the end.
   `onWord` is called as she gets to the word, for the picture. `onRead` gives back who is to wear
   the kometz, when it isn't this one. `yours`: and then he may say it. */
export async function tell(svg, ch, { word = true, kometz = true, english = true, here = () => true, onWord = () => {}, onRead = null, yours = false, reduced = false } = {}){
  const quiet = async () => { while(here() && V.talking()) await V.wait(120); return here(); };
  if(ch.length > 1){      /* with a nekudah: the whole of it, and that is all there is to tell */
    const all = await V.say(() => { follow(svg, ch, { reduced }); }, ...V.spoken(ch)); if(!await quiet()) return false;
    if(yours && all){ await yourTurn(svg, { here, reduced }); if(!await quiet()) return false; }
    await V.wait(300); return all && here();
  }
  const k = kometz && V.kometzClip(ch), w = word ? V.wordLines(ch, english) : [];
  let whole = await V.say(V.letterClip(ch));
  if(!await quiet()) return false;
  if(!k && yours && whole){ await V.wait(150); await yourTurn(svg, { here, reduced }); if(!await quiet()) return false; }
  if(k){
    const who = onRead ? onRead() : svg;
    if(!onRead) point(who, ch, true);
    await V.wait(250); if(!await quiet()) return false;
    whole = await V.say(() => { follow(who, ch, { reduced }); }, k) && whole;
    await V.wait(yours && V.yoursClip() ? 150 : 450); if(!await quiet()) return false;
    if(yours && whole){ await yourTurn(who, { here, reduced }); if(!await quiet()) return false; }
    if(!onRead) point(who, ch, false);
  }
  if(word){
    onWord();
    const held = V.wait(w.length || !yours || !V.yoursClip() ? HOLD : 0);      /* one with no word of its own: he has had his quiet moment */
    if(w.length) whole = await V.say(...w) && whole;
    await held; if(!await quiet()) return false;
  }
  return whole && here();
}
