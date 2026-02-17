const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const scoreEl = document.getElementById('score');
const healthEl = document.getElementById('health');
const overlay = document.getElementById('overlay');

canvas.width = 800;
canvas.height = 600;

let score = 0;
let health = 100;
let gameActive = false;

// Player Object
const player = {
    x: canvas.width / 2 - 25,
    y: canvas.height - 70,
    w: 50,
    h: 50,
    speed: 7,
    dx: 0
};

let bullets = [];
let enemies = [];

// Controls
document.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') player.dx = -player.speed;
    if (e.key === 'ArrowRight') player.dx = player.speed;
    if (e.key === ' ' && gameActive) shoot();
});

document.addEventListener('keyup', () => player.dx = 0);

function shoot() {
    bullets.push({ x: player.x + player.w / 2 - 2, y: player.y, w: 4, h: 10, speed: 8 });
}

function spawnEnemy() {
    if (!gameActive) return;
    const size = 40;
    enemies.push({
        x: Math.random() * (canvas.width - size),
        y: -size,
        w: size,
        h: size,
        speed: 2 + Math.random() * 3
    });
    setTimeout(spawnEnemy, 1000);
}

function update() {
    if (!gameActive) return;

    // Move Player
    player.x += player.dx;
    if (player.x < 0) player.x = 0;
    if (player.x + player.w > canvas.width) player.x = canvas.width - player.w;

    // Bullets
    bullets.forEach((b, i) => {
        b.y -= b.speed;
        if (b.y < 0) bullets.splice(i, 1);
    });

    // Enemies
    enemies.forEach((en, i) => {
        en.y += en.speed;
        if (en.y > canvas.height) {
            enemies.splice(i, 1);
            health -= 10;
        }

        // Collision detection (Bullet & Enemy)
        bullets.forEach((b, bi) => {
            if (b.x < en.x + en.w && b.x + b.w > en.x && b.y < en.y + en.h) {
                enemies.splice(i, 1);
                bullets.splice(bi, 1);
                score += 10;
            }
        });
    });

    scoreEl.innerText = score;
    healthEl.innerText = health;

    if (health <= 0) endGame();
}

function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Player
    ctx.fillStyle = 'cyan';
    ctx.fillRect(player.x, player.y, player.w, player.h);

    // Bullets
    ctx.fillStyle = 'yellow';
    bullets.forEach(b => ctx.fillRect(b.x, b.y, b.w, b.h));

    // Enemies
    ctx.fillStyle = 'red';
    enemies.forEach(en => ctx.fillRect(en.x, en.y, en.w, en.h));

    requestAnimationFrame(() => {
        update();
        draw();
    });
}

function startGame() {
    score = 0;
    health = 100;
    enemies = [];
    bullets = [];
    gameActive = true;
    overlay.style.display = 'none';
    spawnEnemy();
    draw();
}

function endGame() {
    gameActive = false;
    overlay.style.display = 'block';
    overlay.innerHTML = `<h1>GAME OVER</h1><p>Final Score: ${score}</p><button onclick="location.reload()">Restart</button>`;
}