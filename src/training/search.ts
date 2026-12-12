import { CATEGORIES, DRILLS } from './content';
import { GEAR } from './content/gear';
import { getLang, tr } from '../lib/i18n';
import type { Category, Drill, Fault, Gear, L, TopicShot } from './types';

// The search of the Training module (night run 16./17.10.2026: "Slice" found no drill, "Lag" found 131).
// - a drill is found by its own texts, its topic and the faults that point to it (Slice → the slice drills)
// - short words (up to 3 letters) must be a whole word, 4 letters the start of a word, longer ones anywhere
//   (German compounds: "Länge" in "Längenkontrolle", "putt" in "Dreiputt")
// - a few words golfers use are widened (Nerven → Druck, Nervosität …)
// - drills whose name matches come first

export const norm = (s: string): string =>
  s
    .toLowerCase()
    .replace(/ß/g, 'ss')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/(\d)-(?=[a-z])/g, '$1');

const SYNONYMS: Record<string, string[]> = {
  '3putt': ['dreiputt', 'three-putt', 'threeputt', '3putt'],
  dreiputt: ['dreiputt', 'three-putt', '3putt'],
  dreiputts: ['dreiputt', 'three-putt', '3putt'],
  nerven: ['nerv', 'unter druck', 'under pressure', 'angst', 'beruhig', 'calm'],
  nervos: ['nerv', 'unter druck', 'under pressure', 'angst', 'beruhig', 'calm'],
  angst: ['angst', 'unter druck', 'nerv', 'under pressure'],
  druck: ['unter druck', 'under pressure', 'nerv'],
  aufwarmen: ['aufwarm', 'warm-up', 'warmup', 'einschlagen'],
  einschlagen: ['einschlagen', 'aufwarm', 'warm'],
  tempo: ['tempo', 'rhythmus', 'takt'],
  rhythmus: ['rhythmus', 'tempo', 'takt', 'metronom'],
  takt: ['takt', 'rhythmus', 'metronom'],
  lange: ['lange', 'distanz', 'dosier'],
  langenkontrolle: ['lange', 'distanz', 'dosier', 'lag'],
  zuhause: ['hause', 'home', 'wohnzimmer'],
  hause: ['hause', 'home'],
  hanglage: ['hang', 'slope'],
  hanglagen: ['hang', 'slope'],
  abschlag: ['abschlag', 'driver', 'tee shot'],
  fett: ['fett', 'chunk', 'boden vor dem ball'],
  getoppt: ['topp', 'topping'],
};

// letters of every script are word letters (16.11.2026: Japanese and Chinese words were cut away; the marks stay with
// their letters – バ is ハ and its mark after norm)
const tokens = (s: string) => norm(s).split(/[^\p{L}\p{M}\p{N}]+/u).filter(Boolean);
/** Japanese, Chinese, Korean: no spaces between words – a query word is found anywhere */
const CJK = /[\u3040-\u30ff\u3400-\u9fff\uac00-\ud7af]/;

/** Does the text (already normalized, with its tokens) contain the query word? */
function matchWord(w: string, text: string, toks: string[]): boolean {
  const alts = SYNONYMS[w] ?? [w];
  return alts.some((a) => {
    if (a.includes(' ') || a.includes('-') || CJK.test(a)) return text.includes(a);
    if (a.length <= 3) return toks.includes(a);
    if (a.length === 4) return toks.some((t) => t.startsWith(a));
    return text.includes(a);
  });
}

/** English and German – and in another language the player's own words too (16.11.2026: in French „œuf“ found nothing) */
const both = (x?: L) => {
  if (!x) return '';
  const l = getLang();
  return l === 'en' || l === 'de' ? `${x.en} ${x.de}` : `${x.en} ${x.de} ${tr(x.en, x.de)}`;
};

export interface SearchResult {
  cats: Category[];
  faults: { c: Category; f: Fault; index: number }[];
  drills: Drill[];
  gear: Gear[];
  /** the shots (15./16.11.2026): by name, line, set-up, motion and what to watch, the name hits first */
  shots: { c: Category; s: TopicShot }[];
}

