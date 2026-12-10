import { systemTemplatePath } from '../../helpers/system-utils.mjs';
import { BaseCombatHUD } from './base-combat-hud.mjs';

export class RetroCombatHUD extends BaseCombatHUD {
	static DEFAULT_OPTIONS = {
		...super.DEFAULT_OPTIONS,
		classes: [...super.DEFAULT_OPTIONS.classes, 'combat-hud-retro'],
	};

	static PARTS = {
		topHeader: super.PARTS.topHeader,
		hud: {
			template: systemTemplatePath(`ui/combat-hud/combat-hud-default`),
			templates: [
				systemTemplatePath(`ui/combat-hud/retro/npcs`),
				systemTemplatePath(`ui/combat-hud/retro/characters`),
				systemTemplatePath(`ui/combat-hud/combat-hud-portrait`),
				systemTemplatePath(`ui/combat-hud/retro/bar`),
				systemTemplatePath(`ui/combat-hud/retro/combatant`),
			],
		},
		bottomHeader: super.PARTS.bottomHeader,
	};

	get _elementClass() {
		return 'combat-hud-retro';
	}

	_getResourcePartial(resource) {
		if (resource === 'none') return null;

		return systemTemplatePath(`ui/combat-hud/retro/bar`);
	}
}

BaseCombatHUD.RegisterCombatHUDClass({
	id: 'fu-default',
	cls: RetroCombatHUD,
	get name() {
		return CONFIG?.FU?.combatHudThemes['fu-default'];
	},
});
