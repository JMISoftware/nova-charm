import { createGame, step, Controls, LEVELS, T, GROUND } from './logic.js';

const ctx = document.querySelector('canvas')!.getContext('2d')!;
const controls: Controls = { left: false, right: false, jump: false, charm: false, hit: false };
let game = createGame();

const buttons = document.querySelectorAll<HTMLButtonElement>('[data-k]');
for (let i = 0; i < buttons.length; i += 1) {
  const button = buttons[i];
  const key = button.dataset.k as keyof Controls;
  button.addEventListener('pointerdown', (e: PointerEvent) => {
    e.preventDefault();
    if (game.status !== 'play') game = createGame();
    controls[key] = true;
  });
  const pointerTypes = ['pointerup', 'pointercancel', 'pointerleave'];
  for (let j = 0; j < pointerTypes.length; j += 1) {
    const type = pointerTypes[j];
    button.addEventListener(type, () => { controls[key] = false; });
  }
}

const rect = (color: string, x: number, y: number, w: number, h: number) => {
  ctx.fillStyle = color;
  ctx.fillRect(x, y, w, h);
};
const circle = (color: string, x: number, y: number, r: number) => {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
};

function draw() {
  const camera = Math.max(0, game.x - 120);
  rect('#2b2150', 0, 0, 360, 360);
  ctx.save();
  ctx.translate(-camera, 0);
  [...LEVELS[game.level]].forEach((c, i) => {
    if (c !== '.') rect('#5a4a8a', i * T, GROUND, T, 80);
    if (c === 'B') rect('#8a72c4', i * T, GROUND - T, T - 2, T);
  });
  rect('#ffd84d', LEVELS[game.level].length * T - 30, GROUND - 80, 8, 80);

  for (const e of game.enemies) {
    if (e.ko) { rect('#777', e.x - 18, GROUND - 10, 36, 10); continue; }
    rect('#c94f4f', e.x - 10, GROUND - 30, 20, 30);
    circle('#e8b796', e.x, GROUND - 38, 9);
    if (e.stun > 0) { ctx.fillStyle = '#ff7ab8'; ctx.fillText('♥', e.x - 6, GROUND - 54); }
    else rect('#ddd', e.x + e.dir * 12 - 2, GROUND - 40, 4, 28);
  }

  const { x, y, face } = game;
  if (game.safe <= 0 || Math.floor(game.safe * 10) % 2) {
    rect('#ff5fa2', x - 12 - face * 4, y - 46, 16, 22);
    circle('#ff5fa2', x, y - 40, 12);
    circle('#ffd9bd', x + face * 2, y - 38, 9);
    rect('#222', x + face * 5, y - 41, 3, game.charm > 0 ? 1 : 4);
    rect('#3ad1c4', x - 9, y - 29, 18, 17);
    rect('#222', x - 8, y - 12, 6, 12);
    rect('#222', x + 2, y - 12, 6, 12);
    if (game.punch > 0.15) rect('#ffd9bd', x + (face > 0 ? 9 : -25), y - 26, 16, 6);
  }
  if (game.charm > 0) {
    ctx.fillStyle = '#ff7ab8';
    for (const d of [35, 65, 95]) ctx.fillText('♥', x + face * d - 6, y - 30 - d / 8);
  }
  ctx.restore();

  ctx.fillStyle = '#fff';
  ctx.fillText(`Nivel ${game.level + 1}  Vidas ${game.lives}  ${game.cooldown > 0 ? '' : 'Charm listo'}`, 10, 24);
  if (game.status !== 'play') {
    ctx.fillText(game.status === 'won' ? '¡Ganaste!' : 'Fin del juego', 130, 140);
    ctx.fillText('Tocá un botón para reiniciar', 70, 170);
  }
}

ctx.font = '18px sans-serif';
let last = performance.now();
function frame(now: number) {
  step(game, controls, Math.min((now - last) / 1000, 1 / 30));
  last = now;
  draw();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
