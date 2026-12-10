import FUApplication from '../ui/application.mjs';
import { FU, SYSTEM } from '../helpers/config.mjs';
import { SAFE_FORCED_SETTINGS, SETTINGS } from '../settings.js';
import { systemTemplatePath } from '../helpers/system-utils.mjs';
import { Flags } from '../helpers/flags.mjs';
import { BaseCombatHUD } from '../ui/combat-hud/base-combat-hud.mjs';
import FoundryUtils from '../helpers/foundry-utils.mjs';
import { MESSAGES } from '../socket.mjs';

export class CombatHudSettings extends FUApplication {
	/** @type ApplicationConfiguration */
	static DEFAULT_OPTIONS = {
		classes: ['projectfu', 'combat-hud-config-app', 'sheet', 'backgroundstyle'],
		window: {
			title: 'FU.CombatHudSettings',
			icon: 'ra ra-crossed-swords',
		},
		id: 'combat-hud-settings',
		position: {
			width: 600,
		},
		form: {
			closeOnSubmit: true,
			submitOnChange: false,
			handler: CombatHudSettings.#save,
		},
		actions: {
			resetPosition: CombatHudSettings.ResetPosition,
			openUserConfig: CombatHudSettings.OpenUserConfig,
			enableHudForOthers: CombatHudSettings.EnableForOthers,
			pushSettingsToOthers: CombatHudSettings.PushSettingsToOthers,
		},
	};

	/** @type {Record<string, HandlebarsTemplatePart>} */
	static PARTS = {
		tabs: {
			template: systemTemplatePath('app/settings/combat-hud/combat-hud-tabs'),
		},
		basics: {
			template: systemTemplatePath('app/settings/combat-hud/combat-hud-basics'),
		},
		appearance: {
			template: systemTemplatePath('app/settings/combat-hud/combat-hud-appearance'),
		},
		trackedResources: {
			template: systemTemplatePath('app/settings/combat-hud/combat-hud-resources'),
			templates: [systemTemplatePath('app/settings/combat-hud/combat-hud-resources-actor')],
		},

		buttons: {
			template: systemTemplatePath('app/settings/combat-hud/combat-hud-buttons'),
		},
	};

	static TABS = {
		primary: {
			tabs: [
				{
					id: 'basics',
					label: 'FU.COMBATHUD.TABS.Basics',
					class: ['button-style'],
				},
				{
					id: 'appearance',
					label: 'FU.COMBATHUD.TABS.Appearance',
				},
				{
					id: 'trackedResources',
					label: 'FU.COMBATHUD.TABS.TrackedResources',
				},
			],

			initial: 'basics',
		},
	};

	/**
	 * @this {CombatHudSettings}
	 */
	static OpenUserConfig() {
		game.user.sheet.render({ force: true });
		Hooks.once('closeUserConfig', () => {
			this.render();
		});
	}

	/** @this {CombatHudSettings} */
	static async PushSettingsToOthers() {
		const userIds =
			(
				await foundry.applications.api.Dialog.input({
					classes: ['projectfu', 'combat-hud-config-app', 'sheet', 'backgroundstyle', 'settings-config-app'],
					window: {
						title: 'FU.CombatHudPushSettingsToOthers',
					},
					content: await FoundryUtils.renderTemplate('dialog/dialog-select-users', {
						message: 'FU.CombatHudPushSettingsToOthersMessage',
						users: game.users.contents.filter((user) => user !== game.user),
					}),
				})
			)?.users?.filter((val) => !!val) ?? [];

		if (!userIds.length) return;

		const formData = new foundry.applications.ux.FormDataExtended(this.element);
		const settings = Object.fromEntries(Object.values(SAFE_FORCED_SETTINGS).map((key) => [key, formData.object[key]]));

		await Promise.all(userIds.map((id) => this._pushSettings(id, settings)));

		const userNames = userIds.map((id) => game.users.get(id)?.name).filter((item) => !!item);
		ui.notifications.info(game.i18n.localize('FU.CombatHudSettingsPushed', { users: userNames.join(', ') }));
	}

