// Configuração inicial do jogo
const game = {
    canvas: null,
    ctx: null,
    width: 0,
    height: 0,
    player: null,
    enemies: [],
    bullets: [],
    particles: [],
    score: 0,
    lives: 3,
    gameOver: false,
    gameStarted: false,
    lastTime: 0,
    enemySpawnTimer: 0,
    enemySpawnInterval: 1500,
    backgroundStars: [],
    sounds: {},
    keys: {}
};

// Classes do jogo
class Player {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.width = 50;
        this.height = 60;
        this.speed = 5;
        this.color = '#00ff00';
        this.shootCooldown = 0;
        this.invincible = false;
        this.invincibleTime = 0;
    }

    update(deltaTime) {
        // Movimento do jogador
        if (game.keys['ArrowLeft'] && this.x > 0) {
            this.x -= this.speed;
        }
        if (game.keys['ArrowRight'] && this.x < game.width - this.width) {
            this.x += this.speed;
        }
        if (game.keys['ArrowUp'] && this.y > 0) {
            this.y -= this.speed;
        }
        if (game.keys['ArrowDown'] && this.y < game.height - this.height) {
            this.y += this.speed;
        }

        // Atirar
        if (game.keys[' '] && this.shootCooldown <= 0) {
            this.shoot();
            this.shootCooldown = 250; // Tempo de recarga em ms
            playSound('shoot');
        }

        // Atualizar cooldown de tiro
        if (this.shootCooldown > 0) {
            this.shootCooldown -= deltaTime;
        }

        // Atualizar tempo de invencibilidade
        if (this.invincible) {
            this.invincibleTime -= deltaTime;
            if (this.invincibleTime <= 0) {
                this.invincible = false;
            }
        }
    }

    draw() {
        // Não desenhar se estiver invencível e for um frame de piscar
        if (this.invincible && Math.floor(Date.now() / 100) % 2 === 0) {
            return;
        }

        game.ctx.save();
        game.ctx.fillStyle = this.color;
        
        // Desenhar nave triangular
        game.ctx.beginPath();
        game.ctx.moveTo(this.x + this.width / 2, this.y);
        game.ctx.lineTo(this.x, this.y + this.height);
        game.ctx.lineTo(this.x + this.width, this.y + this.height);
        game.ctx.closePath();
        game.ctx.fill();
        
        // Desenhar cabine
        game.ctx.fillStyle = '#00ccff';
        game.ctx.beginPath();
        game.ctx.arc(this.x + this.width / 2, this.y + this.height / 2, 10, 0, Math.PI * 2);
        game.ctx.fill();
        
        // Desenhar propulsores
        game.ctx.fillStyle = '#ff6600';
        game.ctx.beginPath();
        game.ctx.moveTo(this.x + 10, this.y + this.height);
        game.ctx.lineTo(this.x + 20, this.y + this.height + 15);
        game.ctx.lineTo(this.x + 30, this.y + this.height);
        game.ctx.closePath();
        game.ctx.fill();
        
        game.ctx.restore();
    }

    shoot() {
        const bullet = new Bullet(
            this.x + this.width / 2 - 2.5,
            this.y,
            5,
            15,
            '#00ffff',
            -10
        );
        game.bullets.push(bullet);
    }

    hit() {
        if (!this.invincible) {
            game.lives--;
            playSound('playerHit');
            createExplosion(this.x + this.width / 2, this.y + this.height / 2, 20, '#00ff00');
            
            if (game.lives <= 0) {
                game.gameOver = true;
                playSound('gameOver');
                document.getElementById('game-over-screen').style.display = 'flex';
                document.getElementById('final-score').textContent = game.score;
            } else {
                this.invincible = true;
                this.invincibleTime = 2000; // 2 segundos de invencibilidade
            }
        }
    }
}

class Enemy {
    constructor(x, y, width, height, color, speed, health, scoreValue) {
        this.x = x;
        this.y = y;
        this.width = width;
        this.height = height;
        this.color = color;
        this.speed = speed;
        this.health = health;
        this.scoreValue = scoreValue;
        this.shootCooldown = Math.random() * 3000 + 1000;
    }

