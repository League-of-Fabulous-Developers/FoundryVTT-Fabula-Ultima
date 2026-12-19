import { describe, it, expect, vi, beforeAll } from 'vitest';

// The trigger only needs the schema field classes to be defined on the foundry global.
class Field {}
vi.stubGlobal('foundry', { data: { fields: { StringField: Field } } });
vi.mock('../module/documents/effects/triggers/rule-trigger-data-model.mjs', () => ({
	RuleTriggerDataModel: class {
		static defineSchema() {
			return {};
		}
	},
}));
vi.mock('../module/helpers/system-utils.mjs', () => ({ systemTemplatePath: () => '' }));
vi.mock('../module/hooks.mjs', () => ({ FUHooks: { COMBAT_EVENT: 'combat' } }));
vi.mock('../module/helpers/config.mjs', () => ({
	FU: {
		combatEvent: { startOfFaction: 'startOfFaction', endOfFaction: 'endOfFaction', startOfRound: 'startOfRound', endOfTurn: 'endOfTurn' },
		parity: {},
		factionRelation: {},
	},
}));

let CombatRuleTrigger;
beforeAll(async () => {
	({ CombatRuleTrigger } = await import('../module/documents/effects/triggers/combat-rule-trigger.mjs'));
});

function trigger(props) {
	return Object.assign(new CombatRuleTrigger(), { parity: '', faction: '', ...props });
}

function context(type, { round = 1, faction = 'friendly', disposition = 'friendly' } = {}) {
	return { event: { type, round, faction }, character: { disposition }, source: { actor: 'a' } };
}

describe('CombatRuleTrigger faction events', () => {
	it('rejects an event of another type', () => {
		expect(trigger({ eventType: 'startOfFaction' }).validateContext(context('endOfFaction'))).toBe(false);
	});

	it.each(['startOfFaction', 'endOfFaction'])('matches the faction relation on %s', (eventType) => {
		const t = trigger({ eventType, faction: 'ally' });
		expect(t.validateContext(context(eventType, { faction: 'friendly', disposition: 'friendly' }))).toBe(true);
		expect(t.validateContext(context(eventType, { faction: 'hostile', disposition: 'friendly' }))).toBe(false);
	});

	it('matches any faction without a relation', () => {
		const t = trigger({ eventType: 'startOfFaction' });
		expect(t.validateContext(context('startOfFaction', { faction: 'hostile' }))).toBe(true);
	});

	it('applies parity to faction events', () => {
		const even = trigger({ eventType: 'endOfFaction', parity: 'even' });
		expect(even.validateContext(context('endOfFaction', { round: 2 }))).toBe(true);
		expect(even.validateContext(context('endOfFaction', { round: 3 }))).toBe(false);
		const odd = trigger({ eventType: 'endOfFaction', parity: 'odd' });
		expect(odd.validateContext(context('endOfFaction', { round: 3 }))).toBe(true);
		expect(odd.validateContext(context('endOfFaction', { round: 2 }))).toBe(false);
	});

	it('applies parity to round events too', () => {
		const even = trigger({ eventType: 'startOfRound', parity: 'even' });
		expect(even.validateContext(context('startOfRound', { round: 4 }))).toBe(true);
		expect(even.validateContext(context('startOfRound', { round: 1 }))).toBe(false);
	});
});
