class LunarLander {
    constructor() {
        this.canvas = document.getElementById('game-canvas');
        this.ctx = this.canvas.getContext('2d');
        this.gameMessage = document.getElementById('game-message');
        this.fuelLevel = document.getElementById('fuel-level');
        this.fuelText = document.getElementById('fuel-text');
        this.altitudeDisplay = document.getElementById('altitude');
        this.velocityDisplay = document.getElementById('velocity');
        this.scoreDisplay = document.getElementById('score');
        this.resetBtn = document.getElementById('reset-btn');
        this.pauseBtn = document.getElementById('pause-btn');
        
        this.width = this.canvas.width;
        this.height = this.canvas.height;
        
        this.gameState = 'playing';
        this.isPaused = false;
        this.score = 0;
        
        this.keys = {};
        this.particles = [];
        
        this.initializeLander();
        this.generateTerrain();
        this.setupEventListeners();
        this.gameLoop();
    }
    
    initializeLander() {
        this.lander = {
            x: this.width / 2,
            y: 100,
            width: 20,
            height: 30,
            vx: 0,
            vy: 0,
            rotation: 0,
            fuel: 100,
            maxFuel: 100,
            thrustPower: 0.1,
            rotationSpeed: 0.02,
            mass: 1
        };
        
        this.gravity = 0.02;
        this.landingVelocityThreshold = 2;
        this.landingAngleThreshold = 0.3;
    }
    
    generateTerrain() {
        this.terrain = [];
        this.landingPads = [];
        
        let y = this.height - 100;
        let variation = 50;
        
        for (let x = 0; x < this.width; x += 10) {
            y += (Math.random() - 0.5) * variation;
            y = Math.max(this.height - 200, Math.min(this.height - 50, y));
            
            if (Math.random() < 0.1 && this.terrain.length > 20) {
                let padWidth = 80;
                let padHeight = y;
                
                for (let i = 0; i < padWidth; i += 10) {
                    this.terrain.push({x: x + i, y: padHeight});
                }
                
                this.landingPads.push({
                    x: x,
                    y: padHeight,
                    width: padWidth,
                    height: 10
                });
                
                x += padWidth;
            } else {
                this.terrain.push({x: x, y: y});
            }
        }
    }
    
    setupEventListeners() {
        document.addEventListener('keydown', (e) => {
            this.keys[e.key] = true;
        });
        
        document.addEventListener('keyup', (e) => {
            this.keys[e.key] = false;
        });
        
        this.resetBtn.addEventListener('click', () => this.resetGame());
        this.pauseBtn.addEventListener('click', () => this.togglePause());
    }
    
    togglePause() {
        this.isPaused = !this.isPaused;
        this.pauseBtn.textContent = this.isPaused ? 'Resume' : 'Pause';
    }
    
    resetGame() {
        this.gameState = 'playing';
        this.isPaused = false;
        this.score = 0;
        this.particles = [];
        this.initializeLander();
        this.generateTerrain();
        this.hideMessage();
        this.pauseBtn.textContent = 'Pause';
    }
    
    handleInput() {
        if (this.keys['r'] || this.keys['R']) {
            this.resetGame();
            return;
        }
        
        if (this.gameState !== 'playing' || this.isPaused) return;
        
        if (this.keys['ArrowUp'] || this.keys['w'] || this.keys['W']) {
            this.thrustMain();
        }
        
        if (this.keys['ArrowLeft'] || this.keys['a'] || this.keys['A']) {
            this.thrustLeft();
        }
        
        if (this.keys['ArrowRight'] || this.keys['d'] || this.keys['D']) {
            this.thrustRight();
        }
    }
    
    thrustMain() {
        if (this.lander.fuel > 0) {
            this.lander.vy -= this.lander.thrustPower * Math.cos(this.lander.rotation);
            this.lander.vx += this.lander.thrustPower * Math.sin(this.lander.rotation);
            this.lander.fuel -= 0.5;
            
            this.createThrustParticles();
        }
    }
    
    thrustLeft() {
        if (this.lander.fuel > 0) {
            this.lander.rotation -= this.lander.rotationSpeed;
            this.lander.fuel -= 0.2;
            
            this.createSideThrustParticles('left');
        }
    }
    
