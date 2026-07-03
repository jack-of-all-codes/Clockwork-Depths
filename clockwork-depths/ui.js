var _uiCache = null;
var _uiHoverTarget = null;
var _uiSfxSelector = 'button, [onclick], .erow, .ability-slot, .fbtn, .abtn, .gslot, .mslot, .shop-item';

document.addEventListener('mouseover', function (e) {
    var el = e.target && e.target.closest ? e.target.closest(_uiSfxSelector) : null;
    if (!el) return;
    if (_uiHoverTarget === el) return;
    _uiHoverTarget = el;
    snd('hover');
});

document.addEventListener('mouseout', function (e) {
    if (!_uiHoverTarget) return;
    if (!e.target || !e.target.closest) return;
    var el = e.target.closest(_uiSfxSelector);
    if (el !== _uiHoverTarget) return;
    var rt = e.relatedTarget;
    if (rt && _uiHoverTarget.contains(rt)) return;
    _uiHoverTarget = null;
});

document.addEventListener(window.PointerEvent ? 'pointerdown' : 'mousedown', function (e) {
    var el = e.target && e.target.closest ? e.target.closest(_uiSfxSelector) : null;
    if (el) snd('click');
});

function _cacheUI() {
    if (_uiCache) return _uiCache;
    _uiCache = {
        hpBar: document.getElementById('hp-bar'),
        hpTxt: document.getElementById('hp-txt'),
        mpBar: document.getElementById('mp-bar'),
        mpTxt: document.getElementById('mp-txt'),
        xpBar: document.getElementById('xp-bar'),
        xpTxt: document.getElementById('xp-txt'),
        lvl: document.getElementById('d-lvl'),
        depth: document.getElementById('d-depth'),
        gold: document.getElementById('d-gold'),
        atk: document.getElementById('d-atk'),
        def: document.getElementById('d-def'),
        smAtk: document.getElementById('sm-atk'),
        smDef: document.getElementById('sm-def'),
        smHp: document.getElementById('sm-hp'),
        smMp: document.getElementById('sm-mp'),
        smCrit: document.getElementById('sm-crit'),
        smDodge: document.getElementById('sm-dodge')
    };
    return _uiCache;
}

function updUI() {
    var c = _cacheUI();
    c.hpBar.style.width = (S.hp / S.maxHp * 100) + '%';
    c.hpTxt.textContent = S.hp + '/' + S.maxHp;
    c.mpBar.style.width = (S.mp / S.maxMp * 100) + '%';
    c.mpTxt.textContent = S.mp + '/' + S.maxMp;
    c.xpBar.style.width = (S.xp / S.xpNeed * 100) + '%';
    c.xpTxt.textContent = S.xp + '/' + S.xpNeed;
    c.lvl.textContent = S.level;
    c.depth.textContent = S.depth;
    c.gold.textContent = S.gold;
    c.atk.textContent = S.pStats.atk;
    c.def.textContent = S.pStats.def;
    c.smAtk.textContent = S.pStats.atk;
    c.smDef.textContent = S.pStats.def;
    c.smHp.textContent = S.maxHp;
    c.smMp.textContent = S.maxMp;
    c.smCrit.textContent = Math.round(S.pStats.crit) + '%';
    c.smDodge.textContent = Math.round(S.pStats.dodge) + '%';
    renderInv();
    renderMachine();
    renderEquip();
    updDropRates();
    renderAbilityBar();
}

function renderEquip() {
    ['weapon', 'armour', 'helmet', 'boots'].forEach(function (sl) {
        var eq = S.equip[sl];
        var el = document.querySelector('.erow[data-slot="' + sl + '"]');

        if (eq) {
            var st = Object.entries(eq.stats).map(function (p) {
                return '+' + p[1] + ' ' + p[0].toUpperCase();
            }).join(' ');

            el.className = 'erow';
            el.style.borderColor = RC[eq.rarity];
            el.innerHTML =
                '<span class="ei" style="color:' + RC[eq.rarity] + '">' + eq.icon + '</span>' +
                '<div class="ed">' +
                '<span class="es" style="color:' + RC[eq.rarity] + '80">' + sl + '</span>' +
                '<span class="en" style="color:' + RC[eq.rarity] + '">' + eq.name + '</span>' +
                '<span class="est">' + st + '</span>' +
                '</div>' +
                '<span class="dot" style="background:' + RC[eq.rarity] + '"></span>';
        } else {
            el.className = 'erow empty';
            el.style.borderColor = '';
            el.innerHTML =
                '<span class="ei">' + EQUIP_ICONS[sl] + '</span>' +
                '<div class="ed">' +
                '<span class="es">' + sl + '</span>' +
                '<span class="en" style="color:#444">Empty</span>' +
                '</div>';
        }
    });
}

