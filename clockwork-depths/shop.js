function genShopItems() {
    var items = [];
    for (var i = 0; i < 3; i++) {
        var g = genGear();
        var price = Math.round(SHOP_RARITY_MULT[g.rarity] * (15 + S.depth * 3));
        items.push({ type: 'gear', item: g, price: price, sold: false });
    }
    for (var i = 0; i < 2; i++) {
        var eq = genEquip();
        var price = Math.round(SHOP_RARITY_MULT[eq.rarity] * (25 + S.depth * 5));
        items.push({ type: 'equip', item: eq, price: price, sold: false });
    }
    var cPick = CONSUMABLES[ri(0, CONSUMABLES.length - 1)];
    items.push({
        type: 'consumable',
        item: Object.assign({}, cPick),
        price: cPick.price,
        sold: false
    });
    S.shop = items;
}

function openShop() {
    if (!audioCtx) initAudio();
    if (!S.shop || S.shop.length === 0) genShopItems();
    document.getElementById('shop-overlay').classList.add('on');
    renderShop();
}

function closeShop() {
    document.getElementById('shop-overlay').classList.remove('on');
}

function renderShop() {
    document.getElementById('shop-gold').textContent = S.gold + 'g';
    var grid = document.getElementById('shop-grid');
    grid.innerHTML = '';
    var rb = document.getElementById('reroll-btn');
    rb.disabled = S.gold < 50;

    S.shop.forEach(function (si, idx) {
        var div = document.createElement('div');
        div.className = 'shop-item' + (si.sold ? ' sold' : '') + (S.gold < si.price && !si.sold ? ' cant-afford' : '');

        var ic, desc;
        var nameCol = RC[si.item.rarity] || '#999';

        if (si.type === 'gear') {
            ic = si.item.type.icon;
            desc = si.item.effects.join(', ');
        } else if (si.type === 'equip') {
            ic = si.item.icon;
            desc = Object.entries(si.item.stats).map(function (p) {
                return '+' + p[1] + ' ' + p[0].toUpperCase();
            }).join(', ');
        } else {
            ic = si.item.icon;
            desc = si.item.desc;
        }

        div.innerHTML =
            '<div class="si-icon" style="color:' + nameCol + '">' + ic + '</div>' +
            '<div class="si-name" style="color:' + nameCol + '">' + si.item.name + '</div>' +
            '<div class="si-type">' + (si.item.rarity || 'common').toUpperCase() + ' ' + si.type + '</div>' +
            '<div class="si-desc">' + desc + '</div>' +
            '<div class="si-price">' + si.price + 'g</div>';

        if (!si.sold) {
            div.onclick = function () { buyItem(idx); };
        }
        grid.appendChild(div);
    });
}

function buyItem(idx) {
    var si = S.shop[idx];
    if (si.sold || S.gold < si.price) {
        log('Cannot afford ' + si.item.name + '!', 'li');
        return;
    }

    S.gold -= si.price;
    si.sold = true;
    snd('equip');

    if (si.type === 'consumable') {
        if (addGear(si.item)) {
            log('Bought ' + si.item.name + '!', 'lg');
            toast('BOUGHT: ' + si.item.name, si.item.rarity || 'common', 'drop');
        }
    } else if (si.type === 'gear') {
        if (addGear(si.item)) {
            log('Bought ' + si.item.name + '!', 'lg');
            toast('BOUGHT: ' + si.item.name, si.item.rarity, 'drop');
        }
    } else {
        var autoEq = tryAutoEquip(si.item);
        if (autoEq) {
            log('Bought+Equipped: ' + si.item.name + '!', 'lg');
            toast('EQUIPPED: ' + si.item.name, si.item.rarity, 'drop');
        } else {
            if (addGear(si.item)) {
                log('Bought ' + si.item.name + ' (not better than equipped)', 'li');
                toast('BOUGHT: ' + si.item.name, si.item.rarity, 'drop');
            }
        }
    }

    trackRarity(si.item.rarity);
    renderShop();
    updUI();
}

function rerollShop() {
    if (S.gold < 50) {
        log('Not enough gold to reroll!', 'li');
        return;
    }
    S.gold -= 50;
    snd('place');
    genShopItems();
    log('Shop rerolled!', 'lg');
    renderShop();
    updUI();
}

function refreshShop() {
    genShopItems();
    S.shopRefreshed = true;
    log('Shop refreshed!', 'lg');
}
