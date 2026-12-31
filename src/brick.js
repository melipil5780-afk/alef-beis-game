/* A brick house, and what time of day or year it is in a street. For the street of the bigger children (street.js), and for the
 * road of the little ones' Mitzvah Tank (rail.js). On every door there is a mezuzah.
 */
import { M, chain, rgb, mix } from "./stage.js";
import { mezuzah, GOLD, METAL } from "./things.js";

const WHITE = [.97, .97, .94], STONE = rgb("#ded3bd"), H2 = Math.PI / 2;
/* what time it is, or what time of year: every street has its own */
export const HOURS = {
  morning: { sky: ["#6fc0ea", "#c4e8f7", "#f3f6ec"], ground: ["#86c46a", "#5fa64d"], tree: ["#4f9f45", "#6fbb52"], road: "#7d838c", walk: "#d9d3c4", sunC: [1.12, 1.02, .84], skyC: [.47, .57, .68], gndC: [.36, .36, .30], orb: "#ffe27a" },
  gold:    { sky: ["#7fb6dc", "#ffdfae", "#ffe9c9"], ground: ["#cdb258", "#ad923f"], tree: ["#e0662e", "#f0a030"], road: "#82796f", walk: "#e0cfae", sunC: [1.22, .94, .64], skyC: [.48, .50, .56], gndC: [.40, .32, .22], orb: "#ffd27a" },
  snow:    { sky: ["#93c6e6", "#dcedf7", "#f4f9fc"], ground: ["#eef5fa", "#d6e4ee"], tree: ["#e6f0f6", "#d5e4ee"], road: "#98a3ad", walk: "#eef4f8", sunC: [.90, .86, .78], skyC: [.50, .58, .70], gndC: [.52, .56, .62], orb: "#fff3cf", snow: 1 },
  /* Eretz Yisroel, where the houses are of golden stone */
  eretz:   { sky: ["#4fb2ec", "#bfe6f7", "#f6efdc"], ground: ["#c9c583", "#a9a961"], tree: ["#7f9a58", "#93ab68"], road: "#8d8a84", walk: "#e6d9bd", sunC: [1.22, 1.06, .82], skyC: [.48, .56, .64], gndC: [.42, .38, .28], orb: "#ffe27a", stone: 1 },
  evening: { sky: ["#2c3f86", "#7a78c4", "#f0a9a0"], ground: ["#4c8f72", "#356d5b"], tree: ["#33735f", "#418a6c"], road: "#525a73", walk: "#a8a4b4", sunC: [.72, .66, .84], skyC: [.44, .46, .72], gndC: [.28, .26, .34], orb: "#fff3cf", night: 1 }
};
/* the houses are all brick and no two next to each other the same */
const GOLDEN = ["#ead9b4", "#dcc79c", "#f0e3c8"].map(rgb);
export const BRICK = ["#b5563d", "#c9824f", "#93463c", "#cfa777", "#a8604c", "#bb7159"].map(rgb), DOOR = ["#2f6fb8", "#2f8f5b", "#8a3b8f", "#c9502f", "#1f7f8c", "#b8862a"].map(rgb), TILE = ["#6f7f96", "#a5483a", "#5b6f5d"].map(rgb);

/* One brick house. Its width is 1, the front is at 0 and looks at us; `on` puts a part of it down (parts() in things.js). Which one
   it is (n), how much its light is on, its door open and its shutters shut, from 0 to 1, and `bare`: no mezuzah yet */
