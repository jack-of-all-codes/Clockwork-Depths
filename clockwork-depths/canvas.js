var canvas, ctx;
var particles = [];
var frame = 0;
var sparkParticles = [];
var hitSparks = [];
var playerHitSparks = [];
var _cachedBG = null;
var _cachedBGSize = { w: 0, h: 0 };

function initCanvas() {
    canvas = document.getElementById('dungeon-canvas');
    ctx = canvas.getContext('2d');
    resizeC();
    window.addEventListener('resize', function () { _cachedBG = null; resizeC(); });
    requestAnimationFrame(loop);
}

function resizeC() {
    canvas.width = canvas.parentElement.clientWidth;
    canvas.height = canvas.parentElement.clientHeight;
}

function loop() {
    frame++;
    updateCombatAnim();
    drawC();
    requestAnimationFrame(loop);
}

// ============================================================
// MAIN DRAW DISPATCH
// ============================================================
function drawC() {
    if (!ctx) return;
    var w = canvas.width;
    var h = canvas.height;
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = '#06060c';
    ctx.fillRect(0, 0, w, h);

    if (S.enemy && S.inDive) {
        drawCombatScene(w, h);
    } else if (!S.inDive) {
        drawIdle(w, h);
    } else {
        drawMap(w, h);
    }
}

// ============================================================
// GEAR DRAWING HELPERS
// ============================================================
function _drawGearPath(c, x, y, r, t, angle, col) {
    c.save();
    c.translate(x, y);
    c.rotate(angle);
    c.beginPath();
    var ir = r * 0.7;
    var th = r * 0.3;
    for (var i = 0; i < t; i++) {
        var a1 = Math.PI * 2 / t * i;
        var a2 = a1 + Math.PI * 2 / t * 0.3;
        var a3 = a1 + Math.PI * 2 / t * 0.5;
        var a4 = a1 + Math.PI / 2 / t * 1.6;
        c.lineTo(Math.cos(a1) * ir, Math.sin(a1) * ir);
        c.lineTo(Math.cos(a2) * (ir + th), Math.sin(a2) * (ir + th));
        c.lineTo(Math.cos(a3) * (ir + th), Math.sin(a3) * (ir + th));
        c.lineTo(Math.cos(a4) * ir, Math.sin(a4) * ir);
    }
    c.closePath();
    c.strokeStyle = col;
    c.lineWidth = 1;
    c.stroke();
    c.beginPath();
    c.arc(0, 0, r * 0.2, 0, Math.PI * 2);
    c.stroke();
    c.restore();
}

function drawGear(ctx, x, y, r, t, angle, c) {
    _drawGearPath(ctx, x, y, r, t, angle, c);
}

// ============================================================
// IDLE SCREEN
// ============================================================
function drawIdle(w, h) {
    var cx = w / 2;
    var cy = h / 2;

    ctx.save();
    ctx.font = '900 28px Orbitron';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#b87333';
    ctx.globalAlpha = 0.5 + Math.sin(frame * 0.02) * 0.2;
    ctx.fillText('CLOCKWORK DEPTHS', cx, cy - 35);

    ctx.font = '13px "Share Tech Mono"';
    ctx.fillStyle = '#555';
    ctx.globalAlpha = 0.8;
    ctx.fillText('Depth:' + S.maxDepth + ' Gears:' + S.totalGears + ' Kills:' + S.totalKills, cx, cy + 5);

    ctx.font = '11px "Share Tech Mono"';
    ctx.fillStyle = '#444';
    ctx.fillText('Equip gear, build the Heart Machine, then DIVE.', cx, cy + 30);
    ctx.restore();

    drawGear(ctx, cx, cy - 100, 40, 10, frame * 0.01, '#b87333');
}

// ============================================================
// COMBAT SCENE
// ============================================================
function drawCombatScene(w, h) {
    var cx = w / 2;
    var cy = h / 2;
    var floorY = h * 0.72;

    // --- Screen shake ---
    var sx = 0;
    var sy = 0;
    if (combatAnim.active && combatAnim.type === 'enemy') {
        var shakeIntensity = Math.sin(combatAnim.progress * Math.PI) * 8;
        sx = (Math.random() - 0.5) * shakeIntensity;
        sy = (Math.random() - 0.5) * shakeIntensity * 0.6;
    }
    if (combatAnim.active && combatAnim.type === 'crit') {
        var shakeIntensity = Math.sin(combatAnim.progress * Math.PI) * 12;
        sx = (Math.random() - 0.5) * shakeIntensity;
        sy = (Math.random() - 0.5) * shakeIntensity * 0.6;
    }
    if (combatAnim.active && (combatAnim.type === 'surge' || combatAnim.type === 'chain')) {
        var shakeIntensity = Math.sin(combatAnim.progress * Math.PI) * 10;
        sx = (Math.random() - 0.5) * shakeIntensity;
        sy = (Math.random() - 0.5) * shakeIntensity * 0.5;
    }
    ctx.save();
    ctx.translate(sx, sy);

    // --- Background (cached) ---
    if (!_cachedBG || _cachedBGSize.w !== w || _cachedBGSize.h !== h) {
        var offscreen = document.createElement('canvas');
        offscreen.width = w;
        offscreen.height = h;
        var oc = offscreen.getContext('2d');

        var bgGrad = oc.createLinearGradient(0, 0, 0, h);
        bgGrad.addColorStop(0, '#06060c');
        bgGrad.addColorStop(0.6, '#0a0a14');
        bgGrad.addColorStop(1, '#0d0d18');
        oc.fillStyle = bgGrad;
        oc.fillRect(0, 0, w, h);

        // Background gears baked into cached bg
        for (var i = 0; i < 5; i++) {
            oc.save();
            oc.globalAlpha = 0.015;
            var gx = w * 0.15 + (w * 0.7 / 5) * i;
            var gy = floorY - 60;
            var gr = 20 + i * 8;
            _drawGearPath(oc, gx, gy, gr, 5 + i, 0, '#b87333');
            oc.restore();
        }

        // Vignette baked into cached bg
        var vigGrad = oc.createRadialGradient(w / 2, h / 2, h * 0.3, w / 2, h / 2, h * 0.9);
        vigGrad.addColorStop(0, 'rgba(0,0,0,0)');
        vigGrad.addColorStop(1, 'rgba(0,0,0,0.5)');
        oc.fillStyle = vigGrad;
        oc.fillRect(0, 0, w, h);

        // Floor baked into cached bg
        oc.strokeStyle = '#1e1e30';
        oc.lineWidth = 2;
        oc.beginPath();
        oc.moveTo(30, floorY);
        oc.lineTo(w - 30, floorY);
        oc.stroke();
        oc.strokeStyle = 'rgba(184,115,51,0.06)';
        oc.lineWidth = 1;
        oc.beginPath();
        oc.moveTo(40, floorY + 2);
        oc.lineTo(w - 40, floorY + 2);
        oc.stroke();

        _cachedBG = offscreen;
        _cachedBGSize = { w: w, h: h };
    }
    ctx.drawImage(_cachedBG, 0, 0);

    // --- Atmospheric particles ---
    drawAtmosphere(w, h, floorY);

    // --- Player ---
    var playerX = w * 0.3;
    var playerY = floorY;
    var pcol = S.equip.weapon ? '#c9a94e' : '#888';
    var isPlayerAttack = combatAnim.active && (
        combatAnim.type === 'player' || combatAnim.type === 'crit' ||
        combatAnim.type === 'surge' || combatAnim.type === 'chain'
    );

    // Player attack lunge
    if (isPlayerAttack) {
        var t = combatAnim.progress;
        var lunge = t < 0.5 ? Math.sin(t * Math.PI) : Math.sin((1 - t) * Math.PI);
        playerX += lunge * 80;
    }
    // Shield/Overclock: slight forward stance
    if (combatAnim.active && (combatAnim.type === 'shield' || combatAnim.type === 'overclock')) {
        playerX += 15;
    }
    // Player hit recoil
    if (combatAnim.active && combatAnim.type === 'enemy' && combatAnim.progress < 0.5) {
        playerX -= combatAnim.progress * 50;
    }

    drawPlayer(playerX, playerY, pcol, floorY);

    // --- Shield bubble effect ---
    if (combatAnim.active && combatAnim.type === 'shield') {
        drawShieldBubble(playerX, playerY);
    }

    // --- Overclock gears effect ---
    if (combatAnim.active && combatAnim.type === 'overclock') {
        drawOverclockGears(playerX, playerY);
    }

    // --- Slash trail ---
    if (isPlayerAttack) {
        drawSlashTrail(playerX, playerY, cx, cy, floorY);
    }

    // --- Surge beam ---
    if (combatAnim.active && combatAnim.type === 'surge') {
        drawSurgeBeam(playerX, playerY, cx, cy, floorY);
    }

    // --- Enemy ---
    var enemyX = w * 0.7;
    var enemyY = floorY;
    var eCol = RC[S.enemy.rarity] || '#ff4444';
    var isEnemyAttack = combatAnim.active && combatAnim.type === 'enemy';

    // Enemy attack lunge
    if (isEnemyAttack) {
        var t = combatAnim.progress;
        var lunge = t < 0.5 ? Math.sin(t * Math.PI) : Math.sin((1 - t) * Math.PI);
        enemyX -= lunge * 70;
    }
    // Enemy hit recoil
    if (isPlayerAttack && combatAnim.progress < 0.5) {
        enemyX += combatAnim.progress * 40;
    }

    drawEnemy(enemyX, enemyY, eCol, floorY);

    // --- Enemy attack claw ---
    if (isEnemyAttack) {
        drawEnemyAttack(enemyX, enemyY, eCol);
    }

    // --- Chain lightning bolts ---
    if (combatAnim.active && combatAnim.type === 'chain') {
        drawChainBolts(playerX, playerY, enemyX, enemyY, eCol);
    }

    // --- Hit sparks ---
    drawHitSparks();

    // --- Player hit sparks (enemy attack) ---
    drawPlayerHitSparks();

    // --- Impact flash ---
    if (combatAnim.enemyFlash > 0) {
        drawImpactFlash(cx, cy, eCol);
    }

    ctx.restore(); // end shake transform

    // --- Depth / room indicator ---
    ctx.font = '11px "Share Tech Mono"';
    ctx.fillStyle = '#555';
    ctx.textAlign = 'left';
    ctx.fillText('D:' + S.depth + ' R:' + (S.curRoom + 1) + '/' + S.rooms.length, 10, 20);
}

