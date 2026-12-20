// MAGPIE MAGNET POST — the named catalogue: aircraft, airfields, sorties, rivals, refits, feats.
// Every number in the entry title is counted from these arrays (see counts()).
export const TITLE = 'MAGPIE MAGNET POST';
export const TAGLINE = 'Chain the pods. Mind the drag. Land the lot.';

export const AIRCRAFT = [
  { name: 'Magpie Pup', role: 'trainer', speed: 118, turn: 1.15, chain: 4, hull: 80, fuel: 90, paint: '#f4b942', trim: '#26324a', stars: 0 },
  { name: 'Kestrel Post', role: 'courier', speed: 132, turn: 1.05, chain: 5, hull: 90, fuel: 100, paint: '#e4572e', trim: '#fff3e0', stars: 2 },
  { name: 'Otter Skimmer', role: 'seaplane', speed: 126, turn: 1.0, chain: 6, hull: 110, fuel: 110, paint: '#2a9d8f', trim: '#e9f5ec', stars: 4 },
  { name: 'Badger Hauler', role: 'hauler', speed: 108, turn: 0.82, chain: 9, hull: 150, fuel: 140, paint: '#8d6e63', trim: '#ffe9c9', stars: 6 },
  { name: 'Swallow Dart', role: 'racer', speed: 158, turn: 1.35, chain: 3, hull: 70, fuel: 80, paint: '#4361ee', trim: '#ffffff', stars: 8 },
  { name: 'Heron Medic', role: 'rescue', speed: 124, turn: 1.02, chain: 6, hull: 120, fuel: 125, paint: '#f8f9fa', trim: '#d90429', stars: 10 },
  { name: 'Mole Cricket', role: 'canyon', speed: 140, turn: 1.28, chain: 5, hull: 95, fuel: 95, paint: '#6a994e', trim: '#fefae0', stars: 13 },
  { name: 'Albatross Nine', role: 'long-haul', speed: 136, turn: 0.9, chain: 8, hull: 135, fuel: 180, paint: '#90e0ef', trim: '#023047', stars: 16 },
  { name: 'Nightjar Ace', role: 'storm ace', speed: 150, turn: 1.22, chain: 7, hull: 125, fuel: 130, paint: '#3a0ca3', trim: '#ffd60a', stars: 20 },
  { name: 'Golden Magpie', role: 'legend', speed: 162, turn: 1.3, chain: 10, hull: 145, fuel: 160, paint: '#ffcf3f', trim: '#1d3557', stars: 26 },
];

export const AIRFIELDS = [
  { name: 'Pebblewick Strip', x: 520, y: 2480, heading: -Math.PI / 2, kind: 'grass' },
  { name: 'Harbourlight Field', x: 3350, y: 2350, heading: Math.PI, kind: 'coast' },
  { name: 'Ternwater Dock', x: 3050, y: 720, heading: Math.PI / 2, kind: 'water' },
  { name: 'Pinecrest Shelf', x: 760, y: 640, heading: 0, kind: 'ridge' },
  { name: 'Mesa Crown', x: 2050, y: 420, heading: Math.PI / 2, kind: 'mesa' },
  { name: 'Quiltford Green', x: 1750, y: 1650, heading: -Math.PI / 2, kind: 'farm' },
  { name: 'Cinder Flats', x: 2750, y: 1450, heading: 0, kind: 'cinder' },
  { name: 'Lantern Bay', x: 1150, y: 1050, heading: Math.PI, kind: 'bay' },
];