function renderInv() {
    hideTT();
    var grid = document.getElementById('inv-grid');
    var f = S.filter === 'all' ? S.inv : S.inv.filter(function (g) {
        return g.rarity === S.filter;
    });

    var conCount = 0;
    for (var ci = 0; ci < S.inv.length; ci++) {
        if (isConsumable(S.inv[ci])) conCount++;
    }
    document.getElementById('inv-ct').textContent =
        S.inv.length + '/' + MAX_INV + (conCount > 0 ? ' (' + conCount + ')' : '');

    var frag = document.createDocumentFragment();
    for (var fi = 0; fi < f.length; fi++) {
        var g = f[fi];
        var ri = S.inv.indexOf(g);
        var s = document.createElement('div');
        var isCon = isConsumable(g);
        s.className = 'gslot' + (S.selInv === ri ? ' sel' : '');
        s.innerHTML =
            '<div class="rb" style="border:2px solid ' + RC[g.rarity] + ';opacity:.5"></div>' +
            '<span class="gi" style="color:' + RC[g.rarity] + '">' + (isCon ? g.icon : g.type.icon) + '</span>' +
            (isCon ? '<span style="position:absolute;top:1px;right:2px;font-size:10px;z-index:2">' + String.fromCodePoint(0x2699) + '</span>' : '');

        s.onclick = (function (idx, item, isC) {
            return function () {
                S.selInv = idx;
                showDetail(item, isC ? 'consumable' : (isEquip(item) ? 'equip' : 'gear'));
                renderInv();
            };
        })(ri, g, isCon);
        s.ondblclick = (function (idx, item, isC) {
            return function () {
                hideTT();
                if (isEquip(item)) {
                    if (tryAutoEquip(item)) {
                        S.inv.splice(S.inv.indexOf(item), 1);
                        log('Equipped: ' + item.name, 'lg');
                        snd('equip');
                        toast('EQUIPPED: ' + item.name, item.rarity, 'drop');
                        S.selInv = -1;
                        document.getElementById('detail-panel').innerHTML = '<h3 style="color:#555">Select an item</h3>';
                        updUI();
                    } else {
                        log(item.name + ' is not better than current gear.', 'li');
                    }
                } else {
                    var e = S.mach.indexOf(null);
                    if (e !== -1) placeGear(idx, e);
                }
            };
        })(ri, g, isCon);
        s.onmouseenter = (function (item) {
            return function (ev) { showTT(ev, item); };
        })(g);
        s.onmouseleave = hideTT;
        frag.appendChild(s);
    }
    grid.innerHTML = '';
    grid.appendChild(frag);
}

function renderMachine() {
    hideTT();
    var grid = document.getElementById('m-grid');
    var fc = 0;
    for (var i = 0; i < S.mach.length; i++) {
        if (S.mach[i]) fc++;
    }
    document.getElementById('m-ct').textContent = fc + '/' + MACH_SIZE;

    var filledSlots = [];
    var frag = document.createDocumentFragment();
    for (var i = 0; i < S.mach.length; i++) {
        var g = S.mach[i];
        var s = document.createElement('div');
        var cls = 'mslot';
        if (g) {
            cls += ' filled r-' + g.rarity;
            filledSlots.push(i);
        }
        s.className = cls;

        if (g) {
            var power = Math.round((RM[g.rarity] || 1) * 10);
            s.innerHTML =
                '<span class="m-rarity" style="background:' + RC[g.rarity] + ';box-shadow:0 0 4px ' + RC[g.rarity] + '"></span>' +
                '<span class="gi" style="color:' + RC[g.rarity] + ';animation-duration:' + (6 - RM[g.rarity]) + 's">' + g.type.icon + '</span>' +
                '<span class="m-power">' + power + '</span>';
            s.onclick = (function (item) { return function () { showDetail(item, 'gear'); }; })(g);
            s.ondblclick = (function (idx) { return function () { hideTT(); remMachine(idx); }; })(i);
            s.onmouseenter = (function (item) { return function (ev) { showTT(ev, item); }; })(g);
            s.onmouseleave = hideTT;
        } else {
            s.innerHTML = '<span class="m-num">' + (i + 1) + '</span>';
            s.onclick = (function (idx) {
                return function () {
                    if (S.selInv >= 0) placeGear(S.selInv, idx);
                };
            })(i);
        }

        frag.appendChild(s);
    }
    grid.innerHTML = '';
    grid.appendChild(frag);

    var traceSvg = grid.querySelector('.m-trace');
    if (traceSvg) traceSvg.remove();
    if (filledSlots.length > 1) {
        var svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        svg.classList.add('m-trace');
        svg.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:0';
        for (var t = 0; t < filledSlots.length; t++) {
            for (var u = t + 1; u < filledSlots.length; u++) {
                var a = filledSlots[t];
                var b = filledSlots[u];
                if (b - a === 1 || b - a === 4) {
                    var ax = (a % 4) * 25 + 12.5;
                    var ay = Math.floor(a / 4) * 25 + 12.5;
                    var bx = (b % 4) * 25 + 12.5;
                    var by = Math.floor(b / 4) * 25 + 12.5;
                    var line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
                    line.setAttribute('x1', ax + '%');
                    line.setAttribute('y1', ay + '%');
                    line.setAttribute('x2', bx + '%');
                    line.setAttribute('y2', by + '%');
                    line.setAttribute('stroke', 'rgba(184,115,51,0.12)');
                    line.setAttribute('stroke-width', '1');
                    svg.appendChild(line);
                }
            }
        }
        grid.appendChild(svg);
    }
}

