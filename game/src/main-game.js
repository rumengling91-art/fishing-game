// TIDEBACK main: cast, read the surge, land or release against the rising tide.
import { forgeSpecies144, generateSpots72, forgeLures24, forgeGear36, SEASONS, mulberry32 } from './data-forge-144-species.js';
import { createTideState, landFishRaisesTide, releaseFishLowersTide, docksAboveWater, footingLost, tideLabel } from './tide-engine.js';
import { hookFish, stepFight, tensionZone } from './fish-fight.js';
import { PALETTE, drawWoodblockSky, drawScallopWaves, drawDockPosts, drawAngler, drawFish, drawSplashes, drawTensionArc } from './render-woodblock.js';

const cv = document.getElementById('cv'), ctx = cv.getContext('2d');
const W = 980, H = 800;
const q = new URLSearchParams(location.search);
const rng = mulberry32(+(q.get('seed') || 7));
const species = forgeSpecies144(), spots = generateSpots72(), lures = forgeLures24(), gear = forgeGear36();

const S = {
  mode: 'aim', tide: createTideState(), post: 2, spot: spots[17], lure: lures[5], gearPower: 1.25,
  coins: 184, caught: 0, keptValue: 0, day: 6, season: SEASONS[4], clock: 0,
  aim: { x: 720, y: 470 }, bobber: null, fight: null, landed: null, panel: 'shop',
  log: [], splashes: [], reeling: false, msg: 'Click the water to cast. Watch the tide gauge — every keep drowns a post.',
  discovered: new Set(), streak: 0, bestKg: 0,
};

let audio = null;
function blip(freq, dur, type = 'sine', gain = 0.08) {
  try {
    audio = audio || new (window.AudioContext || window.webkitAudioContext)();
    const o = audio.createOscillator(), g = audio.createGain();
    o.type = type; o.frequency.value = freq;
    g.gain.setValueAtTime(gain, audio.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + dur);
    o.connect(g).connect(audio.destination); o.start(); o.stop(audio.currentTime + dur);
  } catch (e) { /* silent */ }
}
function splash(x, y, size = 1) { S.splashes.push({ x, y, size, life: 1 }); }

function pickSpecies() {
  const roll = rng() * 100;
  const tierCap = roll < 55 ? 2 : roll < 82 ? 4 : 6;
  const pool = species.filter(s => s.tier <= tierCap && s.tier >= tierCap - 1);
  return pool[Math.floor(rng() * pool.length)];
}
function castTo(x, y) {
  if (S.mode !== 'aim') return;
  S.mode = 'waiting'; S.bobber = { x, y, biteIn: 1.1 + rng() * 1.6 / S.lure.bite };
  blip(520, 0.15, 'triangle'); splash(x, y, 0.7);
  S.msg = `Cast at ${S.spot.name}. Bite soon — then hold to reel, ease off when it flashes.`;
}
function startFight() {
  const sp = pickSpecies();
  S.fight = hookFish(sp, rng); S.mode = 'fight';
  splash(S.bobber.x, S.bobber.y, 1.6); blip(220, 0.3, 'sawtooth', 0.05);
  S.msg = `HOOKED: ${sp.name} (${sp.weightKg} kg, tier ${sp.tier}/6). Surge flash = ease off!`;
}
function resolveFight(result) {
  const sp = S.fight.species;
  if (result === 'landed') {
    S.mode = 'landed'; S.landed = sp; S.caught++; S.streak++; S.bestKg = Math.max(S.bestKg, sp.weightKg); S.discovered.add(sp.id);
    blip(660, 0.25, 'triangle'); blip(880, 0.35, 'triangle');
    S.msg = `LANDED ${sp.name} — worth ${sp.value} coins, tide pull +${sp.tidePull}. KEEP it and drown a post, or RELEASE to push the tide back?`;
  } else {
    S.mode = 'aim'; S.fight = null; S.streak = 0;
    S.msg = result === 'snapped' ? 'LINE SNAPPED — you reeled through the surge.' : 'It shook free and dove.';
    blip(160, 0.4, 'sawtooth', 0.06);
  }
  renderSide();
}
function keepFish() {
  if (S.mode !== 'landed') return;
  const sp = S.landed;
  S.coins += sp.value; S.keptValue += sp.value;
  landFishRaisesTide(S.tide, sp);
  S.log.unshift(`Day ${S.day} · ${sp.name} ${sp.weightKg}kg · +${sp.value}c · tide ${S.tide.level}/10`);
  S.msg = `Kept. Tide now ${S.tide.level}/10 (${tideLabel(S.tide.level)}). ${docksAboveWater(S.tide)} posts still dry.`;
  if (footingLost(S.tide, S.post)) {
    const dry = S.tide.docks.findIndex(d => d.height > S.tide.level);
    if (dry >= 0) { S.post = dry; S.msg += ` Your post drowned — scrambled to POST ${dry + 1}!`; }
    else { S.day++; S.tide.level = 2; S.msg += ` The sea took every post. Day ${S.day} begins at low tide.`; }
  }
  S.mode = 'aim'; S.landed = null; S.fight = null; renderSide();
}
function releaseFish() {
  if (S.mode !== 'landed') return;
  const sp = S.landed;
  releaseFishLowersTide(S.tide, sp);
  S.log.unshift(`Day ${S.day} · RELEASED ${sp.name} · tide back to ${S.tide.level}/10`);
  S.msg = `Released. Tide falls to ${S.tide.level}/10. The rich spots stay fishable — at the price of ${sp.value} coins.`;
  S.mode = 'aim'; S.landed = null; S.fight = null; renderSide();
}

