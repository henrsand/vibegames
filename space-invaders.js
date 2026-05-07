const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const scoreElement = document.getElementById('score');
const livesElement = document.getElementById('lives');
const gameOverElement = document.getElementById('gameOver');
const finalScoreElement = document.getElementById('finalScore');

let gameState = {
    score: 0,
    lives: 3,
    gameRunning: true,
    invaderDirection: 1,
    invaderDropDistance: 40,
    lastInvaderMoveTime: 0,
    invaderMoveSpeed: 500
};

let keys = {};

const player = {
    x: canvas.width / 2 - 25,
    y: canvas.height - 50,
    width: 50,
    height: 30,
    speed: 5
};

let bullets = [];
let invaders = [];
let invaderBullets = [];

function createInvaders() {
    invaders = [];
    const rows = 5;
    const cols = 10;
    const invaderWidth = 40;
    const invaderHeight = 30;
    const spacing = 60;
    const startX = 50;
    const startY = 50;

    for (let row = 0; row < rows; row++) {
        for (let col = 0; col < cols; col++) {
            invaders.push({
                x: startX + col * spacing,
                y: startY + row * spacing,
                width: invaderWidth,
                height: invaderHeight,
                alive: true,
                type: row < 2 ? 'fast' : 'normal'
            });
        }
    }
}

function drawPlayer() {
    ctx.fillStyle = '#00ff00';
    ctx.fillRect(player.x, player.y, player.width, player.height);
    
    // Draw cannon
    ctx.fillRect(player.x + 20, player.y - 10, 10, 15);
}

function drawInvaders() {
    invaders.forEach(invader => {
        if (invader.alive) {
            ctx.fillStyle = invader.type === 'fast' ? '#ff0000' : '#ffffff';
            ctx.fillRect(invader.x, invader.y, invader.width, invader.height);
            
            // Simple invader design
            ctx.fillStyle = '#000000';
            ctx.fillRect(invader.x + 5, invader.y + 5, 8, 8);
            ctx.fillRect(invader.x + 27, invader.y + 5, 8, 8);
            ctx.fillRect(invader.x + 15, invader.y + 15, 10, 5);
        }
    });
}

function drawBullets() {
    ctx.fillStyle = '#ffff00';
    bullets.forEach(bullet => {
        ctx.fillRect(bullet.x, bullet.y, bullet.width, bullet.height);
    });
    
    ctx.fillStyle = '#ff0000';
    invaderBullets.forEach(bullet => {
        ctx.fillRect(bullet.x, bullet.y, bullet.width, bullet.height);
    });
}

function updatePlayer() {
    if (keys['ArrowLeft'] && player.x > 0) {
        player.x -= player.speed;
    }
    if (keys['ArrowRight'] && player.x < canvas.width - player.width) {
        player.x += player.speed;
    }
}

function updateBullets() {
    bullets = bullets.filter(bullet => {
        bullet.y -= bullet.speed;
        return bullet.y > 0;
    });
    
    invaderBullets = invaderBullets.filter(bullet => {
        bullet.y += bullet.speed;
        return bullet.y < canvas.height;
    });
}

function updateInvaders(currentTime) {
    if (currentTime - gameState.lastInvaderMoveTime > gameState.invaderMoveSpeed) {
        let shouldDrop = false;
        
        // Check if any invader hits the edge
        invaders.forEach(invader => {
            if (invader.alive) {
                if ((invader.x <= 0 && gameState.invaderDirection === -1) ||
                    (invader.x >= canvas.width - invader.width && gameState.invaderDirection === 1)) {
                    shouldDrop = true;
                }
            }
        });
        
        if (shouldDrop) {
            gameState.invaderDirection *= -1;
            invaders.forEach(invader => {
                if (invader.alive) {
                    invader.y += gameState.invaderDropDistance;
                }
            });
        } else {
            invaders.forEach(invader => {
                if (invader.alive) {
                    invader.x += gameState.invaderDirection * 20;
                }
            });
        }
        
        // Random invader shooting
        const aliveInvaders = invaders.filter(inv => inv.alive);
        if (aliveInvaders.length > 0 && Math.random() < 0.02) {
            const shooter = aliveInvaders[Math.floor(Math.random() * aliveInvaders.length)];
            invaderBullets.push({
                x: shooter.x + shooter.width / 2,
                y: shooter.y + shooter.height,
                width: 4,
                height: 10,
                speed: 3
            });
        }
        
        gameState.lastInvaderMoveTime = currentTime;
    }
}

