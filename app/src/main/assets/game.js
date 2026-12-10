'use strict';

const canvas = document.querySelector('#scene');
const ctx = canvas.getContext('2d');
const game = document.querySelector('#game');
const panel = document.querySelector('#panel');
const title = document.querySelector('#title');
const subtitle = document.querySelector('#subtitle');
const scoreLabel = document.querySelector('#score');
const recordLabel = document.querySelector('#record');
const hud = document.querySelector('#hud');
const action = document.querySelector('#action');
const menu = document.querySelector('#menu');
const garage = document.querySelector('#garage');
const carName = document.querySelector('#car-name');
const carOptions = [...document.querySelectorAll('.car-option')];
const music = document.querySelector('#music');
const musicToggle = document.querySelector('#music-toggle');

const width = 400;
const carX = 105;
const gateWidth = 64;
const maxDifficultyScore = 30;
const recordKey = 'flappy-vw-record';
const carKey = 'flappy-vw-car';
const musicKey = 'flappy-vw-music';

function readSetting(key) {
    try { return localStorage.getItem(key); } catch { return null; }
}

function saveSetting(key, value) {
    try { localStorage.setItem(key, value); } catch {}
}

let best = Math.max(0, Number(readSetting(recordKey)) || 0);
const savedCar = readSetting(carKey);
let selectedCar = carOptions.find(option => option.dataset.car === savedCar) || carOptions[0];
let musicEnabled = readSetting(musicKey) !== 'off';
const musicVolume = .35;
let musicShouldPlay = false;
let musicFadeTimer;
music.volume = 0;
const cycleDuration = 48;
let runTime = 0;
let height = 800;
let state = 'menu';
let y = height / 2;
let velocity = 0;
let distance = 0;
let score = 0;
let gates = [];
let previousTime;
let clock = 0;
let endedAt = 0;

function resize() {
    const rect = canvas.getBoundingClientRect();
    const oldHeight = height;
    height = width * rect.height / Math.max(1, rect.width);
    const scale = Math.min(devicePixelRatio || 1, 2);
    canvas.width = Math.max(1, Math.round(rect.width * scale));
    canvas.height = Math.max(1, Math.round(rect.height * scale));
    y *= height / oldHeight;
    for (const gate of gates) gate.center *= height / oldHeight;
}
new ResizeObserver(resize).observe(game);
resize();

function show(next) {
    state = next;
    if (next === 'playing') action.blur();
    panel.hidden = next === 'playing';
    hud.hidden = next !== 'playing';
    menu.hidden = next === 'menu';
    garage.hidden = next !== 'menu';
    syncMusic();
    recordLabel.textContent = best;
    if (next === 'menu') {
        title.innerHTML = 'Flappy <em>VW</em>';
        subtitle.textContent = 'Коснись экрана, чтобы взлететь. Лети между башнями.';
        action.innerHTML = 'Играть <span aria-hidden="true">→</span>';
    } else if (next === 'paused') {
        title.textContent = 'Пауза';
        subtitle.textContent = 'Счёт: ' + score;
        action.textContent = 'Продолжить';
    } else if (next === 'over') {
        title.textContent = 'Заезд окончен';
        subtitle.textContent = 'Счёт: ' + score;
        action.textContent = 'Играть снова';
        endedAt = performance.now();
    }
}

function selectCar(option) {
    selectedCar = option;
    carName.textContent = option.getAttribute('aria-label');
    for (const button of carOptions) button.setAttribute('aria-pressed', String(button === option));
}

for (const option of carOptions) {
    option.addEventListener('click', () => {
        selectCar(option);
        saveSetting(carKey, option.dataset.car);
    });
}
selectCar(selectedCar);

