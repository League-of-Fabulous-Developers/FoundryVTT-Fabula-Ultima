/**
 * @typedef SystemControlTool
 * @property {string} name
 * @property {string} icon
 * @property {boolean} [visible]
 * @property {boolean} [toggle]
 * @property {boolean} [active]
 * @property {(event: Event, active: boolean) => void} [onClick]
 */
import { systemId } from './system-utils.mjs';

// Register the hook into Foundry
let initialized;
let containerElement;

export const SystemControls = Object.freeze({
	refresh() {
		if (!containerElement) return console.warn('Attempted to refresh system controls before initialization');

		containerElement.innerHTML = '';

		/** @type {SystemControlTool[]} */
		const systemTools = [];
		Hooks.callAll(SystemControls.HOOK_GET_SYSTEM_TOOLS, systemTools);

		const menuItems = systemTools
			.filter((tool) => {
				if (typeof tool.visible === 'function') return tool.visible();
				else return tool.visible !== false;
			})
			.sort((a, b) => (a.sort ?? 0) - (b.sort ?? 0))
			.map((tool) => {
				const toolButton = document.createElement('button');
				toolButton.type = 'button';
				toolButton.classList.add('control', 'ui-control');
				toolButton.innerHTML = `<i class="${tool.icon}"></i>`;
				toolButton.dataset.tooltip = game.i18n.localize(tool.name);
				toolButton.dataset.tooltipDirection = game.tooltip.constructor.TOOLTIP_DIRECTIONS.UP;

				if (tool.toggle) {
					let active = tool.active;
					toolButton.classList.add('toggle');
					toolButton.ariaPressed = active;
					toolButton.addEventListener('click', (e) => {
						active = !active;
						toolButton.ariaPressed = active;
						if (tool.onClick) {
							tool.onClick(e, active);
						}
					});
				} else {
					if (tool.onClick) {
						toolButton.addEventListener('click', (e) => {
							tool.onClick(e, false);
						});
					}
				}
				return toolButton;
			});

		containerElement.append(...menuItems);
	},
	initialize() {
		if (!initialized) {
			Hooks.on('renderPlayers', (app, element) => {
				if (!containerElement) containerElement = document.createElement('div');
				containerElement.classList.add('system-controls');
				element.prepend(containerElement);
				SystemControls.refresh();
			});
		}
	},
	HOOK_GET_SYSTEM_TOOLS: `${systemId}.getSystemControlTools`,
});
