import { ActorSheetUtils } from './actor-sheet-utils.mjs';
import { ItemSelectionDialog } from '../ui/features/item-selection-dialog.mjs';
import { SystemControls } from '../helpers/system-controls.mjs';
import { FU, SYSTEM, systemPath } from '../helpers/config.mjs';
import { getSystemSetting, SETTINGS } from '../settings.js';
import { Flags } from '../helpers/flags.mjs';
import { MetaCurrencyTrackerApplication } from '../ui/metacurrency/MetaCurrencyTrackerApplication.mjs';
import { ProgressDataModel } from '../documents/items/common/progress-data-model.mjs';
import { FUHooks } from '../hooks.mjs';
import { NpcProfileWindow } from '../ui/npc-profile.mjs';
import { StudyRollHandler } from '../pipelines/study-roll.mjs';
import { Pipeline } from '../pipelines/pipeline.mjs';
import { ObjectUtils } from '../helpers/object-utils.mjs';
import { FUCombat } from '../ui/combat.mjs';
import { ResourcePipeline, ResourceRequest } from '../pipelines/resource-pipeline.mjs';
import { InlineSourceInfo } from '../helpers/inline-helper.mjs';
import { StringUtils } from '../helpers/string-utils.mjs';
import { FUActorSheet } from './actor-sheet.mjs';
import { getCurrencyString, InventoryPipeline } from '../pipelines/inventory-pipeline.mjs';
import { EquipmentTableRenderer } from '../helpers/tables/equipment-table-renderer.mjs';
import { Checks } from '../checks/checks.mjs';
import { TreasuresTableRenderer } from '../helpers/tables/treasures-table-renderer.mjs';
import { ConsumablesTableRenderer } from '../helpers/tables/consumables-table-renderer.mjs';
import { OtherItemsTableRenderer } from '../helpers/tables/other-items-table-renderer.mjs';
import { TechnospheresTableRenderer } from '../helpers/tables/technospheres-table-renderer.mjs';
import FoundryUtils from '../helpers/foundry-utils.mjs';
import { ProgressPipeline } from '../pipelines/progress-pipeline.mjs';
import { FUBondChart } from '../ui/bond-chart.mjs';
import { CodexBrowser } from '../ui/codex-browser.mjs';
import { VehicleModuleTableRenderer } from '../helpers/tables/vehicle-module-table-renderer.mjs';
import { HTMLUtils } from '../helpers/html-utils.mjs';
import { PartyDataModel } from '../documents/actors/party/party-data-model.mjs';

/**
 * @description Creates a sheet that contains the details of a party composed of {@linkcode FUActor}
 * @property {FUActor} actor
 * @property {PartyDataModel} actor.system
 * @property {PartySheetActionHook[]} actionHooks
 * @extends {ActorSheet}
 */
export class FUPartySheet extends FUActorSheet {
	/**
	 * @inheritDoc
	 * @type ApplicationConfiguration
	 * @override
	 */
	static DEFAULT_OPTIONS = {
		actions: {
			editItem: this.#onEdit,
			roll: this.#onRoll,
			clearInventory: this.#onClearInventory,
			shareItem: this.#onShareItem,
			lootItem: this.#onLootItem,
			distributeZenit: this.#onDistributeZenit,

			inspectCharacter: this.#inspectCharacter,
			revealMetaCurrency: this.#revealMetaCurrency,
			revealActor: this.#revealActor,
			revealNpc: this.#onRevealNpc,
			restParty: this.#restParty,
			rewardResource: this.promptAwardResources,
			refreshSheet: this.#refreshSheet,
			addTrack: this.#onAddTrack,
			removeTrack: this.#onRemoveTrack,
			updateTrack: { handler: this.#onUpdateTrack, buttons: [0, 2] },
			promptTrack: this.#onPromptTrack,
			openTrackMenu: this.#onOpenTrackMenu,

			callHook: this.#callHook,
			activate: this.#activate,

			addCodexEntry: this.#onAddCodexEntry,
			importCodexActorEntry: this.#onImportCodexActorEntry,
			importCodexJournalEntry: this.#onImportCodexJournalEntry,
			forCodexEntry: this.#onCodexAction,
			resetCodexTags: this.#onResetCodexTags,
			browseUploadDirectory: this.onBrowseUploadDirectory,
			inspectBondNode: { handler: this.#onInspectBondNode, buttons: [2] },
			toggleCompanionPassive: this.#onToggleCompanionPassive,
			openCompanionPassive: this.#onOpenCompanionPassive,
		},
		position: { width: 920, height: 1000 },
		window: {
			contentClasses: ['pfu-sheet__party'],
			resizable: true,
			icon: 'fas fa-people-group',
		},
		dragDrop: [{ dragSelector: '.item-list .item, .effects-list .effect', dropSelector: null }],
	};

	/** @override
	 * @type Record<ApplicationTab>
	 * */
	static TABS = {
		primary: {
			tabs: [
				{ id: 'overview', label: 'FU.Overview', icon: 'ra ra-double-team' },
				{ id: 'inventory', label: 'FU.Inventory', icon: 'ra ra-hand' },
				{ id: 'adversaries', label: 'FU.Adversaries', icon: 'ra ra-monster-skull' },
				{ id: 'codex', label: 'FU.Codex', icon: 'ra ra-book' },
				{ id: 'bonds', label: 'FU.Bonds', icon: 'ra ra-double-team' },
				{ id: 'companions', label: 'FU.Companions', icon: 'fa-solid fa-user-shield' },
				{ id: 'settings', label: 'FU.Settings', icon: 'ra ra-wrench' },
				{ id: 'character', label: 'FU.Character' },
			],
			initial: 'overview',
		},
	};

	/**
	 * @override
	 * @type Record<HandlebarsTemplatePart>
	 */
	static PARTS = {
		widgets: {
			template: systemPath(`templates/actor/party/actor-party-section-widgets.hbs`),
		},
		// Custom
		tabs: {
			template: systemPath('templates/actor/party/actor-party-section-nav.hbs'),
		},
		// Tabs
		overview: {
			template: systemPath('templates/actor/party/actor-party-section-overview.hbs'),
		},
		character: {
			template: systemPath('templates/actor/party/actor-party-section-character.hbs'),
		},
		inventory: {
			template: systemPath('templates/actor/party/actor-party-section-inventory.hbs'),
		},
		adversaries: {
			template: systemPath('templates/actor/party/actor-party-section-adversaries.hbs'),
		},
		codex: {
			template: systemPath('templates/actor/party/actor-party-section-codex.hbs'),
		},
		bonds: {
			template: systemPath('templates/actor/party/actor-party-section-bonds.hbs'),
		},
		companions: {
			template: systemPath('templates/actor/party/actor-party-section-companions.hbs'),
		},
		settings: {
			template: systemPath('templates/actor/party/actor-party-section-settings.hbs'),
		},
	};

	#equipmentTable = new EquipmentTableRenderer();
	#technospheresTable = new TechnospheresTableRenderer();
	#treasuresTable = new TreasuresTableRenderer();
	#consumablesTable = new ConsumablesTableRenderer();
	#vehicleModulesTable = new VehicleModuleTableRenderer({ hideIfEmpty: true });
	#otherItemsTable = new OtherItemsTableRenderer({
		excludedTypes: ['accessory', 'armor', 'consumable', 'shield', 'treasure', 'weapon', 'customWeapon'],
		excludedFeatureTypes: [FU.classFeatures.armorModule, FU.classFeatures.weaponModule, FU.classFeatures.supportModule],
	});
	#codexBrowser;
	#codexDrop;
	/** @type SheetExtensions **/
	#extensions;
	#lastAdversarySearch = '';

