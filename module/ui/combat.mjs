import { SETTINGS } from '../settings.js';
import { MESSAGES } from '../socket.mjs';
import { CombatHUD } from './combat-hud.mjs';
import { FU, SYSTEM } from '../helpers/config.mjs';
import { FUHooks } from '../hooks.mjs';
import { systemTemplatePath } from '../helpers/system-utils.mjs';
import { ProgressDataModel } from '../documents/items/common/progress-data-model.mjs';
import { CombatEvent } from './combatEvent.mjs';
import { ProgressPipeline } from '../pipelines/progress-pipeline.mjs';
import { callHookWithCallbacks } from '../helpers/hook-utils.mjs';
import { CombatFactions, FRIENDLY, HOSTILE } from '../helpers/combat-factions.mjs';

/**
 * @typedef CombatHistoryData
 * @property {Number} round
 * @property {Number} turn
 * @property {Number} tokenId
 * @property {Number} combatantId
 * @remarks {@link https://foundryvtt.com/api/interfaces/client.CombatHistoryData.html}
 */

/**
 * @typedef CombatRenderData
 * @description Used by component rendering (such as the combat tracker, combat hud)
 * @property {Boolean} turnStarted
 * @property {Combatant} combatant
 * @property {Boolean} hasCombatStarted
 * @property turnsLeft
 * @property totalTurns
 * @property factions
 * @property currentTurn The faction whose turn it is
 * @property isGM
 * @property icons
 * @property showNpcTurns
 */

/**
 * @typedef Combat
 * @property {Combatant[]} turns
 * @property {Combatant} combatant Get the Combatant who has the current turn.
 * @property {CombatHistoryData} current  Record the current round, turn, and tokenId to understand changes in the encounter state
 * @property {CombatHistoryData} previous Track the previous round, turn, and tokenId to understand changes in the encounter state
 * @property {Boolean} started
 * @property {Boolean} isActive Is this combat active in the current scene?
 * @property {Function<Promise>} startCombat Begin the combat encounter, advancing to round 1 and turn 1
 * @property {Function<Promise>} endCombat Display a dialog querying the GM whether they wish to end the combat encounter and empty the tracker
 * @remarks {@link https://foundryvtt.com/api/classes/client.Combat.html}
 */

/**
 * @description Data specific to a conflict in the system, which can includes clocks, etc
 * @property {"friendly", "hostile"} firstTurn
 * @property {"friendly", "hostile"} currentTurn
 * @property {string} activeCombatant
 * @property {Record<number,string[]>} rounds
 * @property {ProgressDataModel[]} tracks
 */
export class FUCombatDataModel extends foundry.abstract.TypeDataModel {
	static defineSchema() {
		const { StringField, TypedObjectField, ArrayField, EmbeddedDataField } = foundry.data.fields;
		return {
			firstTurn: new StringField({ choices: [FRIENDLY, HOSTILE], nullable: true }),
			currentTurn: new StringField({ choices: [FRIENDLY, HOSTILE], nullable: true }),
			activeCombatant: new StringField({ nullable: true, blank: false }),
			rounds: new TypedObjectField(new ArrayField(new StringField({ nullable: false, blank: false }))),
			tracks: new ArrayField(new EmbeddedDataField(ProgressDataModel, {})),
		};
	}
}

/**
 * @property {Collection<FUCombatant>} combatants
 * @extends Combat
 * @property {FUCombatDataModel} system
 */
export class FUCombat extends foundry.documents.Combat {
	/**
	 * @override
	 */
	get nextCombatant() {
		return null;
	}

	/**
	 * @override
	 */
	async rollInitiative(ids, options) {
		return this;
	}

	/**
	 * @override
	 * @returns {Combatant} Get the Combatant who has the current turn.
	 */
	get combatant() {
		return this.combatants.get(this.system.activeCombatant);
	}

