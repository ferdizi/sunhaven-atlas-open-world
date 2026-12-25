// Sunhaven Atlas — HUD: minimap, big parchment chart, landmark distances,
// quest objective banner and the day clock. The map always matches the world
// because it draws the same island and landmark data as the renderer.
import { ISLANDS, LANDMARKS, ROADS, SEA_ROUTES, WORLD_WIDTH, WORLD_HEIGHT,
         distanceMetres, compassWord } from "./world-data-islands-landmarks.js";

function paintChartSurface(ctx, w, h, parchment) {
  const sx = w / WORLD_WIDTH, sy = h / WORLD_HEIGHT;
  ctx.fillStyle = parchment ? "#a8d8e8" : "#1287c4"; ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = parchment ? "rgba(90,140,170,0.5)" : "rgba(255,255,255,0.35)";
  ctx.lineWidth = 1.5;
  for (let gx = 0; gx <= WORLD_WIDTH; gx += 325) {
    ctx.beginPath(); ctx.moveTo(gx * sx, 0); ctx.lineTo(gx * sx, h); ctx.stroke();
  }
  for (let gy = 0; gy <= WORLD_HEIGHT; gy += 300) {
    ctx.beginPath(); ctx.moveTo(0, gy * sy); ctx.lineTo(w, gy * sy); ctx.stroke();
  }
  for (const island of ISLANDS) {
    for (const [cx, cy, rx, ry] of island.blobs) {
      ctx.beginPath(); ctx.ellipse(cx * sx, cy * sy, rx * sx, ry * sy, 0, 0, Math.PI * 2);
      ctx.fillStyle = island.sand; ctx.fill();
    }
    for (const [cx, cy, rx, ry] of island.blobs) {
      ctx.beginPath(); ctx.ellipse(cx * sx, cy * sy, rx * 0.9 * sx, ry * 0.88 * sy, 0, 0, Math.PI * 2);
      ctx.fillStyle = island.tint; ctx.fill();
    }
    const [bx, by] = island.blobs[0];
    ctx.font = `bold ${parchment ? 25 : 17}px Trebuchet MS`; ctx.textAlign = "center";
    ctx.fillStyle = parchment ? "#4a2f16" : "#ffffff";
    ctx.fillText(island.name, bx * sx, (by + 150) * sy);
  }
  ctx.lineCap = "round"; ctx.lineJoin = "round";
  for (const road of ROADS) {
    ctx.beginPath();
    road.forEach(([x, y], i) => i ? ctx.lineTo(x * sx, y * sy) : ctx.moveTo(x * sx, y * sy));
    ctx.strokeStyle = parchment ? "#b07f3c" : "#e8cf9a";
    ctx.lineWidth = parchment ? 6 : 4; ctx.stroke();
  }
  for (const route of SEA_ROUTES) {
    ctx.beginPath();
    route.forEach(([x, y], i) => i ? ctx.lineTo(x * sx, y * sy) : ctx.moveTo(x * sx, y * sy));
    ctx.strokeStyle = parchment ? "#2a7fa8" : "rgba(255,255,255,0.8)";
    ctx.lineWidth = 3; ctx.setLineDash([7, 8]); ctx.stroke(); ctx.setLineDash([]);
  }
  return { sx, sy };
}

