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
				systemTemplatePath(`ui/combat-hud/retro/combatant-full`),
				systemTemplatePath(`ui/combat-hud/retro/combatant-compact`),
				systemTemplatePath(`ui/combat-hud/retro/bar-compact`),
				systemTemplatePath(`ui/combat-hud/retro/bar-full`),
				systemTemplatePath(`ui/combat-hud/retro/combatant-effects`),
				systemTemplatePath(`ui/combat-hud/retro/static-resource`),
			],
		},
		bottomHeader: super.PARTS.bottomHeader,
	};

	get _elementClass() {
		return 'combat-hud-retro';
	}

	/** @inheritdoc */
	_getResourcePartial(combatant, resource) {
		if (resource === 'none') return null;

		const res = this._getCombatantResource(combatant, resource);
		if (!res) return;

		if (res.max) return systemTemplatePath(`ui/combat-hud/retro/bar`);
		else return systemTemplatePath(`ui/combat-hud/retro/static-resource`);
	}

	async _prepareContext(options = {}) {
		const context = await super._prepareContext(options);

		// Special handling for FC / Diabolist companions
		this._spliceCompanionContext(context);

		return context;
	}
}

BaseCombatHUD.RegisterCombatHUDClass({
	id: 'fu-default',
	cls: RetroCombatHUD,
	get name() {
		return CONFIG?.FU?.combatHudThemes['fu-default'];
	},
});
