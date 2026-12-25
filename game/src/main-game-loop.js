// Sunhaven Atlas — main game loop: movement on foot and by vehicle, camera,
// day/night clock, weather, quest completion, collectibles, screenshot poses.
// Controls: WASD/arrows move, Shift sprint, E talk/board, M chart, F lantern.
import { WORLD_WIDTH, WORLD_HEIGHT, PEOPLE, VEHICLES, landmarkById, isOnLand }
  from "./world-data-islands-landmarks.js";
import { drawSeaAndIslands, drawRoadsAndSeaRoutes, drawGoldenQuestRoute,
         drawForestAndFlowers, drawLandmarksWithLabels, drawPeopleAndVehicles,
         drawCollectibles, drawSkyTintWeatherAndVignette, drawPerson, GEMS, COINS }
  from "./render-world-terrain-towns.js";
import { drawMinimapWithQuestRoute, drawBigParchmentChart,
         refreshLandmarkDistancePanel, refreshObjectiveBanner, clockLabel, nightAmount }
  from "./hud-minimap-chart-quests.js";

const canvas = document.getElementById("world-canvas");
const ctx = canvas.getContext("2d");
const miniCtx = document.getElementById("minimap-canvas").getContext("2d");
const chartCtx = document.getElementById("chart-canvas").getContext("2d");
const view = { w: 1280, h: 800 };

const state = {
  player: { x: 700, y: 1040, vx: 0, vy: 0, facing: 1, hop: 0 },
  camera: { x: 60, y: 640 },
  keys: new Set(),
  dayFraction: 0.435,          // 10:24 in the morning
  raining: false,
  lantern: false,
  riding: null,                // vehicle object while aboard
  questDone: false,
  gold: 1240, gems: 9,
  chartOpen: false,
  toastUntil: 0,
  frame: 0,
};
const target = landmarkById("beacon");

// Screenshot poses: ?shot=cover|chart|night|beacon puts the real game into
// that state so each screenshot is an honest render of play.
function applyScreenshotPose() {
  const shot = new URLSearchParams(location.search).get("shot");
  if (shot === "chart") {
    state.player.x = 760; state.player.y = 1010; state.chartOpen = true;
    document.getElementById("chart-overlay").style.display = "flex";
  } else if (shot === "night") {
    state.player.x = 1660; state.player.y = 620; state.dayFraction = 0.86;
    state.raining = true; state.lantern = true;
    document.getElementById("weather-label").textContent = "☂ Night rain";
  } else if (shot === "beacon") {
    state.player.x = 1690; state.player.y = 560; state.dayFraction = 0.72;
    state.questDone = true; state.toastUntil = performance.now() + 60000;
    document.getElementById("toast").style.display = "block";
    document.getElementById("weather-label").textContent = "☀ Golden dusk";
  } else {
    state.player.x = 905; state.player.y = 1105;
    document.getElementById("dialogue-box").style.display = "block";
  }
  snapCameraToPlayer();
}

function snapCameraToPlayer() {
  state.camera.x = clamp(state.player.x - view.w / 2, 0, WORLD_WIDTH - view.w);
  state.camera.y = clamp(state.player.y - view.h / 2, 0, WORLD_HEIGHT - view.h);
}
function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }

addEventListener("keydown", (e) => {
  state.keys.add(e.key.toLowerCase());
  if (e.key.toLowerCase() === "m") toggleChart();
  if (e.key.toLowerCase() === "f") state.lantern = !state.lantern;
  if (e.key === " ") { state.player.hop = 1; e.preventDefault(); }
  if (e.key.toLowerCase() === "e") talkOrBoardVehicle();
});
addEventListener("keyup", (e) => state.keys.delete(e.key.toLowerCase()));
canvas.addEventListener("click", (e) => {
  const rect = canvas.getBoundingClientRect();
  const wx = state.camera.x + (e.clientX - rect.left) * view.w / rect.width;
  const wy = state.camera.y + (e.clientY - rect.top) * view.h / rect.height;
  state.clickTarget = { x: wx, y: wy };
});

function toggleChart() {
  state.chartOpen = !state.chartOpen;
  document.getElementById("chart-overlay").style.display = state.chartOpen ? "flex" : "none";
}

function talkOrBoardVehicle() {
  if (state.riding) { state.riding = null; showToast("You step ashore."); return; }
  for (const v of VEHICLES)
    if (Math.hypot(v.x - state.player.x, v.y - state.player.y) < 120) {
      state.riding = v; showToast(`Aboard the ${v.name}! WASD to sail/drive.`); return;
    }
  for (const p of PEOPLE)
    if (Math.hypot(p.x - state.player.x, p.y - state.player.y) < 120) {
      document.getElementById("dialogue-name").textContent = `${p.name} — ${p.role}`;
      document.getElementById("dialogue-text").textContent = `“${p.line}”`;
      document.getElementById("dialogue-box").style.display = "block";
      return;
    }
}

function showToast(text) {
  const toast = document.getElementById("toast");
  toast.textContent = text; toast.style.display = "block";
  state.toastUntil = performance.now() + 4200;
}

