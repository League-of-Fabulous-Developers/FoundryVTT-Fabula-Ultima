import { FU } from '../helpers/config.mjs';
import FoundryUtils from '../helpers/foundry-utils.mjs';
import { StringUtils } from '../helpers/string-utils.mjs';
import { Effects } from '../pipelines/effects.mjs';
import { DamageTraits, DamageApplicationTraits } from '../pipelines/traits.mjs';

/**
 * @typedef DamageCustomizerResult
 * @property {DamageData} damage The customized damage data.
 * @property {String[]} traits Additional traits to apply to the damage.
 */

/**
 * @description Displays a dialog to customize damage. Used by both chat card damage and inline damage.
 */
export class DamageCustomizer {
	/**
	 * @param {DamageData} damageData
	 * @param {FUItem} [item]
	 * @param {Object} [options]
	 * @param {FUActor[]} [options.targets] The targets the damage will be applied to, if any.
	 * @returns {Promise<DamageCustomizerResult|null>} The customized damage, or null if the user canceled the dialog.
	 * @remarks Will modify the given damage data.
	 */
	static async open(damageData, item, { targets = [] } = {}) {
		const context = {
			item: item,
			damage: damageData,
			targets: targets,
			/** @type FormSelectOption[] **/
			types: FoundryUtils.generateConfigIconOptions(Object.keys(FU.damageTypes), FU.damageTypes, FU.affIcon),
			/** @type DamageType **/
			initialType: damageData.type,
			/** @type DamageType **/
			selectedType: damageData.type,
			/** @type {number} **/
			multiplier: 1,
			/** @type {number} **/
			flatBonus: 0,
			/** @type {null|'resistance'|'vulnerability'} **/
			treatAs: null,
			effectIcons: await Promise.all(
				damageData.rawModifiers.map(async (m) => {
					if (m.effect) {
						const effectData = await Effects.getEffectData(m.effect);
						if (effectData) {
							return effectData.img;
						}
					}
					return '';
				}),
			),
		};

		const result = await foundry.applications.api.DialogV2.input({
			window: {
				title: game.i18n.localize('FU.DamageCustomizer'),
				icon: 'fas fa-heartbeat',
			},
			position: {
				width: 600,
			},
			actions: {
				/** @param {Event} event
				 *  @param {HTMLElement} target **/
				selectType: (event, target) => {
					const button = event.target.closest('[data-value]');
					if (!button) return false;
					const value = button.dataset.value;
					const fieldset = button.closest('fieldset');
					const option = fieldset.querySelector("input[name='damageType']");
					if (option) {
						option.value = value;
					}
					fieldset.querySelectorAll('button[data-value]').forEach((other) => {
						other.classList.remove('selected');
					});
					button.classList.add('selected');
					context.selectedType = value;
					return false;
				},
			},
			classes: ['projectfu', 'backgroundstyle', 'fu-dialog'],
			content: await FoundryUtils.renderTemplate('dialog/dialog-damage-customizer', {
				FU,
				context: context,
			}),
			rejectClose: false,
			ok: {
				icon: "<i class='fas fa-check'></i>",
				label: 'FU.Confirm',
			},
			/** @param {Event} event
			 *  @param {HTMLElement} dialog **/
			render: (event, dialog) => {
				const customDamageBonusInput = dialog.element.querySelector('#customDamage');
				const hrInput = dialog.element.querySelector('#hr');

				// Update type options accordingly
				const typeButtons = dialog.element.querySelectorAll('.fu-dialog__icon-option[data-value]');
				function updateTypeOptions() {
					/** @type Set<DamageType> **/
					let available = context.damage.getAvailableTypes();

					if (!available.has(context.selectedType)) {
						context.selectedType = context.initialType;
					}
					context.types.forEach((option) => {
						option.disabled = available.has(option.value);
						option.selected = option.value === context.selectedType;
					});

					for (const button of typeButtons) {
						const type = button.dataset.value;
						button.disabled = !available.has(type);
						button.classList.toggle('selected', type === context.selectedType);
					}
				}
				updateTypeOptions();

				// Function to update total damage and icons based on HR Zero status, and extra damage
				const totalDamageSpan = dialog.element.querySelector('#total-damage');
				function updateTotalDamage() {
					let components = [];
					// HR (Not always available)
					if (hrInput && context.damage.hr > 0 && hrInput.checked) {
						components.push(`? (${StringUtils.localize('FU.HighRollAbbr')})`);
					}
					// Modifiers
					context.damage.modifiers.forEach((modifier) => {
						if (modifier.amount !== 0) {
							components.push(`${modifier.amount} (${StringUtils.localize(modifier.label)})`);
						}
					});
					// Custom Bonus
					const customBonus = Number.parseInt(customDamageBonusInput.value);
					if (customBonus) {
						components.push(`${customBonus} (${StringUtils.localize('FU.DamageBonusCustom')})`);
					}
					// Common operations
					if (context.multiplier !== 1) {
						const label = StringUtils.localize(context.multiplier === 0.5 ? 'FU.DamageOperationHalve' : 'FU.DamageOperationDouble');
						components.push(`×${context.multiplier} (${label})`);
					}
					if (context.flatBonus !== 0) {
						const label = StringUtils.localize(context.flatBonus > 0 ? 'FU.DamageOperationIncrease' : 'FU.DamageOperationReduce');
						components.push(`${context.flatBonus > 0 ? '+' : ''}${context.flatBonus} (${label})`);
					}
					totalDamageSpan.textContent = components.join(' + ');
				}
				updateTotalDamage();
				customDamageBonusInput.addEventListener('change', () => {
					updateTotalDamage();
				});
				hrInput?.addEventListener('change', () => {
					updateTotalDamage();
				});

				// Common operations
				const operationButtons = dialog.element.querySelectorAll('[data-operation]');
				function updateOperations() {
					for (const button of operationButtons) {
						const selected =
							(button.dataset.operation === 'halve' && context.multiplier === 0.5) ||
							(button.dataset.operation === 'double' && context.multiplier === 2) ||
							(button.dataset.operation === 'increase' && context.flatBonus === 5) ||
							(button.dataset.operation === 'reduce' && context.flatBonus === -5) ||
							(button.dataset.operation === 'resistant' && context.treatAs === 'resistance') ||
							(button.dataset.operation === 'vulnerable' && context.treatAs === 'vulnerability');
						button.classList.toggle('selected', selected);
					}
				}
				for (const button of operationButtons) {
					button.addEventListener('click', (ev) => {
						ev.preventDefault();
						switch (button.dataset.operation) {
							case 'halve':
								context.multiplier = context.multiplier === 0.5 ? 1 : 0.5;
								break;
							case 'double':
								context.multiplier = context.multiplier === 2 ? 1 : 2;
								break;
							case 'increase':
								context.flatBonus = context.flatBonus === 5 ? 0 : 5;
								break;
							case 'reduce':
								context.flatBonus = context.flatBonus === -5 ? 0 : -5;
								break;
							case 'resistant':
								context.treatAs = context.treatAs === 'resistance' ? null : 'resistance';
								break;
							case 'vulnerable':
								context.treatAs = context.treatAs === 'vulnerability' ? null : 'vulnerability';
								break;
						}
						updateOperations();
						updateTotalDamage();
					});
				}

				// Ignore affinities
				const ignoreCheckboxes = dialog.element.querySelectorAll('.ignore');
				dialog.element.querySelector('#check-all')?.addEventListener('click', (ev) => {
					ev.preventDefault();
					ignoreCheckboxes.forEach((el) => (el.checked = true));
				});
				dialog.element.querySelector('#check-none')?.addEventListener('click', (ev) => {
					ev.preventDefault();
					ignoreCheckboxes.forEach((el) => (el.checked = false));
				});

				// Modifier toggles
				const modifierCheckboxes = dialog.element.querySelectorAll("input[type='checkbox'][name^='context.damage._modifiers.']");
				for (const checkbox of modifierCheckboxes) {
					checkbox.addEventListener('change', (ev) => {
						const dataset = ev.target.dataset;
						const enabled = ev.target.checked;
						console.debug(`Changed ${dataset.index}`);
						context.damage.rawModifiers[dataset.index].enabled = enabled;
						updateTypeOptions();
						updateTotalDamage();
					});
				}
			},
		});
		if (result) {
			damageData.type = context.selectedType;
			if (result.hr === false) {
				damageData.hrZero = true;
				damageData.hr = 0;
			}
			// Custom damage
			if (result.customDamageBonus) {
				const bonus = Number.parseInt(result.customDamageBonus);
				if (bonus && bonus !== 0) {
					damageData.addModifier('FU.DamageBonusCustom', bonus);
				}
			}
			// Common operations
			if (context.multiplier !== 1) {
				damageData.addMultiplier(context.multiplier === 0.5 ? 'FU.DamageOperationHalve' : 'FU.DamageOperationDouble', context.multiplier);
			}
			if (context.flatBonus !== 0) {
				damageData.addModifier(context.flatBonus > 0 ? 'FU.DamageOperationIncrease' : 'FU.DamageOperationReduce', context.flatBonus);
			}
			/** @type {String[]} **/
			const traits = [];
			if (context.treatAs === 'vulnerability') {
				traits.push(DamageApplicationTraits.TreatAsVulnerable);
			} else if (context.treatAs === 'resistance') {
				traits.push(DamageApplicationTraits.TreatAsResistant);
			}
			if (result['ignore-vulnerable']) {
				traits.push(DamageTraits.IgnoreVulnerable);
			}
			if (result['ignore-resistance']) {
				traits.push(DamageTraits.IgnoreResistances);
			}
			if (result['ignore-immunities']) {
				traits.push(DamageTraits.IgnoreImmunities);
			}
			if (result['ignore-absorption']) {
				traits.push(DamageTraits.IgnoreAbsorption);
			}
			return { damage: damageData, traits };
		}
		// The user canceled: leave the damage untouched.
		return null;
	}
}
