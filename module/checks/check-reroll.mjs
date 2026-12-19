import { SYSTEM } from '../helpers/config.mjs';
import { Flags } from '../helpers/flags.mjs';
import { Checks } from './checks.mjs';
import { ChatSectionOrder } from './default-section-order.mjs';
import { CheckHooks } from './check-hooks.mjs';
import { CheckConfiguration } from './check-configuration.mjs';
import { ChatAction } from '../helpers/chat-action.mjs';
import { Pipeline } from '../pipelines/pipeline.mjs';
import { StringUtils } from '../helpers/string-utils.mjs';
import { isFreeRerollSpent } from './free-reroll-guard.mjs';

const { Die, DiceTerm, NumericTerm } = foundry.dice.terms;

/**
 * @typedef RerollParams
 * @property {"identity" | "theme" | "origin" | "trait"} trait
 * @property {string} value
 * @property {("attr1"| "attr2")[] } selection
 * @property {boolean} ignoreFp
 */

function addRerollEntry(application, menuItems) {
	// Character push
	menuItems.unshift({
		label: 'FU.ChatContextRerollFabula',
		icon: '<i class="fas fa-dice"></i>',
		group: SYSTEM,
		visible: (li) => {
			const messageId = li.dataset.messageId;
			/** @type ChatMessage | undefined */
			const message = game.messages.get(messageId);
			const flag = message?.getFlag(SYSTEM, Flags.ChatMessage.Check);
			const speakerActor = ChatMessage.getSpeakerActor(message?.speaker);
			return message && message.isOwner && message.isRoll && flag && speakerActor?.isOwner && speakerActor?.type === 'character' && !flag.fumble;
		},
		onClick: async (event, li) => {
			const messageId = li.dataset.messageId;
			/** @type ChatMessage | undefined */
			const message = game.messages.get(messageId);
			if (message) {
				const check = message.getFlag(SYSTEM, Flags.ChatMessage.Check);
				if (check) {
					await Checks.modifyCheck(check.id, handleReroll);
				}
			}
		},
	});

	// Villain reroll
	menuItems.unshift({
		label: 'FU.ChatContextRerollUltima',
		icon: '<i class="fas fa-dice"></i>',
		group: SYSTEM,
		visible: (li) => {
			const messageId = li.dataset.messageId;
			/** @type ChatMessage | undefined */
			const message = game.messages.get(messageId);
			const flag = message?.getFlag(SYSTEM, Flags.ChatMessage.Check);
			const speakerActor = ChatMessage.getSpeakerActor(message?.speaker);
			return message && message.isOwner && message.isRoll && flag && speakerActor?.isOwner && speakerActor?.type === 'npc' && speakerActor.system.villain.value && !flag.fumble && speakerActor.system.resources.fp.value;
		},
		onClick: async (event, li) => {
			const messageId = li.dataset.messageId;
			/** @type ChatMessage | undefined */
			const message = game.messages.get(messageId);
			if (message) {
				const check = message.getFlag(SYSTEM, Flags.ChatMessage.Check);
				if (check) {
					await Checks.modifyCheck(check.id, handleReroll);
				}
			}
		},
	});
}

/** @type RenderCheckHook */
const onRenderCheck = (data, checkResult, actor, item, additionalFlags) => {
	const rerollData = checkResult.additionalData.reroll;
	if (rerollData) {
		data.sections.push({
			order: ChatSectionOrder.reroll,
			partial: 'systems/projectfu/templates/chat/partials/chat-check-reroll.hbs',
			data: rerollData,
		});
	}
};
/**
 *
 * @param {CheckResultV2} check
 * @param {FUActor} actor
 * @returns {Promise<RerollParams | undefined>}
 */
const getRerollParams = async (check, actor) => {
	const traits = [];
	if (actor.type === 'character') {
		const {
			identity: { name: identity },
			theme: { name: theme },
			origin: { name: origin },
		} = actor.system.resources;
		traits.push({ type: 'identity', value: identity });
		traits.push({ type: 'theme', value: theme });
		traits.push({ type: 'origin', value: origin });
	}
	if (actor.type === 'npc') {
		actor.system.traits.value
			.split(',')
			.map((trait) => ({
				type: 'trait',
				value: trait,
			}))
			.forEach((trait) => traits.push(trait));
	}

	const attr1 = {
		attribute: check.primary.attribute,
		result: check.primary.result,
		dice: check.primary.dice,
	};

	const attr2 = {
		attribute: check.secondary.attribute,
		result: check.secondary.result,
		dice: check.secondary.dice,
	};

	/** @type RerollParams */
	const reroll = await foundry.applications.api.DialogV2.prompt({
		window: { title: game.i18n.localize('FU.DialogRerollTitle') },
		label: game.i18n.localize('FU.DialogRerollLabel'),
		content: await foundry.applications.handlebars.renderTemplate('systems/projectfu/templates/dialog/dialog-check-reroll.hbs', {
			traits,
			attr1,
			attr2,
		}),
		classes: ['projectfu', 'unique-dialog', 'backgroundstyle'],
		/** @type {(jQuery) => RerollParams} */
		ok: {
			callback: (event, button, dialog) => {
				const trait = dialog.element.querySelector('input[name=trait]:checked');

				const selection = dialog.element
					.querySelectorAll('input[name=results]:checked')
					.values()
					.map((el) => el.value)
					.toArray();

				const ignoreFp = dialog.element.querySelector('input[name="ignore-fp"]').checked;

				return {
					trait: trait?.value,
					value: trait?.dataset.value ?? '',
					selection: selection,
					ignoreFp: ignoreFp,
				};
			},
		},
		rejectClose: false,
	});

	if (reroll) {
		if (!reroll.trait) {
			ui.notifications.error('FU.DialogRerollMissingTrait', { localize: true });
			return;
		}

		if (!reroll.selection || !reroll.selection.length) {
			ui.notifications.error('FU.DialogRerollMissingDice', { localize: true });
			return;
		}

		return reroll;
	}
};

