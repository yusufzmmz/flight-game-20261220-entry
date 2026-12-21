// Projected country: dawn sky, coast and river, quilt fields, pine ridge, harbour town,
// mesa and cinder flats, runways, gold rings, ground pods, rescue marks and weather fronts.
import { AIRFIELDS, FRONTS } from './config.js';
import { scatter } from './random.js';

export const VIEW = { w: 1280, h: 720, horizon: 292 };
const fields = scatter(41, 240, 4000, 3000);
const trees = scatter(97, 420, 4000, 3000);
const houses = scatter(53, 130, 4000, 3000);
const clouds = scatter(71, 46, 1280, 240);

// World -> screen: forward distance becomes depth, lateral offset spreads with perspective.
export function project(g, x, y, alt = 0) {
  const dx = x - g.x, dy = y - g.y;
  const fwd = dx * Math.cos(g.heading) + dy * Math.sin(g.heading);
  const lat = -dx * Math.sin(g.heading) + dy * Math.cos(g.heading);
  const scale = 540 / (Math.max(fwd, -260) + 430);
  return {
    x: VIEW.w / 2 + lat * scale * 1.12 - g.bank * 46,
    y: VIEW.horizon - g.pitch * 54 + (g.alt - alt) * scale * 0.52,
    scale, fwd, lat,
  };
}
const onScreen = (p, m = 220) => p.fwd > -240 && p.x > -m && p.x < VIEW.w + m && p.y > VIEW.horizon - 160 && p.y < VIEW.h + m;

function poly(ctx, pts, fill) {
  ctx.beginPath();
  pts.forEach((p, i) => (i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)));
  ctx.closePath(); ctx.fillStyle = fill; ctx.fill();
}

export function drawSky(ctx, g, dusk = 0) {
  const sky = ctx.createLinearGradient(0, 0, 0, VIEW.horizon + 90);
  sky.addColorStop(0, dusk ? '#2b2d5c' : '#7ec8e3');
  sky.addColorStop(0.62, dusk ? '#b56576' : '#f6d8a7');
  sky.addColorStop(1, '#ffe8c2');
  ctx.fillStyle = sky; ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  // Sun low over the coast, drifting against heading.
  const sunX = VIEW.w * 0.72 - Math.sin(g.heading) * 160, sunY = 168 + g.pitch * 30;
  const glow = ctx.createRadialGradient(sunX, sunY, 8, sunX, sunY, 190);
  glow.addColorStop(0, 'rgba(255,236,170,0.95)'); glow.addColorStop(1, 'rgba(255,236,170,0)');
  ctx.fillStyle = glow; ctx.fillRect(sunX - 200, sunY - 200, 400, 400);
  ctx.fillStyle = '#fff3c4'; ctx.beginPath(); ctx.arc(sunX, sunY, 34, 0, 7); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.82)';
  for (const c of clouds) {
    const x = ((c.x - g.x * 0.05 - g.time * 4) % 1400 + 1400) % 1400 - 60;
    const y = 36 + c.y * 0.72, r = 16 + c.r * 30;
    ctx.beginPath(); ctx.ellipse(x, y, r * 1.9, r * 0.52, 0, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.ellipse(x + r, y + 5, r * 1.3, r * 0.42, 0, 0, 7); ctx.fill();
  }
  // Distant ridge silhouette so the horizon reads as country, not a line.
  ctx.fillStyle = dusk ? '#4a4e7a' : '#7fa6a3';
  ctx.beginPath(); ctx.moveTo(0, VIEW.horizon + 6);
  for (let x = 0; x <= VIEW.w; x += 80) {
    const hgt = 26 + 30 * Math.abs(Math.sin(x * 0.011 + g.heading * 2.2)) + 16 * Math.sin(x * 0.031);
    ctx.lineTo(x, VIEW.horizon + 6 - hgt);
  }
  ctx.lineTo(VIEW.w, VIEW.horizon + 6); ctx.closePath(); ctx.fill();
}

