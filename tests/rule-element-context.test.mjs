import { describe, it, expect, vi } from 'vitest';

// The context only needs the source info and the expression context for construction, neither of which is relevant to target selection.
vi.mock('../module/helpers/inline-helper.mjs', () => ({
	InlineSourceInfo: { fromInstance: () => ({}) },
}));
vi.mock('../module/expressions/expressions.mjs', () => ({
	ExpressionContext: {},
}));

const { RuleElementContext } = await import('../module/documents/effects/rule-element-context.mjs');

/**
 * @param {string} name
 * @param {"friendly"|"hostile"|"neutral"|null} disposition
 * @returns {{actor: {name: string}, disposition: string|null}}
 */
function character(name, disposition) {
	return { actor: { name }, disposition };
}

/**
 * @param {ReturnType<character>} owner The character the rule element is evaluated on
 * @param {ReturnType<character>[]} sceneCharacters
 * @returns {RuleElementContext}
 */
function createContext(owner, sceneCharacters) {
	return new RuleElementContext({
		type: 'test',
		effect: { id: 'effect', name: 'Effect' },
		character: owner,
		sceneCharacters,
		data: {},
	});
}

describe('selectTargets', () => {
	const hero = character('Hero', 'friendly');
	const companion = character('Companion', 'friendly');
	const goblin = character('Goblin', 'hostile');
	const wolf = character('Wolf', 'hostile');
	const merchant = character('Merchant', 'neutral');
	const unknown = character('Unknown', null);
	const scene = [hero, companion, goblin, wolf, merchant, unknown];

	it('selects the allies of a friendly character, excluding itself', () => {
		const context = createContext(hero, scene);
		expect(context.selectTargets('allies')).toEqual([companion]);
	});

	it('selects the allies of a hostile character, excluding itself', () => {
		const context = createContext(goblin, scene);
		expect(context.selectTargets('allies')).toEqual([wolf]);
	});

	it('selects the enemies of a friendly character', () => {
		const context = createContext(hero, scene);
		expect(context.selectTargets('enemies')).toEqual([goblin, wolf, merchant]);
	});

	it('selects the enemies of a hostile character', () => {
		const context = createContext(goblin, scene);
		expect(context.selectTargets('enemies')).toEqual([hero, companion, merchant]);
	});

	it('never selects characters without a known disposition', () => {
		const context = createContext(hero, scene);
		expect(context.selectTargets('allies')).not.toContain(unknown);
		expect(context.selectTargets('enemies')).not.toContain(unknown);
	});

	it('selects nobody when the character has no known disposition', () => {
		const context = createContext(unknown, scene);
		expect(context.selectTargets('allies')).toEqual([]);
		expect(context.selectTargets('enemies')).toEqual([]);
	});

	it('selects nobody when the scene is empty', () => {
		const context = createContext(hero, []);
		expect(context.selectTargets('allies')).toEqual([]);
		expect(context.selectTargets('enemies')).toEqual([]);
	});

	it('never selects passive companions', () => {
		const passive = { ...character('Passive', 'friendly'), passive: true };
		const context = createContext(hero, [hero, passive, goblin]);
		expect(context.selectTargets('allies')).toEqual([]);
		const enemyContext = createContext(goblin, [hero, passive, goblin]);
		expect(enemyContext.selectTargets('enemies')).toEqual([hero]);
	});

	it('never selects passive companions in the scene', () => {
		const passive = { ...character('Passive', 'friendly'), passive: true };
		const context = createContext(hero, [hero, passive, goblin]);
		expect(context.selectTargets('scene')).toEqual([hero, goblin]);
	});

	it('keeps the behavior of the existing selectors', () => {
		const context = createContext(hero, scene);
		expect(context.selectTargets('self')).toEqual([hero]);
		expect(context.selectTargets('scene')).toEqual(scene);
		expect(context.selectTargets('none')).toEqual([]);
	});
});
