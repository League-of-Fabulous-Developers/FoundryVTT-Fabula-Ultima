import { FU, SYSTEM } from './helpers/config.mjs';
import { MetaCurrencyTrackerApplication } from './ui/metacurrency/MetaCurrencyTrackerApplication.mjs';
import { BaseCombatHUD, HUDDockPositions } from './ui/combat-hud/index.mjs';
import { FUHooks } from './hooks.mjs';
import { WellspringDataModel } from './documents/items/classFeature/invoker/invoker-integration.mjs';
import { CombatHudSettings } from './settings/combatHudSettings.js';
import { SettingsConfigurationApp } from './settings/settings-configuration-app.js';
import { PartyDataModel } from './documents/actors/party/party-data-model.mjs';
import { FUToken } from './ui/token.mjs';
import { Theme } from './ui/themes/theme.mjs';
import { ThemeMenu } from './ui/themes/theme-menu.mjs';
import { systemId } from './helpers/system-utils.mjs';
import { Themes } from './ui/themes/theme-options.mjs';
import { SystemControls } from './helpers/system-controls.mjs';

/**
 * @description All system settings
 */
export const SETTINGS = Object.freeze({
	// Meta Currency
	metaCurrencyAutomaticallyDistributeExp: 'metaCurrencyAutomaticallyDistributeExp',
	metaCurrencyAutomation: 'metaCurrencyAutomation',
	metaCurrencyBaseExperience: 'metaCurrencyBaseExperience',
	metaCurrencyFabula: 'metaCurrencyFabula',
	metaCurrencyUltima: 'metaCurrencyUltima',
	metaCurrencyKeepExcessFabula: 'metaCurrencyKeepExcessFabula',
	// Combat HUD
	optionEnableCombatHud: 'optionEnableCombatHud',
	optionCombatHudActorOrdering: 'optionCombatHudActorOrdering',
	optionCombatHudCompact: 'optionCombatHudCompact',
	optionCombatHudDraggedPosition: 'optionCombatHudDraggedPosition',
	optionCombatHudEffectsMarqueeDuration: 'optionCombatHudEffectsMarqueeDuration',
	optionCombatHudEffectsMarqueeMode: 'optionCombatHudEffectsMarqueeMode',
	optionCombatHudMinimized: 'optionCombatHudMinimized',
	optionCombatHudOpacity: 'optionCombatHudOpacity',
	optionCombatHudPortrait: 'optionCombatHudPortrait',
	optionCombatHudPositionButton: 'optionCombatHudPositionButton',
	optionCombatHudPosition: 'optionCombatHudPosition',
	optionCombatHudReordering: 'optionCombatHudReordering',
	optionCombatHudSaved: 'optionCombatHudSaved',
	optionCombatHudShowEffects: 'optionCombatHudShowEffects',
	optionCombatHudShowNPCTurnsLeftMode: 'optionCombatHudShowNPCTurnsLeftMode',
	optionCombatHudShowOrderNumbers: 'optionCombatHudShowOrderNumbers',
	optionCombatHudTheme: 'optionCombatHudTheme',
	optionCombatHudTurnIconsActive: 'optionCombatHudTurnIconsActive',
	optionCombatHudTurnIconsOutOfTurns: 'optionCombatHudTurnIconsOutOfTurns',
	optionCombatHudTurnIconsTurnsLeftHidden: 'optionCombatHudTurnIconsTurnsLeftHidden',
	optionCombatHudTrackedPCResource1: 'optionCombatHudTrackedPCResource1',
	optionCombatHudTrackedPCResource2: 'optionCombatHudTrackedPCResource2',
	optionCombatHudTrackedPCResource3: 'optionCombatHudTrackedPCResource3',
	optionCombatHudTrackedPCResource4: 'optionCombatHudTrackedPCResource4',
	optionCombatHudTrackedNPCResource1: 'optionCombatHudTrackedNPCResource1',
	optionCombatHudTrackedNPCResource2: 'optionCombatHudTrackedNPCResource2',
	optionCombatHudTrackedNPCResource3: 'optionCombatHudTrackedNPCResource3',
	optionCombatHudTrackedNPCResource4: 'optionCombatHudTrackedNPCResource4',
	optionCombatHudWidth: 'optionCombatHudWidth',
	optionCombatHudAlwaysShow: 'optionCombatHudAlwaysShow',
	optionCombatHudOrderByInitiative: 'optionCombatHudOrderByInitiative',
	optionCombatHudShowPressureClock: 'optionCombatHudShowPressureClock',
	optionCombatHudShowNPCResourcesMode: 'optionCombatHudShowNPCResourcesMode',
	optionCombatHudDockPosition: 'optionCombatHudDockPosition',
	optionCombatHudHideControls: 'optionCombatHudHideControls',
	// Theme
	theme: 'theme',
	themeFoundry: 'themeFoundry',
	themeOptions: 'themeOptions',
	pixelArtDetection: 'pixelArtDetection',
	// Chat Message
	optionChatMessageOptions: 'optionChatMessageOptions',
	optionChatMessageHideTags: 'optionChatMessageHideTags',
	optionChatMessageHideDescription: 'optionChatMessageHideDescription',
	optionChatMessageCollapseDescription: 'optionChatMessageCollapseDescription',
	optionChatMessageHideQuality: 'optionChatMessageHideQuality',
	optionChatMessageHideRollDetails: 'optionChatMessageHideRollDetails',
	optionCombatMouseDown: 'optionCombatMouseDown',
	optionDefaultTargetingMode: 'optionDefaultTargetingMode',
	// Behavior Rolls
	optionBehaviorRoll: 'optionBehaviorRoll',
	optionTargetPriority: 'optionTargetPriority',
	optionTargetPriorityRules: 'optionTargetPriorityRules',
	optionStudySavePath: 'optionStudySavePath',
	// Optional Rules
	optionCampingRules: 'optionCampingRules',
	optionQuirks: 'optionQuirks',
	optionZeroPower: 'optionZeroPower',
	useRevisedStudyRule: 'useRevisedStudyRule',
	npcEquipment: 'npcEquipment',
	technospheres: 'useTechnospheres',
	pressureSystem: 'pressureSystem',
	optionPressureGaugeShow: 'optionPressureGaugeShow',
	optionPressureGaugeTheme: 'optionPressureGaugeTheme',
	optionPressureGaugePosition: 'optionPressureGaugePosition',
	// Document Sheets
	sheetOptions: 'sheetOptions',
	showAssociatedTherioforms: 'showAssociatedTherioforms',
	showAdvancementTracker: 'showAdvancementTracker',
	optionNPCNotesTab: 'optionNPCNotesTab',
	optionPCBondsSection: 'optionPCBondsSection',
	optionAlwaysFavorite: 'optionAlwaysFavorite',
	optionAutomaticAdversaryRegistration: 'optionRegisterAdversaries',
	partySheetTheme: 'optionPartySheetTheme',
	// Automation
	automationOptions: 'automationOptions',
	optionAutomationManageEffects: 'optionAutomationManageEffects',
	optionAutomationRuleElements: 'optionAutomationRuleElements',
	optionAutomationRemoveExpiredEffects: 'optionAutomationRemoveExpiredEffects',
	optionAutomationEffectsReminder: 'optionAutomationEffectsReminder',
	automationApplyDamage: 'automationApplyDamage',
	automationSpendResource: 'automationUpdateResource',
	// Homebrew
	homebrewOptions: 'homebrewOptions',
	optionBondMaxLength: 'optionBondMaxLength',
	optionRenameCurrency: 'optionRenameCurrency',
	opportunities: 'opportunities',
	affinityResistance: 'affinityResistance',
	affinityVulnerability: 'affinityVulnerability',
	optionCrisisMultiplier: 'optionCrisisMultiplier',
	// Party
	activeParty: 'optionActiveParty',
	codexUploadDirectory: 'optionCodexUploadDirectory',
	// Class Features
	activeWellsprings: 'activeWellsprings',
	// Drag ruler
	optionEnableDragRulerGridless: 'optionEnableDragRulerGridless',
	optionEnableDragRulerGridded: 'optionEnableDragRulerGridded',
	// Compendium Browser
	optionCompendiumBrowserPacks: 'optionCompendiumBrowserPacks',
	// Checks
	groupCheckAutomaticPrompt: 'groupCheckAutomaticPrompt',
	initiativeCheckAutomaticPrompt: 'initiativeCheckAutomaticPrompt',
});

