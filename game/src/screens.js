// Hangar board and sortie report: the whole catalogue on one readable board —
// 10 aircraft, 16 sorties, 5 modes, rivals, fronts, refits and feats, with career state.
import { AIRCRAFT, SORTIES, MODES, RIVALS, FRONTS, REFITS, FEATS, TITLE, TAGLINE, SCALE_LINE, counts } from './config.js';
import { VIEW } from './terrain.js';

function bg(ctx) {
  const grd = ctx.createLinearGradient(0, 0, 0, VIEW.h);
  grd.addColorStop(0, '#10243a'); grd.addColorStop(1, '#1d4a4a');
  ctx.fillStyle = grd; ctx.fillRect(0, 0, VIEW.w, VIEW.h);
}
function card(ctx, x, y, w, h) {
  ctx.fillStyle = 'rgba(255,255,255,0.07)';
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 14); ctx.fill();
  ctx.strokeStyle = 'rgba(255,214,64,0.45)'; ctx.lineWidth = 2; ctx.stroke();
}

export function drawBoard(ctx, career) {
  bg(ctx);
  const c = counts();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd60a'; ctx.font = '900 56px system-ui, sans-serif';
  ctx.fillText(TITLE, VIEW.w / 2, 64);
  ctx.fillStyle = '#ffffff'; ctx.font = '800 23px system-ui, sans-serif';
  ctx.fillText(`${TAGLINE}  Skim low, pods clank on. Greedy chains pay — and drag.`, VIEW.w / 2, 100);
  ctx.fillStyle = '#7bf1a8'; ctx.font = '900 24px system-ui, sans-serif';
  ctx.fillText(`${SCALE_LINE} · ${c.rivals} rivals · ${c.fronts} storm fronts · ${c.refits} refits · ${c.feats} feats`, VIEW.w / 2, 136);
  // Left: aircraft roster with stats and star locks.
  card(ctx, 24, 156, 392, 452);
  ctx.textAlign = 'left'; ctx.fillStyle = '#ffd60a'; ctx.font = '900 23px system-ui, sans-serif';
  ctx.fillText('10 AIRCRAFT  (Tab)', 44, 188);
  AIRCRAFT.forEach((a, i) => {
    const y = 218 + i * 39;
    if (i === career.plane) { ctx.fillStyle = 'rgba(255,214,64,0.25)'; ctx.beginPath(); ctx.roundRect(36, y - 24, 368, 34, 8); ctx.fill(); }
    ctx.fillStyle = a.paint; ctx.beginPath(); ctx.roundRect(46, y - 17, 26, 18, 5); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = '800 19px system-ui, sans-serif';
    ctx.fillText(a.name, 82, y);
    ctx.fillStyle = '#bfe9ff'; ctx.font = '700 14px system-ui, sans-serif';
    ctx.fillText(`${a.role} · chain ${a.chain}`, 234, y);
    ctx.fillStyle = career.stars >= a.stars ? '#7bf1a8' : '#ff9f9f'; ctx.font = '800 15px system-ui, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(career.stars >= a.stars ? 'OPEN' : `★${a.stars}`, 404, y);
    ctx.textAlign = 'left';
  });
  // Middle: 16 sorties, two tight columns of named jobs.
  card(ctx, 432, 156, 520, 452);
  ctx.fillStyle = '#ffd60a'; ctx.font = '900 23px system-ui, sans-serif';
  ctx.fillText('16 SORTIES  (↑↓)', 452, 188);
  ctx.fillStyle = '#bfe9ff'; ctx.font = '700 15px system-ui, sans-serif';
  ctx.fillText('chain · rings · rescue · race · storm · landing', 648, 188);
  SORTIES.forEach((s, i) => {
    const col = i < 8 ? 0 : 1, row = i % 8;
    const x = 452 + col * 262, y = 224 + row * 47;
    if (i === career.sortie) { ctx.fillStyle = 'rgba(255,214,64,0.25)'; ctx.beginPath(); ctx.roundRect(x - 8, y - 25, 254, 42, 8); ctx.fill(); }
    ctx.fillStyle = '#fff'; ctx.font = '800 17px system-ui, sans-serif';
    ctx.fillText(`${i + 1}. ${s.name}`, x, y);
    ctx.fillStyle = '#bfe9ff'; ctx.font = '700 14px system-ui, sans-serif';
    ctx.fillText(`${s.kind} · ${s.rings} rings${s.pods ? ` · ${s.pods} pods` : ''} · $${s.pay}${career.done[i] ? ' · ★' : ''}`, x, y + 19);
  });
  // Right: modes, rivals, fronts, career.
  card(ctx, 968, 156, 288, 452);
  ctx.fillStyle = '#ffd60a'; ctx.font = '900 23px system-ui, sans-serif';
  ctx.fillText('5 MODES (1-5)', 988, 188);
  MODES.forEach((m, i) => {
    const y = 220 + i * 44;
    if (i === career.mode) { ctx.fillStyle = 'rgba(255,214,64,0.25)'; ctx.beginPath(); ctx.roundRect(980, y - 24, 264, 40, 8); ctx.fill(); }
    ctx.fillStyle = '#fff'; ctx.font = '800 18px system-ui, sans-serif'; ctx.fillText(m.name, 988, y);
    ctx.fillStyle = '#bfe9ff'; ctx.font = '700 13px system-ui, sans-serif'; ctx.fillText(m.hint, 988, y + 17);
  });
  ctx.fillStyle = '#ffd60a'; ctx.font = '900 20px system-ui, sans-serif';
  ctx.fillText('RIVALS', 988, 462);
  RIVALS.forEach((r, i) => {
    ctx.fillStyle = r.paint; ctx.font = '900 18px system-ui, sans-serif';
    ctx.fillText(`${r.name}  pace x${r.pace.toFixed(2)}`, 988, 490 + i * 26);
  });
  ctx.fillStyle = '#ffd60a'; ctx.font = '900 20px system-ui, sans-serif';
  ctx.fillText('STORM FRONTS', 988, 580);
  ctx.fillStyle = '#fff'; ctx.font = '700 16px system-ui, sans-serif';
  ctx.fillText('Glass Squall · Iron Hail', 988, 604);
  ctx.fillText('Lantern Gale · Ashen Veil', 988, 626);
  // Bottom strip: selected job brief + controls + career.
  card(ctx, 24, 620, VIEW.w - 48, 84);
  const s = SORTIES[career.sortie];
  ctx.fillStyle = '#fff'; ctx.font = '900 21px system-ui, sans-serif';
  ctx.fillText(`> ${s.name}: ${s.brief}`, 44, 652);
  ctx.fillStyle = '#bfe9ff'; ctx.font = '700 18px system-ui, sans-serif';
  ctx.fillText('ENTER fly · W/S throttle · arrows/A/D bank+pitch · mouse steers · SPACE drop/flare · C cockpit · P pause · M mute', 44, 682, 760);
  ctx.textAlign = 'right'; ctx.fillStyle = '#ffd60a'; ctx.font = '900 22px system-ui, sans-serif';
  ctx.fillText(`★ ${career.stars}  $${career.cash}  refits ${career.refits.length}/${REFITS.length}  feats ${career.feats.length}/${FEATS.length}`, VIEW.w - 44, 682);
  ctx.textAlign = 'left';
}