function syncMusic() {
    musicToggle.setAttribute('aria-pressed', String(musicEnabled));
    musicToggle.textContent = musicEnabled ? 'Музыка вкл.' : 'Музыка выкл.';
    const shouldPlay = musicEnabled && state === 'playing';
    if (shouldPlay === musicShouldPlay) return;

    musicShouldPlay = shouldPlay;
    clearInterval(musicFadeTimer);
    const from = music.volume;
    const target = shouldPlay ? musicVolume : 0;
    const duration = shouldPlay ? 380 : 720;
    const start = performance.now();

    if (shouldPlay && music.paused) music.play().catch(() => {});

    musicFadeTimer = setInterval(() => {
        const progress = Math.min(1, (performance.now() - start) / duration);
        const eased = progress * progress * (3 - 2 * progress);
        music.volume = from + (target - from) * eased;
        if (progress === 1) {
            clearInterval(musicFadeTimer);
            if (!shouldPlay) music.pause();
        }
    }, 20);
}

musicToggle.addEventListener('click', () => {
    musicEnabled = !musicEnabled;
    saveSetting(musicKey, musicEnabled ? 'on' : 'off');
    syncMusic();
});

function difficulty() {
    return Math.min(score, maxDifficultyScore) / maxDifficultyScore;
}

function addGate(x) {
    const previous = gates[gates.length - 1]?.center ?? height * 0.53;
    const center = Math.min(height * 0.72, Math.max(height * 0.28,
        previous + (Math.random() - 0.5) * Math.min(height * 0.34, 185)));
    const opening = 209 - 75 * difficulty();
    gates.push({ x, center, opening, passed: false });
}

function start() {
    y = height * 0.51;
    velocity = -220;
    score = 0;
    scoreLabel.textContent = score;
    distance = 0;
    runTime = 0;
    gates = [];
    addGate(width + 36);
    show('playing');
}

function pause() {
    if (state === 'playing') show('paused');
}
window.pauseGame = pause;
document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });
document.querySelector('#pause').addEventListener('click', pause);
menu.addEventListener('click', () => show('menu'));
action.addEventListener('click', () => {
    if (state === 'paused') show('playing');
    else if (state !== 'over' || performance.now() - endedAt > 250) start();
});
canvas.addEventListener('pointerdown', event => {
    if (event.isPrimary && event.button === 0 && state === 'playing') velocity = -322;
});
document.addEventListener('keydown', event => {
    if (event.repeat) return;
    if (event.code === 'Escape') pause();
    if (event.code === 'Space' && state === 'playing' &&
        !(event.target instanceof HTMLButtonElement)) {
        event.preventDefault();
        velocity = -322;
    }
});

function halfOpening(gate) {
    return Math.min(height * 0.48, gate.opening) / 2;
}

function update(dt) {
    runTime += dt;
    const speed = 140 + 110 * difficulty();
    distance += speed * dt;
    velocity = Math.min(570, velocity + 820 * dt);
    y += velocity * dt;
    if (y < 19 || y > height - 19) {
        show('over');
        return;
    }
    for (const gate of gates) {
        const halfGap = halfOpening(gate);
        gate.x -= speed * dt;
        if (gate.x < carX + 30 && gate.x + gateWidth > carX - 30 &&
            (y - 19 < gate.center - halfGap || y + 19 > gate.center + halfGap)) {
            show('over');
            return;
        }
        if (!gate.passed && gate.x + gateWidth < carX - 30) {
            gate.passed = true;
            score += 1;
            scoreLabel.textContent = score;
            if (score > best) {
                best = score;
                saveSetting(recordKey, String(best));
            }
        }
    }
    if (gates[0].x < -gateWidth - 10) gates.shift();
    const last = gates[gates.length - 1];
    const spacing = 237 - 32 * difficulty();
    if (last.x + spacing < width + 50) addGate(last.x + spacing);
}

function rect(x, yy, w, h, color) {
    ctx.fillStyle = color;
    ctx.fillRect(x, yy, w, h);
}

function daylightAt(elapsed) {
    const wave = (1 - Math.cos(elapsed / cycleDuration * Math.PI * 2)) / 2;
    const transition = Math.max(0, Math.min(1, (wave - .14) / .72));
    return transition * transition * (3 - 2 * transition);
}