	/**
	 * @param {CombatData} data
	 * @param context
	 */
	constructor(data, context) {
		super(data, context);
		console.debug('Constructed combat');
		if (this.isActive && game.settings.get(SYSTEM, SETTINGS.experimentalCombatHud)) CombatHUD.init();
	}

	/**
	 * @return {string[]}
	 */
	get currentRoundTurnsTaken() {
		return this.system.rounds[this.round] ?? [];
	}

	/**
	 * @returns {number} The total number of turns among factions
	 */
	get totalTurns() {
		return this.combatants.reduce((sum, combatant) => sum + combatant.totalTurns, 0);
	}

	/**
	 * @override
	 */
	async startCombat() {
		const factions = [
			{
				value: FRIENDLY,
				translation: `FU.DialogFirstTurnFactionsFriendly`,
			},
			{
				value: HOSTILE,
				translation: `FU.DialogFirstTurnFactionsHostile`,
			},
		];

		const firstTurnFaction = await foundry.applications.api.DialogV2.prompt({
			window: { title: game.i18n.localize(`FU.DialogFirstTurnTitle`) },
			content: await foundry.applications.handlebars.renderTemplate(systemTemplatePath(`dialog/dialog_first_turn`), {
				factions,
				selected: FRIENDLY,
			}),
			rejectClose: false,
			classes: ['dialog-first-turn'],
			ok: {
				label: game.i18n.localize(`FU.DialogFirstTurnLabel`),
				callback: (event, button, dialog) => {
					const select = dialog.element.querySelector(`select[name="faction"]`);
					if (select instanceof HTMLSelectElement) return select.value;
					return undefined;
				},
			},
		});

		if (!firstTurnFaction) {
			console.warn(`No faction was selected to start the conflict`);
			return this;
		}

		const updateData = {
			system: {
				firstTurn: firstTurnFaction,
				currentTurn: firstTurnFaction,
			},
		};
		await this.update(updateData);

		console.debug(`Combat started for ${this.combatants.length} combatants`);
		await callHookWithCallbacks(FUHooks.COMBAT_EVENT, new CombatEvent(FU.combatEvent.startOfCombat, this.round, this.combatants));
		return super.startCombat();
	}

	/**
	 * @override
	 */
	async endCombat() {
		const end = await super.endCombat();
		if (end) {
			console.debug(`Combat ended for ${this.combatants.length} combatants`);
			await callHookWithCallbacks(FUHooks.COMBAT_EVENT, new CombatEvent(FU.combatEvent.endOfCombat, this.round, this.combatants));
		}
		return end;
	}

	/**
	 * Manage the execution of Combat lifecycle events.
	 * This method orchestrates the execution of four events in the following order, as applicable:
	 * 1. End Turn
	 * 2. End Round
	 * 3. Begin Round
	 * 4. Begin Turn
	 * Each lifecycle event is an async method, and each is awaited before proceeding.
	 * @returns {Promise<void>}
	 * @protected
	 */
	async _manageTurnEvents(adjustedTurn) {
		if (!game.users.activeGM?.isSelf) {
			console.debug(`_manageTurnEvents: Only the GM can manage turn events`);
			return;
		}

		let prior = undefined;
		if (this.previous) {
			prior = this.combatants.get(this.previous.combatantId);
		}

		// Adjust the turn order before proceeding. Used for embedded document workflows
		if (Number.isNumeric(adjustedTurn)) await this.update({ turn: adjustedTurn }, { turnEvents: false });
		if (!this.started) {
			console.debug(`_manageTurnEvents: Combat not yet started`);
			return;
		}

		// Identify what progressed
		const advanceRound = this.current.round > (this.previous.round ?? -1);
		const advanceTurn = this.current.turn > (this.previous.turn ?? -1);
		if (!(advanceTurn || advanceRound)) {
			return;
		}

		// 1. End Turn
		if (prior) {
			console.debug(`_manageTurnEvents: Ending combat turn`);
			await this._onEndTurn(prior);
		}

		// 2. End Round
		if (advanceRound && this.previous.round !== null) {
			console.debug(`_manageTurnEvents: Ending combat round ${this.previous.round}`);
			await this._onEndRound();
		}

		// 3. Begin Round
		if (advanceRound) {
			console.debug(`_manageTurnEvents: Starting combat round ${this.round}`);
			await this._onStartRound();
			await callHookWithCallbacks(FUHooks.COMBAT_EVENT, new CombatEvent(FU.combatEvent.startOfRound, this.round, this.combatants));
		}
	}