function renderSide() {
  document.getElementById('stats').innerHTML = [
    ['Day / Season', `${S.day} · ${S.season}`], ['Spot', S.spot.name],
    ['Tide', `${S.tide.level}/10 ${tideLabel(S.tide.level)}`], ['Dry posts', `${docksAboveWater(S.tide)}/5`],
    ['Caught / Species found', `${S.caught} / ${S.discovered.size} of 144`],
    ['Coins / day value', `${S.coins}c / ${S.keptValue}c`], ['Lure', S.lure.name],
  ].map(([k, v]) => `<div class="row"><span>${k}</span><b>${v}</b></div>`).join('');
  document.getElementById('msg').textContent = S.msg;
  document.getElementById('log').innerHTML = S.log.slice(0, 4).map(l => `<div>${l}</div>`).join('') || '<div>No catches yet.</div>';
  const shop = document.getElementById('shop');
  if (S.panel === 'shop') {
    document.getElementById('panelTitle').textContent = 'TACKLE SHOP — 24 lures · 36 gear';
    shop.innerHTML = lures.slice(4, 8).map(l =>
      `<div>${l.name} — ${l.cost}c <button data-lure="${l.id}">BUY</button></div>`).join('')
      + gear.slice(6, 8).map(g => `<div>${g.name} — ${g.cost}c <button data-gear="${g.id}">BUY</button></div>`).join('');
    shop.querySelectorAll('[data-lure]').forEach(b => b.onclick = () => {
      const l = lures[+b.dataset.lure];
      if (S.coins >= l.cost) { S.coins -= l.cost; S.lure = l; S.msg = `Bought ${l.name}. Bites come faster.`; }
      renderSide();
    });
    shop.querySelectorAll('[data-gear]').forEach(b => b.onclick = () => {
      const g = gear[+b.dataset.gear];
      if (S.coins >= g.cost) { S.coins -= g.cost; S.gearPower = g.power; S.msg = `Bought ${g.name}. Reel power up.`; }
      renderSide();
    });
  } else {
    document.getElementById('panelTitle').textContent = '72 SPOTS — pick a harbor';
    shop.innerHTML = spots.filter((s, i) => i % 6 === 2).map(s =>
      `<div>${s.harbor} · rich ${s.rich}/5 <button data-spot="${s.id}">GO</button></div>`).join('');
    shop.querySelectorAll('[data-spot]').forEach(b => b.onclick = () => {
      S.spot = spots[+b.dataset.spot]; S.msg = `Moved to ${S.spot.name}.`; renderSide();
    });
  }
}

function fishPos() {
  const deckX = 70 + S.post * 118;
  if (!shot && S.mode === 'fight' && S.fight) {
    const d = S.fight.distance;
    return { x: deckX + 120 + d * 5.0 + Math.sin(S.fight.angle) * 22, y: 505 + Math.cos(S.fight.angle * 1.3) * 40 + d * 0.6 };
  }
  if (S.mode === 'landed') return { x: deckX + 150, y: 430 };
  return S.bobber || S.aim;
}

