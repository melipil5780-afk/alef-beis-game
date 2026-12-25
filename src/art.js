/* Pictures, and letters that are somebody.
 *
 * A picture says what the Hebrew word means before the English does. Kosher animals only,
 * and nothing frightening. */
import { wordOf, KOMETZ, bare } from "./letters.js";

export const wordFor = c => { const w = wordOf(c); return w ? w[0] : null; };

const svg = body => `<svg viewBox="0 0 100 100" aria-hidden="true">${body}</svg>`;

const DRAWN = {
  gan: svg(`<path d="M4 92q46-14 92 0v6H4z" fill="#8cc56d"/><path d="M12 62h76v26H12z" fill="none"/><g fill="#fff" stroke="#c9b48c" stroke-width="2"><path d="M8 90V62l5-6 5 6v28zM26 90V62l5-6 5 6v28zM64 90V62l5-6 5 6v28zM82 90V62l5-6 5 6v28z"/><path d="M4 68h32v5H4zM64 68h32v5H64z"/></g>
    <g stroke="#3f8f45" stroke-width="4" fill="none" stroke-linecap="round"><path d="M50 92V44M50 74q-10-2-13-12M50 68q10-2 13-12M24 60V36M76 60V36"/></g>
    <g fill="#ef5d8c"><circle cx="50" cy="24" r="8"/><circle cx="39" cy="32" r="8"/><circle cx="43" cy="44" r="8"/><circle cx="57" cy="44" r="8"/><circle cx="61" cy="32" r="8"/></g><circle cx="50" cy="35" r="7" fill="#ffd44d"/>
    <g fill="#5a9fe0"><circle cx="24" cy="20" r="6"/><circle cx="16" cy="27" r="6"/><circle cx="19" cy="36" r="6"/><circle cx="29" cy="36" r="6"/><circle cx="32" cy="27" r="6"/></g><circle cx="24" cy="29" r="5" fill="#fff3bf"/>
    <g fill="#f6a623"><circle cx="76" cy="20" r="6"/><circle cx="68" cy="27" r="6"/><circle cx="71" cy="36" r="6"/><circle cx="81" cy="36" r="6"/><circle cx="84" cy="27" r="6"/></g><circle cx="76" cy="29" r="5" fill="#fff3bf"/>`),
  challah: svg(`<ellipse cx="50" cy="80" rx="46" ry="9" fill="#e9eef2" stroke="#b9c6d0" stroke-width="2"/>
    <path d="M6 64c0-22 20-36 44-36s44 14 44 36c0 14-88 14-88 0z" fill="#c9792f"/>
    <g fill="#e39a45" stroke="#a85f20" stroke-width="2.5"><ellipse cx="20" cy="58" rx="14" ry="11" transform="rotate(-38 20 58)"/><ellipse cx="36" cy="46" rx="16" ry="12" transform="rotate(32 36 46)"/><ellipse cx="50" cy="60" rx="17" ry="12" transform="rotate(-34 50 60)"/><ellipse cx="65" cy="46" rx="16" ry="12" transform="rotate(32 65 46)"/><ellipse cx="80" cy="59" rx="14" ry="11" transform="rotate(-30 80 59)"/></g>
    <g fill="#fff1cf"><circle cx="33" cy="42" r="1.8"/><circle cx="40" cy="47" r="1.8"/><circle cx="48" cy="56" r="1.8"/><circle cx="55" cy="61" r="1.8"/><circle cx="63" cy="42" r="1.8"/><circle cx="70" cy="48" r="1.8"/><circle cx="20" cy="55" r="1.8"/><circle cx="80" cy="56" r="1.8"/></g>`),
  tallis: svg(`<path d="M12 14h76v66H12z" fill="#fffdf6" stroke="#cfc6b0" stroke-width="2.5"/><g fill="#2f3b52"><path d="M20 14h6v66h-6zM30 14h3v66h-3zM74 14h6v66h-6zM67 14h3v66h-3z"/></g><path d="M36 14h28v9H36z" fill="#d9dfe8" stroke="#aab4c4" stroke-width="2"/>
    <g stroke="#e9dfc4" stroke-width="5" stroke-linecap="round"><path d="M15 80v15M21 80v14M79 80v14M85 80v15"/></g><g stroke="#b7a983" stroke-width="1.5"><path d="M15 80v15M21 80v14M79 80v14M85 80v15M39 80v7M45 80v7M51 80v7M57 80v7M62 80v7"/></g>`),
  sukkah: svg(`<path d="M12 36h76v54H12z" fill="#e6b877" stroke="#9a6a35" stroke-width="3"/><g stroke="#c08d4d" stroke-width="2.5"><path d="M24 36v54M36 36v54M64 36v54M76 36v54"/></g><path d="M38 48h24v42H38z" fill="#fff0c9" stroke="#9a6a35" stroke-width="3"/>
    <g fill="#4f9d4b"><path d="M4 36q4-14 18-14 6-10 18-8 10-8 20 0 12-2 18 8 14 0 18 14z"/></g><g stroke="#2f7a38" stroke-width="3" stroke-linecap="round"><path d="M12 32l10-6M28 32l8-12M46 32l2-14M58 32l6-12M74 32l10-6"/></g>
    <g><circle cx="44" cy="55" r="4" fill="#d8344a"/><circle cx="56" cy="55" r="4" fill="#f6a623"/><path d="M44 48v4M56 48v4" stroke="#7a5a30" stroke-width="1.5"/></g>`),
  rimon: svg(`<path d="M40 22l-5-14 9 6 6-9 6 9 9-6-5 14z" fill="#c22b3f" stroke="#8e1a2c" stroke-width="2.5" stroke-linejoin="round"/><circle cx="50" cy="56" r="36" fill="#d8344a" stroke="#8e1a2c" stroke-width="3"/>
    <path d="M56 32c18 2 26 16 22 32-3 12-12 18-20 17-8-12-10-36-2-49z" fill="#fff0d6" stroke="#8e1a2c" stroke-width="2"/><g fill="#b3132d"><circle cx="61" cy="41" r="4.5"/><circle cx="69" cy="48" r="4.500"/><circle cx="60" cy="52" r="4.500"/><circle cx="70" cy="59" r="4.500"/><circle cx="61" cy="63" r="4.500"/><circle cx="67" cy="70" r="4.500"/><circle cx="59" cy="74" r="4"/></g><ellipse cx="32" cy="42" rx="7" ry="11" fill="#fff" opacity=".35" transform="rotate(25 32 42)"/>`),
  torah: svg(`<g fill="#a86f35" stroke="#6f4519" stroke-width="2.5"><rect x="26" y="4" width="8" height="92" rx="4"/><rect x="66" y="4" width="8" height="92" rx="4"/></g><g fill="#f0c04a" stroke="#b98a1c" stroke-width="2"><rect x="20" y="13" width="20" height="6" rx="3"/><rect x="60" y="13" width="20" height="6" rx="3"/><rect x="20" y="84" width="20" height="6" rx="3"/><rect x="60" y="84" width="20" height="6" rx="3"/></g>
    <path d="M18 20q32-7 64 0v64q-32 6-64 0z" fill="#2f5fa8" stroke="#1f3f73" stroke-width="3"/><path d="M18 44q32-5 64 0v8q-32-5-64 0z" fill="#f0c04a"/><path d="M38 34l4 5 8-9 8 9 4-5-2 13H40z" fill="#ffd968" stroke="#b98a1c" stroke-width="1.500"/><path d="M36 62h28M40 69h20" stroke="#f0c04a" stroke-width="3" stroke-linecap="round"/>`),
  yeled: svg(`<path d="M20 98q2-26 30-26t30 26z" fill="#3d8fd1"/><path d="M42 66h16v12q-8 6-16 0z" fill="#efb98c"/><circle cx="50" cy="46" r="25" fill="#f8cda3"/><path d="M25 44q-2-28 25-28t25 28q-6-10-14-13-16 5-36 13z" fill="#6b4323"/><path d="M33 23q17-14 34 0-17 6-34 0z" fill="#1f3f73"/>
    <g fill="#332e27"><circle cx="41" cy="47" r="3.200"/><circle cx="59" cy="47" r="3.200"/></g><path d="M41 56q9 9 18 0" fill="none" stroke="#a3452f" stroke-width="3" stroke-linecap="round"/><g fill="#f2a58c" opacity=".7"><circle cx="34" cy="54" r="4"/><circle cx="66" cy="54" r="4"/></g>`)
};
const EMOJI = {
  ohr:"💡", bayis:"🏠", deles:"🚪", har:"⛰️", vered:"🌹", zayis:"🫒", kochov:"⭐", lev:"❤️", mayim:"💧", ner:"🕯️",
  etz:"🌳", paamon:"🔔", tzipor:"🕊️", keshes:"🌈", shemesh:"☀️", simlah:"👗"
};

