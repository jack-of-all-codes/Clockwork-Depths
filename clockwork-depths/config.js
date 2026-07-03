var MAX_INV = 40;
var MACH_SIZE = 16;
var DEF_MIN_DMG_FRAC = 0.45; // enemy always lands at least this fraction of its raw attack, regardless of player DEF

var RARITIES = ['common', 'uncommon', 'rare', 'epic', 'legendary', 'mythic', 'secret', 'unknown'];

var RC = {
    common: '#9ca3af',
    uncommon: '#22c55e',
    rare: '#3b82f6',
    epic: '#a855f7',
    legendary: '#ff8c00',
    mythic: '#ff3366',
    secret: '#00e5ff',
    unknown: '#e040fb'
};

var RW = {
    common: 35,
    uncommon: 28,
    rare: 18,
    epic: 11,
    legendary: 5,
    mythic: 2,
    secret: 0.8,
    unknown: 0.2
};

var RM = {
    common: 1,
    uncommon: 1.5,
    rare: 2.5,
    epic: 4,
    legendary: 8,
    mythic: 20,
    secret: 50,
    unknown: 120
};

var EQUIP_ICONS = {
    weapon: String.fromCodePoint(0x1F5E1),
    armour: String.fromCodePoint(0x1F6E1),
    helmet: String.fromCodePoint(0x26D1),
    boots: String.fromCodePoint(0x1F462)
};

var GEAR_TYPES = [
    { id: 'gear', name: 'Gear', icon: String.fromCodePoint(0x2699), desc: 'Standard cogwheel.' },
    { id: 'spring', name: 'Spring', icon: String.fromCodePoint(0x1F529), desc: 'Stores mechanical energy.' },
    { id: 'crystal', name: 'Crystal', icon: String.fromCodePoint(0x1F48E), desc: 'Channels arcane energy.' },
    { id: 'pipe', name: 'Pipe', icon: String.fromCodePoint(0x1F517), desc: 'Directs power flow.' },
    { id: 'lens', name: 'Lens', icon: String.fromCodePoint(0x1F52E), desc: 'Focuses and amplifies.' },
    { id: 'valve', name: 'Valve', icon: String.fromCodePoint(0x1F534), desc: 'Controls pressure.' },
    { id: 'bellows', name: 'Bellows', icon: String.fromCodePoint(0x1F4A8), desc: 'Pumps life into machine.' },
    { id: 'coil', name: 'Coil', icon: String.fromCodePoint(0x1F300), desc: 'Electromagnetic generator.' }
];

