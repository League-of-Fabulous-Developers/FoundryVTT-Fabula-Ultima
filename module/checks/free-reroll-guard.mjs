/**
 * @description Checks whether the progress track that limits a free reroll is already full.
 * @param {string} [sourceUuid] The uuid of the actor that grants the reroll
 * @param {string} [trackId] The progress track on the granting actor
 * @returns {Promise<boolean>}
 */
export async function isFreeRerollSpent(sourceUuid, trackId) {
	if (!sourceUuid || !trackId) {
		return false;
	}
	const source = await fromUuid(sourceUuid);
	const progress = await source?.resolveProgress(trackId);
	return !!progress && progress.current >= progress.max;
}