/* A picture of a word, or "" when there isn't one he should be shown. */
export function picture(word){
  if(DRAWN[word]) return `<span class="pic">${DRAWN[word]}</span>`;
  if(EMOJI[word]) return `<span class="pic" aria-hidden="true">${EMOJI[word]}</span>`;
  return "";
}

/* In the English game a letter could turn into its word. These stay exactly as they are written. */
export const suitFor = () => null;

/* ---------- a letter with eyes ----------
 * The eyes sit on top of the letter, never inside it, so the shape he is
 * learning stays exactly the shape he will see on a cereal box. */
export const HUES = [4, 28, 145, 205, 268, 328];
export const anyHue = () => HUES[Math.floor(Math.random() * HUES.length)];

/* Hebrew letters are a little lower than capitals, so they are drawn a little bigger. Measured
   from the lettering itself: the top is 65 above the line, and ך ן ף ץ ק go 23 below it. */
export const LETTERING = '"Baloo 2","Arial Hebrew",Arial,sans-serif';
export const GLYPH = { w: 100, h: 130, x: 50, y: 112, size: 122 };
export const font = (px = GLYPH.size) => `800 ${px}px ${LETTERING}`;
/* where the eyes sit across: lamed's neck and the open side of a beis are left clear */
const EYES_AT = { "ל": 63, "\uFB31": 45, "ב": 45, "ר": 46, "ך": 46 };
/* Below the line: drawn that much higher, and they stand on what hangs down, so no feet.
   A kometz hangs below too: the letter hops up to make room for it. Yud floats, as yuds do. */