	/** @this {CombatHudSettings} */
	static async EnableForOthers() {
		const userIds =
			(
				await foundry.applications.api.Dialog.input({
					classes: ['projectfu', 'combat-hud-config-app', 'sheet', 'backgroundstyle', 'settings-config-app'],
					window: {
						title: 'FU.CombatHudEnableButtonTitle',
					},
					content: await FoundryUtils.renderTemplate('dialog/dialog-select-users', {
						message: 'FU.CombatHudEnableOthersDialogMessage',
						users: game.users.contents.filter((user) => user !== game.user),
					}),
				})
			)?.users?.filter((val) => !!val) ?? [];

		if (!userIds.length) return;

		await Promise.all(userIds.map((id) => this._pushSettings(id, { [SETTINGS.optionEnableCombatHud]: true })));
		const userNames = userIds.map((id) => game.users.get(id)?.name).filter((item) => !!item);
		ui.notifications.info(game.i18n.localize('FU.CombatHudSettingsPushed', { users: userNames.join(', ') }));
	}

	static async ResetPosition() {
		await game.settings.set(SYSTEM, SETTINGS.optionCombatHudDraggedPosition, { x: 0, y: 0 });
		if (ui.combatHud) await ui.combatHud.render();
	}

	async _onRender(context, options) {
		this.element.querySelectorAll('.mats-icon-picker').forEach((el) =>
			el.addEventListener('change', (event) => {
				event.preventDefault();
				el.parentNode.querySelector('.mats-o').textContent = el.value;
			}),
		);
	}

	/**
	 *
	 * @param {string} userId
	 * @param {object} settings
	 */
	async _pushSettings(userId, settings) {
		const user = game.users.get(userId);

		if (!user?.testUserPermission(game.user, 'OWNER')) throw new Error('Permission denied');

		// Enforce only those settings marked as "safe" are set
		const safeSettings = Object.fromEntries(
			Object.keys(settings)
				.filter((key) => key in SAFE_FORCED_SETTINGS)
				.map((key) => [key, settings[key]]),
		);
		if (!Object.keys(safeSettings)) return;

		if (user.active) game.projectfu.socket.executeAsUser(MESSAGES.ForceHUDSettings, userId, safeSettings);
		else await user.setFlag(Flags.Scope, Flags.User.ForceCombatHudSettings, foundry.data.operators.ForcedReplacement.create(safeSettings));
	}

	async _preparePartContext(partId, ctx, options) {
		const context = await super._preparePartContext(partId, ctx, options);
		if (partId in context.tabs) context.tab = context.tabs[partId];
		return context;
	}

	_getLocalizedResource(resource) {
		const localizationString = FU.combatHudResources[resource];
		if (localizationString) return game.i18n.localize(localizationString);
		return resource;
	}

	async _prepareContext(options) {
		const context = await super._prepareContext(options);
		Object.assign(context, this.getData());

		context.tabs = this._prepareTabs('primary');

		context.hasCharacter = !!game.user.character;
		context.userCharacter = game.user.character;

		const trackedResources = game.user.character?.getFlag(Flags.Scope, Flags.Actor.combatHud.trackedResources) ?? ['default', 'default', 'default', 'default'];

		for (let i = 0; i < 4; i++) {
			context[`trackedActorResource${i + 1}`] = trackedResources[i] ?? 'default';
			context[`trackedActorResources${i + 1}`] = {
				default: game.i18n.format('FU.CombatHudTrackedActorResourceUseDefault', { value: this._getLocalizedResource(game.settings.get(SYSTEM, SETTINGS[`optionCombatHudTrackedPCResource${i + 1}`])) }),
				...FU.combatHudResources,
			};
		}

		return context;
	}