// the faults that point to each drill – their names make the drill findable ("Slice", "Shank", "Dreiputts");
// the texts per language (made on the first search in it)
let drillText: { lang: string; map: Map<string, { text: string; toks: string[] }> } | null = null;
function drillTexts() {
  if (drillText?.lang === getLang()) return drillText.map;
  const FAULT_NAMES = new Map<string, string>();
  for (const c of CATEGORIES) for (const f of c.faults ?? []) for (const id of f.drills ?? []) FAULT_NAMES.set(id, `${FAULT_NAMES.get(id) ?? ''} ${both(f.name)}`);
  const map = new Map(
  DRILLS.map((d) => {
    const c = CATEGORIES.find((x) => x.id === d.cat);
    const text = norm(
      [both(d.name), both(d.goal), both(d.setup), ...d.steps.map(both), ...(d.tips ?? []).map(both), both(d.origin), both(c?.name), FAULT_NAMES.get(d.id) ?? ''].join(' '),
    );
    return [d.id, { text, toks: tokens(text) }];
  }),
  );
  drillText = { lang: getLang(), map };
  return map;
}

export function search(q: string): SearchResult {
  const words = tokens(q.replace(/(\d)-(?=\p{L})/gu, '$1'));
  const empty = { cats: [], faults: [], drills: [], gear: [], shots: [] };
  if (!words.length) return empty;
  const hit = (raw: string) => {
    const text = norm(raw);
    const toks = tokens(text);
    return words.every((w) => matchWord(w, text, toks));
  };
  const nameHit = (d: Drill) => hit(both(d.name));
  const texts = drillTexts();
  const drills = DRILLS.filter((d) => {
    const x = texts.get(d.id)!;
    return words.every((w) => matchWord(w, x.text, x.toks));
  }).sort((a, b) => Number(nameHit(b)) - Number(nameHit(a)));
  return {
    cats: CATEGORIES.filter((c) => hit(`${both(c.name)} ${both(c.short)}`)),
    faults: CATEGORIES.flatMap((c) => (c.faults ?? []).map((f, index) => ({ c, f, index }))).filter(({ f }) => hit(`${both(f.name)} ${both(f.looks)} ${both(f.cause)}`)),
    drills,
    shots: CATEGORIES.flatMap((c) => (c.shots ?? []).map((s) => ({ c, s })))
      .filter(({ c, s }) => hit([both(s.name), both(s.short), both(c.name), ...s.setup.rows.map((r) => both(r.v)), ...[...(s.move.text ?? []), ...(s.move.points ?? []), ...(s.watch.text ?? []), ...(s.watch.points ?? [])].map(both)].join(' ')))
      .sort((a, b) => Number(hit(both(b.s.name))) - Number(hit(both(a.s.name)))),
    gear: GEAR.filter((g) => hit(`${typeof g.name === 'string' ? g.name : both(g.name)} ${typeof g.brand === 'string' ? g.brand : both(g.brand)} ${both(g.what)} ${both(g.why)}`)),
  };
}

// ---------- one ranked list (Sascha 12.12.2026: the new search of the training mockups, "Passt") ----------
// - every kind in one list, the best first: a hit in the name counts most, then the line under it, then the text
// - a typo is forgiven from five letters on ("Slise" → Slice, "Bunkr" fails – too short to guess)
// - goals are understood: "Driver länger" finds the drills for distance, "hohe Bälle" the high shot
// - not every word has to be there: the more words a result has, the higher it stands

export type HitKind = 'shot' | 'fault' | 'drill' | 'topic' | 'gear';
export interface Hit {
  kind: HitKind;
  key: string;
  score: number;
  c?: Category;
  shot?: TopicShot;
  fault?: { f: Fault; index: number };
  drill?: Drill;
  gear?: Gear;
}

