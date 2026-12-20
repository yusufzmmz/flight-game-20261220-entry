// The aircraft in frame: built-looking chase view (wings, tail, prop blur, canopy, magnet
// coil glowing under the belly) and the pod chain swinging behind it on its tow line.
import { project, VIEW } from './terrain.js';

export function drawChain(ctx, g) {
  if (!g.chain.length) return;
  // Pods tow behind and below the aircraft, snaking down-left like a banner on its line:
  // the greedy chain is the first thing a thumbnail reader sees.
  const anchor = { x: VIEW.w / 2 - g.bank * 40, y: VIEW.h * 0.68 + 44 };
  const pts = g.chain.map((pod, i) => ({
    pod, i,
    x: anchor.x - 62 - i * 54 + Math.sin(g.time * 2.2 + i * 0.9) * 10,
    y: anchor.y + 22 + i * 18 + Math.cos(g.time * 2.6 + i) * 6,
    s: Math.max(34, 56 - i * 2.4),
  }));
  ctx.strokeStyle = 'rgba(38,50,74,0.9)'; ctx.lineWidth = 3; ctx.setLineDash([7, 5]);
  ctx.beginPath(); ctx.moveTo(anchor.x, anchor.y);
  for (const p of pts) ctx.lineTo(p.x, p.y);
  ctx.stroke(); ctx.setLineDash([]);
  for (const { pod, p, i } of pts.map((q) => ({ pod: q.pod, p: q, i: q.i })).reverse()) {
    const s = p.s;
    ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(Math.sin(g.time * 2.4 + i) * 0.14 - g.bank * 0.3);
    ctx.fillStyle = pod.hue; ctx.fillRect(-s / 2, -s / 2, s, s);
    ctx.strokeStyle = '#26324a'; ctx.lineWidth = 3; ctx.strokeRect(-s / 2, -s / 2, s, s);
    ctx.beginPath(); ctx.moveTo(-s / 2, -s / 2); ctx.lineTo(s / 2, s / 2);
    ctx.moveTo(s / 2, -s / 2); ctx.lineTo(-s / 2, s / 2); ctx.stroke();
    ctx.fillStyle = '#26324a'; ctx.beginPath(); ctx.arc(0, -s / 2 - 5, 6, 0, 7); ctx.fill();
    ctx.restore();
  }
}

