/**
 * @typedef {"friendly" | "hostile"} FUCombatFaction
 */
export const FRIENDLY = 'friendly';
export const HOSTILE = 'hostile';

/**
 * @description Resolves the combat faction for a token disposition. Anything that is not friendly fights on the hostile side.
 * @param {null|"friendly"|"hostile"|"neutral"} disposition
 * @returns {FUCombatFaction}
 */
function resolveFaction(disposition) {
	return disposition === FRIENDLY ? FRIENDLY : HOSTILE;
}

/**
 * @description Whether a faction has taken all of its turns for the round.
 * @param {{faction: FUCombatFaction, isDefeated: boolean}[]} turnsLeft The combatants who still have turns left in the round
 * @param {FUCombatFaction} faction
 * @param {Boolean} skipDefeated Whether defeated combatants are skipped by the combat
 * @returns {Boolean}
 */
function isFactionFinished(turnsLeft, faction, skipDefeated) {
	return !turnsLeft.some((combatant) => combatant.faction === faction && !(skipDefeated && combatant.isDefeated));
}

/**
 * @description Whether a faction event relates to the character in the given way.
 * @param {FUCombatFaction} eventFaction The faction the event is about
 * @param {null|"friendly"|"hostile"|"neutral"} disposition The disposition of the character the relation is checked against
 * @param {"ally" | "enemy" | ""} relation An empty relation matches every faction
 * @returns {Boolean}
 */
function matchesRelation(eventFaction, disposition, relation) {
	const own = resolveFaction(disposition);
	switch (relation) {
		case 'ally':
			return own === eventFaction;
		case 'enemy':
			return own !== eventFaction;
		default:
			return true;
	}
}

export const CombatFactions = Object.freeze({
	resolveFaction,
	isFactionFinished,
	matchesRelation,
});
