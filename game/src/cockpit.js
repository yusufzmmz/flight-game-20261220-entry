// Lit instruments and HUD: altitude / speed / heading big enough to read at thumbnail size,
// fuel-hull-throttle bars, chain pips, objective chevron, atlas minimap, cockpit dials + yoke.
import { AIRFIELDS, TITLE } from './config.js';
import { nextObjectivePoint, clamp } from './world.js';
import { VIEW } from './terrain.js';

function panel(ctx, x, y, w, h, alpha = 0.72) {
  ctx.fillStyle = `rgba(13,27,42,${alpha})`;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 14); ctx.fill();
  ctx.strokeStyle = 'rgba(255,214,64,0.55)'; ctx.lineWidth = 2; ctx.stroke();
}
const compass = (rad) => {
  const deg = ((rad * 180 / Math.PI) + 90) % 360; // math angle -> compass (N=0, E=90)
  const c = deg < 0 ? deg + 360 : deg;
  return { deg: Math.round(c), word: ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'][Math.floor(((c + 22.5) % 360) / 45)] };
};

export function drawHud(ctx, g, career) {
  // Top strip: game, sortie, objective, score, clock.
  panel(ctx, 18, 14, VIEW.w - 36, 74);
  ctx.textAlign = 'left'; ctx.fillStyle = '#ffd60a';
  ctx.font = '900 27px system-ui, sans-serif';
  ctx.fillText(TITLE, 36, 48);
  ctx.fillStyle = '#ffffff'; ctx.font = '700 19px system-ui, sans-serif';
  ctx.fillText(`${g.sortie.name} · ${g.plane.name}`, 36, 76);
  ctx.textAlign = 'center'; ctx.fillStyle = '#bfe9ff'; ctx.font = '800 20px system-ui, sans-serif';
  ctx.fillText(g.objective, VIEW.w / 2 + 70, 52, 600);
  ctx.textAlign = 'right'; ctx.fillStyle = '#ffffff'; ctx.font = '900 27px system-ui, sans-serif';
  ctx.fillText(`SCORE ${g.score}`, VIEW.w - 36, 48);
  ctx.font = '700 19px system-ui, sans-serif'; ctx.fillStyle = '#bfe9ff';
  const mm = String(Math.floor(g.time / 60)), ss = String(Math.floor(g.time % 60)).padStart(2, '0');
  ctx.fillText(`⏱ ${mm}:${ss} / par ${g.sortie.par}s · ★ ${career.stars} · $${career.cash}`, VIEW.w - 36, 76);
  // Left instrument stack: ALT / SPD / HDG, the three numbers the brief asks for.
  panel(ctx, 18, 176, 218, 186);
  const hdg = compass(g.heading);
  const rows = [
    ['ALT', `${Math.round(g.alt)} ft`, g.alt < 180 ? '#ff6b6b' : '#7bf1a8'],
    ['SPD', `${Math.round(g.speed)} kt`, g.stall ? '#ff6b6b' : '#7bf1a8'],
    ['HDG', `${String(hdg.deg).padStart(3, '0')}° ${hdg.word}`, '#ffffff'],
  ];
  rows.forEach(([label, value, col], i) => {
    ctx.textAlign = 'left'; ctx.fillStyle = '#8ecae6'; ctx.font = '800 17px system-ui, sans-serif';
    ctx.fillText(label, 38, 210 + i * 54);
    ctx.fillStyle = col; ctx.font = '900 34px system-ui, sans-serif';
    ctx.fillText(value, 38, 244 + i * 54);
  });
  // Right bars: fuel, hull, throttle — the decisions.
  panel(ctx, VIEW.w - 256, 176, 238, 186);
  const bars = [
    ['FUEL', g.fuel / g.plane.fuel, '#ffd166'],
    ['HULL', g.hull / g.plane.hull, g.hull < 35 ? '#ff6b6b' : '#06d6a0'],
    ['THROTTLE', g.throttle, '#4cc9f0'],
  ];
  bars.forEach(([label, frac, col], i) => {
    const y = 204 + i * 54;
    ctx.textAlign = 'left'; ctx.fillStyle = '#8ecae6'; ctx.font = '800 16px system-ui, sans-serif';
    ctx.fillText(label, VIEW.w - 236, y);
    ctx.fillStyle = 'rgba(255,255,255,0.18)'; ctx.beginPath(); ctx.roundRect(VIEW.w - 236, y + 8, 198, 18, 8); ctx.fill();
    ctx.fillStyle = col; ctx.beginPath(); ctx.roundRect(VIEW.w - 236, y + 8, Math.max(6, 198 * clamp(frac, 0, 1)), 18, 8); ctx.fill();
  });
  // Chain pips: filled slots = pods towing, drag warning when heavy.
  if (g.camera !== 'cockpit') { panel(ctx, 18, VIEW.h - 96, 330, 78);
  ctx.textAlign = 'left'; ctx.fillStyle = '#ffd60a'; ctx.font = '900 20px system-ui, sans-serif';
  ctx.fillText(`CHAIN ${g.chain.length}/${g.plane.chain}`, 36, VIEW.h - 62);
  for (let i = 0; i < g.plane.chain; i++) {
    ctx.fillStyle = i < g.chain.length ? g.chain[i].hue : 'rgba(255,255,255,0.2)';
    ctx.beginPath(); ctx.roundRect(36 + i * 30, VIEW.h - 50, 24, 24, 5); ctx.fill();
    ctx.strokeStyle = '#26324a'; ctx.lineWidth = 2; ctx.stroke();
  }
  ctx.fillStyle = g.chain.length >= 6 ? '#ff6b6b' : '#bfe9ff'; ctx.font = '800 17px system-ui, sans-serif';
  ctx.fillText(g.chain.length >= 6 ? 'HEAVY! Climb bleeding' : 'Space = drop / flare', 150, VIEW.h - 62);
  if (g.camera !== 'cockpit') drawMinimap(ctx, g);
  }
  drawObjectiveChevron(ctx, g);
  // Mid-moment callout + front banner: the feel, in words big enough for a thumbnail.
  if (g.calloutT > 0 && g.callout) {
    ctx.textAlign = 'center'; ctx.font = '900 34px system-ui, sans-serif';
    ctx.fillStyle = 'rgba(13,27,42,0.85)';
    const wdt = ctx.measureText(g.callout).width + 56;
    ctx.beginPath(); ctx.roundRect(VIEW.w / 2 - wdt / 2, 112, wdt, 58, 16); ctx.fill();
    ctx.fillStyle = '#ffd60a'; ctx.fillText(g.callout, VIEW.w / 2, 150);
  }
  if (g.inFront) {
    ctx.textAlign = 'center'; ctx.font = '900 26px system-ui, sans-serif';
    ctx.fillStyle = '#ff6b6b';
    ctx.fillText(`⚠ INSIDE ${g.inFront.name.toUpperCase()} — HULL ${Math.round(g.hull)}`, VIEW.w / 2, 196);
  }
  if (g.paused) {
    ctx.fillStyle = 'rgba(10,20,35,0.55)'; ctx.fillRect(0, 0, VIEW.w, VIEW.h);
    ctx.textAlign = 'center'; ctx.fillStyle = '#fff'; ctx.font = '900 54px system-ui, sans-serif';
    ctx.fillText('PAUSED — P to fly', VIEW.w / 2, VIEW.h / 2);
  }
}

function drawObjectiveChevron(ctx, g) {
  const target = nextObjectivePoint(g);
  const want = Math.atan2(target.y - g.y, target.x - g.x);
  let diff = want - g.heading;
  while (diff > Math.PI) diff -= Math.PI * 2;
  while (diff < -Math.PI) diff += Math.PI * 2;
  const distM = Math.round(Math.hypot(target.x - g.x, target.y - g.y) / 10) * 10;
  const x = VIEW.w / 2 + clamp(diff, -1.2, 1.2) * 300, y = 238;
  ctx.save(); ctx.translate(x, y); ctx.rotate(clamp(diff, -1.2, 1.2) * 0.9);
  ctx.fillStyle = '#ffd60a';
  ctx.beginPath(); ctx.moveTo(0, -22); ctx.lineTo(18, 14); ctx.lineTo(0, 4); ctx.lineTo(-18, 14); ctx.closePath(); ctx.fill();
  ctx.restore();
  ctx.textAlign = 'center'; ctx.font = '800 18px system-ui, sans-serif';
  const label = `${target.label} · ${distM} m`;
  ctx.fillStyle = 'rgba(13,27,42,0.82)';
  ctx.beginPath(); ctx.roundRect(x - ctx.measureText(label).width / 2 - 12, y + 24, ctx.measureText(label).width + 24, 30, 9); ctx.fill();
  ctx.fillStyle = '#ffffff'; ctx.fillText(label, x, y + 46);
}

function drawMinimap(ctx, g) {
  const x = VIEW.w - 256, y = VIEW.h - 196, w = 238, h = 178;
  panel(ctx, x, y, w, h, 0.78);
  ctx.textAlign = 'left'; ctx.fillStyle = '#8ecae6'; ctx.font = '800 15px system-ui, sans-serif';
  ctx.fillText('ATLAS — 8 AIRFIELDS', x + 14, y + 24);
  const mx = (wx) => x + 14 + (wx / 4000) * (w - 28);
  const my = (wy) => y + 38 + (wy / 3000) * (h - 58);
  ctx.fillStyle = 'rgba(46,134,171,0.8)'; ctx.fillRect(mx(3350), my(0), mx(4000) - mx(3350), my(3000) - my(0));
  for (const f of AIRFIELDS) {
    ctx.fillStyle = f === g.to ? '#ffd60a' : '#ffffff';
    ctx.beginPath(); ctx.arc(mx(f.x), my(f.y), f === g.to ? 6 : 4, 0, 7); ctx.fill();
  }
  for (const r of g.rings) if (!r.hit) { ctx.strokeStyle = '#ffd60a'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(mx(r.x), my(r.y), 5, 0, 7); ctx.stroke(); }
  ctx.save(); ctx.translate(mx(g.x), my(g.y)); ctx.rotate(g.heading + Math.PI / 2);
  ctx.fillStyle = '#ff6b6b'; ctx.beginPath(); ctx.moveTo(0, -9); ctx.lineTo(6, 7); ctx.lineTo(-6, 7); ctx.closePath(); ctx.fill();
  ctx.restore();
}

// Cockpit camera: windshield frame, six lit dials, attitude ball, warning lamps, yoke.
export function drawCockpit(ctx, g) {
  ctx.fillStyle = '#1d2733';
  ctx.beginPath();
  ctx.moveTo(0, VIEW.h); ctx.lineTo(0, 430); ctx.quadraticCurveTo(VIEW.w / 2, 360, VIEW.w, 430);
  ctx.lineTo(VIEW.w, VIEW.h); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#0d141c'; ctx.lineWidth = 26;
  ctx.beginPath(); ctx.moveTo(70, VIEW.h); ctx.lineTo(210, 300); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(VIEW.w - 70, VIEW.h); ctx.lineTo(VIEW.w - 210, 300); ctx.stroke();
  ctx.fillStyle = '#ffd60a'; ctx.font = '900 22px system-ui, sans-serif'; ctx.textAlign = 'center';
  ctx.fillText(`${g.plane.name.toUpperCase()} · MAGNET COIL ARMED`, VIEW.w / 2, 452);
  const dials = [
    ['ALT', g.alt / 1500, `${Math.round(g.alt)}`], ['SPD', g.speed / 180, `${Math.round(g.speed)}`],
    ['HDG', compass(g.heading).deg / 360, `${compass(g.heading).deg}°`],
    ['FUEL', g.fuel / g.plane.fuel, `${Math.round(g.fuel)}`], ['HULL', g.hull / g.plane.hull, `${Math.round(g.hull)}`],
    ['CHAIN', g.chain.length / g.plane.chain, `${g.chain.length}`],
  ];
  dials.forEach(([label, frac, value], i) => {
    const x = 300 + i * 136, y = 548, r = 56;
    ctx.fillStyle = '#0b1520'; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
    ctx.strokeStyle = '#ffd60a'; ctx.lineWidth = 3; ctx.stroke();
    for (let t = 0; t <= 10; t++) {
      const a = Math.PI * 0.75 + t / 10 * Math.PI * 1.5;
      ctx.strokeStyle = '#8ecae6'; ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x + Math.cos(a) * (r - 9), y + Math.sin(a) * (r - 9));
      ctx.lineTo(x + Math.cos(a) * (r - 3), y + Math.sin(a) * (r - 3)); ctx.stroke();
    }
    const a = Math.PI * 0.75 + clamp(frac, 0, 1) * Math.PI * 1.5;
    ctx.strokeStyle = '#ff6b6b'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(a) * (r - 14), y + Math.sin(a) * (r - 14)); ctx.stroke();
    ctx.fillStyle = '#fff'; ctx.font = '900 21px system-ui, sans-serif'; ctx.fillText(value, x, y + 26);
    ctx.fillStyle = '#8ecae6'; ctx.font = '800 14px system-ui, sans-serif'; ctx.fillText(label, x, y + r + 20);
  });
  // Attitude ball + warning lamps + yoke that moves with bank/pitch.
  const ax = 150, ay = 548;
  ctx.save(); ctx.beginPath(); ctx.arc(ax, ay, 58, 0, 7); ctx.clip();
  ctx.translate(ax, ay); ctx.rotate(-g.bank * 0.7);
  ctx.fillStyle = '#4cc9f0'; ctx.fillRect(-70, -70 + g.pitch * 22, 140, 70);
  ctx.fillStyle = '#8a5a2b'; ctx.fillRect(-70, g.pitch * 22, 140, 70);
  ctx.restore();
  ctx.strokeStyle = '#ffd60a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(ax, ay, 58, 0, 7); ctx.stroke();
  ctx.strokeStyle = '#fff'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(ax - 34, ay); ctx.lineTo(ax - 10, ay); ctx.moveTo(ax + 10, ay); ctx.lineTo(ax + 34, ay); ctx.stroke();
  const lamps = [['STALL', g.stall], ['FRONT', !!g.inFront], ['FUEL', g.fuel < 18], ['CHAIN FULL', g.chain.length >= g.plane.chain]];
  lamps.forEach(([label, on], i) => {
    const x = VIEW.w - 210 + (i % 2) * 104, y = 500 + Math.floor(i / 2) * 58;
    ctx.fillStyle = on ? '#ff3b30' : '#2c3e50';
    ctx.beginPath(); ctx.roundRect(x - 48, y - 20, 96, 40, 9); ctx.fill();
    ctx.fillStyle = on ? '#fff' : '#7f8c9b'; ctx.font = '800 14px system-ui, sans-serif'; ctx.fillText(label, x, y + 5);
  });
  ctx.save(); ctx.translate(VIEW.w / 2, 676); ctx.rotate(g.bank * 0.55);
  ctx.strokeStyle = '#0b1520'; ctx.lineWidth = 17;
  ctx.beginPath(); ctx.arc(0, 26, 74, Math.PI * 1.08, Math.PI * 1.92); ctx.stroke();
  ctx.fillStyle = '#ffd60a'; ctx.beginPath(); ctx.arc(0, -46, 13, 0, 7); ctx.fill();
  ctx.restore();
}
