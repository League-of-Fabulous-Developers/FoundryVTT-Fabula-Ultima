import { describe, it, expect } from 'vitest';
import { CharacterInfo } from '../module/helpers/character-info.mjs';

/**
 * @param {string} name
 * @param {number} tokenDisposition The disposition of the token of the actor
 * @returns {{name: string, prototypeToken: {disposition: number}, resolveToken: Function}}
 */
function actor(name, tokenDisposition) {
	return {
		name,
		prototypeToken: { disposition: tokenDisposition },
		resolveToken: () => null,
	};
}

describe('fromActor', () => {
	it('resolves the disposition from the prototype token', () => {
		expect(CharacterInfo.fromActor(actor('Goblin', -1)).disposition).toBe('hostile');
		expect(CharacterInfo.fromActor(actor('Merchant', 0)).disposition).toBe('neutral');
		expect(CharacterInfo.fromActor(actor('Hero', 1)).disposition).toBe('friendly');
	});

	it('returns null without an actor', () => {
		expect(CharacterInfo.fromActor(null)).toBeNull();
	});
});

describe('fromCompanions', () => {
	it('makes companions friendly whatever their token says', () => {
		const companions = [actor('Ally A', -1), actor('Ally B', 0), actor('Ally C', 1)];
		const infos = CharacterInfo.fromCompanions(companions);
		expect(infos.map((info) => info.disposition)).toEqual(['friendly', 'friendly', 'friendly']);
	});

	it('keeps the actors', () => {
		const companions = [actor('Ally A', -1)];
		const [info] = CharacterInfo.fromCompanions(companions);
		expect(info.actor).toBe(companions[0]);
	});

	it('returns nothing for no companions', () => {
		expect(CharacterInfo.fromCompanions([])).toEqual([]);
	});
});

describe('withStatus', () => {
	const withStatuses = (name, ...statuses) => ({ actor: { name, statuses: new Set(statuses) } });

	it('keeps only the characters with the status', () => {
		const hero = withStatuses('Hero', 'crisis');
		const mage = withStatuses('Mage');
		const knight = withStatuses('Knight', 'crisis', 'guard');
		expect(CharacterInfo.withStatus([hero, mage, knight], 'crisis')).toEqual([hero, knight]);
	});

	it('returns nobody when no one has the status', () => {
		expect(CharacterInfo.withStatus([withStatuses('Hero')], 'crisis')).toEqual([]);
	});

	it('ignores characters without an actor', () => {
		expect(CharacterInfo.withStatus([{ actor: null }], 'crisis')).toEqual([]);
	});
});