	#adversaryFilters = {};

	constructor(...args) {
		super(...args);
		if (FU.sheetExtensions.party) {
			this.#extensions = FU.sheetExtensions.party;
		}
		Hooks.on('updateActor', (actor) => {
			const actorUuid = actor.uuid;
			const { characters, companions } = this.party;
			if (characters.has(actorUuid) || companions.has(actorUuid)) {
				this.render();
			}
		});

		let hookId = null;

		this.addEventListener('prerender', () => {
			if (!hookId) {
				hookId = Hooks.on('updateSetting', (setting) => {
					if (setting.key === `${SYSTEM}.${SETTINGS.partySheetTheme}`) {
						const shouldRerender = this.rendered;
						const shouldBeMinimized = this.minimized;
						void this.close()
							.then(() => this.render(shouldRerender))
							.then(() => (shouldBeMinimized ? this.minimize() : null));
					}
				});
			}
		});

		this.addEventListener('close', () => {
			if (hookId) {
				Hooks.off('updateSetting', hookId);
				hookId = null;
			}
		});
	}

	/**
	 * @type PartyCharacterData
	 */
	inspectedCharacter;

	/**
	 * @return CodexBrowser
	 */
	get codexBrowser() {
		if (!this.#codexBrowser) {
			this.#codexBrowser = new CodexBrowser(this);
		}
		return this.#codexBrowser;
	}

	/**
	 * @returns {SheetExtensions}
	 */
	get extensions() {
		return this.#extensions;
	}

	/**
	 * @returns {PartyDataModel}
	 */
	get party() {
		return this.actor.system;
	}

