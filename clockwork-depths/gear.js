function genGear(force) {
    var r = force || wRand(RW);
    var t = pick(GEAR_TYPES);
    var p = pick(GEAR_PFX[r]);
    var ilvl = gearIlvl();
    var sc = gearScale(ilvl);
    var ec = { common: 1, uncommon: 1, rare: 2, epic: 2, legendary: 3, mythic: 4, secret: 5, unknown: 6 }[r];
    var pe = GEAR_FX[r];
    var ef = [];
    var used = {};
    for (var i = 0; i < ec; i++) {
        var idx;
        do { idx = ri(0, pe.length - 1); } while (used[idx]);
        used[idx] = 1;
        ef.push(pe[idx]);
    }
    var mc = 0;
    for (var i = 0; i < S.mach.length; i++) {
        if (S.mach[i] && S.mach[i].type.id === t.id) mc++;
    }
    var sb = mc >= 2 ? mc * 5 : 0;
    var mul = RM[r];
    var val = Math.round(mul * (10 + ilvl * 2) * sc * (1 + sb / 100));
    return {
        id: S.nid++,
        type: t,
        rarity: r,
        prefix: p,
        name: p + ' ' + t.name,
        desc: t.desc,
        effects: ef,
        ilvl: ilvl,
        value: val,
        synergy: sb
    };
}

function addGear(g) {
    if (S.inv.length >= MAX_INV) {
        log('Inventory full! Scrap gear.', 'li');
        return false;
    }
    S.inv.push(g);
    S.totalGears++;
    return true;
}

function genEquip(force) {
    var r = force || wRand(RW);
    var t = pick(EQUIP_TYPES);
    var p = pick(EQUIP_PFX[r]);
    var mul = RM[r];
    var ilvl = gearIlvl();
    var sc = gearScale(ilvl);
    var stats = {};
    var dMul = sc * mul;
    for (var k in t.stats) {
        var mn = t.stats[k][0];
        var mx = t.stats[k][1];
        stats[k] = Math.round(lerp(mn, mx, 0.2 + Math.random() * 0.6) * dMul);
    }
    var aff = genGearAffixes(r, ilvl);
    for (var i = 0; i < aff.length; i++) {
        var a = aff[i];
        if (!stats[a.stat]) stats[a.stat] = 0;
        stats[a.stat] += a.value;
    }
    var val = Math.round(mul * (15 + ilvl * 3) * sc);
    var nameSuffix = '';
    for (var i = aff.length - 1; i >= 0; i--) {
        if (aff[i].name.indexOf('of ') === 0) { nameSuffix = ' ' + aff[i].name; break; }
    }
    return {
        id: 'eq_' + (S.nid++),
        type: t,
        rarity: r,
        prefix: p,
        name: p + ' ' + t.name + nameSuffix,
        slot: t.slot,
        icon: t.icon,
        desc: t.desc,
        stats: stats,
        affixes: aff,
        ilvl: ilvl,
        value: val
    };
}

function tryAutoEquip(eq) {
    var old = S.equip[eq.slot];
    if (!old) {
        equipItem(eq);
        return true;
    }
    if (eqScore(eq) > eqScore(old)) {
        equipItem(eq);
        return true;
    }
    return false;
}

function equipBest() {
    var best = null;
    var bestScore = -1;
    var bestIdx = -1;
    for (var i = 0; i < S.inv.length; i++) {
        var g = S.inv[i];
        if (g.slot && !isConsumable(g) && eqScore(g) > bestScore) {
            bestScore = eqScore(g);
            best = g;
            bestIdx = i;
        }
    }
    if (!best) {
        log('No equipment in inventory.', 'li');
        return;
    }
    if (tryAutoEquip(best)) {
        S.inv.splice(bestIdx, 1);
        log('Auto-equipped: ' + best.name + ' (' + best.rarity + ')', 'lg');
        snd('equip');
        toast('EQUIPPED: ' + best.name, best.rarity, 'drop');
    } else {
        log(best.name + ' is not better than current gear.', 'li');
    }
}

function clickEquip(slot) {
    var e = S.equip[slot];
    if (e) showDetail(e, 'equip');
}

function equipItem(eq) {
    var old = S.equip[eq.slot];
    if (old) {
        if (S.inv.length < MAX_INV) {
            S.inv.push(old);
            log('Replaced ' + old.name + ' (returned to inventory)', 'li');
        } else {
            var sv = Math.max(1, Math.round(old.value * 0.3));
            S.gold += sv;
            log('Replaced ' + old.name + ' (inventory full, +' + sv + 'g)', 'li');
        }
    }
    S.equip[eq.slot] = eq;
    recalcStats();
    updUI();
    log('Equipped ' + eq.name + ' (' + eq.rarity + ')', 'lg');
    snd('equip');
    trackRarity(eq.rarity);
}

function unequipSlot(slot) {
    var eq = S.equip[slot];
    if (!eq) return;
    if (S.inv.length >= MAX_INV) {
        log('Inventory full! Cannot unequip.', 'li');
        return;
    }
    S.equip[slot] = null;
    S.inv.push(eq);
    recalcStats();
    document.getElementById('detail-panel').innerHTML = '<h3 style="color:#555">Select an item</h3>';
    updUI();
    log('Unequipped ' + eq.name, 'li');
}