	/**
	 * @param {FUCombatant} combatant
	 * @returns {Promise<void>}
	 */
	async startTurn(combatant) {
		if (this.isTurnStarted) {
			console.error(`Turn already started by ${combatant.id}`);
			return;
		}

		if (!this.currentRoundTurnsLeft.includes(combatant)) {
			console.error(`No turns left for ${combatant.id}`);
			return;
		}

		if (game.user?.isGM) {
			await this.update({
				system: {
					activeCombatant: combatant.id,
				},
			});
			this.current.combatantId = combatant?.id || null;
			this.current.tokenId = combatant?.tokenId || null;

			console.debug(`Combat turn started for ${combatant.actor.uuid}`);
			// The first turn of a faction in the round starts its faction turn
			if (!this.currentRoundTurnsTaken.some((id) => this.combatants.get(id)?.faction === combatant.faction)) {
				await callHookWithCallbacks(FUHooks.COMBAT_EVENT, new CombatEvent(FU.combatEvent.startOfFaction, this.round, this.combatants).forFaction(combatant.faction));
			}
			await callHookWithCallbacks(FUHooks.COMBAT_EVENT, new CombatEvent(FU.combatEvent.startOfTurn, this.round, this.combatants).forCombatant(combatant));

			// FROM BASE
			// Determine the turn order and the current turn
			const turns = this.combatants.contents.sort(this._sortCombatants);
			if (this.turn !== null) this.turn = Math.clamp(this.turn, 0, turns.length - 1);
			this.current = this._getCurrentState(combatant);

			// Notify
			this.setupTurns();
			this.notifyCombatTurnChange();
		} else {
			if (combatant.actor.isOwner) {
				console.debug(`Executing message ${MESSAGES.RequestStartTurn} as GM`);
				await game.projectfu.socket.requestStartTurn(this.id, combatant.id);
			} else {
				// TODO: Inform user?
			}
		}

		await combatant.clearMovementHistory();
		await this._onStartTurn(combatant);
	}

	notifyCombatTurnChange() {
		console.debug(`Invoking 'combatTurnChange' for previous: ${JSON.stringify(this.previous)}, current: ${JSON.stringify(this.current)}`);
		Hooks.callAll('combatTurnChange', this, this.previous, this.current);
		// Inform clients too?
	}

	/**
	 * @param {FUCombatant} combatant
	 */
	async endTurn(combatant) {
		if (game.user?.isGM) {
			console.info(`Combat turn ended for ${combatant.actor.uuid}`);

			const rounds = this.system.rounds;
			rounds[this.round] ??= [];
			rounds[this.round].push(combatant.id);
			await this.update({
				system: {
					activeCombatant: null,
					rounds: foundry.data.operators.ForcedReplacement.create(rounds ?? {}),
				},
			});

			// Invoke event
			await callHookWithCallbacks(FUHooks.COMBAT_EVENT, new CombatEvent(FU.combatEvent.endOfTurn, this.round, this.combatants).forCombatant(combatant));

			// The last turn of a faction in the round ends its faction turn
			if (CombatFactions.isFactionFinished(this.currentRoundTurnsLeft, combatant.faction, this.settings.skipDefeated)) {
				await callHookWithCallbacks(FUHooks.COMBAT_EVENT, new CombatEvent(FU.combatEvent.endOfFaction, this.round, this.combatants).forFaction(combatant.faction));
			}

			// Setup
			this.setupTurns();
			await this.nextTurn();
			this.notifyCombatTurnChange();
		} else {
			if (combatant.actor.isOwner) {
				console.debug(`Executing message ${MESSAGES.RequestEndTurn} as GM`);
				await game.projectfu.socket.requestEndTurn(this.id, combatant.id);
			} else {
				// TODO: Inform user?
			}
		}

		await combatant.clearMovementHistory();
	}

