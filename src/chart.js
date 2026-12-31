/* The chart: every letter with every nekudah on one page, and what can be read by now. It is what somebody
 * learning it late sees every time, and what a grown-up sees in the settings of the game for five and six.
 * What is read is dark, what is known (right again and again, on more than one day) is green with a line
 * under it, and what is still to come is faint. A tap says it. */
import * as R from "./rows.js";
import * as L from "./learn.js";
import * as V from "./voice.js";
import { sign, nekudah } from "./art.js";
import { nameOf, takes } from "./letters.js";
import { nekName } from "./lessons.js";

const ROOM = 34;            /* a place needs this much to be read, and to be touched */
/* and these need more than the others: a shin and a sin are wide, and have a dot at either end. A shuruk is two letters, so where
   the nekudos go down the side its whole row is written smaller */
const SHIN = "\uFB2A\uFB2B", WIDE = 1.14, CHOLAM = 1.12, SHURUK = 1.24;
export function chart(el, town, width, { tap = c => V.say(...V.called(c, V.ONLY)) } = {}){
  const letters = R.lettersOf("kometz"), across = width >= (letters.length + 1.6) * ROOM, t = document.createElement("table"); t.className = "chart" + (across ? " across" : ""); t.dir = "rtl"; t.setAttribute("aria-label", "Every letter with every nekudah");
  const among = across ? "row" : "line", wide = (id, c) => across ? (SHIN.includes(c) ? WIDE : 1) * (id === "shuruk" ? SHURUK : 1) : id === "cholam" ? CHOLAM : 1, cols = across ? [1, ...letters.map(c => wide("", c))] : [1, ...L.NEK.map(id => wide(id, ""))], all = cols.reduce((a, b) => a + b, 0);
  const head = id => `<th scope="${across ? "row" : "col"}" title="${nekName(id)}">${nekudah(id)}<span class="sr">${nekName(id)}</span></th>`;
  const letter = c => `<th scope="${across ? "col" : "row"}" class="l"><button type="button" data-c="${c}" aria-label="${nameOf(c)}">${sign(c, true, among, 100 * wide("", c))}</button></th>`;
  const place = (id, c) => { if(!takes(c, id)) return `<td class="none"></td>`; const x = R.at(id, c), lit = R.isLit(town, x), own = R.isOwn(town, x);
    return `<td><button type="button" data-c="${x}" class="${own ? "own" : lit ? "lit" : ""}" ${lit ? "" : "disabled"} aria-label="${nekName(id)} ${nameOf(c)}${own ? ", known" : lit ? ", read" : ", still to come"}">${sign(x, true, among, 100 * wide(id, c))}</button></td>`; };
  t.innerHTML = `<colgroup>${cols.map(w => `<col width="${(100 * w / all).toFixed(3)}%">`).join("")}</colgroup>` + (across
    ? `<thead><tr><td></td>${letters.map(letter).join("")}</tr></thead><tbody>${L.NEK.map(id => `<tr>${head(id)}${letters.map(c => place(id, c)).join("")}</tr>`).join("")}</tbody>`
    : `<thead><tr><td></td>${L.NEK.map(head).join("")}</tr></thead><tbody>${letters.map(c => `<tr>${letter(c)}${L.NEK.map(id => place(id, c)).join("")}</tr>`).join("")}</tbody>`);
  t.addEventListener("click", e => { const b = e.target.closest("button[data-c]"); if(b){ V.hush(); tap(b.dataset.c); } }); el.replaceChildren(t); return across;
}
