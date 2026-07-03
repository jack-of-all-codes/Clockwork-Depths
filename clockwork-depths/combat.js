var combatAnim = {
    type: null,
    progress: 0,
    active: false,
    onComplete: null,
    shakeX: 0,
    shakeY: 0,
    playerFlash: 0,
    enemyFlash: 0,
    slashAngle: 0
};

var autobattle = { active: false, timer: null };

function toggleAutobattle() {
    autobattle.active = !autobattle.active;
    var btn = document.getElementById('autobattle-btn');
    btn.className = autobattle.active ? 'on' : 'off';
    if (autobattle.active && S.enemy && !combatAnim.active) {
        autoTick();
    }
    log(autobattle.active ? 'Autobattle ENABLED' : 'Autobattle DISABLED', 'li');
}

function autoTick() {
    if (!autobattle.active || !S.enemy || combatAnim.active) return;
    doCombat();
}

function scheduleAutoTick() {
    if (!autobattle.active) return;
    clearTimeout(autobattle.timer);
    autobattle.timer = setTimeout(autoTick, 900);
}

function startCombatAnim(type) {
    combatAnim.type = type;
    combatAnim.progress = 0;
    combatAnim.active = true;
    if (type === 'player' || type === 'crit' || type === 'surge' || type === 'chain') combatAnim.slashAngle = 0;
}

function updateCombatAnim() {
    if (!combatAnim.active) return;

    // Freeze-frame: slow down during impact window
    var speed = 0.04;
    if (combatAnim.progress > 0.2 && combatAnim.progress < 0.35) {
        speed = 0.012;
    }
    combatAnim.progress += speed;

    if (combatAnim.progress >= 1) {
        combatAnim.active = false;
        var cb = combatAnim.onComplete;
        combatAnim.type = null;
        combatAnim.onComplete = null;
        if (cb) cb();
        return;
    }
    if (combatAnim.playerFlash > 0) combatAnim.playerFlash -= 0.08;
    if (combatAnim.enemyFlash > 0) combatAnim.enemyFlash -= 0.08;
}

var ABILITIES = [
    {
        id: 'surge',
        name: 'Clockwork Surge',
        desc: 'Strike with concentrated clockwork energy.',
        icon: String.fromCodePoint(0x26A1),
        mp: 10,
        cd: 0,
        unlock: 1,
        hotkey: '1',
        effect: function (e) {
            var dmg = Math.max(1, 15 + S.level * 3 + ri(-2, 5) + (frenzy.active ? 15 : 0));
            e.hp -= dmg;
            log('Clockwork Surge hits ' + e.name + ' for ' + dmg + '!', 'lg');
            spawnDmg(dmg, false, true);
            snd('surge');
            shake('hard');
            startCombatAnim('surge');
            spawnParticles(5, '#3b82f6');
            combatAnim.enemyFlash = 1;
            return dmg;
        }
    },
    {
        id: 'shield',
        name: 'Shield Block',
        desc: 'Block 50% of the next incoming attack.',
        icon: String.fromCodePoint(0x1F6E1),
        mp: 12,
        cd: 2,
        unlock: 3,
        hotkey: '2',
        effect: function () {
            S.abilityShield = true;
            log('Shield Block active! Next attack reduced by 50%.', 'lg');
            snd('shield');
            startCombatAnim('shield');
            spawnParticles(4, '#3b82f6');
            return 0;
        }
    },
    {
        id: 'overclock',
        name: 'Overclock',
        desc: 'Next attack deals 2x damage.',
        icon: String.fromCodePoint(0x1F504),
        mp: 18,
        cd: 3,
        unlock: 6,
        hotkey: '3',
        effect: function () {
            S.abilityOverclock = true;
            log('Overclock active! Next attack deals 2x damage!', 'lle');
            snd('overclock');
            startCombatAnim('overclock');
            spawnParticles(6, '#ff8c00');
            return 0;
        }
    },
    {
        id: 'chain',
        name: 'Chain Lightning',
        desc: 'High damage with 30% chance to stun.',
        icon: String.fromCodePoint(0x26A1),
        mp: 22,
        cd: 4,
        unlock: 10,
        hotkey: '4',
        effect: function (e) {
            var dmg = Math.max(1, 25 + S.level * 5 + ri(-3, 7) + (frenzy.active ? 25 : 0));
            e.hp -= dmg;
            log('Chain Lightning hits ' + e.name + ' for ' + dmg + '!', 'lg');
            spawnDmg(dmg, false, true);
            snd('chain');
            shake('hard');
            startCombatAnim('chain');
            spawnParticles(8, '#3b82f6');
            combatAnim.enemyFlash = 1;
            if (Math.random() < 0.3) {
                e.stunned = true;
                log(e.name + ' is STUNNED!', 'll');
            }
            return dmg;
        }
    }
];

