import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('../module/helpers/system-utils.mjs', () => ({ systemTemplatePath: (path) => path }));
vi.mock('../module/hooks.mjs', () => ({ FUHooks: { RENDER_CHECK_EVENT: 'render-check' } }));
vi.mock('../module/helpers/config.mjs', () => ({ FU: { commandAction: { update: 'update', reset: 'reset' } } }));
vi.mock('../module/expressions/expressions.mjs', () => ({
	ExpressionContext: { fromSourceInfo: vi.fn(() => ({})) },
	Expressions: { evaluateAsync: vi.fn(async () => 2) },
}));
vi.mock('../module/pipelines/progress-pipeline.mjs', () => ({
	ProgressPipeline: { getAdvanceTargetedAction: vi.fn((actor, id, step, label) => ({ actor, id, step, label })) },
}));
vi.mock('../module/documents/items/common/progress-data-model.mjs', () => ({ ProgressDataModel: { notifyUpdate: vi.fn() } }));
vi.mock('../module/helpers/chat-builder.mjs', () => ({
	FUChatBuilder: vi.fn(function () {
		this.renderData = { sections: [] };
		this.withFlags = vi.fn();
		this.create = vi.fn();
		globalThis.__chatBuilder = this;
	}),
}));
vi.mock('../module/checks/common-sections.mjs', () => ({ CommonSections: { chatActions: vi.fn() } }));

class StubDataModel {
	static migrateData(source) {
		return source;
	}
}

vi.stubGlobal('foundry', {
	abstract: { DataModel: StubDataModel },
	data: { fields: { StringField: class {}, BooleanField: class {} } },
});

const { UpdateTrackRuleAction } = await import('../module/documents/effects/actions/update-track-rule-action.mjs');
const { ProgressPipeline } = await import('../module/pipelines/progress-pipeline.mjs');
const { ProgressDataModel } = await import('../module/documents/items/common/progress-data-model.mjs');
const { CommonSections } = await import('../module/checks/common-sections.mjs');

const makeActor = (progress, isOwner = true) => ({
	isOwner,
	resolveProgress: vi.fn(() => progress),
	updateProgress: vi.fn(),
});

describe('UpdateTrackRuleAction', () => {
	let context;

	beforeEach(() => {
		vi.clearAllMocks();
		context = { eventType: 'other', label: 'label', effect: { system: { rules: { progress: { id: 'track' } } } } };
	});

	const build = (props = {}) => Object.assign(new UpdateTrackRuleAction(), { action: 'update', identifier: 'track', amount: '2', notify: false, direct: true }, props);

	it('skips targets without the track but updates the following ones', async () => {
		const noTrack = makeActor(null);
		const withTrack = makeActor({ current: 1 });
		await build().execute(context, [{ actor: noTrack }, { actor: withTrack }]);
		expect(noTrack.updateProgress).not.toHaveBeenCalled();
		expect(withTrack.updateProgress).toHaveBeenCalledWith('track', 2);
	});

	it('skips targets with a zero step but updates the following ones', async () => {
		const full = makeActor({ current: 0 });
		const other = makeActor({ current: 3 });
		await build({ action: 'reset' }).execute(context, [{ actor: full }, { actor: other }]);
		expect(full.updateProgress).not.toHaveBeenCalled();
		expect(other.updateProgress).toHaveBeenCalledWith('track', -3);
	});

	it('posts the advance button by default, without updating', async () => {
		const actor = makeActor({ current: 1 });
		await build({ direct: false }).execute(context, [{ actor }]);
		expect(actor.updateProgress).not.toHaveBeenCalled();
		expect(CommonSections.chatActions).toHaveBeenCalledTimes(1);
		expect(globalThis.__chatBuilder.create).toHaveBeenCalledTimes(1);
	});

	it('updates directly and notifies when direct is set and the user owns the actor', async () => {
		const actor = makeActor({ current: 1 });
		await build({ notify: true }).execute(context, [{ actor }]);
		expect(actor.updateProgress).toHaveBeenCalledWith('track', 2);
		expect(ProgressDataModel.notifyUpdate).toHaveBeenCalledTimes(1);
	});

	it('posts the advance button instead of updating when direct is set but the user does not own the actor', async () => {
		const actor = makeActor({ current: 1 }, false);
		await build({ notify: true }).execute(context, [{ actor }]);
		expect(actor.updateProgress).not.toHaveBeenCalled();
		expect(ProgressDataModel.notifyUpdate).not.toHaveBeenCalled();
		expect(ProgressPipeline.getAdvanceTargetedAction).toHaveBeenCalledWith(actor, 'track', 2, 'label');
		expect(CommonSections.chatActions).toHaveBeenCalledTimes(1);
		expect(globalThis.__chatBuilder.create).toHaveBeenCalledTimes(1);
	});
});
