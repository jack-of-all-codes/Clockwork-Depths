function genDungeon() {
    var rc = clamp(Math.round(S.mStats.size + S.depth * 0.2 + ri(-1, 2)), 3, 20);
    var ds = depthMul();
    var ec = 0.40 + S.mStats.enemyDen / 300 + S.depth * 0.004;
    var lc = Math.min(0.25, 0.12 + S.mStats.lootQ / 600);
    var rooms = [];

    for (var i = 0; i < rc; i++) {
        var roll = Math.random();
        var room;

        if (i === 0) {
            room = { type: 'empty', data: { desc: 'You enter the mechanical depths...' } };
        } else if (i === rc - 1) {
            var br = wRand({
                common: Math.max(5, 40 - S.depth * 2),
                uncommon: 25 + Math.min(S.depth, 20),
                rare: 20 + Math.min(S.depth * 1.5, 30),
                epic: 10 + Math.floor(S.depth * 0.8),
                legendary: 3 + Math.floor(S.depth * 0.4),
                mythic: 1 + Math.floor(S.depth / 4),
                secret: S.depth >= 15 ? 0.5 + Math.floor(S.depth / 8) : 0,
                unknown: S.depth >= 25 ? 0.2 + Math.floor(S.depth / 12) : 0
            });
            room = { type: 'boss', data: genEnemy(br, ds * 1.6) };
        } else if (roll < ec) {
            room = { type: 'enemy', data: genEnemy(null, ds) };
        } else if (roll < ec + lc) {
            room = { type: 'loot', data: genLoot() };
        } else if (roll < ec + lc + 0.08) {
            var dmg = ri(10, 25) + Math.round(S.depth * 3);
            room = {
                type: 'trap',
                data: {
                    damage: dmg,
                    desc: pick([
                        'A pressure plate snaps!',
                        'Gears grind you!',
                        'A blade cuts deep!',
                        'Oil spills and burns!',
                        'Electrified floor shocks you!',
                        'A hidden cannon fires!'
                    ])
                }
            };
        } else if (roll < ec + lc + 0.13) {
            var heal = ri(25, 50) + S.depth * 3;
            room = {
                type: 'shrine',
                data: {
                    heal: heal,
                    desc: pick([
                        'A brass shrine restores you.',
                        'A crystal pillar pulses warmly.',
                        'Ancient bellows soothe your wounds.',
                        'A healing gear injects vitality.',
                        'Steam vents close your wounds.'
                    ])
                }
            };
        } else {
            room = {
                type: 'empty',
                data: {
                    desc: pick([
                        'An empty chamber.',
                        'Dust and silence.',
                        'Gears tick overhead.',
                        'Nothing here.',
                        'A dead-end corridor.',
                        'Rusted chains hang loose.',
                        'An abandoned workshop.'
                    ])
                }
            };
        }

        rooms.push(room);
    }

    if (Math.random() * 100 < S.mStats.curse) {
        var ci = ri(1, rooms.length - 2);
        rooms[ci].cursed = true;
        rooms[ci].data.desc += ' A curse lingers...';
    }

    return rooms;
}

function genEnemy(force, ds) {
    var r = force || wRand({
        common: Math.max(3, 35 - S.depth * 1.5),
        uncommon: 28,
        rare: 18 + S.depth * 0.8,
        epic: 8 + Math.floor(S.depth * 0.7),
        legendary: 3 + Math.floor(S.depth * 0.4),
        mythic: 1 + Math.floor(S.depth / 4),
        secret: S.depth >= 10 ? 0.3 + Math.floor(S.depth / 8) : 0,
        unknown: S.depth >= 20 ? 0.1 + Math.floor(S.depth / 12) : 0
    });
    var ri2 = RARITIES.indexOf(r);
    var ni = Math.min(ri2 * 5 + ri(0, 4), ENEMY_NAMES.length - 1);
    return {
        name: ENEMY_NAMES[ni],
        rarity: r,
        hp: Math.round(RHP[r] * ds),
        maxHp: Math.round(RHP[r] * ds),
        atk: Math.round(RATK[r] * ds),
        def: Math.round(RDEF[r] * ds),
        xp: Math.round(RXP[r] * ds),
        gold: Math.round(RGOLD[r] * ds),
        dropsGear: Math.random() * 100 < (15 + S.mStats.power * 0.08 + RM[r] * 3),
        dropsEquip: Math.random() * 100 < (8 + S.mStats.power * 0.05 + RM[r] * 2),
        isBoss: false
    };
}

function genLoot() {
    var r = wRand({
        common: Math.max(8, 35 - S.depth * 1.5),
        uncommon: 28 + S.depth * 0.5,
        rare: 20 + S.depth,
        epic: 8 + Math.floor(S.depth * 0.7),
        legendary: 2 + Math.floor(S.depth * 0.3),
        mythic: 1 + Math.floor(S.depth / 5),
        secret: S.depth >= 12 ? 0.3 + Math.floor(S.depth / 10) : 0,
        unknown: S.depth >= 22 ? 0.1 + Math.floor(S.depth / 14) : 0
    });
    return {
        gear: genGear(r),
        equip: Math.random() < 0.5 ? genEquip(r) : null,
        gold: ri(8, 20) + S.depth * 3,
        desc: 'A cache glows...',
        rarity: r
    };
}