    update(deltaTime) {
        this.y += this.speed;
        
        // Atirar aleatoriamente
        this.shootCooldown -= deltaTime;
        if (this.shootCooldown <= 0) {
            this.shoot();
            this.shootCooldown = Math.random() * 3000 + 1000;
        }
        
        // Remover inimigo se sair da tela
        return this.y > game.height;
    }

    draw() {
        game.ctx.save();
        game.ctx.fillStyle = this.color;
        
        // Corpo da nave inimiga
        game.ctx.beginPath();
        game.ctx.moveTo(this.x + this.width / 2, this.y + this.height);
        game.ctx.lineTo(this.x, this.y);
        game.ctx.lineTo(this.x + this.width, this.y);
        game.ctx.closePath();
        game.ctx.fill();
        
        // Detalhes da nave
        game.ctx.fillStyle = '#ff0000';
        game.ctx.beginPath();
        game.ctx.arc(this.x + this.width / 2, this.y + this.height / 3, 8, 0, Math.PI * 2);
        game.ctx.fill();
        
        game.ctx.restore();
    }

    shoot() {
        const bullet = new Bullet(
            this.x + this.width / 2 - 2.5,
            this.y + this.height,
            5,
            15,
            '#ff0000',
            5
        );
        game.bullets.push(bullet);
        playSound('enemyShoot');
    }

    hit() {
        this.health--;
        if (this.health <= 0) {
            playSound('enemyDestroyed');
            game.score += this.scoreValue;
            document.getElementById('score').textContent = game.score;
            createExplosion(this.x + this.width / 2, this.y + this.height / 2, 15, this.color);
            return true;
        }
        return false;
    }
}

class Bullet {
    constructor(x, y, width, height, color, speed) {
        this.x = x;
        this.y = y;
        this.width = width;
        this.height = height;
        this.color = color;
        this.speed = speed;
    }

    update() {
        this.y += this.speed;
        return this.y < 0 || this.y > game.height;
    }

    draw() {
        game.ctx.save();
        game.ctx.fillStyle = this.color;
        game.ctx.fillRect(this.x, this.y, this.width, this.height);
        
        // Efeito de brilho
        game.ctx.shadowColor = this.color;
        game.ctx.shadowBlur = 10;
        game.ctx.fillRect(this.x, this.y, this.width, this.height);
        
        game.ctx.restore();
    }
}

class Particle {
    constructor(x, y, size, color, speedX, speedY, life) {
        this.x = x;
        this.y = y;
        this.size = size;
        this.color = color;
        this.speedX = speedX;
        this.speedY = speedY;
        this.life = life;
        this.opacity = 1;
    }

    update(deltaTime) {
        this.x += this.speedX;
        this.y += this.speedY;
        this.life -= deltaTime;
        this.opacity = this.life / 1000;
        return this.life <= 0;
    }

    draw() {
        game.ctx.save();
        game.ctx.globalAlpha = this.opacity;
        game.ctx.fillStyle = this.color;
        game.ctx.beginPath();
        game.ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        game.ctx.fill();
        game.ctx.restore();
    }
}

class Star {
    constructor(x, y, size, speed) {
        this.x = x;
        this.y = y;
        this.size = size;
        this.speed = speed;
        this.brightness = Math.random() * 0.5 + 0.5;
    }

    update() {
        this.y += this.speed;
        if (this.y > game.height) {
            this.y = 0;
            this.x = Math.random() * game.width;
        }
    }

    draw() {
        game.ctx.save();
        game.ctx.fillStyle = `rgba(255, 255, 255, ${this.brightness})`;
        game.ctx.beginPath();
        game.ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        game.ctx.fill();
        game.ctx.restore();
    }
}

// Funções auxiliares
function createExplosion(x, y, particleCount, color) {
    for (let i = 0; i < particleCount; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = Math.random() * 3 + 1;
        const size = Math.random() * 3 + 1;
        const life = Math.random() * 500 + 500;
        
        game.particles.push(
            new Particle(
                x,
                y,
                size,
                color,
                Math.cos(angle) * speed,
                Math.sin(angle) * speed,
                life
            )
        );
    }
}