	/** @override */
	async _prepareContext(options) {
		const context = await super._prepareContext(options);
		context.actionHooks = FUPartySheet.prepareActionHooks();
		context.isGM = game.user.isGM;
		await ActorSheetUtils.prepareData(context, this);
		context.characters = await this.party.getCharacterData();
		context.companions = (await this.party.getCompanionData()).filter((companion) => !PartyDataModel.isPassiveCompanion(companion.actor));
		context.characterCount = this.party.characters.size + this.party.companions.size;
		const adversaries = await this.party.getAdversaryData();
		context.adversaries = FUPartySheet.sortAdversaryData(adversaries);
		const experience = this.party.calculateExperience();
		context.stats = {
			fp: experience.fp,
			up: experience.up,
			xp: experience.total,
			zenit: this.party.resources.zenit.value,
		};

		// Ranks are purposefully not sorted, so they appear in natural order
		context.adversaryRanks = Object.entries(FU.rank).map(([key, value]) => ({ value: key, label: value, checked: !!this.#adversaryFilters.rank?.includes(key) }));
		context.adversarySpecies = Object.entries(FU.species)
			.map(([key, value]) => ({ value: key, label: game.i18n.localize(value), checked: !!this.#adversaryFilters.species?.includes(key) }))
			.sort((a, b) => a.label.localeCompare(b.label));

		context.adversarySearch = this.#lastAdversarySearch;

		context.adversaryMiscFilters = [];

		if (game.combat) context.adversaryMiscFilters.unshift({ value: 'inCombat', label: 'FU.AdversaryInActiveCombat', checked: !!this.#adversaryFilters.misc?.includes('inCombat') });

		context.currency = getCurrencyString();
		if (this.extensions) {
			await this.extensions.prepareContext(context);
		}
		return context;
	}

	/**
	 * Prepare application tab data for a single tab group.
	 * @param {string} group The ID of the tab group to prepare
	 * @returns {Record<string, ApplicationTab>}
	 * @protected
	 */
	_prepareTabs(group) {
		/** @type {Record<string, ApplicationTab>} **/
		const tabs = super._prepareTabs(group);
		if (this.extensions) {
			this.extensions.prepareTabs(tabs);
		}
		// This could probably do with better logic than "are they a GM?".
		if (!game.user.isGM) delete tabs.settings;
		return tabs;
	}

	/**
	 * Allow subclasses to dynamically configure render parts.
	 * @param {HandlebarsRenderOptions} options
	 * @returns {Record<string, HandlebarsTemplatePart>}
	 * @protected
	 */
	_configureRenderParts(options) {
		/** @type {Record<string, HandlebarsTemplatePart>} **/
		const parts = super._configureRenderParts(options);
		if (this.extensions) {
			this.extensions.configureRenderParts(parts);
		}
		if (!game.user.isGM) delete parts.settings;
		return parts;
	}

	/**
	 * Modify the provided options passed to a render request.
	 * @param {RenderOptions} options                 Options which configure application rendering behavior
	 * @protected
	 */
	_configureRenderOptions(options) {
		super._configureRenderOptions(options);
		// TODO: Insert hook
		Hooks.callAll(FUHooks.PARTY_SHEET_OPTIONS, options);
	}

	/** @inheritdoc */
	async _preparePartContext(partId, ctx, options) {
		const context = await super._preparePartContext(partId, ctx, options);
		// IMPORTANT: Set the active tab
		if (partId in context.tabs) context.tab = context.tabs[partId];
		switch (partId) {
			case 'tabs':
				context.tabs = this._prepareTabs('primary');
				break;
			case 'overview':
				context.overview = await FoundryUtils.renderTemplate(`actor/party/themes/actor-party-overview-${this.theme}`, context);
				break;
			case 'character':
				context.character = this.inspectedCharacter;
				break;
			case 'inventory': {
				const technoSphereMode = game.settings.get(SYSTEM, SETTINGS.technospheres);
				context.equipmentTable = await this.#equipmentTable.renderTable(this.document);
				if (technoSphereMode) {
					context.technospheresTable = await this.#technospheresTable.renderTable(this.document);
				}
				context.treasuresTable = await this.#treasuresTable.renderTable(this.document);
				context.consumablesTable = await this.#consumablesTable.renderTable(this.document);
				context.vehicleModulesTable = await this.#vehicleModulesTable.renderTable(this.document);
				context.otherItemsTable = await this.#otherItemsTable.renderTable(this.document, { exclude: technoSphereMode ? ['hoplosphere', 'mnemosphere'] : [] });
				break;
			}
			case 'codex': {
				await this.codexBrowser.prepareContext(context);
				await this.codexBrowser.enrichDescriptions();
				break;
			}
			case 'bonds':
				{
					context.bondData = await this.party.computeBondData();
				}
				break;
			case 'companions':
				context.companionPassives = await this.party.getCompanionPassives();
				break;
			case 'adversaries':
				break;
			case 'settings':
				break;
		}
		return context;
	}

	/**
	 * @param {NpcProfileData[]} data
	 * @returns {NpcProfileData[]}
	 */
	static sortAdversaryData(data) {
		// In
		let result = data.reverse();
		if (FUCombat.hasActiveEncounter) {
			const combat = FUCombat.activeEncounter;
			result = result.sort((a, b) => {
				const aInSet = combat.hasInstancedActor(a.uuid);
				a.active = aInSet;
				const bInSet = combat.hasInstancedActor(b.uuid);
				b.active = bInSet;
				if (aInSet && !bInSet) return -1;
				if (!aInSet && bInSet) return 1;
				return 0;
			});
		}
		return result;
	}

	/**
	 * @inheritDoc
	 * @override
	 */
	_attachFrameListeners() {
		super._attachFrameListeners();
		const html = this.element;
		ActorSheetUtils.activateDefaultListeners(html, this);

		// Right click on character
		this.setupCharacterContextMenu(html);
	}

	async _applyAdversaryFilters() {
		const elements = Array.from(this.element.querySelectorAll('.adversaries .section-container.entry.character-option'));
		for (const element of elements) {
			let display = true;

			const uuid = element.dataset.uuid;
			if (!uuid) continue;

			const adversary = this.party.getAdversary(uuid);
			if (!adversary) continue;

			if (this.#lastAdversarySearch && !adversary.name.toLowerCase().includes(this.#lastAdversarySearch.toLowerCase())) display = false;

			if (this.#adversaryFilters.rank) {
				for (const rank of this.#adversaryFilters.rank) {
					if (adversary.rank !== rank) {
						display = false;
						continue;
					}
				}
			}

			if (this.#adversaryFilters.species) {
				for (const species of this.#adversaryFilters.species) {
					if (adversary.species !== species) {
						display = false;
						continue;
					}
				}
			}

			if (this.#adversaryFilters.misc) {
				for (const misc of this.#adversaryFilters.misc) {
					switch (misc) {
						case 'inCombat':
							if (game.combat && !game.combat.hasInstancedActor(adversary.uuid)) display = false;
					}
				}
			}

			element.classList.toggle('hidden', !display);
		}
	}

	/**
	 * Attach event listeners to rendered template parts.
	 * @param {string} partId The id of the part being rendered
	 * @param {HTMLElement} html The rendered HTML element for the part
	 * @param {ApplicationRenderOptions} options Rendering options passed to the render method
	 * @protected
	 */
	_attachPartListeners(partId, html, options) {
		super._attachPartListeners(partId, html, options);
		switch (partId) {
			case 'adversaries':
				{
					const searchInput = this.element.querySelector('#adversarySearch');
					if (searchInput instanceof HTMLInputElement) {
						searchInput.addEventListener(
							'input',
							HTMLUtils.debounce(() => {
								this.#lastAdversarySearch = searchInput.value;
								this._applyAdversaryFilters();
							}, 150),
						);
					}

					const filterChecks = Array.from(this.element.querySelectorAll(`.fu-filter-option input[type="checkbox"]`));
					for (const check of filterChecks) {
						check.addEventListener('change', () => {
							const category = check.dataset.category;
							const option = check.dataset.option;
							this.#adversaryFilters[category] ??= [];
							if (check.checked) {
								this.#adversaryFilters[category].push(option);
							} else if (Array.isArray(this.#adversaryFilters[category])) {
								const index = this.#adversaryFilters[category].indexOf(option);
								if (index !== -1) this.#adversaryFilters[category].splice(index, 1);
							}
							this._applyAdversaryFilters();
						});
					}
				}
				break;
			case 'codex':
				{
					this.codexBrowser.attachListeners(html);
					this.#attachCodexDropzoneListeners(html);

					FoundryUtils.contextMenu(
						html,
						'[data-context-menu="shareCodexEntry"]',
						[
							{
								label: StringUtils.localize('SIDEBAR.CharArt'),
								icon: `<i class="fu-icon--xs fas fa-image"></i>`,
								onClick: async (event, el) => {
									const { index } = el.dataset;
									return this.codexBrowser.executeCodexEntryAction(Number.parseInt(index), 'display');
								},
							},
							{
								label: StringUtils.localize('FU.ChatMessageSendHint'),
								icon: `<i class="fu-icon--xs fas fa-comment"></i>`,
								onClick: async (event, el) => {
									const { index } = el.dataset;
									return this.codexBrowser.executeCodexEntryAction(Number.parseInt(index), 'send');
								},
							},
							{
								label: StringUtils.localize('FU.InstantiateToken'),
								icon: `<i class="fu-icon--xs fas fa-user"></i>`,
								onClick: async (event, el) => {
									const { index } = el.dataset;
									return this.codexBrowser.executeCodexEntryAction(Number.parseInt(index), 'token');
								},
							},
							{
								label: StringUtils.localize('CONTROLS.TilePlace'),
								icon: `<i class="fu-icon--xs fa-solid fa-cube"></i>`,
								onClick: async (event, el) => {
									const { index } = el.dataset;
									return this.codexBrowser.executeCodexEntryAction(Number.parseInt(index), 'tile');
								},
							},
						],
						'click',
					);
				}
				break;
		}
	}

	/** @inheritDoc */
	async _onFirstRender(context, options) {
		await super._onFirstRender(context, options);
		this.#equipmentTable.activateListeners(this);
		this.#vehicleModulesTable.activateListeners(this);
		this.#technospheresTable.activateListeners(this);
		this.#treasuresTable.activateListeners(this);
		this.#consumablesTable.activateListeners(this);
		this.#otherItemsTable.activateListeners(this);

		// Set current theme classes
		const windowContent = this.element.querySelector('.window-content');
		if (!windowContent) return;
		windowContent.classList.forEach((cls) => {
			if (cls.startsWith('theme-')) windowContent.classList.remove(cls);
		});
		const theme = this.theme;
		windowContent.classList.add(`theme-${theme}`);
	}

	/** @type FUBondChart **/
	#bondChart;

	/** @inheritDoc */
	async _onRender(context, options) {
		await super._onRender(context, options);

		// For the modern theme wheel, need to make sure characters below others show up first.
		if (this.theme === 'modern') {
			const portraits = this.element.querySelectorAll('.wheel-portrait');
			const total = portraits.length;
			const radius = 160;

			portraits.forEach((el, i) => {
				const angle = (2 * Math.PI * i) / total - Math.PI / 2;
				const x = radius * Math.cos(angle);
				const y = radius * Math.sin(angle);

				el.style.left = `calc(50% + ${x}px)`;
				el.style.top = `calc(50% + ${y}px)`;
				el.style.zIndex = Math.round(y + radius + 1);
				// Store depth scale as variable, don't set transform directly
				const depthScale = 0.85 + ((y + radius) / (radius * 2)) * 0.3;
				el.style.setProperty('--depth-scale', depthScale);
			});
		}

		// Update bond chart
		const bondChartContainer = this.element.querySelector('.pfu-bond-chart');
		if (bondChartContainer) {
			this.#bondChart?.destroy();
			this.#bondChart = new FUBondChart(bondChartContainer, context.bondData);
			this.#bondChart.render();
		}

		// Update the code browser
		this.codexBrowser.refresh(this.actor, this.element);

		await this._applyAdversaryFilters();
	}

	/** @inheritdoc */
	async _onClose(options) {
		if (this.#codexDrop instanceof Function) {
			this.#codexDrop();
			this.#codexDrop = null;
		}
		return super._onClose(options);
	}

	/**
	 * @returns {FUPartySheetTheme}
	 */
	get theme() {
		return getSystemSetting(SETTINGS.partySheetTheme);
	}

	/**
	 * @this FUPartySheet
	 * @param {PointerEvent} event
	 * @param {HTMLElement} target
	 * @returns {Promise<void>}
	 */
	static async #onToggleCompanionPassive(event, target) {
		const effect = await fromUuid(target.dataset.effect);
		if (effect) {
			await effect.update({ disabled: !effect.disabled });
			this.render({ parts: ['companions'] });
		}
	}

	/**
	 * @this FUPartySheet
	 * @param {PointerEvent} event
	 * @param {HTMLElement} target
	 * @returns {Promise<void>}
	 */
	static async #onOpenCompanionPassive(event, target) {
		const effect = await fromUuid(target.dataset.effect);
		effect?.sheet.render({ force: true });
	}

	/**
	 * @this FUPartySheet
	 * @returns {Promise<void>}
	 */
	static async #activate() {
		console.debug(`Setting ${this.actor.name} as the active party`);
		await game.settings.set(Flags.Scope, SETTINGS.activeParty, this.actor._id);
		ui.notifications.info(game.i18n.format('FU.ActivePartySetNotification', { name: this.actor.name }));
	}

	/**
	 * @this FUPartySheet
	 * @param {PointerEvent} event   The originating click event
	 * @param {HTMLElement} target   The capturing HTML element which defined a [data-action]
	 * @returns {Promise<void>}
	 */
	static async #revealActor(event, target) {
		const uuid = target.dataset.actor;
		const actor = fromUuidSync(uuid);
		if (actor) {
			actor.sheet.render(true);
		} else {
			const type = target.dataset.type;
			switch (type) {
				case 'character':
					this.party.removeCharacter(uuid);
					break;
				case 'npc':
					this.party.removeAdversary(uuid);
					break;
				case 'companion':
					this.party.removeCompanion(uuid);
					break;
			}
		}
	}

	/**
	 * @this FUPartySheet
	 * @param {PointerEvent} event   The originating click event
	 * @param {HTMLElement} target   The capturing HTML element which defined a [data-action]
	 * @returns {Promise<void>}
	 */
	static async #onRevealNpc(event, target) {
		const uuid = target.dataset.actor;
		await this.revealNpc(uuid);
	}

	/**
	 * @this FUPartySheet
	 * @param {PointerEvent} event   The originating click event
	 * @param {HTMLElement} target   The capturing HTML element which defined a [data-action]
	 * @returns {Promise<void>}
	 */
	static async #callHook(event, target) {
		const hook = target.dataset.option;
		Hooks.call(hook);
	}

	/**
	 * @param {PointerEvent} event   The originating click event
	 * @param {HTMLElement} target   The capturing HTML element which defined a [data-action]
	 * @returns {Promise<void>}
	 */
	static async #onAddTrack(event, target) {
		await ProgressPipeline.promptAddToDocument(this.actor, 'system.tracks', true);
	}

	/**
	 * @param {PointerEvent} event   The originating click event
	 * @param {HTMLElement} target   The capturing HTML element which defined a [data-action]
	 * @returns {Promise<void>}
	 */
	static async #onRemoveTrack(event, target) {
		const index = Number(target.closest('[data-index]').dataset.index);
		return ProgressDataModel.removeAtIndexForDocument(this.actor, 'system.tracks', index);
	}

	/**
	 * @param {PointerEvent} event   The originating click event
	 * @param {HTMLElement} target   The capturing HTML element which defined a [data-action]
	 * @returns {Promise<void>}
	 */
	static async #onUpdateTrack(event, target) {
		const { updateAmount, index, alternate } = target.dataset;
		let increment = parseInt(updateAmount);
		if (alternate && event.button === 2) {
			increment = -increment;
		}
		return ProgressDataModel.updateAtIndexForDocument(this.actor, 'system.tracks', Number.parseInt(index), increment);
	}

	/**
	 * @param {PointerEvent} event   The originating click event
	 * @param {HTMLElement} target   The capturing HTML element which defined a [data-action]
	 * @returns {Promise<void>}
	 */
	static async #onPromptTrack(event, target) {
		const index = Number(target.closest('[data-index]').dataset.index);
		return ProgressPipeline.promptCheckAtIndexForDocument(this.actor, 'system.tracks', index);
	}