export function brick(on, { n = 0, P = HOURS.morning, lit = 0, open = 0, shut = 0, ding = 1, bare = false, fine = false } = {}){
  const C = P.stone ? GOLDEN[n % GOLDEN.length] : BRICK[n % BRICK.length], a = P.stone ? 6 : 11, D = DOOR[(n * 5 + 1) % DOOR.length], R = TILE[n % TILE.length], glow = lit * .85, GL = mix(rgb(P.night ? "#33466f" : fine ? "#8fc6e8" : "#5d86a6"), rgb("#ffd66b"), lit), S = { gloss: .08 };
  on("sharp", M.at(0, -.73, .34, .985, 1.46, .68), C, { kind: 20, a, b: P.stone ? 14 : 25, gloss: .03 }); on("soft", M.at(0, -.025, .30, 1.0, .07, .66), STONE, S); on("sharp", M.at(0, -.648, -.012, .99, .030, .05), STONE, S);
  /* the top of it */
  const kind = n % 3; on("soft", M.at(0, -1.475, .28, 1.02, .085, .78), STONE, S);
  if(kind === 0){ on("gable", M.at(0, -1.51, .34, .96, .25, .66), C, { kind: 20, a, b: P.stone ? 3 : 5, gloss: .03 }); for(const e of [-1, 1]) on("sharp", chain(M.at(e * .248, -1.645, .32), M.rz(e * .482), M.at(0, 0, 0, .60, .035, .74)), P.snow ? WHITE : R, { kind: P.snow ? 0 : 7, b: 7, gloss: .1 }); }
  else if(kind === 1){ on("sharp", M.at(0, -1.545, .30, .90, .09, .60), C, { kind: 20, a, b: 2, gloss: .03 }); on("soft", M.at(0, -1.60, .30, .94, .035, .64), P.snow ? WHITE : STONE, S); for(const e of [-.30, .26]) on("sharp", M.at(e, -1.68, .42, .13, .16, .13), mix(C, [0, 0, 0], .15), { gloss: .03 }); }
  else for(const [w, h] of [[.80, .09], [.54, .17], [.28, .25]]){ on("sharp", M.at(0, -1.51 - h / 2, .10, w, h, .30), C, { kind: 20, a: w * a, b: 4, gloss: .03 }); on("soft", M.at(0, -1.515 - h, .10, w + .03, .030, .33), P.snow ? WHITE : STONE, S); }
  /* the window somebody lives in, and the ledge in front of it */
  on("soft", M.at(0, -1.065, -.018, .76, .76, .06), WHITE, S); on("sharp", M.at(0, -1.065, -.044, .67, .67, .02), GL, { gloss: .7 * (1 - lit), glow }); if(lit < .5) for(const [w, h] of [[.022, .67], [.67, .022]]) on("sharp", M.at(0, -1.065, -.052, w, h, .012), WHITE, S); on("soft", M.at(0, -.690, -.115, .84, .05, .24), WHITE, S);
  for(const e of [-1, 1]) for(let i = 0; i < 2; i++) on("ball", M.at(e * (.375 - i * .060), -.735 - (i % 2) * .012, -.170, .034), [rgb("#ff8fb8"), rgb("#ffe07a"), rgb("#ffffff")][(n + i) % 3], { gloss: .1, cast: false });
  if(shut > .01) for(const e of [-1, 1]){ const T = chain(M.at(e * .345, -1.065, -.075), M.ry(e * (1 - shut) * -1.95), M.at(e * -.170, 0, 0)); on("sharp", chain(T, M.at(0, 0, 0, .336, .66, .028)), D, { gloss: .2 }); for(let i = 0; i < 6; i++) on("soft", chain(T, M.at(0, -.265 + i * .106, -.018, .27, .062, .020)), mix(D, [1, 1, 1], .18), { gloss: .25 }); }
  /* the door, on its hinges, and the light behind it */
  on("soft", M.at(.215, -.335, -.012, .35, .58, .06), WHITE, S); on("sharp", M.at(.215, -.325, -.036, .275, .52, .02), mix(rgb("#3a2f2a"), rgb("#ffd66b"), Math.max(open, lit * .2)), { glow: open * .8 });
  const T = chain(M.at(.078, -.325, -.050), M.ry(open * 1.75)); on("sharp", chain(T, M.at(.1375, 0, 0, .275, .52, .026)), D, { gloss: .35 }); for(const y of [-.12, .11]) on("soft", chain(T, M.at(.1375, y, -.016, .185, .17, .016)), mix(D, [1, 1, 1], .16), { gloss: .35 }); on("ball", chain(T, M.at(.235, .02, -.030, .017)), GOLD, METAL);
  if(!bare) mezuzah(on, .365, -.497, -.055, .80);
  /* `fine`, for the road of the little ones, where they are seen close by: curtains, the sky in the glass, and a stone over the window */
  if(fine){ const cloth = [["#ffffff", "#dfe9f5"], ["#ffe6b0", "#f2cf86"], ["#d9e8fb", "#b4cdec"]][n % 3].map(rgb); on("soft", M.at(0, -1.462, -.030, .80, .055, .09), STONE, S);
    for(const [x, y, w, h] of [[0, -1.065, .67, .67], [-.265, -.375, .30, .34]]){ for(const e of [-1, 1]) for(let i = 0; i < 3; i++) on("soft", M.at(x + e * w * (.455 - i * .062), y + (i - 1) * -h * .03, -.0565, w * .080, h * (.98 - i * .10), .012), mix(cloth[i % 2], rgb("#ffd66b"), lit * .4), { gloss: .05, glow: .12 + glow * .4, cast: false }); on("soft", M.at(x, y - h * .455, -.060, w * 1.0, h * .11, .016), mix(cloth[0], rgb("#ffd66b"), lit * .4), { gloss: .05, glow: .12 + glow * .4, cast: false });
      if(lit < .5) for(const [u, q] of [[-.05, .055], [.07, .025]]) on("sharp", chain(M.at(x + w * u, y + h * .12, -.0545), M.rz(.5), M.at(0, 0, 0, w * q, h * .42, .004)), [1, 1, 1], { glow: .25, gloss: .4, cast: false }); } }
  /* the bell */
  on("disc", chain(M.at(-.010, -.335, -.012), M.rx(H2), M.at(0, 0, 0, .046, .035, .046)), GOLD, METAL); on("ball", M.at(-.010, -.335, -.050 + (ding < .3 ? .012 : 0), .024), rgb("#e8503f"), { gloss: .8, glow: ding < 1 ? .5 : 0 });
  /* the small window, and what he brought them standing in it */
  on("soft", M.at(-.265, -.375, -.012, .37, .41, .06), WHITE, S); on("sharp", M.at(-.265, -.375, -.036, .30, .34, .02), GL, { gloss: .7 * (1 - lit), glow }); on("soft", M.at(-.265, -.170, -.085, .40, .035, .17), WHITE, S);
  for(let i = 0; i < 3; i++) on("soft", M.at(.215, -.012 - i * .024, -.24 + i * .06, .44 - i * .02, .028, .16), STONE, S); on("bush", M.at(-.27, -.055, -.115, .17, .085, .085), rgb(P.snow ? "#e6f0f6" : "#4f9a48"), { kind: 5 });
}