// what a golfer wants, in the words of the texts (normalized: "länger" is "langer")
const GOALS: Record<string, string[]> = {
  langer: ['schlagweite', 'carry', 'clubhead speed', 'swing speed', 'schwunggeschwindigkeit', 'schlagerkopfgeschwindigkeit', 'overspeed', 'superspeed', 'more distance', 'longer', 'mehr lange'],
  weiter: ['schlagweite', 'carry', 'clubhead speed', 'swing speed', 'schwunggeschwindigkeit', 'schlagerkopfgeschwindigkeit', 'overspeed', 'superspeed', 'more distance', 'longer', 'mehr lange'],
  weite: ['schlagweite', 'carry', 'clubhead speed', 'swing speed', 'schwunggeschwindigkeit', 'schlagerkopfgeschwindigkeit', 'overspeed', 'superspeed', 'more distance', 'longer', 'mehr lange'],
  longer: ['schlagweite', 'carry', 'clubhead speed', 'swing speed', 'schwunggeschwindigkeit', 'schlagerkopfgeschwindigkeit', 'overspeed', 'superspeed', 'more distance', 'longer', 'mehr lange'],
  further: ['schlagweite', 'carry', 'clubhead speed', 'swing speed', 'schwunggeschwindigkeit', 'schlagerkopfgeschwindigkeit', 'overspeed', 'superspeed', 'more distance', 'longer', 'mehr lange'],
  hoch: ['hoch', 'hohe', 'high', 'height', 'lob', 'flop'],
  hohe: ['hoch', 'hohe', 'high', 'height', 'lob'],
  hoher: ['hoch', 'hohe', 'high', 'height', 'lob'],
  higher: ['high', 'height', 'hoch', 'hohe'],
  niedrig: ['flach', 'knockdown', 'punch', 'stinger', 'low shot', 'low ball'],
  niedrige: ['flach', 'knockdown', 'punch', 'stinger', 'low shot', 'low ball'],
  flach: ['flach', 'knockdown', 'punch', 'stinger', 'low shot', 'low ball'],
  flache: ['flach', 'knockdown', 'punch', 'stinger', 'low shot', 'low ball'],
  flacher: ['flach', 'knockdown', 'punch', 'stinger', 'low shot', 'low ball'],
  lower: ['knockdown', 'punch', 'stinger', 'flach', 'low shot'],
  '3putts': ['dreiputt', 'three-putt', '3putt'],
  '3putt': ['dreiputt', 'three-putt', '3putt'],
  gerade: ['richtung', 'gerade', 'direction', 'startlinie', 'start line', 'fairway'],
  geradeaus: ['richtung', 'gerade', 'direction', 'startlinie', 'start line', 'fairway'],
  straighter: ['direction', 'start line', 'fairway', 'richtung'],
  treffen: ['treff', 'kontakt', 'contact', 'strike', 'low point'],
  sauber: ['treff', 'kontakt', 'contact', 'strike', 'low point'],
};
// words that say nothing on their own ("mein Driver", "wie spiele ich …")
const STOP = new Set(['der', 'die', 'das', 'ein', 'eine', 'mein', 'meine', 'ich', 'wie', 'mit', 'und', 'mehr', 'besser', 'spiele', 'spielen', 'schlagen', 'the', 'a', 'an', 'my', 'how', 'to', 'with', 'and', 'more', 'better', 'play', 'hit', 'balle', 'ball', 'balls']);

/** The edit distance of two words, up to max (then max + 1). */
function lev(a: string, b: string, max: number): number {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    let low = i;
    for (let j = 1; j <= b.length; j++) {
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      low = Math.min(low, cur[j]);
    }
    if (low > max) return max + 1;
    prev = cur;
  }
  return prev[b.length];
}

interface Field {
  text: string;
  toks: string[];
}
const field = (raw: string): Field => {
  const text = norm(raw);
  return { text, toks: [...new Set(tokens(text))] };
};

/** 1 for the word itself, 0.6 for a typo of it, 0 for nothing */
function wordIn(w: string, f: Field): number {
  const goal = GOALS[w];
  // a goal by whole words or their start ("flach" not in "Handfläche")
  if (goal && goal.some((a) => (a.includes(' ') ? f.text.includes(a) : f.toks.some((t) => t.startsWith(a))))) return 1;
  // a word or the start of one counts fully, a part inside a word less ("Tiger" in "hastiger")
  if (f.toks.some((t) => t.startsWith(w))) return 1;
  if (matchWord(w, f.text, f.toks)) return 0.7;
  // a goal word is no typo ("länger" is not "lange")
  if (goal || w.length < 5 || CJK.test(w)) return 0;
  const max = w.length >= 8 ? 2 : 1;
  // a typo of a word of the text, or of its start ("Slise" in "Slices", "Bunkr" is too short)
  return f.toks.some((t) => t.length >= 4 && (lev(w, t, max) <= max || (t.length > w.length + 1 && lev(w, t.slice(0, w.length), 1) <= 1))) ? 0.6 : 0;
}

