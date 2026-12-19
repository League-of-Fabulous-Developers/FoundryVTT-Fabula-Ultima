/**
 * @description The system's id
 */
export const SYSTEM = 'projectfu';

/**
 * @description A constant with MANY definitions used throughout the project
 */
export const FU = {};

/**
 * @description Translates repository paths to Foundry Data paths
 * @param {string} path - A path relative to the root of this repository
 * @returns {string} The path relative to the Foundry data folder
 */
export function systemPath(path) {
	return `systems/${SYSTEM}/${path}`;
}

/**
 * @desc The set of Ability Scores used within the system.
 * @typedef {"dex", "ins", "mig", "wlp"} Attribute
 */

/**
 * @type {Object<Attribute, string>}
 */
FU.attributes = {
	dex: 'FU.AttributeDex',
	ins: 'FU.AttributeIns',
	mig: 'FU.AttributeMig',
	wlp: 'FU.AttributeWlp',
};

/**
 * @type {Object<Attribute, string>}
 */
FU.attributeAbbreviations = {
	dex: 'FU.AttributeDexAbbr',
	ins: 'FU.AttributeInsAbbr',
	mig: 'FU.AttributeMigAbbr',
	wlp: 'FU.AttributeWlpAbbr',
};

/**
 * @type {Object<Attribute, string>}
 */
FU.attributeIcons = {
	dex: 'fu-dex',
	ins: 'fu-ins',
	mig: 'fu-mig',
	wlp: 'fu-wlp',
};

FU.derivedIcons = {
	def: 'fas fa-shield',
	mdef: 'fas fa-shield-halved',
	init: 'fas fa-clock',
};

FU.currencies = {
	zenit: {
		label: 'FU.Zenit',
		abbreviation: 'FU.ZenitAbbr',
		conversion: 1,
	},
};

/**
 * @typedef {"untyped" | "physical" | "air" | "bolt" | "dark" | "earth" | "fire" | "ice" | "light" | "poison"} DamageType
 */

/**
 * @type {Object<DamageType, string>}
 */
FU.damageTypes = {
	physical: 'FU.DamagePhysical',
	air: 'FU.DamageAir',
	bolt: 'FU.DamageBolt',
	dark: 'FU.DamageDark',
	earth: 'FU.DamageEarth',
	fire: 'FU.DamageFire',
	ice: 'FU.DamageIce',
	light: 'FU.DamageLight',
	poison: 'FU.DamagePoison',
	untyped: 'FU.DamageNone',
};

/**
 * @typedef {"physical","air","bolt","dark","earth","fire","ice","light","poison"} AffIcon
 */

/**
 * @type {Object<DamageType, string>}
 */
FU.affIcon = {
	physical: 'fu-physical',
	air: 'fu-air',
	bolt: 'fu-bolt',
	dark: 'fu-dark',
	earth: 'fu-earth',
	fire: 'fu-fire',
	ice: 'fu-ice',
	light: 'fu-light',
	poison: 'fu-poison',
	untyped: 'fu-untyped',
};

/**
 * @type {Object<DamageType, string>}
 * @remarks Since the original `affIcon` includes a prestyle.
 */
FU.affinityIcons = {
	physical: 'fu-physical',
	air: 'fu-air',
	bolt: 'fu-bolt',
	dark: 'fu-dark',
	earth: 'fu-earth',
	fire: 'fu-fire',
	ice: 'fu-ice',
	light: 'fu-light',
	poison: 'fu-poison',
	untyped: 'fu-untyped',
};

FU.checkIcons = {
	accuracy: 'fu-check-accuracy',
	attribute: 'fu-check-attribute',
	magic: 'fu-check-magic',
	open: 'fu-check-open',
	group: 'fu-check-ritual',
	opposed: 'fu-check-opposed',
	ritual: 'fu-check-ritual',
	difficulty: 'fu-roll-difficulty',
	result: 'fu-roll-result',
	base: 'fu-roll-base',
	mod: 'fu-roll-modifier',
	hr: 'fu-roll-high',
	target: 'fu-roll-target',
};

FU.statusIcons = {
	slow: 'fu-slow',
	dazed: 'fu-dazed',
	weak: 'fu-weak',
	shaken: 'fu-shaken',
	enraged: 'fu-enraged',
	poisoned: 'fu-poisoned',
};

FU.resourceIcons = {
	hp: 'fu-hp',
	mp: 'fu-mp',
	ip: 'fu-ip',
	fp: 'fu-fp',
	up: 'fu-up',
	exp: 'fu-xp',
	zenit: 'fu-zenit',
};

