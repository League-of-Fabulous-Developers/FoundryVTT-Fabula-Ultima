import { FUHooks } from '../../hooks.mjs';
import { Effects, prepareActiveEffectCategories } from '../../pipelines/effects.mjs';
import { InlineSourceInfo } from '../../helpers/inline-helper.mjs';
import { FUActiveEffectModel } from '../effects/active-effect-model.mjs';
import { SkillDataModel } from '../items/skill/skill-data-model.mjs';
import { MathHelper } from '../../helpers/math-helper.mjs';
import { MiscAbilityDataModel } from '../items/misc/misc-ability-data-model.mjs';
import { ZeroPowerDataModel } from '../items/optionalFeature/zeropower/zeropower-data-model.mjs';
import { CommonEvents } from '../../checks/common-events.mjs';
import { RuleDataModel } from '../items/rule/rule-data-model.mjs';

/**
 * @typedef Actor
 * @description The client-side Actor document which extends the common BaseActor model.
 * @property {Boolean} isToken
 * @property {ActiveEffect[]} appliedEffects
 * @property {ActiveEffect[]} temporaryEffects
 * @property {Map<String, FUActiveEffect>} effects <Uuid, *>
 * @property {Map<String, FUItem>} items <Uuid, *>
 * @property {Boolean} inCombat
 * @property {Boolean} isOwner True if the user has ownership of the actor.
 * @property {String} id The canonical identifier for this Document.
 * @property {String} uuid A Universally Unique Identifier (uuid) for this Document instance.
 * @property {Function<Boolean, Boolean,[Token]>} getActiveTokens Retrieve an Array of active tokens which represent this Actor in the current
 * canvas Scene. If the canvas is not currently active, or there are no linked actors, the returned Array will be empty.
 * If the Actor is a synthetic token actor, only the exact Token which it represents will be returned.
 */

/**
 * @typedef Token
 * @description A Token is an implementation of PlaceableObject which represents an Actor within a viewed Scene on the game canvas.
 * @property {String} name Convenience access to the token's nameplate string
 * @property {Actor} actor A convenient reference to the Actor object associated with the Token embedded document.
 * @property {Combatant} combatant Return a reference to a Combatant that represents this Token, if one is present in the current encounter.
 * @property {Boolean} isTargeted An indicator for whether the Token is currently targeted by the active game User
 * @property {Point} center The Token's current central position
 */

/**
 * @class
 * @description Extend the base Actor document by defining a custom roll data structure
 * @extends {Actor}
 * @property {CharacterDataModel | NpcDataModel | PartyDataModel | SheetDataModel} system
 * @property {EffectCategories} effectCategories
 * @property {'character'|'npc'|'party'|'stash'} type
 * @property {Boolean} isCharacterType
 * @property {FUStandardActorSheet | FUPartySheet} sheet
 * @remarks {@link https://foundryvtt.com/api/classes/client.Actor.html}
 * @inheritDoc
 */
export class FUActor extends foundry.documents.Actor {
	/**
	 * @override
	 * @remarks Prepare data for the actor. Calling the super version of this executes
	 * the following in order:
	 *  -Data reset (to clear active effects),
	 * - prepareBaseData(),
	 * - prepareEmbeddedDocuments() (including active effects),
	 * - prepareDerivedData().
	 */
	prepareData() {
		super.prepareData();
		Hooks.callAll(FUHooks.DATA_PREPARED_ACTOR, this);
	}

	async getData(options = {}) {
		const data = await super.getData(options);
		// Add the spTracker data to the actor's data
		data.spTracker = this.spTracker;
		//Add the tlTracker data to the actor's data
		data.tlTracker = this.tlTracker;
		return data;
	}

	/** @override */
	prepareBaseData() {
		super.prepareBaseData();
		// Data modifications in this step occur before processing embedded
		// documents or derived data.
	}

	/**
	 * @override
	 * Augment the basic actor data with additional dynamic data. Typically,
	 * you'll want to handle most of your calculated/derived data in this step.
	 * Data calculated in this step should generally not exist in template.json
	 * (such as ability modifiers rather than ability scores) and should be
	 * available both inside and outside of character sheets (such as if an actor
	 * is queried and has a roll executed directly from it).
	 */
	prepareDerivedData() {
		super.prepareDerivedData();
		this.applyActiveEffects('default');
	}