	/**
	 * @returns {Boolean}
	 */
	get isTurnStarted() {
		return this.combatant != null;
	}

	/**
	 * @param {CombatRenderData} data Used by the rendering components
	 */
	populateData(data) {
		// Whether combat has started
		data.hasCombatStarted = this.started;
		// What faction's turn it is
		data.currentTurn = this.getCurrentTurn();
		// Combatant.ID : Total Turns
		data.totalTurns = this.combatants.reduce((agg, combatant) => {
			agg[combatant.id] = combatant.totalTurns;
			return agg;
		}, {});
		// Combatant ID : Turns Left
		data.turnsLeft = this.countTurnsLeft();
		// Whether an actor has started their turn
		data.turnStarted = this.isTurnStarted;
		// The current combatant, if any
		data.combatant = this.combatant;
		// Whether the user is a GM
		data.isGM = game.user?.isGM;

		data.icons = {
			active: game.settings.get(SYSTEM, SETTINGS.optionCombatHudTurnIconsActive),
			outOfTurns: game.settings.get(SYSTEM, SETTINGS.optionCombatHudTurnIconsOutOfTurns),
			hiddenTurns: game.settings.get(SYSTEM, SETTINGS.optionCombatHudTurnIconsTurnsLeftHidden),
		};

		//console.debug(`Combat started? ${data.hasCombatStarted}, round: ${this.round}, currentTurn: ${data.currentTurn}, turnsLeft: ${JSON.stringify(data.turnsLeft)}`);
		for (const combatant of this.combatants) {
			console.debug(`- Combatant name: ${combatant.name}, id: ${combatant.id}, faction: ${combatant.faction}, isOwner: ${combatant.isOwner}, canStartTurn:}`);
		}
	}

	/**
	 * @returns {{}}
	 */
	countTurnsLeft() {
		const countTurnsTaken = this.currentRoundTurnsTaken.reduce((agg, currentValue) => {
			agg[currentValue] = (agg[currentValue] ?? 0) + 1;
			return agg;
		}, {});

		return this.combatants.reduce((agg, combatant) => {
			agg[combatant.id] = combatant.totalTurns - (countTurnsTaken[combatant.id] ?? 0);
			return agg;
		}, {});
	}

	/**
	 * @returns {"friendly"|"hostile"|undefined} The faction that has the next turn
	 */
	determineNextTurn() {
		if (!this.started) return undefined;

		const lastCombatant = this.currentRoundTurnsTaken.map((id) => this.combatants.get(id)).findLast((c) => c?.faction);

		if (lastCombatant) {
			const lastTurn = lastCombatant.faction;
			const nextTurn = lastTurn === HOSTILE ? FRIENDLY : HOSTILE;
			let turnsNotTaken = this.currentRoundTurnsLeft;

			const skip = this.settings.skipDefeated;
			if (skip) {
				turnsNotTaken = turnsNotTaken.filter((combatant) => !combatant.isDefeated);
			}

			const factionsWithTurnsLeft = turnsNotTaken.map((combatant) => combatant.faction);
			if (factionsWithTurnsLeft.length > 0) {
				return factionsWithTurnsLeft.includes(nextTurn) ? nextTurn : lastTurn;
			} else {
				return this.system.firstTurn;
			}
		} else {
			return this.system.firstTurn;
		}
	}

	/**
	 * @return {Array<FUCombatant>}
	 */
	get currentRoundTurnsLeft() {
		const countTurnsTaken = this.currentRoundTurnsTaken.reduce((agg, currentValue) => {
			agg[currentValue] = (agg[currentValue] ?? 0) + 1;
			return agg;
		}, {});

		return this.combatants.filter((combatant) => (countTurnsTaken[combatant.id] ?? 0) < combatant.totalTurns);
	}

