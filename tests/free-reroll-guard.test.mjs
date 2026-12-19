import { beforeEach, describe, expect, it, vi } from 'vitest';
import { isFreeRerollSpent } from '../module/checks/free-reroll-guard.mjs';

describe('isFreeRerollSpent', () => {
	let source;

	beforeEach(() => {
		source = { resolveProgress: vi.fn() };
		vi.stubGlobal(
			'fromUuid',
			vi.fn(async () => source),
		);
	});

	it('is spent when the track is full', async () => {
		source.resolveProgress.mockReturnValue({ current: 1, max: 1 });
		expect(await isFreeRerollSpent('Actor.allyB', 'reroll-used')).toBe(true);
	});

	it('is spent when the track went past the maximum', async () => {
		source.resolveProgress.mockReturnValue({ current: 2, max: 1 });
		expect(await isFreeRerollSpent('Actor.allyB', 'reroll-used')).toBe(true);
	});

	it('is available when the track has room', async () => {
		source.resolveProgress.mockReturnValue({ current: 0, max: 1 });
		expect(await isFreeRerollSpent('Actor.allyB', 'reroll-used')).toBe(false);
	});

	it('is available without source or track', async () => {
		expect(await isFreeRerollSpent(undefined, undefined)).toBe(false);
		expect(await isFreeRerollSpent('Actor.allyB', undefined)).toBe(false);
		expect(fromUuid).not.toHaveBeenCalled();
	});

	it('is available when the source or track cannot be resolved', async () => {
		source.resolveProgress.mockReturnValue(undefined);
		expect(await isFreeRerollSpent('Actor.allyB', 'missing')).toBe(false);
	});
});