// ============================================================
// COMBAT BACKGROUND + FLOOR (cached in offscreen canvas)
// ============================================================

// ============================================================
// ATMOSPHERIC PARTICLES
// ============================================================
function drawAtmosphere(w, h, floorY) {
    if (sparkParticles.length < 15 && frame % 8 === 0) {
        sparkParticles.push({
            x: Math.random() * w,
            y: floorY - Math.random() * floorY * 0.6,
            vx: (Math.random() - 0.5) * 0.3,
            vy: -0.1 - Math.random() * 0.2,
            life: 80 + Math.random() * 60,
            max: 140,
            sz: 0.5 + Math.random() * 1.5
        });
    }

    ctx.save();
    ctx.fillStyle = '#b87333';
    var len = sparkParticles.length;
    for (var i = 0; i < len; i++) {
        var p = sparkParticles[i];
        p.x += p.vx + Math.sin(frame * 0.01 + i) * 0.2;
        p.y += p.vy;
        p.life--;
        if (p.life <= 0) {
            sparkParticles[i] = sparkParticles[--len];
            i--;
            continue;
        }
        ctx.globalAlpha = Math.min(1, p.life / 30) * 0.4;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.sz, 0, Math.PI * 2);
        ctx.fill();
    }
    sparkParticles.length = len;
    ctx.restore();
}