	/**
	 * @return {"hostile" | "friendly" | undefined} The faction whose turn it is
	 */
	getCurrentTurn() {
		return this.system.currentTurn;
	}

	_onCreateDescendantDocuments(parent, collection, documents, data, options, userId) {
		super._onCreateDescendantDocuments(parent, collection, documents, data, options, userId);
	}

	/** @inheritDoc */
	_onUpdate(changed, options, userId) {
		super._onUpdate(changed, options, userId);
		if (game.combat?.id === this.id && ui.combatHud) {
			ui.combatHud._onUpdateHUD();
		}
	}

	/**
	 * @description The Array of combatants sorted into initiative order, breaking ties alphabetically by name.
	 * @override
	 * @returns {Combatant[]}
	 */
	setupTurns() {
		this.previous ??= {};
		return (this.turns = this.combatants.contents);
	}

	/**
	 * @override
	 */
	async previousTurn() {
		if (this.combatant) {
			await this.update({
				system: {
					activeCombatant: null,
				},
			});
			return this;
		} else {
			const turnsTaken = this.system.rounds;

			if (turnsTaken[this.round]) {
				turnsTaken[this.round].pop();
				await this.update({
					system: {
						rounds: foundry.data.operators.ForcedReplacement.create(turnsTaken ?? {}),
					},
				});
			}

			await super.previousTurn();
			await this.update({
				system: {
					currentTurn: this.determineNextTurn(),
				},
			});
			return this;
		}
	}

	/**
	 * @override
	 */
	async previousRound() {
		const rounds = this.system.rounds;

		if (rounds[this.round]) {
			delete rounds[this.round];
		}
		rounds[this.round - 1]?.pop();

		let turn = this.round === 0 ? 0 : Math.max(this.totalTurns - 1, 0);
		if (this.turn === null) turn = null;
		let round = Math.max(this.round - 1, 0);
		if (round === 0) turn = null;
		let advanceTime = -1 * (this.turn || 0) * CONFIG.time.turnTime;
		if (round > 0) advanceTime -= CONFIG.time.roundTime;

		const prev = { round: this.round, turn: this.turn };
		// Transient mutation required for determineNextTurn
		this.round = round;
		this.turn = turn;
		const updatedCurrentTurn = this.determineNextTurn();
		// Restore so any hook listeners comparing Combat state to updateData don't get confused
		this.round = prev.round;
		this.turn = prev.turn;
		// Update the document, passing data through a hook first
		const updateData = {
			round,
			turn,
			system: {
				currentTurn: updatedCurrentTurn,
				activeCombatant: null,
				rounds: foundry.data.operators.ForcedReplacement.create(rounds),
			},
		};
		const updateOptions = { direction: -1, worldTime: { delta: advanceTime } };
		Hooks.callAll('combatRound', this, updateData, updateOptions);

		return this.update(updateData, updateOptions);
	}

	/**
	 * @override
	 */
	async nextTurn() {
		// Determine the next turn number
		const turnsTaken = this.currentRoundTurnsTaken.map((id) => this.combatants.get(id));
		let turnsNotTaken = this.currentRoundTurnsLeft;

		const skip = this.settings.skipDefeated;
		if (skip) {
			turnsNotTaken = turnsNotTaken.filter((combatant) => !combatant.isDefeated);
		}

		const next = turnsNotTaken.length ? turnsTaken.length : null;

		// Maybe advance to the next round
		let round = this.round;
		if (this.round === 0 || next === null) {
			return this.nextRound();
		}

		// Update the document, passing data through a hook first
		const updateData = {
			round,
			turn: next,
			system: {
				currentTurn: this.determineNextTurn(),
			},
		};
		const updateOptions = { advanceTime: CONFIG.time.turnTime, direction: 1 };
		Hooks.callAll('combatTurn', this, updateData, updateOptions);

		return this.update(updateData, updateOptions);
	}

