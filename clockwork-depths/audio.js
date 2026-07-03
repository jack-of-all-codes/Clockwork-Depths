var audioCtx = null;

function initAudio() {
    try {
        audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    } catch (e) {}
}

function snd(t) {
    if (!audioCtx) return;
    try {
        if (audioCtx.state === 'suspended') audioCtx.resume();
        var n = audioCtx.currentTime;

        function osc(f, tp, dur, ef, gain) {
            var o = audioCtx.createOscillator();
            var g = audioCtx.createGain();
            o.type = tp;
            o.frequency.setValueAtTime(f, n);
            if (ef) o.frequency.exponentialRampToValueAtTime(ef, n + dur);
            g.gain.setValueAtTime(0, n);
            g.gain.linearRampToValueAtTime(gain == null ? 0.1 : gain, n + 0.02);
            g.gain.exponentialRampToValueAtTime(0.001, n + dur);
            o.connect(g).connect(audioCtx.destination);
            o.start(n);
            o.stop(n + dur);
        }

        function arp(notes, tp, sp, gv) {
            notes.forEach(function (f, i) {
                var o = audioCtx.createOscillator();
                var g = audioCtx.createGain();
                o.type = tp;
                o.frequency.value = f;
                g.gain.setValueAtTime(0, n + i * sp);
                g.gain.linearRampToValueAtTime(gv, n + i * sp + 0.02);
                g.gain.exponentialRampToValueAtTime(0.001, n + i * sp + 0.2);
                o.connect(g).connect(audioCtx.destination);
                o.start(n + i * sp);
                o.stop(n + i * sp + 0.2);
            });
        }

        if (t === 'hit') {
            osc(150, 'sawtooth', 0.1, 50);
        } else if (t === 'crit') {
            osc(400, 'square', 0.2, 80);
            osc(800, 'sine', 0.25, 200);
        } else if (t === 'skill') {
            osc(300, 'sine', 0.35, 900);
        } else if (t === 'surge') {
            osc(200, 'sawtooth', 0.25, 800);
            osc(400, 'sine', 0.3, 1200);
        } else if (t === 'chain') {
            osc(150, 'square', 0.1, 50);
            osc(600, 'sine', 0.15, 200);
            osc(300, 'sawtooth', 0.2, 100);
        } else if (t === 'shield') {
            osc(440, 'sine', 0.3, 440);
            osc(660, 'sine', 0.25, 660);
        } else if (t === 'overclock') {
            arp([392, 494, 587, 784], 'triangle', 0.06, 0.08);
        } else if (t === 'eh') {
            osc(80, 'sawtooth', 0.12, 25);
            osc(120, 'triangle', 0.08, 40);
        } else if (t === 'eHit') {
            osc(60, 'sawtooth', 0.15, 20);
            osc(200, 'square', 0.08, 60);
            osc(100, 'triangle', 0.1, 30);
        } else if (t === 'loot') {
            arp([523, 659, 784, 1047], 'sine', 0.08, 0.08);
        } else if (t === 'leg') {
            arp([261, 329, 392, 523, 659, 784], 'sine', 0.1, 0.1);
        } else if (t === 'myth') {
            arp([261, 329, 392, 523, 659, 784, 1047, 1318], 'sine', 0.08, 0.12);
        } else if (t === 'lvl') {
            arp([392, 494, 587, 784, 988, 1175], 'triangle', 0.12, 0.1);
        } else if (t === 'dive') {
            var o = audioCtx.createOscillator();
            var g = audioCtx.createGain();
            o.type = 'sawtooth';
            o.frequency.setValueAtTime(100, n);
            o.frequency.exponentialRampToValueAtTime(30, n + 0.5);
            g.gain.setValueAtTime(0.06, n);
            g.gain.exponentialRampToValueAtTime(0.001, n + 0.6);
            o.connect(g).connect(audioCtx.destination);
            o.start(n);
            o.stop(n + 0.6);
        } else if (t === 'kill') {
            osc(200, 'square', 0.12, 600);
        } else if (t === 'place') {
            osc(440, 'sine', 0.1, 660);
        } else if (t === 'equip') {
            arp([440, 554, 659], 'sine', 0.06, 0.06);
        } else if (t === 'achieve') {
            arp([523, 659, 784, 1047, 1318], 'sine', 0.07, 0.1);
        } else if (t === 'dodge') {
            osc(800, 'sine', 0.06, 1200);
        } else if (t === 'hover') {
            osc(680, 'triangle', 0.03, 1000, 0.02);
        } else if (t === 'click') {
            osc(320, 'square', 0.05, 180, 0.05);
        }
    } catch (e) {}
}