// Whitelist a set of settings, so that people can't just
// inject any old setting to a user flag and have the system
// attempt to force it to a specific value.
export const SAFE_FORCED_SETTINGS = Object.freeze({
	optionEnableCombatHud: SETTINGS.optionEnableCombatHud,
	optionCombatHudCompact: SETTINGS.optionCombatHudCompact,
	optionCombatHudDraggedPosition: SETTINGS.optionCombatHudDraggedPosition,
	optionCombatHudEffectsMarqueeDuration: SETTINGS.optionCombatHudEffectsMarqueeDuration,
	optionCombatHudEffectsMarqueeMode: SETTINGS.optionCombatHudEffectsMarqueeMode,
	optionCombatHudMinimized: SETTINGS.optionCombatHudMinimized,
	optionCombatHudOpacity: SETTINGS.optionCombatHudOpacity,
	optionCombatHudPortrait: SETTINGS.optionCombatHudPortrait,
	optionCombatHudPositionButton: SETTINGS.optionCombatHudPositionButton,
	optionCombatHudPosition: SETTINGS.optionCombatHudPosition,
	optionCombatHudSaved: SETTINGS.optionCombatHudSaved,
	optionCombatHudShowEffects: SETTINGS.optionCombatHudShowEffects,
	optionCombatHudShowOrderNumbers: SETTINGS.optionCombatHudShowOrderNumbers,
	optionCombatHudWidth: SETTINGS.optionCombatHudWidth,
	optionCombatHudAlwaysShow: SETTINGS.optionCombatHudAlwaysShow,
	optionCombatHudDockPosition: SETTINGS.optionCombatHudDockPosition,
	optionCombatHudHideControls: SETTINGS.optionCombatHudHideControls,
});

/**
 * Attempts to retrieve a setting from the client scope specifically
 * Used for the defaults for some user scope settings later, to migrate
 * them to user scope.
 * @param {string} setting - Key for the setting to retrieve
 * @param {any} defaultValue - Default value to return
 * @returns
 */
function getClientSetting(setting, defaultValue) {
	const val = game.settings.storage.get('client')[`${SYSTEM}.${setting}`];

	// If this setting was never set in the client scope, it will be undefined,
	// which JSON.parse will fail to parse
	if (val === undefined) return defaultValue;

	try {
		return JSON.parse(val ?? defaultValue);
	} catch (err) {
		console.warn(`Unable to parse client setting!  Setting:`, setting, `Value:`, val);
		return defaultValue;
	}
}

/**
 * Attempts to retrieve a setting from the world scope
 * Used for defaulting values to old settings
 * @param {string} setting - Key for the setting to retrieve
 * @param {any} defaultValue - Default value to return, if setting is not found
 */
function getWorldSetting(setting, defaultValue) {
	return game.settings.storage.get('world').getItem(`${SYSTEM}.setting`) ?? defaultValue;
}

/**
 *
 * @param {String} key
 * @param defaultValue
 * @returns {*|undefined}
 */
export function getSystemSetting(key, defaultValue = undefined) {
	return game.settings.get(systemId, key) || defaultValue;
}

/**
 * @param {String} key
 * @param value
 * @return {Promise}
 */
export function setSystemSetting(key, value) {
	return game.settings.set(systemId, key, value);
}

/**
 * @description Uses {@link https://foundryvtt.com/api/classes/client.ClientSettings.html#registerMenu}
 */