function checkCollisions() {
    // Bullet vs Invader collisions
    bullets.forEach((bullet, bulletIndex) => {
        invaders.forEach((invader, invaderIndex) => {
            if (invader.alive && 
                bullet.x < invader.x + invader.width &&
                bullet.x + bullet.width > invader.x &&
                bullet.y < invader.y + invader.height &&
                bullet.y + bullet.height > invader.y) {
                
                invader.alive = false;
                bullets.splice(bulletIndex, 1);
                gameState.score += invader.type === 'fast' ? 20 : 10;
                updateScore();
            }
        });
    });
    
    // Invader bullet vs Player collisions
    invaderBullets.forEach((bullet, bulletIndex) => {
        if (bullet.x < player.x + player.width &&
            bullet.x + bullet.width > player.x &&
            bullet.y < player.y + player.height &&
            bullet.y + bullet.height > player.y) {
            
            invaderBullets.splice(bulletIndex, 1);
            gameState.lives--;
            updateLives();
            
            if (gameState.lives <= 0) {
                endGame();
            }
        }
    });
    
    // Check if invaders reached player
    invaders.forEach(invader => {
        if (invader.alive && invader.y + invader.height >= player.y) {
            endGame();
        }
    });
}

function updateScore() {
    scoreElement.textContent = gameState.score;
    
    // Increase speed as score increases
    if (gameState.score > 0 && gameState.score % 200 === 0) {
        gameState.invaderMoveSpeed = Math.max(100, gameState.invaderMoveSpeed - 50);
    }
}

function updateLives() {
    livesElement.textContent = gameState.lives;
}

function checkWinCondition() {
    const aliveInvaders = invaders.filter(inv => inv.alive);
    if (aliveInvaders.length === 0) {
        // Player wins this wave, create new invaders
        createInvaders();
        gameState.invaderMoveSpeed = Math.max(100, gameState.invaderMoveSpeed - 50);
    }
}

function endGame() {
    gameState.gameRunning = false;
    finalScoreElement.textContent = gameState.score;
    gameOverElement.style.display = 'block';
}

function restartGame() {
    gameState = {
        score: 0,
        lives: 3,
        gameRunning: true,
        invaderDirection: 1,
        invaderDropDistance: 40,
        lastInvaderMoveTime: 0,
        invaderMoveSpeed: 500
    };
    
    bullets = [];
    invaderBullets = [];
    createInvaders();
    
    updateScore();
    updateLives();
    gameOverElement.style.display = 'none';
    
    gameLoop();
}

function gameLoop(currentTime = 0) {
    if (!gameState.gameRunning) return;
    
    // Clear canvas
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // Update game objects
    updatePlayer();
    updateBullets();
    updateInvaders(currentTime);
    checkCollisions();
    checkWinCondition();
    
    // Draw everything
    drawPlayer();
    drawInvaders();
    drawBullets();
    
    requestAnimationFrame(gameLoop);
}

// Event listeners
document.addEventListener('keydown', (e) => {
    keys[e.code] = true;
    
    if (e.code === 'Space') {
        e.preventDefault();
        bullets.push({
            x: player.x + player.width / 2 - 2,
            y: player.y,
            width: 4,
            height: 10,
            speed: 7
        });
    }
});

document.addEventListener('keyup', (e) => {
    keys[e.code] = false;
});

// Initialize game
createInvaders();
updateScore();
updateLives();
gameLoop();