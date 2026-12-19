import { FU } from '../../../helpers/config.mjs';
import { systemTemplatePath } from '../../../helpers/system-utils.mjs';
import { RuleTriggerDataModel } from './rule-trigger-data-model.mjs';
import { FUHooks } from '../../../hooks.mjs';
import { CombatFactions } from '../../../helpers/combat-factions.mjs';

const { StringField } = foundry.data.fields;

/**
 * @description Trigger based on a combat event
 * @property {FUCombatEventType} eventType
 * @property {FUParity} parity
 * @property {FUFactionRelationKey|''} faction The relation of the faction to the character the rule element is on, for faction events.
 */
export class CombatRuleTrigger extends RuleTriggerDataModel {
	static defineSchema() {
		return Object.assign(super.defineSchema(), {
			eventType: new StringField({ initial: 'endOfTurn', choices: Object.keys(FU.combatEvent) }),
			parity: new StringField({ initial: '', blank: true, choices: Object.keys(FU.parity) }),
			faction: new StringField({ initial: '', blank: true, choices: Object.keys(FU.factionRelation) }),
		});
	}

	/**
	 * @inheritDoc
	 */
	static get eventType() {
		return FUHooks.COMBAT_EVENT;
	}

	static get localization() {
		return 'FU.RuleTriggerCombat';
	}

	static get template() {
		return systemTemplatePath('effects/triggers/combat-rule-trigger');
	}

	/**
	 * @param{RuleElementContext<CombatEvent>} context
	 * @returns {boolean}
	 */
	validateContext(context) {
		if (context.event.type !== FU.combatEvent[this.eventType]) {
			return false;
		}

		switch (this.eventType) {
			case 'startOfFaction':
			case 'endOfFaction':
				if (!CombatFactions.matchesRelation(context.event.faction, context.character.disposition, this.faction)) {
					return false;
				}
				if (!this.#matchesParity(context.event.round)) {
					return false;
				}
				break;

			case 'startOfRound':
			case 'endOfRound':
				if (!this.#matchesParity(context.event.round)) {
					return false;
				}
				break;

			case 'endOfTurn':
			case 'startOfTurn':
				if (context.source.actor !== context.event.actor) {
					return false;
				}
				break;
		}

		return true;
	}

	/**
	 * @param {Number} round
	 * @returns {Boolean} True if the trigger has no parity, or if the round matches it
	 */
	#matchesParity(round) {
		if (!this.parity) {
			return true;
		}
		return (this.parity === 'even') === (round % 2 === 0);
	}
}