function createStars() {
    for (let i = 0; i < 100; i++) {
        game.backgroundStars.push(
            new Star(
                Math.random() * game.width,
                Math.random() * game.height,
                Math.random() * 2 + 0.5,
                Math.random() * 0.5 + 0.1
            )
        );
    }
}

function spawnEnemy() {
    const types = [
        {
            width: 40,
            height: 40,
            color: '#ff0000',
            speed: 2,
            health: 1,
            scoreValue: 10
        },
        {
            width: 60,
            height: 50,
            color: '#ff6600',
            speed: 1.5,
            health: 2,
            scoreValue: 20
        },
        {
            width: 80,
            height: 70,
            color: '#ff00ff',
            speed: 1,
            health: 3,
            scoreValue: 30
        }
    ];
    
    const type = types[Math.floor(Math.random() * types.length)];
    const x = Math.random() * (game.width - type.width);
    
    game.enemies.push(
        new Enemy(
            x,
            -type.height,
            type.width,
            type.height,
            type.color,
            type.speed,
            type.health,
            type.scoreValue
        )
    );
}

function checkCollisions() {
    // Colisão entre balas do jogador e inimigos
    for (let i = game.bullets.length - 1; i >= 0; i--) {
        const bullet = game.bullets[i];
        
        // Ignorar balas de inimigos (que vão para baixo)
        if (bullet.speed > 0) continue;
        
        for (let j = game.enemies.length - 1; j >= 0; j--) {
            const enemy = game.enemies[j];
            
            if (
                bullet.x < enemy.x + enemy.width &&
                bullet.x + bullet.width > enemy.x &&
                bullet.y < enemy.y + enemy.height &&
                bullet.y + bullet.height > enemy.y
            ) {
                // Colisão detectada
                if (enemy.hit()) {
                    game.enemies.splice(j, 1);
                }
                game.bullets.splice(i, 1);
                break;
            }
        }
    }
    
    // Colisão entre balas inimigas e jogador
    for (let i = game.bullets.length - 1; i >= 0; i--) {
        const bullet = game.bullets[i];
        
        // Ignorar balas do jogador (que vão para cima)
        if (bullet.speed < 0) continue;
        
        if (
            bullet.x < game.player.x + game.player.width &&
            bullet.x + bullet.width > game.player.x &&
            bullet.y < game.player.y + game.player.height &&
            bullet.y + bullet.height > game.player.y
        ) {
            // Colisão detectada
            game.player.hit();
            game.bullets.splice(i, 1);
        }
    }
    
    // Colisão entre jogador e inimigos
    for (let i = game.enemies.length - 1; i >= 0; i--) {
        const enemy = game.enemies[i];
        
        if (
            game.player.x < enemy.x + enemy.width &&
            game.player.x + game.player.width > enemy.x &&
            game.player.y < enemy.y + enemy.height &&
            game.player.y + game.player.height > enemy.y
        ) {
            // Colisão detectada
            game.player.hit();
            enemy.hit();
            game.enemies.splice(i, 1);
        }
    }
}

// Funções de áudio
function loadSounds() {
    // Inicializar o gerenciador de áudio
    audioManager.init();
    audioManager.createSounds();
    
    // Mapear os sons do gerenciador para o jogo
    game.sounds = audioManager.sounds;
}

function playSound(name) {
    if (game.sounds[name] && game.sounds[name].play) {
        game.sounds[name].play();
    }
}

function stopSound(name) {
    if (game.sounds[name] && game.sounds[name].stop) {
        game.sounds[name].stop();
    }
}

// Funções principais do jogo
function init() {
    // Configurar canvas
    game.canvas = document.getElementById('game-canvas');
    game.ctx = game.canvas.getContext('2d');
    
    // Adicionar título do jogo na parte superior
    const gameTitle = document.createElement('div');
    gameTitle.className = 'game-title';
    gameTitle.textContent = 'BRUNO STAR';
    document.body.appendChild(gameTitle);
    
    // Ajustar tamanho do canvas
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);
    
    // Criar jogador
    game.player = new Player(game.width / 2 - 25, game.height - 100);
    
    // Criar estrelas de fundo
    createStars();
    
    // Carregar sons
    loadSounds();
    
    // Configurar controles
    setupControls();
    
    // Configurar botões de interface
    document.getElementById('start-button').addEventListener('click', startGame);
    document.getElementById('restart-button').addEventListener('click', restartGame);
    
    // Iniciar loop de renderização
    requestAnimationFrame(gameLoop);
}

