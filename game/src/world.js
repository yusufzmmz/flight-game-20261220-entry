// Flight simulation: throttle/turn/stall discipline, the magnet pod chain and its drag,
// fuel and hull consequences, rings, rescue flares, rival pace, weather fronts, graded landings.
import { AIRCRAFT, AIRFIELDS, SORTIES, RIVALS, FRONTS } from './config.js';
import { makeRandom } from './random.js';
import { held, input } from './input.js';
import { sfx } from './audio.js';

export const WORLD = { w: 4000, h: 3000 };
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

export function newCareer() {
  return { stars: 0, cash: 150, refits: [], feats: [], done: {}, plane: 0, sortie: 0, mode: 0 };
}

export function startSortie(career, sortieIndex, seed = 7) {
  const sortie = SORTIES[sortieIndex % SORTIES.length];
  const plane = AIRCRAFT[career.plane];
  const from = AIRFIELDS[sortie.from], to = AIRFIELDS[sortie.to];
  const rnd = makeRandom(seed * 131 + sortieIndex * 17 + 5);
  const rings = [];
  for (let i = 0; i < sortie.rings; i++) {
    const t = (i + 1) / (sortie.rings + 1);
    const bend = Math.sin(t * Math.PI * 2 + sortieIndex) * 420;
    const dx = to.x - from.x, dy = to.y - from.y, len = Math.hypot(dx, dy) || 1;
    rings.push({
      x: from.x + dx * t + (-dy / len) * bend, y: from.y + dy * t + (dx / len) * bend,
      alt: 260 + Math.sin(t * Math.PI) * 320 + rnd() * 80, hit: false, n: i + 1,
    });
  }
  const pods = [];
  for (let i = 0; i < Math.max(sortie.pods, sortie.kind === 'chain' ? 4 : 0); i++) {
    const t = 0.12 + (i / Math.max(1, sortie.pods)) * 0.55;
    pods.push({
      x: from.x + (to.x - from.x) * t + (rnd() - 0.5) * 520,
      y: from.y + (to.y - from.y) * t + (rnd() - 0.5) * 520,
      state: 'ground', hue: ['#ffd166', '#ef476f', '#06d6a0', '#4cc9f0'][i % 4],
    });
  }
  const marks = (sortie.kind === 'rescue' || sortie.kind === 'storm')
    ? [0.3, 0.55, 0.8].map((t) => ({ x: from.x + (to.x - from.x) * t + (rnd() - 0.5) * 300, y: from.y + (to.y - from.y) * t + (rnd() - 0.5) * 300, lit: false }))
    : [];
  const rival = sortie.kind === 'race' ? { ...RIVALS[sortieIndex % RIVALS.length], t: 0, x: from.x, y: from.y } : null;
  return {
    sortie, sortieIndex, plane, from, to, rings, pods, marks, rival,
    x: from.x, y: from.y, heading: Math.atan2(to.y - from.y, to.x - from.x),
    alt: 420, speed: 96, throttle: 0.62, bank: 0, pitch: 0, vspeed: 0,
    fuel: plane.fuel, hull: plane.hull, chain: [], trail: [], time: 0, score: 0,
    ringsHit: 0, delivered: 0, flares: 0, callout: '', calloutT: 0, banner: '',
    camera: 'chase', paused: false, finished: false, grade: null, stall: false, inFront: null,
    objective: objectiveText(sortie, 0, 0, 0),
  };
}

function objectiveText(sortie, ringsHit, delivered, flares) {
  if (sortie.kind === 'chain') return `Chain ${sortie.pods} pods and drop them on the target — delivered ${delivered}/${sortie.pods} · rings ${ringsHit}/${sortie.rings}`;
  if (sortie.kind === 'rescue') return `Flare ${3} rescue marks (${flares}/3) · rings ${ringsHit}/${sortie.rings} · then land`;
  if (sortie.kind === 'race') return `Beat your rival through ${sortie.rings} gates — rings ${ringsHit}/${sortie.rings}`;
  if (sortie.kind === 'storm') return `Cross the front, keep the hull whole · rings ${ringsHit}/${sortie.rings} · then land`;
  if (sortie.kind === 'landing') return `Thread ${sortie.rings} rings, then a graded landing — rings ${ringsHit}/${sortie.rings}`;
  return `Thread ${sortie.rings} gold rings — ${ringsHit}/${sortie.rings} · then land`;
}

