// Fish fight: read the surge, ease off, reel in the green. Mashing snaps the line.
export function hookFish(species, rng) {
  return {
    species, distance: Math.min(88, 48 + species.fight * 11 + rng() * 16), stamina: 36 + species.fight * 30,
    tension: 18, surgeIn: 1.6 + rng() * 2.2, surging: 0, telegraph: 0,
    angle: rng() * Math.PI * 2, splashes: [],
  };
}
export function stepFight(fight, reeling, dt, gearPower, rng) {
  fight.surgeIn -= dt;
  fight.telegraph = fight.surgeIn < 0.55 && fight.surgeIn > 0 ? 1 : 0;
  if (fight.surgeIn <= 0) { fight.surging = 0.85; fight.surgeIn = 2.1 + rng() * 2.4; }
  if (fight.surging > 0) fight.surging -= dt;
  const surgePull = fight.surging > 0 ? 34 * fight.species.fight : 0;
  if (reeling) {
    fight.tension += (22 + fight.species.fight * 1.2 + surgePull) * dt;
    if (fight.tension < 78) {
      fight.distance -= (7.5 * gearPower / (0.8 + fight.species.fight * 0.08)) * dt;
      fight.stamina -= (8 + fight.species.fight * 2.2) * dt;
    }
  } else {
    fight.tension -= 42 * dt;
    fight.distance += (fight.surging > 0 ? 5.5 : 1.2) * dt;
    fight.stamina = Math.min(120, fight.stamina + 2.2 * dt);
  }
  fight.tension = Math.max(0, Math.min(115, fight.tension));
  fight.distance = Math.max(0, Math.min(110, fight.distance));
  fight.angle += dt * (fight.surging > 0 ? 2.6 : 0.9);
  if (fight.tension >= 100) return 'snapped';
  if (fight.distance <= 2 || fight.stamina <= 0) return 'landed';
  if (fight.distance >= 108) return 'escaped';
  return 'fighting';
}
export function tensionZone(t) { return t < 45 ? 'SLACK' : t < 78 ? 'GREEN — REEL' : t < 100 ? 'DANGER' : 'SNAP'; }
