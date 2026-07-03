var S = {
    hp: 300,
    maxHp: 300,
    mp: 100,
    maxMp: 100,
    xp: 0,
    xpNeed: 100,
    level: 1,
    gold: 0,
    depth: 0,
    maxDepth: 0,
    totalGears: 0,
    totalKills: 0,
    bossKills: 0,
    totalGold: 0,
    bestRarity: 0,
    frenzyCount: 0,
    inv: [],
    mach: new Array(MACH_SIZE).fill(null),
    equip: { weapon: null, armour: null, helmet: null, boots: null },
    mStats: { size: 4, enemyDen: 0, lootQ: 0, curse: 0, goldMul: 1, xpMul: 1, dropRate: 0, power: 0 },
    pStats: { atk: 15, def: 5, hp: 250, mp: 80, crit: 5, dodge: 5 },
    inDive: false,
    curRoom: 0,
    rooms: [],
    enemy: null,
    selInv: -1,
    filter: 'all',
    nid: 0,
    achUnlocked: {},
    achNew: false,
    abilityCD: [0, 0, 0, 0],
    abilityShield: false,
    abilityOverclock: false,
    shop: [],
    shopRefreshed: false,
    runLog: null
};

function eqStat(s) {
    var t = 0;
    for (var k in S.equip) {
        var e = S.equip[k];
        if (e && e.stats && e.stats[s]) t += e.stats[s];
    }
    return t;
}

function eqScore(eq) {
    if (!eq || !eq.stats) return 0;
    var t = 0;
    for (var k in eq.stats) t += eq.stats[k];
    return t;
}

function recalcStats() {
    S.maxHp = 300 + (S.level - 1) * 25 + eqStat('hp');
    S.maxMp = 100 + (S.level - 1) * 8 + eqStat('mp');
    S.hp = Math.min(S.hp, S.maxHp);
    S.mp = Math.min(S.mp, S.maxMp);
    S.pStats = {
        atk: 15 + (S.level - 1) * 3.5 + eqStat('atk'),
        def: 6 + (S.level - 1) * 1.5 + eqStat('def'),
        hp: S.maxHp,
        mp: S.maxMp,
        crit: Math.round((5 + (S.level - 1) * 0.3 + eqStat('crit')) * 10) / 10,
        dodge: Math.round((5 + eqStat('dodge')) * 10) / 10
    };
    S.pStats.atk = Math.round(S.pStats.atk);
    S.pStats.def = Math.round(S.pStats.def);
}

function saveGame() {
    try {
        localStorage.setItem('cw-save-v4', JSON.stringify({
            hp: S.hp,
            maxHp: S.maxHp,
            mp: S.mp,
            maxMp: S.maxMp,
            xp: S.xp,
            xpNeed: S.xpNeed,
            level: S.level,
            gold: S.gold,
            depth: S.depth,
            maxDepth: S.maxDepth,
            totalGears: S.totalGears,
            totalKills: S.totalKills,
            bossKills: S.bossKills,
            totalGold: S.totalGold,
            bestRarity: S.bestRarity,
            frenzyCount: S.frenzyCount,
            inv: S.inv,
            mach: S.mach,
            equip: S.equip,
            nid: S.nid,
            achUnlocked: S.achUnlocked,
            abilityCD: S.abilityCD
        }));
    } catch (e) {}
}

function loadGame() {
    try {
        var d = JSON.parse(localStorage.getItem('cw-save-v4'));
        if (!d) return false;
        Object.assign(S, d);
        S.inDive = false;
        S.curRoom = 0;
        S.rooms = [];
        S.enemy = null;
        S.selInv = -1;
        S.filter = 'all';
        S.achUnlocked = S.achUnlocked || {};
        S.abilityCD = S.abilityCD || [0, 0, 0, 0];
        S.abilityShield = false;
        S.abilityOverclock = false;
        S.shop = [];
        S.shopRefreshed = false;
        recalcMachine();
        recalcStats();
        return true;
    } catch (e) {
        return false;
    }
}