// ============================================================
// PLAYER CHARACTER
// ============================================================
function drawPlayer(px, py, pcol, floorY) {
    var isHurt = combatAnim.playerFlash > 0;
    var breathe = Math.sin(frame * 0.05) * 1.2;
    var weaponRarity = S.equip.weapon ? RARITIES.indexOf(S.equip.weapon.rarity) : 0;
    var wCol = S.equip.weapon ? (RC[S.equip.weapon.rarity] || '#9ca3af') : '#777';
    var armourRarity = S.equip.armour ? RARITIES.indexOf(S.equip.armour.rarity) : 0;
    var helmetRarity = S.equip.helmet ? RARITIES.indexOf(S.equip.helmet.rarity) : 0;
    var bodyCol = isHurt ? '#cc3333' : '#4a4a55';
    var plateCol = S.equip.armour ? (RC[S.equip.armour.rarity] || '#555') : '#3a3a45';
    var helmCol = S.equip.helmet ? (RC[S.equip.helmet.rarity] || '#666') : '#555';
    var isAttacking = combatAnim.active && (combatAnim.type === 'player' || combatAnim.type === 'crit' || combatAnim.type === 'surge' || combatAnim.type === 'chain');

    ctx.save();
    ctx.translate(px, py);

    // --- Aura for rare+ weapon ---
    if (weaponRarity >= 2) {
        ctx.save();
        for (var ring = 0; ring < 2; ring++) {
            ctx.globalAlpha = (0.04 + weaponRarity * 0.015) * (1 - ring * 0.4) + Math.sin(frame * 0.04) * 0.015;
            ctx.fillStyle = wCol;
            ctx.beginPath();
            ctx.arc(0, -30 + breathe, 28 + weaponRarity * 3 + ring * 8, 0, Math.PI * 2);
            ctx.fill();
        }
        ctx.restore();
    }

    // --- Shadow ---
    var shadowScale = isAttacking ? 1.1 : 1;
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.beginPath();
    ctx.ellipse(0, 2, 16 * shadowScale, 5, 0, 0, Math.PI * 2);
    ctx.fill();

    // --- Legs (mechanical, jointed) ---
    var legBend = isAttacking ? Math.sin(combatAnim.progress * Math.PI) * 3 : Math.sin(frame * 0.05) * 0.8;
    ctx.fillStyle = bodyCol;
    ctx.fillRect(-8, -4, 6, 12 + legBend);
    ctx.fillStyle = '#3a3a40';
    ctx.fillRect(-9, -4, 7, 3);
    ctx.fillStyle = '#2a2a30';
    ctx.fillRect(-8, 8 + legBend, 8, 5);
    ctx.fillStyle = '#1a1a1e';
    ctx.fillRect(-9, 11 + legBend, 9, 2);
    ctx.fillStyle = bodyCol;
    ctx.fillRect(2, -4, 6, 12 - legBend);
    ctx.fillStyle = '#3a3a40';
    ctx.fillRect(2, -4, 7, 3);
    ctx.fillStyle = '#2a2a30';
    ctx.fillRect(0, 8 - legBend, 8, 5);
    ctx.fillStyle = '#1a1a1e';
    ctx.fillRect(0, 11 - legBend, 9, 2);

    // --- Cape ---
    ctx.save();
    var capeWave = Math.sin(frame * 0.06) * 4;
    var capeWave2 = Math.sin(frame * 0.06 + 1) * 3;
    ctx.fillStyle = S.equip.armour ? shadeColor(plateCol, -0.15) : '#2a2a35';
    ctx.globalAlpha = 0.7;
    ctx.beginPath();
    ctx.moveTo(-10, -32 + breathe);
    ctx.quadraticCurveTo(-18 + capeWave, -20 + breathe, -14 + capeWave2, 0);
    ctx.quadraticCurveTo(-10, 2, -6, 0);
    ctx.lineTo(-6, -32 + breathe);
    ctx.closePath();
    ctx.fill();
    ctx.globalAlpha = 0.3;
    ctx.fillStyle = '#1a1a22';
    ctx.beginPath();
    ctx.moveTo(-8, -30 + breathe);
    ctx.quadraticCurveTo(-14 + capeWave, -18 + breathe, -10 + capeWave2, -2);
    ctx.lineTo(-6, -2);
    ctx.lineTo(-6, -30 + breathe);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // --- Body torso ---
    ctx.save();
    ctx.translate(0, breathe);
    ctx.fillStyle = bodyCol;
    ctx.beginPath();
    ctx.moveTo(-11, -34);
    ctx.lineTo(11, -34);
    ctx.lineTo(9, -4);
    ctx.lineTo(-9, -4);
    ctx.closePath();
    ctx.fill();

    if (S.equip.armour) {
        ctx.fillStyle = plateCol;
        ctx.globalAlpha = 0.85;
        ctx.beginPath();
        ctx.moveTo(-10, -32);
        ctx.lineTo(10, -32);
        ctx.lineTo(8, -8);
        ctx.lineTo(-8, -8);
        ctx.closePath();
        ctx.fill();
        ctx.globalAlpha = 0.2;
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.moveTo(-9, -31);
        ctx.lineTo(0, -31);
        ctx.lineTo(-2, -10);
        ctx.lineTo(-7, -10);
        ctx.closePath();
        ctx.fill();
        ctx.globalAlpha = 1;
    }

    // Chest gear (the "heart")
    ctx.save();
    ctx.translate(0, -20);
    ctx.rotate(frame * 0.02);
    ctx.strokeStyle = '#b87333';
    ctx.lineWidth = 1.2;
    ctx.globalAlpha = 0.6;
    _drawGearPath(ctx, 0, 0, 8, 8, 0, '#b87333');
    ctx.fillStyle = '#d4956b';
    ctx.globalAlpha = 0.5;
    ctx.beginPath();
    ctx.arc(0, 0, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.restore();

    ctx.strokeStyle = 'rgba(0,0,0,0.3)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(-5, -32);
    ctx.lineTo(-5, -6);
    ctx.moveTo(5, -32);
    ctx.lineTo(5, -6);
    ctx.stroke();

    // Shoulder pauldrons
    ctx.fillStyle = S.equip.armour ? plateCol : '#3a3a42';
    ctx.beginPath();
    ctx.arc(-11, -32, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(11, -32, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.15)';
    ctx.beginPath();
    ctx.arc(-12, -33, 2.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(10, -33, 2.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // --- Shield arm ---
    ctx.save();
    ctx.translate(0, breathe);
    ctx.fillStyle = bodyCol;
    ctx.fillRect(-16, -28, 5, 12);
    if (S.equip.armour) {
        ctx.fillStyle = plateCol;
        ctx.globalAlpha = 0.7;
        ctx.beginPath();
        ctx.moveTo(-20, -30);
        ctx.lineTo(-13, -30);
        ctx.lineTo(-13, -16);
        ctx.lineTo(-16, -13);
        ctx.lineTo(-20, -16);
        ctx.closePath();
        ctx.fill();
        ctx.globalAlpha = 0.5;
        ctx.strokeStyle = '#b87333';
        ctx.lineWidth = 1;
        _drawGearPath(ctx, -16.5, -22, 4, 6, frame * 0.03, '#b87333');
        ctx.globalAlpha = 1;
    } else {
        ctx.fillStyle = '#3a3a40';
        ctx.globalAlpha = 0.5;
        ctx.beginPath();
        ctx.arc(-18, -22, 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
    }
    ctx.restore();

    // --- Weapon arm + sword ---
    ctx.save();
    ctx.translate(0, breathe);
    ctx.translate(10, -28);
    var armRot;
    if (isAttacking) {
        armRot = -0.8 + combatAnim.progress * 2.2;
    } else if (combatAnim.active && combatAnim.type === 'shield') {
        armRot = -0.2;
    } else if (combatAnim.active && combatAnim.type === 'overclock') {
        armRot = -0.5 + Math.sin(frame * 0.3) * 0.3;
    } else {
        armRot = Math.sin(frame * 0.04) * 0.08;
    }
    ctx.rotate(armRot);

    ctx.fillStyle = bodyCol;
    ctx.fillRect(0, -2.5, 12, 5);
    ctx.fillStyle = '#3a3a40';
    ctx.beginPath();
    ctx.arc(0, 0, 2.5, 0, Math.PI * 2);
    ctx.fill();

    // Pommel
    ctx.fillStyle = shadeColor(wCol, -0.2);
    ctx.beginPath();
    ctx.arc(-2, 0, 2.5, 0, Math.PI * 2);
    ctx.fill();
    // Grip
    ctx.fillStyle = '#4a3520';
    ctx.fillRect(1, -2, 9, 4);
    ctx.strokeStyle = '#3a2818';
    ctx.lineWidth = 0.5;
    for (var g = 0; g < 4; g++) {
        ctx.beginPath();
        ctx.moveTo(2 + g * 2, -2);
        ctx.lineTo(3 + g * 2, 2);
        ctx.stroke();
    }
    // Crossguard
    ctx.fillStyle = wCol;
    ctx.fillRect(10, -3.5, 3, 7);
    ctx.fillStyle = shadeColor(wCol, 0.15);
    ctx.beginPath();
    ctx.arc(11.5, -3.5, 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(11.5, 3.5, 2, 0, Math.PI * 2);
    ctx.fill();
    // Blade
    var bladeGrad = ctx.createLinearGradient(13, -2, 13, 2);
    bladeGrad.addColorStop(0, '#e8e8f0');
    bladeGrad.addColorStop(0.5, '#c0c0c8');
    bladeGrad.addColorStop(1, '#a0a0a8');
    ctx.fillStyle = bladeGrad;
    ctx.beginPath();
    ctx.moveTo(13, -2.5);
    ctx.lineTo(36, -0.8);
    ctx.lineTo(39, 0);
    ctx.lineTo(36, 0.8);
    ctx.lineTo(13, 2.5);
    ctx.closePath();
    ctx.fill();
    // Blade fuller
    ctx.strokeStyle = 'rgba(180,180,200,0.5)';
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.moveTo(15, 0);
    ctx.lineTo(35, 0);
    ctx.stroke();
    // Blade edge highlight
    ctx.strokeStyle = 'rgba(255,255,255,0.4)';
    ctx.lineWidth = 0.6;
    ctx.beginPath();
    ctx.moveTo(14, -2);
    ctx.lineTo(37, -0.5);
    ctx.stroke();

    if (weaponRarity >= 2) {
        ctx.save();
        var glowA = 0.12 + weaponRarity * 0.03 + Math.sin(frame * 0.08) * 0.06;
        ctx.globalAlpha = glowA;
        ctx.strokeStyle = wCol;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(13, -3);
        ctx.lineTo(39, 0);
        ctx.lineTo(13, 3);
        ctx.stroke();
        ctx.globalAlpha = glowA * 0.4;
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.moveTo(13, -3);
        ctx.lineTo(39, 0);
        ctx.lineTo(13, 3);
        ctx.stroke();
        ctx.restore();
    }

    if (weaponRarity >= 4) {
        ctx.save();
        for (var wp = 0; wp < 3; wp++) {
            var wAngle = frame * 0.03 + wp * Math.PI * 2 / 3;
            var wDist = 12 + Math.sin(frame * 0.05 + wp) * 4;
            ctx.globalAlpha = 0.3 + Math.sin(frame * 0.1 + wp * 2) * 0.2;
            ctx.fillStyle = wCol;
            ctx.beginPath();
            ctx.arc(26 + Math.cos(wAngle) * wDist, Math.sin(wAngle) * wDist, 1.5, 0, Math.PI * 2);
            ctx.fill();
        }
        ctx.restore();
    }
    ctx.restore();

    // --- Head + Helmet ---
    ctx.save();
    ctx.translate(0, breathe);
    ctx.fillStyle = '#b89a6c';
    ctx.beginPath();
    ctx.arc(0, -42, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = S.equip.helmet ? helmCol : '#555';
    ctx.beginPath();
    ctx.arc(0, -43, 10, Math.PI, 0);
    ctx.lineTo(10, -40);
    ctx.lineTo(-10, -40);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#000';
    ctx.globalAlpha = 0.5;
    ctx.fillRect(-7, -42, 14, 3);
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#ffd700';
    ctx.globalAlpha = 0.7 + Math.sin(frame * 0.1) * 0.3;
    ctx.fillRect(-5, -42, 3, 2);
    ctx.fillRect(2, -42, 3, 2);
    ctx.globalAlpha = 0.08;
    ctx.fillRect(-7, -43, 6, 4);
    ctx.fillRect(1, -43, 6, 4);
    ctx.globalAlpha = 1;
    if (helmetRarity >= 2) {
        ctx.fillStyle = RC[S.equip.helmet.rarity] || '#a855f7';
        ctx.globalAlpha = 0.6;
        ctx.beginPath();
        ctx.moveTo(0, -53);
        ctx.lineTo(-3, -48);
        ctx.lineTo(3, -48);
        ctx.closePath();
        ctx.fill();
        ctx.globalAlpha = 1;
    }
    if (helmetRarity >= 3) {
        ctx.strokeStyle = '#b87333';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(0, -50);
        ctx.lineTo(0, -56 + Math.sin(frame * 0.08) * 2);
        ctx.stroke();
        ctx.fillStyle = '#ffd700';
        ctx.beginPath();
        ctx.arc(0, -56 + Math.sin(frame * 0.08) * 2, 1.5, 0, Math.PI * 2);
        ctx.fill();
    }
    ctx.restore();

    if (isHurt) {
        ctx.globalAlpha = combatAnim.playerFlash * 0.35;
        ctx.fillStyle = '#ff0000';
        ctx.beginPath();
        ctx.ellipse(0, -25, 18, 35, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
    }

    ctx.restore();
}

// ============================================================
// SLASH TRAIL
// ============================================================
function drawSlashTrail(playerX, playerY, cx, cy, floorY) {
    if (combatAnim.progress < 0.05 || combatAnim.progress > 0.8) return;

    var slashColor = combatAnim.type === 'skill' ? '#3b82f6'
        : combatAnim.type === 'crit' ? '#ffd700'
        : '#ffffff';

    var alpha = combatAnim.progress < 0.5
        ? combatAnim.progress * 2
        : (1 - combatAnim.progress) * 2;

    ctx.save();
    ctx.globalAlpha = alpha * 0.7;

    // Main arc
    ctx.strokeStyle = slashColor;
    ctx.lineWidth = combatAnim.type === 'crit' ? 4 : 3;

    var arcCx = (playerX + cx + 40) / 2 + 30;
    var arcCy = floorY - 40;
    var arcR = 30 + combatAnim.progress * 40;
    var arcStart = -Math.PI * 0.4 + combatAnim.progress * Math.PI * 0.8;

    ctx.beginPath();
    ctx.arc(arcCx, arcCy, arcR, arcStart - 0.4, arcStart + 0.4);
    ctx.stroke();

    // Glow pass
    ctx.globalAlpha = alpha * 0.25;
    ctx.lineWidth = combatAnim.type === 'crit' ? 8 : 6;
    ctx.beginPath();
    ctx.arc(arcCx, arcCy, arcR, arcStart - 0.4, arcStart + 0.4);
    ctx.stroke();

    // Secondary trail (thinner, more transparent)
    ctx.globalAlpha = alpha * 0.3;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(arcCx, arcCy, arcR + 8, arcStart - 0.3, arcStart + 0.3);
    ctx.stroke();

    // Crit extra flash
    if (combatAnim.type === 'crit') {
        ctx.globalAlpha = alpha * 0.4;
        ctx.fillStyle = '#ffd700';
        ctx.beginPath();
        ctx.arc(arcCx + 20, arcCy, 10 + combatAnim.progress * 15, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = alpha * 0.15;
        ctx.beginPath();
        ctx.arc(arcCx + 20, arcCy, 16 + combatAnim.progress * 20, 0, Math.PI * 2);
        ctx.fill();
    }

    // Skill extra effect
    if (combatAnim.type === 'skill') {
        ctx.globalAlpha = alpha * 0.3;
        ctx.fillStyle = '#3b82f6';
        ctx.beginPath();
        ctx.arc(arcCx + 15, arcCy - 5, 8 + combatAnim.progress * 12, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = alpha * 0.12;
        ctx.beginPath();
        ctx.arc(arcCx + 15, arcCy - 5, 14 + combatAnim.progress * 18, 0, Math.PI * 2);
        ctx.fill();
    }

    ctx.restore();
}

// ============================================================
// ENEMY CHARACTER
// ============================================================
function drawEnemy(ex, ey, eCol, floorY) {
    var isHurt = combatAnim.enemyFlash > 0;
    var ri = RARITIES.indexOf(S.enemy.rarity);
    var isBoss = S.enemy.isBoss;
    var eSize = isBoss ? 18 : 12;
    var bodyY = -50;
    var breathe = Math.sin(frame * 0.05 + 1) * 1.5;
    var darkCol = shadeColor(eCol, -0.35);
    var darkerCol = shadeColor(eCol, -0.5);
    var lightCol = shadeColor(eCol, 0.15);

    ctx.save();
    ctx.translate(ex, ey);

    // Shadow
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.beginPath();
    ctx.ellipse(0, 2, eSize + 5, 5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Aura rings for rare+
    if (ri >= 2) {
        ctx.save();
        var auraRings = Math.min(ri - 1, 5);
        for (var a = 0; a < auraRings; a++) {
            ctx.globalAlpha = 0.04 + Math.sin(frame * 0.04 + a * 0.8) * 0.02;
            ctx.fillStyle = eCol;
            ctx.beginPath();
            ctx.arc(0, bodyY + breathe, eSize + 12 + a * 6, 0, Math.PI * 2);
            ctx.fill();
        }
        ctx.restore();
    }

    // Boss aura - pulsing rings
    if (isBoss) {
        ctx.save();
        for (var ba = 0; ba < 3; ba++) {
            ctx.globalAlpha = 0.04 + Math.sin(frame * 0.03 + ba * 1.2) * 0.02;
            ctx.strokeStyle = eCol;
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.arc(0, bodyY + breathe, eSize + 22 + ba * 10 + Math.sin(frame * 0.02 + ba) * 3, 0, Math.PI * 2);
            ctx.stroke();
        }
        ctx.restore();
    }

    // --- Legs (mechanical, clawed) ---
    var legW = isBoss ? 5 : 3;
    var legSwing = Math.sin(frame * 0.04) * 2;
    ctx.fillStyle = isHurt ? '#ffffff' : darkCol;
    // Left leg
    ctx.save();
    ctx.translate(-eSize + 3, bodyY + eSize + breathe);
    ctx.rotate(legSwing * 0.05);
    ctx.fillRect(-legW/2, 0, legW, 14);
    ctx.fillStyle = isHurt ? '#ffffff' : darkerCol;
    ctx.beginPath();
    ctx.moveTo(-legW/2 - 1, 14);
    ctx.lineTo(0, 18);
    ctx.lineTo(legW/2 + 1, 14);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    // Right leg
    ctx.fillStyle = isHurt ? '#ffffff' : darkCol;
    ctx.save();
    ctx.translate(eSize - 3, bodyY + eSize + breathe);
    ctx.rotate(-legSwing * 0.05);
    ctx.fillRect(-legW/2, 0, legW, 14);
    ctx.fillStyle = isHurt ? '#ffffff' : darkerCol;
    ctx.beginPath();
    ctx.moveTo(-legW/2 - 1, 14);
    ctx.lineTo(0, 18);
    ctx.lineTo(legW/2 + 1, 14);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // --- Body (mechanical chassis) ---
    ctx.fillStyle = isHurt ? '#ffffff' : eCol;
    ctx.globalAlpha = 0.92;
    ctx.beginPath();
    ctx.moveTo(-eSize, bodyY + eSize + breathe);
    ctx.lineTo(eSize, bodyY + eSize + breathe);
    ctx.lineTo(eSize - 2, bodyY + breathe);
    ctx.lineTo(-eSize + 2, bodyY + breathe);
    ctx.closePath();
    ctx.fill();

    // Body inner gradient
    ctx.save();
    var bodyGrad = ctx.createLinearGradient(-eSize, bodyY, eSize, bodyY + eSize);
    bodyGrad.addColorStop(0, 'rgba(255,255,255,0.1)');
    bodyGrad.addColorStop(0.5, 'rgba(255,255,255,0)');
    bodyGrad.addColorStop(1, 'rgba(0,0,0,0.2)');
    ctx.fillStyle = bodyGrad;
    ctx.beginPath();
    ctx.moveTo(-eSize, bodyY + eSize + breathe);
    ctx.lineTo(eSize, bodyY + eSize + breathe);
    ctx.lineTo(eSize - 2, bodyY + breathe);
    ctx.lineTo(-eSize + 2, bodyY + breathe);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Body panel lines
    ctx.strokeStyle = isHurt ? '#cccccc' : 'rgba(0,0,0,0.25)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(-eSize + 3, bodyY + 3 + breathe);
    ctx.lineTo(eSize - 3, bodyY + 3 + breathe);
    ctx.moveTo(-eSize + 2, bodyY + eSize * 0.5 + breathe);
    ctx.lineTo(eSize - 2, bodyY + eSize * 0.5 + breathe);
    ctx.stroke();

    // Embedded gear on body (rotating)
    ctx.save();
    ctx.translate(0, bodyY + eSize * 0.5 + breathe);
    ctx.rotate(frame * 0.03 * (ri % 2 === 0 ? 1 : -1));
    ctx.globalAlpha = 0.3;
    _drawGearPath(ctx, 0, 0, eSize * 0.5, isBoss ? 10 : 8, 0, isHurt ? '#ffffff' : lightCol);
    ctx.globalAlpha = 1;
    ctx.restore();

    // Body markings for rare+
    if (ri >= 2) {
        ctx.save();
        ctx.globalAlpha = 0.2 + ri * 0.03;
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 0.8;
        for (var m = 0; m < 3; m++) {
            var my = bodyY + 4 + m * (eSize / 3) + breathe;
            ctx.beginPath();
            ctx.moveTo(-eSize + 4, my);
            ctx.lineTo(eSize - 4, my);
            ctx.stroke();
        }
        ctx.restore();
    }

    // --- Arms (mechanical, with claws) ---
    var armSwing = Math.sin(frame * 0.06) * 1.5;
    // Left arm
    ctx.save();
    ctx.translate(-eSize - 3, bodyY + 8 + breathe);
    ctx.rotate(armSwing * 0.04);
    ctx.fillStyle = isHurt ? '#ffffff' : darkCol;
    ctx.fillRect(-2, 0, 4, 12);
    // Claw
    ctx.fillStyle = isHurt ? '#ffffff' : darkerCol;
    ctx.beginPath();
    ctx.moveTo(-3, 12);
    ctx.lineTo(-1, 16);
    ctx.lineTo(0, 14);
    ctx.lineTo(1, 16);
    ctx.lineTo(3, 12);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    // Right arm
    ctx.save();
    ctx.translate(eSize + 3, bodyY + 8 + breathe);
    ctx.rotate(-armSwing * 0.04);
    ctx.fillStyle = isHurt ? '#ffffff' : darkCol;
    ctx.fillRect(-2, 0, 4, 12);
    ctx.fillStyle = isHurt ? '#ffffff' : darkerCol;
    ctx.beginPath();
    ctx.moveTo(-3, 12);
    ctx.lineTo(-1, 16);
    ctx.lineTo(0, 14);
    ctx.lineTo(1, 16);
    ctx.lineTo(3, 12);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // --- Head (skull-like mechanical) ---
    ctx.fillStyle = isHurt ? '#ffffff' : eCol;
    ctx.beginPath();
    ctx.arc(0, bodyY + breathe, eSize * 0.65, 0, Math.PI * 2);
    ctx.fill();

    // Head inner glow for rare+
    if (ri >= 2) {
        ctx.save();
        ctx.globalAlpha = 0.15 + ri * 0.04;
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(0, bodyY + breathe, eSize * 0.4, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 0.06 + ri * 0.02;
        ctx.beginPath();
        ctx.arc(0, bodyY + breathe, eSize * 0.6, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    }

    // Head plate (top half darker)
    ctx.fillStyle = isHurt ? '#dddddd' : darkCol;
    ctx.globalAlpha = 0.5;
    ctx.beginPath();
    ctx.arc(0, bodyY + breathe, eSize * 0.65, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
    ctx.globalAlpha = 1;

    // Head gear detail (small rotating gear on forehead)
    ctx.save();
    ctx.translate(0, bodyY - eSize * 0.2 + breathe);
    ctx.rotate(frame * 0.05);
    ctx.globalAlpha = 0.3;
    _drawGearPath(ctx, 0, 0, eSize * 0.25, 6, 0, isHurt ? '#ffffff' : lightCol);
    ctx.globalAlpha = 1;
    ctx.restore();

    // Eyes (glowing, menacing)
    var eyeOff = isBoss ? 5 : 3;
    var eyeSize = isBoss ? 4 : 3;
    var eyeColor = isHurt ? '#ff0000' : (ri >= 4 ? '#ff3366' : ri >= 2 ? '#ff6644' : '#ff4444');
    // Eye sockets
    ctx.fillStyle = '#000';
    ctx.globalAlpha = 0.6;
    ctx.beginPath();
    ctx.arc(-eyeOff, bodyY - 1 + breathe, eyeSize + 1, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(eyeOff, bodyY - 1 + breathe, eyeSize + 1, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
    // Eye glow
    ctx.fillStyle = eyeColor;
    ctx.globalAlpha = 0.85 + Math.sin(frame * 0.12 + 1) * 0.15;
    ctx.beginPath();
    ctx.arc(-eyeOff, bodyY - 1 + breathe, eyeSize, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(eyeOff, bodyY - 1 + breathe, eyeSize, 0, Math.PI * 2);
    ctx.fill();
    // Eye outer glow
    ctx.globalAlpha = 0.15;
    ctx.beginPath();
    ctx.arc(-eyeOff, bodyY - 1 + breathe, eyeSize * 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(eyeOff, bodyY - 1 + breathe, eyeSize * 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;

    // Mouth (gear-toothed maw for bosses)
    if (isBoss) {
        ctx.fillStyle = '#000';
        ctx.globalAlpha = 0.5;
        ctx.beginPath();
        ctx.ellipse(0, bodyY + 4 + breathe, 6, 2.5, 0, 0, Math.PI * 2);
        ctx.fill();
        // Teeth
        ctx.globalAlpha = 0.8;
        ctx.fillStyle = darkerCol;
        for (var tooth = 0; tooth < 5; tooth++) {
            var tx = -5 + tooth * 2.5;
            ctx.beginPath();
            ctx.moveTo(tx, bodyY + 2 + breathe);
            ctx.lineTo(tx + 1, bodyY + 6 + breathe);
            ctx.lineTo(tx + 2, bodyY + 2 + breathe);
            ctx.closePath();
            ctx.fill();
        }
        ctx.globalAlpha = 1;
    }

    // Core crystal (center of body, glowing)
    ctx.save();
    var corePulse = 0.5 + Math.sin(frame * 0.08) * 0.3;
    ctx.globalAlpha = corePulse * 0.6;
    ctx.fillStyle = isHurt ? '#ffffff' : lightCol;
    ctx.beginPath();
    ctx.arc(0, bodyY + eSize * 0.5 + breathe, 3 + isBoss, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = corePulse * 0.2;
    ctx.beginPath();
    ctx.arc(0, bodyY + eSize * 0.5 + breathe, 6 + isBoss * 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Hurt overlay
    if (isHurt) {
        ctx.globalAlpha = combatAnim.enemyFlash * 0.5;
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.ellipse(0, bodyY + breathe, eSize + 5, eSize + 20, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
    }

    ctx.restore();
}
// ============================================================
// ENEMY ATTACK ANIMATION
// ============================================================
function drawEnemyAttack(ex, ey, eCol) {
    if (combatAnim.progress < 0.05) return;

    var eSize = S.enemy.isBoss ? 18 : 12;
    var alpha = combatAnim.progress < 0.5
        ? combatAnim.progress * 2
        : (1 - combatAnim.progress) * 2;

    ctx.save();
    ctx.translate(ex, ey);

    // Claw swipe arc
    var swipeAngle = -0.8 + combatAnim.progress * 2.5;
    var reach = eSize + 15 + combatAnim.progress * 15;

    ctx.save();
    ctx.translate(-eSize - 5, -30);
    ctx.rotate(swipeAngle);

    // Energy claw trail
    ctx.globalAlpha = alpha * 0.2;
    ctx.strokeStyle = eCol;
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.arc(0, 0, reach, -0.3, 0.3);
    ctx.stroke();

    // Main claw
    ctx.globalAlpha = alpha * 0.9;
    ctx.fillStyle = eCol;
    ctx.fillRect(0, -2, 22, 4);
    // Claw blades (3 prongs)
    ctx.beginPath();
    ctx.moveTo(22, -6);
    ctx.lineTo(28, -2);
    ctx.lineTo(26, 0);
    ctx.lineTo(28, 2);
    ctx.lineTo(22, 6);
    ctx.closePath();
    ctx.fill();

    // Claw glow
    ctx.globalAlpha = alpha * 0.3;
    ctx.beginPath();
    ctx.moveTo(22, -8);
    ctx.lineTo(32, 0);
    ctx.lineTo(22, 8);
    ctx.closePath();
    ctx.fill();
    ctx.globalAlpha = alpha * 0.1;
    ctx.beginPath();
    ctx.moveTo(22, -12);
    ctx.lineTo(36, 0);
    ctx.lineTo(22, 12);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    ctx.restore();
}
// ============================================================
// HIT SPARKS
// ============================================================
function drawHitSparks() {
    if (combatAnim.enemyFlash <= 0) return;

    if (combatAnim.enemyFlash > 0.7 && hitSparks.length < 30) {
        var eX = canvas.width * 0.7;
        var eY = canvas.height * 0.72 - 30;
        for (var i = 0; i < 8; i++) {
            var angle = Math.random() * Math.PI * 2;
            var speed = 2 + Math.random() * 4;
            hitSparks.push({
                x: eX + (Math.random() - 0.5) * 20,
                y: eY + (Math.random() - 0.5) * 20,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed - 2,
                life: 15 + Math.random() * 10,
                max: 25,
                color: Math.random() > 0.5 ? '#ffd700' : '#ffffff'
            });
        }
    }

    ctx.save();
    var len = hitSparks.length;
    for (var i = 0; i < len; i++) {
        var s = hitSparks[i];
        s.x += s.vx;
        s.y += s.vy;
        s.vy += 0.15;
        s.life--;
        if (s.life <= 0) {
            hitSparks[i] = hitSparks[--len];
            i--;
            continue;
        }
        ctx.globalAlpha = s.life / s.max;
        ctx.fillStyle = s.color;
        ctx.beginPath();
        ctx.arc(s.x, s.y, 1.5, 0, Math.PI * 2);
        ctx.fill();
    }
    hitSparks.length = len;
    ctx.restore();
}

// ============================================================
// IMPACT FLASH
// ============================================================
function drawImpactFlash(cx, cy, eCol) {
    var flashAlpha = combatAnim.enemyFlash * 0.3;

    ctx.save();
    ctx.globalAlpha = flashAlpha;
    ctx.fillStyle = eCol;
    ctx.beginPath();
    ctx.arc(cx + 60, cy - 30, 15 + combatAnim.enemyFlash * 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = flashAlpha * 0.4;
    ctx.beginPath();
    ctx.arc(cx + 60, cy - 30, 22 + combatAnim.enemyFlash * 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
}

// ============================================================
// SURGE BEAM (Clockwork Surge ability)
// ============================================================
function drawSurgeBeam(px, py, ex, ey, floorY) {
    if (combatAnim.progress < 0.1 || combatAnim.progress > 0.85) return;

    var alpha = combatAnim.progress < 0.3
        ? combatAnim.progress / 0.3
        : combatAnim.progress > 0.6
            ? (1 - combatAnim.progress) / 0.25
            : 1;

    var beamStartX = px + 25;
    var beamStartY = py - 30;
    var beamEndX = ex - 15;
    var beamEndY = ey - 35;

    var progress = Math.min(1, (combatAnim.progress - 0.1) / 0.5);
    var curEndX = beamStartX + (beamEndX - beamStartX) * progress;
    var curEndY = beamStartY + (beamEndY - beamStartY) * progress;

    ctx.save();
    ctx.globalAlpha = alpha * 0.9;

    // Main beam
    ctx.strokeStyle = '#3b82f6';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(beamStartX, beamStartY);
    ctx.lineTo(curEndX, curEndY);
    ctx.stroke();

    // Glow pass
    ctx.globalAlpha = alpha * 0.3;
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(beamStartX, beamStartY);
    ctx.lineTo(curEndX, curEndY);
    ctx.stroke();

    // Inner beam
    ctx.globalAlpha = alpha * 0.9;
    ctx.strokeStyle = '#93c5fd';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(beamStartX, beamStartY);
    ctx.lineTo(curEndX, curEndY);
    ctx.stroke();

    // Core glow
    ctx.globalAlpha = alpha * 0.4;
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(beamStartX, beamStartY);
    ctx.lineTo(curEndX, curEndY);
    ctx.stroke();

    // Energy particles along beam
    if (progress > 0.3 && combatAnim.progress < 0.7) {
        ctx.globalAlpha = alpha * 0.6;
        ctx.fillStyle = '#60a5fa';
        for (var i = 0; i < 5; i++) {
            var t = (combatAnim.progress - 0.3 + i * 0.06) % 0.4;
            var px2 = beamStartX + (beamEndX - beamStartX) * t;
            var py2 = beamStartY + (beamEndY - beamStartY) * t;
            var flicker = Math.sin(frame * 0.3 + i * 2) * 3;
            ctx.beginPath();
            ctx.arc(px2 + flicker, py2 + flicker, 2, 0, Math.PI * 2);
            ctx.fill();
        }
    }

    ctx.restore();
}

// ============================================================
// SHIELD BUBBLE (Shield Block ability)
// ============================================================
function drawShieldBubble(px, py) {
    var t = combatAnim.progress;
    var scale = t < 0.3 ? t / 0.3 : t > 0.7 ? (1 - t) / 0.3 : 1;
    var alpha = scale * 0.5;
    var radius = 35 + scale * 10;

    ctx.save();
    ctx.translate(px, py - 25);
    ctx.globalAlpha = alpha;

    // Outer ring
    ctx.strokeStyle = '#3b82f6';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, Math.PI * 2);
    ctx.stroke();

    // Glow ring
    ctx.globalAlpha = alpha * 0.2;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, Math.PI * 2);
    ctx.stroke();
    ctx.globalAlpha = alpha;

    // Inner ring
    ctx.strokeStyle = '#93c5fd';
    ctx.lineWidth = 1;
    ctx.globalAlpha = alpha * 0.6;
    ctx.beginPath();
    ctx.arc(0, 0, radius - 6, 0, Math.PI * 2);
    ctx.stroke();

    // Hexagonal pattern
    ctx.globalAlpha = alpha * 0.3;
    ctx.strokeStyle = '#60a5fa';
    ctx.lineWidth = 0.5;
    for (var i = 0; i < 6; i++) {
        var a = Math.PI / 3 * i + frame * 0.02;
        var x1 = Math.cos(a) * radius;
        var y1 = Math.sin(a) * radius;
        var x2 = Math.cos(a + Math.PI / 3) * radius;
        var y2 = Math.sin(a + Math.PI / 3) * radius;
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
    }

    // Shield icon pulse
    ctx.globalAlpha = alpha * 0.8;
    ctx.fillStyle = '#3b82f6';
    ctx.font = '16px serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(String.fromCodePoint(0x1F6E1), 0, 0);

    ctx.restore();
}

// ============================================================
// OVERCLOCK GEARS (Overclock ability)
// ============================================================
function drawOverclockGears(px, py) {
    var t = combatAnim.progress;
    var alpha = t < 0.2 ? t / 0.2 : t > 0.7 ? (1 - t) / 0.3 : 1;
    var rot = frame * 0.08;

    ctx.save();
    ctx.translate(px, py - 30);
    ctx.globalAlpha = alpha * 0.7;

    // Large gear
    ctx.save();
    ctx.rotate(rot);
    drawGear(ctx, 0, 0, 22, 8, 0, '#ff8c00');
    ctx.restore();

    // Small gear
    ctx.save();
    ctx.rotate(-rot * 1.5);
    ctx.translate(18, -12);
    ctx.globalAlpha = alpha * 0.5;
    drawGear(ctx, 0, 0, 12, 6, 0, '#ffd700');
    ctx.restore();

    // Another small gear
    ctx.save();
    ctx.rotate(rot * 1.2);
    ctx.translate(-15, -10);
    ctx.globalAlpha = alpha * 0.5;
    drawGear(ctx, 0, 0, 10, 5, 0, '#ff8c00');
    ctx.restore();

    // Energy sparks
    ctx.globalAlpha = alpha * 0.6;
    ctx.fillStyle = '#ffd700';
    for (var i = 0; i < 4; i++) {
        var angle = rot * 2 + i * Math.PI / 2;
        var dist = 28 + Math.sin(frame * 0.15 + i) * 5;
        var sx = Math.cos(angle) * dist;
        var sy = Math.sin(angle) * dist;
        ctx.beginPath();
        ctx.arc(sx, sy, 1.5, 0, Math.PI * 2);
        ctx.fill();
    }

    ctx.restore();
}

// ============================================================
// CHAIN LIGHTNING BOLTS (Chain Lightning ability)
// ============================================================
function drawChainBolts(px, py, ex, ey, eCol) {
    if (combatAnim.progress < 0.15 || combatAnim.progress > 0.8) return;

    var alpha = combatAnim.progress < 0.3
        ? (combatAnim.progress - 0.15) / 0.15
        : combatAnim.progress > 0.6
            ? (1 - combatAnim.progress) / 0.2
            : 1;

    var startX = px + 20;
    var startY = py - 30;
    var endX = ex - 10;
    var endY = ey - 30;

    // Deterministic seed for consistent bolt shapes
    var seed = Math.floor(combatAnim.progress * 20);

    ctx.save();
    ctx.globalAlpha = alpha;

    for (var b = 0; b < 3; b++) {
        var offsetX = (b - 1) * 8;
        var offsetY = (b - 1) * 5;
        var segments = 8;

        ctx.strokeStyle = b === 0 ? '#ffffff' : b === 1 ? '#93c5fd' : '#60a5fa';
        ctx.lineWidth = b === 0 ? 2.5 : b === 1 ? 1.5 : 1;

        ctx.beginPath();
        ctx.moveTo(startX + offsetX, startY + offsetY);

        for (var s = 1; s <= segments; s++) {
            var t = s / segments;
            // Deterministic offset using seed + segment index
            var hash = ((seed * 7 + b * 13 + s * 31) % 100) / 100 - 0.5;
            var hash2 = ((seed * 11 + b * 17 + s * 37) % 100) / 100 - 0.5;
            var lx = startX + (endX - startX) * t + offsetX + hash * 20;
            var ly = startY + (endY - startY) * t + offsetY + hash2 * 15;
            if (s === segments) {
                lx = endX + offsetX;
                ly = endY + offsetY;
            }
            ctx.lineTo(lx, ly);
        }
        ctx.stroke();
    }

    if (combatAnim.progress > 0.4 && combatAnim.progress < 0.6) {
        ctx.globalAlpha = alpha * 0.5;
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(endX, endY, 8 + Math.sin(frame * 0.5) * 3, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = alpha * 0.2;
        ctx.beginPath();
        ctx.arc(endX, endY, 14 + Math.sin(frame * 0.5) * 5, 0, Math.PI * 2);
        ctx.fill();
    }

    ctx.restore();
}

// ============================================================
// PLAYER HIT SPARKS (enemy attacks player)
// ============================================================
function drawPlayerHitSparks() {
    if (combatAnim.playerFlash <= 0) return;

    if (combatAnim.playerFlash > 0.7 && playerHitSparks.length < 15) {
        var pX = canvas.width * 0.3;
        var pY = canvas.height * 0.72 - 30;
        for (var i = 0; i < 6; i++) {
            var angle = Math.random() * Math.PI * 2;
            var speed = 1.5 + Math.random() * 3;
            playerHitSparks.push({
                x: pX + (Math.random() - 0.5) * 16,
                y: pY + (Math.random() - 0.5) * 16,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed - 1.5,
                life: 12 + Math.random() * 8,
                max: 20,
                color: Math.random() > 0.3 ? '#ff4444' : '#ff8844'
            });
        }
    }

    ctx.save();
    var len = playerHitSparks.length;
    for (var i = 0; i < len; i++) {
        var s = playerHitSparks[i];
        s.x += s.vx;
        s.y += s.vy;
        s.vy += 0.12;
        s.life--;
        if (s.life <= 0) {
            playerHitSparks[i] = playerHitSparks[--len];
            i--;
            continue;
        }
        ctx.globalAlpha = s.life / s.max;
        ctx.fillStyle = s.color;
        ctx.beginPath();
        ctx.arc(s.x, s.y, 1.5, 0, Math.PI * 2);
        ctx.fill();
    }
    playerHitSparks.length = len;
    ctx.restore();
}

// ============================================================
// MAP SCREEN
// ============================================================
var mapParticles = [];

var ROOM_VIS = {
    enemy:  { icon: String.fromCodePoint(0x2694),  color: '#f06060', glow: 'rgba(240,96,96,',  label: 'COMBAT' },
    boss:   { icon: String.fromCodePoint(0x1F480),  color: '#ff4488', glow: 'rgba(255,68,136,', label: 'BOSS' },
    loot:   { icon: String.fromCodePoint(0x1F4E6),  color: '#e0b840', glow: 'rgba(224,184,64,',  label: 'LOOT' },
    trap:   { icon: String.fromCodePoint(0x26A0),   color: '#ffb020', glow: 'rgba(255,176,32,',  label: 'TRAP' },
    shrine: { icon: String.fromCodePoint(0x2726),   color: '#5090ff', glow: 'rgba(80,144,255,',  label: 'SHRINE' },
    empty:  { icon: String.fromCodePoint(0x2699),   color: '#606078', glow: 'rgba(96,96,120,',    label: '' }
};

function drawMap(w, h) {
    var rooms = S.rooms;
    if (!rooms.length) return;

    var n = rooms.length;
    var padX = 60;
    var padY = 50;
    var usableW = w - padX * 2;
    var usableH = h - padY * 2;

    var positions = [];
    var rows = Math.max(1, Math.min(3, Math.ceil(n / 4)));
    var nodesPerRow = Math.ceil(n / rows);
    var rowH = usableH / Math.max(1, rows);

    for (var i = 0; i < n; i++) {
        var row = Math.floor(i / nodesPerRow);
        var col = i % nodesPerRow;
        var rowCount = Math.min(nodesPerRow, n - row * nodesPerRow);
        var rowSpacing = usableW / Math.max(1, rowCount - 1 || 1);
        var x, y;
        if (rowCount === 1) {
            x = w / 2;
        } else {
            x = padX + col * rowSpacing;
        }
        y = padY + row * rowH + rowH / 2;

        if (row % 2 === 1) {
            x = w - padX - col * rowSpacing;
        }
        positions.push({ x: x, y: y });
    }

    ctx.save();

    for (var i = 0; i < n - 1; i++) {
        var a = positions[i];
        var b = positions[i + 1];
        var cleared = rooms[i].cleared;
        var isCurOrPast = i < S.curRoom || (i === S.curRoom && rooms[i].cleared);

        var grad = ctx.createLinearGradient(a.x, a.y, b.x, b.y);
        if (isCurOrPast) {
            grad.addColorStop(0, 'rgba(184,115,51,0.5)');
            grad.addColorStop(1, 'rgba(184,115,51,0.5)');
        } else {
            grad.addColorStop(0, 'rgba(60,60,80,0.35)');
            grad.addColorStop(1, 'rgba(60,60,80,0.35)');
        }

        ctx.strokeStyle = grad;
        ctx.lineWidth = isCurOrPast ? 2.5 : 1.5;
        ctx.setLineDash(isCurOrPast ? [] : [4, 4]);
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        var mx = (a.x + b.x) / 2;
        var my = (a.y + b.y) / 2 - (isCurOrPast ? 0 : 3);
        ctx.quadraticCurveTo(mx, my, b.x, b.y);
        ctx.stroke();
        ctx.setLineDash([]);

        if (isCurOrPast && Math.random() < 0.08 && mapParticles.length < 12) {
            var t = Math.random();
            mapParticles.push({
                x: a.x + (b.x - a.x) * t,
                y: a.y + (b.y - a.y) * t,
                vx: (Math.random() - 0.5) * 0.3,
                vy: -0.2 - Math.random() * 0.3,
                life: 40 + Math.random() * 30,
                max: 70,
                sz: 0.8 + Math.random() * 1.2
            });
        }
    }

    for (var i = 0; i < n; i++) {
        var rm = rooms[i];
        var px = positions[i].x;
        var py = positions[i].y;
        var cur = i === S.curRoom;
        var clr = rm.cleared;
        var fut = i > S.curRoom;
        var vis = ROOM_VIS[rm.type] || ROOM_VIS.empty;
        var rad = cur ? 24 : (rm.type === 'boss' ? 20 : 16);

        var bc = clr ? '#555' : vis.color;
        if (fut) bc = '#2a2a40';
        if (rm.cursed && !clr) bc = '#a855f7';
        if (cur) bc = vis.color;

        if (cur) {
            var pulse = 0.2 + Math.sin(frame * 0.04) * 0.12;
            ctx.save();
            ctx.globalAlpha = pulse;
            ctx.fillStyle = vis.color;
            ctx.beginPath();
            ctx.arc(px, py, rad + 14, 0, Math.PI * 2);
            ctx.fill();
            ctx.globalAlpha = pulse * 2.5;
            ctx.beginPath();
            ctx.arc(px, py, rad + 8, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
        }

        if (!cur && !clr && !fut) {
            ctx.save();
            ctx.globalAlpha = 0.08;
            ctx.fillStyle = bc;
            ctx.beginPath();
            ctx.arc(px, py, rad + 5, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
        }

        var bg = fut ? '#0e0e1a' : (clr ? '#16161f' : '#1a1a28');
        if (!clr && !fut && rm.type !== 'empty') bg = '#1e1a24';
        ctx.beginPath();
        ctx.arc(px, py, rad, 0, Math.PI * 2);
        ctx.fillStyle = bg;
        ctx.fill();

        ctx.strokeStyle = bc;
        ctx.lineWidth = cur ? 3 : (clr ? 1.5 : 2);
        ctx.stroke();

        if (!clr && !fut) {
            ctx.save();
            var igrad = ctx.createRadialGradient(px - rad * 0.25, py - rad * 0.25, 0, px, py, rad);
            igrad.addColorStop(0, 'rgba(255,255,255,0.08)');
            igrad.addColorStop(0.6, 'rgba(255,255,255,0.02)');
            igrad.addColorStop(1, 'rgba(0,0,0,0)');
            ctx.fillStyle = igrad;
            ctx.beginPath();
            ctx.arc(px, py, rad, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
        }

        ctx.save();
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';

        if (rm.type === 'enemy' || rm.type === 'boss') {
            ctx.font = (cur ? '22' : '16') + 'px serif';
            ctx.fillStyle = clr ? '#666' : (cur ? '#fff' : bc);
            ctx.fillText(vis.icon, px, py + 1);
        } else if (rm.type === 'loot') {
            ctx.font = (cur ? '22' : '16') + 'px serif';
            ctx.fillStyle = (rm.looted || clr) ? '#666' : '#e0c050';
            ctx.fillText(vis.icon, px, py + 1);
        } else if (rm.type === 'trap') {
            ctx.font = (cur ? '20' : '14') + 'px serif';
            ctx.fillStyle = clr ? '#666' : '#f5a623';
            ctx.fillText(vis.icon, px, py + 1);
        } else if (rm.type === 'shrine') {
            ctx.font = (cur ? '20' : '14') + 'px serif';
            ctx.fillStyle = clr ? '#666' : '#5b9cf6';
            ctx.fillText(vis.icon, px, py + 1);
        } else {
            ctx.font = (cur ? '20' : '14') + 'px serif';
            ctx.fillStyle = clr ? '#555' : '#7a7a8e';
            ctx.fillText(vis.icon, px, py + 1);
        }
        ctx.restore();

        if (clr && !cur) {
            ctx.save();
            ctx.strokeStyle = '#22c55e';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(px, py, rad + 3, 0, Math.PI * 2);
            ctx.stroke();
            ctx.globalAlpha = 0.15;
            ctx.lineWidth = 5;
            ctx.beginPath();
            ctx.arc(px, py, rad + 3, 0, Math.PI * 2);
            ctx.stroke();
            ctx.restore();
        }

        ctx.save();
        ctx.font = '9px "Share Tech Mono"';
        ctx.fillStyle = cur ? '#aaa' : '#555';
        ctx.textAlign = 'center';
        ctx.fillText(i + 1, px, py + rad + 14);

        if (cur && vis.label) {
            ctx.font = 'bold 8px "Orbitron"';
            ctx.fillStyle = '#ccc';
            ctx.fillStyle = bc;
            ctx.globalAlpha = 0.7 + Math.sin(frame * 0.06) * 0.3;
            ctx.fillText(vis.label, px, py - rad - 10);
        }
        ctx.restore();
    }

    var mLen = mapParticles.length;
    for (var i = 0; i < mLen; i++) {
        var p = mapParticles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.life--;
        if (p.life <= 0) {
            mapParticles[i] = mapParticles[--mLen];
            i--;
            continue;
        }
        ctx.globalAlpha = (p.life / p.max) * 0.4;
        ctx.fillStyle = '#b87333';
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.sz, 0, Math.PI * 2);
        ctx.fill();
    }
    mapParticles.length = mLen;
    ctx.globalAlpha = 1;

    if (particles.length < 12 && frame % 24 === 0) {
        particles.push({
            x: Math.random() * w,
            y: h + 2,
            vx: (Math.random() - 0.5) * 0.3,
            vy: -0.2 - Math.random() * 0.3,
            life: 180,
            max: 180,
            sz: 0.8 + Math.random() * 1.5,
            c: pick(['#b87333', '#c9a94e', '#6b6b7b'])
        });
    }

    ctx.save();
    var pLen = particles.length;
    for (var i = 0; i < pLen; i++) {
        var p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.life--;
        if (p.life <= 0) {
            particles[i] = particles[--pLen];
            i--;
            continue;
        }
        ctx.globalAlpha = (p.life / p.max) * 0.2;
        ctx.fillStyle = p.c;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.sz, 0, Math.PI * 2);
        ctx.fill();
    }
    particles.length = pLen;
    ctx.restore();

    ctx.font = '11px "Share Tech Mono"';
    ctx.fillStyle = '#555';
    ctx.textAlign = 'left';
    ctx.fillText('D:' + S.depth + ' R:' + (S.curRoom + 1) + '/' + rooms.length, 10, 20);
}

// ============================================================
// COLOR UTILITY
// ============================================================
var _shadeCache = {};
function shadeColor(color, percent) {
    var key = color + '|' + percent;
    if (_shadeCache[key]) return _shadeCache[key];
    var num = parseInt(color.replace('#', ''), 16);
    var amt = Math.round(2.55 * percent * 100);
    var R = Math.max(0, Math.min(255, (num >> 16) + amt));
    var G = Math.max(0, Math.min(255, (num >> 8 & 0x00FF) + amt));
    var B = Math.max(0, Math.min(255, (num & 0x0000FF) + amt));
    var result = '#' + (0x1000000 + R * 0x10000 + G * 0x100 + B).toString(16).slice(1);
    _shadeCache[key] = result;
    return result;
}

// ============================================================
// KEYBOARD
// ============================================================
document.addEventListener('keydown', function (e) {
    if (e.key === ' ') {
        e.preventDefault();
        if (!S.enemy && S.inDive) nextRoom();
        if (!S.inDive) startDive();
    }
    if (e.key === 'a' || e.key === 'A') { if (S.enemy) doCombat(); }
    if (e.key === 'f' || e.key === 'F') { if (S.enemy) doFlee(); }
    if (e.key === 'l' || e.key === 'L') {
        var rm = S.rooms[S.curRoom];
        if (rm && rm.type === 'loot' && !rm.looted) doLoot();
    }
    if (e.key === 'd' || e.key === 'D') { if (!S.inDive) startDive(); }
    if (e.key === 'r' || e.key === 'R') { if (S.inDive) retreat(); }
    if (e.key === 'j' || e.key === 'J') {
        if (document.getElementById('ach-overlay').classList.contains('on')) closeAch();
        else openAch();
    }
    if (e.key === 'b' || e.key === 'B') {
        if (!document.getElementById('shop-overlay').classList.contains('on')) openShop();
        else closeShop();
    }
    if (e.key === '1' && S.enemy) useAbility(0);
    if (e.key === '2' && S.enemy) useAbility(1);
    if (e.key === '3' && S.enemy) useAbility(2);
    if (e.key === '4' && S.enemy) useAbility(3);
});

// ============================================================
// INIT
// ============================================================
function startGame() {
    document.getElementById('splash').style.display = 'none';
    initAudio();
    if (!loadGame()) {
        S.hp = 300;
        S.maxHp = 300;
        S.mp = 100;
        S.maxMp = 100;
        S.level = 1;
        S.xp = 0;
        S.xpNeed = 100;
        S.gold = 0;
        S.depth = 0;
        S.maxDepth = 0;
        S.inv = [];
        S.mach = new Array(MACH_SIZE).fill(null);
        S.equip = { weapon: null, armour: null, helmet: null, boots: null };
        S.selInv = -1;
        S.nid = 0;
        S.totalGears = 0;
        S.totalKills = 0;
        S.bossKills = 0;
        S.totalGold = 0;
        S.bestRarity = 0;
        S.frenzyCount = 0;
        S.achUnlocked = {};
        recalcMachine();
        recalcStats();
    }
    initCanvas();
    setBtns('idle');
    updUI();
    renderAbilityBar();
    log('The Clockwork Depths await. Equip gear, build the Heart Machine, dive deep.', 'lg');
}

setInterval(function () {
    if (!frenzy.active && frenzy.meter > 0) {
        frenzy.meter = Math.max(0, frenzy.meter - 0.5);
        updFrenzyBar();
    }
}, 200);

setInterval(saveGame, 20000);

window.onload = function () {
    initCanvas();
};
