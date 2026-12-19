import { describe, expect, it, vi } from 'vitest';

vi.mock('../module/helpers/system-utils.mjs', () => ({ systemTemplatePath: (path) => path }));
vi.mock('../module/helpers/config.mjs', () => ({ FU: { factionRelation: { ally: 'ally', enemy: 'enemy' } } }));

class StubDataModel {}
class StubField {}

vi.stubGlobal('foundry', {
	abstract: { DataModel: StubDataModel },
	data: { fields: { StringField: StubField, BooleanField: StubField } },
});

const { FactionRelationRulePredicate } = await import('../module/documents/effects/predicates/faction-relation-rule-predicate.mjs');

function predicate(props) {
	return Object.assign(Object.create(FactionRelationRulePredicate.prototype), { inclusive: false, source: false, ...props });
}

describe('FactionRelationRulePredicate', () => {
	const allyB = { actor: { id: 'allyB' }, disposition: 1 };
	const hero = { actor: { id: 'hero' }, disposition: 1 };
	const foe = { actor: { id: 'foe' }, disposition: -1 };

	it('by default a roll of the owner looks at the targets', () => {
		const context = { source: allyB, character: allyB, targets: [foe] };
		expect(predicate({ relation: 'ally' }).validateContext(context)).toBe(false);
	});

	it('source: the owner own roll counts as ally even when aiming at an enemy', () => {
		const context = { source: allyB, character: allyB, targets: [foe] };
		expect(predicate({ relation: 'ally', source: true }).validateContext(context)).toBe(true);
	});

	it('source: allied source passes, hostile source does not', () => {
		const p = predicate({ relation: 'ally', source: true });
		expect(p.validateContext({ source: hero, character: allyB, targets: [foe] })).toBe(true);
		expect(p.validateContext({ source: foe, character: allyB, targets: [hero] })).toBe(false);
	});
});
