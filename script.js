const canvas = document.getElementById("myCanvas");
const ctx = canvas.getContext("2d");

canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

const size = 40;
const groundHeight = 70;
let groundY = canvas.height - groundHeight;

let x = (canvas.width - size) / 2;
let y = (canvas.height - size) / 2;

let X_Vel = 0;
let Y_Vel = 4.5;
let accel = 0.8;
let friction = 0.88;
let maxSpeed = 6;
let jumpPower = -6.8;
let isGrounded = false;
let isPointerDown = false;
let cubeAngle = 0;
let lastTime = 0;

let gameState = "menu";
let score = 0;
let scoreTimer = 0;
let spawnTimer = 0;
let scrollSpeed = 4;
let bgOffset = 0;
let obstacles = [];

const keys = {};

const defaultScores = [
  { name: "NeonMaster", score: 142 },
  { name: "CubeGod", score: 118 },
  { name: "SpikeJumper", score: 95 },
  { name: "DashPro", score: 74 },
  { name: "PixelRunner", score: 51 }
];

function getLeaderboard() {
  const saved = localStorage.getItem("highstrideLeaderboard");
  if (!saved) {
    localStorage.setItem("highstrideLeaderboard", JSON.stringify(defaultScores));
    return defaultScores;
  }
  return JSON.parse(saved);
}

function saveScore(newScore) {
  if (newScore <= 0) return;
  const board = getLeaderboard();
  board.push({ name: "You", score: newScore });
  board.sort((a, b) => b.score - a.score);
  localStorage.setItem("highstrideLeaderboard", JSON.stringify(board.slice(0, 8)));
}

function renderLeaderboard() {
  const list = document.getElementById("leaderboardList");
  if (!list) return;
  const board = getLeaderboard();
  list.innerHTML = "";
  board.forEach((entry, idx) => {
    const li = document.createElement("li");
    li.innerHTML = `<span>#${idx + 1} ${entry.name}</span><span>${entry.score}</span>`;
    list.appendChild(li);
  });
}

let mainMenu;
let leaderboardMenu;
let gameOverMenu;
let hud;
let scoreVal;
let finalScore;

function startGame() {
  x = canvas.width * 0.25;
  y = groundY - size - 120;
  X_Vel = 0;
  Y_Vel = 4.5;
  cubeAngle = 0;
  isGrounded = false;
  isPointerDown = false;
  score = 0;
  scoreTimer = 0;
  spawnTimer = 1400;
  obstacles = [];
  if (scoreVal) scoreVal.textContent = "0";
  gameState = "playing";
  if (mainMenu) mainMenu.classList.add("hidden");
  if (leaderboardMenu) leaderboardMenu.classList.add("hidden");
  if (gameOverMenu) gameOverMenu.classList.add("hidden");
  if (hud) hud.classList.remove("hidden");
}

function endGame() {
  gameState = "gameover";
  isPointerDown = false;
  saveScore(score);
  if (finalScore) finalScore.textContent = score;
  if (hud) hud.classList.add("hidden");
  if (gameOverMenu) gameOverMenu.classList.remove("hidden");
}

window.addEventListener("DOMContentLoaded", () => {
  mainMenu = document.getElementById("mainMenu");
  leaderboardMenu = document.getElementById("leaderboardMenu");
  gameOverMenu = document.getElementById("gameOverMenu");
  hud = document.getElementById("hud");
  scoreVal = document.getElementById("scoreVal");
  finalScore = document.getElementById("finalScore");

  const playBtn = document.getElementById("playBtn");
  const retryBtn = document.getElementById("retryBtn");
  const leaderboardBtn = document.getElementById("leaderboardBtn");
  const backBtn = document.getElementById("backBtn");
  const menuBtn = document.getElementById("menuBtn");

  if (playBtn) playBtn.addEventListener("click", startGame);
  if (retryBtn) retryBtn.addEventListener("click", startGame);
  if (leaderboardBtn) {
    leaderboardBtn.addEventListener("click", () => {
      renderLeaderboard();
      if (mainMenu) mainMenu.classList.add("hidden");
      if (leaderboardMenu) leaderboardMenu.classList.remove("hidden");
    });
  }
  if (backBtn) {
    backBtn.addEventListener("click", () => {
      if (leaderboardMenu) leaderboardMenu.classList.add("hidden");
      if (mainMenu) mainMenu.classList.remove("hidden");
    });
  }
  if (menuBtn) {
    menuBtn.addEventListener("click", () => {
      if (gameOverMenu) gameOverMenu.classList.add("hidden");
      if (mainMenu) mainMenu.classList.remove("hidden");
      gameState = "menu";
    });
  }
});

