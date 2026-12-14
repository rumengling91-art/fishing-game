// Tide engine: every landed fish pulls the tide in; releasing pushes it back.
export function createTideState() {
  return { level: 2, max: 10, docks: [0, 1, 2, 3, 4].map(i => ({ post: i, height: 2 + i * 2 })) };
}
export function landFishRaisesTide(tide, fish) {
  tide.level = Math.min(tide.max, tide.level + fish.tidePull);
  return tide.level;
}
export function releaseFishLowersTide(tide, fish) {
  tide.level = Math.max(0, tide.level - fish.tidePull - 1);
  return tide.level;
}
export function docksAboveWater(tide) {
  return tide.docks.filter(d => d.height > tide.level).length;
}
export function footingLost(tide, post) {
  return tide.docks[post].height <= tide.level;
}
export function tideLabel(level) {
  return ['Dead low', 'Low', 'Creeping', 'Rising', 'Knee-deep', 'Waist-high', 'Dock-gone', 'Roofline', 'Flood', 'Drowning', 'Sea takes all'][level];
}
