import { describe, it, expect, vi, beforeAll } from 'vitest';

vi.stubGlobal('foundry', { abstract: { DataModel: class {} } });
vi.mock('../module/documents/effects/actions/rule-action-data-model.mjs', () => ({ RuleActionRegistry: {} }));
vi.mock('../module/documents/effects/triggers/rule-trigger-data-model.mjs', () => ({ RuleTriggerRegistry: {} }));
vi.mock('../module/documents/effects/predicates/rule-predicate-data-model.mjs', () => ({ RulePredicateRegistry: {} }));
vi.mock('../module/documents/effects/triggers/empty-rule-trigger.mjs', () => ({ EmptyRuleTrigger: class {} }));
vi.mock('../module/helpers/config.mjs', () => ({ FU: {} }));
vi.mock('../module/helpers/string-utils.mjs', () => ({ StringUtils: {} }));

let RuleElementDataModel;
beforeAll(async () => {
	({ RuleElementDataModel } = await import('../module/documents/effects/rule-element-data-model.mjs'));
});

function character(statuses) {
	return { actor: { statuses: new Set(statuses) } };
}

function element(targetStatus, action) {
	return Object.assign(new RuleElementDataModel(), {
		enabled: true,
		trigger: { evaluate: () => true },
		predicates: {},
		selector: 'scene',
		targetStatus,
		actions: { a: { execute: action } },
	});
}

describe('RuleElementDataModel.evaluate targetStatus', () => {
	const slow = character(['slow']);
	const plain = character([]);
	const context = (...selected) => ({ selectTargets: () => selected });

	it('does not execute and returns false when nobody has the status', async () => {
		const action = vi.fn();
		await expect(element('slow', action).evaluate(context(plain))).resolves.toBe(false);
		expect(action).not.toHaveBeenCalled();
	});

	it('executes only on the characters with the status', async () => {
		const action = vi.fn();
		await expect(element('slow', action).evaluate(context(slow, plain))).resolves.toBe(true);
		expect(action).toHaveBeenCalledWith(expect.anything(), [slow]);
	});

	it('does not filter without a target status, even when the selection is empty', async () => {
		const action = vi.fn();
		await expect(element('', action).evaluate(context())).resolves.toBe(true);
		expect(action).toHaveBeenCalledWith(expect.anything(), []);
	});
});
