import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('../module/helpers/system-utils.mjs', () => ({ systemTemplatePath: (path) => path }));
vi.mock('../module/hooks.mjs', () => ({ FUHooks: { RENDER_CHECK_EVENT: 'render-check', COMBAT_EVENT: 'combat' } }));
vi.mock('../module/checks/check-reroll.mjs', () => ({
	CheckReroll: { getFreeRerollAction: vi.fn((actor, checkId, label, sourceUuid, trackId) => ({ actor, checkId, label, sourceUuid, trackId })) },
}));

class StubDataModel {
	static migrateData(source) {
		return source;
	}
}

vi.stubGlobal('foundry', {
	abstract: { DataModel: StubDataModel },
	data: { fields: { StringField: class {} } },
});
vi.stubGlobal('game', { i18n: { localize: (key) => key } });

const { RerollCheckRuleAction } = await import('../module/documents/effects/actions/reroll-check-rule-action.mjs');
const { CheckReroll } = await import('../module/checks/check-reroll.mjs');

describe('RerollCheckRuleAction', () => {
	const checkActor = { uuid: 'Actor.hero' };
	let config;
	let context;

	beforeEach(() => {
		vi.clearAllMocks();
		vi.stubGlobal(
			'fromUuid',
			vi.fn(async () => checkActor),
		);
		config = { check: { id: 'check-1', actorUuid: 'Actor.hero' }, addTargetedAction: vi.fn() };
		context = { eventType: 'render-check', event: { config }, character: { actor: { uuid: 'Actor.allyB' } } };
	});

	it('offers a free reroll for the check that is rendered', async () => {
		const action = new RerollCheckRuleAction();
		action.identifier = 'reroll-used';
		await action.execute(context, []);
		expect(CheckReroll.getFreeRerollAction).toHaveBeenCalledWith(checkActor, 'check-1', 'FU.ChatFreeRerollLabel', 'Actor.allyB', 'reroll-used');
		expect(config.addTargetedAction).toHaveBeenCalledTimes(1);
	});

	it('does nothing outside of the render check event', async () => {
		const action = new RerollCheckRuleAction();
		await action.execute({ ...context, eventType: 'combat' }, []);
		expect(config.addTargetedAction).not.toHaveBeenCalled();
	});

	it('does nothing when the actor of the check no longer exists', async () => {
		vi.stubGlobal(
			'fromUuid',
			vi.fn(async () => null),
		);
		const action = new RerollCheckRuleAction();
		await action.execute(context, []);
		expect(config.addTargetedAction).not.toHaveBeenCalled();
	});
});