function say(g, text, banner = '') { g.callout = text; g.calloutT = 2.6; if (banner) g.banner = banner; }

export function chainDrag(g) { return g.chain.length * 0.085; } // each pod steals climb + top speed

export function stepFlight(g, dt) {
  if (g.paused || g.finished) return;
  g.time += dt;
  if (g.calloutT > 0) g.calloutT -= dt;
  const drag = chainDrag(g);
  // Controls: W/S throttle, arrows/A/D bank+pitch, mouse steers toward its side of the screen.
  if (held('KeyW')) g.throttle = clamp(g.throttle + dt * 0.55, 0, 1);
  if (held('KeyS')) g.throttle = clamp(g.throttle - dt * 0.55, 0, 1);
  let bankIn = (held('ArrowRight', 'KeyD') ? 1 : 0) - (held('ArrowLeft', 'KeyA') ? 1 : 0);
  let pitchIn = (held('ArrowUp') ? 1 : 0) - (held('ArrowDown') ? 1 : 0);
  if (input.mouseDown || Math.abs(input.mouseX - 0.5) > 0.22) bankIn += clamp((input.mouseX - 0.5) * 2.4, -1, 1);
  pitchIn += clamp((0.5 - input.mouseY) * 1.6, -1, 1) * (input.mouseDown ? 1 : 0.35);
  const turnAuthority = clamp(g.speed / 110, 0.35, 1.25) * (1 - drag * 0.45);
  g.bank += (clamp(bankIn, -1, 1) * 0.95 - g.bank) * Math.min(1, dt * 5);
  g.pitch += (clamp(pitchIn, -1, 1) - g.pitch) * Math.min(1, dt * 4);
  g.heading += g.bank * g.plane.turn * turnAuthority * dt * 0.85;
  // Energy: throttle vs drag vs climb. Heavy chains and steep climbs bleed speed into a stall.
  const topSpeed = g.plane.speed * (1 - drag) * (0.45 + g.throttle * 0.75);
  g.speed += (topSpeed - g.speed) * dt * 0.55 - g.pitch * dt * 16;
  g.stall = g.speed < 58;
  if (g.stall) { g.pitch = Math.min(g.pitch, -0.25); if (g.calloutT <= 0) say(g, 'STALL! Nose down, throttle up!'); }
  g.vspeed = g.pitch * (26 + g.speed * 0.22) * (1 - drag * 0.8) - (g.stall ? 26 : 0);
  g.alt = clamp(g.alt + g.vspeed * dt * 3.2, 24, 1500);
  const step = g.speed * dt * 2.35;
  g.x = clamp(g.x + Math.cos(g.heading) * step, 60, WORLD.w - 60);
  g.y = clamp(g.y + Math.sin(g.heading) * step, 60, WORLD.h - 60);
  g.fuel = Math.max(0, g.fuel - dt * (0.55 + g.throttle * 1.15 + drag));
  if (g.fuel <= 0) { g.throttle = 0; if (g.calloutT <= 0) say(g, 'TANK DRY — glide for a strip!'); }
  g.trail.unshift({ x: g.x, y: g.y, alt: g.alt, heading: g.heading });
  if (g.trail.length > 260) g.trail.pop();
  // Weather fronts chew hull and shove the nose.
  g.inFront = FRONTS.find((f) => dist(g, f) < f.r) || null;
  if (g.inFront) {
    g.hull = Math.max(0, g.hull - dt * g.inFront.bite * 2.4);
    g.heading += Math.sin(g.time * 2.1) * dt * 0.16;
    if (g.calloutT <= 0) { say(g, `${g.inFront.name.toUpperCase()} — hull ${Math.round(g.hull)}!`, g.inFront.name); sfx.thunder(); }
  }
  // Rings: pass near the ring centre at its altitude band.
  for (const ring of g.rings) {
    if (!ring.hit && dist(g, ring) < 150 && Math.abs(g.alt - ring.alt) < 190) {
      ring.hit = true; g.ringsHit++; g.score += 100; sfx.ring();
      say(g, `RING ${g.ringsHit}/${g.rings.length}  +100`);
    }
  }
  // Magnet pickup: skim low over a pod and it clanks onto the chain.
  for (const pod of g.pods) {
    if (pod.state === 'ground' && dist(g, pod) < 130 && g.alt < 300) {
      if (g.chain.length < g.plane.chain) {
        pod.state = 'chained'; g.chain.push(pod); sfx.clank();
        say(g, `CLANK! CHAIN x${g.chain.length} — drag +${Math.round(chainDrag(g) * 100)}%`);
      } else if (g.calloutT <= 0) say(g, `CHAIN FULL (${g.plane.chain}) — drop it on target!`);
    }
  }
  if (g.rival) {
    g.rival.t = Math.min(1, g.rival.t + dt * 0.011 * g.rival.pace * (110 / g.plane.speed));
    g.rival.x = g.from.x + (g.to.x - g.from.x) * g.rival.t;
    g.rival.y = g.from.y + (g.to.y - g.from.y) * g.rival.t + Math.sin(g.rival.t * 9) * 180;
  }
  g.objective = objectiveText(g.sortie, g.ringsHit, g.delivered, g.flares);
  checkLanding(g);
}