interface Item {
  kind: HitKind;
  key: string;
  fields: [Field, Field, Field]; // name, the line under it, the text
  hit: Omit<Hit, 'score'>;
}
let items: { lang: string; list: Item[] } | null = null;
function allItems(): Item[] {
  if (items?.lang === getLang()) return items.list;
  const texts = drillTexts();
  const list: Item[] = [];
  for (const c of CATEGORIES) {
    list.push({ kind: 'topic', key: `t:${c.id}`, fields: [field(both(c.name)), field(both(c.short)), field('')], hit: { kind: 'topic', key: `t:${c.id}`, c } });
    for (const s of c.shots ?? [])
      list.push({
        kind: 'shot',
        key: `s:${s.id}`,
        fields: [
          field(both(s.name)),
          field(`${both(s.short)} ${both(c.name)}`),
          field([...s.setup.rows.map((r) => both(r.v)), ...[...(s.move.text ?? []), ...(s.move.points ?? []), ...(s.watch.text ?? []), ...(s.watch.points ?? [])].map(both)].join(' ')),
        ],
        hit: { kind: 'shot', key: `s:${s.id}`, c, shot: s },
      });
    (c.faults ?? []).forEach((f, index) =>
      list.push({ kind: 'fault', key: `f:${c.id}:${index}`, fields: [field(both(f.name)), field(`${both(f.looks)} ${both(c.name)}`), field(`${both(f.cause)} ${both(f.fix)}`)], hit: { kind: 'fault', key: `f:${c.id}:${index}`, c, fault: { f, index } } }),
    );
  }
  for (const d of DRILLS) {
    const x = texts.get(d.id)!;
    list.push({ kind: 'drill', key: `d:${d.id}`, fields: [field(both(d.name)), field(both(d.goal)), { text: x.text, toks: [...new Set(x.toks)] }], hit: { kind: 'drill', key: `d:${d.id}`, drill: d } });
  }
  for (const g of GEAR) {
    const name = `${typeof g.name === 'string' ? g.name : both(g.name)} ${typeof g.brand === 'string' ? g.brand : both(g.brand)}`;
    list.push({ kind: 'gear', key: `g:${g.id}`, fields: [field(name), field(both(g.what)), field(both(g.why))], hit: { kind: 'gear', key: `g:${g.id}`, gear: g } });
  }
  items = { lang: getLang(), list };
  return list;
}

const WEIGHT = [6, 3, 1];
// how to play a shot comes before the drills for it, gear last (the knowledge base: "wie spiele ich …")
const KIND_BONUS: Record<HitKind, number> = { topic: 1.15, shot: 1.2, fault: 1.1, drill: 1, gear: 0.7 };

/** Every result of the query in one list, the best first. */
export function rank(q: string): Hit[] {
  const all = tokens(q.replace(/(\d)-(?=\p{L})/gu, '$1').replace(/(\d)\s+(?=putt)/giu, '$1'));
  const words = all.filter((w) => !STOP.has(w));
  const use = words.length ? words : all;
  if (!use.length) return [];
  const need = use.length <= 2 ? 1 : use.length - 1;
  const out: Hit[] = [];
  for (const it of allItems()) {
    let score = 0;
    let found = 0;
    for (const w of use) {
      let best = 0;
      it.fields.forEach((f, i) => {
        const m = wordIn(w, f);
        if (m) best = Math.max(best, m * WEIGHT[i]);
      });
      if (best) found++;
      score += best;
    }
    if (found < need) continue;
    if (found === use.length) score *= 1.6;
    out.push({ ...it.hit, score: score * KIND_BONUS[it.kind] });
  }
  out.sort((a, b) => b.score - a.score);
  // the weak tail goes: a result with a third of the best one's score is noise
  const top = out[0]?.score ?? 0;
  return out.filter((x) => x.score >= top * 0.3);
}