var GEAR_PFX = {
    common: ['Rusty', 'Tarnished', 'Worn', 'Bent', 'Crude', 'Basic', 'Dented', 'Pitted', 'Frayed', 'Jagged', 'Nickel', 'Tin', 'Scuffed', 'Dulled', 'Battered', 'Hastened', 'Make-Shift', 'Second-Hand', 'Cobbled', 'Scavenged'],
    uncommon: ['Polished', 'Sturdy', 'Tempered', 'Brass', 'Copper', 'Honed', 'Reinforced', 'Nickel-Plated', 'Annealed', 'Riveted', 'Cast-Iron', 'Burnished', 'Galvanized', 'Tungsten', 'Patinated', 'Lacquered', 'Sealed', 'Calibrated', 'Greased', 'Pinned'],
    rare: ['Enchanted', 'Gilded', 'Arcane', 'Mithril', 'Runed', 'Forged', 'Whispering', 'Resonant', 'Voltaic', 'Adamant', 'Crystalline', 'Beseeched', 'Sigil-Etched', 'Mercurial', 'Pulsing', 'Luminous', 'Thaumic', 'Warding', 'Gleaming', 'Sleek'],
    epic: ['Void-Touched', 'Spectral', 'Obsidian', 'Prismatic', 'Aetherial', 'Plasma-Forged', 'Umbral', 'Cryogenic', 'Magmaheart', 'Storm-Wrought', 'Null-Bound', 'Chromatic', 'Eclipsed', 'Phantasmal', 'Coruscating', 'Tessellated', 'Hypnotic', 'Magnetar', 'Quaking', 'Mirrored'],
    legendary: ['Celestial', 'Dragonforged', 'Eternal', 'Infernal', 'Titan', 'World-Bearing', 'Leviathan', 'Star-Fallen', 'Thunderhead', 'Sun-Cast', 'Dreadnought', 'Sovereign', 'Venerable', 'Architect', 'Astral', 'Bulwark', 'Cataclysm', 'Empyrean', 'Monolith', 'Ragnarok'],
    mythic: ['Omega', 'Primordial', 'Paradox', 'Singularity', 'Cosmic', 'World-Ender', 'Genesis', 'Ascendant', 'Calamity', 'Nemesis', 'Catastrophe', 'Zephyrian', 'Aeon-Forged', 'Hyperborean', 'Eldritch', 'Transcendent', 'Epochal', 'Apotheosis', 'Mythborn', 'Supernal'],
    secret: ['Abyssal', 'Quantum', 'Entropic', 'Fractal', 'Nullspace', 'Tachyonic', 'Isotopic', 'Chronoshifted', 'Superpositioned', 'Dark-Matter', 'Antimatter', 'Waveform', 'Non-Euclidean', 'Eigen', 'Bose-Einstein', 'Strange-Attractor', 'Chaotic', 'Holographic', 'Akashic', 'Liminal'],
    unknown: ['Unwritten', '???', 'Nameless', ' Forgotten', 'Beyond', 'Unmaking', 'Eclipseborn', 'Defiant', 'Unraveling', 'Severed', 'Ineffable', 'Unborn', 'Gaping', 'Errant', 'Hollow', 'Screaming', 'Dissolving', 'Inverted', 'Recursive', 'Whisper-Last']
};

var GEAR_FX = {
    common:   ['+1% size', '+1% enemies', '+1% gold'],
    uncommon: ['+1% size', '+1% enemies', '+2% XP', '+2% gold', '+1% loot'],
    rare:     ['+2% size', '+2% enemies', '+3% loot', '+3% XP', '+3% gold', '+1% drop', '+1% curse'],
    epic:     ['+3% size', '+3% enemies', '+5% loot', '+4% XP', '+4% gold', '+2% drop', '+2% curse'],
    legendary:['+4% size', '+4% enemies', '+7% loot', '+6% XP', '+6% gold', '+3% drop', '+3% curse'],
    mythic:   ['+6% size', '+5% enemies', '+9% loot', '+8% XP', '+8% gold', '+4% drop', '+5% curse'],
    secret:   ['+8% size', '+6% enemies', '+12% loot', '+10% XP', '+10% gold', '+5% drop', '+7% curse'],
    unknown:  ['+10% size', '+8% enemies', '+15% loot', '+12% XP', '+12% gold', '+6% drop', '+10% curse']
};

var EQUIP_TYPES = [
    {
        id: 'weapon',
        name: 'Weapon',
        icon: EQUIP_ICONS.weapon,
        slot: 'weapon',
        stats: { atk: [8, 18], crit: [2, 5] },
        desc: 'Increases attack power.'
    },
    {
        id: 'armour',
        name: 'Armour',
        icon: EQUIP_ICONS.armour,
        slot: 'armour',
        stats: { hp: [25, 60], def: [4, 10] },
        desc: 'Heavy plating for protection.'
    },
    {
        id: 'helmet',
        name: 'Helmet',
        icon: EQUIP_ICONS.helmet,
        slot: 'helmet',
        stats: { hp: [12, 30], def: [2, 6], mp: [25, 60] },
        desc: 'Guardian headgear.'
    },
    {
        id: 'boots',
        name: 'Boots',
        icon: EQUIP_ICONS.boots,
        slot: 'boots',
        stats: { def: [2, 5], dodge: [5, 14] },
        desc: 'Speed and evasion.'
    }
];