function resizeCanvas() {
    game.canvas.width = window.innerWidth;
    game.canvas.height = window.innerHeight;
    game.width = game.canvas.width;
    game.height = game.canvas.height;
}

function setupControls() {
    // Controles de teclado
    window.addEventListener('keydown', (e) => {
        game.keys[e.key] = true;
        
        // Evitar comportamento padrão para teclas de jogo
        if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) {
            e.preventDefault();
        }
    });
    
    window.addEventListener('keyup', (e) => {
        game.keys[e.key] = false;
    });
    
    // Controles de toque para dispositivos móveis
    let touchControls = {
        left: false,
        right: false,
        up: false,
        down: false,
        shoot: false
    };
    
    // Adicionar controles na tela para dispositivos móveis
    if ('ontouchstart' in window || navigator.maxTouchPoints > 0) {
        // Criar elementos de controle
        const mobileControls = document.createElement('div');
        mobileControls.className = 'mobile-controls';
        mobileControls.innerHTML = `
            <div class="d-pad">
                <button id="up-btn">↑</button>
                <button id="left-btn">←</button>
                <button id="right-btn">→</button>
                <button id="down-btn">↓</button>
            </div>
            <button id="shoot-btn">ATIRAR</button>
        `;
        document.body.appendChild(mobileControls);
        
        // Estilizar controles
        const style = document.createElement('style');
        style.textContent = `
            .mobile-controls {
                position: fixed;
                bottom: 20px;
                left: 0;
                width: 100%;
                display: flex;
                justify-content: space-between;
                padding: 0 20px;
                z-index: 100;
                pointer-events: none;
            }
            .d-pad {
                display: grid;
                grid-template-columns: repeat(3, 1fr);
                grid-template-rows: repeat(3, 1fr);
                gap: 5px;
                pointer-events: auto;
            }
            .d-pad button {
                width: 60px;
                height: 60px;
                background: rgba(255, 255, 255, 0.3);
                border: 2px solid white;
                border-radius: 50%;
                color: white;
                font-size: 24px;
                display: flex;
                align-items: center;
                justify-content: center;
            }
            #up-btn { grid-column: 2; grid-row: 1; }
            #left-btn { grid-column: 1; grid-row: 2; }
            #right-btn { grid-column: 3; grid-row: 2; }
            #down-btn { grid-column: 2; grid-row: 3; }
            #shoot-btn {
                width: 100px;
                height: 100px;
                background: rgba(255, 0, 0, 0.3);
                border: 2px solid red;
                border-radius: 50%;
                color: white;
                font-size: 18px;
                pointer-events: auto;
            }
        `;
        document.head.appendChild(style);
        
        // Adicionar eventos de toque
        document.getElementById('up-btn').addEventListener('touchstart', () => { touchControls.up = true; });
        document.getElementById('up-btn').addEventListener('touchend', () => { touchControls.up = false; });
        
        document.getElementById('down-btn').addEventListener('touchstart', () => { touchControls.down = true; });
        document.getElementById('down-btn').addEventListener('touchend', () => { touchControls.down = false; });
        
        document.getElementById('left-btn').addEventListener('touchstart', () => { touchControls.left = true; });
        document.getElementById('left-btn').addEventListener('touchend', () => { touchControls.left = false; });
        
        document.getElementById('right-btn').addEventListener('touchstart', () => { touchControls.right = true; });
        document.getElementById('right-btn').addEventListener('touchend', () => { touchControls.right = false; });
        
        document.getElementById('shoot-btn').addEventListener('touchstart', () => { touchControls.shoot = true; });
        document.getElementById('shoot-btn').addEventListener('touchend', () => { touchControls.shoot = false; });
    }
    
    // Atualizar o loop do jogo para usar os controles de toque
    const originalUpdate = game.player.update;
    game.player.update = function(deltaTime) {
        // Mapear controles de toque para teclas
        if (touchControls.up) game.keys['ArrowUp'] = true;
        if (touchControls.down) game.keys['ArrowDown'] = true;
        if (touchControls.left) game.keys['ArrowLeft'] = true;
        if (touchControls.right) game.keys['ArrowRight'] = true;
        if (touchControls.shoot) game.keys[' '] = true;
        
        // Chamar a função original
        originalUpdate.call(this, deltaTime);
        
        // Resetar as teclas se foram definidas por toque
        if (touchControls.up) game.keys['ArrowUp'] = false;
        if (touchControls.down) game.keys['ArrowDown'] = false;
        if (touchControls.left) game.keys['ArrowLeft'] = false;
        if (touchControls.right) game.keys['ArrowRight'] = false;
        if (touchControls.shoot) game.keys[' '] = false;
    };
}