export const registerSystemSettings = function () {
	const fields = foundry.data.fields;

	// DOCUMENT SHEETS
	game.settings.registerMenu(SYSTEM, SETTINGS.sheetOptions, {
		name: game.i18n.localize('FU.SheetOptionsTitle'),
		label: game.i18n.localize('FU.SheetOptions'),
		hint: game.i18n.localize('FU.SheetOptionsHint'),
		icon: 'fas fa-book',
		type: createConfigurationApp('FU.SheetOptions', [
			SETTINGS.optionNPCNotesTab,
			SETTINGS.optionPCBondsSection,
			SETTINGS.optionAlwaysFavorite,
			SETTINGS.showAssociatedTherioforms,
			SETTINGS.showAdvancementTracker,
			SETTINGS.optionAutomaticAdversaryRegistration,
			SETTINGS.partySheetTheme,
		]),
		restricted: true,
	});

	game.settings.register(SYSTEM, SETTINGS.partySheetTheme, {
		name: game.i18n.localize('FU.PartySheetTheme'),
		scope: 'world',
		config: false,
		type: String,
		default: 'modern',
		choices: FU.partySheetThemes,
		requiresReload: false,
	});

	game.settings.register(SYSTEM, SETTINGS.codexUploadDirectory, {
		name: game.i18n.localize('FU.CodexUploadDirectory'),
		scope: 'world',
		config: true,
		type: String,
		filePicker: 'folder',
	});

	game.settings.register(SYSTEM, SETTINGS.optionNPCNotesTab, {
		name: game.i18n.localize('FU.NotesTabSettings'),
		hint: game.i18n.localize('FU.NotesTabSettingsHint'),
		scope: 'world',
		config: false,
		type: Boolean,
		default: false,
		requiresReload: true,
	});

	game.settings.register(SYSTEM, SETTINGS.optionPCBondsSection, {
		name: game.i18n.localize('FU.BondsSectionSettings'),
		scope: 'world',
		config: false,
		type: Boolean,
		default: true,
		requiresReload: true,
	});

	game.settings.register(SYSTEM, SETTINGS.showAssociatedTherioforms, {
		name: game.i18n.localize('FU.ClassFeatureTherioformOptionShowAssociatedTherioformsName'),
		hint: game.i18n.localize('FU.ClassFeatureTherioformOptionShowAssociatedTherioformsHint'),
		scope: 'client',
		config: false,
		type: Boolean,
		default: false,
	});

	game.settings.register(SYSTEM, SETTINGS.showAdvancementTracker, {
		name: game.i18n.localize('FU.AdvancementTracker'),
		scope: 'world',
		config: false,
		type: Boolean,
		default: true,
	});

	game.settings.register(SYSTEM, SETTINGS.optionAlwaysFavorite, {
		name: game.i18n.localize('FU.AlwaysFavoriteSettings'),
		hint: game.i18n.localize('FU.AlwaysFavoriteSettingsHint'),
		scope: 'client',
		config: false,
		type: Boolean,
		default: false,
	});

	game.settings.register(SYSTEM, SETTINGS.optionAutomaticAdversaryRegistration, {
		name: game.i18n.localize('FU.AutomaticAdversaryRegistration'),
		hint: game.i18n.localize('FU.AutomaticAdversaryRegistrationHint'),
		scope: 'world',
		config: false,
		type: Boolean,
		default: true,
		requiresReload: false,
	});

	// THEME
	game.settings.registerMenu(SYSTEM, SETTINGS.themeOptions, {
		name: `FU.ThemeMenuName`,
		label: `FU.ThemeMenuLabel`,
		hint: `FU.ThemeMenuHint`,
		icon: 'fas fa-bars',
		type: ThemeMenu,
		restricted: true,
	});

	game.settings.register(SYSTEM, SETTINGS.theme, {
		scope: 'world',
		config: false,
		type: Object,
		requiresReload: false,
		default: Themes.defaultTheme,
		onChange: (value) => {
			console.info(`Applying theme ${value}`);
			return Theme.from(value).apply();
		},
	});

	game.settings.register(SYSTEM, SETTINGS.themeFoundry, {
		name: game.i18n.localize('FU.ThemeFoundrySetting'),
		hint: game.i18n.localize('FU.ThemeFoundrySettingHint'),
		scope: 'world',
		config: false,
		type: Boolean,
		default: true,
		requiresReload: false,
		onChange: (setting) => document.body.classList.toggle('apply-theme-foundry', setting),
	});

	game.settings.register(SYSTEM, SETTINGS.pixelArtDetection, {
		name: game.i18n.localize('FU.SettingPixelArtDetection'),
		hint: game.i18n.localize('FU.SettingPixelArtDetectionHint'),
		scope: 'client',
		config: true,
		type: Boolean,
		default: false,
		requiresReload: true,
	});

	// CHAT MESSAGE OPTIONS
	game.settings.registerMenu(SYSTEM, 'myChatMessageOptions', {
		name: game.i18n.localize('FU.ChatMessageOptions'),
		label: game.i18n.localize('FU.ChatMessageOptionsManage'),
		hint: game.i18n.localize('FU.ChatMessageOptionsSettingsInstuction'),
		icon: 'fas fa-message',
		type: createConfigurationApp('FU.ChatMessageOptions', [
			SETTINGS.optionChatMessageHideTags,
			SETTINGS.optionChatMessageHideDescription,
			SETTINGS.optionChatMessageCollapseDescription,
			SETTINGS.optionChatMessageHideQuality,
			SETTINGS.optionChatMessageHideRollDetails,
		]),
		restricted: true,
	});

	game.settings.register(SYSTEM, SETTINGS.optionChatMessageHideTags, {
		name: game.i18n.localize('FU.ChatMessageHideTags'),
		hint: game.i18n.localize('FU.ChatMessageHideTagsHint'),
		config: false,
		type: Boolean,
		default: false,
	});

	game.settings.register(SYSTEM, SETTINGS.optionChatMessageHideDescription, {
		name: game.i18n.localize('FU.ChatMessageHideDescription'),
		hint: game.i18n.localize('FU.ChatMessageHideDescriptionHint'),
		scope: 'client',
		config: false,
		type: Boolean,
		default: false,
	});

	game.settings.register(SYSTEM, SETTINGS.optionChatMessageCollapseDescription, {
		name: game.i18n.localize('FU.ChatMessageCollapseDescription'),
		hint: game.i18n.localize('FU.ChatMessageCollapseDescriptionHint'),
		scope: 'client',
		config: false,
		type: Boolean,
		default: false,
	});

	game.settings.register(SYSTEM, SETTINGS.optionChatMessageHideQuality, {
		name: game.i18n.localize('FU.ChatMessageHideQuality'),
		hint: game.i18n.localize('FU.ChatMessageHideQualityHint'),
		scope: 'client',
		config: false,
		type: Boolean,
		default: false,
	});

	game.settings.register(SYSTEM, SETTINGS.optionChatMessageHideRollDetails, {
		name: game.i18n.localize('FU.ChatMessageHideRollDetails'),
		hint: game.i18n.localize('FU.ChatMessageHideRollDetailsHint'),
		scope: 'client',
		config: false,
		type: Boolean,
		default: false,
	});

	// OPTIONAL RULES
	game.settings.registerMenu(SYSTEM, 'myOptionalRules', {
		name: game.i18n.localize('FU.OptionalRules'),
		label: game.i18n.localize('FU.OptionalRulesManage'),
		hint: game.i18n.localize('FU.OptionalRulesSettingsInstuction'),
		icon: 'fas fa-book',
		type: createConfigurationApp(
			'FU.OptionalRules',
			[
				SETTINGS.optionQuirks,
				SETTINGS.optionZeroPower,
				SETTINGS.optionCampingRules,
				SETTINGS.useRevisedStudyRule,
				SETTINGS.npcEquipment,
				SETTINGS.technospheres,
				SETTINGS.pressureSystem,
				SETTINGS.optionPressureGaugeShow,
				SETTINGS.optionPressureGaugePosition,
				SETTINGS.optionPressureGaugeTheme,
			],
			'FU.OptionalRulesTPLNotice',
		),
		restricted: true,
	});

	game.settings.register(SYSTEM, SETTINGS.optionQuirks, {
		name: game.i18n.localize('FU.QuirksSettings'),
		hint: game.i18n.localize('FU.QuirksSettingsHint'),
		scope: 'world',
		config: false,
		type: Boolean,
		default: true,
		requiresReload: true,
	});

	game.settings.register(SYSTEM, SETTINGS.optionZeroPower, {
		name: game.i18n.localize('FU.ZeroPowerSettings'),
		hint: game.i18n.localize('FU.ZeroPowerSettingsHint'),
		scope: 'world',
		config: false,
		type: Boolean,
		default: true,
		requiresReload: true,
	});

	game.settings.register(SYSTEM, SETTINGS.optionCampingRules, {
		name: game.i18n.localize('FU.CampingActivitiesSettings'),
		hint: game.i18n.localize('FU.CampingActivitiesSettingsHint'),
		scope: 'world',
		config: false,
		type: Boolean,
		default: true,
		requiresReload: true,
	});

	game.settings.register(SYSTEM, SETTINGS.useRevisedStudyRule, {
		name: game.i18n.localize('FU.RevisedStudyRollSettings'),
		hint: game.i18n.localize('FU.RevisedStudyRollSettingsHint'),
		scope: 'world',
		config: false,
		type: Boolean,
		default: false,
	});

	game.settings.register(SYSTEM, SETTINGS.npcEquipment, {
		name: game.i18n.localize('FU.NpcEquipmentSettings'),
		hint: game.i18n.localize('FU.NpcEquipmentSettingsHint'),
		scope: 'world',
		config: false,
		type: Boolean,
		default: true,
	});

	game.settings.register(SYSTEM, SETTINGS.technospheres, {
		name: game.i18n.localize('FU.OptionTechnospheres'),
		hint: game.i18n.localize('FU.OptionTechnospheresHint'),
		scope: 'world',
		config: false,
		type: Boolean,
		default: false,
		requiresReload: true,
	});

	game.settings.register(SYSTEM, SETTINGS.pressureSystem, {
		name: game.i18n.localize('FU.OptionPressureSystem'),
		hint: game.i18n.localize('FU.OptionPressureSystemHint'),
		scope: 'world',
		config: false,
		type: Boolean,
		default: false,
		requiresReload: true,
	});

	game.settings.register(SYSTEM, SETTINGS.optionPressureGaugeShow, {
		name: game.i18n.localize('FU.OptionPressureGaugeShow'),
		hint: game.i18n.localize('FU.OptionPressureGaugeShowHint'),
		scope: 'world',
		config: false,
		type: Boolean,
		default: true,
		requiresReload: false,
		onChange() {
			canvas?.scene?.tokens.forEach((doc) => {
				if (doc.object instanceof FUToken) doc.object.pressureGauge.refresh();
			});
		},
	});

	game.settings.register(SYSTEM, SETTINGS.optionPressureGaugePosition, {
		name: game.i18n.localize('FU.OptionPressureGaugePosition'),
		hint: game.i18n.localize('FU.OptionPressureGaugePositionHint'),
		scope: 'world',
		config: false,
		type: String,
		default: 'top',
		requiresReload: false,
		choices: {
			top: game.i18n.localize('FU.OptionPressureGaugePositionTop'),
			bottom: game.i18n.localize('FU.OptionPressureGaugePositionBottom'),
		},
		onChange() {
			canvas?.scene?.tokens.forEach((doc) => {
				if (doc.object instanceof FUToken) doc.object.pressureGauge.refresh();
			});
		},
	});

	game.settings.register(SYSTEM, SETTINGS.optionPressureGaugeTheme, {
		name: game.i18n.localize('FU.OptionPressureGaugeTheme'),
		hint: game.i18n.localize('FU.OptionPressureGaugeThemeHint'),
		scope: 'world',
		config: false,
		type: String,
		requiresReload: false,
		default: 'hudTheme',
		choices: {
			hudTheme: 'FU.OptionPressureGaugeUseHUDTheme',
			...Object.fromEntries(Object.entries(FU.pressureGaugeThemes).map(([key, value]) => [key, value.name])),
		},
		onChange() {
			canvas?.scene?.tokens.forEach((doc) => {
				if (doc.object instanceof FUToken) doc.object._refreshPressureGauge(true);
			});
		},
	});

	// BEHAVIOR ROLLS
	game.settings.register(SYSTEM, SETTINGS.optionBehaviorRoll, {
		name: game.i18n.localize('FU.BehaviorRollsSettings'),
		hint: game.i18n.localize('FU.BehaviorRollsSettingsHint'),
		scope: 'world',
		config: false,
		type: Boolean,
		default: false,
		requiresReload: true,
	});

	game.settings.registerMenu(SYSTEM, 'myBehaviorRolls', {
		name: game.i18n.localize('FU.BehaviorRolls'),
		label: game.i18n.localize('FU.BehaviorRollsManage'),
		hint: game.i18n.localize('FU.BehaviorRollsManageHint'),
		icon: 'fas fa-book',
		type: createConfigurationApp('FU.BehaviorRolls', [SETTINGS.optionBehaviorRoll, SETTINGS.optionTargetPriority, SETTINGS.optionTargetPriorityRules]),
		restricted: true,
		requiresReload: true,
	});

	game.settings.register(SYSTEM, SETTINGS.optionTargetPriority, {
		name: game.i18n.localize('FU.TotalPartyMemberSettings'),
		hint: game.i18n.localize('FU.TotalPartyMemberSettingsHint'),
		scope: 'world',
		config: false,
		type: Number,
		default: false,
	});

	game.settings.register(SYSTEM, SETTINGS.optionTargetPriorityRules, {
		name: game.i18n.localize('FU.TotalPartyMemberRulesSettings'),
		hint: game.i18n.localize('FU.TotalPartyMemberRulesSettingsHint'),
		scope: 'world',
		config: false,
		type: Boolean,
		default: false,
	});

	// Party
	game.settings.register(SYSTEM, SETTINGS.activeParty, {
		name: 'FU.ActiveParty',
		hint: 'FU.ActivePartyHint',
		icon: 'fa-solid fa-users',
		config: true,
		scope: 'world',
		type: new fields.ForeignDocumentField(Actor, {
			nullable: true,
			blank: true,
			idOnly: true,
			choices: () => Object.fromEntries(game.actors.contents.filter((actor) => actor.system instanceof PartyDataModel).map((a) => [a.id, a.name])),
		}),
		restricted: true,
	});

	// DEFAULT
	game.settings.register(SYSTEM, SETTINGS.optionDefaultTargetingMode, {
		name: game.i18n.localize('FU.DefaultTargetingMode'),
		hint: game.i18n.localize('FU.DefaultTargetingModeHint'),
		scope: 'client',
		config: true,
		type: String,
		default: 'prioritizeSelected',
		choices: {
			prioritizeSelected: game.i18n.localize('FU.DefaultTargetingModePrioritizeSelected'),
			prioritizeTargeted: game.i18n.localize('FU.DefaultTargetingModePrioritizeTargeted'),
			tokenSelected: game.i18n.localize('FU.DefaultTargetingModeTokenSelected'),
			tokenTargeted: game.i18n.localize('FU.DefaultTargetingModeTokenTargeted'),
		},
	});

	game.settings.register(SYSTEM, SETTINGS.optionCombatMouseDown, {
		name: game.i18n.localize('FU.CombatHudPanTokenSettings'),
		hint: game.i18n.localize('FU.CombatHudPanTokenSettingsHint'),
		scope: 'world',
		config: true,
		type: Boolean,
		default: false,
	});

	// COMBAT HUD
	game.settings.registerMenu(SYSTEM, 'combatHudSettings', {
		name: game.i18n.localize('FU.CombatHudSettings'),
		hint: game.i18n.localize('FU.CombatHudSettingsHint'),
		label: game.i18n.localize('FU.CombatHudSettingsLabel'),
		scope: 'user',
		icon: 'ra ra-crossed-swords',
		type: CombatHudSettings,
	});

	/**
	 * The combat HUD options have been migrated from the client scope to user scope
	 * In order to maintain backwards compatibility with the previous client-scoped settings,
	 * the default values check for a key in localStorage, to bring old settings forward
	 */

	game.settings.register(SYSTEM, SETTINGS.optionEnableCombatHud, {
		name: game.i18n.localize('FU.CombatHud'),
		hint: game.i18n.localize('FU.CombatHudHint'),
		scope: 'user',
		config: false,
		type: Boolean,
		default: (() => {
			const oldSetting = game.settings.storage.get('user').contents.find((item) => item.key === `${SYSTEM}.experimentalCombatHud`);
			if (oldSetting) return oldSetting.value;

			return getClientSetting(SETTINGS.optionEnableCombatHud, false);
		})(),
		requiresReload: true,
		onChange: async (value) => {
			if (value) {
				BaseCombatHUD.init();
				BaseCombatHUD.update();
			} else {
				BaseCombatHUD.update();
			}

			ui.pfuTools.render();
		},
	});

	game.settings.register(SYSTEM, SETTINGS.optionCombatHudOpacity, {
		name: game.i18n.localize('FU.CombatHudOpacity'),
		hint: game.i18n.localize('FU.CombatHudOpacityHint'),
		scope: 'user',
		config: false,
		type: Number,
		default: getClientSetting(SETTINGS.optionCombatHudOpacity, 100),
		requiresReload: true,
	});

	game.settings.register(SYSTEM, SETTINGS.optionCombatHudWidth, {
		name: game.i18n.localize('FU.CombatHudWidth'),
		hint: game.i18n.localize('FU.CombatHudWidthHint'),
		scope: 'user',
		config: false,
		type: Number,
		default: getClientSetting(SETTINGS.optionCombatHudWidth, 100),
		requiresReload: true,
	});

	game.settings.register(SYSTEM, SETTINGS.optionCombatHudPositionButton, {
		name: game.i18n.localize('FU.CombatHudPositionButton'),
		hint: game.i18n.localize('FU.CombatHudPositionButtonHint'),
		scope: 'user',
		config: false,
		type: String,
		default: getClientSetting(SETTINGS.optionCombatHudPositionButton, 'top'),
		choices: {
			top: game.i18n.localize('FU.CombatHudPositionButtonTop'),
			bottom: game.i18n.localize('FU.CombatHudPositionButtonBottom'),
		},
		requiresReload: true,
	});

	game.settings.register(SYSTEM, SETTINGS.optionCombatHudPosition, {
		name: game.i18n.localize('FU.CombatHudPosition'),
		hint: game.i18n.localize('FU.CombatHudPositionHint'),
		scope: 'user',
		config: false,
		type: String,
		default: getClientSetting(SETTINGS.optionCombatHudPosition, 'bottom'),
		choices: {
			bottom: game.i18n.localize('FU.CombatHudPositionBottom'),
			top: game.i18n.localize('FU.CombatHudPositionTop'),
		},
		requiresReload: true,
	});

	game.settings.register(SYSTEM, SETTINGS.optionCombatHudPortrait, {
		name: game.i18n.localize('FU.CombatHudPortrait'),
		hint: game.i18n.localize('FU.CombatHudPortraitHint'),
		scope: 'user',
		config: false,
		type: String,
		default: getClientSetting(SETTINGS.optionCombatHudPortrait, 'actor'),
		choices: {
			actor: game.i18n.localize('FU.CombatHudPortraitActor'),
			token: game.i18n.localize('FU.CombatHudPortraitToken'),
		},
		requiresReload: true,
	});

	game.settings.register(SYSTEM, SETTINGS.optionCombatHudCompact, {
		name: 'CombatHudCompact',
		scope: 'user',
		config: false,
		type: Boolean,
		default: getClientSetting(SETTINGS.optionCombatHudCompact, false),
		onChange: () => {
			BaseCombatHUD.implementation.update();
		},
	});

	game.settings.register(SYSTEM, SETTINGS.optionCombatHudMinimized, {
		name: 'CombatHudMinimized',
		scope: 'user',
		config: false,
		type: Boolean,
		default: getClientSetting(SETTINGS.optionCombatHudMinimized, false),
		onChange: (_value) => {
			SystemControls.refresh();
			ui.pfuTools.render();
			BaseCombatHUD.update();
		},
	});

	game.settings.register(SYSTEM, SETTINGS.optionCombatHudSaved, {
		name: 'CombatHudSaved',
		scope: 'user',
		config: false,
		type: Boolean,
		default: getClientSetting(SETTINGS.optionCombatHudSaved, false),
		onChange: (_value) => {
			ui.pfuTools.render();
		},
	});

	game.settings.register(SYSTEM, SETTINGS.optionCombatHudShowEffects, {
		name: game.i18n.localize('FU.CombatHudShowEffects'),
		hint: game.i18n.localize('FU.CombatHudShowEffectsHint'),
		scope: 'user',
		config: false,
		type: Boolean,
		default: getClientSetting(SETTINGS.optionCombatHudShowEffects, true),
	});

	game.settings.register(SYSTEM, SETTINGS.optionCombatHudEffectsMarqueeDuration, {
		name: game.i18n.localize('FU.CombatHudEffectsMarqueeDuration'),
		hint: game.i18n.localize('FU.CombatHudEffectsMarqueeDurationHint'),
		scope: 'user',
		config: false,
		type: Number,
		default: getClientSetting(SETTINGS.optionCombatHudEffectsMarqueeDuration, 15),
	});

	game.settings.register(SYSTEM, SETTINGS.optionCombatHudEffectsMarqueeMode, {
		name: game.i18n.localize('FU.CombatHudEffectsMarqueeMode'),
		hint: game.i18n.localize('FU.CombatHudEffectsMarqueeModeHint'),
		scope: 'user',
		config: false,
		type: String,
		default: getClientSetting(SETTINGS.optionCombatHudEffectsMarqueeMode, 'alternate'),
		choices: {
			normal: game.i18n.localize('FU.CombatHudEffectsMarqueeModeNormal'),
			alternate: game.i18n.localize('FU.CombatHudEffectsMarqueeModeAlternate'),
		},
	});

	game.settings.register(SYSTEM, SETTINGS.optionCombatHudReordering, {
		name: game.i18n.localize('FU.CombatHudReordering'),
		hint: game.i18n.localize('FU.CombatHudReorderingHint'),
		scope: 'world',
		config: false,
		type: Boolean,
		default: false,
		restricted: true,
	});

	game.settings.register(SYSTEM, SETTINGS.optionCombatHudShowOrderNumbers, {
		name: game.i18n.localize('FU.CombatHudShowOrderNumbers'),
		hint: game.i18n.localize('FU.CombatHudShowOrderNumbersHint'),
		scope: 'user',
		config: false,
		type: Boolean,
		default: getClientSetting(SETTINGS.optionCombatHudShowOrderNumbers, false),
	});

	game.settings.register(SYSTEM, SETTINGS.optionCombatHudActorOrdering, {
		name: game.i18n.localize('FU.CombatHudActorOrdering'),
		hint: game.i18n.localize('FU.CombatHudActorOrderingHint'),
		scope: 'world',
		config: false,
		type: Array,
		default: [],
		restricted: true,
		onChange: () => {
			BaseCombatHUD.implementation.update();
		},
	});

	game.settings.register(SYSTEM, SETTINGS.optionCombatHudOrderByInitiative, {
		name: game.i18n.localize('FU.CombatHudOrderByInitiative'),
		hint: game.i18n.localize('FU.CombatHudOrderByInitiativeHint'),
		scope: 'world',
		config: false,
		type: Boolean,
		default: false,
		restricted: true,
		requiresReload: false,
		onChange: () => {
			BaseCombatHUD.implementation.update();
		},
	});

	game.settings.register(SYSTEM, SETTINGS.optionCombatHudShowPressureClock, {
		name: game.i18n.localize('FU.CombatHudShowPressureClock'),
		hint: game.i18n.localize('FU.CombatHudShowPressureClockHint'),
		scope: 'world',
		config: false,
		type: Boolean,
		default: false,
		requiresReload: false,
		onChange: () => {
			BaseCombatHUD.implementation.update();
		},
	});

	game.settings.register(SYSTEM, SETTINGS.optionCombatHudShowNPCResourcesMode, {
		name: game.i18n.localize('FU.CombatHudShowNPCResourcesMode'),
		hint: game.i18n.localize('FU.CombatHudShowNPCResourcesModeHint'),
		scope: 'world',
		config: false,
		type: String,
		choices: {
			never: game.i18n.localize('FU.CombatHudShowNPCResourcesModeNever'),
			always: game.i18n.localize('FU.CombatHudShowNPCResourcesModeAlways'),
			'only-gm': game.i18n.localize('FU.CombatHudShowNPCResourcesModeOnlyGM'),
			'only-studied': game.i18n.localize('FU.CombatHudShowNPCResourcesModeOnlyStudied'),
		},
		requiresReload: false,
		onChange: () => {
			BaseCombatHUD.implementation.update();
		},
	});

	game.settings.register(SYSTEM, SETTINGS.optionCombatHudDraggedPosition, {
		name: game.i18n.localize('FU.CombatHudDraggedPosition'),
		hint: game.i18n.localize('FU.CombatHudDraggedPositionHint'),
		scope: 'user',
		config: false,
		type: Object,
		default: getClientSetting(SETTINGS.optionCombatHudDraggedPosition, {}),
	});

	game.settings.register(SYSTEM, SETTINGS.optionCombatHudDockPosition, {
		name: game.i18n.localize('FU.CombatHudDockPosition'),
		hint: game.i18n.localize('FU.CombatHudDockPosition'),
		scope: 'user',
		config: false,
		type: Number,
		default: 0,
		choices: {
			[HUDDockPositions.NONE]: 'FU.COMBATHUD.DOCKS.None',
			[HUDDockPositions.BOTTOM]: 'FU.COMBATHUD.DOCKS.Bottom',
			[HUDDockPositions.TOP]: 'FU.COMBATHUD.DOCKS.Top',
			[HUDDockPositions.LEFT]: 'FU.COMBATHUD.DOCKS.Left',
			[HUDDockPositions.RIGHT]: 'FU.COMBATHUD.DOCKS.Right',
		},
		onChange: (value) => {
			BaseCombatHUD.implementation.update();
		},
	});

	game.settings.register(SYSTEM, SETTINGS.optionCombatHudHideControls, {
		name: game.i18n.localize('FU.CombatHudHideControls'),
		hint: game.i18n.localize('FU.CombatHudHideControlsHint'),
		scope: 'user',
		config: false,
		type: Boolean,
		default: false,
		onChange: () => {
			BaseCombatHUD.implementation.update();
		},
	});

	game.settings.register(SYSTEM, SETTINGS.optionCombatHudAlwaysShow, {
		name: game.i18n.localize('FU.CombatHudAlwaysShow'),
		hint: game.i18n.localize('FU.CombatHudAlwaysShowHint'),
		scope: 'user',
		config: false,
		type: Boolean,
		default: false,
		onChange: () => {
			BaseCombatHUD.implementation.update();
		},
	});

	game.settings.register(SYSTEM, SETTINGS.metaCurrencyFabula, {
		name: 'Count used Fabula Points',
		scope: 'world',
		config: false,
		type: Number,
		range: {
			min: 0,
			step: 1,
		},
		default: 0,
		onChange: () => Hooks.callAll(MetaCurrencyTrackerApplication.HOOK_UPDATE_META_CURRENCY),
	});

	game.settings.register(SYSTEM, SETTINGS.metaCurrencyUltima, {
		name: 'Count used Ultima Points',
		scope: 'world',
		config: false,
		type: Number,
		range: {
			min: 0,
			step: 1,
		},
		default: 0,
		onChange: () => Hooks.callAll(MetaCurrencyTrackerApplication.HOOK_UPDATE_META_CURRENCY),
	});

	game.settings.registerMenu(SYSTEM, 'metaCurrencySettings', {
		name: game.i18n.localize('FU.ConfigMetaCurrencySettings'),
		hint: game.i18n.localize('FU.ConfigMetaCurrencySettingsHint'),
		label: game.i18n.localize('FU.ConfigMetaCurrencySettingsLabel'),
		icon: 'fas fa-chart-line',
		type: createConfigurationApp('FU.ConfigMetaCurrencySettings', [SETTINGS.metaCurrencyBaseExperience, SETTINGS.metaCurrencyKeepExcessFabula, SETTINGS.metaCurrencyAutomation, SETTINGS.metaCurrencyAutomaticallyDistributeExp]),
		restricted: true,
	});

	game.settings.register(SYSTEM, SETTINGS.metaCurrencyAutomation, {
		name: game.i18n.localize('FU.ConfigMetaCurrencyAutomation'),
		hint: game.i18n.localize('FU.ConfigMetaCurrencyAutomationHint'),
		scope: 'world',
		config: false,
		type: Boolean,
		default: true,
	});

	game.settings.register(SYSTEM, SETTINGS.metaCurrencyBaseExperience, {
		name: game.i18n.localize('FU.ConfigMetaCurrencyBaseExperience'),
		hint: game.i18n.localize('FU.ConfigMetaCurrencyBaseExperienceHint'),
		scope: 'world',
		config: false,
		type: Number,
		range: {
			min: 0,
			step: 1,
		},
		default: 5,
	});

	game.settings.register(SYSTEM, SETTINGS.metaCurrencyKeepExcessFabula, {
		name: game.i18n.localize('FU.ConfigMetaCurrencyKeepExcessFabula'),
		hint: game.i18n.localize('FU.ConfigMetaCurrencyKeepExcessFabulaHint'),
		scope: 'world',
		config: false,
		type: Boolean,
		default: false,
	});

	game.settings.register(SYSTEM, SETTINGS.metaCurrencyAutomaticallyDistributeExp, {
		name: game.i18n.localize('FU.ConfigMetaCurrencyAutomaticallyDistributeExp'),
		hint: game.i18n.localize('FU.ConfigMetaCurrencyAutomaticallyDistributeExpHint'),
		scope: 'world',
		config: false,
		type: Boolean,
		default: true,
	});

	game.settings.register(SYSTEM, SETTINGS.optionCombatHudTrackedPCResource1, {
		name: game.i18n.localize('FU.CombatHudTrackedResource1'),
		hint: game.i18n.localize('FU.CombatHudTrackedResource1Hint'),
		scope: 'world',
		config: false,
		type: String,
		choices: FU.combatHudResources,
		default: getWorldSetting('optionCombatHudTrackedResource1', 'hp'),
	});

	game.settings.register(SYSTEM, SETTINGS.optionCombatHudTrackedPCResource2, {
		name: game.i18n.localize('FU.CombatHudTrackedResource2'),
		hint: game.i18n.localize('FU.CombatHudTrackedResource2Hint'),
		scope: 'world',
		config: false,
		type: String,
		choices: FU.combatHudResources,
		default: getWorldSetting('optionCombatHudTrackedResource2', 'mp'),
	});

	game.settings.register(SYSTEM, SETTINGS.optionCombatHudTrackedPCResource3, {
		name: game.i18n.localize('FU.CombatHudTrackedResource3'),
		hint: game.i18n.localize('FU.CombatHudTrackedResource3Hint'),
		scope: 'world',
		config: false,
		type: String,
		choices: FU.combatHudResources,
		default: getWorldSetting('optionCombatHudTrackedResource3', 'ip'),
	});

	game.settings.register(SYSTEM, SETTINGS.optionCombatHudTrackedPCResource4, {
		name: game.i18n.localize('FU.CombatHudTrackedResource4'),
		hint: game.i18n.localize('FU.CombatHudTrackedResource4Hint'),
		scope: 'world',
		config: false,
		type: String,
		choices: FU.combatHudResources,
		default: getWorldSetting('optionCombatHudTrackedResource4', 'none'),
	});

	game.settings.register(SYSTEM, SETTINGS.optionCombatHudTrackedNPCResource1, {
		name: game.i18n.localize('FU.CombatHudTrackedResource1'),
		hint: game.i18n.localize('FU.CombatHudTrackedResource1Hint'),
		scope: 'world',
		config: false,
		type: String,
		choices: FU.combatHudResources,
		default: 'hp',
	});

	game.settings.register(SYSTEM, SETTINGS.optionCombatHudTrackedNPCResource2, {
		name: game.i18n.localize('FU.CombatHudTrackedResource2'),
		hint: game.i18n.localize('FU.CombatHudTrackedResource2Hint'),
		scope: 'world',
		config: false,
		type: String,
		choices: FU.combatHudResources,
		default: 'mp',
	});

	game.settings.register(SYSTEM, SETTINGS.optionCombatHudTrackedNPCResource3, {
		name: game.i18n.localize('FU.CombatHudTrackedResource3'),
		hint: game.i18n.localize('FU.CombatHudTrackedResource3Hint'),
		scope: 'world',
		config: false,
		type: String,
		choices: FU.combatHudResources,
		default: 'none',
	});

	game.settings.register(SYSTEM, SETTINGS.optionCombatHudTrackedNPCResource4, {
		name: game.i18n.localize('FU.CombatHudTrackedResource4'),
		hint: game.i18n.localize('FU.CombatHudTrackedResource4Hint'),
		scope: 'world',
		config: false,
		type: String,
		choices: FU.combatHudResources,
		default: 'none',
	});

	game.settings.register(SYSTEM, SETTINGS.optionCombatHudTheme, {
		name: game.i18n.localize('FU.CombatHudTheme'),
		hint: game.i18n.localize('FU.CombatHudThemeHint'),
		scope: 'world',
		config: false,
		type: String,
		default: 'fu-default',
		choices: FU.combatHudThemes,
		requiresReload: true,
	});

	game.settings.register(SYSTEM, SETTINGS.optionCombatHudTurnIconsActive, {
		name: game.i18n.localize('FU.CombatHudTurnIconsActive'),
		hint: game.i18n.localize('FU.CombatHudTurnIconsActiveHint'),
		scope: 'world',
		config: false,
		type: String,
		default: 'play_circle',
		onChange: () => {
			ui.combat.render(true);
			BaseCombatHUD.implementation.update();
		},
	});

	game.settings.register(SYSTEM, SETTINGS.optionCombatHudTurnIconsOutOfTurns, {
		name: game.i18n.localize('FU.CombatHudTurnIconsOutOfTurns'),
		hint: game.i18n.localize('FU.CombatHudTurnIconsOutOfTurnsHint'),
		scope: 'world',
		config: false,
		type: String,
		default: 'check_circle',
		onChange: () => {
			if (game.combat?.isActive) {
				ui.combat.render(true);
				BaseCombatHUD.implementation.update();
			}
		},
	});

	game.settings.register(SYSTEM, SETTINGS.optionCombatHudTurnIconsTurnsLeftHidden, {
		name: game.i18n.localize('FU.CombatHudTurnIconsTurnsLeftHidden'),
		hint: game.i18n.localize('FU.CombatHudTurnIconsTurnsLeftHiddenHint'),
		scope: 'world',
		config: false,
		type: String,
		default: 'help',
		onChange: () => {
			if (game.combat?.isActive) {
				ui.combat.render(true);
				BaseCombatHUD.implementation.update();
			}
		},
	});

	game.settings.register(SYSTEM, SETTINGS.optionCombatHudShowNPCTurnsLeftMode, {
		name: game.i18n.localize('FU.CombatHudShowNPCTurnsLeftMode'),
		hint: game.i18n.localize('FU.CombatHudShowNPCTurnsLeftModeHint'),
		scope: 'world',
		config: false,
		type: String,
		default: 'only-studied',
		choices: {
			never: game.i18n.localize('FU.CombatHudShowNPCTurnsLeftModeNever'),
			always: game.i18n.localize('FU.CombatHudShowNPCTurnsLeftModeAlways'),
			'only-studied': game.i18n.localize('FU.CombatHudShowNPCTurnsLeftModeOnlyStudied'),
		},
	});

	game.settings.register(SYSTEM, SETTINGS.activeWellsprings, {
		name: game.i18n.localize('FU.ClassFeatureInvocationsWellspring'),
		scope: 'world',
		config: false,
		requiresReload: false,
		type: WellspringDataModel,
		onChange: (newValue) =>
			Hooks.callAll(FUHooks.HOOK_WELLSPRING_CHANGED, [
				{
					scope: 'world',
					wellsprings: newValue,
				},
			]),
	});

	// AUTOMATION
	game.settings.registerMenu(SYSTEM, SETTINGS.automationOptions, {
		name: game.i18n.localize('FU.Automation'),
		label: game.i18n.localize('FU.AutomationOptions'),
		hint: game.i18n.localize('FU.AutomationHint'),
		icon: 'fa fa-wrench',
		type: createConfigurationApp('FU.AutomationOptions', [
			SETTINGS.optionAutomationManageEffects,
			SETTINGS.optionAutomationRuleElements,
			SETTINGS.optionAutomationEffectsReminder,
			SETTINGS.optionAutomationRemoveExpiredEffects,
			SETTINGS.automationApplyDamage,
			SETTINGS.automationSpendResource,
		]),
		restricted: true,
	});

	game.settings.register(SYSTEM, SETTINGS.optionAutomationManageEffects, {
		name: game.i18n.localize('FU.AutomationManageEffects'),
		hint: game.i18n.localize('FU.AutomationManageEffectsHint'),
		scope: 'world',
		config: false,
		type: Boolean,
		default: true,
	});

	game.settings.register(SYSTEM, SETTINGS.optionAutomationRuleElements, {
		name: game.i18n.localize('FU.AutomationRuleElements'),
		hint: game.i18n.localize('FU.AutomationRuleElementsHint'),
		scope: 'world',
		config: false,
		type: Boolean,
		default: true,
	});

	game.settings.register(SYSTEM, SETTINGS.optionAutomationEffectsReminder, {
		name: game.i18n.localize('FU.AutomationEffectsReminder'),
		hint: game.i18n.localize('FU.AutomationEffectsReminderHint'),
		scope: 'world',
		config: false,
		type: Boolean,
		default: true,
	});

	game.settings.register(SYSTEM, SETTINGS.optionAutomationRemoveExpiredEffects, {
		name: game.i18n.localize('FU.AutomationRemoveExpiredEffects'),
		hint: game.i18n.localize('FU.AutomationRemoveExpiredEffectsHint'),
		scope: 'world',
		config: false,
		type: Boolean,
		default: false,
	});

	game.settings.register(SYSTEM, SETTINGS.automationApplyDamage, {
		name: game.i18n.localize('FU.AutomationApplyDamage'),
		hint: game.i18n.localize('FU.AutomationApplyDamageHint'),
		scope: 'world',
		config: false,
		type: Boolean,
		default: false,
	});

	game.settings.register(SYSTEM, SETTINGS.automationSpendResource, {
		name: game.i18n.localize('FU.AutomationSpendResource'),
		hint: game.i18n.localize('FU.AutomationSpendResourceHint'),
		scope: 'world',
		config: false,
		type: Boolean,
		default: false,
	});

	// HOMEBREW
	game.settings.registerMenu(SYSTEM, SETTINGS.homebrewOptions, {
		name: game.i18n.localize('FU.Homebrew'),
		label: game.i18n.localize('FU.HomebrewOptions'),
		hint: game.i18n.localize('FU.HomebrewHint'),
		icon: 'fa fa-coffee',
		type: createConfigurationApp('FU.HomebrewOptions', [SETTINGS.optionRenameCurrency, SETTINGS.optionBondMaxLength, SETTINGS.affinityResistance, SETTINGS.affinityVulnerability, SETTINGS.opportunities, SETTINGS.optionCrisisMultiplier]),
		restricted: true,
	});

	game.settings.register(SYSTEM, SETTINGS.optionRenameCurrency, {
		name: game.i18n.localize('FU.RenameCurrency'),
		hint: game.i18n.localize('FU.RenameCurrencyHint'),
		scope: 'world',
		config: false,
		type: String,
		default: 'Zenit',
	});

	game.settings.register(SYSTEM, SETTINGS.optionBondMaxLength, {
		name: game.i18n.localize('FU.BondMax'),
		hint: game.i18n.localize('FU.BondMaxHint'),
		scope: 'world',
		config: false,
		type: Number,
		default: 6,
		requiresReload: true,
	});

	game.settings.register(SYSTEM, SETTINGS.affinityResistance, {
		name: game.i18n.localize('FU.AffinityResistance'),
		hint: game.i18n.localize('FU.AffinityResistanceHint'),
		scope: 'world',
		config: false,
		type: Number,
		default: 0.5,
		range: {
			min: 0.5,
			step: 0.05,
			max: 1,
		},
		requiresReload: true,
	});

	game.settings.register(SYSTEM, SETTINGS.affinityVulnerability, {
		name: 'FU.AffinityVulnerable',
		hint: 'FU.AffinityVulnerableHint',
		scope: 'world',
		config: false,
		type: Number,
		default: 2,
		range: {
			min: 1,
			step: 0.05,
			max: 2,
		},
		requiresReload: true,
	});

	game.settings.register(SYSTEM, SETTINGS.opportunities, {
		name: 'FU.Opportunities',
		hint: 'FU.OpportunitiesHint',
		scope: 'world',
		config: false,
		type: new fields.ForeignDocumentField(RollTable, {
			nullable: true,
			blank: true,
			idOnly: true,
		}),
	});

	game.settings.register(SYSTEM, SETTINGS.optionCrisisMultiplier, {
		name: 'FU.CrisisMultiplier',
		hint: 'FU.CrisisMultiplierHint',
		scope: 'world',
		config: false,
		type: Number,
		default: 0.5,
		requiresReload: false,
		range: {
			min: 0,
			max: 1,
			step: 0.05,
		},
	});

	game.settings.register(SYSTEM, SETTINGS.optionEnableDragRulerGridless, {
		name: 'FU.DragRulerSettingsEnableGridlessLabel',
		hint: 'FU.DragRulerSettingsEnableGridlessHint',
		scope: 'world',
		config: true,
		type: Boolean,
		default: false,
		requiresReload: false,
	});

	game.settings.register(SYSTEM, SETTINGS.optionEnableDragRulerGridded, {
		name: 'FU.DragRulerSettingsEnableGriddedLabel',
		hint: 'FU.DragRulerSettingsEnableGriddedHint',
		scope: 'world',
		config: true,
		type: Boolean,
		default: true,
		requiresReload: false,
	});

	game.settings.register(SYSTEM, SETTINGS.optionCompendiumBrowserPacks, {
		name: game.i18n.localize('FU.CompendiumBrowser'),
		hint: game.i18n.localize('FU.CompendiumBrowserPacksHint'),
		scope: 'world',
		config: true,
		type: String,
		requiresReload: true,
		default: 'all',
		choices: FU.compendiumBrowserPacks,
	});

	game.settings.register(SYSTEM, SETTINGS.groupCheckAutomaticPrompt, {
		name: game.i18n.localize('FU.SettingGroupCheckAutomaticPrompt'),
		hint: game.i18n.localize('FU.SettingGroupCheckAutomaticPromptHint'),
		scope: 'user',
		config: true,
		type: Boolean,
		requiresReload: false,
		default: false,
	});

	game.settings.register(SYSTEM, SETTINGS.initiativeCheckAutomaticPrompt, {
		name: game.i18n.localize('FU.SettingInitiativeCheckAutomaticPrompt'),
		hint: game.i18n.localize('FU.SettingInitiativeCheckAutomaticPromptHint'),
		scope: 'user',
		config: true,
		type: Boolean,
		requiresReload: false,
		default: true,
	});
};