function updDropRates() {
    var p = getDropChances();
    ['common', 'uncommon', 'rare', 'epic', 'legendary', 'mythic', 'secret', 'unknown'].forEach(function (r) {
        document.getElementById('dr-' + r).textContent = p[r] + '%';
    });
}

function showDetail(item, type) {
    var el = document.getElementById('detail-panel');
    var c = RC[item.rarity] || 'var(--copper2)';

    if (isConsumable(item)) {
        el.innerHTML =
            '<h3 style="color:' + c + '">' + item.name + '</h3>' +
            '<div style="color:#888;font-size:11px;margin-bottom:5px">CONSUMABLE</div>' +
            '<div style="color:#aaa;font-size:11px;font-style:italic;margin-bottom:7px">' + item.desc + '</div>' +
            '<div style="margin-top:8px"><button class="abtn" onclick="useConsumable(' + S.selInv + ')" style="width:100%">USE</button></div>' +
            '<div style="margin-top:5px;font-size:9px;color:#555">Single-use item. Effect applies immediately.</div>';
    } else if (type === 'gear') {
        el.innerHTML =
            '<h3 style="color:' + c + '">' + item.name + '</h3>' +
            '<div style="color:#888;font-size:11px;margin-bottom:5px">' + item.rarity.toUpperCase() + ' ' + item.type.name + '</div>' +
            '<div style="color:#aaa;font-size:11px;font-style:italic;margin-bottom:7px">' + item.desc + '</div>' +
            (item.effects ? item.effects.map(function (e) {
                return '<div class="ds"><span>' + e + '</span></div>';
            }).join('') : '') +
            '<div class="ds" style="margin-top:5px;border-top:1px solid #2a2a3a;padding-top:5px"><span>Value</span><b style="color:var(--gold)">' + item.value + 'g</b></div>' +
            (item.synergy > 0 ? '<div class="ds"><span>Synergy</span><b style="color:var(--brass)">+' + item.synergy + '%</b></div>' : '') +
            '<div style="margin-top:7px;font-size:10px;color:#555;line-height:1.5">Double-click gear to place in machine<br>Double-click machine to remove</div>';
    } else {
        var st = Object.entries(item.stats).map(function (p) {
            return '<div class="ds"><span>+' + String(p[1]).toUpperCase() + '</span><b>' + String(p[0]).toUpperCase() + '</b></div>';
        }).join('');

        var isCurrentlyEquipped = S.equip[item.slot] === item;
        var btnHtml = isCurrentlyEquipped
            ? '<div style="margin-top:8px"><button class="abtn" onclick="unequipSlot(\'' + item.slot + '\')" style="width:100%">UNEQUIP</button></div>'
            : '<div style="margin-top:8px"><button class="abtn" onclick="equipFromInv(\'' + item.slot + '\')" style="width:100%">EQUIP</button></div>';

        var affixHtml = '';
        if (item.affixes && item.affixes.length > 0) {
            affixHtml = '<div style="margin-top:5px;border-top:1px solid #2a2a3a;padding-top:5px">' +
                item.affixes.map(function (a) {
                    return '<div class="ds"><span style="color:#888">' + a.name + '</span><b style="color:var(--copper2)">+' + a.value + ' ' + a.stat.toUpperCase() + '</b></div>';
                }).join('') + '</div>';
        }

        var ilvlHtml = item.ilvl ? '<div class="ds"><span>Item Level</span><b style="color:#888">' + item.ilvl + '</b></div>' : '';

        el.innerHTML =
            '<h3 style="color:' + c + '">' + item.name + '</h3>' +
            '<div style="color:#888;font-size:11px;margin-bottom:5px">' + item.rarity.toUpperCase() + ' ' + item.type.name + '</div>' +
            '<div style="color:#aaa;font-size:11px;font-style:italic;margin-bottom:7px">' + item.desc + '</div>' +
            st +
            affixHtml +
            ilvlHtml +
            '<div class="ds" style="margin-top:5px;border-top:1px solid #2a2a3a;padding-top:5px"><span>Value</span><b style="color:var(--gold)">' + item.value + 'g</b></div>' +
            btnHtml;
    }
}

