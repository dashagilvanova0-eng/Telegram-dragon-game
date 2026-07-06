// Initialize Telegram Web App
const tg = window.Telegram.WebApp;
tg.expand(); // Expand the app to full mobile screen height

const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

// UI Elements
const flyBtn = document.getElementById('fly-btn');
const gameOverScreen = document.getElementById('game-over-screen');
const finalScoreSpan = document.getElementById('final-score');
const restartBtn = document.getElementById('restart-btn');

// Adjust canvas size dynamically
function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
}
resizeCanvas();

// Game Variables
let score = 0;
let isGameOver = false;
let isHolding = false;

// Player Object (Boy on a Dragon)
const player = {
    x: 100,
    y: 200,
    radius: 20,
    vy: 0, // Vertical velocity
    gravity: 0.4,
    lift: -8, // Jump/Fly strength

    update() {
        // If holding the button, apply lift
        if (isHolding) {
            this.vy = this.lift;
        }

        this.vy += this.gravity;
        this.y += this.vy;

        // Boundaries: Prevent flying off the top of the screen
        if (this.y < this.radius) {
            this.y = this.radius;
            this.vy = 0;
        }
    },

    draw() {
        // In a production game, you would use images (sprites) here.
        // For now, let's use placeholders: a red circle for the dragon and a small green circle for the boy.
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        ctx.fillStyle = '#ff6b81'; // Dragon
        ctx.fill();
        ctx.closePath();

        ctx.beginPath();
        ctx.arc(this.x + 5, this.y - 10, 10, 0, Math.PI * 2);
        ctx.fillStyle = '#2ed573'; // Boy
        ctx.fill();
        ctx.closePath();
    }
};

// Platforms separated by chasms
let platforms = [];
const platformWidth = 150;
const gapWidth = 120;
const platformHeight = 200;

function initPlatforms() {
    platforms = [
        { x: 0, width: canvas.width } // Large starting platform
    ];
    // Pre-generate a few platforms ahead
    for (let i = 0; i < 5; i++) {
        generateNextPlatform();
    }
}

function generateNextPlatform() {
    const lastPlatform = platforms[platforms.length - 1];
    const nextX = lastPlatform.x + lastPlatform.width + gapWidth;
    platforms.push({
        x: nextX,
        width: platformWidth + Math.random() * 100, // Randomized platform widths
        passed: false
    });
}

// Game Logic Update
function update() {
    if (isGameOver) return;

    player.update();

    // World movement (Camera simulation)
    // Moving platforms to the left simulates forward flight
    const speed = 3;
    platforms.forEach(p => {
        p.x -= speed;
    });

    // Remove off-screen platforms and generate new ones
    if (platforms[0].x + platforms[0].width < 0) {
        platforms.shift();
        generateNextPlatform();
    }

    // Collision detection & Landing logic
    const groundY = canvas.height - platformHeight;
    let onPlatform = false;

    platforms.forEach(p => {
        // Check if player is horizontally within the platform boundaries
        if (player.x + player.radius > p.x && player.x - player.radius < p.x + p.width) {
            // Check if player is touching the surface level
            if (player.y + player.radius >= groundY && player.y - player.radius <= groundY + 20) {
                player.y = groundY - player.radius;
                player.vy = 0;
                onPlatform = true;

                // Score points when successfully clearing a chasm
                if (!p.passed && p.x < player.x) {
                    p.passed = true;
                    score++;
                }
            }
        }
    });

    // If player falls below the platform level into the chasm -> Game Over
    if (player.y + player.radius > canvas.height) {
        gameOver();
    }
}

// Render Scene
function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Draw Platforms
    ctx.fillStyle = '#747d8c'; // Ground color
    const groundY = canvas.height - platformHeight;
    platforms.forEach(p => {
        ctx.fillRect(p.x, groundY, p.width, platformHeight);
    });

    // Draw Player
    player.draw();

    // Display Current Score
    ctx.fillStyle = '#000';
    ctx.font = 'bold 24px Arial';
    ctx.fillText(`Score: ${score}`, 20, 40);
}

// Main Game Loop
function gameLoop() {
    update();
    draw();
    requestAnimationFrame(gameLoop);
}

function gameOver() {
    isGameOver = true;
    finalScoreSpan.innerText = score;
    gameOverScreen.classList.remove('hidden');
}

function resetGame() {
    score = 0;
    isGameOver = false;
    player.y = 200;
    player.vy = 0;
    initPlatforms();
    gameOverScreen.classList.add('hidden');
}

// --- CONTROLS ---

// Mobile/Touch Support
flyBtn.addEventListener('touchstart', (e) => {
    e.preventDefault();
    isHolding = true;
});
flyBtn.addEventListener('touchend', () => {
    isHolding = false;
});

// PC/Mouse Support (For testing)
flyBtn.addEventListener('mousedown', () => isHolding = true);
flyBtn.addEventListener('mouseup', () => isHolding = false);

// Restart Button Event
restartBtn.addEventListener('click', resetGame);

// Initialize Game
initPlatforms();
gameLoop();