var CONSUMABLES = [
    {
        id: 'repair_kit',
        name: 'Repair Kit',
        desc: 'Restores 40% of max HP.',
        icon: String.fromCodePoint(0x1F527),
        price: 30,
        rarity: 'common',
        effect: function () {
            var heal = Math.round(S.maxHp * 0.4);
            S.hp = Math.min(S.maxHp, S.hp + heal);
            log('Used Repair Kit: +' + heal + ' HP', 'lg');
            snd('equip');
            toast('REPAIR KIT: +' + heal + ' HP', 'uncommon', 'drop');
        }
    },
    {
        id: 'overclock_mod',
        name: 'Overclock Module',
        desc: '+50% ATK for the next fight.',
        icon: String.fromCodePoint(0x2699),
        price: 50,
        rarity: 'uncommon',
        effect: function () {
            S.pStats.atk = Math.round(S.pStats.atk * 1.5);
            log('Used Overclock Module: +50% ATK!', 'lle');
            snd('leg');
            toast('OVERCLOCK: +50% ATK!', 'legendary', 'drop');
            updUI();
        }
    },
    {
        id: 'data_chip',
        name: 'Data Chip',
        desc: '+100% XP for the next dive.',
        icon: String.fromCodePoint(0x1F4BE),
        price: 40,
        rarity: 'uncommon',
        effect: function () {
            S.mStats.xpMul += 1;
            log('Used Data Chip: +100% XP for next dive!', 'lg');
            snd('equip');
            toast('DATA CHIP: +100% XP!', 'rare', 'drop');
        }
    }
];

var frenzy = { active: false, meter: 0, timer: null };

function addFrenzyCharge() {
    frenzy.meter = Math.min(100, frenzy.meter + 8);
    updFrenzyBar();
    if (frenzy.meter >= 100 && !frenzy.active) activateFrenzy();
}

function activateFrenzy() {
    frenzy.active = true;
    document.getElementById('frenzy-txt').classList.add('on');
    document.getElementById('frenzy-bar').classList.add('on');
    notif('FRENZY! 2x everything!', 'legendary');
    log('FRENZY MODE! Double damage, loot, XP!', 'lle');
    snd('leg');
    S.frenzyCount++;
    clearTimeout(frenzy.timer);
    frenzy.timer = setTimeout(function () {
        frenzy.active = false;
        frenzy.meter = 0;
        document.getElementById('frenzy-txt').classList.remove('on');
        document.getElementById('frenzy-bar').classList.remove('on');
        updFrenzyBar();
    }, 8000);
    checkAchievements();
}

function updFrenzyBar() {
    document.getElementById('frenzy-fill').style.width = frenzy.active ? '100%' : frenzy.meter + '%';
}

function tickCooldowns() {
    for (var i = 0; i < S.abilityCD.length; i++) {
        if (S.abilityCD[i] > 0) S.abilityCD[i]--;
    }
    renderAbilityBar();
}

var abilityEls = null;