function showTT(ev, g) {
    var tt = document.getElementById('tooltip');
    tt.style.display = 'block';
    tt.style.left = (ev.clientX + 12) + 'px';
    tt.style.top = (ev.clientY - 8) + 'px';
    var c = RC[g.rarity] || 'var(--copper2)';

    tt.querySelector('.tn').textContent = g.name;
    tt.querySelector('.tn').style.color = c;

    if (isConsumable(g)) {
        tt.querySelector('.tt').textContent = 'CONSUMABLE';
        tt.querySelector('.te').textContent = g.desc;
        tt.querySelector('.tr').innerHTML = '<span style="color:var(--copper2)">Click to select, then USE in detail panel</span>';
    } else {
        tt.querySelector('.tt').textContent = g.rarity.toUpperCase() + ' ' + g.type.name;

        if (g.stats) {
            var statsHtml = Object.entries(g.stats).map(function (p) {
                return '+' + p[1] + ' ' + p[0].toUpperCase();
            }).join(' | ');
            if (g.affixes && g.affixes.length > 0) {
                statsHtml += '<br>' + g.affixes.map(function (a) {
                    return '<span style="color:#888">' + a.name + ':</span> +' + a.value + ' ' + a.stat.toUpperCase();
                }).join(' | ');
            }
            tt.querySelector('.te').innerHTML = statsHtml;
        } else if (g.effects) {
            tt.querySelector('.te').innerHTML = g.effects.map(function (e) {
                return '+ ' + e;
            }).join('<br>');
        } else {
            tt.querySelector('.te').textContent = g.desc || '';
        }

        var chancePct = getDropChances();
        var chance = g.rarity in chancePct ? chancePct[g.rarity] : '?';
        tt.querySelector('.tr').innerHTML =
            '<span style="color:' + c + '">' + g.rarity.toUpperCase() + ' drop rate</span>: ' +
            '<span class="chance" style="color:' + c + '">' + chance + '%</span>';
    }
}

function hideTT() {
    document.getElementById('tooltip').style.display = 'none';
}

function updMachineUI() {
    var ms = S.mStats;
    document.getElementById('ms-size').textContent = ms.size;
    document.getElementById('ms-enemies').textContent = ms.enemyDen > 15 ? 'Very High' : ms.enemyDen > 8 ? 'High' : ms.enemyDen > 3 ? 'Medium' : 'Low';
    document.getElementById('ms-loot').textContent = ms.lootQ > 20 ? 'Legendary' : ms.lootQ > 10 ? 'Rich' : ms.lootQ > 5 ? 'Good' : 'Basic';
    document.getElementById('ms-curse').textContent = Math.round(ms.curse) + '%';
    document.getElementById('ms-gold').textContent = 'x' + ms.goldMul;
    document.getElementById('ms-xp').textContent = 'x' + ms.xpMul;
    document.getElementById('ms-drop').textContent = (ms.dropRate || 0) > 0 ? '+' + Math.round(ms.dropRate) + '%' : '0%';
    document.getElementById('ms-power').textContent = ms.power;

    var powerEl = document.getElementById('ms-power');
    if (ms.power >= 150) { powerEl.style.color = '#ff3366'; }
    else if (ms.power >= 100) { powerEl.style.color = '#ff8c00'; }
    else if (ms.power >= 50) { powerEl.style.color = '#a855f7'; }
    else if (ms.power >= 20) { powerEl.style.color = '#3b82f6'; }
    else { powerEl.style.color = 'var(--brass)'; }

    var header = document.querySelector('#right-panel .pheader');
    if (ms.power >= 100) {
        header.style.textShadow = '0 0 8px rgba(255,140,0,.3)';
    } else {
        header.style.textShadow = 'none';
    }
}

