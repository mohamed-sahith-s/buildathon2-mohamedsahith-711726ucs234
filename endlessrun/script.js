
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const scoreDisplay = document.getElementById("score");
const coinsDisplay = document.getElementById("coins");
const livesDisplay = document.getElementById("lives");
const bestDisplay = document.getElementById("best");

const startScreen = document.getElementById("startScreen");
const gameOverScreen = document.getElementById("gameOverScreen");
const pauseScreen = document.getElementById("pauseScreen");

const W = canvas.width;
const H = canvas.height;
const ground = 365;

// Game state
let running = false;
let paused = false;
let gameOver = false;

let score = 0;
let coins = 0;
let lives = 3;
let speed = 6;
let frame = 0;

let best = Number(localStorage.getItem("runnerBest")) || 0;
bestDisplay.textContent = best;

// Player
const player = {
    x: 100,
    y: ground - 65,
    width: 42,
    height: 65,
    velocityY: 0,
    gravity: 0.8,
    jumpPower: -16,
    jumping: false
};

// Game objects
let obstacles = [];
let coinItems = [];
let particles = [];

let roadOffset = 0;
let cloudOffset = 0;

// Keyboard
let keys = {};

document.addEventListener("keydown", e => {

    keys[e.code] = true;

    if (
        ["Space", "ArrowUp"].includes(e.code)
    ) {
        e.preventDefault();

        if (running && !paused) {
            jump();
        }
    }

    if (e.code === "KeyP") {
        togglePause();
    }

});

document.addEventListener("keyup", e => {
    keys[e.code] = false;
});

// Jump
function jump() {

    if (!player.jumping && running && !paused) {

        player.velocityY = player.jumpPower;
        player.jumping = true;

    }

}

// Player physics
function updatePlayer() {

    player.velocityY += player.gravity;
    player.y += player.velocityY;

    if (player.y + player.height >= ground) {

        player.y = ground - player.height;
        player.velocityY = 0;
        player.jumping = false;

    }

}

// Background
function drawBackground() {

    // Sky
    let gradient = ctx.createLinearGradient(0, 0, 0, H);

    gradient.addColorStop(0, "#101a40");
    gradient.addColorStop(1, "#436a9d");

    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, W, H);

    // Stars
    ctx.fillStyle = "white";

    for (let i = 0; i < 35; i++) {

        let x = (i * 137) % W;
        let y = (i * 53) % 220;

        ctx.fillRect(x, y, 2, 2);

    }

    // Clouds
    cloudOffset = (cloudOffset + speed * 0.15) % (W + 150);

    for (let i = 0; i < 4; i++) {

        let x = i * 280 - cloudOffset;

        ctx.fillStyle = "#c5d9ec";

        ctx.beginPath();
        ctx.arc(x, 100, 22, 0, Math.PI * 2);
        ctx.arc(x + 25, 90, 28, 0, Math.PI * 2);
        ctx.arc(x + 52, 100, 20, 0, Math.PI * 2);
        ctx.fill();

    }

    // Ground
    ctx.fillStyle = "#203d29";
    ctx.fillRect(0, ground, W, H - ground);

    ctx.fillStyle = "#7a5638";
    ctx.fillRect(0, ground, W, 10);

    // Road markings
    roadOffset = (roadOffset + speed) % 90;

    ctx.fillStyle = "#d7e2ec";

    for (let x = -90; x < W; x += 90) {

        ctx.fillRect(x + roadOffset, 405, 45, 5);

    }

}

// Player drawing
function drawPlayer() {

    const bob = player.jumping ? 0 : Math.sin(frame * 0.3) * 2;

    let x = player.x;
    let y = player.y + bob;

    // Shadow
    ctx.fillStyle = "rgba(0,0,0,0.3)";
    ctx.beginPath();
    ctx.ellipse(x + 22, ground + 5, 28, 7, 0, 0, Math.PI * 2);
    ctx.fill();

    // Legs
    ctx.fillStyle = "#172a58";

    ctx.fillRect(x + 7, y + 45, 12, 20);
    ctx.fillRect(x + 25, y + 45, 12, 20);

    // Body
    ctx.fillStyle = "#00eaff";
    ctx.fillRect(x + 5, y + 20, 34, 30);

    // Head
    ctx.fillStyle = "#ffd0a1";
    ctx.beginPath();
    ctx.arc(x + 22, y + 12, 13, 0, Math.PI * 2);
    ctx.fill();

    // Hair
    ctx.fillStyle = "#25202a";
    ctx.fillRect(x + 10, y, 25, 7);

    // Eye
    ctx.fillStyle = "#111";
    ctx.fillRect(x + 28, y + 10, 3, 3);

}

// Obstacle creation
function spawnObstacle() {

    const type = Math.random() > 0.5 ? "box" : "spike";

    obstacles.push({

        x: W + 20,
        y: ground - 45,
        width: type === "box" ? 40 : 45,
        height: 45,
        type: type

    });

}