window.addEventListener("resize", () => {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  groundY = canvas.height - groundHeight;
});

window.addEventListener("keydown", (e) => {
  keys[e.key.toLowerCase()] = true;
});

window.addEventListener("keyup", (e) => {
  keys[e.key.toLowerCase()] = false;
});

canvas.addEventListener("pointerdown", () => {
  if (gameState === "playing") {
    isPointerDown = true;
    if (isGrounded) {
      Y_Vel = jumpPower;
      isGrounded = false;
    }
  }
});

window.addEventListener("pointerup", () => {
  isPointerDown = false;
});

function spawnObstacle() {
  const startX = canvas.width + 60;
  const pick = Math.floor(Math.random() * 4);

  if (pick === 0) {
    obstacles.push({
      type: "doubleSpike",
      x: startX,
      y: groundY - 36,
      w: 72,
      h: 36
    });
  } else if (pick === 1) {
    obstacles.push({
      type: "staircase",
      x: startX,
      w: 448,
      pillars: [
        { ox: 0, w: 48, h: 68 },
        { ox: 200, w: 48, h: 136 },
        { ox: 400, w: 48, h: 204 }
      ]
    });
  } else if (pick === 2) {
    obstacles.push({
      type: "spikeBlock",
      x: startX,
      y: groundY - 210,
      w: 76,
      h: 76,
      spikeLen: 30
    });
  } else {
    obstacles.push({
      type: "singleSpike",
      x: startX,
      y: groundY - 38,
      w: 38,
      h: 38
    });
  }
}

function drawBackground() {
  const grad = ctx.createLinearGradient(0, 0, 0, canvas.height);
  grad.addColorStop(0, "#240b63");
  grad.addColorStop(1, "#4519a8");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.strokeStyle = "rgba(180, 120, 255, 0.14)";
  ctx.lineWidth = 3;
  const tile = 160;
  const shift = -(bgOffset % tile);
  for (let gx = shift - tile; gx < canvas.width + tile; gx += tile) {
    ctx.strokeRect(gx + 12, 40, 120, 120);
    ctx.strokeRect(gx + 24, 190, 96, 96);
    ctx.strokeRect(gx + 10, 320, 140, 140);
  }
}

function drawSpikeTriangle(x1, y1, x2, y2, x3, y3) {
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.lineTo(x3, y3);
  ctx.closePath();

  const grad = ctx.createLinearGradient(x1, y1, x3, y3);
  grad.addColorStop(0, "#000000");
  grad.addColorStop(1, "#1e083b");
  ctx.fillStyle = grad;
  ctx.fill();

  ctx.lineWidth = 2.5;
  ctx.strokeStyle = "#ffffff";
  ctx.stroke();
}

