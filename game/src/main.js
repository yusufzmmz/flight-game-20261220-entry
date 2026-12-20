// MAGPIE MAGNET POST — main loop and screens: hangar board -> sortie -> report.
// One job per file: config (catalogue), world (simulation), terrain (country), plane
// (aircraft + chain), cockpit (instruments + HUD), screens (board/report), shots (poses).
import { AIRCRAFT, SORTIES, MODES, REFITS, FEATS } from './config.js';
import { newCareer, startSortie, stepFlight, dropChain, dropFlare } from './world.js';
import { drawSky, drawGround, drawWorldObjects, VIEW } from './terrain.js';
import { drawAircraft, drawChain } from './plane.js';
import { drawHud, drawCockpit } from './cockpit.js';
import { drawBoard, drawReport } from './screens.js';
import { bindInput, drainPressed } from './input.js';
import { startAudio, engineNote, toggleMute } from './audio.js';
import { poseShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');
bindInput(canvas);

let career = loadCareer();
let screen = 'board';
let game = null;
let last = performance.now();

const params = new URLSearchParams(location.search);
if (params.get('shot')) {
  const posed = poseShot(params.get('shot'), career);
  screen = posed.screen; game = posed.game;
}

function loadCareer() {
  try {
    const saved = JSON.parse(localStorage.getItem('magpie-magnet-post') || 'null');
    if (saved && typeof saved.stars === 'number') return { ...newCareer(), ...saved };
  } catch { /* fresh career */ }
  return newCareer();
}
function saveCareer() {
  try { localStorage.setItem('magpie-magnet-post', JSON.stringify(career)); } catch { /* private mode */ }
}

function launch() {
  startAudio();
  game = startSortie(career, career.sortie, 7 + career.sortie);
  // Mode flavours on the same sortie catalogue:
  if (career.mode === 1) { game.sortie = { ...game.sortie, par: 90 }; game.callout = 'CHAIN TRIAL — 90s, longest chain wins'; game.calloutT = 3; }
  if (career.mode === 2 && !game.rival) game.rival = { name: 'MIRA', paint: '#06d6a0', pace: 1.0, t: 0, x: game.from.x, y: game.from.y };
  if (career.mode === 3) { game.callout = 'STORM RESCUE — fronts bite harder'; game.calloutT = 3; }
  if (career.mode === 4) { // Landing School: start on a long final to the destination.
    game.x = game.to.x - Math.cos(game.to.heading) * 1700;
    game.y = game.to.y - Math.sin(game.to.heading) * 1700;
    game.heading = game.to.heading; game.alt = 520; game.callout = `LANDING SCHOOL — final to ${game.to.name}`; game.calloutT = 3;
  }
  screen = 'fly';
  status.textContent = `${game.sortie.name}. ${game.objective}`;
}

function settleCareer() {
  if (!game || game.settled) return;
  game.settled = true;
  if (game.grade && game.grade.marks > 0) {
    const stars = game.grade.marks >= 85 ? 3 : game.grade.marks >= 60 ? 2 : 1;
    if (!career.done[game.sortieIndex] || stars > career.done[game.sortieIndex]) {
      career.stars += stars - (career.done[game.sortieIndex] || 0);
      career.done[game.sortieIndex] = stars;
    }
    career.cash += game.score;
    const refit = REFITS.find((r) => !career.refits.includes(r));
    if (refit && career.cash > 400) { career.refits.push(refit); career.cash -= 200; }
    const feat = FEATS.find((f) => !career.feats.includes(f));
    if (feat && game.ringsHit >= 4) career.feats.push(feat);
    saveCareer();
  }
}

function handleKeys() {
  const pressed = drainPressed();
  for (const code of pressed) {
    if (code === 'KeyM') toggleMute();
    if (screen === 'board') {
      if (code === 'Enter' || code === 'Mouse') launch();
      if (code === 'ArrowDown') career.sortie = (career.sortie + 1) % SORTIES.length;
      if (code === 'ArrowUp') career.sortie = (career.sortie + SORTIES.length - 1) % SORTIES.length;
      if (code === 'Tab') {
        career.plane = (career.plane + 1) % AIRCRAFT.length;
        if (career.stars < AIRCRAFT[career.plane].stars) career.plane = 0;
      }
      if (code.startsWith('Digit')) {
        const m = Number(code.slice(5)) - 1;
        if (m >= 0 && m < MODES.length) career.mode = m;
      }
    } else if (screen === 'fly' && game) {
      if (code === 'KeyC') game.camera = game.camera === 'chase' ? 'cockpit' : 'chase';
      if (code === 'KeyP') game.paused = !game.paused;
      if (code === 'Escape') { screen = 'board'; game = null; }
      if (code === 'Space' || code === 'Mouse') {
        if (game.marks.some((m) => !m.lit) && !game.chain.length) dropFlare(game);
        else dropChain(game);
      }
      if (code === 'KeyF') dropFlare(game);
    } else if (screen === 'report') {
      if (code === 'Enter') { career.sortie = (career.sortie + 1) % SORTIES.length; launch(); }
      if (code === 'Escape') screen = 'board';
    }
  }
}

function drawFlight() {
  const dusk = game.sortieIndex === 7 ? 1 : 0;
  drawSky(ctx, game, dusk);
  drawGround(ctx, game);
  drawWorldObjects(ctx, game);
  if (game.camera === 'chase') {
    drawChain(ctx, game);
    drawAircraft(ctx, game);
  } else {
    drawCockpit(ctx, game);
  }
  drawHud(ctx, game, career);
}

function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  handleKeys();
  if (screen === 'board') drawBoard(ctx, career);
  else if (game) {
    if (screen === 'fly' && !params.get('shot')) {
      stepFlight(game, dt);
      engineNote(game.throttle, game.speed);
      if (game.finished) { settleCareer(); screen = 'report'; }
    }
    drawFlight();
    if (screen === 'report') drawReport(ctx, game, career);
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