export function drawAircraft(ctx, g) {
  const cx = VIEW.w / 2 - g.bank * 40, cy = VIEW.h * 0.70 - g.pitch * 26;
  // Ground shadow: altitude you can read without looking at the dial.
  const sh = project(g, g.x, g.y, 0);
  ctx.fillStyle = 'rgba(20,40,20,0.35)';
  ctx.beginPath(); ctx.ellipse(cx + 26, Math.min(VIEW.h - 26, sh.y + 120), 120, 20, 0, 0, 7); ctx.fill();
  // Wingtip vapour trails: speed you can see.
  ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  for (const sx of [-238, 238]) {
    ctx.beginPath();
    ctx.moveTo(cx + sx * Math.cos(g.bank * 0.62), cy + 40 + sx * Math.sin(g.bank * 0.62) * 0.4);
    ctx.quadraticCurveTo(cx + sx * 1.04, cy + 96, cx + sx * 0.92, cy + 148);
    ctx.stroke();
  }
  ctx.save(); ctx.translate(cx, cy); ctx.rotate(g.bank * 0.62);
  const paint = g.plane.paint, trim = g.plane.trim;
  // Main wing with dihedral, aileron lines and roundels.
  ctx.fillStyle = paint;
  ctx.beginPath();
  ctx.moveTo(-252, 26); ctx.lineTo(-58, -16); ctx.lineTo(58, -16); ctx.lineTo(252, 26);
  ctx.lineTo(238, 52); ctx.lineTo(52, 26); ctx.lineTo(-52, 26); ctx.lineTo(-238, 52);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(20,30,50,0.55)'; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = trim;
  ctx.fillRect(-252, 22, 54, 26); ctx.fillRect(198, 22, 54, 26);
  for (const sx of [-150, 150]) {
    ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(sx, 22, 21, 0, 7); ctx.fill();
    ctx.fillStyle = '#d90429'; ctx.beginPath(); ctx.arc(sx, 22, 11, 0, 7); ctx.fill();
  }
  // Tailplane + fin, close to camera at the bottom of the frame.
  ctx.fillStyle = paint;
  ctx.beginPath(); ctx.moveTo(-108, 96); ctx.lineTo(0, 74); ctx.lineTo(108, 96); ctx.lineTo(92, 118); ctx.lineTo(-92, 118); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = trim;
  ctx.beginPath(); ctx.moveTo(-13, 108); ctx.lineTo(0, 34); ctx.lineTo(16, 108); ctx.closePath(); ctx.fill();
  // Fuselage tapering to the nose, panel lines, exhausts.
  const body = ctx.createLinearGradient(-44, 0, 44, 0);
  body.addColorStop(0, paint); body.addColorStop(0.5, '#ffffff'); body.addColorStop(0.58, paint); body.addColorStop(1, paint);
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.moveTo(0, -132); ctx.quadraticCurveTo(40, -84, 44, -6); ctx.quadraticCurveTo(40, 74, 18, 116);
  ctx.lineTo(-18, 116); ctx.quadraticCurveTo(-40, 74, -44, -6); ctx.quadraticCurveTo(-40, -84, 0, -132);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = 'rgba(20,30,50,0.35)'; ctx.lineWidth = 2;
  for (const y of [-58, -6, 48]) { ctx.beginPath(); ctx.moveTo(-40, y); ctx.quadraticCurveTo(0, y + 12, 40, y); ctx.stroke(); }
  // Canopy glass with a pilot silhouette.
  ctx.fillStyle = '#bfe9ff';
  ctx.beginPath(); ctx.ellipse(0, -34, 25, 44, 0, 0, 7); ctx.fill();
  ctx.strokeStyle = '#26324a'; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = '#26324a'; ctx.beginPath(); ctx.arc(0, -44, 11, 0, 7); ctx.fill();
  ctx.fillRect(-11, -36, 22, 26);
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  ctx.beginPath(); ctx.ellipse(-9, -56, 7, 18, -0.4, 0, 7); ctx.fill();
  // Propeller blur disc at the nose + spinner.
  ctx.fillStyle = 'rgba(240,248,255,0.30)';
  ctx.beginPath(); ctx.ellipse(0, -128, 86, 15, 0, 0, 7); ctx.fill();
  ctx.strokeStyle = 'rgba(38,50,74,0.5)'; ctx.lineWidth = 4;
  const a = g.time * 34;
  ctx.beginPath(); ctx.moveTo(Math.cos(a) * -82, -128 + Math.sin(a) * 7); ctx.lineTo(Math.cos(a) * 82, -128 - Math.sin(a) * 7); ctx.stroke();
  ctx.fillStyle = '#26324a'; ctx.beginPath(); ctx.arc(0, -128, 10, 0, 7); ctx.fill();
  // The magnet coil: glowing ring under the belly, brighter as the chain grows.
  const glow = 0.45 + g.chain.length * 0.09 + 0.12 * Math.sin(g.time * 6);
  ctx.strokeStyle = `rgba(76,201,240,${Math.min(1, glow)})`; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.ellipse(0, 66, 34, 13, 0, 0, 7); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,214,64,0.9)'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.ellipse(0, 66, 24, 9, 0, 0, 7); ctx.stroke();
  ctx.restore();
  if (g.chain.length) {
    ctx.font = '900 30px system-ui, sans-serif'; ctx.textAlign = 'center';
    ctx.fillStyle = '#26324a'; ctx.fillText(`CHAIN x${g.chain.length}`, cx + 2, cy + 168);
    ctx.fillStyle = '#ffd60a'; ctx.fillText(`CHAIN x${g.chain.length}`, cx, cy + 166);
  }
}