function updEnemyHud() {
    var el = document.getElementById('enemy-hud');
    var bar = document.getElementById('ability-bar');
    var abBtn = document.getElementById('autobattle-btn');
    if (!S.enemy) {
        el.classList.remove('on');
        bar.classList.remove('on');
        abBtn.style.display = 'none';
        return;
    }
    el.classList.add('on');
    bar.classList.add('on');
    abBtn.style.display = 'flex';
    if (!abBtn.className) abBtn.className = 'off';
    var e = S.enemy;
    var c = RC[e.rarity];
    document.getElementById('e-name').textContent = (e.isBoss ? 'BOSS: ' : '') + e.name;
    document.getElementById('e-name').style.color = c;
    var pct = Math.max(0, e.hp / e.maxHp * 100);
    var fill = document.getElementById('e-fill');
    fill.style.width = pct + '%';
    if (pct > 50) {
        fill.style.background = 'linear-gradient(180deg,#22c55e,#15803d)';
        fill.style.boxShadow = '0 0 6px rgba(34,197,94,.3)';
    } else if (pct > 25) {
        fill.style.background = 'linear-gradient(180deg,#f59e0b,#b45309)';
        fill.style.boxShadow = '0 0 6px rgba(245,158,11,.3)';
    } else {
        fill.style.background = 'linear-gradient(180deg,#ef4444,#b91c1c)';
        fill.style.boxShadow = '0 0 6px rgba(239,68,68,.3)';
    }
    document.getElementById('e-hp').textContent = e.hp + ' / ' + e.maxHp;
}

function showRoomMsg(type, desc) {
    var el = document.getElementById('room-msg');
    el.style.opacity = '1';
    el.innerHTML = '<div class="rtype">' + type + '</div><div class="rdesc">' + (desc || '') + '</div>';
}

function hideRoomMsg() {
    document.getElementById('room-msg').style.opacity = '0';
}

function setBtns(mode) {
    var b = {
        d: document.getElementById('btn-dive'),
        c: document.getElementById('btn-combat'),
        f: document.getElementById('btn-flee'),
        l: document.getElementById('btn-loot'),
        n: document.getElementById('btn-next'),
        r: document.getElementById('btn-retreat'),
        sh: document.getElementById('btn-shop')
    };

    for (var k in b) b[k].disabled = true;

    if (mode === 'idle') {
        b.d.disabled = false;
        b.sh.disabled = false;
    } else if (mode === 'combat') {
        b.c.disabled = false;
        b.f.disabled = false;
        b.r.disabled = false;
    } else if (mode === 'loot') {
        b.l.disabled = false;
        b.n.disabled = false;
        b.r.disabled = false;
    } else if (mode === 'exploring') {
        b.n.disabled = false;
        b.r.disabled = false;
        b.sh.disabled = false;
    }
}

function setFilter(f, btn) {
    S.filter = f;
    document.querySelectorAll('.fbtn').forEach(function (b) {
        b.classList.remove('act');
    });
    btn.classList.add('act');
    renderInv();
}

// ============================================================
// EFFECTS: toast, log, notif, shake, particles, dmg, flash
// ============================================================

function toast(text, rarity, cls, icon, desc) {
    var container = document.getElementById('toast-container');
    while (container.children.length >= 5) {
        container.firstChild.remove();
    }
    var el = document.createElement('div');
    el.className = 'toast ' + (cls || 'drop');
    var ic = icon || String.fromCodePoint(0x2726);
    var ttl = text;
    var ttlColor = RC[rarity] || 'var(--copper2)';

    el.innerHTML =
        '<div class="toast-icon">' + ic + '</div>' +
        '<div class="toast-body">' +
        '<div class="toast-title" style="color:' + ttlColor + '">' + ttl + '</div>' +
        (desc ? '<div class="toast-desc">' + desc + '</div>' : '') +
        '<div class="toast-progress"><div class="toast-progress-fill" style="width:100%"></div></div>' +
        '</div>';

    container.appendChild(el);

    var dur = cls === 'achieve' ? 4000 : 2500;
    var fill = el.querySelector('.toast-progress-fill');
    var start = Date.now();
    var rafId;
    function updFill() {
        var elapsed = Date.now() - start;
        var pct = Math.max(0, 100 - (elapsed / dur * 100));
        fill.style.width = pct + '%';
        if (pct <= 0) {
            el.classList.add('out');
            setTimeout(function () { el.remove(); }, 300);
        } else {
            rafId = requestAnimationFrame(updFill);
        }
    }
    rafId = requestAnimationFrame(updFill);
}