	/**
	 * @param {PointerEvent} event   The originating click event
	 * @param {HTMLElement} target   The capturing HTML element which defined a [data-action]
	 * @returns {Promise<void>}
	 */
	static async #onOpenTrackMenu(event, target) {
		const { index } = target.dataset;
		return ProgressPipeline.openTrackMenuAtIndex(event, this.actor, 'system.tracks', Number.parseInt(index));
	}

	async _onDropItem(event, item) {
		const itemStashed = await ActorSheetUtils.handleStashDrop(this.actor, item);
		if (itemStashed === true) {
			return [];
		}

		return super._onDropItem(event, item);
	}

	/**
	 * Handle folder drop payloads that are not auto-resolved by the base sheet.
	 * @param {DragEvent} event
	 * @returns {Promise<unknown>}
	 */
	async _onDrop(event) {
		const data = TextEditor.getDragEventData(event);
		if (this.#isCodexDropZone(event) && data?.type === 'Folder') {
			const folderFromUuid = data.uuid ? await fromUuid(data.uuid) : null;
			if (folderFromUuid) {
				return this._onDropFolder(event, folderFromUuid);
			}

			const packId = data.pack ?? data.compendium ?? null;
			const folderId = data.id ?? data.folderId ?? data._id ?? null;
			if (packId && folderId) {
				const pack = game.packs?.get(packId);
				const folder = pack?.folders?.get?.(folderId) ?? pack?.folders?.contents?.find((f) => f.id === folderId);
				if (folder) {
					return this._onDropFolder(event, folder);
				}
			}
		}

		return super._onDrop(event);
	}

	async _onDropFolder(event, folder) {
		if (this.#isCodexDropZone(event)) {
			if (folder?.type === 'Actor') {
				const actors = await this.#getActorsFromFolder(folder);

				if (actors.length === 0) {
					ui.notifications.warn('No actors found in this folder.');
					return folder;
				}

				await this.#showActorImportDialog(actors);
				return folder;
			}

			if (folder?.type === 'JournalEntry') {
				const entries = await this.#getJournalEntriesFromFolder(folder);

				if (entries.length === 0) {
					ui.notifications.warn('No journals found in this folder.');
					return folder;
				}

				await this.#showJournalImportDialog(entries);
				return folder;
			}
		} else {
			if (folder?.type === 'Actor') {
				const allFolders = [folder, ...folder.getSubfolders(true)];
				const actors = (game.actors?.contents ?? []).filter((actor) => allFolders.some((f) => actor.folder?.id === f.id));

				// Add dropped actors to the party in their matching section.
				for (const actor of actors) {
					const actorCategory = this.#classifyDroppedActor(actor);
					if (actorCategory === 'character') {
						await this.party.addCharacter(actor);
					} else if (actorCategory === 'companion') {
						await this.party.addCompanion(actor);
					} else if (actorCategory === 'adversary') {
						await this.party.addOrUpdateAdversary(actor, 0);
					}
				}
				return folder;
			}
		}

		return super._onDropFolder?.(event, folder) ?? super._onDrop(event);
	}

	/**
	 * Route direct document drops.
	 * @param {DragEvent} event
	 * @param {Document} document
	 * @returns {Promise<Document|null|undefined>}
	 */
	async _onDropDocument(event, document) {
		if (this.#isCodexDropZone(event)) {
			if (document?.documentName === 'Actor') {
				await this.#showActorImportDialog([document]);
				return document;
			}

			if (document?.documentName === 'JournalEntry') {
				await this.#showJournalImportDialog([document]);
				return document;
			}
		}

		if (super._onDropDocument instanceof Function) {
			return super._onDropDocument(event, document);
		}

		// Support environments without _onDropDocument.
		if (document?.documentName === 'Actor') {
			return this._onDropActor(event, document);
		}
		return super._onDrop(event);
	}

	async _onDropActor(event, actor) {
		if (this.#isCodexDropZone(event)) {
			await this.#showActorImportDialog([actor]);
			return actor;
		}

		console.debug(`${actor.name} was dropped onto party sheet`);
		const actorCategory = this.#classifyDroppedActor(actor);
		if (actorCategory === 'character') {
			return this.party.addCharacter(actor);
		}
		if (actorCategory === 'companion') {
			return this.party.addCompanion(actor);
		}
		if (actorCategory === 'adversary') {
			return this.party.addOrUpdateAdversary(actor, 0);
		}
		return super._onDropActor(event, actor);
	}

	_toggleDisabled(disabled) {
		super._toggleDisabled(disabled);
		this.element.querySelectorAll('[data-no-disable]').forEach((element) => (element.disabled = false));
	}

	/**
	 * @param {FUActor[]} actors
	 * @returns {Promise<{imported: number, skipped: string[]}>}
	 */
	async #importActorsToCodex(actors) {
		const existing = new Set((this.party.codex.entries ?? []).map((entry) => (entry?.name ?? '').trim().toLowerCase()).filter(Boolean));
		let imported = 0;
		const skipped = [];

		for (const actor of actors) {
			const name = (actor?.name ?? '').trim();
			const key = name.toLowerCase();
			if (!key || existing.has(key)) {
				skipped.push(name || '(unnamed actor)');
				continue;
			}
			await this.codexBrowser.importActor(actor);
			existing.add(key);
			imported += 1;
		}

		return { imported, skipped };
	}

	/**
	 * @param {JournalEntryPage[]} pages
	 * @returns {Promise<{imported: number, skipped: string[]}>}
	 */
	async #importJournalPagesToCodex(pages) {
		const existing = new Set((this.party.codex.entries ?? []).map((entry) => (entry?.name ?? '').trim().toLowerCase()).filter(Boolean));
		let imported = 0;
		const skipped = [];

		for (const page of pages) {
			let name = (page?.name ?? '').trim();

			if (!name) {
				skipped.push('(unnamed page)');
				continue;
			}

			// Include journal name for distinguishing pages with same name
			const journalName = page.parent?.name;
			if (journalName) {
				name = `${name} (${journalName})`;
			}

			const key = name.toLowerCase();

			// Skip duplicates already in the codex.
			if (existing.has(key)) {
				skipped.push(name);
				continue;
			}

			await this.codexBrowser.importJournalEntryPage(page);
			existing.add(key);
			imported += 1;
		}

		return { imported, skipped };
	}

	/**
	 * @param {DragEvent} event
	 * @returns {boolean}
	 */
	#isCodexDropZone(event) {
		const target = event?.target instanceof Element ? event.target.closest('[data-codex-dropzone]') : null;
		return target?.dataset?.codexDropzone === 'entry';
	}

	/**
	 * @param {Folder} folder
	 * @returns {Promise<FUActor[]>}
	 */
	async #getActorsFromFolder(folder) {
		const packId = folder.pack ?? folder.compendium?.collection ?? null;
		if (packId) {
			const pack = game.packs?.get(packId);
			if (!pack || pack.documentName !== 'Actor') return [];
			const allFolders = [folder, ...folder.getSubfolders(true)];
			const folderIds = new Set(allFolders.map((f) => f.id));
			const actors = await pack.getDocuments();
			return actors.filter((actor) => folderIds.has(actor.folder?.id));
		}
		const allFolders = [folder, ...folder.getSubfolders(true)];
		return (game.actors?.contents ?? []).filter((actor) => allFolders.some((f) => actor.folder?.id === f.id));
	}

	/**
	 * @param {Folder} folder
	 * @returns {Promise<JournalEntry[]>}
	 */
	async #getJournalEntriesFromFolder(folder) {
		const packId = folder.pack ?? folder.compendium?.collection ?? null;
		if (packId) {
			const pack = game.packs?.get(packId);
			if (!pack || pack.documentName !== 'JournalEntry') return [];
			const allFolders = [folder, ...folder.getSubfolders(true)];
			const folderIds = new Set(allFolders.map((f) => f.id));
			const journals = await pack.getDocuments();
			return journals.filter((entry) => folderIds.has(entry.folder?.id));
		}
		const allFolders = [folder, ...folder.getSubfolders(true)];
		return (game.journal?.contents ?? []).filter((entry) => allFolders.some((f) => entry.folder?.id === f.id));
	}

	/**
	 * @param {HTMLElement} html
	 */
	#attachCodexDropzoneListeners(html) {
		if (this.#codexDrop instanceof Function) {
			this.#codexDrop();
			this.#codexDrop = null;
		}

		const dropRoot = html.querySelector('[data-codex-drop-root]');
		if (!dropRoot) {
			return;
		}

		let hideTimer = null;
		const clearDropState = () => {
			if (hideTimer) {
				clearTimeout(hideTimer);
				hideTimer = null;
			}
			dropRoot.classList.remove('show-dropzones');
		};

		const showDropState = () => {
			if (hideTimer) {
				clearTimeout(hideTimer);
				hideTimer = null;
			}
			dropRoot.classList.add('show-dropzones');
		};

		const onRootDragEnter = () => {
			showDropState();
		};

		const onRootDragOver = (event) => {
			showDropState();
			event.preventDefault();
			if (event.dataTransfer) {
				event.dataTransfer.dropEffect = 'copy';
			}
		};

		const onRootDragLeave = () => {
			if (hideTimer) {
				clearTimeout(hideTimer);
			}
			hideTimer = setTimeout(() => clearDropState(), 80);
		};

		const onRootDrop = () => {
			clearDropState();
		};

		const onGlobalDragEnd = () => {
			clearDropState();
		};

		const onGlobalDrop = () => {
			clearDropState();
		};

		dropRoot.addEventListener('dragenter', onRootDragEnter);
		dropRoot.addEventListener('dragover', onRootDragOver);
		dropRoot.addEventListener('dragleave', onRootDragLeave);
		dropRoot.addEventListener('drop', onRootDrop);
		document.addEventListener('dragend', onGlobalDragEnd);
		document.addEventListener('drop', onGlobalDrop);

		this.#codexDrop = () => {
			clearDropState();
			dropRoot.removeEventListener('dragenter', onRootDragEnter);
			dropRoot.removeEventListener('dragover', onRootDragOver);
			dropRoot.removeEventListener('dragleave', onRootDragLeave);
			dropRoot.removeEventListener('drop', onRootDrop);
			document.removeEventListener('dragend', onGlobalDragEnd);
			document.removeEventListener('drop', onGlobalDrop);
		};
	}

	/**
	 * @param {FUActor} actor
	 * @returns {'character'|'companion'|'adversary'|null}
	 */
	#classifyDroppedActor(actor) {
		switch (actor?.type) {
			case 'character':
				return 'character';
			case 'npc':
				return actor.system?.rank?.value === 'companion' ? 'companion' : 'adversary';
			default:
				return null;
		}
	}

	/**
	 * @this FUPartySheet
	 * @param {PointerEvent} event   The originating click event
	 * @param {HTMLElement} target   The capturing HTML element which defined a [data-action]
	 * @returns {Promise<void>}
	 */
	static async #revealMetaCurrency(event, target) {
		MetaCurrencyTrackerApplication.renderApp();
	}

	/**
	 * @this FUPartySheet
	 * @param {PointerEvent} event   The originating click event
	 * @param {HTMLElement} target   The capturing HTML element which defined a [data-action]
	 * @returns {Promise<void>}
	 */
	static async #inspectCharacter(event, target) {
		const uuid = target.dataset.actor;
		const actor = fromUuidSync(uuid);
		const character = this.party.constructCharacterData(actor);
		if (character) {
			this.inspectedCharacter = character;
			this.render(true, {
				tab: 'character',
			});
		}
	}

	/**
	 * @this FUPartySheet
	 * @returns {Promise<void>}
	 */
	static async #refreshSheet() {
		this.render(true);
	}

	/**
	 * @this FUPartySheet
	 * @returns {Promise<void>}
	 */
	static async #restParty() {
		const actors = await this.party.getCharacterActors();
		for (const actor of actors) {
			await actor.rest(false);
			this.render(true);
		}
	}

	/**
	 * @this FUPartySheet
	 * @param {PointerEvent} event   The originating click event
	 * @param {HTMLElement} target   The capturing HTML element which defined a [data-action]
	 * @returns {Promise<void>}
	 */
	static async #onAddCodexEntry(event, target) {
		return this.codexBrowser.addCodexEntry();
	}

	/**
	 * Helper to show actor import dialog with optional selection
	 * @param {FUActor[]} [initialActors] Pre-selected actors from drop
	 * @returns {Promise<void>}
	 */
	async #showActorImportDialog(initialActors = null) {
		let selected = initialActors ?? game.actors?.contents ?? [];
		if (!selected.length) {
			ui.notifications.warn('No actors found in this world.');
			return;
		}

		selected = await this.#promptSelectActorsGrouped(selected);
		if (!selected?.length) return;

		const result = await this.#importActorsToCodex(selected);
		if (result.skipped.length > 0) {
			ui.notifications.warn(`Imported ${result.imported}/${selected.length} actors. Skipped ${result.skipped.length}: ${result.skipped.join(', ')}`);
		} else {
			ui.notifications.info(`Imported ${result.imported}/${selected.length} actors to Codex.`);
		}
	}

	/**
	 * @param {FUActor[]} actors
	 * @returns {Promise<FUActor[]|null>}
	 */
	async #promptSelectActorsGrouped(actors) {
		if (!actors?.length) return null;
		if (actors.length === 1) return actors;

		const groupsByKey = new Map();

		for (const actor of actors) {
			const packId = actor.pack ?? actor.compendium?.collection ?? '__world__';
			const folderId = actor.folder?.id ?? null ?? '__none__';
			const groupKey = `${packId}::${folderId}`;
			if (!groupsByKey.has(groupKey)) {
				groupsByKey.set(groupKey, {
					name: this.#resolveFolderPath(folderId === '__none__' ? null : folderId, packId === '__world__' ? null : packId),
					actors: [],
				});
			}
			groupsByKey.get(groupKey).actors.push(actor);
		}

		const groups = [];
		const allActors = [];
		let flatIndex = 0;
		for (const group of [...groupsByKey.values()].sort((a, b) => a.name.localeCompare(b.name))) {
			const items = group.actors
				.sort((a, b) => (a.name ?? '').localeCompare(b.name ?? ''))
				.map((actor) => {
					const entry = {
						id: actor.id,
						uuid: actor.uuid,
						name: actor.name,
						img: actor.img,
						_originalActor: actor,
						_flatIndex: flatIndex++,
					};
					allActors.push(entry);
					return entry;
				});

			if (items.length > 0) groups.push({ name: group.name, items });
		}

		const { selected } = await new ItemSelectionDialog({
			title: `${StringUtils.localize('CONTROLS.CommonSelect')} ${game.i18n.localize('FU.Actor')}`,
			style: 'grouped-list',
			groups,
			items: allActors,
			initial: [],
			max: allActors.length,
			getDescription: async (item) => item.name,
		}).open();
		if (!selected || selected.length === 0) return null;
		return selected.map((item) => item._originalActor).filter(Boolean);
	}

	/**
	 * @param {string|null} folderId
	 * @param {string|null} [packId]
	 * @returns {string}
	 */
	#resolveFolderPath(folderId, packId = null) {
		if (!folderId) return game.i18n.localize('FU.None');
		const folderCollection = packId ? game.packs?.get(packId)?.folders : game.folders;
		const getFolder = (id) => folderCollection?.get?.(id) ?? folderCollection?.contents?.find((f) => f.id === id);
		const folder = getFolder(folderId);
		if (!folder) return game.i18n.localize('FU.None');
		const names = [folder.name];
		let current = folder.folder ?? folder.parent ?? null;
		while (current) {
			if (typeof current === 'string') {
				current = getFolder(current);
				if (!current) break;
			}
			names.unshift(current.name);
			current = current.folder ?? current.parent ?? null;
		}
		return names.join(' / ');
	}

	/**
	 * @this FUPartySheet
	 * @param {PointerEvent} event   The originating click event
	 * @param {HTMLElement} target   The capturing HTML element which defined a [data-action]
	 * @returns {Promise<void>}
	 */
	static async #onImportCodexActorEntry(event, target) {
		await this.#showActorImportDialog();
	}

	/**
	 * Helper to show journal entry import dialog
	 * Groups journal pages by their parent journal with visual hierarchy
	 * @param {JournalEntry[]} [initialEntries] Pre-selected journals from drop
	 * @returns {Promise<void>}
	 */
	async #showJournalImportDialog(initialEntries = null) {
		let journals = initialEntries;

		if (!journals) {
			journals = game.journal.contents;
		}

		if (!journals || journals.length === 0) {
			ui.notifications.warn('No journal entries found in this world.');
			return;
		}

		const groups = [];
		let allPages = [];
		let itemIndex = 0;

		for (const journal of journals) {
			const journalPages = journal.pages.contents.map((page) => {
				const pageItem = {
					id: page.id,
					uuid: page.uuid,
					name: page.name,
					img: page.src || journal.img,
					_originalPage: page,
					_flatIndex: itemIndex,
					_journalUuid: journal.uuid,
				};
				allPages.push(pageItem);
				itemIndex++;
				return pageItem;
			});

			if (journalPages.length > 0) {
				groups.push({
					name: journal.name,
					items: journalPages,
				});
			}
		}

		if (allPages.length === 0) {
			ui.notifications.warn('No pages found in selected journals.');
			return;
		}

		const data = {
			title: `${StringUtils.localize('CONTROLS.CommonSelect')} ${StringUtils.localize('DOCUMENT.JournalEntryPage')}`,
			style: 'grouped-list',
			groups: groups,
			items: allPages,
			initial: [],
			getDescription: async () => '',
		};

		try {
			const dialog = new ItemSelectionDialog(data);
			const { selected: selectedPages } = await dialog.open();

			if (selectedPages && selectedPages.length > 0) {
				const pages = selectedPages.map((item) => item._originalPage);
				const result = await this.#importJournalPagesToCodex(pages);
				if (result.skipped.length > 0) {
					ui.notifications.warn(`Imported ${result.imported}/${pages.length} journal pages. Skipped ${result.skipped.length}: ${result.skipped.join(', ')}`);
				} else {
					ui.notifications.info(`Imported ${result.imported}/${pages.length} journal pages.`);
				}
			}
		} catch (error) {
			if (error.message !== 'Canceled by user.') {
				console.error('Error importing journal pages:', error);
				ui.notifications.error('Error importing journal pages.');
			}
		}
	}

	/**
	 * @this FUPartySheet
	 * @param {PointerEvent} event   The originating click event
	 * @param {HTMLElement} target   The capturing HTML element which defined a [data-action]
	 * @returns {Promise<void>}
	 */
	static async #onImportCodexJournalEntry(event, target) {
		await this.#showJournalImportDialog();
	}

	/**
	 * @this FUPartySheet
	 * @param {PointerEvent} event   The originating click event
	 * @param {HTMLElement} target   The capturing HTML element which defined a [data-action]
	 * @returns {Promise<void>}
	 */
	static async #onCodexAction(event, target) {
		return this.codexBrowser.handleContextAction(event, target);
	}

	/**
	 * @this FUPartySheet
	 * @param {PointerEvent} event   The originating click event
	 * @param {HTMLElement} target   The capturing HTML element which defined a [data-action]
	 * @returns {Promise<void>}
	 */
	static async #onResetCodexTags(event, target) {
		return this.codexBrowser.resetTags();
	}

	/**
	 * @this FUPartySheet
	 * @param {PointerEvent} event   The originating click event
	 * @param {HTMLElement} target   The capturing HTML element which defined a [data-action]
	 * @returns {Promise<void>}
	 */
	static async onBrowseUploadDirectory(event, target) {
		const uploadDirectory = getSystemSetting(SETTINGS.codexUploadDirectory);
		if (uploadDirectory) {
			new foundry.applications.apps.FilePicker({
				type: 'file',
				current: uploadDirectory,
				activeSource: 'data',
			}).render(true);
		}
	}

	/**
	 * @this FUPartySheet
	 * @param {PointerEvent} event   The originating click event
	 * @param {HTMLElement} target   The capturing HTML element which defined a [data-action]
	 * @returns {Promise<void>}
	 */
	static async #onInspectBondNode(event, target) {
		const { id, type, name } = target.dataset;
		switch (type) {
			case 'character':
				{
					const actor = await fromUuid(id);
					if (actor) {
						actor.sheet.render(true);
					}
				}
				break;

			case 'adversary':
				await this.revealNpc(id);
				break;

			case 'codex':
				await this.codexBrowser.revealCodexEntry(name);
				break;
		}
	}

	/**
	 * @param uuid
	 * @returns {Promise<void>}
	 */
	async revealNpc(uuid) {
		const data = this.party.getAdversary(uuid);
		const actor = await foundry.utils.fromUuid(data?.uuid);
		if (data && actor) {
			new NpcProfileWindow(actor, data, {
				title: data.name,
				party: this.document,
			}).render(true);
		} else {
			ui.notifications.warn(`Did not find an NPC profile for ${uuid}`);
		}
	}

	/**
	 * Prompts the GM to award resources to the party
	 */
	static async promptAwardResources() {
		const characters = await this.party.getCharacterActors();
		const defaultSource = StringUtils.localize('USER.RoleGamemaster');
		const content = await FoundryUtils.renderTemplate('dialog/dialog-award-resources', {
			defaultSource: defaultSource,
			characters: characters,
		});
		const result = await FoundryUtils.input('FU.AwardResources', content);

		if (result) {
			const resource = result.resource;
			const source = result.source;
			const amount = result.amount;
			const selectedIds = result.recipients;
			console.info('Giving', resource, 'to:', selectedIds);
			const selectedActors = characters.filter((c) => selectedIds.includes(c.uuid));
			const request = new ResourceRequest(new InlineSourceInfo(source), selectedActors, resource, amount);
			if (amount > 0) {
				await ResourcePipeline.processRecovery(request);
			} else {
				await ResourcePipeline.processLoss(request);
			}
			return this.render(true);
		}
	}

	/**
	 * @description Sets up a context menu for characters in the overview
	 * @param html
	 */
	setupCharacterContextMenu(html) {
		// Don't provide this context menu to players
		if (!game.user.isGM) {
			return;
		}

		// Initialize the context menu options
		let contextMenuOptions = [
			{
				label: StringUtils.localize('FU.Delete'),
				icon: '<i class="fas fa-trash"></i>',
				onClick: (event, el) => {
					const id = el.dataset.uuid;
					const type = el.dataset.type;
					switch (type) {
						case 'character':
							this.party.removeCharacter(id);
							break;
						case 'npc':
							this.party.removeAdversary(id);
							break;
						case 'companion':
							this.party.removeCompanion(id);
							break;
					}
				},
			},
			{
				label: StringUtils.localize('FU.Refresh'),
				icon: '<i class="fa fa-refresh"></i>',
				onClick: (event, el) => {
					const id = el.dataset.uuid;
					return NpcProfileWindow.updateNpcProfile(this.party, id, false);
				},
				visible: (el) => el.dataset.type === 'npc',
			},
			{
				label: StringUtils.localize('FU.Edit'),
				icon: '<i class="fa fa-pencil"></i>',
				onClick: (event, el) => {
					const id = el.dataset.uuid;
					return NpcProfileWindow.updateNpcProfile(this.party, id, true);
				},
				visible: (el) => el.dataset.type === 'npc',
			},
		];

		FoundryUtils.contextMenu(html, '.character-option', contextMenuOptions, 'contextmenu');
	}

	/**
	 * @returns {PartySheetActionHook[]}
	 */
	static prepareActionHooks() {
		/** @type PartySheetActionHook[] **/
		let hooks = [];

		// Built-in support
		if (game.modules.get('lookfar')?.active) {
			console.debug('Automatically registering Lookfar Module');
			hooks.push({
				name: 'Travel Check',
				icon: 'fa-solid fa-person-hiking',
				hook: 'lookfarShowTravelCheckDialog',
			});
		}
		// TODO: Callback here...
		return hooks;
	}

	static toggleActive() {
		const party = FUPartySheet.getActiveModel();
		if (party) {
			const sheet = party.parent.sheet;
			if (sheet.rendered) {
				sheet.close();
			} else {
				sheet.render(true);
			}
		} else {
			ui.notifications.warn('FU.ActivePartyNotAssigned', { localize: true });
		}
	}

	/**
	 * @returns {PartyDataModel}
	 */
	static getActiveModel() {
		return PartyDataModel.getActive()?.system ?? null;
	}

	/**
	 * @returns {FUActor|null}
	 */
	static getActive() {
		return PartyDataModel.getActive();
	}

	/**
	 * @param {String} uuid
	 * @returns {Promise<void>}
	 */
	static async inspectAdversary(uuid) {
		const party = FUPartySheet.getActive();
		if (party) {
			await party.sheet.revealNpc(uuid);
		}
	}

	/**
	 * @param {String} name
	 * @returns {Promise<void>}
	 */
	static async viewCodexEntry(name) {
		const party = FUPartySheet.getActiveModel();
		if (party) {
			await party.parent.sheet.codexBrowser.revealCodexEntry(name);
		}
	}

	/**
	 * @returns {Promise<string[]>}
	 */
	static async getBondOptions() {
		const party = FUPartySheet.getActive();
		if (party) {
			/** @type PartyDataModel **/
			const data = party.system;
			return data.getBondOptions();
		}
		return [];
	}

	static #onEdit(event, target) {
		const itemId = target.closest('[data-item-id]')?.dataset?.itemId;
		let item = this.actor.items.get(itemId);
		if (!item) {
			const uuid = target.closest('[data-uuid]')?.dataset?.uuid;
			item = foundry.utils.fromUuidSync(uuid);
		}

		if (item) {
			item.sheet.render(true);
		}
	}

	static #onRoll(event, target) {
		const itemId = target.closest('[data-item-id]')?.dataset?.itemId;
		let item = this.actor.items.get(itemId);
		if (!item) {
			const uuid = target.closest('[data-uuid]')?.dataset?.uuid;
			item = foundry.utils.fromUuidSync(uuid);
		}

		if (item) {
			return Checks.display(this.actor, item);
		}
	}

	static async #onClearInventory() {
		const clear = await foundry.applications.api.Dialog.confirm({
			content: game.i18n.format('FU.DialogDeleteItemDescription', { item: `${game.i18n.localize('FU.All')} ${game.i18n.localize('FU.Items')}` }),
			rejectClose: false,
		});
		if (clear) {
			console.debug(`Clearing all items from actor ${this.actor}`);
			return this.actor.clearEmbeddedItems();
		}
	}

	static #onShareItem(event, target) {
		const dataItemId = target.closest('[data-item-id]')?.dataset?.itemId;
		let item = this.actor.items.get(dataItemId);
		if (!item) {
			const uuid = target.closest('[data-uuid]')?.dataset?.uuid;
			item = foundry.utils.fromUuidSync(uuid);
		}
		if (item) {
			return InventoryPipeline.tradeItem(this.actor, item, 'loot');
		}
	}

	static #onLootItem(event, target) {
		return ActorSheetUtils.lootItem(event, target, this.actor);
	}

	static #onDistributeZenit() {
		return InventoryPipeline.distributeZenit(this.actor);
	}
}