function paintLandmarkPins(ctx, sx, sy, big, targetId) {
  for (const lm of LANDMARKS) {
    const x = lm.x * sx, y = lm.y * sy;
    ctx.fillStyle = lm.id === targetId ? "#ffd166" : "#ffffff";
    ctx.beginPath(); ctx.arc(x, y, big ? 15 : 10, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#263238"; ctx.lineWidth = 2.5; ctx.stroke();
    ctx.font = `bold ${big ? 21 : 15}px Trebuchet MS`; ctx.textAlign = "center";
    ctx.fillStyle = "#263238"; ctx.fillText(lm.icon, x, y + (big ? 7 : 5));
    if (big) {
      ctx.font = "bold 19px Trebuchet MS";
      const w = ctx.measureText(lm.name).width + 16;
      ctx.fillStyle = "rgba(255,248,231,0.95)";
      ctx.beginPath(); ctx.roundRect(x - w / 2, y + 18, w, 27, 8); ctx.fill();
      ctx.fillStyle = "#4a2f16"; ctx.fillText(lm.name, x, y + 38);
    }
  }
}

export function drawMinimapWithQuestRoute(miniCtx, player, target) {
  const w = 448, h = 320;
  const { sx, sy } = paintChartSurface(miniCtx, w, h, false);
  miniCtx.beginPath();
  miniCtx.moveTo(player.x * sx, player.y * sy);
  miniCtx.lineTo(target.x * sx, target.y * sy);
  miniCtx.strokeStyle = "#ffd166"; miniCtx.lineWidth = 5; miniCtx.setLineDash([12, 9]);
  miniCtx.stroke(); miniCtx.setLineDash([]);
  paintLandmarkPins(miniCtx, sx, sy, false, target.id);
  miniCtx.fillStyle = "#e63946";
  miniCtx.beginPath(); miniCtx.arc(player.x * sx, player.y * sy, 11, 0, Math.PI * 2); miniCtx.fill();
  miniCtx.strokeStyle = "#ffffff"; miniCtx.lineWidth = 4; miniCtx.stroke();
  miniCtx.font = "bold 17px Trebuchet MS"; miniCtx.textAlign = "center";
  miniCtx.fillStyle = "#ffffff"; miniCtx.fillText("YOU", player.x * sx, player.y * sy - 18);
  miniCtx.font = "bold 24px Trebuchet MS"; miniCtx.fillStyle = "#ffd166";
  miniCtx.fillText("★", target.x * sx, target.y * sy - 18);
}

export function drawBigParchmentChart(chartCtx, player, target) {
  const w = 1104, h = 627;
  const { sx, sy } = paintChartSurface(chartCtx, w, h, true);
  chartCtx.beginPath();
  chartCtx.moveTo(player.x * sx, player.y * sy);
  chartCtx.quadraticCurveTo((player.x + target.x) / 2 * sx, (Math.min(player.y, target.y) - 160) * sy,
                            target.x * sx, target.y * sy);
  chartCtx.strokeStyle = "#e8871e"; chartCtx.lineWidth = 8; chartCtx.setLineDash([20, 13]);
  chartCtx.stroke(); chartCtx.setLineDash([]);
  paintLandmarkPins(chartCtx, sx, sy, true, target.id);
  chartCtx.fillStyle = "#e63946";
  chartCtx.beginPath(); chartCtx.arc(player.x * sx, player.y * sy, 15, 0, Math.PI * 2); chartCtx.fill();
  chartCtx.strokeStyle = "#ffffff"; chartCtx.lineWidth = 5; chartCtx.stroke();
  chartCtx.font = "bold 23px Trebuchet MS"; chartCtx.textAlign = "center";
  chartCtx.fillStyle = "#7a1f2b"; chartCtx.fillText("✚ YOU ARE HERE", player.x * sx, player.y * sy - 26);
  chartCtx.font = "34px Trebuchet MS"; chartCtx.fillStyle = "#e8871e";
  chartCtx.fillText("★", target.x * sx, target.y * sy - 30);
  chartCtx.font = "bold 24px Trebuchet MS"; chartCtx.fillStyle = "#4a2f16"; chartCtx.textAlign = "right";
  chartCtx.fillText("N ↑", w - 26, 40);
  chartCtx.font = "40px Trebuchet MS"; chartCtx.fillText("✦", w - 52, 92);
  chartCtx.font = "bold 20px Trebuchet MS"; chartCtx.textAlign = "left";
  chartCtx.fillText("— road    - - sea route    ★ active quest", 24, h - 20);
}

export function refreshLandmarkDistancePanel(player) {
  const sorted = [...LANDMARKS]
    .map((lm) => ({ lm, d: distanceMetres(player.x, player.y, lm.x, lm.y),
                    dir: compassWord(lm.x - player.x, lm.y - player.y) }))
    .sort((a, b) => a.d - b.d).slice(0, 6);
  document.getElementById("landmark-lines").innerHTML = sorted.map(({ lm, d, dir }) =>
    `<div class="landmark-line"><span>${lm.icon} ${lm.name}</span><b>${d} m ${dir}</b></div>`).join("");
  return sorted;
}

export function refreshObjectiveBanner(player, target, done) {
  const d = distanceMetres(player.x, player.y, target.x, target.y);
  const dir = compassWord(target.x - player.x, target.y - player.y);
  document.getElementById("objective-text").textContent =
    done ? "Beacon lit — return to Captain Brine" : `Light the ${target.name.replace("Beacon of ", "Beacon of ")}`;
  document.getElementById("objective-dist").textContent =
    `Follow the golden route · ${d} m ${dir} · reward 250 gold`;
}

export function clockLabel(dayFraction) {
  const totalMinutes = Math.floor(dayFraction * 24 * 60);
  const hh = String(Math.floor(totalMinutes / 60)).padStart(2, "0");
  const mm = String(totalMinutes % 60).padStart(2, "0");
  const icon = dayFraction > 0.78 || dayFraction < 0.24 ? "☾" : "☀";
  return `${icon} Day 3 · ${hh}:${mm}`;
}

export function nightAmount(dayFraction) {
  if (dayFraction < 0.25) return 1 - dayFraction / 0.25 * 0.4;
  if (dayFraction < 0.68) return 0;
  if (dayFraction < 0.8) return (dayFraction - 0.68) / 0.12;
  return 1;
}