function renderAbilityBar() {
    var bar = document.getElementById('ability-bar');

    if (!abilityEls) {
        bar.innerHTML = '';
        abilityEls = ABILITIES.map(function (ab, idx) {
            var div = document.createElement('div');
            div.className = 'ability-slot';
            div.innerHTML =
                '<span class="a-icon">' + ab.icon + '</span>' +
                '<span class="a-key">' + ab.hotkey + '</span>' +
                '<span class="a-mp">' + ab.mp + '</span>' +
                '<span class="a-name">' + ab.name.split(' ')[0] + '</span>' +
                '<div class="cd-overlay"></div>' +
                '<div class="cd-num"></div>' +
                '<div class="shield-active"></div>' +
                '<div class="overclock-active"></div>';
            div.onclick = function () { useAbility(idx); };
            div.onmouseenter = function (ev) { showAbTT(ev, ab, idx); };
            div.onmouseleave = hideAbTT;
            bar.appendChild(div);
            return {
                div: div,
                cdOv: div.querySelector('.cd-overlay'),
                cdNum: div.querySelector('.cd-num'),
                shieldEl: div.querySelector('.shield-active'),
                ocEl: div.querySelector('.overclock-active')
            };
        });
    }

    ABILITIES.forEach(function (ab, idx) {
        var el = abilityEls[idx];
        var locked = S.level < ab.unlock;
        var onCd = S.abilityCD[idx] > 0;
        var noMp = S.mp < ab.mp;

        var cls = 'ability-slot' + (locked ? ' locked' : '') + (onCd ? ' on-cd' : '') + (noMp && !locked ? ' no-mp' : '');
        if (el.div.className !== cls) el.div.className = cls;

        var cdPct = onCd ? (S.abilityCD[idx] / ab.cd * 100) : 0;
        el.cdOv.style.display = onCd ? '' : 'none';
        if (onCd) el.cdOv.style.setProperty('--cd-pct', cdPct + '%');
        el.cdNum.style.display = onCd ? '' : 'none';
        if (onCd) el.cdNum.textContent = S.abilityCD[idx];

        el.shieldEl.style.display = (S.abilityShield && ab.id === 'shield') ? '' : 'none';
        el.ocEl.style.display = (S.abilityOverclock && ab.id === 'overclock') ? '' : 'none';
    });
}

function showAbTT(ev, ab, idx) {
    var tt = document.getElementById('tooltip');
    tt.style.display = 'block';
    tt.style.left = (ev.clientX - 80) + 'px';
    tt.style.top = (ev.clientY - 120) + 'px';
    var unlocked = S.level >= ab.unlock;
    tt.querySelector('.tn').textContent = ab.name;
    tt.querySelector('.tn').style.color = unlocked ? 'var(--copper2)' : '#555';
    tt.querySelector('.tt').textContent = unlocked
        ? 'MP: ' + ab.mp + (ab.cd > 0 ? ' | CD: ' + ab.cd + ' turns' : ' | No cooldown')
        : 'Unlocks at level ' + ab.unlock;
    tt.querySelector('.te').textContent = ab.desc;
    tt.querySelector('.tr').innerHTML = S.level >= ab.unlock
        ? '<span style="color:var(--mp)">Press [' + ab.hotkey + '] to use</span>'
        : '<span style="color:#555">Locked</span>';
}

function hideAbTT() {
    document.getElementById('tooltip').style.display = 'none';
}

function doCombat() {
    if (!S.enemy || combatAnim.active) return;
    var e = S.enemy;
    var p = S.pStats;
    var mlt = frenzy.active ? 2 : 1;
    var raw = p.atk * mlt + ri(-2, 2);

    if (S.abilityOverclock) {
        raw *= 2;
        S.abilityOverclock = false;
        log('OVERCLOCK! Double damage!', 'lle');
    }

    var dmg = Math.max(1, Math.round(raw * (raw + 12) / (raw + e.def + 12)));
    var crit = Math.random() < p.crit / 100;
    if (crit) dmg = Math.round(dmg * 2);

    e.hp -= dmg;
    log('You strike ' + e.name + ' for ' + dmg + (crit ? ' CRIT!' : '.'), 'lc');
    spawnDmg(dmg, crit, true);
    snd(crit ? 'crit' : 'hit');
    shake(crit ? 'hard' : 'normal');
    startCombatAnim(crit ? 'crit' : 'player');
    if (crit) spawnParticles(3, '#ffd700');
    combatAnim.enemyFlash = 1;
    addFrenzyCharge();

    if (e.hp <= 0) {
        combatAnim.onComplete = function () { defeatEnemy(e); };
        return;
    }

    combatAnim.onComplete = function () {
        enemyAtk(e);
        tickCooldowns();
        updUI();
        updEnemyHud();
        drawC();
        renderAbilityBar();
    };
}