////////////////////////////////////
// HOOKS
////////////////////////////////////

/**
 * @typedef PartySheetActionHook
 * @property {String} name The name to display
 * @property {String} icon A supported font icon
 * @property {String} hook The name of the hook to invoke
 */

// Set up sidebar menu option
Hooks.on(SystemControls.HOOK_GET_SYSTEM_TOOLS, onGetSystemTools);
Hooks.on(FUHooks.GET_SIDEBAR_TOOLS, onGetSidebarTools);

/**
 * @param {SystemControlTool[]} tools
 */
function onGetSystemTools(tools) {
	tools.push({
		name: 'FU.Party',
		icon: 'fa-solid fa fa-users',
		onClick: () => {
			FUPartySheet.toggleActive();
		},
	});
}

/**
 * @param {import('../ui/sidebar.mjs').SidebarToolGroup[]} tools
 */
function onGetSidebarTools(tools) {
	const group = tools.find((group) => group.id === 'utilities');
	if (group) {
		group.tools.party = {
			icon: 'fa-solid fa fa-users',
			label: 'FU.ActivePartySheetOpen',
			tooltip: 'FU.ActivePartySheetOpenTooltip',
			click: () => {
				FUPartySheet.toggleActive();
			},
		};
	}
}

/**
 * @param {StudyEvent} ev
 * @param {RegisterCallback} registerCallback
 */