const HANGS = "קךןףץ", DROP = 20;
const hangs = ch => ch.endsWith(KOMETZ) || HANGS.includes(ch);
export const lineOf = ch => GLYPH.y - (ch.endsWith(KOMETZ) ? DROP + (HANGS.includes(bare(ch)) ? 6 : 2) : hangs(ch) ? DROP : 0);
/* The eyes look over the top of it: the shape he is learning is never covered. The thin ones have
   theirs right above; a shin's look out between its dot and its head. */
const THIN = "יוזן";
const eyesUp = ch => (THIN.includes(bare(ch)) ? 33 : 39) - (GLYPH.y - lineOf(ch));

let made = 0;
export function friend(ch, hue = anyHue(), suit = null){
  const e = EYES_AT[bare(ch)] || 50, up = eyesUp(ch);
  const eye = x => `<g class="eye"><circle cx="${x}" cy="${up}" r="11.5" fill="#fff" stroke="#332e27" stroke-width="2"/>
    <g class="pupil"><circle cx="${x}" cy="${up + 1}" r="5.6" fill="#332e27"/><circle cx="${x + 2}" cy="${up - 1.2}" r="1.9" fill="#fff"/></g></g>`;
  /* its costume, if this one is to have one: see costume.js and dress() */
  const id = "cut" + (suit ? ++made : ""), letter = `x="${GLYPH.x}" y="${lineOf(ch)}" font-size="${GLYPH.size}" text-anchor="middle"`;
  return `<svg class="friend${suit?.face ? " faced" : ""}${suit?.feet === false ? " barefoot" : ""}" viewBox="0 0 ${GLYPH.w} ${GLYPH.h}" aria-hidden="true">
    ${hangs(ch) || ch === "י" ? "" : `<g class="feet"><ellipse cx="37" cy="120" rx="12" ry="6.5" fill="hsl(${hue} 60% 32%)"/>
    <ellipse cx="65" cy="120" rx="12" ry="6.5" fill="hsl(${hue} 60% 32%)"/></g>`}
    ${suit ? `<g class="suit">${suit.under}</g>` : ""}
    <text ${letter}
      fill="hsl(${hue} 74% 47%)" stroke="#fff" stroke-width="7" stroke-linejoin="round" paint-order="stroke">${ch}</text>
    ${ch.endsWith(KOMETZ) ? `<text class="bare" ${letter} fill="hsl(${hue} 74% 47%)">${bare(ch)}</text>` : ""}
    ${suit ? `<clipPath id="${id}"><text ${letter}>${ch}</text></clipPath><g class="suit"><g clip-path="url(#${id})">${suit.paint}</g>${suit.over}</g>` : ""}
    <g class="eyes">${eye(e - 12.5)}${eye(e + 12.5)}</g>
    <path class="shut" d="M${e - 21} ${up}q8.500 8 17 0M${e + 4} ${up}q8.500 8 17 0" fill="none" stroke="#332e27" stroke-width="4" stroke-linecap="round"/></svg>`;
}

/* ---------- small motions shared by the games ---------- */
export function jiggle(el, reduced){
  if(reduced || !el || !el.animate) return;
  el.animate([
    { transform: "translateY(0) scale(1,1)" },
    { transform: "translateY(0) scale(1.14,.84)", offset: .2 },
    { transform: "translateY(-24%) scale(.93,1.1)", offset: .5 },
    { transform: "translateY(0) scale(1.1,.88)", offset: .78 },
    { transform: "translateY(0) scale(1,1)" }
  ], { duration: 520, easing: "ease-out" });
}

/* The same friend with its kometz, or without it again */
export function point(svg, ch, on){
  const hue = /hsl\((\d+)/.exec(svg.querySelector("text").getAttribute("fill"))[1], t = document.createElement("div");
  t.innerHTML = friend(on ? bare(ch) + KOMETZ : bare(ch), +hue); svg.innerHTML = t.firstElementChild.innerHTML; svg._3d = null;
}

/* What she is asking for, at the top of the screen. The letter itself while he is
   meeting it, or when he needs help. After that an ear: this one is for listening. */
const EAR = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" role="img" aria-label="Listen"><path d="M6 9.500a6 6 0 0 1 12 0c0 4-3.500 4.500-3.500 7.500a3.500 3.500 0 0 1-6.500 1.500"/><path d="M9 9.500a3 3 0 0 1 6 0c0 1.800-2 2-2 3.700"/></svg>`;
export const listening = el => ({
  show(ch, listen){ if(ch && listen) el.innerHTML = EAR; else el.textContent = ch || ""; el.className = ch ? "ask chip" : "ask"; }
});
