import { SYSTEM } from '../../helpers/config.mjs';
import { SystemControls } from '../../helpers/system-controls.mjs';
import { FUHooks } from '../../hooks.mjs';
import { SETTINGS } from '../../settings.js';
import { BaseCombatHUD, HUDDockPositions } from './base-combat-hud.mjs';

Hooks.once(FUHooks.GET_SIDEBAR_TOOLS, (tools) => {
	tools.push({
		id: 'combathud',
		label: 'FU.CombatHudSidebarTitle',
		icon: 'fa-solid fa-book',
		tools: {
			enableHud: {
				label: 'FU.CombatHudEnableButtonTitle',
				icon: 'ra ra-crossed-swords',
				condition: () => !game.settings.get(SYSTEM, SETTINGS.optionEnableCombatHud),
				click: async () => {
					await game.settings.set(SYSTEM, SETTINGS.optionEnableCombatHud, true);
				},
			},
			hideHud: {
				label: 'FU.CombatHudHideButtonTitle',
				icon: 'fa-solid fa-eye-slash',
				condition: () => game.settings.get(SYSTEM, SETTINGS.optionEnableCombatHud) && !game.settings.get(SYSTEM, SETTINGS.optionCombatHudMinimized),
				click: async () => {
					await game.settings.set(SYSTEM, SETTINGS.optionCombatHudMinimized, true);
				},
			},
			showHud: {
				label: 'FU.CombatHudShowButtonTitle',
				icon: 'fa-solid fa-eye',
				condition: () => game.settings.get(SYSTEM, SETTINGS.optionEnableCombatHud) && game.settings.get(SYSTEM, SETTINGS.optionCombatHudMinimized),
				click: async () => {
					await game.settings.set(SYSTEM, SETTINGS.optionCombatHudMinimized, false);
				},
			},
			savePos: {
				label: 'FU.CombatHudSaveButtonTitle',
				icon: 'fa-solid fa-lock',
				condition: () => game.settings.get(SYSTEM, SETTINGS.optionEnableCombatHud),
				click: () => {
					const isSaved = game.settings.get(SYSTEM, SETTINGS.optionCombatHudSaved);
					game.settings.set(SYSTEM, SETTINGS.optionCombatHudSaved, !isSaved);
				},
			},
			refreshHud: {
				label: 'FU.CombatHudResetButtonTitle',
				tooltip: 'FU.CombatHudResetButtonTooltip',
				icon: 'fa-solid fa-undo',
				condition: () => game.settings.get(SYSTEM, SETTINGS.optionEnableCombatHud),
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

// Foundry seems to take its sweet time callin this hook (and the _onClose lifecycle stuff)
// when closing a detached window.  Would be nice to, you know, not take a couple of
// seconds to respond to it closing.
Hooks.on('closeDetachedWindow', (id, window) => {
	// Re-render if detached window is closed.
	if (window.id === BaseCombatHUD.instance.id) {
		BaseCombatHUD.instance.render({ force: true });
	}
});

Hooks.on('collapseSidebar', (sidebar, collapsed) => {
	if (BaseCombatHUD.instance.dockPosition !== HUDDockPositions.NONE) BaseCombatHUD.update();
});

Hooks.on(SystemControls.HOOK_GET_SYSTEM_TOOLS, (tools) => {
	tools.push({
		name: 'FU.CombatHudShowButtonTitle',
		icon: 'ra ra-crossed-swords',
		sort: 1000,
		visible: () => game.settings.get(SYSTEM, SETTINGS.optionEnableCombatHud) && game.settings.get(SYSTEM, SETTINGS.optionCombatHudMinimized),
		onClick: () => {
			game.settings.set(SYSTEM, SETTINGS.optionCombatHudMinimized, false);
		},
	});
});