// kind: chain = skim pods then drop the chain on target; rings; rescue = flare marks;
// race = beat a named rival through the gates; landing = graded final; storm = front survival.
export const SORTIES = [
  { name: 'First Shiny Things', kind: 'chain', from: 0, to: 5, rings: 6, pods: 4, par: 95, pay: 120, brief: 'Skim 4 pods off the quilt fields, chain them home.' },
  { name: 'Harbour Post Round', kind: 'rings', from: 1, to: 1, rings: 6, pods: 0, par: 90, pay: 140, brief: 'Six gold rings over the harbour mouth.' },
  { name: 'Ternwater Medicine', kind: 'chain', from: 2, to: 6, rings: 6, pods: 5, par: 110, pay: 180, brief: 'Chain the medicine pods to the cinder flats.' },
  { name: 'Pinecrest Flare Line', kind: 'rescue', from: 3, to: 3, rings: 6, pods: 0, par: 100, pay: 170, brief: 'Mark 3 lost walkers with flares below the pines.' },
  { name: 'Mesa Crown Final', kind: 'landing', from: 4, to: 4, rings: 6, pods: 0, par: 80, pay: 160, brief: 'A short shelf, a crosswind, one graded landing.' },
  { name: 'Quiltford Greed Run', kind: 'chain', from: 5, to: 0, rings: 6, pods: 8, par: 120, pay: 240, brief: 'Eight pods pay double — if the drag lets you climb.' },
  { name: 'Cinder Ash Circuit', kind: 'rings', from: 6, to: 6, rings: 6, pods: 0, par: 85, pay: 190, brief: 'Low rings through ash thermals. Hull beware.' },
  { name: 'Lantern Bay at Dusk', kind: 'rescue', from: 7, to: 7, rings: 6, pods: 0, par: 105, pay: 200, brief: 'Flare the bay boats before the light goes.' },
  { name: 'Vex Wants Your Route', kind: 'race', from: 0, to: 1, rings: 6, pods: 0, par: 88, pay: 260, brief: 'Race VEX gate to gate to Harbourlight.' },
  { name: 'Glass Squall Crossing', kind: 'storm', from: 3, to: 2, rings: 6, pods: 3, par: 125, pay: 300, brief: 'Three pods through the Glass Squall, hull intact.' },
  { name: 'Iron Hail Harvest', kind: 'chain', from: 5, to: 6, rings: 6, pods: 7, par: 130, pay: 340, brief: 'Hail chews hull; the chain pays for repairs.' },
  { name: 'Mira at the Mesa', kind: 'race', from: 4, to: 6, rings: 6, pods: 0, par: 92, pay: 320, brief: 'MIRA cuts corners. You cut cleaner ones.' },
  { name: 'Lantern Gale Rescue', kind: 'storm', from: 7, to: 1, rings: 6, pods: 0, par: 115, pay: 360, brief: 'Flare, climb, and outrun the Lantern Gale.' },
  { name: 'Nine Pods or Nothing', kind: 'chain', from: 6, to: 4, rings: 6, pods: 9, par: 140, pay: 450, brief: 'The full greedy chain, up to the mesa crown.' },
  { name: 'Juno of the Long Chain', kind: 'race', from: 2, to: 7, rings: 6, pods: 4, par: 118, pay: 480, brief: 'Race JUNO while towing four pods. Drag is fate.' },
  { name: 'The Golden Delivery', kind: 'chain', from: 0, to: 4, rings: 6, pods: 10, par: 150, pay: 650, brief: 'Ten pods, four fronts, one legend to earn.' },
];

export const MODES = [
  { name: 'Career Sorties', hint: '16 named jobs, stars unlock the roster' },
  { name: 'Chain Trial', hint: '90 seconds: longest pod chain wins' },
  { name: 'Rival Race', hint: 'gate race vs VEX, MIRA or JUNO' },
  { name: 'Storm Rescue', hint: 'flares and pods inside a weather front' },
  { name: 'Landing School', hint: 'graded finals at all 8 airfields' },
];

export const RIVALS = [
  { name: 'VEX', paint: '#ef476f', pace: 0.94, line: 'VEX: "Shiny route. Mine now."' },
  { name: 'MIRA', paint: '#06d6a0', pace: 1.0, line: 'MIRA: "Clean corners, courier."' },
  { name: 'JUNO', paint: '#ffd166', pace: 1.06, line: 'JUNO: "Tow more. I dare you."' },
];

export const FRONTS = [
  { name: 'Glass Squall', x: 1500, y: 900, r: 620, bite: 2.2 },
  { name: 'Iron Hail', x: 2400, y: 1750, r: 560, bite: 3.4 },
  { name: 'Lantern Gale', x: 900, y: 1750, r: 540, bite: 2.8 },
  { name: 'Ashen Veil', x: 2900, y: 900, r: 500, bite: 3.0 },
];

export const REFITS = [
  'Stronger magnet coil', 'Drag-shedding pod fins', 'Reinforced hull ribs', 'Long-range tank',
  'Feathered prop blades', 'Crosswind rudder', 'Hail-proof canopy', 'Quick-release chain',
  'Bright flare rack', 'Soft-field tyres', 'Thermal nose cone', 'Quiet exhaust stack',
  'Wide-span winglets', 'Cargo netting', 'Storm compass', 'Polished belly plate',
  'Emergency parachute', 'Golden tail feather',
];

export const FEATS = [
  'First chain of 4', 'Chain of 8', 'Chain of 10', 'No pod dropped short', 'Ring-perfect sortie',
  'Centreline landing', 'Greased it (sink < 1)', 'Beat VEX', 'Beat MIRA', 'Beat JUNO',
  'Storm survivor', 'Flare marksman', 'Fuel on fumes', 'Hull untouched', 'Under par x5',
  'All 8 fields visited', 'Night delivery', 'Golden Magpie earned',
];

export const LANDMARKS = [
  'Winding River', 'Pine Ridge', 'Harbour Town', 'Quilt Fields', 'Cinder Mesa', 'Lantern Bay',
  'Ternwater Lake', 'Ashen Flats', 'Sheepfold Hill', 'Old Lighthouse', 'Windmill Row', 'Salt Pans',
];

export function counts() {
  return {
    aircraft: AIRCRAFT.length,
    sorties: SORTIES.length,
    rings: SORTIES.reduce((s, x) => s + x.rings, 0),
    airfields: AIRFIELDS.length,
    modes: MODES.length,
    rivals: RIVALS.length,
    fronts: FRONTS.length,
    refits: REFITS.length,
    feats: FEATS.length,
    landmarks: LANDMARKS.length,
  };
}
export const SCALE_LINE = (() => {
  const c = counts();
  return `${c.aircraft} aircraft · ${c.sorties} sorties · ${c.rings} rings · ${c.airfields} airfields · ${c.modes} modes`;
})();