function useAbility(idx) {
    if (!S.enemy || combatAnim.active || idx < 0 || idx >= ABILITIES.length) return;
    var ab = ABILITIES[idx];

    if (S.level < ab.unlock) {
        log(ab.name + ' unlocks at level ' + ab.unlock + '.', 'li');
        return;
    }
    if (S.mp < ab.mp) {
        log('Not enough MP for ' + ab.name + '!', 'li');
        return;
    }
    if (S.abilityCD[idx] > 0) {
        log(ab.name + ' is on cooldown (' + S.abilityCD[idx] + ' turns)!', 'li');
        return;
    }

    S.mp -= ab.mp;
    var e = S.enemy;

    var afterPlayerTurn = function () {
        if (ab.cd > 0) S.abilityCD[idx] = ab.cd;
        tickCooldowns();
        updUI();
        updEnemyHud();
        drawC();
        renderAbilityBar();
    };

    if (ab.id === 'surge' || ab.id === 'chain') {
        ab.effect(e);
        addFrenzyCharge();
        if (e.hp <= 0) {
            combatAnim.onComplete = function () { defeatEnemy(e); };
            afterPlayerTurn();
            return;
        }
        combatAnim.onComplete = function () {
            enemyAtk(e, function () { afterPlayerTurn(); });
        };
    } else {
        ab.effect();
        combatAnim.onComplete = function () {
            enemyAtk(e, function () { afterPlayerTurn(); });
        };
    }
}

function enemyAtk(e, onDone) {
    var p = S.pStats;

    if (e.stunned) {
        e.stunned = false;
        log(e.name + ' is stunned and cannot attack!', 'll');
        snd('dodge');
        startCombatAnim('dodge');
        combatAnim.onComplete = function () {
            if (onDone) onDone();
        };
        return;
    }

    if (Math.random() < p.dodge / 100 + (frenzy.active ? 0.15 : 0)) {
        log(e.name + ' misses!', 'li');
        snd('dodge');
        startCombatAnim('dodge');
        combatAnim.onComplete = function () {
            if (onDone) onDone();
        };
        return;
    }

    var mitigated = e.atk * (e.atk + 12) / (e.atk + p.def + 12);
    var dmg = Math.max(1, Math.round(Math.max(mitigated, e.atk * DEF_MIN_DMG_FRAC)));

    if (S.abilityShield) {
        dmg = Math.round(dmg * 0.5);
        S.abilityShield = false;
        log('Shield Block reduces damage to ' + dmg + '!', 'lg');
        snd('place');
    }

    if (frenzy.active) dmg = Math.round(dmg * 0.6);

    if (S.rooms[S.curRoom] && S.rooms[S.curRoom].cursed) {
        dmg = Math.round(dmg * 1.25);
        log('Curse empowers the enemy!', 'lc');
    }

    S.hp -= dmg;
    log(e.name + ' hits for ' + dmg + '.', 'lc');
    spawnDmg(dmg, false, false);
    snd('eHit');
    startCombatAnim('enemy');
    combatAnim.playerFlash = 1;

    combatAnim.onComplete = function () {
        if (S.hp <= 0) {
            S.hp = 0;
            log('You were destroyed! Retreating...', 'lc');
            shake('hard');
            setTimeout(retreat, 800);
        }
        updUI();
        updEnemyHud();
        if (onDone) onDone();
        scheduleAutoTick();
    };
}

