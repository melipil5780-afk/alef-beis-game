/* The Alef-Beis: every letter a child is taught by its own name, in order.
 *
 * The way of teaching is the Chabad one (Sefer HaMinhagim, "Teaching Alef-Beis"): letters
 * together with the nekudos, naming the nekudah, then the letter, then reading the two
 * together: "patach-gimmel, ga". So there is no recording of a bare sound ("b-b-b").
 *
 * The English spellings only tell her which letter is meant. How it is SAID is hers:
 * Ashkenazi, the Chabad way, as she says it at home.
 *
 * Words: Lashon Kodesh, kosher only, easy to draw, nothing frightening. No word begins
 * with veis, chof, fei or sof, so those have none. None is spelled so that said the
 * Ashkenazi way it sounds like a different English word (dag, a fish, would be "dog"). */
import { CLIPS } from "./clips.js";

/* Each `ch` is a single character, the dot included, so a letter can be a key. `soon` is a word out
   of Yiddishkeit that takes the place of the other one as soon as she has recorded it. */
export const ALEF_BEIS = [
  { id: "alef",    ch: "א",  name: "Alef",    word: ["ohr", "אוֹר", "light"], soon: ["esrog", "אֶתְרוֹג", "esrog"] },
  { id: "beis",    ch: "בּ",  name: "Beis",    word: ["bayis", "בַּיִת", "house"] },
  { id: "veis",    ch: "ב",  name: "Veis" },
  { id: "gimmel",  ch: "ג",  name: "Gimmel",  word: ["gan", "גַּן", "garden"] },
  { id: "daled",   ch: "ד",  name: "Daled",   word: ["deles", "דֶּלֶת", "door"] },
  { id: "hei",     ch: "ה",  name: "Hei",     word: ["har", "הַר", "mountain"] },
  { id: "vov",     ch: "ו",  name: "Vov",     word: ["vered", "וֶרֶד", "rose"] },
  { id: "zayin",   ch: "ז",  name: "Zayin",   word: ["zayis", "זַיִת", "olive"] },
  { id: "ches",    ch: "ח",  name: "Ches",    word: ["challah", "חַלָּה", "challah"] },
  { id: "tes",     ch: "ט",  name: "Tes",     word: ["tallis", "טַלִּית", "tallis"] },
  { id: "yud",     ch: "י",  name: "Yud",     word: ["yeled", "יֶלֶד", "child"] },
  { id: "kof",     ch: "כּ",  name: "Kof", word: ["kochov", "כּוֹכָב", "star"] },
  { id: "chof",    ch: "כ",  name: "Chof" },
  { id: "lamed",   ch: "ל",  name: "Lamed",   word: ["lev", "לֵב", "heart"], soon: ["lulav", "לוּלָב", "lulav"] },
  { id: "mem",     ch: "מ",  name: "Mem",     word: ["mayim", "מַיִם", "water"], soon: ["menorah", "מְנוֹרָה", "menorah"] },
  { id: "nun",     ch: "נ",  name: "Nun",     word: ["ner", "נֵר", "candle"] },
  { id: "samech",  ch: "ס",  name: "Samech",  word: ["sukkah", "סֻכָּה", "sukkah"] },
  { id: "ayin",    ch: "ע",  name: "Ayin",    word: ["etz", "עֵץ", "tree"] },
  { id: "pei",     ch: "פּ",  name: "Pei",     word: ["paamon", "פַּעֲמוֹן", "bell"] },
  { id: "fei",     ch: "פ",  name: "Fei" },
  { id: "tzadik",  ch: "צ",  name: "Tzadik",  word: ["tzipor", "צִפּוֹר", "bird"], soon: ["tzitzis", "צִיצִית", "tzitzis"] },
  { id: "kuf",     ch: "ק",  name: "Kuf",     word: ["keshes", "קֶשֶׁת", "rainbow"], soon: ["kiddush", "קִדּוּשׁ", "kiddush"] },
  { id: "reish",   ch: "ר",  name: "Reish",   word: ["rimon", "רִמּוֹן", "pomegranate"] },
  { id: "shin",    ch: "שׁ",  name: "Shin",    word: ["shemesh", "שֶׁמֶשׁ", "sun"], soon: ["shofar", "שׁוֹפָר", "shofar"] },
  { id: "sin",     ch: "שׂ",  name: "Sin",     word: ["simlah", "שִׂמְלָה", "dress"] },
  { id: "tof",     ch: "תּ",  name: "Tof", word: ["torah", "תּוֹרָה", "Torah"] },
  { id: "sof",     ch: "ת",  name: "Sof" },
];