export function dropChain(g) {
  if (!g.chain.length) { say(g, 'No pods chained — skim low over a pod!'); return; }
  const d = dist(g, g.to);
  const onTarget = d < 520;
  const n = g.chain.length;
  for (const pod of g.chain) { pod.state = onTarget ? 'delivered' : 'dropped'; pod.x = g.x; pod.y = g.y; }
  g.chain = [];
  if (onTarget) {
    g.delivered += n;
    const bonus = n * 60 + (n >= 4 ? (n - 3) * 40 : 0); // greedy chains pay a chain bonus
    g.score += bonus; sfx.drop();
    say(g, `CHAIN x${n} DELIVERED  +${bonus}`, n >= 6 ? 'GREED PAYS!' : '');
  } else {
    g.score += n * 10; sfx.drop();
    say(g, `Dropped short of ${g.to.name} — +${n * 10} salvage`);
  }
  g.objective = objectiveText(g.sortie, g.ringsHit, g.delivered, g.flares);
}

export function dropFlare(g) {
  const mark = g.marks.find((m) => !m.lit && dist(g, m) < 560);
  if (mark) { mark.lit = true; g.flares++; g.score += 150; sfx.flare(); say(g, `RESCUE MARK LIT ${g.flares}/3  +150`); }
  else { sfx.flare(); say(g, 'Flare away — no rescue mark in range'); }
  g.objective = objectiveText(g.sortie, g.ringsHit, g.delivered, g.flares);
}

function checkLanding(g) {
  const d = dist(g, g.to);
  const jobsDone = g.ringsHit >= Math.ceil(g.rings.length / 2)
    && (g.sortie.kind !== 'chain' || g.delivered >= Math.min(g.sortie.pods, 3))
    && (g.sortie.kind !== 'rescue' || g.flares >= 2);
  if (d < 240 && g.alt < 130 && g.time > 8) {
    const centre = clamp(1 - d / 240, 0, 1);
    const sink = Math.abs(g.vspeed);
    const speedOk = clamp(1 - Math.abs(g.speed - 78) / 70, 0, 1);
    const marks = Math.round((centre * 0.4 + speedOk * 0.35 + clamp(1 - sink / 30, 0, 1) * 0.25) * 100);
    g.grade = {
      marks, centre: Math.round(centre * 100), sink: Math.round(sink), speed: Math.round(g.speed),
      word: marks >= 85 ? 'GREASED IT' : marks >= 65 ? 'CLEAN ARRIVAL' : marks >= 45 ? 'FIRM, BUT HOME' : 'ARRIVED. MOSTLY.',
      jobsDone,
    };
    g.score += marks * 3 + (jobsDone ? g.sortie.pay : Math.round(g.sortie.pay / 3));
    g.finished = true; sfx.fanfare();
  }
  if (g.hull <= 0) {
    g.grade = { marks: 0, centre: 0, sink: 0, speed: Math.round(g.speed), word: 'HULL GONE — THE FRONT WINS', jobsDone: false };
    g.finished = true; sfx.thud();
  }
}

export function nextObjectivePoint(g) {
  const ring = g.rings.find((r) => !r.hit);
  if (g.sortie.kind === 'chain' && g.chain.length >= Math.min(g.plane.chain, g.sortie.pods)) return { ...g.to, label: g.to.name };
  if (g.sortie.kind === 'chain' && g.delivered < g.sortie.pods) {
    const pod = g.pods.find((p) => p.state === 'ground');
    if (pod && g.chain.length === 0) return { ...pod, label: 'pod' };
  }
  if (ring) return { ...ring, label: `ring ${ring.n}` };
  return { ...g.to, label: g.to.name };
}
export { clamp, dist };