function defeatEnemy(e) {
    autobattle.active = false;
    clearTimeout(autobattle.timer);
    var abBtn = document.getElementById('autobattle-btn');
    if (abBtn) abBtn.className = '';
    S.totalKills++;
    var gr = Math.round(e.gold * S.mStats.goldMul * (frenzy.active ? 2 : 1));
    var xr = Math.round(e.xp * S.mStats.xpMul * (frenzy.active ? 2 : 1));
    S.gold += gr;
    S.xp += xr;
    S.totalGold += gr;
    if (e.isBoss) S.bossKills++;

    if (S.runLog) {
        S.runLog.kills++;
        if (e.isBoss) S.runLog.bosses++;
        S.runLog.gold += gr;
        S.runLog.xp += xr;
        S.runLog.roomsCleared++;
    }

    log(e.name + ' destroyed! +' + gr + 'g +' + xr + 'XP', 'll');
    snd('kill');
    spawnParticles(12, RC[e.rarity]);

    var heal = Math.round(S.maxHp * 0.2);
    S.hp = Math.min(S.maxHp, S.hp + heal);
    var mpR = Math.round(S.maxMp * 0.15);
    S.mp = Math.min(S.maxMp, S.mp + mpR);

    if (e.dropsGear || frenzy.active) {
        var g = genGear();
        if (frenzy.active && Math.random() < 0.2) {
            var ri2 = RARITIES.indexOf(g.rarity);
            if (ri2 < RARITIES.length - 1) g = genGear(RARITIES[ri2 + 1]);
        }
        if (addGear(g)) {
            if (S.runLog) S.runLog.items.push({ name: g.name, rarity: g.rarity, type: 'gear' });
            log('Found gear: ' + g.name + ' (' + g.rarity + ')', 'lg');
            toast(g.rarity.toUpperCase() + ' GEAR: ' + g.name, g.rarity, g.rarity + '-drop');
            snd(g.rarity === 'unknown' ? 'myth' : g.rarity === 'secret' ? 'myth' : g.rarity === 'mythic' ? 'myth' : g.rarity === 'legendary' ? 'leg' : 'loot');
            flashScreen(g.rarity);
            trackRarity(g.rarity);
        }
    }

    if (e.dropsEquip || (frenzy.active && Math.random() < 0.3)) {
        var eq = genEquip();
        var autoEq = tryAutoEquip(eq);
        if (autoEq) {
            if (S.runLog) S.runLog.items.push({ name: eq.name, rarity: eq.rarity, type: 'equip' });
            log('Found+Equipped: ' + eq.name + ' (' + eq.rarity + ')', 'lg');
            toast('EQUIPPED: ' + eq.name, eq.rarity, eq.rarity + '-drop');
        } else {
            S.inv.push(eq);
            S.totalGears++;
            if (S.runLog) S.runLog.items.push({ name: eq.name, rarity: eq.rarity, type: 'equip' });
            log('Found: ' + eq.name + ' (' + eq.rarity + ') - not better', 'li');
            toast('FOUND: ' + eq.name, eq.rarity, 'drop');
        }
        snd(eq.rarity === 'unknown' ? 'myth' : eq.rarity === 'secret' ? 'myth' : eq.rarity === 'mythic' ? 'myth' : eq.rarity === 'legendary' ? 'leg' : 'loot');
        flashScreen(eq.rarity);
        trackRarity(eq.rarity);
    }

    var bonusGold = ri(1, 5 + S.depth) * (frenzy.active ? 2 : 1);
    S.gold += bonusGold;
    if (S.runLog) S.runLog.gold += bonusGold;
    S.enemy = null;
    S.rooms[S.curRoom].cleared = true;
    checkLevel();
    checkAchievements();
    log('Room cleared.', 'li');
    setBtns('exploring');
    hideRoomMsg();
    updUI();
    updEnemyHud();
    drawC();
}

function doFlee() {
    if (!S.enemy || combatAnim.active) return;
    autobattle.active = false;
    clearTimeout(autobattle.timer);
    if (Math.random() < 0.65) {
        log('You fled!', 'li');
        S.enemy = null;
        S.rooms[S.curRoom].fled = true;
        setBtns('exploring');
    } else {
        log('Flee failed!', 'lc');
        enemyAtk(S.enemy);
    }
    updUI();
    drawC();
    updEnemyHud();
}

function startDive() {
    if (S.inDive) return;
    if (!audioCtx) initAudio();
    S.depth++;
    S.maxDepth = Math.max(S.maxDepth, S.depth);
    S.inDive = true;
    S.curRoom = 0;
    S.rooms = genDungeon();
    S.enemy = null;
    S.runLog = {
        depth: S.depth,
        kills: 0,
        bosses: 0,
        gold: 0,
        xp: 0,
        items: [],
        roomsCleared: 0,
        fled: false
    };
    log('--- DEPTH ' + S.depth + ' ---', 'lg');
    log(S.rooms.length + ' chambers await.', 'li');
    snd('dive');
    enterRoom();
    updUI();
    drawC();
    checkAchievements();
}