	getData() {
		const materialSymbolsLabel = game.i18n.localize('FU.CombatHudTurnIconsGoogleMaterialSymbolsLabel');
		const materialSymbolsLink = `<a href="https://fonts.google.com/icons" target="_blank">${materialSymbolsLabel}</a>`;
		return {
			optionEnableCombatHud: game.settings.get(SYSTEM, SETTINGS.optionEnableCombatHud),
			optionCombatHudOpacity: game.settings.get(SYSTEM, SETTINGS.optionCombatHudOpacity),
			optionCombatHudWidth: game.settings.get(SYSTEM, SETTINGS.optionCombatHudWidth),
			optionCombatHudPositionButton: game.settings.get(SYSTEM, SETTINGS.optionCombatHudPositionButton),
			optionCombatHudPositionButtonOptions: {
				bottom: 'FU.CombatHudPositionBottom',
				top: 'FU.CombatHudPositionTop',
			},
			optionCombatHudPosition: game.settings.get(SYSTEM, SETTINGS.optionCombatHudPosition),
			optionCombatHudPositionOptions: { bottom: 'FU.CombatHudPositionBottom', top: 'FU.CombatHudPositionTop' },
			optionCombatHudPortrait: game.settings.get(SYSTEM, SETTINGS.optionCombatHudPortrait),
			optionCombatHudPortraitOptions: { actor: 'FU.CombatHudPortraitActor', token: 'FU.CombatHudPortraitToken' },
			optionCombatHudShowEffects: game.settings.get(SYSTEM, SETTINGS.optionCombatHudShowEffects),
			optionCombatHudEffectsMarqueeDuration: game.settings.get(SYSTEM, SETTINGS.optionCombatHudEffectsMarqueeDuration),
			optionCombatHudEffectsMarqueeMode: game.settings.get(SYSTEM, SETTINGS.optionCombatHudEffectsMarqueeMode),
			optionCombatHudEffectsMarqueeModeOptions: {
				normal: 'FU.CombatHudEffectsMarqueeModeNormal',
				alternate: 'FU.CombatHudEffectsMarqueeModeAlternate',
			},
			optionCombatHudReordering: game.settings.get(SYSTEM, SETTINGS.optionCombatHudReordering),
			optionCombatHudShowOrderNumbers: game.settings.get(SYSTEM, SETTINGS.optionCombatHudShowOrderNumbers),
			isGM: game.user.isGM,
			optionCombatHudTrackedPCResource1: game.settings.get(SYSTEM, SETTINGS.optionCombatHudTrackedPCResource1),
			optionCombatHudTrackedPCResource2: game.settings.get(SYSTEM, SETTINGS.optionCombatHudTrackedPCResource2),
			optionCombatHudTrackedPCResource3: game.settings.get(SYSTEM, SETTINGS.optionCombatHudTrackedPCResource3),
			optionCombatHudTrackedPCResource4: game.settings.get(SYSTEM, SETTINGS.optionCombatHudTrackedPCResource4),
			optionCombatHudTrackedNPCResource1: game.settings.get(SYSTEM, SETTINGS.optionCombatHudTrackedNPCResource1),
			optionCombatHudTrackedNPCResource2: game.settings.get(SYSTEM, SETTINGS.optionCombatHudTrackedNPCResource2),
			optionCombatHudTrackedNPCResource3: game.settings.get(SYSTEM, SETTINGS.optionCombatHudTrackedNPCResource3),
			optionCombatHudTrackedNPCResource4: game.settings.get(SYSTEM, SETTINGS.optionCombatHudTrackedNPCResource4),
			optionCombatHudTurnIconsActive: game.settings.get(SYSTEM, SETTINGS.optionCombatHudTurnIconsActive),
			optionCombatHudTurnIconsOutOfTurns: game.settings.get(SYSTEM, SETTINGS.optionCombatHudTurnIconsOutOfTurns),
			optionCombatHudTurnIconsTurnsLeftHidden: game.settings.get(SYSTEM, SETTINGS.optionCombatHudTurnIconsTurnsLeftHidden),
			trackedResources: FU.combatHudResources,
			optionCombatHudTheme: game.settings.get(SYSTEM, SETTINGS.optionCombatHudTheme),
			optionCombatHudThemeOptions: FU.combatHudThemes,
			optionCombatHudShowNPCTurnsLeftMode: game.settings.get(SYSTEM, SETTINGS.optionCombatHudShowNPCTurnsLeftMode),
			optionCombatHudShowNPCTurnsLeftModeOptions: {
				never: 'FU.CombatHudShowNPCTurnsLeftModeNever',
				always: 'FU.CombatHudShowNPCTurnsLeftModeAlways',
				'only-studied': 'FU.CombatHudShowNPCTurnsLeftModeOnlyStudied',
			},
			combatHudTurnIconsHint: new Handlebars.SafeString(game.i18n.format('FU.CombatHudTurnIconsHint', { materialSymbolsLink: materialSymbolsLink })),
			optionCombatHudShowNPCResourcesMode: game.settings.get(SYSTEM, SETTINGS.optionCombatHudShowNPCResourcesMode),
			optionCombatHudShowNPCResourcesModeOptions: {
				never: 'FU.CombatHudShowNPCResourcesModeNever',
				always: 'FU.CombatHudShowNPCResourcesModeAlways',
				'only-gm': 'FU.CombatHudShowNPCResourcesModeOnlyGM',
				'only-studied': 'FU.CombatHudShowNPCResourcesModeOnlyStudied',
			},
			optionCombatHudDockPosition: game.settings.get(SYSTEM, SETTINGS.optionCombatHudDockPosition),
			optionCombatHudDockPositionOptions: game.settings.settings.get(`${SYSTEM}.${SETTINGS.optionCombatHudDockPosition}`)?.choices ?? {},
			optionCombatHudHideControls: game.settings.get(SYSTEM, SETTINGS.optionCombatHudHideControls),
			optionCombatHudCompact: game.settings.get(SYSTEM, SETTINGS.optionCombatHudCompact),
		};
	}