var EQUIP_PFX = {
    common: ['Rusty', 'Torn', 'Worn', 'Cracked', 'Basic', 'Plain', 'Dented', 'Frayed', 'Patched', 'Brittle', 'Tarnished', 'Battered', 'Scuffed', 'Faded', 'Thin', 'Scratched'],
    uncommon: ['Polished', 'Sturdy', 'Reinforced', 'Iron', 'Steel', 'Tempered', 'Brass', 'Copper', 'Burnished', 'Riveted', 'Cast', 'Patinated', 'Lacquered', 'Sealed', 'Galvanized', 'Honed'],
    rare: ['Enchanted', 'Gilded', 'Mithril', 'Runed', 'Forged', 'Blessed', 'Whispering', 'Resonant', 'Voltaic', 'Adamant', 'Crystalline', 'Luminous', 'Sigil-Etched', 'Warding', 'Sleek', 'Mercurial'],
    epic: ['Void-Touched', 'Spectral', 'Obsidian', 'Prismatic', 'Aetherial', 'Plasma-Forged', 'Umbral', 'Cryogenic', 'Magmaheart', 'Storm-Wrought', 'Null-Bound', 'Chromatic', 'Eclipsed', 'Phantasmal', 'Coruscating', 'Magnetar'],
    legendary: ['Celestial', 'Dragonforged', 'Eternal', 'Infernal', 'Titan', 'World-Bearing', 'Leviathan', 'Star-Fallen', 'Thunderhead', 'Sun-Cast', 'Dreadnought', 'Sovereign', 'Venerable', 'Empyrean', 'Monolith', 'Ragnarok'],
    mythic: ['Omega', 'Primordial', 'Paradox', 'Singularity', 'Cosmic', 'World-Ender', 'Genesis', 'Ascendant', 'Calamity', 'Nemesis', 'Catastrophe', 'Zephyrian', 'Eldritch', 'Transcendent', 'Apotheosis', 'Supernal'],
    secret: ['Abyssal', 'Quantum', 'Entropic', 'Fractal', 'Nullspace', 'Tachyonic', 'Isotopic', 'Chronoshifted', 'Superpositioned', 'Dark-Matter', 'Antimatter', 'Waveform', 'Non-Euclidean', 'Akashic', 'Liminal', 'Holographic'],
    unknown: ['Unwritten', '???', 'Nameless', ' Forgotten', 'Beyond', 'Unmaking', 'Eclipseborn', 'Defiant', 'Unraveling', 'Severed', 'Ineffable', 'Unborn', 'Gaping', 'Hollow', 'Screaming', 'Inverted']
};

var ENEMY_NAMES = [
    'Clockwork Rat', 'Brass Spider', 'Iron Beetle', 'Copper Serpent', 'Cogwurm',
    'Spring Slime', 'Gear Golem', 'Pipe Wraith', 'Crystal Hollow', 'Valve Guardian',
    'Bellows Drake', 'Coil Phantom', 'Rust Knight', 'Tarnished Sentinel',
    'Tempered Wraith', 'Gilded Horror', 'Mithril Colossus', 'Void Walker',
    'Spectral Forgemaster', 'Obsidian Titan', 'Prismatic Devourer', 'Aetherial Doom',
    'Shadowforged Abomination', 'Celestial Breaker', 'Dragonforged Revenant',
    'Eternal Engine', 'Infernal Machinist', 'Titan Overlord',
    'Voidborn Annihilator', 'Omega Construct', 'Primordial Gearheart', 'Paradox Engine',
    'Abyssal Warden', 'Quantum Flayer', 'Entropic Maw', 'Fractal horror', 'Nullspace Devourer',
    'Unwritten God', '??? Entity', 'Nameless One', 'The Forgotten', 'Beyond Incarnation'
];

