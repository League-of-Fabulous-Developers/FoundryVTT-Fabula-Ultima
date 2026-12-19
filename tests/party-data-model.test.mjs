import { describe, it, expect, vi, beforeAll, beforeEach } from 'vitest';

vi.stubGlobal('foundry', { abstract: { TypeDataModel: class {} }, utils: { isEmpty: (o) => !o || Object.keys(o).length === 0 } });
vi.mock('../module/helpers/config.mjs', () => ({ FU: {}, SYSTEM: 'projectfu' }));
vi.mock('../module/settings.js', () => ({ SETTINGS: { activeParty: 'activeParty' } }));
vi.mock('../module/documents/items/common/progress-data-model.mjs', () => ({ ProgressDataModel: class {} }));
vi.mock('../module/pipelines/study-roll.mjs', () => ({ StudyRollHandler: {} }));
vi.mock('../module/helpers/string-utils.mjs', () => ({ StringUtils: { localize: (key, data) => (data ? `${key}:${data.actor}` : key) } }));
vi.mock('../module/documents/actors/party/codex-data-model.mjs', () => ({ CodexDataModel: class {} }));
vi.mock('../module/helpers/foundry-utils.mjs', () => ({ default: {} }));

let PartyDataModel;
beforeAll(async () => {
	({ PartyDataModel } = await import('../module/documents/actors/party/party-data-model.mjs'));
});

describe('PartyDataModel.getActive', () => {
	const party = { type: 'party' };
	let setting;
	let actors;
	beforeEach(() => {
		setting = 'p1';
		actors = new Map([['p1', party]]);
		vi.stubGlobal('game', { settings: { get: () => setting }, actors });
	});

	it('returns the party chosen in the settings', () => {
		expect(PartyDataModel.getActive()).toBe(party);
	});

	it('returns null without a chosen party', () => {
		setting = '';
		expect(PartyDataModel.getActive()).toBeNull();
	});

	it('returns null when the actor is missing or not a party', () => {
		actors.set('p1', { type: 'character' });
		expect(PartyDataModel.getActive()).toBeNull();
		actors.delete('p1');
		expect(PartyDataModel.getActive()).toBeNull();
	});
});

describe('PartyDataModel.getCompanionPassives', () => {
	const effect = (name, rules, extra = {}) => ({ uuid: `u-${name}`, name, img: 'i', disabled: false, isOwner: true, system: { rules: { elements: rules } }, ...extra });

	function model(actors) {
		const instance = new PartyDataModel();
		instance.getActors = async () => actors;
		return instance;
	}

	it('lists only the effects with rule elements, with the companion identity', async () => {
		const withRules = effect('Aura', { a: {}, b: {} }, { disabled: true });
		const actor = {
			name: 'Wolf',
			system: { references: { actor: { name: 'Hero' } } },
			allApplicableEffects: () => [withRules, effect('Plain', {}), effect('NoRules', undefined)],
		};
		const [result] = await model([actor]).getCompanionPassives();
		expect(result.identity).toBe('FU.PartyCompanionIdentity:Hero');
		expect(result.passives).toEqual([{ uuid: 'u-Aura', name: 'Aura', img: 'i', disabled: true, rules: 2, editable: true }]);
	});

	it('falls back to the generic identity without a parent actor', async () => {
		const actor = { name: 'Bird', system: { references: { actor: null } }, allApplicableEffects: () => [] };
		const [result] = await model([actor]).getCompanionPassives();
		expect(result).toMatchObject({ name: 'Bird', identity: 'FU.Companion', passives: [] });
	});
});

describe('PartyDataModel.isPassiveCompanion', () => {
	const actor = (effects) => ({ allApplicableEffects: () => effects });
	const effect = (rules) => ({ system: { rules: { elements: rules } } });

	it('is true when a companion has an effect with rule elements', () => {
		expect(PartyDataModel.isPassiveCompanion(actor([effect({}), effect({ a: {} })]))).toBe(true);
	});

	it('is false for a normal companion without rule elements', () => {
		expect(PartyDataModel.isPassiveCompanion(actor([effect({}), effect(undefined)]))).toBe(false);
		expect(PartyDataModel.isPassiveCompanion(actor([]))).toBe(false);
	});
});