export function drawGround(ctx, g) {
  const grd = ctx.createLinearGradient(0, VIEW.horizon, 0, VIEW.h);
  grd.addColorStop(0, '#8fbf6f'); grd.addColorStop(0.55, '#5e9c4e'); grd.addColorStop(1, '#3f7a3a');
  ctx.fillStyle = grd; ctx.fillRect(0, VIEW.horizon, VIEW.w, VIEW.h - VIEW.horizon);
  // Coast water (east + south-east) and Ternwater lake, as projected polygons.
  const water = [[3320, 0], [4000, 0], [4000, 3000], [3520, 3000], [3380, 1900], [3460, 900]].map(([x, y]) => project(g, x, y));
  if (water.some((p) => onScreen(p, 600))) poly(ctx, water, '#2e86ab');
  const lake = [];
  for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; lake.push(project(g, 3050 + Math.cos(a) * 430, 720 + Math.sin(a) * 300)); }
  if (lake.some((p) => onScreen(p, 500))) poly(ctx, lake, '#3aa6c9');
  // Winding river from the pine ridge to the harbour.
  ctx.lineCap = 'round';
  for (let i = 0; i < 26; i++) {
    const t0 = i / 26, t1 = (i + 1) / 26;
    const pt = (t) => project(g, 500 + t * 2900, 500 + t * 1900 + Math.sin(t * 11) * 260);
    const a = pt(t0), b = pt(t1);
    if (!onScreen(a, 420) && !onScreen(b, 420)) continue;
    ctx.strokeStyle = '#4db6d6'; ctx.lineWidth = Math.max(2, 46 * a.scale);
    ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
  }
  // Quilt fields: coloured patches, larger as they near.
  const fieldCols = ['#a7c957', '#dde5a0', '#7fb069', '#e9c46a', '#90be6d', '#c9ada7'];
  const near = fields.map((f) => ({ f, p: project(g, f.x, f.y) })).filter(({ p }) => onScreen(p)).sort((a, b) => b.p.fwd - a.p.fwd);
  for (const { f, p } of near) {
    const wdt = 300 * p.scale, hgt = 92 * p.scale;
    ctx.fillStyle = fieldCols[f.k + (f.x > 2500 && f.y < 1300 ? 2 : 0)] || fieldCols[0];
    ctx.beginPath(); ctx.ellipse(p.x, p.y, wdt, hgt, 0, 0, 7); ctx.fill();
  }
  // Pine ridge (west) + scattered trees; harbour town houses (south-east).
  const treePts = trees.map((t) => ({ t, p: project(g, t.x < 1500 ? t.x * 0.72 : t.x, t.y) }))
    .filter(({ p }) => onScreen(p, 120)).sort((a, b) => b.p.fwd - a.p.fwd).slice(-135);
  for (const { p } of treePts) {
    const s = Math.max(2, 54 * p.scale);
    ctx.fillStyle = '#1f5c3d';
    ctx.beginPath(); ctx.moveTo(p.x, p.y - s); ctx.lineTo(p.x - s * 0.42, p.y); ctx.lineTo(p.x + s * 0.42, p.y); ctx.closePath(); ctx.fill();
  }
  const town = houses.map((h) => ({ h, p: project(g, 3000 + h.x * 0.16, 2050 + h.y * 0.2) }))
    .filter(({ p }) => onScreen(p, 140)).sort((a, b) => b.p.fwd - a.p.fwd).slice(-90);
  for (const { h, p } of town) {
    const s = Math.max(2, 40 * p.scale);
    ctx.fillStyle = ['#f4f1de', '#e07a5f', '#f2cc8f'][h.k % 3];
    ctx.fillRect(p.x - s / 2, p.y - s * 0.7, s, s * 0.7);
    ctx.fillStyle = '#9d4edd'; ctx.fillRect(p.x - s / 2, p.y - s * 0.86, s, s * 0.18);
  }
  drawRunways(ctx, g);
}

function drawRunways(ctx, g) {
  for (const field of AIRFIELDS) {
    const p = project(g, field.x, field.y);
    if (!onScreen(p, 520)) continue;
    const len = 560, wid = 74;
    const corner = (along, side) => project(g,
      field.x + Math.cos(field.heading) * along - Math.sin(field.heading) * side,
      field.y + Math.sin(field.heading) * along + Math.cos(field.heading) * side);
    poly(ctx, [corner(-len / 2, -wid / 2), corner(len / 2, -wid / 2), corner(len / 2, wid / 2), corner(-len / 2, wid / 2)],
      field.kind === 'water' ? '#22779b' : '#3d405b');
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = Math.max(1.5, 7 * p.scale); ctx.setLineDash([18 * p.scale + 4, 14 * p.scale + 3]);
    const a = corner(-len / 2, 0), b = corner(len / 2, 0);
    ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); ctx.setLineDash([]);
    // Threshold bars + windsock so a strip reads as a runway at thumbnail size.
    ctx.fillStyle = '#ffd60a';
    for (let i = -2; i <= 2; i++) { const q = corner(-len / 2 + 26, i * 13); ctx.fillRect(q.x - 3, q.y - 2, 7 * p.scale + 2, 4); }
    if (p.scale > 0.45) {
      ctx.font = `700 ${Math.max(13, 30 * p.scale)}px system-ui, sans-serif`;
      ctx.textAlign = 'center'; ctx.fillStyle = 'rgba(10,30,20,0.75)';
      ctx.fillText(field.name, p.x + 2, p.y - 34 * p.scale + 2);
      ctx.fillStyle = '#ffffff'; ctx.fillText(field.name, p.x, p.y - 34 * p.scale);
    }
  }
}

