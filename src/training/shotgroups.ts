import { shotById } from './content';
import type { Category, CategoryId, L as Text, TopicShot } from './types';

// "Wissen" by the question a golfer has on the course (Sascha 12.12.2026, variant D of the training mockups): which
// shot do I want to play, which lie is the ball in. The shots of the topics (content/shots*.ts) are sorted into these
// groups; a shot may sit in a shot group and a lie group (the chip uphill is a chip and a slope).

export interface ShotGroup {
  id: string;
  kind: 'shot' | 'lie';
  name: Text;
  short: Text;
  /** the topic whose icon the tile shows */
  icon: CategoryId;
  shots: string[];
}

const L = (en: string, de: string): Text => ({ en, de });

export const SHOT_GROUPS: ShotGroup[] = [
  // which shot?
  { id: 'putt', kind: 'shot', name: L('Putting', 'Putten'), short: L('Short, long, with break', 'Kurz, lang, mit Break'), icon: 'putting', shots: ['putt-short', 'putt-long', 'putt-break', 'putt-uphill', 'putt-downhill', 'putt-fringe'] },
  { id: 'chip', kind: 'shot', name: L('Chip and pitch', 'Chip & Pitch'), short: L('Around the green', 'Rund ums Grün'), icon: 'chipping', shots: ['chip-standard', 'pitch-standard', 'pitch-clock', 'lowpoint-chip'] },
  { id: 'lob', kind: 'shot', name: L('Lob, flop and spin', 'Lob, Flop & Spin'), short: L('High, short, soft', 'Hoch, kurz, weich'), icon: 'lob', shots: ['lob-shot', 'flop-shot', 'spin-less', 'spin-factors'] },
  { id: 'bunker', kind: 'shot', name: L('Bunker', 'Bunker'), short: L('Greenside, fairway, plugged', 'Am Grün, Fairway, Spiegelei'), icon: 'bunker', shots: ['bunker-standard', 'bunker-fairway', 'bunker-plugged', 'bunker-slope', 'bunker-bounce', 'bunker-sand', 'lowpoint-bunker'] },
  { id: 'iron', kind: 'shot', name: L('Irons', 'Eisen'), short: L('Approach and long irons', 'Annäherung und lange Eisen'), icon: 'irons', shots: ['iron-standard', 'iron-approach', 'iron-long', 'lowpoint-iron'] },
  { id: 'wood', kind: 'shot', name: L('Woods and hybrid', 'Holz & Hybrid'), short: L('From the fairway and the tee', 'Vom Fairway und Abschlag'), icon: 'woods', shots: ['wood-fairway', 'wood-tee', 'hybrid'] },
  { id: 'drive', kind: 'shot', name: L('The drive', 'Der Drive'), short: L('Long, safe, in the wind', 'Lang, sicher, bei Wind'), icon: 'driver', shots: ['driver-standard', 'driver-safe', 'driver-wind', 'lowpoint-driver'] },
  { id: 'height', kind: 'shot', name: L('High, low, stinger', 'Hoch, flach, Stinger'), short: L('Control the height', 'Die Flughöhe steuern'), icon: 'highlow', shots: ['shot-stinger', 'shot-low', 'shot-high', 'trouble-punch'] },
  // which lie?
  { id: 'slope', kind: 'lie', name: L('On a slope', 'Am Hang'), short: L('Uphill, downhill, ball above or below the feet', 'Bergauf, bergab, Ball über oder unter den Füßen'), icon: 'slopes', shots: ['slope-uphill', 'slope-downhill', 'slope-above', 'slope-below', 'chip-uphill', 'chip-downhill', 'chip-above-feet', 'chip-below-feet', 'pitch-slope', 'bunker-slope', 'putt-uphill', 'putt-downhill'] },
  { id: 'rough', kind: 'lie', name: L('Rough', 'Rough'), short: L('Sitting up, sitting down', 'Ball sitzt oben oder tief'), icon: 'trouble', shots: ['trouble-rough', 'pitch-rough', 'chip-deep-grass'] },
  { id: 'ground', kind: 'lie', name: L('Divot, bare, wet', 'Divot, kahl, nass'), short: L('Ball first', 'Erst den Ball treffen'), icon: 'lowpoint', shots: ['trouble-divot', 'trouble-bare-wet', 'chip-bare'] },
  { id: 'trees', kind: 'lie', name: L('Trees and wind', 'Bäume & Wind'), short: L('Under branches, into the wind', 'Unter Ästen, gegen den Wind'), icon: 'strategy', shots: ['trouble-punch', 'trouble-wind', 'shot-stinger', 'driver-wind', 'shot-low'] },
  { id: 'sand', kind: 'lie', name: L('In the sand', 'Im Sand'), short: L('Plugged, on a slope, fairway bunker', 'Eingebohrt, am Hang, Fairwaybunker'), icon: 'bunker', shots: ['bunker-plugged', 'bunker-slope', 'bunker-fairway', 'bunker-sand'] },
  { id: 'fringe', kind: 'lie', name: L('Fringe and collar', 'Vorgrün'), short: L('Putt, chip or hybrid', 'Putten, chippen oder Hybrid'), icon: 'putting', shots: ['putt-fringe', 'chip-standard'] },
];

export const groupById = (id: string): ShotGroup | undefined => SHOT_GROUPS.find((g) => g.id === id);

/** The shots of a group that exist, in its order. */
export const shotsOfGroup = (g: ShotGroup): { cat: Category; shot: TopicShot }[] =>
  g.shots.map(shotById).filter((x): x is { cat: Category; shot: TopicShot } => !!x);