var RXP = { common: 12, uncommon: 25, rare: 50, epic: 100, legendary: 200, mythic: 500, secret: 1200, unknown: 3000 };
var RGOLD = { common: 8, uncommon: 16, rare: 32, epic: 65, legendary: 130, mythic: 320, secret: 800, unknown: 2000 };
var RHP = { common: 35, uncommon: 60, rare: 100, epic: 165, legendary: 270, mythic: 480, secret: 900, unknown: 2000 };
var RATK = { common: 7, uncommon: 12, rare: 20, epic: 33, legendary: 52, mythic: 85, secret: 150, unknown: 280 };
var RDEF = { common: 2, uncommon: 5, rare: 10, epic: 18, legendary: 30, mythic: 50, secret: 90, unknown: 160 };

var SHOP_RARITY_MULT = {
    common: 1,
    uncommon: 2,
    rare: 4,
    epic: 8,
    legendary: 16,
    mythic: 40,
    secret: 100,
    unknown: 250
};

function ri(a, b) {
    return Math.floor(Math.random() * (b - a + 1)) + a;
}

function pick(a) {
    return a[Math.floor(Math.random() * a.length)];
}

function clamp(v, mn, mx) {
    return Math.max(mn, Math.min(mx, v));
}

function wRand(w) {
    var t = 0;
    for (var k in w) t += w[k];
    var r = Math.random() * t;
    for (var k in w) {
        r -= w[k];
        if (r <= 0) return k;
    }
    return Object.keys(w).pop();
}

function lerp(a, b, t) {
    return a + (b - a) * t;
}

function depthMul() {
    return Math.pow(1 + S.depth * 0.12, 1.2);
}

function gearIlvl() {
    return Math.max(1, Math.round(S.depth * (1 + S.depth * 0.01)));
}

function gearScale(ilvl) {
    return Math.pow(1 + ilvl * 0.04, 1.25);
}

var AFFIXES = {
    prefix: [
        { name: 'Sturdy', stat: 'hp', base: [5, 15], scale: 1.2 },
        { name: 'Robust', stat: 'hp', base: [6, 16], scale: 1.25 },
        { name: 'Vigorous', stat: 'hp', base: [7, 18], scale: 1.3 },
        { name: 'Resilient', stat: 'hp', base: [8, 20], scale: 1.35 },
        { name: 'Sharp', stat: 'atk', base: [2, 8], scale: 1.3 },
        { name: 'Keen', stat: 'atk', base: [2, 7], scale: 1.25 },
        { name: 'Lethal', stat: 'atk', base: [3, 9], scale: 1.4 },
        { name: 'Savage', stat: 'atk', base: [3, 10], scale: 1.35 },
        { name: 'Ironclad', stat: 'def', base: [2, 6], scale: 1.2 },
        { name: 'Bulwark', stat: 'def', base: [3, 7], scale: 1.25 },
        { name: 'Reinforced', stat: 'def', base: [3, 8], scale: 1.3 },
        { name: 'Stalwart', stat: 'def', base: [4, 9], scale: 1.35 },
        { name: 'Precise', stat: 'crit', base: [1, 4], scale: 1.1 },
        { name: 'Razor', stat: 'crit', base: [1, 5], scale: 1.15 },
        { name: 'Judicious', stat: 'crit', base: [2, 5], scale: 1.2 },
        { name: 'Fleet', stat: 'dodge', base: [1, 5], scale: 1.15 },
        { name: 'Nimble', stat: 'dodge', base: [1, 6], scale: 1.2 },
        { name: 'Evasive', stat: 'dodge', base: [2, 6], scale: 1.25 },
        { name: 'Arcane', stat: 'mp', base: [3, 10], scale: 1.2 },
        { name: 'Mystic', stat: 'mp', base: [4, 12], scale: 1.3 },
        { name: 'Spectral', stat: 'mp', base: [5, 14], scale: 1.35 },
        { name: 'Voltaic', stat: 'mp', base: [4, 13], scale: 1.28 }
    ],
    suffix: [
        { name: 'of the Bear', stat: 'hp', base: [8, 20], scale: 1.3 },
        { name: 'of the Mammoth', stat: 'hp', base: [10, 24], scale: 1.35 },
        { name: 'of the Behemoth', stat: 'hp', base: [12, 28], scale: 1.4 },
        { name: 'of the Titan', stat: 'hp', base: [14, 30], scale: 1.45 },
        { name: 'of the Fox', stat: 'dodge', base: [2, 6], scale: 1.2 },
        { name: 'of the Shadow', stat: 'dodge', base: [2, 7], scale: 1.25 },
        { name: 'of the Zephyr', stat: 'dodge', base: [3, 8], scale: 1.3 },
        { name: 'of the Mirage', stat: 'dodge', base: [3, 7], scale: 1.28 },
        { name: 'of the Owl', stat: 'mp', base: [5, 15], scale: 1.25 },
        { name: 'of the Sage', stat: 'mp', base: [6, 18], scale: 1.3 },
        { name: 'of the Oracle', stat: 'mp', base: [8, 20], scale: 1.35 },
        { name: 'of the Ether', stat: 'mp', base: [7, 19], scale: 1.32 },
        { name: 'of the Tiger', stat: 'atk', base: [3, 10], scale: 1.35 },
        { name: 'of the Lion', stat: 'atk', base: [4, 11], scale: 1.4 },
        { name: 'of the Dragon', stat: 'atk', base: [5, 14], scale: 1.5 },
        { name: 'of the Manticore', stat: 'atk', base: [4, 13], scale: 1.45 },
        { name: 'of the Turtle', stat: 'def', base: [3, 8], scale: 1.2 },
        { name: 'of the Bastion', stat: 'def', base: [4, 10], scale: 1.3 },
        { name: 'of the Fortress', stat: 'def', base: [5, 12], scale: 1.4 },
        { name: 'of the Aegis', stat: 'def', base: [4, 11], scale: 1.35 },
        { name: 'of the Eagle', stat: 'crit', base: [2, 5], scale: 1.15 },
        { name: 'of the Hawk', stat: 'crit', base: [2, 6], scale: 1.2 },
        { name: 'of the Falcon', stat: 'crit', base: [3, 7], scale: 1.25 },
        { name: 'of the Raptor', stat: 'crit', base: [3, 6], scale: 1.22 }
    ]
};