function startGame() {
    document.getElementById('menu-screen').style.display = 'none';
    document.getElementById('game-screen').style.display = 'block';
    game.gameStarted = true;
    playSound('background');
}

function restartGame() {
    // Resetar estado do jogo
    game.enemies = [];
    game.bullets = [];
    game.particles = [];
    game.score = 0;
    game.lives = 3;
    game.gameOver = false;
    game.player = new Player(game.width / 2 - 25, game.height - 100);
    
    // Atualizar UI
    document.getElementById('score').textContent = game.score;
    document.getElementById('lives').textContent = game.lives;
    document.getElementById('game-over-screen').style.display = 'none';
    
    // Reiniciar jogo
    game.gameStarted = true;
    playSound('background');
}

function update(deltaTime) {
    if (!game.gameStarted || game.gameOver) return;
    
    // Atualizar jogador
    game.player.update(deltaTime);
    
    // Atualizar inimigos
    for (let i = game.enemies.length - 1; i >= 0; i--) {
        if (game.enemies[i].update(deltaTime)) {
            game.enemies.splice(i, 1);
        }
    }
    
    // Atualizar balas
    for (let i = game.bullets.length - 1; i >= 0; i--) {
        if (game.bullets[i].update()) {
            game.bullets.splice(i, 1);
        }
    }
    
    // Atualizar partículas
    for (let i = game.particles.length - 1; i >= 0; i--) {
        if (game.particles[i].update(deltaTime)) {
            game.particles.splice(i, 1);
        }
    }
    
    // Atualizar estrelas de fundo
    for (let star of game.backgroundStars) {
        star.update();
    }
    
    // Verificar colisões
    checkCollisions();
    
    // Gerar inimigos
    game.enemySpawnTimer += deltaTime;
    if (game.enemySpawnTimer >= game.enemySpawnInterval) {
        spawnEnemy();
        game.enemySpawnTimer = 0;
        
        // Aumentar dificuldade com o tempo
        game.enemySpawnInterval = Math.max(500, game.enemySpawnInterval - 10);
    }
    
    // Atualizar UI
    document.getElementById('score').textContent = game.score;
    document.getElementById('lives').textContent = game.lives;
}

function render() {
    // Limpar canvas
    game.ctx.clearRect(0, 0, game.width, game.height);
    
    // Desenhar estrelas de fundo
    for (let star of game.backgroundStars) {
        star.draw();
    }
    
    if (game.gameStarted) {
        // Desenhar jogador
        game.player.draw();
        
        // Desenhar inimigos
        for (let enemy of game.enemies) {
            enemy.draw();
        }
        
        // Desenhar balas
        for (let bullet of game.bullets) {
            bullet.draw();
        }
        
        // Desenhar partículas
        for (let particle of game.particles) {
            particle.draw();
        }
    }
}

function gameLoop(timestamp) {
    // Calcular delta time
    const deltaTime = timestamp - game.lastTime;
    game.lastTime = timestamp;
    
    update(deltaTime);
    render();
    
    requestAnimationFrame(gameLoop);
}

// Função removida pois estamos usando áudio sintetizado

// Iniciar jogo quando a página carregar
window.addEventListener('load', init);