function enterRoom() {
    var rm = S.rooms[S.curRoom];
    if (!rm) return;
    setBtns('exploring');

    if (rm.type === 'enemy' || rm.type === 'boss') {
        if (rm.cleared) {
            log(rm.type === 'boss' ? 'Boss already defeated.' : 'Enemy already defeated.', 'li');
        } else {
            S.enemy = Object.assign({}, rm.data);
            if (rm.type === 'boss') S.enemy.isBoss = true;
            log((rm.type === 'boss' ? 'BOSS: ' : 'Enemy: ') + S.enemy.name + ' (' + S.enemy.rarity + ') HP:' + S.enemy.hp, 'l' + S.enemy.rarity[0]);
            setBtns('combat');
        }
        updEnemyHud();
        showRoomMsg(rm.type === 'boss' ? 'BOSS' : 'COMBAT', rm.data.desc || S.enemy.name);
    } else if (rm.type === 'loot') {
        if (rm.looted) log('Already looted.', 'li');
        else { log(rm.data.desc, 'll'); setBtns('loot'); }
        showRoomMsg('LOOT', rm.data.desc);
    } else if (rm.type === 'trap') {
        S.hp -= rm.data.damage;
        log('TRAP: ' + rm.data.desc + ' -' + rm.data.damage + ' HP', 'lc');
        shake('normal');
        if (S.hp <= 0) {
            S.hp = 0;
            log('The trap destroyed you!', 'lc');
            setTimeout(retreat, 800);
            return;
        }
        rm.cleared = true;
        showRoomMsg('TRAP', rm.data.desc);
    } else if (rm.type === 'shrine') {
        var h = rm.data.heal;
        S.hp = Math.min(S.maxHp, S.hp + h);
        S.mp = Math.min(S.maxMp, S.mp + Math.floor(h / 3));
        log('SHRINE: ' + rm.data.desc + ' +' + h + ' HP', 'lg');
        rm.cleared = true;
        showRoomMsg('SHRINE', rm.data.desc);
    } else {
        log(rm.data.desc, 'li');
        rm.cleared = true;
        showRoomMsg('CHAMBER', rm.data.desc);
    }

    updUI();
    updEnemyHud();
    drawC();
}

function nextRoom() {
    if (S.curRoom < S.rooms.length - 1) {
        var rh = Math.round(S.maxHp * 0.08);
        var rm = Math.round(S.maxMp * 0.05);
        S.hp = Math.min(S.maxHp, S.hp + rh);
        S.mp = Math.min(S.maxMp, S.mp + rm);
        S.curRoom++;
        S.enemy = null;
        enterRoom();
    } else {
        log('Dive complete!', 'll');
        completeDive();
    }
}

function completeDive() {
    autobattle.active = false;
    clearTimeout(autobattle.timer);
    var abBtn = document.getElementById('autobattle-btn');
    if (abBtn) abBtn.className = '';
    S.inDive = false;
    S.hp = S.maxHp;
    S.mp = S.maxMp;
    var bonus = S.depth * 10 + S.level * 5;
    S.gold += bonus;
    S.totalGold += bonus;
    if (S.runLog) S.runLog.gold += bonus;
    log('Dive complete! +' + bonus + 'g bonus.', 'lg');

    if (Math.random() < 0.3) {
        var g = genGear();
        if (addGear(g)) {
            if (S.runLog) S.runLog.items.push({ name: g.name, rarity: g.rarity, type: 'gear' });
            log('Reward: ' + g.name + ' (' + g.rarity + ')', 'lg');
            trackRarity(g.rarity);
        }
    }
    if (Math.random() < 0.15) {
        var eq = genEquip();
        tryAutoEquip(eq) || S.inv.push(eq);
        if (S.runLog) S.runLog.items.push({ name: eq.name, rarity: eq.rarity, type: 'equip' });
        toast('REWARD: ' + eq.name, eq.rarity, 'drop');
        snd('equip');
        trackRarity(eq.rarity);
    }

    showRunSummary();
    refreshShop();
    setBtns('idle');
    updUI();
    drawC();
    hideRoomMsg();
    updEnemyHud();
    renderAbilityBar();
    checkAchievements();
}