function drawPillarRect(px, py, pw, ph, hasOrb) {
  const grad = ctx.createLinearGradient(px, py, px, py + ph);
  grad.addColorStop(0, "#090414");
  grad.addColorStop(1, "#321469");
  ctx.fillStyle = grad;
  ctx.fillRect(px, py, pw, ph);

  ctx.strokeStyle = "rgba(180, 130, 255, 0.5)";
  ctx.lineWidth = 1.5;
  for (let gy = py + 20; gy < py + ph; gy += 20) {
    ctx.beginPath();
    ctx.moveTo(px, gy);
    ctx.lineTo(px + pw, gy);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(px + pw / 2, py);
  ctx.lineTo(px + pw / 2, py + ph);
  ctx.stroke();

  ctx.strokeStyle = "#ffffff";
  ctx.lineWidth = 2.5;
  ctx.strokeRect(px, py, pw, ph);

  if (hasOrb) {
    ctx.strokeStyle = "#111111";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(px + pw / 2, py);
    ctx.lineTo(px + pw / 2, py - 38);
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(px + pw / 2, py - 46, 13, 0, Math.PI * 2);
    ctx.fillStyle = "#b8ff9e";
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = "#ffffff";
    ctx.stroke();
  }
}

function drawObstacle(ob) {
  if (ob.type === "singleSpike") {
    drawSpikeTriangle(ob.x, ob.y + ob.h, ob.x + ob.w / 2, ob.y, ob.x + ob.w, ob.y + ob.h);
  } else if (ob.type === "doubleSpike") {
    drawSpikeTriangle(ob.x, ob.y + ob.h, ob.x + ob.w * 0.25, ob.y, ob.x + ob.w * 0.5, ob.y + ob.h);
    drawSpikeTriangle(ob.x + ob.w * 0.5, ob.y + ob.h, ob.x + ob.w * 0.75, ob.y, ob.x + ob.w, ob.y + ob.h);
  } else if (ob.type === "staircase") {
    ob.pillars.forEach((p, idx) => {
      drawPillarRect(ob.x + p.ox, groundY - p.h, p.w, p.h, idx === ob.pillars.length - 1);
    });
  } else if (ob.type === "spikeBlock") {
    const s = ob.spikeLen;
    const half = ob.w / 2;

    drawSpikeTriangle(ob.x, ob.y, ob.x + half / 2, ob.y - s, ob.x + half, ob.y);
    drawSpikeTriangle(ob.x + half, ob.y, ob.x + half * 1.5, ob.y - s, ob.x + ob.w, ob.y);

    drawSpikeTriangle(ob.x, ob.y + ob.h, ob.x + half / 2, ob.y + ob.h + s, ob.x + half, ob.y + ob.h);
    drawSpikeTriangle(ob.x + half, ob.y + ob.h, ob.x + half * 1.5, ob.y + ob.h + s, ob.x + ob.w, ob.y + ob.h);

    drawSpikeTriangle(ob.x, ob.y, ob.x - s, ob.y + half / 2, ob.x, ob.y + half);
    drawSpikeTriangle(ob.x, ob.y + half, ob.x - s, ob.y + half * 1.5, ob.x, ob.y + ob.h);

    drawSpikeTriangle(ob.x + ob.w, ob.y, ob.x + ob.w + s, ob.y + half / 2, ob.x + ob.w, ob.y + half);
    drawSpikeTriangle(ob.x + ob.w, ob.y + half, ob.x + ob.w + s, ob.y + half * 1.5, ob.x + ob.w, ob.y + ob.h);

    ctx.fillStyle = "#082917";
    ctx.fillRect(ob.x, ob.y, ob.w, ob.h);

    ctx.strokeStyle = "#18c964";
    ctx.lineWidth = 2;
    const step = ob.w / 4;
    for (let i = 1; i < 4; i++) {
      ctx.beginPath();
      ctx.moveTo(ob.x + i * step, ob.y);
      ctx.lineTo(ob.x + i * step, ob.y + ob.h);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(ob.x, ob.y + i * step);
      ctx.lineTo(ob.x + ob.w, ob.y + i * step);
      ctx.stroke();
    }

    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 3;
    ctx.strokeRect(ob.x, ob.y, ob.w, ob.h);
  }
}

function rectsOverlap(ax, ay, aw, ah, bx, by, bw, bh) {
  return ax < bx + bw && ax + aw > bx && ay < by + bh && ay + ah > by;
}

function animate(currentTime) {
  if (!lastTime) lastTime = currentTime;
  const deltaTime = Math.min(currentTime - lastTime, 50);
  lastTime = currentTime;

  drawBackground();

  if (gameState === "playing") {
    bgOffset += scrollSpeed * 0.5;

    scoreTimer += deltaTime;
    if (scoreTimer >= 1500) {
      scoreTimer -= 1500;
      score += 1;
      if (scoreVal) scoreVal.textContent = score;
    }

    spawnTimer -= deltaTime;
    if (spawnTimer <= 0) {
      spawnObstacle();
      spawnTimer = 4200 + Math.random() * 1400;
    }

    if (keys["a"] || keys["arrowleft"]) {
      X_Vel -= accel;
    }
    if (keys["d"] || keys["arrowright"]) {
      X_Vel += accel;
    }

    X_Vel *= friction;
    if (X_Vel > maxSpeed) X_Vel = maxSpeed;
    if (X_Vel < -maxSpeed) X_Vel = -maxSpeed;
    if (Math.abs(X_Vel) < 0.05) X_Vel = 0;

    x += X_Vel;
    if (x < 0) x = 0;
    if (x + size > canvas.width) x = canvas.width - size;

    if ((keys["w"] || keys["arrowup"] || keys[" "] || isPointerDown) && isGrounded) {
      Y_Vel = jumpPower;
      isGrounded = false;
    }

    Y_Vel += 0.01 * deltaTime;
    y += Y_Vel;

    isGrounded = false;
    if (y + size >= groundY) {
      y = groundY - size;
      Y_Vel = 0;
      isGrounded = true;
    }

    const blueOffset = 12;
    const blueSize = size - 24;

    for (let i = obstacles.length - 1; i >= 0; i--) {
      const ob = obstacles[i];
      ob.x -= scrollSpeed;

      if (ob.type === "staircase") {
        for (let j = 0; j < ob.pillars.length; j++) {
          const p = ob.pillars[j];
          const px = ob.x + p.ox;
          const py = groundY - p.h;
          if (rectsOverlap(x, y, size, size, px, py, p.w, p.h)) {
            if (y + size - Y_Vel <= py + 18 && Y_Vel >= 0) {
              y = py - size;
              Y_Vel = 0;
              isGrounded = true;
            } else if (rectsOverlap(x + blueOffset, y + blueOffset, blueSize, blueSize, px, py, p.w, p.h)) {
              endGame();
            }
          }
        }
      } else if (ob.type === "singleSpike" || ob.type === "doubleSpike") {
        if (rectsOverlap(x, y, size, size, ob.x, ob.y, ob.w, ob.h)) {
          endGame();
        }
      } else if (ob.type === "spikeBlock") {
        const s = ob.spikeLen;
        const bx = x + blueOffset;
        const by = y + blueOffset;
        const hitCore = rectsOverlap(bx, by, blueSize, blueSize, ob.x, ob.y, ob.w, ob.h);
        const hitTopSpikes = rectsOverlap(x, y, size, size, ob.x, ob.y - s, ob.w, s);
        const hitBottomSpikes = rectsOverlap(x, y, size, size, ob.x, ob.y + ob.h, ob.w, s);
        const hitLeftSpikes = rectsOverlap(x, y, size, size, ob.x - s, ob.y, s, ob.h);
        const hitRightSpikes = rectsOverlap(x, y, size, size, ob.x + ob.w, ob.y, s, ob.h);
        if (hitCore || hitTopSpikes || hitBottomSpikes || hitLeftSpikes || hitRightSpikes) {
          endGame();
        }
      }

      if (ob.x + ob.w + 80 < 0) {
        obstacles.splice(i, 1);
      }
    }

    if (isGrounded) {
      cubeAngle = Math.round(cubeAngle / (Math.PI / 2)) * (Math.PI / 2);
    } else {
      cubeAngle += 0.008 * deltaTime;
    }
  }

  ctx.fillStyle = "#160740";
  ctx.fillRect(0, groundY, canvas.width, groundHeight);
  ctx.strokeStyle = "#8a5cff";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, groundY);
  ctx.lineTo(canvas.width, groundY);
  ctx.stroke();

  obstacles.forEach(drawObstacle);

  ctx.save();
  ctx.translate(x + size / 2, y + size / 2);
  ctx.rotate(cubeAngle);
  ctx.fillStyle = "#8dff3b";
  ctx.fillRect(-size / 2, -size / 2, size, size);
  ctx.strokeStyle = "#000000";
  ctx.lineWidth = 3;
  ctx.strokeRect(-size / 2, -size / 2, size, size);
  ctx.fillStyle = "#00e5ff";
  ctx.fillRect(-size / 2 + 12, -size / 2 + 12, size - 24, size - 24);
  ctx.restore();

  requestAnimationFrame(animate);
}

requestAnimationFrame(animate);