/**
 * @param {boolean} reroll
 * @param {RollTerm} term
 * @return {RollTerm} the replacement
 */
function getReplacementTerm(reroll, term) {
	if (reroll) {
		if (term instanceof DiceTerm) {
			return new Die({ faces: term.faces, options: term.options });
		} else if (term instanceof NumericTerm) {
			return new Die({ faces: term.options.faces, options: term.options });
		} else {
			throw new Error('Unexpected term');
		}
	} else {
		if (term instanceof DiceTerm) {
			return new NumericTerm({ number: term.total, options: { ...term.options, faces: term.faces } });
		} else if (term instanceof NumericTerm) {
			return new NumericTerm({ number: term.number, options: term.options });
		} else {
			throw new Error('Unexpected term');
		}
	}
}

/**
 * @type CheckModificationCallback
 */
const handleReroll = async (result, actor, item) => {
	const reroll = await getRerollParams(result, actor);
	if (reroll) {
		result.additionalData.reroll = { reroll };
		const oldRoll = result.roll instanceof Roll ? result.roll : Roll.fromData(result.roll);
		const oldTerms = oldRoll.terms;
		const roll = oldRoll.clone();
		roll.terms[0] = getReplacementTerm(reroll.selection.includes('attr1'), oldTerms[0]);
		roll.terms[2] = getReplacementTerm(reroll.selection.includes('attr2'), oldTerms[2]);

		if (!reroll.ignoreFp) {
			CheckConfiguration.registerMetaCurrencyExpenditure(result, actor);
		}

		return { roll };
	} else {
		return false;
	}
};

/**
 * @param {CheckResultV2} check
 * @returns {Promise<"attr1" | "attr2" | undefined>} The die to reroll
 */
async function promptFreeRerollDie(check) {
	const dice = [
		{ action: 'attr1', result: check.primary },
		{ action: 'attr2', result: check.secondary },
	];
	return foundry.applications.api.DialogV2.wait({
		window: { title: game.i18n.localize('FU.DialogFreeRerollTitle') },
		content: `<p>${game.i18n.localize('FU.DialogFreeRerollContent')}</p>`,
		classes: ['projectfu', 'unique-dialog', 'backgroundstyle'],
		buttons: dice.map(({ action, result }) => ({
			action: action,
			label: `${result.attribute.toUpperCase()} (${result.result})`,
		})),
		rejectClose: false,
	});
}

/**
 * @description Creates an action that rerolls a single die of a check without spending any resources.
 * @param {FUActor} actor The actor that performed the check
 * @param {string} checkId
 * @param {string} label
 * @param {string} [sourceUuid] The uuid of the actor that grants the reroll
 * @param {string} [trackId] A progress track on the granting actor which is advanced when the reroll is used
 * @returns {ChatAction}
 */
function getFreeRerollAction(actor, checkId, label, sourceUuid, trackId) {
	return new ChatAction('freeReroll', 'fa fa-dice', label, { checkId, sourceUuid, trackId }).forActor(actor).withLabel(label).withSelected().requiresOwner();
}

/**
 * @param {ChatMessage} message
 * @param {HTMLElement} html
 */
function onRenderChatMessage(message, html) {
	Pipeline.handleClick(message, html, 'freeReroll', async (dataset) => {
		const { checkId, sourceUuid, trackId } = StringUtils.fromBase64(dataset.fields);
		// The message of the original check keeps its button, so the track is checked again on every click
		if (await isFreeRerollSpent(sourceUuid, trackId)) {
			ui.notifications.warn('FU.ChatFreeRerollSpent', { localize: true });
			return;
		}
		await Checks.modifyCheck(checkId, async (result) => {
			const die = await promptFreeRerollDie(result);
			if (!die) {
				return false;
			}
			const oldRoll = result.roll instanceof Roll ? result.roll : Roll.fromData(result.roll);
			const roll = oldRoll.clone();
			const index = die === 'attr1' ? 0 : 2;
			const other = index === 0 ? 2 : 0;
			roll.terms[index] = getReplacementTerm(true, oldRoll.terms[index]);
			roll.terms[other] = getReplacementTerm(false, oldRoll.terms[other]);
			// The rules offer their actions again when the check is rendered, so drop the one that was just used
			result.additionalData.targetedActions = result.additionalData.targetedActions?.filter((action) => action.name !== 'freeReroll');
			// Consume the use before the check is rendered again, so that the rules do not offer it once more
			if (sourceUuid && trackId) {
				const source = await fromUuid(sourceUuid);
				await source?.updateProgress(trackId, 1);
			}
			return { roll };
		});
	});
}

function initialize() {
	Hooks.on('getChatMessageContextOptions', addRerollEntry);
	Hooks.on(CheckHooks.renderCheck, onRenderCheck);
	Hooks.on('renderChatMessageHTML', onRenderChatMessage);
}

export const CheckReroll = Object.freeze({
	initialize,
	getFreeRerollAction,
});
