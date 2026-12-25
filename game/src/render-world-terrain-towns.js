// Sunhaven Atlas — world renderer: sea, islands, roads, towns, landmarks,
// people, vehicles, collectibles and the golden quest route. Everything is
// drawn with canvas shapes; labels stay big so the world reads at a glance.
import { ISLANDS, LANDMARKS, ROADS, SEA_ROUTES, PEOPLE, VEHICLES,
         WORLD_WIDTH, WORLD_HEIGHT, seededScatter, isOnLand } from "./world-data-islands-landmarks.js";

const TREES = seededScatter(900, 1234567).filter((p) => isOnLand(p.x, p.y));
const FLOWERS = seededScatter(500, 7654321).filter((p) => isOnLand(p.x, p.y));
const WAVES = seededScatter(420, 2468135).filter((p) => !isOnLand(p.x, p.y));
const ROCKS = seededScatter(160, 1357924).filter((p) => !isOnLand(p.x, p.y));
export const GEMS = seededScatter(46, 998877).map((p, i) => ({ ...p, taken: false, hue: i % 4 }));
export const COINS = seededScatter(70, 112233).filter((p) => isOnLand(p.x, p.y)).map((p) => ({ ...p, taken: false }));

function ellipse(ctx, x, y, rx, ry, fill) {
  ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fillStyle = fill; ctx.fill();
}