function retreat() {
    autobattle.active = false;
    clearTimeout(autobattle.timer);
    var abBtn = document.getElementById('autobattle-btn');
    if (abBtn) abBtn.className = '';
    combatAnim.active = false;
    combatAnim.type = null;
    combatAnim.onComplete = null;
    S.inDive = false;
    S.enemy = null;
    S.hp = Math.max(Math.round(S.maxHp * 0.5), 1);
    S.mp = Math.round(S.maxMp * 0.3);
    log('Retreated. Machine cools down.', 'li');
    if (S.runLog) S.runLog.fled = true;
    showRunSummary();
    setBtns('idle');
    updUI();
    drawC();
    hideRoomMsg();
    updEnemyHud();
}

function doLoot() {
    var rm = S.rooms[S.curRoom];
    if (!rm || rm.type !== 'loot' || rm.looted) return;
    rm.looted = true;

    var d = rm.data;
    var mlt = frenzy.active ? 2 : 1;
    var ga = Math.round(d.gold * S.mStats.goldMul * mlt);
    S.gold += ga;
    S.totalGold += ga;
    if (S.runLog) S.runLog.gold += ga;
    log('Found ' + ga + ' gold!', 'll');
    snd('loot');

    if (d.gear) {
        if (addGear(d.gear)) {
            if (S.runLog) S.runLog.items.push({ name: d.gear.name, rarity: d.gear.rarity, type: 'gear' });
            log('Gear: ' + d.gear.name + ' (' + d.gear.rarity + ')', 'lg');
            toast(d.gear.rarity.toUpperCase() + ' GEAR: ' + d.gear.name, d.gear.rarity, d.gear.rarity + '-drop');
            snd(d.gear.rarity === 'unknown' ? 'myth' : d.gear.rarity === 'secret' ? 'myth' : d.gear.rarity === 'mythic' ? 'myth' : d.gear.rarity === 'legendary' ? 'leg' : 'loot');
            flashScreen(d.gear.rarity);
            trackRarity(d.gear.rarity);
        }
    }

    if (d.equip) {
        var autoEq = tryAutoEquip(d.equip);
        if (autoEq) {
            if (S.runLog) S.runLog.items.push({ name: d.equip.name, rarity: d.equip.rarity, type: 'equip' });
            log('Found+Equipped: ' + d.equip.name + ' (' + d.equip.rarity + ')', 'lg');
        } else {
            S.inv.push(d.equip);
            S.totalGears++;
            if (S.runLog) S.runLog.items.push({ name: d.equip.name, rarity: d.equip.rarity, type: 'equip' });
            log('Found: ' + d.equip.name + ' (' + d.equip.rarity + ') - not better', 'li');
        }
        toast(d.equip.rarity.toUpperCase() + ': ' + d.equip.name, d.equip.rarity, d.equip.rarity + '-drop');
        snd(d.equip.rarity === 'unknown' ? 'myth' : d.equip.rarity === 'secret' ? 'myth' : d.equip.rarity === 'mythic' ? 'myth' : d.equip.rarity === 'legendary' ? 'leg' : 'loot');
        flashScreen(d.equip.rarity);
        trackRarity(d.equip.rarity);
    }

    var lh = Math.round(S.maxHp * 0.1);
    S.hp = Math.min(S.maxHp, S.hp + lh);
    rm.cleared = true;
    updUI();
    drawC();
    checkAchievements();
}