/* The ones that end a word: a new shape and a new name, nothing else. */
export const FINALS = [
  { id: "final-chof",   ch: "ך", name: "Final Chof" },
  { id: "final-mem",    ch: "ם", name: "Final Mem" },
  { id: "final-nun",    ch: "ן", name: "Final Nun" },
  { id: "final-fei",    ch: "ף", name: "Final Fei" },
  { id: "final-tzadik", ch: "ץ", name: "Final Tzadik" },
];

export const NEKUDOS = [
  { id: "kometz",  mark: "אָ",  name: "Kometz" },
  { id: "patach",  mark: "אַ",  name: "Patach" },
  { id: "tzeirei", mark: "אֵ",  name: "Tzeirei" },
  { id: "segol",   mark: "אֶ",  name: "Segol" },
  { id: "sheva",   mark: "אְ",  name: "Sheva" },
  { id: "cholam",  mark: "אֹ",  name: "Cholam" },
  { id: "chirik",  mark: "אִ",  name: "Chirik" },
  { id: "kubutz",  mark: "אֻ",  name: "Kubutz (three dots)" },
  { id: "shuruk",  mark: "אוּ", name: "Shuruk (the vov with a dot)" },
];
/* A shuruk and a kubutz make the same sound (30 December 2026: "the shuruk and kubutz make same sound"). So the shuruk has
   no recordings of its own: how it reads is said with hers of the kubutz, after its own name. */
export const SOUNDS_AS = { shuruk: "kubutz" };

/* A letter that comes after another one, once that one is known: without its dot, or at the end of a word. */
const by = Object.fromEntries([...ALEF_BEIS, ...FINALS].map(l => [l.id, l.ch]));
export const AFTER = Object.fromEntries([["veis", "beis"], ["chof", "kof"], ["fei", "pei"], ["sin", "shin"], ["sof", "tof"],
  ["final-chof", "chof"], ["final-mem", "mem"], ["final-nun", "nun"], ["final-fei", "fei"], ["final-tzadik", "tzadik"]].map(([a, b]) => [by[a], by[b]]));

/* ---------- a letter with its nekudah ----------
 * A reading ("ba") is written as the letter and then the nekudah's own sign, one string: "בַּ". A letter is
 * always one character, so everything after the first is the nekudah (a shuruk's is two: the vov and its dot). */
export const SIGN = Object.fromEntries(NEKUDOS.map(n => [n.id, n.mark.normalize("NFD").slice(1)]));
export const KOMETZ = SIGN.kometz;
const all = Object.fromEntries([...ALEF_BEIS, ...FINALS].map(l => [l.ch, l])), named = Object.fromEntries(NEKUDOS.map(n => [SIGN[n.id], n]));
export const bare = c => c.length > 1 ? c[0] : c;
/* which nekudah it has: "patach", or null for a letter by itself */
export const nekOf = c => c.length > 1 ? named[c.slice(1)].id : null;
export const withNek = (c, id) => bare(c) + SIGN[id];
/* The five that end a word take none here (a final chof does, and comes with reading words). A vov is not given a
   shuruk: that would be two vovs, and he would be looking for the letter. */
export const takes = (c, id) => ALEF_BEIS.some(l => l.ch === c) && !(id === "shuruk" && c === "ו");
export const idOf = c => all[bare(c)].id;
export const nameOf = c => all[bare(c)].name;
export const wordOf = c => { const l = all[bare(c)]; return l.soon && CLIPS.word.includes("word-" + l.soon[0]) ? l.soon : l.word || null; };