	static #simpleSet(key, data) {
		return game.settings.set(SYSTEM, SETTINGS[key], data[key]);
	}

	static async #save(event, form, formData) {
		/** @type {Promise[]} */
		const settingPromises = [];

		if (game.user.isGM) {
			settingPromises.push(
				...[
					SETTINGS.optionEnableCombatHud,
					SETTINGS.optionCombatHudOpacity,
					SETTINGS.optionCombatHudWidth,
					SETTINGS.optionCombatHudPositionButton,
					SETTINGS.optionCombatHudPosition,
					SETTINGS.optionCombatHudPortrait,
					SETTINGS.optionCombatHudShowEffects,
					SETTINGS.optionCombatHudEffectsMarqueeDuration,
					SETTINGS.optionCombatHudEffectsMarqueeMode,
					SETTINGS.optionCombatHudReordering,
					SETTINGS.optionCombatHudShowOrderNumbers,

					SETTINGS.optionCombatHudTrackedPCResource1,
					SETTINGS.optionCombatHudTrackedPCResource2,
					SETTINGS.optionCombatHudTrackedPCResource3,
					SETTINGS.optionCombatHudTrackedPCResource4,
					SETTINGS.optionCombatHudTrackedNPCResource1,
					SETTINGS.optionCombatHudTrackedNPCResource2,
					SETTINGS.optionCombatHudTrackedNPCResource3,
					SETTINGS.optionCombatHudTrackedNPCResource4,

					SETTINGS.optionCombatHudTheme,
					SETTINGS.optionCombatHudShowNPCTurnsLeftMode,
					SETTINGS.optionCombatHudTurnIconsActive,
					SETTINGS.optionCombatHudTurnIconsOutOfTurns,
					SETTINGS.optionCombatHudTurnIconsTurnsLeftHidden,
					SETTINGS.optionCombatHudShowNPCResourcesMode,

					SETTINGS.optionCombatHudDockPosition,
					SETTINGS.optionCombatHudHideControls,
					SETTINGS.optionCombatHudCompact,
				].map((setting) => CombatHudSettings.#simpleSet(setting, formData.object)),
			);
		} else {
			const { trackedActorResource1, trackedActorResource2, trackedActorResource3, trackedActorResource4 } = formData.object;

			settingPromises.push(
				[
					SETTINGS.optionEnableCombatHud,
					SETTINGS.optionCombatHudOpacity,
					SETTINGS.optionCombatHudWidth,
					SETTINGS.optionCombatHudPositionButton,
					SETTINGS.optionCombatHudPosition,
					SETTINGS.optionCombatHudPortrait,
					SETTINGS.optionCombatHudShowEffects,
					SETTINGS.optionCombatHudEffectsMarqueeDuration,
					SETTINGS.optionCombatHudEffectsMarqueeMode,
					SETTINGS.optionCombatHudShowOrderNumbers,
					SETTINGS.optionCombatHudDockPosition,
					SETTINGS.optionCombatHudHideControls,
					SETTINGS.optionCombatHudCompact,
				].map((setting) => CombatHudSettings.#simpleSet(setting, formData.object)),
			);

			if (game.user.character) {
				settingPromises.push(game.user.character.setFlag(Flags.Scope, Flags.Actor.combatHud.trackedResources, [trackedActorResource1, trackedActorResource2, trackedActorResource3, trackedActorResource4]));
			}
		}

		await Promise.all(settingPromises);
		await BaseCombatHUD.update();
	}
}

async function setSettings(settings) {
	await Promise.all(
		Object.keys(settings)
			.filter((key) => key in SAFE_FORCED_SETTINGS)
			.map((key) => game.settings.set(SYSTEM, SETTINGS[key], settings[key])),
	);
	ui.notifications.info(game.i18n.localize('FU.CombatHudPushedSettingsApplied'));
}

Hooks.once('ready', () => {
	game.projectfu.socket.register(MESSAGES.ForceHUDSettings, (settings) => {
		setSettings(settings);
	});

	if (game.user.getFlag(Flags.Scope, Flags.User.ForceCombatHudSettings)) {
		setSettings(game.user.getFlag(Flags.Scope, Flags.User.ForceCombatHudSettings));
		game.user.unsetFlag(Flags.Scope, Flags.User.ForceCombatHudSettings);
	}
});
