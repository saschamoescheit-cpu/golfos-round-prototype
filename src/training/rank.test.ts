import { describe, expect, it } from 'vitest';
import { rank } from './search';
import { SHOT_GROUPS } from './shotgroups';
import { shotById } from './content';

// the new search and "Wissen" of Training (Sascha 12.12.2026, variant D of the mockups; "Neue Suche: Passt")
const first = (q: string) => rank(q)[0];
const name = (q: string) => {
  const h = first(q);
  return h?.shot?.name.de ?? h?.fault?.f.name.de ?? h?.drill?.name.de ?? h?.c?.name.de;
};

describe('training search: one ranked list', () => {
  it('forgives a typo from five letters on', () => {
    expect(first('Slise')?.kind).toBe('fault');
    expect(name('Slise')).toMatch(/Slice/);
    expect(rank('Bunkr').some((h) => h.c?.id === 'bunker')).toBe(true);
  });
  it('finds the stinger – the guide first', () => {
    expect(first('Stinger')?.shot?.id).toBe('shot-stinger');
  });
  it('understands goals: longer, high, low', () => {
    expect(rank('Driver länger').length).toBeGreaterThan(0);
    expect(rank('Driver länger').slice(0, 3).some((h) => h.drill?.id === 'overspeed' || /driver/i.test(h.shot?.id ?? h.c?.id ?? h.drill?.id ?? ''))).toBe(true);
    expect(rank('hohe Bälle').slice(0, 3).some((h) => h.shot?.id === 'shot-high')).toBe(true);
    expect(rank('niedrig').slice(0, 4).some((h) => h.shot?.id === 'shot-stinger' || h.shot?.id === 'shot-low')).toBe(true);
  });
  it('a word inside another word counts less than the word itself', () => {
    expect(first('Tiger')?.drill?.id).toBe('tiger-gate');
  });
  it('"3 Putts" is the three-putt', () => {
    expect(name('3 Putts')).toMatch(/Dreiputt/);
  });
  it('no result for nothing', () => {
    expect(rank('')).toEqual([]);
    expect(rank('xyzxyzxyz')).toEqual([]);
  });
});

describe('Wissen: which shot, which lie', () => {
  it('every shot of a group exists', () => {
    for (const g of SHOT_GROUPS) for (const id of g.shots) expect(shotById(id), `${g.id}: ${id}`).toBeTruthy();
  });
  it('both questions have their groups', () => {
    expect(SHOT_GROUPS.filter((g) => g.kind === 'shot').length).toBeGreaterThanOrEqual(6);
    expect(SHOT_GROUPS.filter((g) => g.kind === 'lie').length).toBeGreaterThanOrEqual(4);
    expect(SHOT_GROUPS.find((g) => g.id === 'slope')!.shots).toContain('slope-above');
  });
});
