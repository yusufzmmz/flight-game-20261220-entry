// Deterministic screenshot scenes (?shot=play|cockpit|board|final): real game state,
// posed mid-action so every frame shows flight, instruments, a ring or runway, and numbers.
import { startSortie } from './world.js';

export function poseShot(name, career) {
  if (name === 'board') {
    career.stars = 14; career.cash = 1240; career.plane = 5; career.sortie = 13; career.mode = 0;
    career.done = { 0: 1, 1: 1, 2: 1, 3: 1, 4: 1, 5: 1 };
    career.refits = ['a', 'b', 'c', 'd', 'e', 'f']; career.feats = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];
    return { screen: 'board', game: null };
  }
  career.stars = 14; career.cash = 1240;
  if (name === 'cockpit') {
    career.plane = 5;
    const g = startSortie(career, 7, 7); // Lantern Bay at Dusk
    // On final to the destination strip: runway ahead, dials lit, chain of three towing.
    g.x = g.to.x - Math.cos(g.to.heading) * 580;
    g.y = g.to.y - Math.sin(g.to.heading) * 580;
    g.heading = g.to.heading; g.alt = 200; g.speed = 92; g.throttle = 0.48; g.pitch = -0.18; g.bank = 0.08;
    g.camera = 'cockpit'; g.time = 74; g.score = 640; g.ringsHit = 6; g.flares = 2;
    g.rings.forEach((r) => { r.hit = true; });
    g.marks.forEach((m, i) => { m.lit = i < 2; m.x += 900; m.y -= 700; });
    g.chain = [0, 1, 2].map((i) => ({ state: 'chained', hue: ['#ffd166', '#ef476f', '#06d6a0'][i] }));
    g.objective = 'Flare rescue marks 2/3 · rings 6/6 · land at Lantern Bay';
    g.callout = 'FINAL — LANTERN BAY · CHAIN x3'; g.calloutT = 9;
    seedTrail(g);
    return { screen: 'fly', game: g };
  }
  if (name === 'final') {
    career.plane = 8;
    const g = startSortie(career, 9, 7); // Glass Squall Crossing, inside the front
    const ring = g.rings[3];
    g.x = ring.x - 620; g.y = ring.y + 240;
    g.heading = Math.atan2(ring.y - g.y, ring.x - g.x);
    g.alt = ring.alt + 30; g.speed = 121; g.throttle = 0.82; g.bank = -0.42; g.pitch = 0.22;
    g.time = 96; g.score = 1180; g.ringsHit = 3; g.hull = 74; g.fuel = 61;
    g.rings.forEach((r, i) => { r.hit = i < 3; });
    g.chain = g.pods.slice(0, 3); g.chain.forEach((p) => { p.state = 'chained'; });
    g.inFront = { name: 'Glass Squall' };
    g.grade = { marks: 88, centre: 92, sink: 2, speed: 79, word: 'GREASED IT', jobsDone: true };
    g.delivered = 3; g.flares = 0; g.score = 2140; g.time = 118; g.fuel = 44; g.hull = 74;
    g.ringsHit = 6; g.rings.forEach((r) => { r.hit = true; });
    g.objective = 'Cross the front, keep the hull whole · rings 6/6 · landed';
    g.calloutT = 0; g.inFront = null;
    seedTrail(g);
    return { screen: 'report', game: g };
  }
  // play (cover): greedy chain of six, gold ring dead ahead, callout with the numbers.
  career.plane = 8; // Nightjar Ace, chain cap 7
  const g = startSortie(career, 5, 7); // Quiltford Greed Run, 8 pods
  const ring = g.rings[2];
  g.x = ring.x - 780; g.y = ring.y + 300;
  g.heading = Math.atan2(ring.y - g.y, ring.x - g.x);
  g.alt = ring.alt; g.speed = 104; g.throttle = 0.78; g.bank = 0.34; g.pitch = 0.16;
  g.time = 58; g.score = 860; g.ringsHit = 2; g.fuel = 96; g.hull = 132;
  g.rings.forEach((r, i) => { r.hit = i < 2; });
  g.chain = g.pods.slice(0, 6); g.chain.forEach((p) => { p.state = 'chained'; });
  g.callout = 'CLANK! CHAIN x6 — DRAG +51% · RING 3 AHEAD'; g.calloutT = 9;
  g.objective = 'Chain 8 pods, drop them on Pebblewick Strip — delivered 0/8 · rings 2/6';
  g.rival = { name: 'VEX', paint: '#ef476f', pace: 0.94, t: 0.4, x: ring.x + 260, y: ring.y - 190 };
  seedTrail(g);
  return { screen: 'fly', game: g };
}

function seedTrail(g) {
  g.trail = [];
  for (let i = 0; i < 260; i++) {
    const back = i * 7;
    g.trail.push({
      x: g.x - Math.cos(g.heading) * back + Math.sin(i * 0.11) * 26,
      y: g.y - Math.sin(g.heading) * back + Math.cos(i * 0.09) * 26,
      alt: g.alt + Math.sin(i * 0.07) * 14, heading: g.heading,
    });
  }
}