function rollAffix(tier, ilvl) {
    var pool = Math.random() < 0.5 ? AFFIXES.prefix : AFFIXES.suffix;
    var a = pick(pool);
    var sc = gearScale(ilvl);
    var mn = Math.round(a.base[0] * sc * tier);
    var mx = Math.round(a.base[1] * sc * tier);
    return { name: a.name, stat: a.stat, value: ri(mn, Math.max(mn + 1, mx)) };
}

function genGearAffixes(rarity, ilvl) {
    var ri2 = RARITIES.indexOf(rarity);
    var count = Math.min(ri2, 5);
    var aff = [];
    var used = {};
    for (var i = 0; i < count; i++) {
        var a;
        do { a = rollAffix(1, ilvl); } while (used[a.stat + a.name]);
        used[a.stat + a.name] = 1;
        aff.push(a);
    }
    return aff;
}

function getDropChances() {
    var bonus = S.mStats.power * 0.05 + (S.mStats.dropRate || 0);
    var w = {
        common: Math.max(3, 35 - S.depth * 1.5 + bonus),
        uncommon: 28,
        rare: 18 + S.depth * 0.8 + bonus,
        epic: 8 + Math.floor(S.depth * 0.7) + bonus * 0.5,
        legendary: 3 + Math.floor(S.depth * 0.4) + bonus * 0.3,
        mythic: 1 + Math.floor(S.depth / 3) + bonus * 0.15,
        secret: Math.max(0.3, Math.floor(S.depth / 6) + bonus * 0.08),
        unknown: Math.max(0.1, Math.floor(S.depth / 10) + bonus * 0.03)
    };
    var total = 0;
    for (var k in w) total += w[k];
    var p = {};
    for (var k in w) p[k] = Math.round(w[k] / total * 1000) / 10;
    return p;
}
