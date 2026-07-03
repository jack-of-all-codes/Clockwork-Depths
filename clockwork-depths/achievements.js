var ACH_DEFS = [
    {
        id: 'first_kill',
        name: 'First Blood',
        desc: 'Kill your first enemy',
        icon: String.fromCodePoint(0x2694),
        check: function () { return S.totalKills >= 1; },
        max: 1
    },
    {
        id: 'kills_10',
        name: 'Hunter',
        desc: 'Kill 10 enemies',
        icon: String.fromCodePoint(0x1F5E1),
        check: function () { return S.totalKills >= 10; },
        max: 10
    },
    {
        id: 'kills_50',
        name: 'Executioner',
        desc: 'Kill 50 enemies',
        icon: String.fromCodePoint(0x1F480),
        check: function () { return S.totalKills >= 50; },
        max: 50
    },
    {
        id: 'kills_100',
        name: 'Annihilator',
        desc: 'Kill 100 enemies',
        icon: String.fromCodePoint(0x1F300),
        check: function () { return S.totalKills >= 100; },
        max: 100
    },
    {
        id: 'first_dive',
        name: 'Descent',
        desc: 'Complete your first dive',
        icon: String.fromCodePoint(0x1F517),
        check: function () { return S.maxDepth >= 1; },
        max: 1
    },
    {
        id: 'depth_5',
        name: 'Deep Diver',
        desc: 'Reach depth 5',
        icon: String.fromCodePoint(0x1F48E),
        check: function () { return S.maxDepth >= 5; },
        max: 5
    },
    {
        id: 'depth_10',
        name: 'Abyss Walker',
        desc: 'Reach depth 10',
        icon: String.fromCodePoint(0x1F52E),
        check: function () { return S.maxDepth >= 10; },
        max: 10
    },
    {
        id: 'depth_20',
        name: 'Void Touched',
        desc: 'Reach depth 20',
        icon: String.fromCodePoint(0x1F311),
        check: function () { return S.maxDepth >= 20; },
        max: 20
    },
    {
        id: 'level_5',
        name: 'Apprentice',
        desc: 'Reach level 5',
        icon: String.fromCodePoint(0x2726),
        check: function () { return S.level >= 5; },
        max: 5
    },
    {
        id: 'level_10',
        name: 'Machinist',
        desc: 'Reach level 10',
        icon: String.fromCodePoint(0x2726),
        check: function () { return S.level >= 10; },
        max: 10
    },
    {
        id: 'level_25',
        name: 'Grandmaster',
        desc: 'Reach level 25',
        icon: String.fromCodePoint(0x2726),
        check: function () { return S.level >= 25; },
        max: 25
    },
    {
        id: 'rare_find',
        name: 'Lucky Find',
        desc: 'Find a Rare item',
        icon: String.fromCodePoint(0x1F48E),
        rarity: 'rare',
        check: function () { return S.bestRarity >= 2; },
        max: 1
    },
    {
        id: 'epic_find',
        name: 'Epic Discovery',
        desc: 'Find an Epic item',
        icon: String.fromCodePoint(0x1F52E),
        rarity: 'epic',
        check: function () { return S.bestRarity >= 3; },
        max: 1
    },
    {
        id: 'legendary_find',
        name: 'Legendary!',
        desc: 'Find a Legendary item',
        icon: String.fromCodePoint(0x1F4AB),
        rarity: 'legendary',
        check: function () { return S.bestRarity >= 4; },
        max: 1
    },
    {
        id: 'mythic_find',
        name: 'Mythic!',
        desc: 'Find a Mythic item',
        icon: String.fromCodePoint(0x1F31F),
        rarity: 'mythic',
        check: function () { return S.bestRarity >= 5; },
        max: 1
    },
    {
        id: 'secret_find',
        name: 'Secret!',
        desc: 'Find a Secret item',
        icon: String.fromCodePoint(0x1F52E),
        rarity: 'secret',
        check: function () { return S.bestRarity >= 6; },
        max: 1
    },
    {
        id: 'unknown_find',
        name: 'Unknown!',
        desc: 'Find an Unknown item',
        icon: String.fromCodePoint(0x2753),
        rarity: 'unknown',
        check: function () { return S.bestRarity >= 7; },
        max: 1
    },
    {
        id: 'gold_500',
        name: 'Hoarder',
        desc: 'Accumulate 500 gold',
        icon: String.fromCodePoint(0x1F4B0),
        check: function () { return S.totalGold >= 500; },
        max: 500
    },
    {
        id: 'frenzy_5',
        name: 'Frenzy Starter',
        desc: 'Trigger Frenzy 5 times',
        icon: String.fromCodePoint(0x1F525),
        check: function () { return S.frenzyCount >= 5; },
        max: 5
    },
    {
        id: 'frenzy_20',
        name: 'Frenzy Master',
        desc: 'Trigger Frenzy 20 times',
        icon: String.fromCodePoint(0x1F525),
        check: function () { return S.frenzyCount >= 20; },
        max: 20
    },
    {
        id: 'full_machine',
        name: 'Clockwork Heart',
        desc: 'Fill all 16 machine slots',
        icon: String.fromCodePoint(0x2699),
        check: function () {
            var c = 0;
            for (var i = 0; i < S.mach.length; i++) {
                if (S.mach[i]) c++;
            }
            return c >= 16;
        },
        max: 16
    },
    {
        id: 'boss_kill',
        name: 'Boss Slayer',
        desc: 'Defeat a boss',
        icon: String.fromCodePoint(0x1F479),
        check: function () { return S.bossKills >= 1; },
        max: 1
    },
    {
        id: 'boss_5',
        name: 'Boss Hunter',
        desc: 'Defeat 5 bosses',
        icon: String.fromCodePoint(0x1F479),
        check: function () { return S.bossKills >= 5; },
        max: 5
    },
    {
        id: 'frenzy_first',
        name: 'FRENZY!',
        desc: 'Activate Frenzy mode',
        icon: String.fromCodePoint(0x1F525),
        check: function () { return S.frenzyCount >= 1; },
        max: 1
    },
    {
        id: 'gears_20',
        name: 'Collector',
        desc: 'Find 20 gears',
        icon: String.fromCodePoint(0x1F4E6),
        check: function () { return S.totalGears >= 20; },
        max: 20
    },
    {
        id: 'gears_100',
        name: 'Hoarder',
        desc: 'Find 100 gears',
        icon: String.fromCodePoint(0x1F4E6),
        check: function () { return S.totalGears >= 100; },
        max: 100
    }
];