FU.affType = {
	'-1': 'FU.AffinityVulnerable',
	0: 'FU.AffinityNormal',
	1: 'FU.AffinityResistance',
	2: 'FU.AffinityImmune',
	3: 'FU.AffinityAbsorption',
};

FU.affTypeAbbr = {
	'-1': 'FU.AffinityVulnerableAbbr',
	0: 'FU.AffinityNormalAbbr',
	1: 'FU.AffinityResistanceAbbr',
	2: 'FU.AffinityImmuneAbbr',
	3: 'FU.AffinityAbsorptionAbbr',
};

/**
 * @typedef {'none'|'vulnerability'|'resistance'|'immunity'|'absorption'} FUAffinity
 */

FU.affValue = {
	vulnerability: -1,
	none: 0,
	resistance: 1,
	immunity: 2,
	absorption: 3,
};

FU.affinities = {
	vulnerability: 'FU.AffinityVulnerable',
	none: 'FU.AffinityNormal',
	resistance: 'FU.AffinityResistance',
	immunity: 'FU.AffinityImmune',
	absorption: 'FU.AffinityAbsorption',
};

/**
 * @desc For reverse lookups.
 */
FU.affinityKeyByValue = Object.fromEntries(Object.entries(FU.affValue).map(([k, v]) => [v, k]));

/**
 * @typedef {"beast" | "construct" | "demon" | "elemental" | "humanoid" | "monster" | "plant" | "undead" | "custom"} FUSpeciesKey
 */

FU.species = {
	beast: 'FU.Beast',
	construct: 'FU.Construct',
	demon: 'FU.Demon',
	elemental: 'FU.Elemental',
	humanoid: 'FU.Humanoid',
	monster: 'FU.Monster',
	plant: 'FU.Plant',
	undead: 'FU.Undead',
	custom: 'FU.Custom',
};

FU.companionSpecies = {
	beast: 'FU.Beast',
	construct: 'FU.Construct',
	elemental: 'FU.Elemental',
	plant: 'FU.Plant',
	custom: 'FU.Custom',
};

FU.villainTypes = {
	minor: 'FU.VillainMinor',
	major: 'FU.VillainMajor',
	supreme: 'FU.VillainSupreme',
};

FU.speciesRule = {
	beast: 'FU.BeastRule',
	construct: 'FU.ConstructRule',
	demon: 'FU.DemonRule',
	elemental: 'FU.ElementalRule',
	humanoid: 'FU.HumanoidRule',
	monster: 'FU.MonsterRule',
	plant: 'FU.PlantRule',
	undead: 'FU.UndeadRule',
	custom: 'FU.CustomRule',
};

FU.studyResult = {
	none: 'FU.None',
	basic: 'FU.Basic',
	complete: 'FU.Complete',
	detailed: 'FU.Detailed',
};

/**
 * @typedef {'basic' | 'weapon' | 'shield' | 'armor' | 'accessory' | 'consumable' | 'treasure' | 'class' | 'classFeature' | 'optionalFeature' | 'skill' | 'heroic' | 'spell' | 'miscAbility' | 'rule' | 'behavior' | 'ritual' | 'project' | 'effect'} FUItemType
 */

FU.itemTypes = {
	basic: 'TYPES.Item.basic',
	weapon: 'TYPES.Item.weapon',
	shield: 'TYPES.Item.shield',
	armor: 'TYPES.Item.armor',
	accessory: 'TYPES.Item.accessory',
	consumable: 'TYPES.Item.consumable',
	treasure: 'TYPES.Item.treasure',
	class: 'TYPES.Item.class',
	classFeature: 'TYPES.Item.classFeature',
	optionalFeature: 'TYPES.Item.optionalFeature',
	skill: 'TYPES.Item.skill',
	heroic: 'TYPES.Item.heroic',
	spell: 'TYPES.Item.spell',
	miscAbility: 'TYPES.Item.miscAbility',
	rule: 'TYPES.Item.rule',
	behavior: 'TYPES.Item.behavior',
	ritual: 'TYPES.Item.ritual',
	project: 'TYPES.Item.project',
	effect: 'TYPES.Item.effect',
};

/**
 * @typedef {'attack'|'equipment'|'guard'|'hinder'|'inventory'|'objective'|'spell'|'study'|'skill'} FUActionType
 */

FU.actionTypes = {
	attack: 'FU.Attack',
	equipment: 'FU.Equipment',
	guard: 'FU.Guard',
	hinder: 'FU.Hinder',
	inventory: 'FU.Inventory',
	objective: 'FU.Objective',
	spell: 'FU.Spell',
	study: 'FU.Study',
	skill: 'FU.Skill',
};

