// Woodblock render: indigo/cream/vermilion, scallop waves, carved silhouettes. No emoji.
export const PALETTE = { ink: '#1d2b3a', indigo: '#24506e', deep: '#17384f', cream: '#f2e8d5', vermilion: '#c93b2e', gold: '#d9a441', teal: '#2e7d74' };

export function drawWoodblockSky(ctx, W, H, mood) {
  const skies = [['#f2e8d5', '#e8c9a0', '#c96f4a'], ['#f7e3c2', '#e0a878', '#9a5a6e'], ['#dfe8dd', '#a8c8b8', '#4a7a8e'], ['#f2d5c0', '#d98a6e', '#6e3a52']];
  const s = skies[mood % skies.length];
  s.forEach((c, i) => { ctx.fillStyle = c; ctx.fillRect(0, (H * 0.42 * i) / 3, W, H * 0.42 / 3 + 2); });
  ctx.fillStyle = PALETTE.vermilion;
  ctx.beginPath(); ctx.arc(W * 0.76, H * 0.2, 58, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(29,43,58,.55)'; ctx.lineWidth = 3;
  for (let i = 0; i < 7; i++) {
    const x = 90 + i * 105, y = 62 + (i % 3) * 26;
    ctx.beginPath(); ctx.moveTo(x - 16, y); ctx.quadraticCurveTo(x - 5, y - 9, x, y);
    ctx.quadraticCurveTo(x + 5, y - 9, x + 16, y); ctx.stroke();
  }
  ctx.fillStyle = '#33566e';
  ctx.beginPath(); ctx.moveTo(0, H * 0.42);
  [[0.12, 0.3], [0.26, 0.38], [0.42, 0.27], [0.58, 0.37], [0.74, 0.31], [0.9, 0.39], [1, 0.34]]
    .forEach(([x, y]) => ctx.lineTo(W * x, H * y));
  ctx.lineTo(W, H * 0.42); ctx.closePath(); ctx.fill();
}

export function drawScallopWaves(ctx, W, H, tideLevel, t) {
  const top = 446 - tideLevel * 15;
  ctx.fillStyle = PALETTE.deep; ctx.fillRect(0, top, W, H - top);
  const rows = 9;
  for (let r = 0; r < rows; r++) {
    const y = top + 14 + r * ((H - top) / rows);
    const rad = 34 + r * 7;
    ctx.strokeStyle = r % 2 ? 'rgba(242,232,213,.5)' : 'rgba(94,168,160,.75)';
    ctx.lineWidth = 3.2;
    for (let x = -rad + ((r % 2) * rad) + Math.sin(t * 0.7 + r) * 6; x < W + rad; x += rad * 1.55) {
      ctx.beginPath(); ctx.arc(x, y, rad * 0.62, Math.PI * 1.08, Math.PI * 1.92); ctx.stroke();
      ctx.beginPath(); ctx.arc(x, y, rad * 0.38, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke();
    }
  }
  return top;
}

export function drawDockPosts(ctx, W, H, waterTop, tide, activePost) {
  tide.docks.forEach((d, i) => {
    const x = 70 + i * 118;
    const deckY = 456 - d.height * 15;
    const drowned = deckY > waterTop + 6;
    ctx.fillStyle = drowned ? 'rgba(90,64,44,.45)' : '#5a402c';
    ctx.fillRect(x - 52, deckY, 104, 12);
    for (let p = -1; p <= 1; p++) ctx.fillRect(x + p * 38 - 6, deckY, 12, H - deckY);
    ctx.fillStyle = drowned ? 'rgba(242,232,213,.4)' : PALETTE.cream;
    ctx.font = 'bold 15px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillText(drowned ? 'DROWNED' : `POST ${i + 1}`, x, deckY + 30);
    if (i === activePost && !drowned) {
      ctx.strokeStyle = PALETTE.gold; ctx.lineWidth = 4;
      ctx.strokeRect(x - 56, deckY - 6, 112, 46);
    }
  });
}

export function drawAngler(ctx, x, deckY, rodTip, reeling, t) {
  ctx.strokeStyle = PALETTE.ink; ctx.fillStyle = PALETTE.ink; ctx.lineCap = 'round';
  ctx.lineWidth = 9;
  ctx.beginPath(); ctx.moveTo(x, deckY); ctx.lineTo(x - 4, deckY - 52); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x - 4, deckY - 52); ctx.lineTo(x + 26, deckY - 38 + Math.sin(t * 3) * (reeling ? 3 : 0)); ctx.stroke();
  ctx.beginPath(); ctx.arc(x - 6, deckY - 66, 13, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = PALETTE.vermilion;
  ctx.beginPath(); ctx.moveTo(x - 34, deckY - 72); ctx.lineTo(x + 22, deckY - 72); ctx.lineTo(x - 6, deckY - 92); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#3a2c1e'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(x + 10, deckY - 44);
  ctx.quadraticCurveTo((x + rodTip.x) / 2, Math.min(deckY - 120, rodTip.y - 30), rodTip.x, rodTip.y); ctx.stroke();
}

export function drawFish(ctx, x, y, scale, color, angle, label) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(angle); ctx.scale(scale, scale);
  ctx.fillStyle = color;
  ctx.beginPath(); ctx.moveTo(-52, 0);
  ctx.quadraticCurveTo(-18, -30, 34, -16); ctx.quadraticCurveTo(58, -6, 62, 0);
  ctx.quadraticCurveTo(58, 8, 34, 17); ctx.quadraticCurveTo(-18, 30, -52, 0); ctx.fill(); ctx.strokeStyle='#f2e8d5'; ctx.lineWidth=3.5; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-48, 0); ctx.lineTo(-82, -28); ctx.lineTo(-74, 0); ctx.lineTo(-82, 28); ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(242,232,213,.85)';
  for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.arc(-18 + i * 20, -4 + (i % 2) * 9, 9, Math.PI, Math.PI * 2); ctx.strokeStyle = 'rgba(242,232,213,.8)'; ctx.lineWidth = 3; ctx.stroke(); }
  ctx.fillStyle = PALETTE.cream; ctx.beginPath(); ctx.arc(42, -5, 6, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = PALETTE.ink; ctx.beginPath(); ctx.arc(44, -5, 3, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  if (label) {
    ctx.font = 'bold 19px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(23,56,79,.88)';
    const w = ctx.measureText(label).width + 24;
    ctx.fillRect(x - w / 2, y - 78 * scale, w, 30);
    ctx.fillStyle = PALETTE.cream; ctx.fillText(label, x, y - 78 * scale + 21);
  }
}

export function drawSplashes(ctx, splashes) {
  splashes.forEach(s => {
    ctx.strokeStyle = `rgba(242,232,213,${s.life})`; ctx.lineWidth = 3;
    for (let i = 0; i < 7; i++) {
      const a = -Math.PI / 2 + (i - 3) * 0.42;
      ctx.beginPath(); ctx.moveTo(s.x, s.y);
      ctx.lineTo(s.x + Math.cos(a) * 34 * s.size, s.y + Math.sin(a) * 34 * s.size); ctx.stroke();
    }
    ctx.beginPath(); ctx.ellipse(s.x, s.y + 4, 40 * s.size, 9 * s.size, 0, 0, Math.PI * 2); ctx.stroke();
  });
}

export function drawTensionArc(ctx, x, y, tension, zone) {
  ctx.fillStyle='rgba(29,43,58,.88)'; ctx.beginPath(); ctx.arc(x,y,80,0,Math.PI*2); ctx.fill();
  ctx.lineWidth = 13; ctx.lineCap = 'round';
  ctx.strokeStyle = 'rgba(242,232,213,.35)';
  ctx.beginPath(); ctx.arc(x, y, 62, Math.PI * 0.85, Math.PI * 2.15); ctx.stroke();
  ctx.strokeStyle = tension < 45 ? '#7ab8a8' : tension < 78 ? PALETTE.gold : PALETTE.vermilion;
  ctx.beginPath(); ctx.arc(x, y, 62, Math.PI * 0.85, Math.PI * (0.85 + 1.3 * Math.min(1, tension / 100))); ctx.stroke();
  ctx.fillStyle = PALETTE.cream; ctx.font = 'bold 15px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText(zone, x, y + 6);
  ctx.font = 'bold 26px Georgia, serif'; ctx.fillText(`${Math.round(tension)}`, x, y + 34);
}