function log(msg, cls) {
    var el = document.getElementById('event-log');
    var e = document.createElement('div');
    e.className = 'le ' + (cls || '');
    e.textContent = msg;
    el.appendChild(e);
    el.scrollTop = el.scrollHeight;
    while (el.children.length > 100) el.removeChild(el.firstChild);
}

function notif(text, type) {
    var n = document.createElement('div');
    n.className = 'notif' + (type === 'unknown' ? ' mythic' : type === 'secret' ? ' mythic' : type === 'mythic' ? ' mythic' : type === 'legendary' ? ' legendary' : '');
    n.textContent = text;
    document.body.appendChild(n);
    setTimeout(function () { n.remove(); }, (type === 'unknown' || type === 'secret' || type === 'mythic') ? 4000 : 3000);
}

function shake(intensity) {
    var el = document.getElementById('game-container');
    el.classList.remove('shake', 'shake-h');
    void el.offsetWidth;
    el.classList.add(intensity === 'hard' ? 'shake-h' : 'shake');
    setTimeout(function () {
        el.classList.remove('shake', 'shake-h');
    }, 400);
}

function spawnDmg(amt, crit, isEnemy) {
    var panel = document.getElementById('center-panel');
    while (panel.querySelectorAll('.dmg').length > 8) {
        panel.querySelector('.dmg').remove();
    }
    var el = document.createElement('div');
    el.className = 'dmg';
    el.textContent = (crit ? 'CRIT ' : '') + amt;

    var w = panel.offsetWidth;
    var h = panel.offsetHeight;

    if (isEnemy) {
        el.style.left = (w * 0.6 + Math.random() * w * 0.2) + 'px';
        el.style.top = (h * 0.55 + Math.random() * h * 0.15) + 'px';
    } else {
        el.style.left = (w * 0.2 + Math.random() * w * 0.2) + 'px';
        el.style.top = (h * 0.55 + Math.random() * h * 0.15) + 'px';
    }

    el.style.fontSize = crit ? '20px' : '14px';
    el.style.color = isEnemy
        ? (crit ? 'var(--mythic)' : 'var(--hp)')
        : (crit ? 'var(--legendary)' : 'var(--brass)');
    panel.appendChild(el);
    setTimeout(function () { if (el.parentNode) el.remove(); }, 1000);
}

function flashScreen(rarity) {
    var el = document.getElementById('screen-flash');
    if (rarity === 'unknown') {
        el.style.animation = 'flashMythic .8s forwards';
    } else if (rarity === 'secret') {
        el.style.animation = 'flashMythic .7s forwards';
    } else if (rarity === 'mythic') {
        el.style.animation = 'flashMythic .6s forwards';
    } else if (rarity === 'legendary') {
        el.style.animation = 'flashLegendary .5s forwards';
    } else if (rarity === 'epic') {
        el.style.animation = 'flashEpic .4s forwards';
    } else if (rarity === 'rare') {
        el.style.animation = 'flashGold .3s forwards';
    } else {
        return;
    }
    setTimeout(function () {
        el.style.animation = '';
        el.style.opacity = '0';
    }, 600);
}

function spawnParticles(count, color) {
    var existing = document.body.querySelectorAll('.kpart');
    while (existing.length > 30) {
        existing[0].remove();
        existing = document.body.querySelectorAll('.kpart');
    }
    var cp = document.getElementById('center-panel');
    var rect = cp.getBoundingClientRect();
    var cx = rect.left + rect.width / 2;
    var cy = rect.top + rect.height / 2;

    for (var i = 0; i < count; i++) {
        var p = document.createElement('div');
        p.className = 'kpart';
        p.style.background = color;
        p.style.left = cx + 'px';
        p.style.top = cy + 'px';
        var angle = Math.random() * Math.PI * 2;
        var dist = 40 + Math.random() * 80;
        p.style.setProperty('--dx', Math.cos(angle) * dist + 'px');
        p.style.setProperty('--dy', Math.sin(angle) * dist + 'px');
        document.body.appendChild(p);
        setTimeout(function () { if (p.parentNode) p.remove(); }, 700);
    }
}