/**
 * @param {string} name
 * @param {string[]} settings
 * @return {typeof SettingsConfigurationApp}
 * @remarks Expects the settings to be various settings to be already registered, but hidden.
 */
function createConfigurationApp(name, settings, headerText = '') {
	return class ConfigApp extends SettingsConfigurationApp {
		static DEFAULT_OPTIONS = {
			window: { title: name },
		};

		async _prepareContext(options) {
			const context = await super._prepareContext(options);
			context.headerText = headerText;
			return context;
		}

		constructor() {
			super(settings);
		}
	};
}

export function createMenuTool(key) {
	const menuSetting = game.settings.menus.get(key);
	if (!menuSetting) return;

	return {
		id: menuSetting.key,
		label: menuSetting.label,
		icon: menuSetting.icon,
		tooltip: menuSetting.hint,
		click: () => {
			new menuSetting.type().render({ force: true });
		},
	};
}

Hooks.on(FUHooks.GET_SIDEBAR_TOOLS, (tools) => {
	tools.push({
		id: 'settings',
		label: 'FU.Settings',
		tools: [createMenuTool(`${SYSTEM}.${SETTINGS.sheetOptions}`), createMenuTool(`${SYSTEM}.myOptionalRules`), createMenuTool(`${SYSTEM}.combatHudSettings`)],
	});
});
