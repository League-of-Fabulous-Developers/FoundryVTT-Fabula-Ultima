import { describe, expect, it, vi } from 'vitest';

vi.mock('../module/pipelines/pipeline.mjs', () => ({
	Pipeline: { initializedFlags: () => ({}), setFlag: (f) => f },
	PipelineRequest: class {
		constructor(sourceInfo, targets) {
			this.sourceInfo = sourceInfo;
			this.targets = targets;
			this.traits = new Set();
		}
		fromOrigin() {}
	},
}));
vi.mock('../module/helpers/config.mjs', () => ({ FU: { resources: {} }, SYSTEM: 'projectfu' }));
vi.mock('../module/helpers/inline-helper.mjs', () => ({ InlineSourceInfo: class {} }));
vi.mock('../module/helpers/flags.mjs', () => ({ Flags: { ChatMessage: {} } }));
vi.mock('../module/checks/common-events.mjs', () => ({ CommonEvents: { gain: vi.fn(), resource: vi.fn() } }));
vi.mock('../module/helpers/token-utils.mjs', () => ({ TokenUtils: { showFloatyText: vi.fn() } }));
vi.mock('../module/helpers/targeting.mjs', () => ({ Targeting: {} }));
vi.mock('../module/helpers/foundry-utils.mjs', () => ({ default: {} }));
vi.mock('../module/helpers/string-utils.mjs', () => ({ StringUtils: {} }));
vi.mock('../module/checks/check-hooks.mjs', () => ({ CheckHooks: {} }));
vi.mock('../module/checks/check-configuration.mjs', () => ({ CheckConfiguration: {} }));
vi.mock('../module/helpers/chat-action.mjs', () => ({ ChatAction: {} }));
vi.mock('../module/expressions/expressions.mjs', () => ({ ExpressionContext: {}, Expressions: {} }));
vi.mock('../module/pipelines/traits.mjs', () => ({ Traits: {} }));
vi.mock('../module/helpers/chat-builder.mjs', () => ({
	FUChatBuilder: class {
		constructor() {
			const chain = new Proxy(this, { get: (_target, prop) => (prop === 'create' ? async () => {} : () => chain) });
			return chain;
		}
	},
}));
vi.mock('../module/checks/common-sections.mjs', () => ({ CommonSections: { template: () => {} } }));
vi.mock('../module/checks/default-section-order.mjs', () => ({ CHECK_DETAILS: 0 }));
vi.mock('../module/helpers/item-utils.mjs', () => ({ ItemUtils: {} }));

vi.stubGlobal('foundry', { utils: { getProperty: (obj, path) => path.split('.').reduce((o, k) => o?.[k], obj) } });
vi.stubGlobal('game', { i18n: { localize: (k) => k, format: (k) => k } });
vi.stubGlobal('ChatMessage', { create: vi.fn(), getSpeaker: () => ({}) });

const { ResourcePipeline, ResourceRequest } = await import('../module/pipelines/resource-pipeline.mjs');

/** Actor whose attribute update reads the value now and writes it later, like a real document update. */
function createActor(hp, max) {
	const actor = {
		isOwner: true,
		system: {
			bonuses: { incomingRecovery: {} },
			multipliers: { incomingRecovery: {} },
			resources: { hp: { value: hp, max } },
		},
		modifyTokenAttribute: async (_key, delta) => {
			const next = actor.system.resources.hp.value + delta;
			await new Promise((resolve) => setTimeout(resolve, 5));
			actor.system.resources.hp.value = next;
		},
	};
	return actor;
}

const sourceInfo = { name: 'Ally A', actor: null };

describe('ResourcePipeline.process', () => {
	it('waits for the recovery to be applied before resolving', async () => {
		const actor = createActor(10, 100);
		await ResourcePipeline.process(new ResourceRequest(sourceInfo, [actor], 'hp', 5));
		expect(actor.system.resources.hp.value).toBe(15);
	});

	it('stacks two recoveries on the same actor applied one after the other', async () => {
		const actor = createActor(10, 100);
		await ResourcePipeline.process(new ResourceRequest(sourceInfo, [actor], 'hp', 5));
		await ResourcePipeline.process(new ResourceRequest(sourceInfo, [actor], 'hp', 5));
		expect(actor.system.resources.hp.value).toBe(20);
	});
});