export function drawReport(ctx, g, career) {
  ctx.fillStyle = 'rgba(10,22,38,0.72)'; ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  card(ctx, 290, 96, 700, 528);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd60a'; ctx.font = '900 46px system-ui, sans-serif';
  ctx.fillText(g.grade.word, VIEW.w / 2, 168);
  ctx.fillStyle = '#fff'; ctx.font = '800 24px system-ui, sans-serif';
  ctx.fillText(`${g.sortie.name} · ${g.plane.name} · landed ${g.to.name}`, VIEW.w / 2, 206);
  const lines = [
    [`Landing grade`, `${g.grade.marks}/100  (centreline ${g.grade.centre}% · sink ${g.grade.sink} · ${g.grade.speed} kt)`],
    [`Rings threaded`, `${g.ringsHit}/${g.rings.length}`],
    [`Pods delivered`, `${g.delivered}/${g.sortie.pods}  (longest chain pays the bonus)`],
    [`Rescue flares`, `${g.flares}/3`],
    [`Time`, `${Math.round(g.time)}s  (par ${g.sortie.par}s)`],
    [`Fuel / hull left`, `${Math.round(g.fuel)} / ${Math.round(g.hull)}`],
    [`Score`, `${g.score}   ·   career ★ ${career.stars} · $${career.cash}`],
  ];
  lines.forEach(([k, v], i) => {
    const y = 262 + i * 46;
    ctx.textAlign = 'left'; ctx.fillStyle = '#8ecae6'; ctx.font = '800 21px system-ui, sans-serif';
    ctx.fillText(k, 350, y);
    ctx.textAlign = 'right'; ctx.fillStyle = '#fff'; ctx.font = '900 23px system-ui, sans-serif';
    ctx.fillText(v, 930, y);
  });
  ctx.textAlign = 'center'; ctx.fillStyle = '#7bf1a8'; ctx.font = '900 26px system-ui, sans-serif';
  ctx.fillText('ENTER next sortie · ESC hangar board', VIEW.w / 2, 592);
}