function draw(t) {
  const mood = S.spot.id % 4;
  drawWoodblockSky(ctx, W, H, mood);
  const waterTop = drawScallopWaves(ctx, W, H, S.tide.level, t);
  for (let i = 0; i < 7; i++) {
    const sx = 120 + ((i * 173 + Math.sin(t * 0.4 + i) * 30) % 820);
    drawFish(ctx, sx, 560 + (i % 4) * 52, 0.42 + (i % 3) * 0.12, 'rgba(94,168,160,.4)', Math.sin(t + i) * 0.12, null);
  }
  drawDockPosts(ctx, W, H, waterTop, S.tide, S.post);
  const deckX = 70 + S.post * 118;
  const deckY = 456 - S.tide.docks[S.post].height * 15;
  const fp = fishPos();
  const rodTip = { x: deckX + 118, y: deckY - 128 };
  drawAngler(ctx, deckX, deckY, rodTip, S.reeling, t);

  // line with tension sag / snap-tight
  const tension = S.fight ? S.fight.tension : 20;
  ctx.strokeStyle = tension > 78 ? '#f2e8d5' : 'rgba(242,232,213,.75)';
  ctx.lineWidth = tension > 78 ? 3 : 2;
  ctx.beginPath(); ctx.moveTo(rodTip.x, rodTip.y);
  ctx.quadraticCurveTo((rodTip.x + fp.x) / 2, (rodTip.y + fp.y) / 2 + (100 - tension) * 0.55, fp.x, fp.y); ctx.stroke();

  if (S.mode === 'aim') {
    ctx.strokeStyle = PALETTE.gold; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(S.aim.x, S.aim.y, 20 + Math.sin(t * 4) * 4, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = PALETTE.cream; ctx.font = 'bold 18px Georgia,serif'; ctx.textAlign = 'center';
    ctx.fillText('CLICK TO CAST', S.aim.x, S.aim.y - 34);
  }
  if (!shot && S.mode === 'waiting' && S.bobber) {
    ctx.fillStyle = PALETTE.vermilion;
    ctx.beginPath(); ctx.arc(S.bobber.x, S.bobber.y + Math.sin(t * 5) * 4, 10, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = PALETTE.cream; ctx.fillRect(S.bobber.x - 2, S.bobber.y - 26 + Math.sin(t * 5) * 4, 4, 18);
  }
  if ((S.mode === 'fight' || S.mode === 'landed') && (S.fight || S.landed)) {
    const sp = S.fight ? S.fight.species : S.landed;
    const leap = S.fight && S.fight.surging > 0 ? -34 : 0;
    drawFish(ctx, fp.x, fp.y + leap, 1.0 + sp.tier * 0.2, sp.color,
      S.fight ? Math.sin(S.fight.angle) * 0.35 : -0.25,
      `${sp.name} · ${sp.weightKg}kg · ${sp.value}c`);
    if (S.fight && S.fight.telegraph) {
      ctx.fillStyle = PALETTE.vermilion; ctx.font = 'bold 30px Georgia,serif'; ctx.textAlign = 'center';
      ctx.fillText('SURGE INCOMING — EASE OFF!', W / 2, 108);
    }
    if (S.fight && S.fight.surging > 0 && Math.random() < 0.5) splash(fp.x, fp.y, 1.3);
  }
  drawSplashes(ctx, S.splashes);

  // HUD banner: mechanism + scale, readable shrunk
  ctx.fillStyle = 'rgba(29,43,58,.92)'; ctx.fillRect(0, 0, W, 64);
  ctx.fillStyle = PALETTE.cream; ctx.textAlign = 'left';
  ctx.font = 'bold 27px Georgia,serif';
  ctx.fillText('TIDEBACK — every catch pulls the tide in', 18, 40);
  ctx.textAlign = 'right'; ctx.font = 'bold 20px Georgia,serif';
  ctx.fillText(`CAUGHT ${S.caught} · STREAK x${S.streak} · ${S.coins}c`, W - 18, 40);

  // tide gauge right edge
  const gx = W - 54, gy = 110, gh = 330;
  ctx.fillStyle = 'rgba(29,43,58,.85)'; ctx.fillRect(gx - 8, gy - 34, 52, gh + 52);
  ctx.fillStyle = PALETTE.cream; ctx.font = 'bold 15px Georgia,serif'; ctx.textAlign = 'center';
  ctx.fillText('TIDE', gx + 18, gy - 14);
  for (let i = 0; i < 10; i++) {
    ctx.fillStyle = i < S.tide.level ? (i > 6 ? PALETTE.vermilion : '#5ea8a0') : 'rgba(242,232,213,.22)';
    ctx.fillRect(gx, gy + gh - (i + 1) * (gh / 10) + 3, 36, gh / 10 - 6);
  }
  ctx.fillStyle = PALETTE.cream; ctx.font = 'bold 19px Georgia,serif';
  ctx.fillText(`${S.tide.level}/10`, gx + 18, gy + gh + 22);

  if (S.fight) drawTensionArc(ctx, 120, 150, S.fight.tension, tensionZone(S.fight.tension));
  ctx.fillStyle = 'rgba(29,43,58,.9)'; ctx.fillRect(14, H - 52, 700, 38);
  ctx.fillStyle = PALETTE.cream; ctx.font = 'bold 18px Georgia,serif'; ctx.textAlign = 'left';
  ctx.fillText(`${S.spot.name} · Day ${S.day} ${S.season} · 144 species · 72 spots · 24 lures · 36 gear`, 26, H - 27);
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now; S.clock += dt;
  if (!shot && S.mode === 'waiting' && S.bobber) {
    S.bobber.biteIn -= dt;
    if (S.bobber.biteIn <= 0) startFight();
  }
  if (!shot && S.mode === 'fight' && S.fight) {
    const r = stepFight(S.fight, S.reeling, dt, S.gearPower, rng);
    if (r !== 'fighting') resolveFight(r);
  }
  if (!shot) S.splashes.forEach(s => s.life -= dt * 1.6);
  S.splashes = S.splashes.filter(s => s.life > 0);
  draw(S.clock);
  requestAnimationFrame(frame);
}

// --- screenshot states: rich mid/late game, mechanism visible ---
function seedShot(kind) {
  S.caught = 17; S.streak = 4; S.bestKg = 14; S.coins = 342; S.keptValue = 486; S.day = 6;
  S.log = ['Day 6 · Lunar mirror Moonfish 9.8kg · +212c · tide 7/10',
    'Day 6 · RELEASED Iron thorn Pike · tide back to 6/10',
    'Day 6 · Jade ribbon Trout 3.1kg · +64c · tide 6/10',
    'Day 5 · Copper saddle Catfish 7.4kg · +118c · tide 5/10'];
  for (let i = 0; i < 23; i++) S.discovered.add(i * 5 % 144);
  if (kind === 'cover' || kind === 'fight') {
    S.tide.level = kind === 'cover' ? 7 : 5; S.post = kind === 'cover' ? 3 : 2;
    S.spot = spots[kind === 'cover' ? 41 : 17];
    const sp = species[kind === 'cover' ? 143 : 65];
    S.mode = 'fight'; S.fight = hookFish(sp, rng);
    S.fight.distance = kind === 'cover' ? 34 : 52;
    S.fight.tension = kind === 'cover' ? 68 : 84;
    S.fight.surging = kind === 'cover' ? 0.6 : 0;
    S.fight.telegraph = kind === 'fight' ? 1 : 0;
    S.reeling = kind === 'cover';
    S.msg = `HOOKED: ${sp.name}. Keep it and the tide hits ${Math.min(10, S.tide.level + sp.tidePull)}/10 — two posts drown.`;
    for (let i = 0; i < 4; i++) splash(600 + i * 46, 545 + (i % 2) * 30, 0.9);
  } else if (kind === 'landed') {
    S.tide.level = 6; S.post = 3; S.spot = spots[29];
    S.mode = 'landed'; S.landed = species[119];
    S.msg = `LANDED ${S.landed.name} — ${S.landed.value}c, tide pull +${S.landed.tidePull}. KEEP and drown POST 4, or RELEASE?`;
  } else if (kind === 'shop') {
    S.tide.level = 4; S.post = 2; S.panel = 'map'; S.spot = spots[53];
    const sp = species[88]; S.mode = 'fight'; S.fight = hookFish(sp, rng);
    S.fight.distance = 44; S.fight.tension = 57; S.reeling = true;
    S.msg = '72 spots across 12 harbors. Rich water, thin footing.';
  }
  renderSide();
}
const shot = q.get('shot');
if (shot) seedShot(shot); else renderSide();

cv.addEventListener('mousemove', e => { const r = cv.getBoundingClientRect(); S.aim = { x: e.clientX - r.left, y: Math.max(360, e.clientY - r.top) }; });
cv.addEventListener('mousedown', e => {
  const r = cv.getBoundingClientRect();
  if (S.mode === 'aim') castTo(e.clientX - r.left, Math.max(380, e.clientY - r.top));
  else S.reeling = true;
});
addEventListener('mouseup', () => { if (!shot) S.reeling = false; });
addEventListener('keydown', e => {
  if (e.code === 'Space') { S.reeling = true; e.preventDefault(); }
  if (e.key === 'a' || e.key === 'A') S.post = Math.max(0, S.post - 1);
  if (e.key === 'd' || e.key === 'D') S.post = Math.min(4, S.post + 1);
  if (e.key === 'k') keepFish(); if (e.key === 'r') releaseFish();
});
addEventListener('keyup', e => { if (e.code === 'Space' && !shot) S.reeling = false; });
document.getElementById('keepBtn').onclick = keepFish;
document.getElementById('relBtn').onclick = releaseFish;
document.getElementById('mapBtn').onclick = () => { S.panel = 'map'; renderSide(); };
document.getElementById('shopBtn').onclick = () => { S.panel = 'shop'; renderSide(); };
requestAnimationFrame(frame);
