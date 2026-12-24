/* Everything about one letter: its name, then with its kometz, then its word and what that means.
 *
 * She names it plain. For "Kometz Beis, bo" the nekudah appears under it, and goes again, so
 * the last thing seen is the letter itself. */
import * as V from "./voice.js";
import { point } from "./art.js";

const HOLD = 1500;

/* `here` says whether this is still the screen. Resolves true if she got to the end.
   `onWord` is called as she gets to the word, for the picture. */
export async function tell(svg, ch, { word = true, kometz = true, english = true, here = () => true, onWord = () => {} } = {}){
  const quiet = async () => { while(here() && V.talking()) await V.wait(120); return here(); };
  const k = kometz && V.kometzClip(ch), w = word ? V.wordLines(ch, english) : [];
  let whole = await V.say(V.letterClip(ch));
  if(!await quiet()) return false;
  if(k){
    point(svg, ch, true);
    await V.wait(250); if(!await quiet()) return false;
    whole = await V.say(k) && whole;
    await V.wait(450); if(!await quiet()) return false;
    point(svg, ch, false);
  }
  if(word){
    onWord();
    const held = V.wait(HOLD);
    if(w.length) whole = await V.say(...w) && whole;
    await held; if(!await quiet()) return false;
  }
  return whole && here();
}