FU.actionIcons = {
	attack: 'ra ra-crossed-swords',
	equipment: 'ra ra-vest',
	guard: 'ra ra-shield',
	hinder: 'ra ra-interdiction',
	inventory: 'ra ra-ammo-bag',
	objective: 'ra ra-targeted',
	spell: 'ra ra-crystal-wand',
	study: 'ra ra-book',
	skill: 'ra ra-trophy',
};

FU.actionRule = {
	attack: 'FU.AttackRule',
	equipment: 'FU.EquipmentRule',
	guard: 'FU.GuardRule',
	hinder: 'FU.HinderRule',
	inventory: 'FU.InventoryRule',
	objective: 'FU.ObjectiveRule',
	spell: 'FU.SpellRule',
	study: 'FU.StudyRule',
	skill: 'FU.SkillRule',
};

FU.temporaryEffects = {
	slow: 'FU.Slow',
	dazed: 'FU.Dazed',
	weak: 'FU.Weak',
	shaken: 'FU.Shaken',
	enraged: 'FU.Enraged',
	poisoned: 'FU.Poisoned',
};

/**
 * @typedef {"aura" | "barrier" | "crisis" | "cover" | "flying" | "guard" | "provoked" | "focus"|"slow" | "dazed" | "weak" | "shaken" | "enraged" | "poisoned" |
 * "wlp-down" | "wlp-up" | "dex-down" | "dex-up" | "ins-down" | "ins-up" | "mig-down" | "mig-up"} FUStatusEffectKey
 */

FU.statusEffects = {
	aura: 'FU.Aura',
	barrier: 'FU.Barrier',
	crisis: 'FU.Crisis',
	ko: 'FU.KO',
	cover: 'FU.Cover',
	flying: 'FU.Flying',
	guard: 'FU.Guard',
	provoked: 'FU.Provoked',
	slow: 'FU.Slow',
	dazed: 'FU.Dazed',
	weak: 'FU.Weak',
	shaken: 'FU.Shaken',
	enraged: 'FU.Enraged',
	poisoned: 'FU.Poisoned',
	'wlp-down': 'FU.WLPDown',
	'wlp-up': 'FU.WLPUp',
	'dex-down': 'FU.DEXDown',
	'dex-up': 'FU.DEXUp',
	'ins-down': 'FU.INSDown',
	'ins-up': 'FU.INSUp',
	'mig-down': 'FU.MIGDown',
	'mig-up': 'FU.MIGUp',
};

FU.statusEffectRule = {
	aura: 'FU.Aura',
	barrier: 'FU.Barrier',
	crisis: 'FU.CrisisRule',
	cover: 'FU.CoverRule',
	flying: 'FU.FlyingRule',
	guard: 'FU.GuardRule',
	provoked: 'FU.Provoked',
	slow: 'FU.SlowRule',
	dazed: 'FU.DazedRule',
	weak: 'FU.WeakRule',
	shaken: 'FU.ShakenRule',
	enraged: 'FU.EnragedRule',
	poisoned: 'FU.PoisonedRule',
	'wlp-down': 'FU.WLPDownRule',
	'wlp-up': 'FU.WLPUpRule',
	'dex-down': 'FU.DEXDownRule',
	'dex-up': 'FU.DEXUpRule',
	'ins-down': 'FU.INSDownRule',
	'ins-up': 'FU.INSUpRule',
	'mig-down': 'FU.MIGDownRule',
	'mig-up': 'FU.MIGUpRule',
};

/**
 * @typedef {"arcane", "bow", "brawling", "dagger", "firearm", "flail", "heavy", "spear", "sword", "thrown"} WeaponCategory
 */
/**
 * @type {Object.<WeaponCategory, string>}
 */
FU.weaponCategories = {
	arcane: 'FU.Arcane',
	bow: 'FU.Bow',
	brawling: 'FU.Brawling',
	dagger: 'FU.Dagger',
	firearm: 'FU.Firearm',
	flail: 'FU.Flail',
	heavy: 'FU.Heavy',
	spear: 'FU.Spear',
	sword: 'FU.Sword',
	thrown: 'FU.Thrown',
};

FU.weaponCategoryIcons = {
	arcane: 'fu-arcane',
	bow: 'fu-bow',
	brawling: 'fu-brawling',
	dagger: 'fu-dagger',
	firearm: 'fu-firearm',
	flail: 'fu-flail',
	heavy: 'fu-heavy',
	spear: 'fu-spear',
	sword: 'fu-sword',
	thrown: 'fu-thrown',
};

