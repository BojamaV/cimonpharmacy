
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const scoreText = document.getElementById("score");
const livesText = document.getElementById("lives");
const message = document.getElementById("message");
const startButton = document.getElementById("startButton");

let score = 0;
let lives = 3;
let running = false;
let animation;

let player;
let enemies = [];
let bullets = [];

let direction = 1;

const keys = {
    left: false,
    right: false
};

function createPlayer() {
    player = {
        x: 220,
        y: 510,
        width: 40,
        height: 18
    };
}

function createEnemies() {
    enemies = [];

    for (let row = 0; row < 4; row++) {
        for (let col = 0; col < 8; col++) {
            enemies.push({
                x: 45 + col * 50,
                y: 50 + row * 40,
                width: 22,
                height: 20,
                alive: true
            });
        }
    }
}

function startGame() {
    cancelAnimationFrame(animation);

    score = 0;
    lives = 3;
    bullets = [];
    direction = 1;

    createPlayer();
    createEnemies();

    updateScore();

    message.textContent = "";
    startButton.style.display = "none";

    running = true;
    gameLoop();
}

function updateScore() {
    scoreText.textContent = score;
    livesText.textContent = lives;
}

function drawPlayer() {
    // Pill-shaped player character
    ctx.fillStyle = "#2878bd";

    ctx.beginPath();
    ctx.roundRect(
        player.x,
        player.y,
        player.width,
        player.height,
        9
    );
    ctx.fill();

    // White half of the pill
    ctx.fillStyle = "white";
    ctx.beginPath();
    ctx.roundRect(
        player.x + player.width / 2,
        player.y,
        player.width / 2,
        player.height,
        [0, 9, 9, 0]
    );
    ctx.fill();
}

function drawEnemies() {
    enemies.forEach(enemy => {
        if (!enemy.alive) return;

        ctx.fillStyle = "red";
        ctx.fillRect(
            enemy.x,
            enemy.y,
            enemy.width,
            enemy.height
        );
    });
}

function drawBullets() {
    ctx.fillStyle = "#2878bd";

    bullets.forEach(bullet => {
        ctx.fillRect(bullet.x, bullet.y, 4, 12);
    });
}

function movePlayer() {
    if (keys.left) player.x -= 5;
    if (keys.right) player.x += 5;

    player.x = Math.max(
        0,
        Math.min(canvas.width - player.width, player.x)
    );
}

function fireBullet() {
    if (!running) return;

    bullets.push({
        x: player.x + 18,
        y: player.y - 10
    });
}

function moveBullets() {
    bullets.forEach(bullet => {
        bullet.y -= 7;
    });

    bullets = bullets.filter(bullet => bullet.y > 0);
}

function moveEnemies() {
    let hitEdge = false;

    enemies.forEach(enemy => {
        if (!enemy.alive) return;

        enemy.x += direction;

        if (
            enemy.x <= 5 ||
            enemy.x + enemy.width >= canvas.width - 5
        ) {
            hitEdge = true;
        }
    });

    if (hitEdge) {
        direction *= -1;

        enemies.forEach(enemy => {
            if (enemy.alive) enemy.y += 15;
        });
    }
}

function checkCollisions() {
    bullets.forEach(bullet => {
        enemies.forEach(enemy => {
            if (!enemy.alive) return;

            if (
                bullet.x < enemy.x + enemy.width &&
                bullet.x + 4 > enemy.x &&
                bullet.y < enemy.y + enemy.height &&
                bullet.y + 12 > enemy.y
            ) {
                enemy.alive = false;
                bullet.y = -20;
                score += 10;
                updateScore();
            }
        });
    });

    bullets = bullets.filter(bullet => bullet.y > 0);
}

function endGame(title) {
    running = false;

    message.textContent =
        title + " Final score: " + score;

    startButton.textContent = "Play Again";
    startButton.style.display = "inline-block";
}

function checkGame() {
    for (const enemy of enemies) {
        if (enemy.alive && enemy.y + enemy.height >= player.y) {
            endGame("Game over.");
            return;
        }
    }

    if (enemies.every(enemy => !enemy.alive)) {
        endGame("You win!");
    }
}

function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    drawPlayer();
    drawEnemies();
    drawBullets();
}

function gameLoop() {
    if (!running) return;

    movePlayer();
    moveBullets();
    moveEnemies();

    checkCollisions();
    checkGame();

    draw();

    if (running) {
        animation = requestAnimationFrame(gameLoop);
    }
}

document.addEventListener("keydown", event => {
    if (event.key === "ArrowLeft" || event.key.toLowerCase() === "a") {
        keys.left = true;
        event.preventDefault();
    }

    if (event.key === "ArrowRight" || event.key.toLowerCase() === "d") {
        keys.right = true;
        event.preventDefault();
    }

    if (event.code === "Space") {
        event.preventDefault();

        if (!event.repeat) fireBullet();
    }
});

document.addEventListener("keyup", event => {
    if (event.key === "ArrowLeft" || event.key.toLowerCase() === "a") {
        keys.left = false;
    }

    if (event.key === "ArrowRight" || event.key.toLowerCase() === "d") {
        keys.right = false;
    }
});

function holdButton(id, direction) {
    const button = document.getElementById(id);

    button.addEventListener("pointerdown", event => {
        event.preventDefault();
        keys[direction] = true;
        button.setPointerCapture(event.pointerId);
    });

    function stop() {
        keys[direction] = false;
    }

    button.addEventListener("pointerup", stop);
    button.addEventListener("pointercancel", stop);
    button.addEventListener("lostpointercapture", stop);
}

holdButton("leftButton", "left");
holdButton("rightButton", "right");

document.getElementById("fireButton").addEventListener(
    "click",
    fireBullet
);

startButton.addEventListener("click", startGame);

createPlayer();
createEnemies();
draw();