// Draw obstacles
function drawObstacles() {

    obstacles.forEach(ob => {

        if (ob.type === "box") {

            ctx.fillStyle = "#ff4747";
            ctx.fillRect(ob.x, ob.y, ob.width, ob.height);

            ctx.fillStyle = "#ffb347";
            ctx.fillRect(ob.x + 5, ob.y + 5, 30, 8);

        } else {

            ctx.fillStyle = "#ffcc00";

            ctx.beginPath();
            ctx.moveTo(ob.x, ground);
            ctx.lineTo(ob.x + 22, ground - 48);
            ctx.lineTo(ob.x + 45, ground);
            ctx.fill();

        }

    });

}

// Coin creation
function spawnCoin() {

    coinItems.push({

        x: W + 20,
        y: ground - 100 - Math.random() * 80,
        radius: 12

    });

}

// Draw coins
function drawCoins() {

    coinItems.forEach(coin => {

        ctx.fillStyle = "#ffd700";

        ctx.beginPath();
        ctx.arc(coin.x, coin.y, coin.radius, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = "#fff5a5";

        ctx.beginPath();
        ctx.arc(coin.x - 4, coin.y - 4, 4, 0, Math.PI * 2);
        ctx.fill();

    });

}

// Collision detection
function checkCollision(a, b) {

    return (
        a.x + 8 < b.x + b.width - 5 &&
        a.x + a.width - 8 > b.x + 5 &&
        a.y + 5 < b.y + b.height &&
        a.y + a.height > b.y
    );

}

// Particles
function createParticles(x, y) {

    for (let i = 0; i < 8; i++) {

        particles.push({

            x: x,
            y: y,
            vx: (Math.random() - 0.5) * 6,
            vy: (Math.random() - 0.5) * 6,
            life: 25

        });

    }

}

function drawParticles() {

    particles.forEach(p => {

        ctx.fillStyle = "#ffd700";
        ctx.fillRect(p.x, p.y, 5, 5);

        p.x += p.vx;
        p.y += p.vy;
        p.life--;

    });

    particles = particles.filter(p => p.life > 0);

}

// Update game
function update() {

    if (!running || paused || gameOver) return;

    frame++;

    updatePlayer();

    // Difficulty
    speed = 6 + Math.floor(score / 200);

    // Spawn obstacles
    if (frame % Math.max(40, 95 - Math.floor(score / 50)) === 0) {
        spawnObstacle();
    }

    // Spawn coins
    if (frame % 100 === 0) {
        spawnCoin();
    }

    // Move obstacles
    obstacles.forEach(ob => {

        ob.x -= speed;

        if (checkCollision(player, ob)) {

            lives--;
            createParticles(player.x + 20, player.y + 20);

            ob.x = -200;

            if (lives <= 0) {
                endGame();
            }

        }

    });

    // Remove obstacles
    obstacles = obstacles.filter(ob => ob.x > -100);

    // Move coins
    coinItems.forEach(coin => {

        coin.x -= speed;

        const dx = player.x + player.width / 2 - coin.x;
        const dy = player.y + player.height / 2 - coin.y;

        if (Math.sqrt(dx * dx + dy * dy) < 32) {

            coins++;
            coin.x = -100;
            createParticles(coin.x, coin.y);

        }

    });

    coinItems = coinItems.filter(coin => coin.x > -50);

    // Score
    score++;

    scoreDisplay.textContent = score;
    coinsDisplay.textContent = coins;
    livesDisplay.textContent = "❤️".repeat(lives);

    drawParticles();

}

// Draw game
function draw() {

    drawBackground();

    drawCoins();

    drawObstacles();

    drawPlayer();

    drawParticles();

}

// Game loop
function gameLoop() {

    update();
    draw();

    requestAnimationFrame(gameLoop);

}

// Start game
function startGame() {

    score = 0;
    coins = 0;
    lives = 3;
    speed = 6;
    frame = 0;

    obstacles = [];
    coinItems = [];
    particles = [];

    player.y = ground - player.height;
    player.velocityY = 0;
    player.jumping = false;

    running = true;
    paused = false;
    gameOver = false;

    scoreDisplay.textContent = 0;
    coinsDisplay.textContent = 0;
    livesDisplay.textContent = "❤️❤️❤️";

    startScreen.classList.add("hidden");
    gameOverScreen.classList.add("hidden");
    pauseScreen.classList.add("hidden");

}

// End game
function endGame() {

    running = false;
    gameOver = true;

    if (score > best) {

        best = score;

        localStorage.setItem("runnerBest", best);

        bestDisplay.textContent = best;

    }

    document.getElementById("finalScore").textContent = score;

    gameOverScreen.classList.remove("hidden");

}

// Pause
function togglePause() {

    if (!running || gameOver) return;

    paused = !paused;

    pauseScreen.classList.toggle("hidden", !paused);

}

// Buttons
document.getElementById("startBtn").addEventListener("click", startGame);

document.getElementById("restartBtn").addEventListener("click", startGame);

document.getElementById("pauseBtn").addEventListener("click", togglePause);

document.getElementById("resumeBtn").addEventListener("click", togglePause);

document.getElementById("jumpBtn").addEventListener("click", jump);

// Mobile touch support
document.getElementById("jumpBtn").addEventListener("touchstart", e => {
    e.preventDefault();
    jump();
}, { passive: false });

// Start animation
gameLoop();