/**
 * @typedef {"custom", "arcana", "deck", "dance", "gift", "magiseed", "invention", "invocation", "therioform", "symbol", "infusion", "quirk", "other"} MiscCategory
 */
/**
 * @type {Object.<MiscCategory, string>}
 */
FU.miscCategories = {
	other: 'FU.Other',
	quirk: 'FU.Quirk',
};

/**
 * @typedef {"arcane", "bow", "brawling", "dagger", "firearm", "flail", "heavy", "spear", "sword", "thrown"} weaponCategoriesWithoutCustom
 */
/**
 * @type {Object.<weaponCategoriesWithoutCustom, string>}
 */
FU.weaponCategoriesWithoutCustom = {
	arcane: 'FU.Arcane',
	bow: 'FU.Bow',
	brawling: 'FU.Brawling',
	dagger: 'FU.Dagger',
	firearm: 'FU.Firearm',
	flail: 'FU.Flail',
	heavy: 'FU.Heavy',
	spear: 'FU.Spear',
	sword: 'FU.Sword',
	thrown: 'FU.Thrown',
};

/**
 * @typedef {"skill", "style"} HeroicType
 */
/**
 * @type {Object.<HeroicType, string>}
 */
FU.heroicType = {
	skill: 'FU.Heroic',
	style: 'FU.HeroicStyle',
};

/**
 * @typedef {"potion", "utility"} ConsumableType
 */
/**
 * @type {Object.<ConsumableType, string>}
 */
FU.consumableType = {
	potion: 'FU.Potion',
	utility: 'FU.Utility',
};

/**
 * @typedef {"treasure", "material", "artifact"} TreasureType
 */
/**
 * @type {Object.<TreasureType, string>}
 */
FU.treasureType = {
	treasure: 'FU.Treasure',
	material: 'FU.Material',
	artifact: 'FU.Artifact',
};

/**
 * @typedef {"melee", "ranged"} WeaponType
 */
/**
 * @type {Object.<WeaponType, string>}
 */
FU.weaponTypes = {
	melee: 'FU.Melee',
	ranged: 'FU.Ranged',
};

/**
 * @typedef {"def", "mdef", "dex", "ins", "mig", "wlp"} Defense
 */
/**
 * @type {Object.<Defense, Object.<"name"|"abbr", string>>}
 */
FU.defenses = {
	def: {
		name: 'FU.Defense',
		abbr: 'FU.DefenseAbbr',
	},
	mdef: {
		name: 'FU.MagicDefense',
		abbr: 'FU.MagicDefenseAbbr',
	},
	dex: {
		name: 'FU.AttributeDex',
		abbr: 'FU.AttributeDexAbbr',
	},
	ins: {
		name: 'FU.AttributeIns',
		abbr: 'FU.AttributeInsAbbr',
	},
	mig: {
		name: 'FU.AttributeMig',
		abbr: 'FU.AttributeMigAbbr',
	},
	wlp: {
		name: 'FU.AttributeWlp',
		abbr: 'FU.AttributeWlpAbbr',
	},
};

/**
 * @typedef {"one-handed", "two-handed"} Handedness
 */
/**
 * @type {Object.<Handedness, string>}
 */
FU.handedness = {
	'one-handed': 'FU.OneHanded',
	'two-handed': 'FU.TwoHanded',
};

/**
 * @typedef {"hp" | "mp" | "ip" | "fp" | "exp" | "zenit"} FUResourceType
 */

FU.resources = {
	hp: 'FU.HealthPoints',
	mp: 'FU.MindPoints',
	ip: 'FU.InventoryPoints',
	fp: 'FU.FabulaPoints',
	exp: 'FU.Exp',
	zenit: 'FU.Zenit',
};

FU.resourcesCombat = {
	hp: 'FU.HealthPoints',
	mp: 'FU.MindPoints',
	ip: 'FU.InventoryPoints',
};

FU.resourcesAbbr = {
	hp: 'FU.HealthAbbr',
	mp: 'FU.MindAbbr',
	ip: 'FU.InventoryAbbr',
	fp: 'FU.FabulaAbbr',
	exp: 'FU.ExpAbbr',
	zenit: 'FU.Zenit',
};

FU.combatHudResources = {
	...FU.resources,
	zeropower: 'ITEM.TypeZeroPower',
	none: 'FU.None',
};

/**
 * @typedef {"attribute", "accuracy", "magic", "open", "opposed", "group", "support", "ritual", "initiative", "display"} CheckType
 */

/**
 * @type {Object<CheckType, string>}
 */
