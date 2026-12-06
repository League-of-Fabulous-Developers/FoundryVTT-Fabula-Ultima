import { SYSTEM } from '../../helpers/config.mjs';
import { FUHooks } from '../../hooks.mjs';
import { SETTINGS } from '../../settings.js';
import { BaseCombatHUD } from './base-combat-hud.mjs';

Hooks.once(FUHooks.GET_SIDEBAR_TOOLS, (tools) => {
	tools.push({
		id: 'combathud',
		label: 'FU.ExperimentalCombatHudSettings',
		icon: 'fa-solid fa-book',
		tools: {
			enableHud: {
				label: 'FU.CombatHudEnableButtonTitle',
				icon: 'ra ra-crossed-swords',
				condition: () => !game.settings.get(SYSTEM, SETTINGS.experimentalCombatHud),
				click: async () => {
					await game.settings.set(SYSTEM, SETTINGS.experimentalCombatHud, true);
				},
			},
			hideHud: {
				label: 'FU.CombatHudHideButtonTitle',
				icon: 'fa-solid fa-eye-slash',
				condition: () => game.settings.get(SYSTEM, SETTINGS.experimentalCombatHud) && !game.settings.get(SYSTEM, SETTINGS.optionCombatHudMinimized),
				click: async () => {
					await game.settings.set(SYSTEM, SETTINGS.optionCombatHudMinimized, true);
				},
			},
			showHud: {
				label: 'FU.CombatHudShowButtonTitle',
				icon: 'fa-solid fa-eye',
				condition: () => game.settings.get(SYSTEM, SETTINGS.experimentalCombatHud) && game.settings.get(SYSTEM, SETTINGS.optionCombatHudMinimized),
				click: async () => {
					await game.settings.set(SYSTEM, SETTINGS.optionCombatHudMinimized, false);
				},
			},
			savePos: {
				label: 'FU.CombatHudSaveButtonTitle',
				icon: 'fa-solid fa-lock',
				condition: () => game.settings.get(SYSTEM, SETTINGS.experimentalCombatHud),
				click: () => {
					const isSaved = game.settings.get(SYSTEM, SETTINGS.optionCombatHudSaved);
					game.settings.set(SYSTEM, SETTINGS.optionCombatHudSaved, !isSaved);
				},
			},
			refreshHud: {
				label: 'FU.CombatHudResetButtonTitle',
				tooltip: 'FU.CombatHudResetButtonTooltip',
				icon: 'fa-solid fa-undo',
				condition: () => game.settings.get(SYSTEM, SETTINGS.experimentalCombatHud),
				click: () => {
					BaseCombatHUD.update();
				},
			},
		},
	});
});

Hooks.on('renderCombatTracker', (app, element) => {
	BaseCombatHUD.update();
});

Hooks.on('initializeCombatConfiguration', (config) => {
	console.log('Combat HUD:', config);
});
