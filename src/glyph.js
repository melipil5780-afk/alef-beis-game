import { font } from "./art.js";
/* Wait for her fonts, so a letter is never drawn in the wrong shape first. */
export async function ready(){
  try {
    await Promise.all([document.fonts.load(font(100)), document.fonts.ready]);
  } catch {}
}