function onStudyEvent(ev, registerCallback) {
	const activeParty = FUPartySheet.getActiveModel();
	if (activeParty && ev.targets.length === 1) {
		registerCallback(async (ev) => {
			const target = ev.targets[0].actor;
			console.debug(`Registering ${target.name} as an adversary`);
			const entry = await activeParty.addOrUpdateAdversary(target, ev.result);
			Hooks.call(FUHooks.PARTY_ADVERSARY_EVENT, entry);

			// Render a chat message
			const flags = Pipeline.initializedFlags(Flags.ChatMessage.Party, true);
			const studyResult = StudyRollHandler.resolveStudyResult(entry.study);
			// If the GM studied the NPC themselves, this will be equal
			const actorName = ev.actor.name === entry.name ? StringUtils.localize('USER.RoleGamemaster') : ev.actor.name;
			ChatMessage.create({
				speaker: ChatMessage.getSpeakerActor(ev.actor),
				content: await foundry.applications.handlebars.renderTemplate('systems/projectfu/templates/chat/chat-study-event.hbs', {
					actor: actorName,
					target: entry.name,
					result: game.i18n.localize(FU.studyResult[studyResult]),
					uuid: entry.uuid,
				}),
				flags: flags,
			});
		});
	}
}
Hooks.on(FUHooks.STUDY_EVENT, onStudyEvent);

