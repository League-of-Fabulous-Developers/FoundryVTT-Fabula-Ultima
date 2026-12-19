import { describe, it, expect } from 'vitest';
import { CombatFactions, FRIENDLY, HOSTILE } from '../module/helpers/combat-factions.mjs';

describe('resolveFaction', () => {
	it('treats friendly dispositions as the friendly faction', () => {
		expect(CombatFactions.resolveFaction('friendly')).toBe(FRIENDLY);
	});

	it.each(['hostile', 'neutral', null, undefined])('treats %s as the hostile faction', (disposition) => {
		expect(CombatFactions.resolveFaction(disposition)).toBe(HOSTILE);
	});
});

describe('isFactionFinished', () => {
	const hero = { faction: FRIENDLY, isDefeated: false };
	const downedHero = { faction: FRIENDLY, isDefeated: true };
	const goblin = { faction: HOSTILE, isDefeated: false };

	it('is finished when nobody is left', () => {
		expect(CombatFactions.isFactionFinished([], FRIENDLY, true)).toBe(true);
	});

	it('is finished when only the other faction has turns left', () => {
		expect(CombatFactions.isFactionFinished([goblin], FRIENDLY, true)).toBe(true);
	});

	it('is not finished while the faction has turns left', () => {
		expect(CombatFactions.isFactionFinished([hero, goblin], FRIENDLY, true)).toBe(false);
	});

	it('ignores defeated combatants when they are skipped', () => {
		expect(CombatFactions.isFactionFinished([downedHero], FRIENDLY, true)).toBe(true);
	});

	it('waits for defeated combatants when they are not skipped', () => {
		expect(CombatFactions.isFactionFinished([downedHero], FRIENDLY, false)).toBe(false);
	});
});

describe('matchesRelation', () => {
	it('matches every faction when there is no relation', () => {
		expect(CombatFactions.matchesRelation(FRIENDLY, 'hostile', '')).toBe(true);
		expect(CombatFactions.matchesRelation(HOSTILE, 'friendly', '')).toBe(true);
	});

	it('matches the own faction as ally', () => {
		expect(CombatFactions.matchesRelation(FRIENDLY, 'friendly', 'ally')).toBe(true);
		expect(CombatFactions.matchesRelation(HOSTILE, 'hostile', 'ally')).toBe(true);
		expect(CombatFactions.matchesRelation(HOSTILE, 'friendly', 'ally')).toBe(false);
	});

	it('matches the other faction as enemy', () => {
		expect(CombatFactions.matchesRelation(HOSTILE, 'friendly', 'enemy')).toBe(true);
		expect(CombatFactions.matchesRelation(FRIENDLY, 'friendly', 'enemy')).toBe(false);
	});

	it('considers neutral and unknown characters part of the hostile faction', () => {
		expect(CombatFactions.matchesRelation(HOSTILE, 'neutral', 'ally')).toBe(true);
		expect(CombatFactions.matchesRelation(HOSTILE, null, 'ally')).toBe(true);
		expect(CombatFactions.matchesRelation(FRIENDLY, null, 'enemy')).toBe(true);
	});
});