function blendColor(night, day, light) {
    const channel = shift => {
        const first = (night >> shift) & 255;
        const second = (day >> shift) & 255;
        return Math.round(first + (second - first) * light);
    };
    return 'rgb(' + channel(16) + ',' + channel(8) + ',' + channel(0) + ')';
}

function city(scroll, elapsed) {
    const light = daylightAt(elapsed);
    const twilight = 4 * light * (1 - light);
    const sky = ctx.createLinearGradient(0, 0, 0, height);
    sky.addColorStop(0, blendColor(0x080d1a, 0x438cc7, light));
    sky.addColorStop(.58, blendColor(0x232741, 0xa2d3e2, light));
    sky.addColorStop(.76, blendColor(0x34304a, 0xe9d2bc, light));
    sky.addColorStop(.83, blendColor(0x50394c, 0xf6d8b1, light));
    sky.addColorStop(1, blendColor(0x101725, 0x7d8f9f, light));
    rect(0, 0, width, height, sky);

    ctx.save();
    ctx.globalAlpha = 1 - light;
    for (let i = 0; i < 53; i++) {
        const x = (i * 73.11) % width;
        const yy = ((i * 31.7) % 211) * height / 620;
        rect(x, yy, i % 8 === 0 ? 2 : 1, 1, i % 3 ? '#7886aa55' : '#c9d1e8aa');
    }
    ctx.beginPath();
    ctx.arc(295, height * .21, 17, 0, 2 * Math.PI);
    ctx.fillStyle = '#e6d9cd';
    ctx.fill();
    ctx.globalAlpha = light;
    const sunX = 105 + elapsed % cycleDuration / cycleDuration * 155;
    const sunY = height * (.30 - light * .14);
    const glow = ctx.createRadialGradient(sunX, sunY, 12, sunX, sunY, 66);
    glow.addColorStop(0, '#ffe6ad99');
    glow.addColorStop(1, '#ffe6ad00');
    rect(sunX - 66, sunY - 66, 132, 132, glow);
    ctx.beginPath();
    ctx.arc(sunX, sunY, 19, 0, 2 * Math.PI);
    ctx.fillStyle = '#ffeac2';
    ctx.fill();
    ctx.restore();
    if (twilight > 0) rect(0, 0, width, height, 'rgba(255,132,88,' + twilight * .20 + ')');

    for (let layer = 0; layer < 2; layer++) {
        const walls = layer ? blendColor(0x111827, 0x576a7a, light) : blendColor(0x27283a, 0x8c9fad, light);
        const roofs = layer ? blendColor(0x283043, 0x71879a, light) : blendColor(0x353449, 0xa3b3bf, light);
        const windows = [
            blendColor(0x8b684b, 0xacc4d0, light),
            blendColor(0x525d78, 0x91afc0, light),
            blendColor(0x13182a, 0x4b6579, light)
        ];
        const step = layer ? 69 : 43;
        const offset = scroll * (layer ? .31 : .13);
        const first = Math.floor(offset / step);
        for (let i = first; i < first + Math.ceil(width / step) + 2; i++) {
            const x = i * step - offset;
            const bottom = height * (layer ? .87 : .79);
            const top = bottom - height * ((layer ? .16 : .18) + ((i * 73 + 19) % 11) * .014);
            const w = step - (layer ? 10 : 4);
            rect(x, top, w, bottom - top, walls);
            rect(x + 2, top - 4, w - 4, 4, roofs);
            for (let row = 0; top + 13 + row * 14 < bottom; row++) {
                for (let col = 0; col < Math.floor(w / 9); col++) {
                    const light = (i * 13 + row * 7 + col * 3) % 9;
                    rect(x + 4 + col * 9, top + 10 + row * 14, 4, 6,
                        windows[light < 3 ? 0 : light === 4 ? 1 : 2]);
                }
            }
        }
    }
    rect(0, height * .87, width, height * .13, blendColor(0x0b111c, 0x343f4d, light));
    rect(0, height * .875, width, 2, '#473b4b');
    for (let i = 0; i < 8; i++) {
        const x = i * 65 - (scroll * .5 % 65);
        rect(x, height * .92, 24, 2, '#c4834b55');
    }
}

