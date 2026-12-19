import { systemTemplatePath } from '../../../helpers/system-utils.mjs';
import { RuleActionDataModel } from './rule-action-data-model.mjs';
import { CheckReroll } from '../../../checks/check-reroll.mjs';
import { FUHooks } from '../../../hooks.mjs';

const fields = foundry.data.fields;

/**
 * @description Offers to reroll one die of the check being rendered, without spending any resources.
 * @property {String} identifier The id of a progress track of the rule's owner that is advanced when the reroll is used. Combine it with a progress track predicate to limit the uses.
 */
export class RerollCheckRuleAction extends RuleActionDataModel {
	static defineSchema() {
		return {
			identifier: new fields.StringField(),
		};
	}

	static get localization() {
		return 'FU.RuleActionRerollCheck';
	}

	static get template() {
		return systemTemplatePath('effects/actions/reroll-check-rule-action');
	}

	async execute(context, selected) {
		if (context.eventType !== FUHooks.RENDER_CHECK_EVENT) {
			return;
		}
		/** @type CheckConfigurer */
		const config = context.event.config;
		const check = config.check;
		const actor = await fromUuid(check.actorUuid);
		if (!actor) {
			return;
		}
		const label = game.i18n.localize('FU.ChatFreeRerollLabel');
		config.addTargetedAction(CheckReroll.getFreeRerollAction(actor, check.id, label, context.character.actor.uuid, this.identifier));
	}
}