    thrustRight() {
        if (this.lander.fuel > 0) {
            this.lander.rotation += this.lander.rotationSpeed;
            this.lander.fuel -= 0.2;
            
            this.createSideThrustParticles('right');
        }
    }
    
    createThrustParticles() {
        for (let i = 0; i < 5; i++) {
            this.particles.push({
                x: this.lander.x - Math.sin(this.lander.rotation) * 20,
                y: this.lander.y + Math.cos(this.lander.rotation) * 20,
                vx: (Math.random() - 0.5) * 2 - Math.sin(this.lander.rotation) * 3,
                vy: (Math.random() - 0.5) * 2 + Math.cos(this.lander.rotation) * 3,
                life: 20,
                color: Math.random() < 0.5 ? '#ff4400' : '#ffaa00'
            });
        }
    }
    
    createSideThrustParticles(side) {
        for (let i = 0; i < 3; i++) {
            let offsetX = side === 'left' ? -15 : 15;
            this.particles.push({
                x: this.lander.x + offsetX,
                y: this.lander.y - 10,
                vx: (Math.random() - 0.5) * 2 + (side === 'left' ? -2 : 2),
                vy: (Math.random() - 0.5) * 2,
                life: 15,
                color: '#00aaff'
            });
        }
    }
    
    updatePhysics() {
        if (this.gameState !== 'playing' || this.isPaused) return;
        
        this.lander.vy += this.gravity;
        this.lander.x += this.lander.vx;
        this.lander.y += this.lander.vy;
        
        this.lander.fuel = Math.max(0, this.lander.fuel);
        
        this.updateParticles();
        this.checkCollisions();
        this.updateUI();
    }
    
    updateParticles() {
        this.particles = this.particles.filter(particle => {
            particle.x += particle.vx;
            particle.y += particle.vy;
            particle.life--;
            return particle.life > 0;
        });
    }
    
    checkCollisions() {
        let landerBottom = this.lander.y + this.lander.height / 2;
        let landerLeft = this.lander.x - this.lander.width / 2;
        let landerRight = this.lander.x + this.lander.width / 2;
        
        if (this.lander.y < 0 || this.lander.x < 0 || this.lander.x > this.width) {
            this.crashLander();
            return;
        }
        
        for (let point of this.terrain) {
            if (landerBottom >= point.y && 
                landerLeft <= point.x + 10 && 
                landerRight >= point.x) {
                
                let isOnLandingPad = this.landingPads.some(pad => 
                    this.lander.x >= pad.x && 
                    this.lander.x <= pad.x + pad.width && 
                    Math.abs(landerBottom - pad.y) < 10
                );
                
                if (isOnLandingPad) {
                    this.checkLanding();
                } else {
                    this.crashLander();
                }
                return;
            }
        }
    }
    
    checkLanding() {
        let velocity = Math.sqrt(this.lander.vx * this.lander.vx + this.lander.vy * this.lander.vy);
        let angle = Math.abs(this.lander.rotation);
        
        if (velocity <= this.landingVelocityThreshold && angle <= this.landingAngleThreshold) {
            this.landSuccessfully();
        } else {
            this.crashLander();
        }
    }
    
    landSuccessfully() {
        this.gameState = 'won';
        this.lander.vx = 0;
        this.lander.vy = 0;
        
        let bonus = Math.floor(this.lander.fuel * 10);
        this.score += 1000 + bonus;
        
        this.showMessage(`Successful Landing!\nBonus: ${bonus} points\nPress R to restart`, 'success');
    }
    
    crashLander() {
        this.gameState = 'crashed';
        this.lander.vx = 0;
        this.lander.vy = 0;
        
        for (let i = 0; i < 20; i++) {
            this.particles.push({
                x: this.lander.x,
                y: this.lander.y,
                vx: (Math.random() - 0.5) * 8,
                vy: (Math.random() - 0.5) * 8,
                life: 30,
                color: '#ff0000'
            });
        }
        
        this.showMessage('Crashed!\nPress R to restart', 'failure');
    }
    