	applyActiveEffects(phase) {
		super.applyActiveEffects(phase);
		this.items.forEach((item) => item.applyActiveEffects(phase));
	}

	get tlTracker() {
		return this.system.tlTracker;
	}

	get spTracker() {
		return this.system.spTracker;
	}

	/**
	 * @returns {Boolean} True for PCs and NPCs.
	 */
	get isCharacterType() {
		return this.type === 'character' || this.type === 'npc';
	}

	/**
	 * Override getRollData() that's supplied to rolls.
	 */
	getRollData() {
		const data = super.getRollData();
		return data;
	}

	/**
	 * @override
	 */
	async _preCreate(createData, options, user) {
		await super._preCreate(createData, options, user);
		if (this.type === 'character') {
			this.prototypeToken.updateSource({
				actorLink: true,
				disposition: CONST.TOKEN_DISPOSITIONS.FRIENDLY,
			});
			await this.#addStandardIssueItems();
		}
	}

	async #addStandardIssueItems() {
		const standardIssueItems = [
			await fromUuid('Compendium.projectfu.basic-equipment.Item.000UnarmedStrike'),
			await fromUuid('Compendium.projectfu.consumables.Item.0000000000Remedy'),
			await fromUuid('Compendium.projectfu.consumables.Item.0000000000Elixir'),
			await fromUuid('Compendium.projectfu.consumables.Item.00000000000Tonic'),
			await fromUuid('Compendium.projectfu.consumables.Item.00ElementalShard'),
			await fromUuid('Compendium.projectfu.consumables.Item.0000000MagicTent'),
		].filter(Boolean);
		this.updateSource({
			items: [...this.items, ...standardIssueItems],
		});
	}

	/**
	 * @param {Object} options Additional options which modify the deletion request
	 * @param {BaseUser} user The User requesting the document deletion
	 * @returns {Promise<Boolean|void>} A return value of false indicates the deletion operation should be cancelled.
	 * @private
	 */
	async _preDelete(options, user) {
		// Do not allow deleting characters in active combat encounters
		if ((this, this.isCharacterType && game.combat)) {
			if (game.combat.hasActor(this)) {
				ui.notifications.error(`You cannot delete an actor that is part of an active combat.`);
				return false;
			}
		}
		return super._preDelete(options, user);
	}

	/**
	 * @override
	 */
	_onCreate(createData, options, userId) {
		super._onCreate(createData, options, userId);
	}

	/**
	 * @override
	 */
	async _preUpdate(changed, options, user) {
		if (this.isCharacterType) {
			const changedHP = changed.system?.resources?.hp;
			const currentHP = this.system.resources.hp;

			if (typeof changedHP?.value === 'number' && currentHP) {
				const hpChange = changedHP.value - currentHP.value;
				const levelChanged = !!changed.system && 'level' in changed.system;
				if (hpChange !== 0 && !levelChanged) {
					options.damageTaken = hpChange * -1;
				}
			}
		}
		await super._preUpdate(changed, options, user);
	}

	async applyCrisis() {
		if (this.isCharacterType) {
			const { hp } = this.system?.resources || {};
			if (hp) {
				if (hp.inCrisis !== this.statuses.has('crisis')) {
					Hooks.call(
						FUHooks.CRISIS_EVENT,
						/** @type CrisisEvent **/
						{
							actor: this,
							token: this.resolveToken(),
						},
					);
					try {
						await Effects.toggleStatusEffect(this, 'crisis', InlineSourceInfo.fromInstance(this));
					} catch (err) {
						console.warn(`Failed to apply crisis effect: ${err}`);
					}
				}
			}
		}
	}

	/**
	 * @returns {Promise<void>}
	 * @private
	 * @override
	 */
	async _onUpdate(changed, options, userId) {
		if (this.isCharacterType) {
			const { hp } = this.system?.resources || {};

			if (hp && userId === game.userId) {
				await this.applyCrisis();

				// Handle KO status
				const shouldBeKO = hp.value === 0; // KO when HP is 0
				const isKO = this.statuses.has('ko');
				if (shouldBeKO !== isKO) {
					Hooks.call(
						FUHooks.DEFEAT_EVENT,
						/** @type DefeatEvent **/
						{
							actor: this,
							token: this.resolveToken(),
						},
					);
					await Effects.toggleStatusEffect(this, 'ko', InlineSourceInfo.fromInstance(this));
				}
			}
		}
		super._onUpdate(changed, options, userId);
	}

	/**
	 * Get all ActiveEffects that may apply to this Actor.
	 * If CONFIG.ActiveEffect.legacyTransferral is true, this is equivalent to actor.effects.contents.
	 * If CONFIG.ActiveEffect.legacyTransferral is false, this will also return all the transferred ActiveEffects on any
	 * of the Actor's owned Items.
	 * @yields {ActiveEffect}
	 * @returns {Generator<ActiveEffect, void, void>}
	 * @override
	 */
	*allApplicableEffects() {
		for (const effect of this.effects) {
			yield effect;
		}
		for (const item of this.items) {
			for (const effect of item.transferredEffects) {
				yield effect;
			}
		}
	}

	/**
	 * @return {Generator<FUActiveEffect, void, void>}
	 * @remarks Includes effects from items
	 */
	*allEffects() {
		for (const effect of this.effects) {
			yield effect;
		}
		for (const item of this.items) {
			const effects = item.allEffects ? item.allEffects() : item.effects;
			for (const effect of effects) {
				yield effect;
			}
		}
	}

	/**
	 * @override
	 * @returns {FUActiveEffect[]}
	 */
	get temporaryEffects() {
		const effects = super.temporaryEffects;
		for (const item of this.items) {
			if (this.isCharacterType) {
				if (item.system.transferEffects instanceof Function ? item.system.transferEffects() : true) {
					for (const effect of item.effects) {
						if (effect.isTemporary && effect.target === item) {
							effects.push(effect);
						}
					}
				}
			}
		}
		return effects;
	}

	/**
	 * @param {String} id The id of the effect
	 * @returns {FUActiveEffect}
	 */
	getEffect(id) {
		return Array.from(this.allEffects()).find((value) => value.id === id);
	}

	/**
	 * @param {String} id The name of the effect, one of its statuses, or its fuid
	 * @returns {FUActiveEffect}
	 */
	resolveEffect(id) {
		id = id.toLowerCase();
		return Array.from(this.allEffects()).find((effect) => {
			return effect.matches(id);
		});
	}

	/**
	 * @returns {EffectCategories}
	 * @remarks Used by modules mostly
	 */
	get effectCategories() {
		const effects = Array.from(this.allApplicableEffects());
		this.temporaryEffects.forEach((effect) => {
			if (effects.indexOf(effect) < 0) effects.push(effect);
		});
		return prepareActiveEffectCategories(effects);
	}

	/**
	 * @returns {Token}
	 * @remarks https://foundryvtt.com/api/classes/client.TokenDocument.html
	 */
	resolveToken() {
		// For unlinked actors (usually NPCs)
		if (this.token) {
			return this.token.object;
		}
		// For linked actors (PCs, sometimes villains?)
		const tokens = this.getActiveTokens();
		if (tokens) {
			return tokens[0];
		}
		throw Error(`Failed to get token for ${this.uuid}`);
	}

	/**
	 * @returns {String}
	 */
	resolveUuid() {
		let uuid = this.uuid;
		if (this.token && this.token.baseActor) {
			uuid = this.token.baseActor.uuid;
		}
		return uuid;
	}

	/**
	 * Returns an array of items that match a given FUID and optionally an item type
	 * @param {string} fuid - The FUID of the item(s) which you want to retrieve
	 * @param {string} [type] - Optionally, a type name to restrict the search
	 * @returns {FUItem[]} - An array containing the found items
	 */
	getItemsByFuid(fuid, type) {
		const fuidFilter = (i) => i.system.fuid === fuid;
		if (!type) return this.allItems().filter(fuidFilter).toArray();
		const itemTypes = this.itemTypes;
		if (!Object.prototype.hasOwnProperty.call(itemTypes, type)) {
			throw new Error(`Type ${type} is invalid!`);
		}
		return itemTypes[type].filter(fuidFilter);
	}

	/**
	 * @param {FUItemType} type
	 * @returns {FUItem[]}
	 */
	getItemsByType(type) {
		return this.items.filter((i) => i.type === type);
	}

	/**
	 * @param {String} id
	 * @returns {FUItem}
	 */
	getItemById(id) {
		return this.items.filter((i) => i.id === id)[0];
	}

	/**
	 * @typedef ClearEffectOptions
	 * @property {Boolean} status Whether the effect must have one of the core statuses (dazed, etc...)
	 * @property {Boolean} duration Whether the effect must have a duration. (Ignored for system statuses, which have no duration by default.)
	 * @property {Boolean} rest Whether to clear effects with rest. (Skipped when set to false)
	 * @property {(effect: FUActiveEffect) => boolean} predicate A custom predicate for whether to remove an effect.
	 */

	/**
	 * @type {ClearEffectOptions}
	 */
	static defaultClearEffectOptions = {
		status: undefined,
		duration: undefined,
		rest: undefined,
	};

	/**
	 * @description Deletes all temporary effects on the actor
	 * @property {ClearEffectOptions} options
	 */
	async clearTemporaryEffects(options = FUActor.defaultClearEffectOptions) {
		// Collect effects to delete
		const effectsToDelete = this.temporaryEffects.filter((effect) => {
			// If it has a status effect
			const statusEffectId = CONFIG.statusEffects.find((e) => effect.statuses?.has(e.id))?.id;

			switch (options.status) {
				case true:
					if (!statusEffectId || !(statusEffectId in Effects.STATUS_EFFECTS)) {
						return false;
					}
					break;
				case false:
					if (statusEffectId && statusEffectId in Effects.STATUS_EFFECTS) {
						return false;
					}
					break;
			}

			switch (options.duration) {
				case true:
					// Default statuses have no duration either.
					if (!effect.hasDuration && !statusEffectId) {
						return false;
					}
					break;
				case false:
					if (effect.hasDuration) {
						return false;
					}
					break;
			}

			switch (options.rest) {
				case true:
					if (effect.system.duration.event !== 'rest') {
						return false;
					}
					break;
				case false:
					if (effect.system.duration.event === 'rest') {
						return false;
					}
					break;
			}

			if (options.predicate) {
				if (!options.predicate(effect)) {
					return false;
				}
			}

			if (statusEffectId) {
				if (this.isCharacterType) {
					{
						const immunity = this.system.immunities[statusEffectId];
						if (immunity) {
							return immunity;
						}
					}
				}
			}

			return effect.isTemporary && Effects.canBeRemoved(effect);
		});

		// Delete all collected effects
		if (effectsToDelete.length > 0) {
			await Promise.all(effectsToDelete.map((effect) => effect.delete()));
		}
	}

	/**
	 * @description Clears all embedded items from the actor
	 * @remarks Use at your own risk!
	 */
	clearEmbeddedItems() {
		this.deleteEmbeddedDocuments(
			'Item',
			this.items.map((i) => i.id),
		);
	}

	/**
	 * Fetch an item that matches a given FUID and optionally an item type
	 * @param {string} fuid - The FUID of the item(s) which you want to retrieve
	 * @param {string} [type] - Optionally, a type name to restrict the search
	 * @returns {FUItem|undefined} - The matching item, or undefined if none was found.
	 */
	getSingleItemByFuid(fuid, type) {
		return this.getItemsByFuid(fuid, type)[0];
	}

	/**
	 * @description Handle resting actions for the actor, restoring health and possibly other resources.
	 * @param {boolean} recoverInventoryPoints
	 * @returns {Promise<void>} A promise that resolves when the rest action is complete.
	 */
	async rest(recoverInventoryPoints) {
		const maxHP = this.system.resources.hp?.max;
		const maxMP = this.system.resources.mp?.max;
		const maxIP = this.system.resources.ip?.max;

		// Prepare the update data using mergeObject to avoid overwriting other fields
		const updateData = {
			'system.resources.hp.value': maxHP,
			'system.resources.mp.value': maxMP,
		};

		if (maxIP && recoverInventoryPoints) {
			updateData['system.resources.ip.value'] = maxIP;
		}

		// Update the actor
		await this.update(updateData);

		// Dispatch the event
		await CommonEvents.rest(this);
	}

	// TODO: Move out
	/**
	 * @description Resolves a progress tracker with the given id among
	 * the actor's items and effects.
	 * @param {String} id
	 * @returns {ProgressDataModel}
	 */
	resolveProgress(id) {
		// Search items
		const items = this.items.values();
		for (const item of items) {
			const progress = item.getProgress();
			// Match the fuid on the item or on the progress track
			if (progress) {
				if (id === item.system.fuid || id === progress.id) {
					return progress;
				}
			}
		}
		// Search active effects: match the id on the progress track
		for (const effect of this.allApplicableEffects()) {
			if (effect.system.rules?.progress?.enabled) {
				const progress = effect.system.rules.progress;
				if (progress.id === id) {
					return progress;
				}
			}
		}
		return null;
	}

	/**
	 * @returns {Record<string, ProgressDataModel>}
	 */
	get tracks() {
		let result = {};
		// Search items
		const items = this.items.values();
		for (const item of items) {
			const progress = item.getProgress();
			if (progress) {
				result[progress.id ?? item.name] = progress;
			}
		}
		// Search active effects: match the id on the progress track
		for (const effect of this.allApplicableEffects()) {
			if (effect.system.rules?.progress?.enabled) {
				const progress = effect.system.rules.progress;
				result[progress.id ?? effect.name] = progress;
			}
		}
		return result;
	}

	// TODO: Move out
	/**
	 * @description Searches through current items for one with the given fuid, then updates its progress.
	 * @param {String} id
	 * @param {Number} increment
	 * @returns {ProgressDataModel} The updated progress data
	 */
	updateProgress(id, increment) {
		// Serialized per actor: concurrent calls (e.g. a rule and the pressure system)
		// would otherwise read the same value and lose an increment
		const run = (this._progressQueue ?? Promise.resolve()).then(() => this._applyProgressUpdate(id, increment));
		this._progressQueue = run.catch(() => {});
		return run;
	}

	/**
	 * @description Applies a single progress update. Called through the per-actor queue in {@link updateProgress}
	 * to avoid lost updates when two sources update the same clock at once.
	 * @param {String} id
	 * @param {Number} increment
	 * @returns {Promise<ProgressDataModel|null>}
	 * @private
	 */
	async _applyProgressUpdate(id, increment) {
		const progress = this.resolveProgress(id);
		if (!progress) {
			return null;
		}

		const current = MathHelper.clamp(progress.current + increment * progress.step, 0, progress.max);

		// ZeroPower
		if (progress.parent instanceof ZeroPowerDataModel) {
			await progress.parent.parent.parent.update({ 'system.data.progress.current': current });
		}
		// Skill
		if (progress.parent instanceof SkillDataModel) {
			await progress.parent.parent.update({ 'system.rp.current': current });
		}
		// MiscAbility
		else if (progress.parent instanceof MiscAbilityDataModel) {
			const schemaName = progress.schema.name;
			await progress.parent.parent.update({ [`system.${schemaName}.current`]: current });
		}
		// ActiveEffect
		else if (progress.parent instanceof FUActiveEffectModel) {
			await progress.parent.parent.update({ [`system.rules.progress.current`]: current });
			// if (this.sheet.rendered) {
			// 	this.sheet.render();
			// }
		}
		// Special Rule
		else if (progress.parent instanceof RuleDataModel) {
			await progress.parent.parent.update({ [`system.progress.current`]: current });
		}

		// Update this instance for tracking, though it is not the same as the one that just got replaced in the model
		progress.current = current;
		return progress;
	}

	/**
	 * @returns {Generator<Item | PseudoItem, void, *>}
	 */
	*allItems() {
		for (const item of this.items) {
			yield item;
			if ('allItems' in item) {
				for (const nestedItem of item.allItems()) {
					yield nestedItem;
				}
			}
		}
	}

	/**
	 * @type {Record<string, (Item | PseudoItem)[]>}
	 */
	get itemTypes() {
		const types = Object.fromEntries(game.documentTypes.Item.map((t) => [t, []]));
		for (const item of this.allItems()) {
			types[item.type].push(item);
		}
		return types;
	}
}