function equipFromInv(slot) {
    var idx = -1;
    for (var i = 0; i < S.inv.length; i++) {
        if (S.inv[i] && S.inv[i].type && S.inv[i].type.slot === slot && S.selInv === i) {
            idx = i;
            break;
        }
    }
    if (idx === -1) return;
    var eq = S.inv[idx];
    var old = S.equip[slot];
    if (old) {
        if (S.inv.length < MAX_INV) {
            S.inv[idx] = old;
            log('Replaced ' + old.name + ' (returned to inventory)', 'li');
        } else {
            var sv = Math.max(1, Math.round(old.value * 0.3));
            S.gold += sv;
            log('Replaced ' + old.name + ' (inventory full, +' + sv + 'g)', 'li');
            S.inv.splice(idx, 1);
        }
    } else {
        S.inv.splice(idx, 1);
    }
    S.equip[slot] = eq;
    S.selInv = -1;
    document.getElementById('detail-panel').innerHTML = '<h3 style="color:#555">Select an item</h3>';
    recalcStats();
    updUI();
    log('Equipped ' + eq.name + ' (' + eq.rarity + ')', 'lg');
    snd('equip');
    trackRarity(eq.rarity);
}

function trackRarity(r) {
    var ri = RARITIES.indexOf(r);
    if (ri > S.bestRarity) S.bestRarity = ri;
}

function showComparePopup(newEq) {
    var old = S.equip[newEq.slot];
    if (!old) return;
    var stats = new Set();
    for (var k in newEq.stats) stats.add(k);
    for (var k in old.stats) stats.add(k);
    var html = '<div class="cmp-title" style="color:' + RC[newEq.rarity] + '">' + newEq.name + '</div>';
    html += '<div class="cmp-vs"><div class="cmp-col">';
    html += '<div style="font-size:9px;color:#666;margin-bottom:3px">NEW</div>';
    stats.forEach(function (k) {
        var nv = newEq.stats[k] || 0;
        var ov = old.stats[k] || 0;
        var cls = nv > ov ? 'up' : nv < ov ? 'down' : 'same';
        html += '<div class="ds"><span>' + k.toUpperCase() + '</span><span class="' + cls + '">' + (nv > 0 ? '+' + nv : '-') + '</span></div>';
    });
    html += '</div><div class="cmp-col">';
    html += '<div style="font-size:9px;color:#666;margin-bottom:3px">CURRENT</div>';
    stats.forEach(function (k) {
        var nv = newEq.stats[k] || 0;
        var ov = old.stats[k] || 0;
        var cls = ov > nv ? 'up' : ov < nv ? 'down' : 'same';
        html += '<div class="ds"><span>' + k.toUpperCase() + '</span><span class="' + cls + '">' + (ov > 0 ? '+' + ov : '-') + '</span></div>';
    });
    html += '</div></div>';
    document.getElementById('detail-panel').innerHTML = html;
}

function placeGear(inv, mIdx) {
    if (isConsumable(S.inv[inv])) {
        log('Cannot place consumables in the machine!', 'li');
        return;
    }
    if (isEquip(S.inv[inv])) {
        log('Cannot place equipment in the machine!', 'li');
        return;
    }
    if (S.mach[mIdx]) S.inv.push(S.mach[mIdx]);
    S.mach[mIdx] = S.inv[inv];
    S.inv.splice(inv, 1);
    S.selInv = -1;
    snd('place');
    recalcMachine();
    updUI();
    checkAchievements();
}

function remMachine(mIdx) {
    if (!S.mach[mIdx]) return;
    if (S.inv.length >= MAX_INV) {
        log('Inventory full!', 'li');
        return;
    }
    S.inv.push(S.mach[mIdx]);
    S.mach[mIdx] = null;
    recalcMachine();
    updUI();
}

function scrapGear() {
    if (S.selInv < 0 || S.selInv >= S.inv.length) return;
    var g = S.selInv;
    if (isConsumable(S.inv[S.selInv])) {
        log('Use consumables instead of scrapping them!', 'li');
        return;
    }
    var v = Math.max(1, Math.round(S.inv[S.selInv].value * 0.4));
    S.gold += v;
    log('Scrapped ' + S.inv[S.selInv].name + ' for ' + v + 'g.', 'li');
    S.inv.splice(S.selInv, 1);
    S.selInv = -1;
    document.getElementById('detail-panel').innerHTML = '<h3 style="color:#555">Select an item</h3>';
    updUI();
}

function recalcMachine() {
    var s = {
        size: 4,
        enemyDen: 0,
        lootQ: 0,
        curse: 0,
        goldMul: 1,
        xpMul: 1,
        dropRate: 0,
        power: 0
    };
    for (var i = 0; i < S.mach.length; i++) {
        var g = S.mach[i];
        if (!g) continue;
        var mul = RM[g.rarity] || 1;
        s.power += Math.round(mul * 10);
        if (!g.effects) continue;
        for (var j = 0; j < g.effects.length; j++) {
            var ef = g.effects[j];
            var n = parseInt(ef);
            if (ef.indexOf('size') >= 0) s.size += Math.ceil(n / 3);
            if (ef.indexOf('enemies') >= 0) s.enemyDen += n;
            if (ef.indexOf('loot') >= 0) s.lootQ += n;
            if (ef.indexOf('curse') >= 0) s.curse += n;
            if (ef.indexOf('gold') >= 0 && ef.indexOf('%') >= 0) s.goldMul += n / 100;
            if (ef.indexOf('XP') >= 0) s.xpMul += n / 100;
            if (ef.indexOf('drop') >= 0) s.dropRate += n;
        }
    }
    s.size = clamp(s.size, 4, 18);
    s.goldMul = Math.round(s.goldMul * 10) / 10;
    s.xpMul = Math.round(s.xpMul * 10) / 10;
    S.mStats = s;
    updMachineUI();
}

function isConsumable(item) {
    if (!item || !item.id) return false;
    return CONSUMABLES.some(function (c) { return c.id === item.id; });
}

function isEquip(item) {
    return item && item.type && item.type.slot && item.stats && !item.effects;
}
