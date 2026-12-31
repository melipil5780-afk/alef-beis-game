/* Wait for the lettering of the page and the 770 over its door. The letters he learns are drawn (shapes.js), and need nothing. */
export async function ready(){
  try {
    await Promise.all([document.fonts.load('800 100px "Baloo 2"'), document.fonts.ready]);
  } catch {}
}