FU.checkTypes = {
	accuracy: 'FU.AccuracyCheck',
	attribute: 'FU.AttributeCheck',
	group: 'FU.GroupCheck',
	magic: 'FU.MagicCheck',
	open: 'FU.OpenCheck',
	opposed: 'FU.OpposedCheck',
	ritual: 'FU.RitualCheck',
	support: 'FU.SupportCheck',
	initiative: 'FU.InitiativeCheck',
	display: 'FU.DisplayItem',
};

/**
 * @description Check types for which a dialog is opened.
 * @type {Object<CheckType, string>}
 */
FU.dialogCheckTypes = {
	opposed: 'FU.OpposedCheck',
	ritual: 'FU.RitualCheck',
};

FU.classFeatures = {};
FU.optionalFeatures = {};

FU.studyRoll = {
	core: [10, 13, 16],
	revised: [7, 10, 13],
};

FU.attributeDice = {
	6: 'FU.D6',
	8: 'FU.D8',
	10: 'FU.D10',
	12: 'FU.D12',
};

FU.bonds = {
	admInf: {
		admiration: 'FU.Admiration',
		inferiority: 'FU.Inferiority',
	},
	loyMis: {
		loyalty: 'FU.Loyalty',
		mistrust: 'FU.Mistrust',
	},
	affHat: {
		affection: 'FU.Affection',
		hatred: 'FU.Hatred',
	},
};

FU.potency = {
	minor: 'FU.PotencyMinor',
	medium: 'FU.PotencyMedium',
	major: 'FU.PotencyMajor',
	extreme: 'FU.PotencyExtreme',
};

FU.area = {
	individual: 'FU.AreaIndividual',
	small: 'FU.AreaSmall',
	large: 'FU.AreaLarge',
	huge: 'FU.AreaHuge',
};

FU.uses = {
	consumable: 'FU.Consumable',
	permanent: 'FU.Permanent',
};

FU.improvisedEffect = {
	minor: 'FU.ImprovisedEffectMinor',
	heavy: 'FU.ImprovisedEffectHeavy',
	massive: 'FU.ImprovisedEffectMassive',
};

/**
 * @typedef {"instantaneous", "scene", "special"} FUDurationType
 */

/**
 * @description Spell durations
 */
FU.duration = {
	instantaneous: 'FU.Instantaneous',
	scene: 'FU.Scene',
	special: 'FU.Special',
};

/**
 * @typedef {'startOfCombat' | 'startOfTurn' | 'endOfTurn' | 'startOfFaction' | 'endOfFaction' | 'startOfRound' | 'endOfRound' | 'endOfCombat'} FUCombatEventType
 */

/**
 * @description Events dispatched during conflict scenes
 */
FU.combatEvent = {
	startOfCombat: 'FU.StartOfCombat',
	startOfTurn: 'FU.StartOfTurn',
	endOfTurn: 'FU.EndOfTurn',
	startOfFaction: 'FU.StartOfFaction',
	endOfFaction: 'FU.EndOfFaction',
	startOfRound: 'FU.StartOfRound',
	endOfRound: 'FU.EndOfRound',
	endOfCombat: `FU.EndOfCombat`,
};

/**
 * @typedef {'none' | 'startOfTurn' | 'endOfTurn' | 'endOfRound' | 'endOfScene' | 'rest'} FUEffectDuration
 * @remarks Not all combat events are used for effect durations.
 */

/**
 * @description Active effect durations
 */
FU.effectDuration = {
	none: 'FU.None',
	startOfTurn: 'FU.StartOfTurn',
	endOfTurn: 'FU.EndOfTurn',
	endOfRound: 'FU.EndOfRound',
	endOfScene: 'FU.EndOfScene',
	rest: 'FU.Rest',
};

/**
 * @description How the active effect's duration is tracked
 * @type {{self: string, source: string}}
 */
FU.effectTracking = {
	self: 'FU.Self',
	source: 'FU.Source',
};

/**
 * @type {{none: string, active: string, inactive: string}}
 */
FU.crisisInteractions = {
	none: 'FU.EffectCrisisInteractionNone',
	active: 'FU.EffectCrisisInteractionActive',
	inactive: 'FU.EffectCrisisInteractionInactive',
};

/**
 * @description The type of active effect
 * @type {{default: string, quality: string, customization: string}}
 */
FU.effectType = {
	default: 'FU.Effect',
	quality: 'FU.Quality',
	customization: 'FU.Customization',
};

FU.target = {
	self: 'FU.Self',
	oneCreature: 'FU.OneCreature',
	twoCreature: 'FU.TwoCreatures',
	threeCreature: 'FU.ThreeCreatures',
	fourCreature: 'FU.FourCreatures',
	fiveCreature: 'FU.FiveCreatures',
	oneWeapon: 'FU.OneWeapon',
};