    updateUI() {
        let altitude = Math.max(0, this.height - this.lander.y - 50);
        let velocity = Math.sqrt(this.lander.vx * this.lander.vx + this.lander.vy * this.lander.vy);
        
        this.altitudeDisplay.textContent = `${Math.floor(altitude)} m`;
        this.velocityDisplay.textContent = `${velocity.toFixed(1)} m/s`;
        this.scoreDisplay.textContent = this.score;
        
        let fuelPercentage = (this.lander.fuel / this.lander.maxFuel) * 100;
        this.fuelLevel.style.width = `${fuelPercentage}%`;
        this.fuelText.textContent = `${Math.floor(fuelPercentage)}%`;
    }
    
    showMessage(text, type) {
        this.gameMessage.textContent = text;
        this.gameMessage.className = `game-message ${type}`;
    }
    
    hideMessage() {
        this.gameMessage.className = 'game-message hidden';
    }
    
    render() {
        this.ctx.clearRect(0, 0, this.width, this.height);
        
        this.drawStars();
        this.drawTerrain();
        this.drawLandingPads();
        this.drawLander();
        this.drawParticles();
        this.drawUI();
    }
    
    drawStars() {
        this.ctx.fillStyle = '#ffffff';
        for (let i = 0; i < 50; i++) {
            let x = (i * 157) % this.width;
            let y = (i * 211) % (this.height / 2);
            this.ctx.fillRect(x, y, 1, 1);
        }
    }
    
    drawTerrain() {
        this.ctx.strokeStyle = '#666666';
        this.ctx.fillStyle = '#333333';
        this.ctx.lineWidth = 2;
        
        this.ctx.beginPath();
        this.ctx.moveTo(0, this.height);
        
        for (let point of this.terrain) {
            this.ctx.lineTo(point.x, point.y);
        }
        
        this.ctx.lineTo(this.width, this.height);
        this.ctx.closePath();
        this.ctx.fill();
        this.ctx.stroke();
    }
    
    drawLandingPads() {
        this.ctx.fillStyle = '#00ff00';
        this.ctx.strokeStyle = '#00ff00';
        this.ctx.lineWidth = 3;
        
        for (let pad of this.landingPads) {
            this.ctx.strokeRect(pad.x, pad.y - pad.height, pad.width, pad.height);
            
            this.ctx.fillStyle = '#004400';
            this.ctx.fillRect(pad.x, pad.y - pad.height, pad.width, pad.height);
            this.ctx.fillStyle = '#00ff00';
        }
    }
    
    drawLander() {
        this.ctx.save();
        this.ctx.translate(this.lander.x, this.lander.y);
        this.ctx.rotate(this.lander.rotation);
        
        this.ctx.fillStyle = '#cccccc';
        this.ctx.strokeStyle = '#ffffff';
        this.ctx.lineWidth = 2;
        
        this.ctx.beginPath();
        this.ctx.moveTo(0, -15);
        this.ctx.lineTo(-10, 10);
        this.ctx.lineTo(-5, 15);
        this.ctx.lineTo(5, 15);
        this.ctx.lineTo(10, 10);
        this.ctx.closePath();
        this.ctx.fill();
        this.ctx.stroke();
        
        this.ctx.fillStyle = '#ff0000';
        this.ctx.fillRect(-2, -10, 4, 8);
        
        this.ctx.restore();
    }
    
    drawParticles() {
        for (let particle of this.particles) {
            this.ctx.fillStyle = particle.color;
            this.ctx.globalAlpha = particle.life / 20;
            this.ctx.fillRect(particle.x, particle.y, 2, 2);
            this.ctx.globalAlpha = 1;
        }
    }
    
    drawUI() {
        if (this.isPaused) {
            this.ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
            this.ctx.fillRect(0, 0, this.width, this.height);
            
            this.ctx.fillStyle = '#00ff00';
            this.ctx.font = '48px Courier New';
            this.ctx.textAlign = 'center';
            this.ctx.fillText('PAUSED', this.width / 2, this.height / 2);
        }
    }
    
    gameLoop() {
        this.handleInput();
        this.updatePhysics();
        this.render();
        
        requestAnimationFrame(() => this.gameLoop());
    }
}

document.addEventListener('DOMContentLoaded', () => {
    new LunarLander();
});