function checkAchievements() {
    var newUnlock = false;
    ACH_DEFS.forEach(function (a) {
        if (S.achUnlocked[a.id]) return;
        if (a.check()) {
            S.achUnlocked[a.id] = true;
            newUnlock = true;
            aToast(a);
        }
    });
    if (newUnlock) {
        S.achNew = true;
        document.getElementById('ach-badge').classList.add('has-new');
    }
}

function aToast(a) {
    toast(a.name, a.rarity || 'legendary', 'achieve', a.icon, a.desc);
}

function openAch() {
    document.getElementById('ach-overlay').classList.add('on');
    S.achNew = false;
    document.getElementById('ach-badge').classList.remove('has-new');
    renderAchList();
}

function closeAch() {
    document.getElementById('ach-overlay').classList.remove('on');
}

function renderAchList() {
    var el = document.getElementById('ach-list');
    el.innerHTML = '';

    ACH_DEFS.forEach(function (a) {
        var unlocked = S.achUnlocked[a.id];
        var item = document.createElement('div');
        item.className = 'ach-item ' + (unlocked ? 'unlocked' : 'locked');
        item.innerHTML =
            '<div class="ach-icon">' + a.icon + '</div>' +
            '<div class="ach-info">' +
            '<div class="ach-name">' + a.name + '</div>' +
            '<div class="ach-desc">' + a.desc + '</div>' +
            '</div>' +
            '<div class="ach-check">' + (unlocked ? String.fromCodePoint(0x2714) : String.fromCodePoint(0x2716)) + '</div>';
        el.appendChild(item);
    });

    var ct = Object.keys(S.achUnlocked).length;
    var hdr = document.querySelector('#ach-panel .ach-header h2');
    hdr.textContent = 'ACHIEVEMENTS (' + ct + '/' + ACH_DEFS.length + ')';
}