FU.combatHudThemes = {
	'fu-default': 'FU.CombatHudDefault',
	'fu-modern': 'FU.CombatHudModern',
	'fu-mother': 'FU.CombatHudMother',
	'fu-pixel': 'FU.CombatHudPixel',
};

/**
 * @typedef {"classic"|"modern"} FUPartySheetTheme
 */

FU.partySheetThemes = {
	classic: 'FU.THEMES.Classic',
	modern: 'FU.THEMES.Modern',
	crystal: 'FU.THEMES.Crystal',
};

FU.combatHudThemeTemplates = {
	'fu-default': 'combat-hud-default',
	'fu-modern': 'combat-hud-modern',
	'fu-mother': 'combat-hud-mother',
	'fu-pixel': 'combat-hud-pixel',
};

/**
 * @typedef {'soldier', 'elite', 'champion'} FUAdversaryRank
 */

FU.rank = {
	soldier: 'FU.Soldier',
	elite: 'FU.Elite',
	champion: 'FU.Champion',
	companion: 'FU.Companion',
	custom: 'FU.Custom',
};

/**
 * @typedef {"custom", "brute", "hunter", "mage", "saboteur", "sentinel", "support", "baseline"} RoleType
 */

/**
 * @type {Object<RoleType, string>}
 */
FU.role = {
	custom: 'FU.Custom',
	brute: 'FU.Brute',
	hunter: 'FU.Hunter',
	mage: 'FU.Mage',
	saboteur: 'FU.Saboteur',
	sentinel: 'FU.Sentinel',
	support: 'FU.Support',
	baseline: 'FU.Baseline',
};

/**
 * @typedef {"easy", "normal", "hard", "veryHard" } DifficultyLevel
 */

/**
 * @type {Object<DifficultyLevel, string>}
 */
FU.difficultyLevel = {
	easy: 'FU.Easy',
	normal: 'FU.Normal',
	hard: 'FU.Hard',
	veryHard: 'FU.VeryHard',
};

/**
 * @type {Object<DifficultyLevel, string>}
 */
FU.difficultyLevelIcon = {
	easy: 'ra ra-sheep',
	normal: 'ra ra-aware',
	hard: 'ra ra-monster-skull',
	veryHard: 'ra ra-player-despair',
};

/**
 * @typedef {"self", "single", "multiple", "weapon", "special"} TargetingRule
 */
FU.targetingRules = {
	self: 'FU.Self',
	single: 'FU.Single',
	multiple: 'FU.Multiple',
	weapon: `FU.Weapon`,
	special: `FU.Special`,
};

FU.damageOverrideScope = {
	all: 'FU.All',
	attack: 'FU.Attack',
	spell: 'FU.Spell',
	skill: 'FU.Skill',
};

FU.trackStyles = {
	clock: 'FU.Clock',
	basic: 'FU.Basic',
	bar: 'FU.Bar',
};

FU.unarmedStrike = 'unarmed-strike';

FU.weaponItemTypes = {
	weapon: 'FU.Weapon',
	customWeapon: 'FU.CustomWeapon',
};

FU.technospheres = {
	armorSlots: {
		alpha: {
			label: 'FU.TechnospheresSlotsAlpha',
			slots: 1,
			mnemospheres: 1,
		},
		beta: {
			label: 'FU.TechnospheresSlotsBeta',
			slots: 2,
			mnemospheres: 1,
		},
		gamma: {
			label: 'FU.TechnospheresSlotsGamma',
			slots: 3,
			mnemospheres: 2,
		},
	},
	weaponSlots: {
		alpha: {
			label: 'FU.TechnospheresSlotsAlpha',
			slots: 1,
			mnemospheres: 1,
		},
		beta: {
			label: 'FU.TechnospheresSlotsBeta',
			slots: 2,
			mnemospheres: 1,
		},
		gamma: {
			label: 'FU.TechnospheresSlotsGamma',
			slots: 3,
			mnemospheres: 2,
		},
		delta: {
			label: 'FU.TechnospheresSlotsDelta',
			slots: 4,
			mnemospheres: 2,
		},
	},
};

// RULE ELEMENTS
/**
 * @typedef {"ally" | "enemy"} FUFactionRelationKey
 */

FU.factionRelation = Object.freeze({
	ally: 'FU.Ally',
	enemy: 'FU.Enemy',
});

/**
 * @typedef {"source" | "target"} FUEventRelationKey
 */

/**
 * @description Used to determine the actor's relation to am event
 */
