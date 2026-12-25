/* Everything about one letter: its name, then with its kometz, then its word and what that means.
 *
 * She names it plain. For "Kometz Beis, bo" the nekudah appears under it, and goes again, so
 * the last thing seen is the letter itself. */
import * as V from "./voice.js";
import { idOf } from "./letters.js";
import { PARTS } from "./parts.js";
import { point, jiggle } from "./art.js";

const HOLD = 1500;

/* "Kometz ... Beis ... bo": the nekudah lights up, then the letter, then the two of them together
 * with a hop, each as she says it. The rest goes pale meanwhile. Children learned most from a
 * Hebrew letters game when what they heard lit up as they heard it (Elimelech and Aram, 2019).
 *
 * Call it just before that recording begins. It goes by where she is in the recording, so it
 * stays with her whatever the phone is doing. `off`: the kometz goes again when she has done. */
export async function follow(svg, ch, { off = false, reduced = false } = {}){
  const clip = V.kometzClip(ch), at = PARTS[idOf(ch)]; if(!svg) return;
  if(!svg.querySelector(".bare")) point(svg, ch, true);
  if(clip && at){
    if(V.into(clip) == null) svg.dataset.lit = "mark";
    for(const t = performance.now(); V.into(clip) == null && performance.now() - t < 600;) await V.wait(20);
    for(let s, was = ""; (s = V.into(clip)) != null; await V.wait(30)){
      const now = s < at[0] ? "mark" : s < at[1] ? "letter" : "both"; if(now === was) continue;
      svg.dataset.lit = was = now; if(now === "both") jiggle(svg, reduced);
    }
    delete svg.dataset.lit;
  }
  if(off){ await V.wait(350); point(svg, ch, false); }
}

/* `here` says whether this is still the screen. Resolves true if she got to the end.
   `onWord` is called as she gets to the word, for the picture. `onRead` gives back who is to wear
   the kometz, when it isn't this one. */
export async function tell(svg, ch, { word = true, kometz = true, english = true, here = () => true, onWord = () => {}, onRead = null, reduced = false } = {}){
  const quiet = async () => { while(here() && V.talking()) await V.wait(120); return here(); };
  const k = kometz && V.kometzClip(ch), w = word ? V.wordLines(ch, english) : [];
  let whole = await V.say(V.letterClip(ch));
  if(!await quiet()) return false;
  if(k){
    const who = onRead ? onRead() : svg;
    if(!onRead) point(who, ch, true);
    await V.wait(250); if(!await quiet()) return false;
    whole = await V.say(() => { follow(who, ch, { reduced }); }, k) && whole;
    await V.wait(450); if(!await quiet()) return false;
    if(!onRead) point(who, ch, false);
  }
  if(word){
    onWord();
    const held = V.wait(HOLD);
    if(w.length) whole = await V.say(...w) && whole;
    await held; if(!await quiet()) return false;
  }
  return whole && here();
}
