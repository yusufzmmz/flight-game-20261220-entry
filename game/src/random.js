// Deterministic seeded random: screenshot scenes and terrain scatter repeat exactly.
export function makeRandom(seed) {
  let s = (seed >>> 0) || 1;
  return function next() {
    s ^= s << 13; s ^= s >>> 17; s ^= s << 5; s >>>= 0;
    return s / 4294967296;
  };
}
export function scatter(seed, n, w, h) {
  const rnd = makeRandom(seed);
  const pts = [];
  for (let i = 0; i < n; i++) pts.push({ x: rnd() * w, y: rnd() * h, r: rnd(), k: Math.floor(rnd() * 4) });
  return pts;
}