FU.eventRelation = Object.freeze({
	source: 'FU.Source',
	target: 'FU.Target',
});

// TODO: Rename actor?subject?entity?object?
/**
 * @typedef {"source" | "initial" | "self" | "allies" | "enemies" | "scene" | "none"} FUTargetSelectorKey
 */

/**
 * @description Used to determine how to select the targets from a given event.
 */
FU.targetSelector = Object.freeze({
	source: 'FU.Source',
	initial: 'FU.Initial',
	self: 'FU.Self',
	allies: 'FU.Allies',
	enemies: 'FU.Enemies',
	scene: 'FU.Scene',
	none: 'FU.None',
});

/**
 * @typedef {"attack" | "skill" | "spell" | "item"} FUItemGroup
 */

FU.itemGroup = {
	attack: 'FU.Attack',
	skill: 'FU.Skill',
	spell: 'FU.Spell',
	item: 'FU.Item',
};

/**
 * @typedef {"skill" | "spell" | "item"} FUExpenseSource
 */
FU.expenseSource = {
	skill: 'FU.Skill',
	spell: 'FU.Spell',
	item: 'FU.Item',
};

/**
 * @typedef {"damage" | "resource" | "effect" } FUConsumableAction
 */
FU.consumableAction = {
	damage: 'FU.Damage',
	resource: 'FU.Resource',
	effect: 'FU.Effect',
};

/**
 * @typedef {"odd" | "even"} FUParity
 */

/**
 * @description Property of an integer of whether it is even or odd.
 */
FU.parity = Object.freeze({
	even: 'FU.Even',
	odd: 'FU.Odd',
});

/**
 * @typedef {"success" | "failure" | "critical" | "fumble"} FUCheckOutcome
 */

/**
 * @description A predicate based on the outcome of an attack check.
 */
FU.checkOutcome = Object.freeze({
	success: 'FU.Success',
	failure: 'FU.Failure',
	critical: 'FU.Critical',
	fumble: 'FU.Fumble',
});

/**
 * @typedef {"admiration" | "inferiority" | "loyalty" | "mistrust" | "affection", "hatred"} FUBondEmotion
 */

FU.bondPredicate = {
	admiration: 'FU.Admiration',
	inferiority: 'FU.Inferiority',
	loyalty: 'FU.Loyalty',
	mistrust: 'FU.Mistrust',
	affection: 'FU.Affection',
	hatred: 'FU.Hatred',
};

/**
 * @remarks Used in order to represent tri-state booleans using a StringField with a blank option
 */
FU.booleanOption = {
	true: 'FU.True',
	false: 'FU.False',
};

/**
 * @typedef {"add" | "remove"} FUChangeSetMode
 */

FU.changeSetMode = {
	add: 'FU.Add',
	remove: 'FU.Remove',
};

FU.collectionChange = {
	added: 'FU.Added',
	removed: 'FU.Removed',
};

/**
 * @typedef {"single" | "all"} FUCollectionRemovalRule
 */

FU.collectionRemovalRule = Object.freeze({
	single: 'FU.Single',
	all: 'FU.All',
});

/**
 * @typedef {"increment" | "decrement"} FUScalarChange
 */

FU.scalarChange = {
	increment: 'FU.Increment',
	decrement: 'FU.Decrement',
};

/**
 * @typedef {"add"|"multiply"} FUScalarOperation
 */

FU.scalarOperation = {
	add: 'FU.Add',
	multiply: 'FU.Multiply',
};

/**
 * @typedef {"greaterThan" | "greaterThanOrEqual" | "equals" | "lessThanOrEqual" | "lessThan"} FUComparisonOperator
 */

/**
 * @typedef FUThreshold
 * @property {FUComparisonOperator} operator
 * @property {Number} amount
 */

/**
 * @type {Record<FUComparisonOperator, string>}
 */
FU.comparisonOperator = {
	greaterThan: 'FU.GreaterThan',
	greaterThanOrEqual: 'FU.GreaterThanOrEqual',
	equals: 'FU.Equals',
	lessThanOrEqual: 'FU.LessThanOrEqual',
	lessThan: 'FU.LessThan',
};

/**
 * @typedef {"any" | "all" | "none"} FUPredicateQuantifier
 */

FU.predicateQuantifier = {
	any: 'FU.Any',
	all: 'FU.All',
	none: 'FU.None',
};

/**
 * @typedef {"none", "single", "multiple"} FUTargetingPredicate
 */
FU.targetingPredicate = {
	none: 'FU.None',
	single: 'FU.Single',
	multiple: 'FU.Multiple',
};

// TODO: Better name?
/**
 * @typedef {"update" | "reset"} FUCommand
 */

