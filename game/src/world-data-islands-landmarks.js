// Sunhaven Atlas — world data: islands, landmarks, roads, people, quests.
// The whole archipelago is described here as plain data so the renderer,
// the minimap and the big chart all draw the same world.

export const WORLD_WIDTH = 2600;
export const WORLD_HEIGHT = 1800;

// Land masses are clusters of overlapping ellipses: [cx, cy, rx, ry].
export const ISLANDS = [
  { name: "Solace Isle", tint: "#7ec850", sand: "#f2d98c", blobs: [
    [620, 1050, 560, 380], [420, 900, 360, 280], [860, 1180, 380, 300], [640, 1320, 420, 240]] },
  { name: "Gull Rock", tint: "#8fd45e", sand: "#f6e2a0", blobs: [
    [1750, 520, 430, 320], [1980, 640, 320, 240], [1520, 420, 280, 210]] },
  { name: "Ember Isle", tint: "#a8c256", sand: "#eec27f", blobs: [
    [2050, 1250, 470, 340], [2280, 1120, 300, 230], [1820, 1400, 300, 210]] },
  { name: "Palm Cay", tint: "#6fce62", sand: "#fbeec0", blobs: [
    [420, 380, 340, 240], [620, 470, 240, 180]] },
  { name: "Mistral Atoll", tint: "#93d66b", sand: "#f2d98c", blobs: [
    [1250, 260, 300, 190], [1420, 330, 200, 150]] },
];

export const LANDMARKS = [
  { id: "port",    name: "Port Solace",        icon: "⚓", x: 560,  y: 1120, kind: "town" },
  { id: "market",  name: "Solace Market",      icon: "$", x: 760,  y: 980,  kind: "town" },
  { id: "castle",  name: "Castle Sunhaven",    icon: "♜", x: 980,  y: 820,  kind: "castle" },
  { id: "beacon",  name: "Beacon of Gull Rock",icon: "✦", x: 1780, y: 470,  kind: "beacon" },
  { id: "farm",    name: "Ember Farm",         icon: "❀", x: 1960, y: 1180, kind: "farm" },
  { id: "volcano", name: "Mount Cinder",       icon: "▲", x: 2220, y: 1330, kind: "volcano" },
  { id: "mine",    name: "Gem Mine",           icon: "◆", x: 380,  y: 760,  kind: "mine" },
  { id: "shrine",  name: "Tide Shrine",        icon: "✚", x: 440,  y: 360,  kind: "shrine" },
  { id: "windmill",name: "Mistral Windmill",   icon: "❋", x: 1280, y: 250,  kind: "windmill" },
  { id: "bell",    name: "Sunken Bell",        icon: "♪", x: 1330, y: 920,  kind: "dive" },
  { id: "lighthouse2", name: "Palm Cay Light", icon: "☀", x: 640,  y: 500,  kind: "beacon" },
  { id: "bridge",  name: "Coral Bridge",       icon: "∩", x: 1230, y: 1080, kind: "bridge" },
];

// Roads connect landmarks across land; sea routes connect the ports.
export const ROADS = [
  [[560,1120],[660,1040],[760,980],[880,900],[980,820]],
  [[760,980],[620,880],[480,800],[380,760]],
  [[980,820],[1100,940],[1230,1080],[1450,1180],[1720,1200],[1960,1180]],
  [[1960,1180],[2100,1260],[2220,1330]],
  [[440,360],[540,430],[640,500]],
];
export const SEA_ROUTES = [
  [[560,1120],[900,980],[1250,800],[1550,620],[1780,470]],
  [[640,500],[950,420],[1280,250]],
  [[560,1120],[1000,1300],[1500,1300],[1960,1180]],
];

export const PEOPLE = [
  { name: "Captain Brine", role: "harbour master", x: 610, y: 1085, coat: "#1d6fb8", hat: "#ffd166", line: "Sail north-east to Gull Rock!" },
  { name: "Pell", role: "market trader", x: 730, y: 1010, coat: "#e4572e", hat: "#f2d98c", line: "Fresh mangoes, 5 gold!" },
  { name: "Sister Wren", role: "tide priestess", x: 470, y: 395, coat: "#7b5ea7", hat: "#ffffff", line: "The tide remembers." },
  { name: "Old Tomas", role: "miner", x: 405, y: 800, coat: "#6b4f2a", hat: "#c96f2e", line: "Gems deep below, kid." },
  { name: "Juno", role: "cart racer", x: 1930, y: 1220, coat: "#2a9d8f", hat: "#e63946", line: "Race you to the farm gate!" },
  { name: "Hermit Ash", role: "volcano hermit", x: 2170, y: 1280, coat: "#555555", hat: "#333333", line: "Soup? It's mostly ash." },
  { name: "Fisher Noor", role: "fisher", x: 520, y: 1180, coat: "#118ab2", hat: "#ffd166", line: "Bellfish bite at dawn." },
  { name: "Guard Bram", role: "castle guard", x: 950, y: 860, coat: "#8d99ae", hat: "#5a6b84", line: "State your business, cartographer." },
];

export const VEHICLES = [
  { id: "sailboat", name: "Sailboat 'Wanderer'", icon: "⚓", x: 500, y: 1170, kind: "boat", speed: 3.4 },
  { id: "cart", name: "Ember Cart", icon: "♞", x: 820, y: 1030, kind: "cart", speed: 2.8 },
  { id: "balloon", name: "Chart Balloon", icon: "●", x: 1020, y: 760, kind: "balloon", speed: 2.2 },
];

export const QUESTS = [
  { title: "Chart the southern shore", reward: 80, state: "done", target: "port" },
  { title: "Deliver crates to the market", reward: 60, state: "done", target: "market" },
  { title: "Light the Beacon of Gull Rock", reward: 250, state: "active", target: "beacon" },
  { title: "Race the cart to Ember Farm", reward: 120, state: "open", target: "farm" },
  { title: "Dive for the Sunken Bell", reward: 400, state: "open", target: "bell" },
  { title: "Befriend the volcano hermit", reward: 180, state: "open", target: "volcano" },
];

// Deterministic scatter so every visit grows the same forest.
export function seededScatter(count, seed) {
  let s = seed >>> 0;
  const next = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  const points = [];
  for (let i = 0; i < count; i++) points.push({ x: next() * WORLD_WIDTH, y: next() * WORLD_HEIGHT, r: next() });
  return points;
}

export function isOnLand(x, y) {
  for (const island of ISLANDS)
    for (const [cx, cy, rx, ry] of island.blobs) {
      const dx = (x - cx) / rx, dy = (y - cy) / ry;
      if (dx * dx + dy * dy < 0.92) return true;
    }
  return false;
}

export function landmarkById(id) { return LANDMARKS.find((l) => l.id === id); }
export function distanceMetres(ax, ay, bx, by) { return Math.round(Math.hypot(bx - ax, by - ay) / 4); }
export function compassWord(dx, dy) {
  const words = ["east","south-east","south","south-west","west","north-west","north","north-east"];
  const idx = Math.round(((Math.atan2(dy, dx) * 180 / Math.PI) + 360) / 45) % 8;
  return words[idx];
}