function stepPlayerMovement(dt) {
  const p = state.player;
  let ax = 0, ay = 0;
  if (state.keys.has("a") || state.keys.has("arrowleft")) ax -= 1;
  if (state.keys.has("d") || state.keys.has("arrowright")) ax += 1;
  if (state.keys.has("w") || state.keys.has("arrowup")) ay -= 1;
  if (state.keys.has("s") || state.keys.has("arrowdown")) ay += 1;
  if (!ax && !ay && state.clickTarget) {
    const dx = state.clickTarget.x - p.x, dy = state.clickTarget.y - p.y;
    if (Math.hypot(dx, dy) < 14) state.clickTarget = null;
    else { ax = dx / Math.hypot(dx, dy); ay = dy / Math.hypot(dx, dy); }
  }
  const sprint = state.keys.has("shift") ? 1.75 : 1;
  const baseSpeed = state.riding ? state.riding.speed : 2.6;
  const swimming = !state.riding && !isOnLand(p.x, p.y);
  const speed = baseSpeed * sprint * (swimming ? 0.45 : 1);
  p.vx += (ax * speed - p.vx) * 0.16;
  p.vy += (ay * speed - p.vy) * 0.16;
  p.x = clamp(p.x + p.vx * dt, 30, WORLD_WIDTH - 30);
  p.y = clamp(p.y + p.vy * dt, 30, WORLD_HEIGHT - 30);
  if (Math.abs(p.vx) > 0.2) p.facing = Math.sign(p.vx);
  if (p.hop > 0) p.hop = Math.max(0, p.hop - dt * 0.045);
  if (state.riding) { state.riding.x = p.x; state.riding.y = p.y + 26; }
  const camGoalX = clamp(p.x - view.w / 2, 0, WORLD_WIDTH - view.w);
  const camGoalY = clamp(p.y - view.h / 2, 0, WORLD_HEIGHT - view.h);
  state.camera.x += (camGoalX - state.camera.x) * 0.07;
  state.camera.y += (camGoalY - state.camera.y) * 0.07;
}

function stepWorldSystems(dt, now) {
  state.dayFraction = (state.dayFraction + dt * 0.000012) % 1;
  if (state.frame % 3600 === 3599) state.raining = !state.raining;
  const p = state.player;
  for (const c of COINS) if (!c.taken && state.frame > 120 && Math.hypot(c.x - p.x, c.y - p.y) < 34) {
    c.taken = true; state.gold += 10; showToast(`● +10 gold · purse ${state.gold}`);
  }
  for (const g of GEMS) if (!g.taken && state.frame > 120 && Math.hypot(g.x - p.x, g.y - p.y) < 36) {
    g.taken = true; state.gems += 1; showToast(`◆ Gem found! ${state.gems} gems in the pouch`);
  }
  if (!state.questDone && Math.hypot(target.x - p.x, target.y - p.y) < 95) {
    state.questDone = true; state.gold += 250;
    showToast("★ Quest complete! +250 gold · Beacon lit ★");
  }
  if (now > state.toastUntil) document.getElementById("toast").style.display = "none";
}

function drawHeroWithNameplate(now) {
  const p = state.player;
  const sx = p.x - state.camera.x;
  const moving = Math.hypot(p.vx, p.vy) > 0.4;
  const bob = moving ? Math.abs(Math.sin(now * 0.012)) * -5 : Math.sin(now * 0.003) * 2;
  const hopLift = Math.sin(p.hop * Math.PI) * 26;
  const swimming = !state.riding && !isOnLand(p.x, p.y);
  const sy = p.y - state.camera.y + (swimming ? 8 : 0) - hopLift;
  if (swimming) {
    ctx.strokeStyle = "rgba(255,255,255,0.8)"; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.ellipse(sx, sy + 16, 30, 10, 0, 0, Math.PI * 2); ctx.stroke();
  }
  drawPerson(ctx, sx, sy, "#e63946", "#ffd166", "Mira · Lv 7 cartographer", bob, true);
  ctx.font = "24px Trebuchet MS"; ctx.textAlign = "center";
  ctx.fillStyle = "#ffd166"; ctx.fillText(state.lantern ? "☼" : "✦", sx + 34, sy + 6 + bob);
  return { x: sx, y: sy };
}

let lastTime = performance.now();
function gameLoop(now) {
  const dt = Math.min(2.4, (now - lastTime) / 16.7); lastTime = now;
  state.frame++;
  stepPlayerMovement(dt);
  stepWorldSystems(dt, now);
  const night = nightAmount(state.dayFraction);
  const cam = state.camera;
  drawSeaAndIslands(ctx, cam, view, now, night);
  drawRoadsAndSeaRoutes(ctx, cam);
  drawGoldenQuestRoute(ctx, cam, state.player.x, state.player.y, target, now);
  drawForestAndFlowers(ctx, cam, view);
  drawCollectibles(ctx, cam, view, now);
  drawLandmarksWithLabels(ctx, cam, view, now, night, state.player);
  drawPeopleAndVehicles(ctx, cam, view, now, state.player);
  const heroGuess = { x: state.player.x - cam.x, y: state.player.y - cam.y };
  drawSkyTintWeatherAndVignette(ctx, view, night, state.raining, now, heroGuess);
  drawHeroWithNameplate(now);
  if (state.frame % 6 === 0) {
    drawMinimapWithQuestRoute(miniCtx, state.player, target);
    if (state.chartOpen) drawBigParchmentChart(chartCtx, state.player, target);
    refreshLandmarkDistancePanel(state.player);
    refreshObjectiveBanner(state.player, target, state.questDone);
    document.getElementById("clock-label").textContent = clockLabel(state.dayFraction);
    if (!state.raining && state.dayFraction < 0.68)
      document.getElementById("weather-label").textContent = "☀ Breeze";
  }
  requestAnimationFrame(gameLoop);
}

applyScreenshotPose();
drawMinimapWithQuestRoute(miniCtx, state.player, target);
drawBigParchmentChart(chartCtx, state.player, target);
refreshLandmarkDistancePanel(state.player);
refreshObjectiveBanner(state.player, target, state.questDone);
document.getElementById("clock-label").textContent = clockLabel(state.dayFraction);
requestAnimationFrame(gameLoop);