/**
 * @param {Document} message
 * @param {HTMLElement} html
 */
async function onRenderChatMessage(message, html) {
	if (!message.getFlag(Flags.Scope, Flags.ChatMessage.Party)) {
		return;
	}

	// Find all elements with data-action="revealNpc"
	const elements = html.querySelectorAll('[data-action="revealNpc"]');
	for (const el of elements) {
		el.addEventListener('click', async () => {
			const uuid = el.dataset.uuid;
			const party = await FUPartySheet.getActive();
			return party.sheet.revealNpc(uuid);
		});
	}
}

Hooks.on('renderChatMessageHTML', onRenderChatMessage);

/**
 * @param {RevealEvent} event
 * @param {RegisterCallback} registerCallback
 */
function onRevealEvent(event, registerCallback) {
	const party = FUPartySheet.getActiveModel();
	if (party) {
		registerCallback(async (event) => {
			console.info(`Revealing information on ${event.actor.name}: ${JSON.stringify(event.revealed)}`);
			const adversary = party.getAdversary(event.actor.resolveUuid());
			// Not added if it was outside of combat, for example
			if (!adversary) {
				return;
			}
			if (!adversary.revealed) {
				adversary.revealed = {};
			}
			const [merged, changed] = ObjectUtils.mergeRecursive(adversary.revealed, event.revealed);
			if (changed) {
				adversary.revealed = merged;
				await party.updateAdversary(adversary);
			}
		});
	}
}
Hooks.on(FUHooks.REVEAL_EVENT, onRevealEvent);

function onResourceChangeEvent(event) {
	if (event.actor) {
		const party = FUPartySheet.getActive();
		if (party && party.system.characters.has(event.actor.uuid)) {
			party.sheet.render({
				parts: ['overview'],
			});
		}
	}
}

Hooks.on(FUHooks.DAMAGE_EVENT, onResourceChangeEvent);
Hooks.on(FUHooks.GAIN_EVENT, onResourceChangeEvent);
Hooks.on(FUHooks.LOSS_EVENT, onResourceChangeEvent);