export function drawSeaAndIslands(ctx, cam, view, time, night) {
  const sea = ctx.createLinearGradient(0, 0, 0, view.h);
  if (night > 0.5) { sea.addColorStop(0, "#0d3a5f"); sea.addColorStop(1, "#082a47"); }
  else { sea.addColorStop(0, "#27b6d9"); sea.addColorStop(1, "#1287c4"); }
  ctx.fillStyle = sea; ctx.fillRect(0, 0, view.w, view.h);
  ctx.strokeStyle = "rgba(255,255,255,0.5)"; ctx.lineWidth = 3; ctx.lineCap = "round";
  for (const w of WAVES) {
    const x = w.x - cam.x, y = w.y - cam.y + Math.sin(time * 0.002 + w.r * 9) * 3;
    if (x < -40 || y < -20 || x > view.w + 40 || y > view.h + 20) continue;
    ctx.beginPath(); ctx.arc(x, y, 12 + w.r * 10, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
  }
  for (const island of ISLANDS) {
    for (const [cx, cy, rx, ry] of island.blobs)
      ellipse(ctx, cx - cam.x, cy - cam.y + 10, rx * 1.04, ry * 1.04, "rgba(6,80,110,0.35)");
    for (const [cx, cy, rx, ry] of island.blobs)
      ellipse(ctx, cx - cam.x, cy - cam.y, rx, ry, island.sand);
    for (const [cx, cy, rx, ry] of island.blobs)
      ellipse(ctx, cx - cam.x, cy - cam.y, rx * 0.9, ry * 0.88, island.tint);
  }
  for (const r of ROCKS) {
    const x = r.x - cam.x, y = r.y - cam.y;
    if (x < -30 || y < -30 || x > view.w + 30 || y > view.h + 30) continue;
    ellipse(ctx, x, y, 14 + r.r * 16, 9 + r.r * 8, "#8d99ae");
    ellipse(ctx, x - 4, y - 4, 8 + r.r * 8, 5 + r.r * 5, "#c3cedd");
  }
}

export function drawRoadsAndSeaRoutes(ctx, cam) {
  ctx.lineCap = "round"; ctx.lineJoin = "round";
  for (const route of SEA_ROUTES) {
    ctx.beginPath();
    route.forEach(([x, y], i) => i ? ctx.lineTo(x - cam.x, y - cam.y) : ctx.moveTo(x - cam.x, y - cam.y));
    ctx.strokeStyle = "rgba(255,255,255,0.55)"; ctx.lineWidth = 4; ctx.setLineDash([2, 16]); ctx.stroke();
  }
  ctx.setLineDash([]);
  for (const road of ROADS) {
    ctx.beginPath();
    road.forEach(([x, y], i) => i ? ctx.lineTo(x - cam.x, y - cam.y) : ctx.moveTo(x - cam.x, y - cam.y));
    ctx.strokeStyle = "#e8cf9a"; ctx.lineWidth = 26; ctx.stroke();
    ctx.strokeStyle = "#d9b877"; ctx.lineWidth = 3; ctx.setLineDash([14, 18]); ctx.stroke(); ctx.setLineDash([]);
  }
}

export function drawGoldenQuestRoute(ctx, cam, fromX, fromY, target, time) {
  const bendX = (fromX + target.x) / 2, bendY = Math.min(fromY, target.y) - 130;
  ctx.beginPath();
  ctx.moveTo(fromX - cam.x, fromY - cam.y);
  ctx.quadraticCurveTo(bendX - cam.x, bendY - cam.y, target.x - cam.x, target.y - cam.y);
  ctx.strokeStyle = "#ffd166"; ctx.lineWidth = 7; ctx.setLineDash([20, 14]);
  ctx.lineDashOffset = -time * 0.06; ctx.stroke(); ctx.setLineDash([]);
  const pulse = 26 + Math.sin(time * 0.006) * 7;
  ctx.beginPath(); ctx.arc(target.x - cam.x, target.y - cam.y, pulse, 0, Math.PI * 2);
  ctx.strokeStyle = "#ffdf6b"; ctx.lineWidth = 6; ctx.stroke();
  ctx.font = "bold 34px Trebuchet MS"; ctx.textAlign = "center";
  ctx.fillStyle = "#ffd166"; ctx.fillText("★", target.x - cam.x, target.y - cam.y - 52);
}

function drawTree(ctx, x, y, r, pine) {
  ctx.fillStyle = "rgba(0,0,0,0.18)"; ctx.beginPath(); ctx.ellipse(x + 5, y + 8, 17, 7, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#7a4a21"; ctx.fillRect(x - 3, y - 4, 6, 14);
  if (pine) {
    ctx.fillStyle = "#1e7a46";
    for (let i = 0; i < 3; i++) {
      ctx.beginPath(); ctx.moveTo(x, y - 44 + i * 13); ctx.lineTo(x - 17 + i * 3, y - 14 + i * 13);
      ctx.lineTo(x + 17 - i * 3, y - 14 + i * 13); ctx.closePath(); ctx.fill();
    }
  } else {
    const greens = ["#2fae4e", "#3fbf5a", "#27a06b", "#57c84b"];
    ctx.fillStyle = greens[Math.floor(r * 4)];
    ctx.beginPath(); ctx.arc(x, y - 22, 19, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,0.25)";
    ctx.beginPath(); ctx.arc(x - 6, y - 29, 8, 0, Math.PI * 2); ctx.fill();
    if (r > 0.72) { ctx.fillStyle = "#ff5d73"; ctx.beginPath(); ctx.arc(x + 8, y - 16, 4, 0, Math.PI * 2); ctx.fill(); }
  }
}

export function drawForestAndFlowers(ctx, cam, view) {
  const petals = ["#ff8fab", "#ffd166", "#ffffff", "#c77dff", "#ff9e6d"];
  for (const f of FLOWERS) {
    const x = f.x - cam.x, y = f.y - cam.y;
    if (x < -10 || y < -10 || x > view.w + 10 || y > view.h + 10) continue;
    ctx.fillStyle = petals[Math.floor(f.r * 5)];
    ctx.beginPath(); ctx.arc(x, y, 4, 0, Math.PI * 2); ctx.fill();
  }
  for (const t of TREES) {
    const x = t.x - cam.x, y = t.y - cam.y;
    if (x < -50 || y < -60 || x > view.w + 50 || y > view.h + 50) continue;
    drawTree(ctx, x, y, t.r, t.r > 0.62);
  }
}

function drawHouse(ctx, x, y, w, wall, roof) {
  ctx.fillStyle = "rgba(0,0,0,0.2)"; ctx.beginPath(); ctx.ellipse(x, y + 26, w * 0.62, 10, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = wall; ctx.fillRect(x - w / 2, y - 22, w, 48);
  ctx.fillStyle = roof;
  ctx.beginPath(); ctx.moveTo(x - w / 2 - 9, y - 20); ctx.lineTo(x, y - 58); ctx.lineTo(x + w / 2 + 9, y - 20); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#6b4f2a"; ctx.fillRect(x - 8, y + 2, 16, 24);
  ctx.fillStyle = "#ffe9a3"; ctx.fillRect(x - w / 2 + 8, y - 12, 13, 13); ctx.fillRect(x + w / 2 - 21, y - 12, 13, 13);
}

function drawLandmarkBuilding(ctx, lm, x, y, time, night) {
  if (lm.kind === "town") {
    const roofs = ["#e4572e", "#c0392b", "#e8871e", "#9b5de5"];
    const walls = ["#fff3d6", "#ffe3ba", "#f7e8bd", "#ffffff"];
    [[-95, 25], [-30, -35], [45, 30], [105, -20], [0, 70], [-80, -70], [85, 75]].forEach(([dx, dy], i) =>
      drawHouse(ctx, x + dx, y + dy, 62 + (i % 3) * 10, walls[i % 4], roofs[i % 4]));
    ctx.fillStyle = "#8a5a2b"; ctx.fillRect(x - 130, y + 92, 260, 12);
    for (let i = 0; i < 7; i++) ctx.fillRect(x - 124 + i * 40, y + 92, 8, 30);
  } else if (lm.kind === "castle") {
    ctx.fillStyle = "#aebbd0"; ctx.fillRect(x - 70, y - 60, 140, 120);
    for (const dx of [-88, 62]) { ctx.fillRect(x + dx, y - 105, 46, 165);
      ctx.fillStyle = "#4361ee"; ctx.beginPath(); ctx.moveTo(x + dx - 6, y - 102);
      ctx.lineTo(x + dx + 23, y - 152); ctx.lineTo(x + dx + 52, y - 102); ctx.closePath(); ctx.fill(); ctx.fillStyle = "#aebbd0"; }
    ctx.fillStyle = "#ffd166"; ctx.fillRect(x - 3, y - 150, 5, 44);
    ctx.fillStyle = "#e63946"; ctx.beginPath(); ctx.moveTo(x + 2, y - 150); ctx.lineTo(x + 40, y - 139); ctx.lineTo(x + 2, y - 128); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#4a2f16"; ctx.beginPath(); ctx.arc(x, y + 60, 24, Math.PI, 0); ctx.fill(); ctx.fillRect(x - 24, y + 34, 48, 26);
    ctx.fillStyle = "#ffe9a3"; for (const dx of [-45, 0, 45]) ctx.fillRect(x + dx - 8, y - 34, 16, 22);
  } else if (lm.kind === "beacon") {
    for (let i = 0; i < 5; i++) { ctx.fillStyle = i % 2 ? "#ffffff" : "#e63946";
      ctx.fillRect(x - 21 + i * 1.6, y - 118 + i * 26, 42 - i * 3.2, 26); }
    ctx.fillStyle = "#333"; ctx.fillRect(x - 26, y - 132, 52, 15);
    const glow = night > 0.3 || lm.id === "beacon";
    ctx.fillStyle = "#ffe45e"; ctx.beginPath(); ctx.arc(x, y - 140, 13, 0, Math.PI * 2); ctx.fill();
    if (glow) { const a = time * 0.0012;
      const grad = ctx.createRadialGradient(x, y - 140, 6, x, y - 140, 210);
      grad.addColorStop(0, "rgba(255,228,94,0.5)"); grad.addColorStop(1, "rgba(255,228,94,0)");
      ctx.fillStyle = grad; ctx.beginPath(); ctx.moveTo(x, y - 140);
      ctx.arc(x, y - 140, 210, a - 0.32, a + 0.32); ctx.closePath(); ctx.fill(); }
  } else if (lm.kind === "volcano") {
    ctx.fillStyle = "#6d6875"; ctx.beginPath(); ctx.moveTo(x - 130, y + 70); ctx.lineTo(x - 34, y - 105);
    ctx.lineTo(x + 34, y - 105); ctx.lineTo(x + 130, y + 70); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#ff6d00"; ctx.beginPath(); ctx.ellipse(x, y - 104, 36, 12, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#ff9100"; ctx.lineWidth = 9; ctx.beginPath();
    ctx.moveTo(x + 8, y - 96); ctx.quadraticCurveTo(x + 44, y - 20, x + 70, y + 66); ctx.stroke();
    ctx.fillStyle = "rgba(255,255,255,0.75)";
    for (let i = 0; i < 4; i++) { ctx.beginPath();
      ctx.arc(x + Math.sin(time * 0.001 + i) * 14, y - 140 - i * 30, 17 + i * 6, 0, Math.PI * 2); ctx.fill(); }
  } else if (lm.kind === "farm") {
    ctx.fillStyle = "#e9c46a"; ctx.fillRect(x - 150, y - 30, 300, 130);
    ctx.strokeStyle = "#c99b3f"; ctx.lineWidth = 5;
    for (let i = 0; i < 7; i++) { ctx.beginPath(); ctx.moveTo(x - 150, y - 12 + i * 18); ctx.lineTo(x + 150, y - 12 + i * 18); ctx.stroke(); }
    drawHouse(ctx, x - 90, y - 80, 86, "#c0392b", "#7a2d20");
    ctx.fillStyle = "#ffffff"; ctx.beginPath(); ctx.ellipse(x + 80, y + 18, 30, 19, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#5d4037"; ctx.beginPath(); ctx.arc(x + 68, y + 12, 9, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(x + 112, y + 8, 13, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#f4a7b9"; ctx.beginPath(); ctx.ellipse(x + 128, y + 58, 22, 15, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(x + 150, y + 50, 10, 0, Math.PI * 2); ctx.fill();
  } else if (lm.kind === "mine") {
    ctx.fillStyle = "#8d99ae"; ctx.beginPath(); ctx.moveTo(x - 95, y + 55); ctx.lineTo(x, y - 85); ctx.lineTo(x + 95, y + 55); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#2b2118"; ctx.beginPath(); ctx.arc(x, y + 55, 34, Math.PI, 0); ctx.fill(); ctx.fillRect(x - 34, y + 22, 68, 33);
    ctx.fillStyle = "#4cc9f0"; ctx.font = "30px Trebuchet MS"; ctx.textAlign = "center"; ctx.fillText("◆", x + 58, y + 40);
    ctx.fillStyle = "#ff5d73"; ctx.fillText("◆", x - 62, y + 52);
  } else if (lm.kind === "shrine") {
    ctx.fillStyle = "#e63946"; ctx.fillRect(x - 62, y - 78, 14, 110); ctx.fillRect(x + 48, y - 78, 14, 110);
    ctx.fillRect(x - 84, y - 96, 168, 17); ctx.fillRect(x - 68, y - 58, 136, 12);
    ctx.fillStyle = "#ffd166"; ctx.font = "40px Trebuchet MS"; ctx.textAlign = "center"; ctx.fillText("♪", x, y + 6);
  } else if (lm.kind === "windmill") {
    ctx.fillStyle = "#f7e8bd"; ctx.beginPath(); ctx.moveTo(x - 34, y + 62); ctx.lineTo(x - 18, y - 72);
    ctx.lineTo(x + 18, y - 72); ctx.lineTo(x + 34, y + 62); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 11; ctx.lineCap = "round";
    for (let i = 0; i < 4; i++) { const a = time * 0.0011 + i * Math.PI / 2;
      ctx.beginPath(); ctx.moveTo(x, y - 78); ctx.lineTo(x + Math.cos(a) * 74, y - 78 + Math.sin(a) * 74); ctx.stroke(); }
  } else if (lm.kind === "bridge") {
    ctx.fillStyle = "#c98a5a"; ctx.fillRect(x - 170, y - 17, 340, 34);
    ctx.fillStyle = "#8a5a2b"; for (let i = 0; i < 9; i++) ctx.fillRect(x - 160 + i * 40, y - 30, 9, 60);
    ctx.fillRect(x - 170, y - 34, 340, 9); ctx.fillRect(x - 170, y + 25, 340, 9);
  } else if (lm.kind === "dive") {
    ctx.strokeStyle = "rgba(255,255,255,0.85)"; ctx.lineWidth = 4;
    for (let i = 0; i < 3; i++) { ctx.beginPath();
      ctx.arc(x, y, 26 + i * 20 + Math.sin(time * 0.004 + i) * 4, 0, Math.PI * 2); ctx.stroke(); }
    ctx.fillStyle = "#ffd166"; ctx.font = "46px Trebuchet MS"; ctx.textAlign = "center"; ctx.fillText("♪", x, y + 14);
  }
}

export function drawLandmarksWithLabels(ctx, cam, view, time, night, player) {
  for (const lm of LANDMARKS) {
    const x = lm.x - cam.x, y = lm.y - cam.y;
    if (x < -260 || y < -280 || x > view.w + 260 || y > view.h + 280) continue;
    drawLandmarkBuilding(ctx, lm, x, y, time, night);
  }
  for (const lm of LANDMARKS) {
    const x = lm.x - cam.x, y = lm.y - cam.y;
    if (x < -200 || y < -240 || x > view.w + 200 || y > view.h + 200) continue;
    const dist = Math.round(Math.hypot(lm.x - player.x, lm.y - player.y) / 4);
    const label = `${lm.icon} ${lm.name} · ${dist} m`;
    ctx.font = "bold 19px Trebuchet MS";
    const w = ctx.measureText(label).width + 24;
    ctx.fillStyle = "rgba(18,32,47,0.88)";
    ctx.beginPath(); ctx.roundRect(x - w / 2, y - 196, w, 32, 9); ctx.fill();
    ctx.strokeStyle = "#ffd166"; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = "#ffffff"; ctx.textAlign = "center"; ctx.fillText(label, x, y - 173);
  }
}

export function drawPerson(ctx, x, y, coat, hat, name, bob, isHero) {
  ctx.fillStyle = "rgba(0,0,0,0.25)"; ctx.beginPath(); ctx.ellipse(x, y + 26, 19, 7, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = coat; ctx.beginPath(); ctx.roundRect(x - 15, y - 8 + bob, 30, 34, 10); ctx.fill();
  ctx.fillStyle = "#f2c49b"; ctx.beginPath(); ctx.arc(x, y - 24 + bob, 15, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = hat; ctx.beginPath(); ctx.arc(x, y - 31 + bob, 16, Math.PI, 0); ctx.fill();
  ctx.fillRect(x - 20, y - 33 + bob, 40, 6);
  ctx.fillStyle = "#263238"; ctx.beginPath(); ctx.arc(x - 5, y - 23 + bob, 2.4, 0, Math.PI * 2);
  ctx.arc(x + 5, y - 23 + bob, 2.4, 0, Math.PI * 2); ctx.fill();
  if (isHero) { ctx.fillStyle = "#8a5a2b"; ctx.fillRect(x + 13, y - 4 + bob, 12, 20);
    ctx.fillStyle = "#f7e8bd"; ctx.font = "17px Trebuchet MS"; ctx.textAlign = "center"; ctx.fillText("▦", x + 19, y + 12 + bob); }
  if (name) {
    ctx.font = "bold 16px Trebuchet MS";
    const w = ctx.measureText(name).width + 18;
    ctx.fillStyle = "rgba(255,248,231,0.94)";
    ctx.beginPath(); ctx.roundRect(x - w / 2, y - 76 + bob, w, 25, 8); ctx.fill();
    ctx.fillStyle = "#263238"; ctx.textAlign = "center"; ctx.fillText(name, x, y - 58 + bob);
  }
}

export function drawPeopleAndVehicles(ctx, cam, view, time, player) {
  for (const v of VEHICLES) {
    const x = v.x - cam.x, y = v.y - cam.y;
    if (x < -160 || y < -200 || x > view.w + 160 || y > view.h + 160) continue;
    if (v.kind === "boat") {
      ctx.fillStyle = "#8a5a2b"; ctx.beginPath(); ctx.moveTo(x - 52, y + 16); ctx.lineTo(x + 52, y + 16);
      ctx.lineTo(x + 34, y + 42); ctx.lineTo(x - 34, y + 42); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = "#5d3a17"; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(x, y + 14); ctx.lineTo(x, y - 78); ctx.stroke();
      ctx.fillStyle = "#ffffff"; ctx.beginPath(); ctx.moveTo(x + 4, y - 76); ctx.lineTo(x + 4, y + 8); ctx.lineTo(x + 48, y + 8); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#ffd166"; ctx.beginPath(); ctx.moveTo(x - 4, y - 64); ctx.lineTo(x - 4, y + 8); ctx.lineTo(x - 38, y + 8); ctx.closePath(); ctx.fill();
    } else if (v.kind === "cart") {
      ctx.fillStyle = "#a9713c"; ctx.fillRect(x - 42, y - 18, 84, 34);
      ctx.fillStyle = "#e63946"; ctx.beginPath(); ctx.arc(x, y - 18, 42, Math.PI, 0); ctx.fill();
      ctx.fillStyle = "#4a2f16";
      for (const dx of [-28, 28]) { ctx.beginPath(); ctx.arc(x + dx, y + 24, 14, 0, Math.PI * 2); ctx.fill(); }
      ctx.fillStyle = "#8a5a2b"; ctx.beginPath(); ctx.ellipse(x + 72, y + 2, 30, 17, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(x + 100, y - 16, 11, 17, 0.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#4a2f16"; ctx.fillRect(x + 52, y + 14, 7, 22); ctx.fillRect(x + 86, y + 14, 7, 22);
    } else {
      ctx.fillStyle = "#e4572e"; ctx.beginPath(); ctx.ellipse(x, y - 92, 46, 56, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#ffd166"; ctx.beginPath(); ctx.ellipse(x, y - 92, 18, 56, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "#5d3a17"; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(x - 26, y - 52); ctx.lineTo(x - 14, y - 8); ctx.moveTo(x + 26, y - 52); ctx.lineTo(x + 14, y - 8); ctx.stroke();
      ctx.fillStyle = "#8a5a2b"; ctx.fillRect(x - 18, y - 10, 36, 26);
    }
    const label = `${v.icon} ${v.name} — press E`;
    ctx.font = "bold 16px Trebuchet MS";
    const w = ctx.measureText(label).width + 20;
    ctx.fillStyle = "rgba(18,32,47,0.88)";
    ctx.beginPath(); ctx.roundRect(x - w / 2, y + 52, w, 27, 8); ctx.fill();
    ctx.fillStyle = "#ffe9a3"; ctx.textAlign = "center"; ctx.fillText(label, x, y + 71);
  }
  PEOPLE.forEach((p, i) => {
    const x = p.x - cam.x, y = p.y - cam.y;
    if (x < -90 || y < -110 || x > view.w + 90 || y > view.h + 90) return;
    const bob = Math.sin(time * 0.004 + i * 1.7) * 2.5;
    drawPerson(ctx, x, y, p.coat, p.hat, `${p.name} · ${p.role}`, bob, false);
    const near = Math.hypot(p.x - player.x, p.y - player.y) < 190;
    if (near) {
      ctx.font = "bold 16px Trebuchet MS";
      const w = ctx.measureText(p.line).width + 22;
      ctx.fillStyle = "#ffffff"; ctx.beginPath(); ctx.roundRect(x - w / 2, y - 118, w, 30, 10); ctx.fill();
      ctx.fillStyle = "#263238"; ctx.textAlign = "center"; ctx.fillText(p.line, x, y - 97);
    }
  });
}

export function drawCollectibles(ctx, cam, view, time) {
  const gemColors = ["#4cc9f0", "#ff5d73", "#b8f26d", "#c77dff"];
  for (const c of COINS) {
    if (c.taken) continue;
    const x = c.x - cam.x, y = c.y - cam.y + Math.sin(time * 0.005 + c.r * 8) * 3;
    if (x < -20 || y < -20 || x > view.w + 20 || y > view.h + 20) continue;
    ctx.fillStyle = "#ffd700"; ctx.beginPath(); ctx.arc(x, y, 9, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#c9930a"; ctx.lineWidth = 3; ctx.stroke();
    ctx.fillStyle = "#8a5a00"; ctx.font = "bold 11px Trebuchet MS"; ctx.textAlign = "center"; ctx.fillText("g", x, y + 4);
  }
  for (const g of GEMS) {
    if (g.taken) continue;
    const x = g.x - cam.x, y = g.y - cam.y + Math.sin(time * 0.004 + g.r * 7) * 4;
    if (x < -20 || y < -20 || x > view.w + 20 || y > view.h + 20) continue;
    ctx.fillStyle = gemColors[g.hue];
    ctx.beginPath(); ctx.moveTo(x, y - 14); ctx.lineTo(x + 11, y); ctx.lineTo(x, y + 14); ctx.lineTo(x - 11, y); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 2; ctx.stroke();
  }
}

export function drawSkyTintWeatherAndVignette(ctx, view, night, raining, time, playerScreen) {
  if (night > 0.02) {
    ctx.fillStyle = `rgba(10, 18, 58, ${night * 0.52})`; ctx.fillRect(0, 0, view.w, view.h);
    const lamp = ctx.createRadialGradient(playerScreen.x, playerScreen.y, 30, playerScreen.x, playerScreen.y, 300);
    lamp.addColorStop(0, "rgba(255,214,120,0.42)"); lamp.addColorStop(1, "rgba(255,214,120,0)");
    ctx.fillStyle = lamp; ctx.fillRect(0, 0, view.w, view.h);
    ctx.fillStyle = "#ffffff";
    for (let i = 0; i < 70; i++) {
      const sx = (i * 173) % view.w, sy = (i * 97) % 260;
      ctx.globalAlpha = night * (0.4 + ((i * 37) % 10) / 16);
      ctx.beginPath(); ctx.arc(sx, sy, 2, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
    ctx.fillStyle = "#ffe9a3"; ctx.font = "52px Trebuchet MS"; ctx.textAlign = "left"; ctx.fillText("☾", view.w - 430, 74);
  } else {
    ctx.fillStyle = "#ffd93b"; ctx.font = "56px Trebuchet MS"; ctx.textAlign = "left"; ctx.fillText("☀", view.w - 440, 78);
    ctx.fillStyle = "rgba(255,255,255,0.92)"; ctx.font = "44px Trebuchet MS";
    ctx.fillText("☁", 380 + Math.sin(time * 0.0002) * 30, 66);
    ctx.fillText("☁", 820 + Math.cos(time * 0.00016) * 36, 52);
    ctx.strokeStyle = "#263238"; ctx.lineWidth = 3; ctx.lineCap = "round";
    for (let i = 0; i < 3; i++) {
      const bx = 610 + i * 52 + Math.sin(time * 0.0006 + i) * 40, by = 112 + i * 16;
      ctx.beginPath(); ctx.arc(bx - 11, by, 11, Math.PI * 1.15, Math.PI * 1.9); ctx.stroke();
      ctx.beginPath(); ctx.arc(bx + 11, by, 11, Math.PI * 1.1, Math.PI * 1.85); ctx.stroke();
    }
  }
  if (raining) {
    ctx.strokeStyle = "rgba(190,225,255,0.75)"; ctx.lineWidth = 3; ctx.lineCap = "round";
    for (let i = 0; i < 130; i++) {
      const rx = (i * 211 + time * 0.55) % (view.w + 80) - 40;
      const ry = (i * 149 + time * 1.15) % (view.h + 60) - 30;
      ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx - 9, ry + 26); ctx.stroke();
    }
  }
  const vig = ctx.createRadialGradient(view.w / 2, view.h / 2, view.h * 0.55, view.w / 2, view.h / 2, view.h * 0.95);
  vig.addColorStop(0, "rgba(0,0,0,0)"); vig.addColorStop(1, "rgba(4,20,34,0.28)");
  ctx.fillStyle = vig; ctx.fillRect(0, 0, view.w, view.h);
}

export { WORLD_WIDTH, WORLD_HEIGHT };