	/**
	 * @override
	 */
	async nextRound() {
		let turn = this.turn === null ? null : 0; // Preserve the fact that it's no-one's turn currently.
		let advanceTime = Math.max(this.totalTurns - this.turn, 0) * CONFIG.time.turnTime;
		advanceTime += CONFIG.time.roundTime;
		let nextRound = this.round + 1;

		// Update the document, passing data through a hook first
		const updateData = {
			round: nextRound,
			turn: turn,
			system: {
				currentTurn: this.system.firstTurn,
			},
		};
		const updateOptions = { advanceTime, direction: 1 };
		Hooks.callAll(`combatRound`, this, updateData, updateOptions);
		// Invoke our custom event
		console.debug(`Round ended for ${this.combatants.length} combatants`);
		await callHookWithCallbacks(FUHooks.COMBAT_EVENT, new CombatEvent(FU.combatEvent.endOfRound, this.round, this.combatants));
		// Update the internals
		return this.update(updateData, updateOptions);
	}

	/**
	 * @returns {FUActor[]}
	 */
	get actors() {
		return Array.from(this.combatants.map((c) => c.actor));
	}

	/**
	 * @param combatant Combatant
	 * @returns boolean
	 */
	static showTurnsFor(combatant) {
		if (game.user?.isGM || combatant.actor.isOwner || combatant.actor.type === 'character') return true;
		const showTurnsMode = game.settings.get(SYSTEM, SETTINGS.optionCombatHudShowNPCTurnsLeftMode);
		if (showTurnsMode === 'never') {
			return false;
		} else if (showTurnsMode === 'only-studied') {
			const studyJournal = game.journal.getName(combatant.actor.name);
			if (showTurnsMode === 'only-studied' && !studyJournal) {
				return false;
			}
		}
		return true;
	}

	/**
	 * @param {FUActor} actor
	 * @returns True if the actor is present in the combat
	 */
	hasActor(actor) {
		return this.actors.includes(actor);
	}

	/**
	 * @param {String} uuid
	 * @returns True if the actor is present in the combat
	 */
	hasInstancedActor(uuid) {
		return this.actors.find((a) => a.resolveUuid() === uuid);
	}

	/**
	 * @param {FUActor} actor
	 * @returns {FUCombatant}
	 */
	getCombatant(actor) {
		return this.combatants.find((a) => a.resolveUuid() === actor);
	}

	/**
	 * @returns {Boolean}
	 */
	static get hasActiveEncounter() {
		return !!game.combat;
	}

	/**
	 * @returns {FUCombat}
	 */
	static get activeEncounter() {
		return game.combat;
	}

	/**
	 * @param {ProgressDataModel|undefined} track
	 * @returns {Promise<void>}
	 */
	async addTrack(track) {
		if (track) {
			return ProgressDataModel.addToDocument(this, 'system.tracks', track);
		} else {
			return ProgressPipeline.promptAddToDocument(this, 'system.tracks', true);
		}
	}

	/**
	 * @returns {Promise<void>}
	 * @param {number} index
	 */
	async removeTrack(index) {
		return ProgressDataModel.removeAtIndexForDocument(this, 'system.tracks', index);
	}

	/**
	 * @returns {Promise<void>}
	 * @param {number} index
	 * @param {number} increment
	 */
	async updateTrack(index, increment) {
		return ProgressDataModel.updateAtIndexForDocument(this, 'system.tracks', Number.parseInt(index), increment);
	}

	/**
	 * @returns {Promise<void>}
	 * @param {String} id
	 * @param {Number} increment
	 */
	async updateTrackById(id, increment) {
		return ProgressDataModel.updateAtIdForDocument(this, 'system.tracks', id, increment);
	}

	/**
	 * @returns {Promise<void>}
	 * @param {number} index
	 */
	async promptTrack(index) {
		await ProgressPipeline.promptCheckAtIndexForDocument(this, 'system.tracks', index);
	}
}