function checkLevel() {
    while (S.xp >= S.xpNeed) {
        S.xp -= S.xpNeed;
        S.level++;
        S.xpNeed = Math.round(S.xpNeed * 1.45);
        recalcStats();
        S.hp = S.maxHp;
        S.mp = S.maxMp;
        log('LEVEL ' + S.level + '! HP:' + S.maxHp + ' ATK:' + S.pStats.atk + ' DEF:' + S.pStats.def, 'lg');
        toast('LEVEL ' + S.level + '!', 'legendary', 'achieve');
        snd('lvl');
        shake('hard');
        spawnParticles(20, '#facc15');
        flashScreen('legendary');
        ABILITIES.forEach(function (ab) {
            if (ab.unlock === S.level) log('NEW ABILITY: ' + ab.name + ' [' + ab.hotkey + ']!', 'lle');
        });
        checkAchievements();
        renderAbilityBar();
    }
}

function useConsumable(invIdx) {
    var g = S.inv[invIdx];
    if (!g || !g.id || !CONSUMABLES.find(function (c) { return c.id === g.id; })) {
        log('Not a consumable!', 'li');
        return;
    }
    var cDef = CONSUMABLES.find(function (c) { return c.id === g.id; });
    if (!cDef) {
        log('Unknown consumable!', 'li');
        return;
    }
    cDef.effect();
    S.inv.splice(invIdx, 1);
    S.selInv = -1;
    document.getElementById('detail-panel').innerHTML = '<h3 style="color:#555">Select an item</h3>';
    updUI();
    renderInv();
    renderAbilityBar();
    checkAchievements();
}

function showRunSummary() {
    var rl = S.runLog;
    if (!rl) return;

    var title = rl.fled ? 'DIVE ABORTED' : 'DIVE COMPLETE';
    var titleColor = rl.fled ? 'var(--hp)' : 'var(--gold)';

    var itemsHtml = '';
    if (rl.items.length === 0) {
        itemsHtml = '<div class="rs-empty">No items obtained</div>';
    } else {
        itemsHtml = rl.items.map(function (it) {
            var col = RC[it.rarity] || '#999';
            var icon = it.type === 'gear' ? String.fromCodePoint(0x2699) : String.fromCodePoint(0x1F5E1);
            return '<div class="rs-item">' +
                '<span class="rs-item-icon" style="color:' + col + '">' + icon + '</span>' +
                '<span class="rs-item-name" style="color:' + col + '">' + it.name + '</span>' +
                '<span class="rs-item-rarity" style="color:' + col + '">' + it.rarity.toUpperCase() + '</span>' +
                '</div>';
        }).join('');
    }

    var html =
        '<div class="rs-header">' +
            '<h2 style="color:' + titleColor + '">' + title + '</h2>' +
            '<span class="rs-depth">DEPTH ' + rl.depth + '</span>' +
        '</div>' +
        '<div class="rs-body">' +
            '<div class="rs-stats">' +
                '<div class="rs-stat"><span class="rs-stat-label">Enemies Slain</span><span class="rs-stat-val">' + rl.kills + '</span></div>' +
                '<div class="rs-stat"><span class="rs-stat-label">Bosses Felled</span><span class="rs-stat-val">' + rl.bosses + '</span></div>' +
                '<div class="rs-stat"><span class="rs-stat-label">Rooms Cleared</span><span class="rs-stat-val">' + rl.roomsCleared + '</span></div>' +
                '<div class="rs-stat"><span class="rs-stat-label">Gold Earned</span><span class="rs-stat-val" style="color:var(--gold)">' + rl.gold + 'g</span></div>' +
                '<div class="rs-stat"><span class="rs-stat-label">XP Gained</span><span class="rs-stat-val" style="color:var(--xp)">' + rl.xp + '</span></div>' +
                '<div class="rs-stat"><span class="rs-stat-label">Items Obtained</span><span class="rs-stat-val">' + rl.items.length + '</span></div>' +
            '</div>' +
            '<div class="rs-items">' +
                '<div class="rs-items-title">ITEMS OBTAINED</div>' +
                itemsHtml +
            '</div>' +
        '</div>' +
        '<div class="rs-footer">' +
            '<button onclick="closeRunSummary()">CONTINUE</button>' +
        '</div>';

    var panel = document.getElementById('run-summary-panel');
    panel.innerHTML = html;
    document.getElementById('run-summary-overlay').classList.add('on');
    snd(rl.fled ? 'eHit' : 'lvl');
}

function closeRunSummary() {
    document.getElementById('run-summary-overlay').classList.remove('on');
    S.runLog = null;
}