export function drawWorldObjects(ctx, g) {
  // Weather fronts: dark churning walls with a name banner.
  for (const front of FRONTS) {
    const p = project(g, front.x, front.y, 420);
    if (!onScreen(p, 700)) continue;
    const r = front.r * p.scale * 1.15;
    const grd = ctx.createRadialGradient(p.x, p.y, r * 0.1, p.x, p.y, r);
    grd.addColorStop(0, 'rgba(38,42,72,0.52)'); grd.addColorStop(0.75, 'rgba(58,64,105,0.34)'); grd.addColorStop(1, 'rgba(58,64,105,0)');
    ctx.fillStyle = grd; ctx.beginPath(); ctx.ellipse(p.x, p.y, r, r * 0.52, 0, 0, 7); ctx.fill();
    ctx.strokeStyle = 'rgba(255,214,64,0.85)'; ctx.lineWidth = 3;
    ctx.beginPath();
    const lx = p.x + Math.sin(g.time * 3 + front.x) * r * 0.3;
    ctx.moveTo(lx, p.y - r * 0.3); ctx.lineTo(lx - 12, p.y + 6); ctx.lineTo(lx + 4, p.y + 6); ctx.lineTo(lx - 8, p.y + r * 0.42); ctx.stroke();
    if (p.scale > 0.38) {
      ctx.font = `800 ${Math.max(15, 34 * p.scale)}px system-ui, sans-serif`; ctx.textAlign = 'center';
      ctx.fillStyle = '#ffe66d'; ctx.fillText(front.name.toUpperCase(), p.x, Math.max(214, p.y - r * 0.52));
    }
  }
  // Rescue marks: orange smoke columns.
  for (const mark of g.marks) {
    const p = project(g, mark.x, mark.y);
    if (!onScreen(p) || p.fwd < 90) continue;
    const hgt = Math.min(190, 240 * p.scale);
    ctx.fillStyle = mark.lit ? 'rgba(255,140,0,0.85)' : 'rgba(255,255,255,0.75)';
    ctx.beginPath(); ctx.ellipse(p.x, p.y - hgt / 2, Math.max(5, 34 * p.scale), hgt / 2, 0, 0, 7); ctx.fill();
    if (p.scale > 0.2) {
      ctx.font = `800 ${Math.max(13, 28 * p.scale)}px system-ui, sans-serif`; ctx.textAlign = 'center';
      ctx.fillStyle = '#7a2e00'; ctx.fillText(mark.lit ? 'RESCUE ✓' : 'RESCUE', p.x, p.y - hgt - 8);
    }
  }
  // Ground pods waiting for the magnet: bright crates with a pulsing ring.
  for (const pod of g.pods) {
    if (pod.state !== 'ground') continue;
    const p = project(g, pod.x, pod.y);
    if (!onScreen(p)) continue;
    const s = Math.max(6, 64 * p.scale);
    ctx.strokeStyle = `rgba(255,209,102,${0.55 + 0.4 * Math.sin(g.time * 4)})`; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.ellipse(p.x, p.y, s * 0.95, s * 0.34, 0, 0, 7); ctx.stroke();
    ctx.fillStyle = pod.hue; ctx.fillRect(p.x - s / 2, p.y - s * 0.72, s, s * 0.72);
    ctx.strokeStyle = '#26324a'; ctx.lineWidth = 2; ctx.strokeRect(p.x - s / 2, p.y - s * 0.72, s, s * 0.72);
    ctx.beginPath(); ctx.moveTo(p.x - s / 2, p.y - s * 0.72); ctx.lineTo(p.x + s / 2, p.y); ctx.stroke();
  }
  // Gold target rings ahead, numbered, the next one pulsing.
  const next = g.rings.find((r) => !r.hit);
  for (const ring of g.rings.filter((r) => !r.hit).sort((a, b) => project(g, b.x, b.y).fwd - project(g, a.x, a.y).fwd)) {
    const p = project(g, ring.x, ring.y, ring.alt);
    if (!onScreen(p, 320) || p.fwd < 30) continue;
    const r = Math.max(14, 150 * p.scale) * (ring === next ? 1 + 0.07 * Math.sin(g.time * 5) : 1);
    ctx.strokeStyle = ring === next ? '#ffd60a' : 'rgba(255,183,3,0.45)';
    ctx.lineWidth = ring === next ? Math.max(5, 15 * p.scale) : Math.max(3, 8 * p.scale);
    ctx.beginPath(); ctx.ellipse(p.x, p.y, r, r * 0.82, 0, 0, 7); ctx.stroke();
    if (ring === next) {
      ctx.fillStyle = '#26324a'; ctx.beginPath(); ctx.arc(p.x, p.y - r * 0.82, Math.max(11, 24 * p.scale), 0, 7); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.font = `800 ${Math.max(13, 26 * p.scale)}px system-ui, sans-serif`;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(String(ring.n), p.x, p.y - r * 0.82);
      ctx.textBaseline = 'alphabetic';
    }
  }
  // Rival courier, small but named, racing the same gates.
  if (g.rival) {
    const p = project(g, g.rival.x, g.rival.y, 430);
    if (onScreen(p)) {
      const s = Math.max(12, 90 * p.scale);
      ctx.save(); ctx.translate(p.x, p.y);
      ctx.fillStyle = g.rival.paint;
      ctx.beginPath(); ctx.ellipse(0, 0, s * 0.55, s * 0.16, 0, 0, 7); ctx.fill();
      ctx.fillRect(-s * 0.62, -s * 0.08, s * 0.24, s * 0.3);
      ctx.restore();
      ctx.font = '800 17px system-ui, sans-serif'; ctx.textAlign = 'center';
      ctx.fillStyle = '#fff'; ctx.fillText(g.rival.name, p.x, p.y - s * 0.42);
    }
  }
}