FU.commandAction = {
	update: 'FU.Update',
	reset: 'FU.Reset',
};

FU.modifyDamageVariant = {
	overChannel: 'FU.OverChannel',
	psychicGift: 'FU.ClassFeaturePsychicGiftLabel',
};

FU.bondIcons = {
	admiration: 'ra ra-crowned-heart',
	inferiority: 'ra ra-player-despair',
	loyalty: 'ra ra-shield',
	mistrust: 'ra ra-interdiction',
	affection: 'ra ra-hearts',
	hatred: 'ra ra-death-skull',
};

FU.invocationIcons = {
	basic: 'ra ra-blast',
	advanced: 'ra ra-burning-eye',
	superior1: 'ra ra-sapphire',
	superior2: 'ra ra-emerald',

	air: 'fu-air',
	earth: 'fu-earth',
	fire: 'fu-fire',
	lightning: 'fu-bolt',
	water: 'fu-water',
};

/**
 * @desc All commonly-used icons throughout the system.
 * @remarks Make sure icon declarations in this file are before this one.
 */
FU.allIcon = {
	offensive: 'is-offensive',
	martial: 'is-martial',
	melee: 'fa-solid fa-sword',
	armor: 'ra ra-helmet',
	shield: 'ra ra-shield',
	range: 'fa-solid fa-bow-arrow',
	spell: 'fa-solid fa-wand-magic-sparkles',
	skill: 'is-skill',
	heroic: 'ra ra-crowned-heart',
	class: 'ra ra-tower',
	twoweapon: 'is-two-weapon',
	header: 'is-header',
	diamond: 'is-diamond',
	club: 'is-club',
	heart: 'is-heart',
	spade: 'is-spade',
	weaponEnchant: 'fu-weapon-enchant',
	damage: 'fu-damage',
	type: 'fu-type',
	stagger: 'fu-stagger',

	compendium: 'fas fa-book',

	info: 'fas fa-circle-info',
	warning: 'fas fa-triangle-exclamation',
	help: 'fas fa-circle-question',

	villain: 'ra ra-bleeding-eye',
	rank: 'fas fa-shield',
	species: 'fas fa-paw',
	vulnerability: 'fas fa-heart-crack',
	level: 'fas fa-star',

	bond: 'fas fa-bookmark',
	admInf: 'fas fa-medal',
	loyMis: 'fas fa-handshake',
	affHat: 'fas fa-fire',

	...FU.bondIcons,

	...FU.actionIcons,
	roll: FU.checkIcons.open,
	...FU.checkIcons,
	...FU.affinityIcons,
	...FU.statusIcons,
	...FU.resourceIcons,
	...FU.attributeIcons,
	...FU.derivedIcons,
	...FU.weaponCategoryIcons,
	...FU.invocationIcons,
};

/**
 * Set of theme classes for pressure gauge
 */
FU.pressureGaugeThemes = {};

/**
 * @desc What compendium packs to use.
 */
FU.compendiumBrowserPacks = Object.freeze({
	all: 'FU.All',
	system: 'FU.System',
	custom: 'FU.Custom',
});

/**
 * @typedef {'character'|'location'|'faction'|'event'} FUCodexTag
 */

FU.codexTags = Object.freeze({
	character: 'FU.CODEX.Character',
	location: 'FU.CODEX.Location',
	faction: 'FU.CODEX.Faction',
	event: 'FU.CODEX.Event',
	lore: 'FU.CODEX.Lore',
	glossary: 'FU.CODEX.Glossary',
});

/**
 * @typedef {'mainHand', 'offHand', 'armor', 'accessory', 'phantom', 'arcanum'} FUEquipmentSlot
 */

FU.equipmentSlots = {
	mainHand: 'FU.MainHand',
	offHand: 'FU.OffHand',
	phantom: 'FU.PhantomHand',
};

FU.changeTypes = {
	apply: `${SYSTEM}.apply`,
};

FU.links = {
	repo: 'https://github.com/League-of-Fabulous-Developers/FoundryVTT-Fabula-Ultima',
	discord: 'https://discord.gg/tbyQv6DzY8',
	// These two have their values set below, but are preserved here to ensure proper completion suggestions
	wiki: '',
	issues: '',
	release: '', // This one is set later, once game.system exists
};

// Set these here since they rely on the value of FU.links.repo
FU.links.wiki = `${FU.links.repo}/wiki`;
FU.links.issues = `${FU.links.repo}/issues`;

FU.tokenDisplayModes = {
	STUDIEDALWAYS: 1000,
	STUDIEDHOVER: 1010,
};