function tower(x, top, h, cappedAtTop) {
    const wall = ctx.createLinearGradient(x, 0, x + gateWidth, 0);
    wall.addColorStop(0, '#3a4454');
    wall.addColorStop(.15, '#1c2738');
    wall.addColorStop(1, '#101725');
    rect(x, top, gateWidth, h, wall);
    rect(x + 3, top, 2, h, '#657183');
    rect(x + gateWidth - 5, top, 2, h, '#333e52');
    for (let yy = top + 14; yy < top + h - 7; yy += 17) {
        for (let col = 0; col < 4; col++) {
            rect(x + 10 + col * 12, yy, 6, 6, (Math.round(yy / 17) + col) % 5 < 2 ? '#f0a74f' : '#090e18');
        }
    }
    const capY = cappedAtTop ? top : top + h - 5;
    rect(x, capY, gateWidth, 5, '#ffc266');
}

function drawCar(x, yy, size, angle) {
    ctx.save();
    ctx.translate(x, yy);
    ctx.rotate(angle);
    const light = ctx.createRadialGradient(size * .32, 0, 2, size * .32, 0, size * .48);
    light.addColorStop(0, '#ffb75552');
    light.addColorStop(1, '#ffac2e00');
    rect(size * -.16, size * -.48, size * .96, size * .96, light);
    const car = selectedCar.querySelector('img');
    if (car.complete && car.naturalWidth) {
        const h = size * car.naturalHeight / car.naturalWidth;
        ctx.drawImage(car, -size / 2, -h / 2, size, h);
    } else {
        const s = size / 100;
        ctx.scale(s, s);
        ctx.fillStyle = '#333b48';
        ctx.beginPath();
        ctx.moveTo(-47, 10);
        ctx.lineTo(-42, -7);
        ctx.lineTo(-24, -23);
        ctx.lineTo(13, -22);
        ctx.lineTo(34, -8);
        ctx.quadraticCurveTo(51, -5, 49, 16);
        ctx.lineTo(-42, 16);
        ctx.closePath();
        ctx.fill();
        rect(-24, -18, 38, 12, '#101b26');
        rect(27, 1, 17, 7, '#ffc266');
        for (const wheel of [-28, 29]) {
            ctx.beginPath();
            ctx.arc(wheel, 14, 10, 0, 2 * Math.PI);
            ctx.fillStyle = '#101218';
            ctx.fill();
        }
    }
    ctx.restore();
}

function frame(time) {
    if (previousTime === undefined) previousTime = time;
    const dt = Math.min(.033, (time - previousTime) / 1000);
    previousTime = time;
    if (state === 'playing') update(dt);
    if (state === 'menu') clock += dt;
    ctx.setTransform(canvas.width / width, 0, 0, canvas.height / height, 0, 0);
    city(state === 'menu' ? clock * 14 : distance, state === 'menu' ? 0 : runTime);
    if (state === 'menu') {
        const skySpace = panel.offsetTop / game.clientHeight * height;
        const previewSize = Math.min(282, Math.max(55, skySpace * 1.06));
        drawCar(width * .50, skySpace * .59 + Math.sin(clock * 2) * 5, previewSize, 0);
    } else {
        for (const gate of gates) {
            const halfGap = halfOpening(gate);
            const topEnd = gate.center - halfGap;
            const bottomStart = gate.center + halfGap;
            tower(gate.x, 0, topEnd, false);
            tower(gate.x, bottomStart, height - bottomStart, true);
        }
        drawCar(carX, y, 81, Math.min(.35, Math.max(-.22, velocity / 950)));
    }
    requestAnimationFrame(frame);
}

show('menu');
requestAnimationFrame(frame);
