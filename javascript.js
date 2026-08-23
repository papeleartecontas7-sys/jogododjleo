// ============================================================
// JOGO: DJ LEO VS RONILDO - OFICINA MECÂNICA
// VERSÃO COM API PARA SALVAR DADOS
// ============================================================

const API_URL = window.location.origin + '/api';

const PLAYERS = [
    { id: 'dinho', name: 'Dinho', color: '#e74c3c' },
    { id: 'ronildo', name: 'Ronildo', color: '#c0392b' },
    { id: 'leo', name: 'Leo', color: '#3498db' },
    { id: 'julin', name: 'Julin', color: '#f1c40f' },
    { id: 'meninoceu', name: 'Menino Céu', color: '#1abc9c' },
    { id: 'jeguin', name: 'Jeguin do Vei', color: '#e67e22' },
    { id: 'lionel', name: 'Lionel', color: '#2ecc71' },
    { id: 'ciax', name: 'Ciax', color: '#9b59b6' }
];

let playerData = {};
let currentPlayer = null;
let game = null;

// ============================================================
// FUNÇÕES DA API
// ============================================================

async function loadPlayerData() {
    try {
        const response = await fetch(`${API_URL}/ranking`);
        if (!response.ok) throw new Error('Erro ao carregar dados');
        const data = await response.json();
        playerData = data.players;
        return playerData;
    } catch (error) {
        console.error('Erro ao carregar dados:', error);
        const localData = localStorage.getItem('djLeoRanking');
        if (localData) {
            playerData = JSON.parse(localData);
        } else {
            playerData = {};
            PLAYERS.forEach(p => {
                playerData[p.id] = { bestPhase: 0, bestTime: 999, gamesPlayed: 0 };
            });
        }
        return playerData;
    }
}

async function updatePlayerProgress(playerId, phase, time) {
    try {
        const response = await fetch(`${API_URL}/ranking/update`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                playerId: playerId,
                phase: phase,
                time: time
            })
        });
        const result = await response.json();
        if (result.success) {
            playerData[playerId] = result.data;
        }
        return result;
    } catch (error) {
        console.error('Erro ao atualizar progresso:', error);
        return { success: false, error: error.message };
    }
}

// ============================================================
// FUNÇÕES DE UI
// ============================================================

async function renderPlayerSelect() {
    const grid = document.getElementById('playerGrid');
    grid.innerHTML = '';
    
    await loadPlayerData();
    
    PLAYERS.forEach(p => {
        const btn = document.createElement('button');
        btn.className = 'player-btn';
        btn.dataset.playerId = p.id;
        btn.style.borderColor = p.color + '66';
        btn.style.color = p.color;
        
        const data = playerData[p.id] || { bestPhase: 0, bestTime: 999 };
        const timeText = data.bestTime < 999 ? `⏱️${data.bestTime}s` : '';
        const phaseText = data.bestPhase || 0;
        
        btn.innerHTML = `
            <span class="player-name">${p.name}</span>
            <span class="player-stats">
                <span class="phase">🏆${phaseText}</span>
                ${timeText ? ` <span class="time">${timeText}</span>` : ''}
            </span>
        `;
        
        btn.addEventListener('click', () => {
            document.querySelectorAll('.player-btn').forEach(b => b.classList.remove('selected'));
            btn.classList.add('selected');
            btn.style.borderColor = p.color;
            currentPlayer = p.id;
            document.getElementById('startBtn').disabled = false;
        });
        
        btn.addEventListener('touchend', (e) => {
            e.preventDefault();
            document.querySelectorAll('.player-btn').forEach(b => b.classList.remove('selected'));
            btn.classList.add('selected');
            btn.style.borderColor = p.color;
            currentPlayer = p.id;
            document.getElementById('startBtn').disabled = false;
        });
        
        grid.appendChild(btn);
    });
}

async function updateRanking() {
    const row = document.getElementById('rankingRow');
    await loadPlayerData();
    
    const sorted = PLAYERS
        .map(p => ({ 
            ...p, 
            bestPhase: playerData[p.id]?.bestPhase || 0,
            bestTime: playerData[p.id]?.bestTime || 999
        }))
        .sort((a, b) => {
            if (a.bestPhase !== b.bestPhase) {
                return b.bestPhase - a.bestPhase;
            }
            return (a.bestTime || 999) - (b.bestTime || 999);
        });
    
    row.innerHTML = '';
    
    sorted.forEach((p, index) => {
        const item = document.createElement('div');
        item.className = 'ranking-item';
        if (p.id === currentPlayer) {
            item.classList.add('current');
        }
        
        let posText = `${index + 1}º`;
        let posClass = '';
        if (index === 0) { posClass = 'gold'; posText = '🥇'; }
        else if (index === 1) { posClass = 'silver'; posText = '🥈'; }
        else if (index === 2) { posClass = 'bronze'; posText = '🥉'; }
        
        const nameColor = p.id === currentPlayer ? '#ffd700' : p.color;
        const timeText = p.bestTime < 999 ? `⏱️${p.bestTime}s` : '';
        
        item.innerHTML = `
            <span class="pos ${posClass}">${posText}</span>
            <span class="rname" style="color:${nameColor}">${p.name}</span>
            <span class="separator">|</span>
            <span class="rphase">F${p.bestPhase}</span>
            ${timeText ? `<span class="rtime">${timeText}</span>` : ''}
        `;
        
        row.appendChild(item);
    });
}

document.getElementById('startBtn').addEventListener('click', () => {
    if (!currentPlayer) return;
    startGame();
});

document.getElementById('startBtn').addEventListener('touchend', (e) => {
    e.preventDefault();
    if (!currentPlayer) return;
    startGame();
});

function startGame() {
    document.getElementById('playerSelect').style.display = 'none';
    document.getElementById('gameUI').style.display = 'flex';
    document.getElementById('gameContainer').style.display = 'block';
    document.getElementById('controls').style.display = 'flex';
    document.getElementById('ranking').style.display = 'block';
    document.getElementById('backBtn').style.display = 'block';
    
    const player = PLAYERS.find(p => p.id === currentPlayer);
    document.getElementById('currentPlayerDisplay').textContent = player.name;
    document.getElementById('currentPlayerDisplay').style.color = player.color;
    
    const data = playerData[currentPlayer] || { bestTime: 999 };
    const timeDisplay = document.getElementById('currentPlayerTime');
    if (data.bestTime < 999) {
        timeDisplay.textContent = `⏱️${data.bestTime}s`;
        timeDisplay.style.display = 'inline';
        timeDisplay.style.color = '#00ff88';
    } else {
        timeDisplay.style.display = 'none';
    }
    
    if (game) {
        game.destroy();
    }
    game = new Game(currentPlayer);
    updateRanking();
}

document.getElementById('backBtn').addEventListener('click', () => {
    if (game) {
        game.destroy();
        game = null;
    }
    
    document.getElementById('playerSelect').style.display = 'flex';
    document.getElementById('gameUI').style.display = 'none';
    document.getElementById('gameContainer').style.display = 'none';
    document.getElementById('controls').style.display = 'none';
    document.getElementById('ranking').style.display = 'none';
    document.getElementById('backBtn').style.display = 'none';
    
    renderPlayerSelect();
    updateRanking();
});

// ============================================================
// CLASSE DO JOGO
// ============================================================
class Game {
    constructor(playerId) {
        this.playerId = playerId;
        this.canvas = document.getElementById('gameCanvas');
        this.ctx = this.canvas.getContext('2d');
        this.cellSize = 40;
        this.gridSize = 15;
        
        this.djLeoElement = document.getElementById('djLeo');
        this.djLeoImg = document.getElementById('djLeoImg');
        this.ronildoElement = document.getElementById('ronildo');
        this.ronildoImg = document.getElementById('ronildoImg');
        this.phaseOverlay = document.getElementById('phaseOverlay');
        this.lucasImg = document.getElementById('lucasImg');
        
        this.phase = 1;
        this.obstacles = [];
        this.walls = [];
        this.bombs = [];
        this.explosions = [];
        this.boss = null;
        this.bossDefeated = false;
        this.gameOver = false;
        this.win = false;
        this.destroyedCount = 0;
        this.totalObstacles = 0;
        this.powerups = [];
        this.particles = [];
        this.screenShake = 0;
        
        this.bossCars = [];
        this.carSpawnTimer = 0;
        this.maxCars = 3;
        
        this.startTime = Date.now();
        this.elapsedTime = 0;
        this.timerRunning = true;
        this.finalTime = 0;
        this.mostrarVitoria = false;
        
        this.porta = {
            x: 13,
            y: 13,
            aberta: false,
            ativo: true
        };
        this.faseConcluida = false;
        
        this.player = {
            x: 1,
            y: 1,
            direction: 'down',
            moving: false,
            size: this.cellSize * 0.75,
            bombCount: 1,
            bombPower: 1
        };
        
        this.resize();
        this.setupControls();
        this.initLevel();
        this.gameLoop();
    }
    
    destroy() {
        this.gameOver = true;
        this.win = true;
        this.timerRunning = false;
    }
    
    resize() {
        const container = document.getElementById('gameContainer');
        const size = Math.min(container.clientWidth, container.clientHeight);
        this.canvas.width = size;
        this.canvas.height = size;
        this.cellSize = size / this.gridSize;
        this.updateSpritePositions();
    }
    
    updateSpritePositions() {
        const container = document.getElementById('gameContainer');
        const rect = container.getBoundingClientRect();
        const size = rect.width;
        const cell = size / this.gridSize;
        
        const djX = this.player.x * cell + cell/2;
        const djY = this.player.y * cell + cell/2;
        this.djLeoElement.style.left = djX + 'px';
        this.djLeoElement.style.top = djY + 'px';
        this.djLeoElement.style.width = (cell * 0.85) + 'px';
        this.djLeoElement.style.height = (cell * 0.85) + 'px';
        
        if (this.boss) {
            const bossX = this.boss.x * cell + cell/2;
            const bossY = this.boss.y * cell + cell/2;
            this.ronildoElement.style.left = bossX + 'px';
            this.ronildoElement.style.top = bossY + 'px';
            this.ronildoElement.style.width = (cell * 0.9) + 'px';
            this.ronildoElement.style.height = (cell * 0.9) + 'px';
        }
    }
    
    updateUI() {
        const remaining = this.obstacles.filter(o => !o.destroyed).length;
        document.getElementById('phaseDisplay').textContent = this.phase;
        document.getElementById('itemDisplay').textContent = remaining;
        document.getElementById('carDisplay').textContent = this.bossCars.length;
        
        if (this.timerRunning) {
            this.elapsedTime = Math.floor((Date.now() - this.startTime) / 1000);
            const mins = String(Math.floor(this.elapsedTime / 60)).padStart(2, '0');
            const secs = String(this.elapsedTime % 60).padStart(2, '0');
            document.getElementById('timeDisplay').textContent = `${mins}:${secs}`;
        }
    }
    
    initLevel() {
        this.bombs = [];
        this.explosions = [];
        this.boss = null;
        this.bossDefeated = false;
        this.gameOver = false;
        this.win = false;
        this.powerups = [];
        this.particles = [];
        this.screenShake = 0;
        this.bossCars = [];
        this.carSpawnTimer = 0;
        this.maxCars = 3 + this.phase;
        this.faseConcluida = false;
        this.mostrarVitoria = false;
        
        this.porta = {
            x: 13,
            y: 13,
            aberta: false,
            ativo: true
        };
        
        this.phaseOverlay.style.display = 'none';
        
        this.player.x = 1;
        this.player.y = 1;
        this.player.direction = 'down';
        this.player.moving = false;
        this.player.bombCount = 1;
        this.player.bombPower = 1;
        
        this.startTime = Date.now();
        this.elapsedTime = 0;
        this.timerRunning = true;
        
        this.ronildoElement.style.display = 'none';
        document.getElementById('carDisplay').style.display = 'none';
        
        this.generateMaze();
        this.placeObstacles();
        
        this.totalObstacles = this.obstacles.length;
        this.updateUI();
        this.updateSpritePositions();
    }
    
    generateMaze() {
        this.walls = [];
        const size = this.gridSize;
        
        for (let i = 0; i < size; i++) {
            this.walls.push({x: i, y: 0});
            this.walls.push({x: i, y: size-1});
            this.walls.push({x: 0, y: i});
            this.walls.push({x: size-1, y: i});
        }
        
        const portaIndex = this.walls.findIndex(w => w.x === this.porta.x && w.y === this.porta.y);
        if (portaIndex !== -1) {
            this.walls.splice(portaIndex, 1);
        }
        
        const mazeWalls = [
            [2,2],[2,3],[2,4],[2,6],[2,7],[2,8],[2,10],[2,11],[2,12],
            [4,2],[4,4],[4,6],[4,8],[4,10],[4,12],
            [6,2],[6,3],[6,4],[6,6],[6,7],[6,8],[6,10],[6,11],[6,12],
            [8,2],[8,4],[8,6],[8,8],[8,10],[8,12],
            [10,2],[10,3],[10,4],[10,6],[10,7],[10,8],[10,10],[10,11],[10,12],
            [12,2],[12,4],[12,6],[12,8],[12,10],[12,12],
            [3,4],[3,6],[3,8],[3,10],[3,12],
            [5,2],[5,4],[5,6],[5,8],[5,10],[5,12],
            [7,4],[7,6],[7,8],[7,10],[7,12],
            [9,2],[9,4],[9,6],[9,8],[9,10],[9,12],
            [11,4],[11,6],[11,8],[11,10],[11,12],
            [2,14],[4,14],[6,14],[8,14],[10,14],[12,14],
            [14,2],[14,4],[14,6],[14,8],[14,10],[14,12]
        ];
        
        const numWalls = 20 + this.phase * 3;
        const shuffled = mazeWalls.sort(() => Math.random() - 0.5);
        for (let i = 0; i < Math.min(numWalls, shuffled.length); i++) {
            const [x, y] = shuffled[i];
            if (x === 1 && y === 1) continue;
            if (x === 13 && y === 13) continue;
            if (!this.walls.some(w => w.x === x && w.y === y)) {
                this.walls.push({x, y});
            }
        }
    }
    
    placeObstacles() {
        this.obstacles = [];
        const items = ['🔧', '⚙️', '🔩', '🛢️', '🔨', '🚗', '🏎️', '🛞'];
        const numObstacles = 8 + this.phase * 2;
        
        const positions = [];
        for (let x = 1; x < this.gridSize - 1; x++) {
            for (let y = 1; y < this.gridSize - 1; y++) {
                if (this.walls.some(w => w.x === x && w.y === y)) continue;
                if (x === 1 && y === 1) continue;
                if (x === 13 && y === 13) continue;
                positions.push({x, y});
            }
        }
        
        const shuffled = positions.sort(() => Math.random() - 0.5);
        for (let i = 0; i < Math.min(numObstacles, shuffled.length); i++) {
            const pos = shuffled[i];
            const item = items[i % items.length];
            const hp = 1 + Math.floor(this.phase / 3);
            this.obstacles.push({
                x: pos.x,
                y: pos.y,
                hp: hp,
                maxHp: hp,
                item: item,
                destroyed: false
            });
        }
        
        this.totalObstacles = this.obstacles.length;
    }
    
    spawnBoss() {
        if (this.boss) return;
        
        let bx = 1, by = 1;
        if (this.porta.x < 7) bx = 13;
        else bx = 1;
        if (this.porta.y < 7) by = 13;
        else by = 1;
        
        this.boss = {
            x: bx,
            y: by,
            hp: 2,
            maxHp: 2,
            direction: 'down',
            moving: false,
            size: this.cellSize * 0.9,
            moveTimer: 0,
            shootTimer: 0,
            carsSpawned: 0,
            maxCars: 3 + this.phase
        };
        
        this.maxCars = 3 + this.phase;
        
        this.ronildoElement.style.display = 'block';
        document.getElementById('carDisplay').style.display = 'block';
        this.updateSpritePositions();
        
        this.showMessage('⚠️ RONILDO APARECEU! ⚠️');
    }
    
    showMessage(text) {
        const msg = document.createElement('div');
        msg.id = 'message';
        msg.textContent = text;
        document.getElementById('gameContainer').appendChild(msg);
        setTimeout(() => msg.remove(), 2500);
    }
    
    setupControls() {
        const buttons = {
            up: document.getElementById('btnUp'),
            down: document.getElementById('btnDown'),
            left: document.getElementById('btnLeft'),
            right: document.getElementById('btnRight'),
            bomb: document.getElementById('bombBtn'),
            center: document.getElementById('btnCenter'),
            special: document.getElementById('specialBtn')
        };
        
        const addTouch = (btn, action) => {
            if (!btn) return;
            btn.addEventListener('touchstart', (e) => {
                e.preventDefault();
                this.handleAction(action);
            });
            btn.addEventListener('touchmove', (e) => e.preventDefault());
            btn.addEventListener('touchend', (e) => {
                e.preventDefault();
                this.player.moving = false;
            });
            btn.addEventListener('mousedown', (e) => {
                e.preventDefault();
                this.handleAction(action);
            });
            btn.addEventListener('mouseup', () => {
                this.player.moving = false;
            });
        };
        
        addTouch(buttons.up, 'up');
        addTouch(buttons.down, 'down');
        addTouch(buttons.left, 'left');
        addTouch(buttons.right, 'right');
        addTouch(buttons.bomb, 'bomb');
        addTouch(buttons.center, 'center');
        addTouch(buttons.special, 'special');
        
        document.addEventListener('keydown', (e) => {
            switch(e.key) {
                case 'ArrowUp': this.handleAction('up'); e.preventDefault(); break;
                case 'ArrowDown': this.handleAction('down'); e.preventDefault(); break;
                case 'ArrowLeft': this.handleAction('left'); e.preventDefault(); break;
                case 'ArrowRight': this.handleAction('right'); e.preventDefault(); break;
                case ' ': this.handleAction('bomb'); e.preventDefault(); break;
                case 'Enter': this.handleAction('center'); e.preventDefault(); break;
                case 'e': this.handleAction('special'); e.preventDefault(); break;
            }
        });
        document.addEventListener('keyup', () => {
            this.player.moving = false;
        });
    }
    
    handleAction(action) {
        if (this.gameOver) {
            if (action === 'center') {
                this.initLevel();
            }
            return;
        }
        
        if (this.phaseOverlay.style.display === 'flex') {
            if (action === 'center' || action === 'bomb' || action === 'special') {
                this.closePhaseOverlay();
            }
            return;
        }
        
        switch(action) {
            case 'up': case 'down': case 'left': case 'right':
                this.movePlayer(action);
                break;
            case 'bomb':
                this.placeBomb();
                break;
            case 'center':
                break;
            case 'special':
                if (this.boss && this.boss.hp > 0) {
                    this.specialAttack();
                }
                break;
        }
    }
    
    movePlayer(dir) {
        if (this.gameOver) return;
        if (this.phaseOverlay.style.display === 'flex') return;
        
        this.player.moving = true;
        this.player.direction = dir;
        
        let newX = this.player.x;
        let newY = this.player.y;
        
        switch(dir) {
            case 'up': newY--; break;
            case 'down': newY++; break;
            case 'left': newX--; break;
            case 'right': newX++; break;
        }
        
        if (newX < 1 || newX >= this.gridSize-1 || newY < 1 || newY >= this.gridSize-1) return;
        if (this.walls.some(w => w.x === newX && w.y === newY)) return;
        if (this.obstacles.some(o => o.x === newX && o.y === newY && !o.destroyed)) return;
        if (this.boss && this.boss.hp > 0 && this.boss.x === newX && this.boss.y === newY) return;
        if (this.bombs.some(b => b.x === newX && b.y === newY && !b.exploded)) return;
        if (this.bossCars.some(c => c.x === newX && c.y === newY)) return;
        
        if (this.porta.ativo && newX === this.porta.x && newY === this.porta.y) {
            if (this.porta.aberta) {
                this.abrirProximaFase();
                return;
            } else {
                return;
            }
        }
        
        this.player.x = newX;
        this.player.y = newY;
        this.updateSpritePositions();
    }
    
    placeBomb() {
        if (this.gameOver) return;
        if (this.phaseOverlay.style.display === 'flex') return;
        
        const activeBombs = this.bombs.filter(b => !b.exploded).length;
        if (activeBombs >= this.player.bombCount) return;
        
        if (this.bombs.some(b => b.x === this.player.x && b.y === this.player.y && !b.exploded)) return;
        
        this.bombs.push({
            x: this.player.x,
            y: this.player.y,
            timer: 180,        // ← 3 SEGUNDOS
            maxTimer: 180,     // ← 3 SEGUNDOS
            exploded: false,
            range: 1 + this.player.bombPower,
            phase: 0,
            sparkTimer: 0
        });
    }
    
    specialAttack() {
        if (!this.boss || this.boss.hp <= 0) return;
        if (this.phaseOverlay.style.display === 'flex') return;
        
        this.boss.hp -= 1;
        this.screenShake = 15;
        
        for (let i = 0; i < 30; i++) {
            this.particles.push({
                x: this.boss.x * this.cellSize + this.cellSize/2,
                y: this.boss.y * this.cellSize + this.cellSize/2,
                vx: (Math.random() - 0.5) * 8,
                vy: (Math.random() - 0.5) * 8,
                life: 60,
                maxLife: 60,
                size: 4 + Math.random() * 6,
                color: ['#ff6b35', '#ffd700', '#ff0000', '#ff4500'][Math.floor(Math.random() * 4)]
            });
        }
        
        const carsToDestroy = Math.min(2, this.bossCars.length);
        for (let i = 0; i < carsToDestroy; i++) {
            if (this.bossCars.length > 0) {
                const car = this.bossCars.pop();
                for (let j = 0; j < 10; j++) {
                    this.particles.push({
                        x: car.x * this.cellSize + this.cellSize/2,
                        y: car.y * this.cellSize + this.cellSize/2,
                        vx: (Math.random() - 0.5) * 8,
                        vy: (Math.random() - 0.5) * 8,
                        life: 30,
                        maxLife: 30,
                        size: 3 + Math.random() * 5,
                        color: '#ffd700'
                    });
                }
            }
        }
        
        this.updateUI();
        
        if (this.boss.hp <= 0) {
            this.bossDefeated = true;
            this.ronildoElement.style.display = 'none';
            document.getElementById('carDisplay').style.display = 'none';
            this.finalizeBossDefeat();
        }
    }
    
    finalizeBossDefeat() {
        this.timerRunning = false;
        this.finalTime = this.elapsedTime;
        
        this.bossCars = [];
        document.getElementById('carDisplay').textContent = '0';
        
        this.porta.aberta = true;
        
        this.showMessage('🚪 PORTA ABERTA! PASSE POR ELA');
        
        this.saveProgressWithTime();
        updateRanking();
        
        const timeDisplay = document.getElementById('currentPlayerTime');
        const data = playerData[this.playerId];
        if (data && data.bestTime < 999) {
            timeDisplay.textContent = `⏱️${data.bestTime}s`;
            timeDisplay.style.display = 'inline';
        }
    }
    
    saveProgressWithTime() {
        updatePlayerProgress(this.playerId, this.phase, this.finalTime)
            .then(result => {
                if (result.success && result.updated) {
                    this.showMessage(`🎯 NOVO RECORDE! ⏱️ ${this.finalTime}s`);
                    updateRanking();
                }
            })
            .catch(error => {
                console.error('Erro ao salvar progresso:', error);
            });
    }
    
    abrirProximaFase() {
        if (this.faseConcluida) return;
        this.faseConcluida = true;
        
        this.phaseOverlay.style.display = 'flex';
        this.lucasImg.src = 'img/lucasgoleiro.gif';
    }
    
    closePhaseOverlay() {
        this.phaseOverlay.style.display = 'none';
        this.porta.ativo = false;
        this.porta.aberta = false;
        this.faseConcluida = false;
        
        this.phase++;
        this.bossDefeated = false;
        this.initLevel();
        this.showMessage(`🔧 FASE ${this.phase} INICIADA! 🔧`);
    }
    
    explodeBomb(bomb) {
        const range = bomb.range;
        const directions = [[0,0], [1,0], [-1,0], [0,1], [0,-1]];
        
        for (const [dx, dy] of directions) {
            for (let r = 0; r <= range; r++) {
                const x = bomb.x + dx * r;
                const y = bomb.y + dy * r;
                
                if (x < 0 || x >= this.gridSize || y < 0 || y >= this.gridSize) break;
                if (this.walls.some(w => w.x === x && w.y === y)) break;
                
                this.explosions.push({
                    x: x,
                    y: y,
                    timer: 25,
                    maxTimer: 25,
                    radius: 0
                });
                
                for (let i = 0; i < 10; i++) {
                    this.particles.push({
                        x: x * this.cellSize + this.cellSize/2,
                        y: y * this.cellSize + this.cellSize/2,
                        vx: (Math.random() - 0.5) * 6,
                        vy: (Math.random() - 0.5) * 6,
                        life: 40 + Math.random() * 20,
                        maxLife: 60,
                        size: 2 + Math.random() * 5,
                        color: ['#ff6b35', '#ffd700', '#ff4500', '#ff8c00'][Math.floor(Math.random() * 4)]
                    });
                }
                
                const carIndex = this.bossCars.findIndex(c => c.x === x && c.y === y);
                if (carIndex !== -1) {
                    this.bossCars.splice(carIndex, 1);
                    
                    for (let i = 0; i < 15; i++) {
                        this.particles.push({
                            x: x * this.cellSize + this.cellSize/2,
                            y: y * this.cellSize + this.cellSize/2,
                            vx: (Math.random() - 0.5) * 10,
                            vy: (Math.random() - 0.5) * 10 - 2,
                            life: 40 + Math.random() * 20,
                            maxLife: 60,
                            size: 3 + Math.random() * 6,
                            color: ['#ff6b35', '#ffd700', '#ff4500', '#ff8c00'][Math.floor(Math.random() * 4)]
                        });
                    }
                    
                    this.updateUI();
                    continue;
                }
                
                const obsIndex = this.obstacles.findIndex(o => o.x === x && o.y === y && !o.destroyed);
                if (obsIndex !== -1) {
                    this.obstacles[obsIndex].hp--;
                    if (this.obstacles[obsIndex].hp <= 0) {
                        this.obstacles[obsIndex].destroyed = true;
                        this.destroyedCount++;
                        
                        for (let i = 0; i < 15; i++) {
                            this.particles.push({
                                x: x * this.cellSize + this.cellSize/2,
                                y: y * this.cellSize + this.cellSize/2,
                                vx: (Math.random() - 0.5) * 8,
                                vy: (Math.random() - 0.5) * 8 - 2,
                                life: 50 + Math.random() * 20,
                                maxLife: 70,
                                size: 3 + Math.random() * 5,
                                color: ['#ff6b35', '#ffd700', '#00ff00', '#ff4500'][Math.floor(Math.random() * 4)]
                            });
                        }
                        
                        if (Math.random() < 0.3) {
                            const powerupTypes = ['💣', '⚡', '⭐'];
                            const type = powerupTypes[Math.floor(Math.random() * powerupTypes.length)];
                            this.powerups.push({
                                x: x,
                                y: y,
                                type: type,
                                timer: 600
                            });
                        }
                    }
                    
                    const remainingItems = this.obstacles.filter(o => !o.destroyed).length;
                    this.updateUI();
                    
                    if (remainingItems === 0 && !this.boss) {
                        this.showMessage('🎯 TODOS OS ITENS DESTRUÍDOS!');
                        this.spawnBoss();
                    }
                    break;
                }
                
                if (this.boss && this.boss.hp > 0 && this.boss.x === x && this.boss.y === y) {
                    this.boss.hp -= 1;
                    this.screenShake = 10;
                    
                    for (let i = 0; i < 20; i++) {
                        this.particles.push({
                            x: x * this.cellSize + this.cellSize/2,
                            y: y * this.cellSize + this.cellSize/2,
                            vx: (Math.random() - 0.5) * 10,
                            vy: (Math.random() - 0.5) * 10,
                            life: 40 + Math.random() * 20,
                            maxLife: 60,
                            size: 3 + Math.random() * 6,
                            color: '#ff0000'
                        });
                    }
                    
                    this.showMessage(`💥 RONILDO: ${this.boss.hp}/${this.boss.maxHp} HP`);
                    
                    if (this.boss.hp <= 0) {
                        this.bossDefeated = true;
                        this.ronildoElement.style.display = 'none';
                        document.getElementById('carDisplay').style.display = 'none';
                        this.finalizeBossDefeat();
                    }
                    break;
                }
                
                if (this.player.x === x && this.player.y === y && !(dx === 0 && dy === 0)) {
                    this.gameOver = true;
                    this.timerRunning = false;
                    this.showMessage('💀 GAME OVER! 💀');
                    for (let i = 0; i < 30; i++) {
                        this.particles.push({
                            x: x * this.cellSize + this.cellSize/2,
                            y: y * this.cellSize + this.cellSize/2,
                            vx: (Math.random() - 0.5) * 12,
                            vy: (Math.random() - 0.5) * 12,
                            life: 60,
                            maxLife: 60,
                            size: 3 + Math.random() * 6,
                            color: '#ff0000'
                        });
                    }
                }
            }
        }
        
        this.screenShake = 8;
        this.updateUI();
    }
    
    updateBombs() {
        for (let i = this.bombs.length - 1; i >= 0; i--) {
            const bomb = this.bombs[i];
            if (bomb.exploded) {
                this.bombs.splice(i, 1);
                continue;
            }
            
            bomb.timer--;
            bomb.sparkTimer = (bomb.sparkTimer || 0) + 1;
            
            if (bomb.timer <= 0) {
                this.explodeBomb(bomb);
                bomb.exploded = true;
            }
        }
    }
    
    updateExplosions() {
        for (let i = this.explosions.length - 1; i >= 0; i--) {
            const exp = this.explosions[i];
            exp.timer--;
            exp.radius = (1 - exp.timer / exp.maxTimer) * this.cellSize * 0.7;
            
            if (exp.timer <= 0) {
                this.explosions.splice(i, 1);
            }
        }
    }
    
    updateParticles() {
        for (let i = this.particles.length - 1; i >= 0; i--) {
            const p = this.particles[i];
            p.x += p.vx;
            p.y += p.vy;
            p.vy += 0.1;
            p.life--;
            p.size *= 0.97;
            
            if (p.life <= 0 || p.size < 0.5) {
                this.particles.splice(i, 1);
            }
        }
    }
    
    updatePowerups() {
        for (let i = this.powerups.length - 1; i >= 0; i--) {
            const p = this.powerups[i];
            p.timer--;
            
            if (this.player.x === p.x && this.player.y === p.y) {
                switch(p.type) {
                    case '💣': this.player.bombCount++; break;
                    case '⚡': this.player.bombPower++; break;
                    case '⭐': this.player.bombPower += 2; break;
                }
                this.powerups.splice(i, 1);
                continue;
            }
            
            if (p.timer <= 0) {
                this.powerups.splice(i, 1);
            }
        }
    }
    
    updateBossCars() {
        if (this.bossDefeated || !this.boss) return;
        
        for (let i = this.bossCars.length - 1; i >= 0; i--) {
            const car = this.bossCars[i];
            
            car.moveDelay = (car.moveDelay || 0) + 1;
            
            const speed = 30 + Math.floor(Math.random() * 15);
            
            if (car.moveDelay % speed === 0) {
                const dx = Math.sign(this.player.x - car.x);
                const dy = Math.sign(this.player.y - car.y);
                
                let moved = false;
                const moveHorizontal = Math.random() < 0.5;
                
                if (moveHorizontal && dx !== 0 && this.canCarMoveTo(car.x + dx, car.y)) {
                    car.x += dx;
                    moved = true;
                } else if (!moveHorizontal && dy !== 0 && this.canCarMoveTo(car.x, car.y + dy)) {
                    car.y += dy;
                    moved = true;
                } else if (dx !== 0 && this.canCarMoveTo(car.x + dx, car.y)) {
                    car.x += dx;
                    moved = true;
                } else if (dy !== 0 && this.canCarMoveTo(car.x, car.y + dy)) {
                    car.y += dy;
                    moved = true;
                }
                
                if (!moved) {
                    const dirs = [[1,0], [-1,0], [0,1], [0,-1]];
                    const shuffledDirs = dirs.sort(() => Math.random() - 0.5);
                    for (const [ddx, ddy] of shuffledDirs) {
                        if (this.canCarMoveTo(car.x + ddx, car.y + ddy)) {
                            car.x += ddx;
                            car.y += ddy;
                            break;
                        }
                    }
                }
            }
            
            if (car.x === this.player.x && car.y === this.player.y) {
                this.gameOver = true;
                this.timerRunning = false;
                this.showMessage('💀 CARRO ATROPELOU O DJ! 💀');
                for (let i = 0; i < 30; i++) {
                    this.particles.push({
                        x: this.player.x * this.cellSize + this.cellSize/2,
                        y: this.player.y * this.cellSize + this.cellSize/2,
                        vx: (Math.random() - 0.5) * 12,
                        vy: (Math.random() - 0.5) * 12,
                        life: 60,
                        maxLife: 60,
                        size: 3 + Math.random() * 6,
                        color: '#ff0000'
                    });
                }
                return;
            }
            
            const obsIndex = this.obstacles.findIndex(o => o.x === car.x && o.y === car.y && !o.destroyed);
            if (obsIndex !== -1) {
                this.obstacles[obsIndex].destroyed = true;
                this.destroyedCount++;
                this.updateUI();
                
                for (let i = 0; i < 10; i++) {
                    this.particles.push({
                        x: car.x * this.cellSize + this.cellSize/2,
                        y: car.y * this.cellSize + this.cellSize/2,
                        vx: (Math.random() - 0.5) * 6,
                        vy: (Math.random() - 0.5) * 6,
                        life: 30,
                        maxLife: 30,
                        size: 2 + Math.random() * 4,
                        color: '#ff6b35'
                    });
                }
            }
        }
    }
    
    canCarMoveTo(x, y) {
        if (x < 1 || x >= this.gridSize-1 || y < 1 || y >= this.gridSize-1) return false;
        if (this.walls.some(w => w.x === x && w.y === y)) return false;
        if (this.obstacles.some(o => o.x === x && o.y === y && !o.destroyed)) return false;
        if (this.bombs.some(b => b.x === x && b.y === y && !b.exploded)) return false;
        if (this.bossCars.some(c => c.x === x && c.y === y)) return false;
        if (this.porta.ativo && this.porta.x === x && this.porta.y === y) return false;
        return true;
    }
    
    updateBoss() {
        if (!this.boss || this.boss.hp <= 0) return;
        
        this.boss.moveTimer++;
        this.boss.shootTimer++;
        
        if (this.boss.moveTimer % 520 === 0) {
            const dx = Math.sign(this.player.x - this.boss.x);
            const dy = Math.sign(this.player.y - this.boss.y);
            
            const dist = Math.abs(this.player.x - this.boss.x) + Math.abs(this.player.y - this.boss.y);
            if (dist > 3) {
                if (dx !== 0 && this.canBossMoveTo(this.boss.x + dx, this.boss.y)) {
                    this.boss.x += dx;
                } else if (dy !== 0 && this.canBossMoveTo(this.boss.x, this.boss.y + dy)) {
                    this.boss.y += dy;
                }
                this.updateSpritePositions();
            }
        }
        
        if (this.boss.shootTimer >= 100 && this.bossCars.length === 0) {
            this.boss.shootTimer = 0;
            
            let spawnX = this.boss.x;
            let spawnY = this.boss.y;
            const dirs = [[1,0], [-1,0], [0,1], [0,-1]];
            const shuffled = dirs.sort(() => Math.random() - 0.5);
            
            for (const [dx, dy] of shuffled) {
                const newX = this.boss.x + dx;
                const newY = this.boss.y + dy;
                if (this.canCarMoveTo(newX, newY)) {
                    spawnX = newX;
                    spawnY = newY;
                    break;
                }
            }
            
            const carTypes = ['🚗', '🏎️', '🚙'];
            this.bossCars.push({
                x: spawnX,
                y: spawnY,
                type: carTypes[Math.floor(Math.random() * carTypes.length)],
                moveDelay: 0,
                hp: 1
            });
            
            for (let i = 0; i < 10; i++) {
                this.particles.push({
                    x: spawnX * this.cellSize + this.cellSize/2,
                    y: spawnY * this.cellSize + this.cellSize/2,
                    vx: (Math.random() - 0.5) * 6,
                    vy: (Math.random() - 0.5) * 6,
                    life: 25,
                    maxLife: 25,
                    size: 2 + Math.random() * 4,
                    color: '#ff6b35'
                });
            }
            
            this.updateUI();
        }
    }
    
    canBossMoveTo(x, y) {
        if (x < 1 || x >= this.gridSize-1 || y < 1 || y >= this.gridSize-1) return false;
        if (this.walls.some(w => w.x === x && w.y === y)) return false;
        if (this.obstacles.some(o => o.x === x && o.y === y && !o.destroyed)) return false;
        if (this.player.x === x && this.player.y === y) return false;
        if (this.bombs.some(b => b.x === x && b.y === y && !b.exploded)) return false;
        if (this.porta.ativo && this.porta.x === x && this.porta.y === y) return false;
        return true;
    }
    
    draw() {
        const ctx = this.ctx;
        const size = this.canvas.width;
        const cell = this.cellSize;
        
        ctx.save();
        if (this.screenShake > 0) {
            const shake = this.screenShake * 0.5;
            ctx.translate(
                (Math.random() - 0.5) * shake,
                (Math.random() - 0.5) * shake
            );
            this.screenShake *= 0.9;
            if (this.screenShake < 0.5) this.screenShake = 0;
        }
        
        // Fundo
        for (let x = 0; x < this.gridSize; x++) {
            for (let y = 0; y < this.gridSize; y++) {
                const px = x * cell;
                const py = y * cell;
                
                const isDark = (x + y) % 2 === 0;
                ctx.fillStyle = isDark ? '#2a2a2a' : '#333333';
                ctx.fillRect(px, py, cell, cell);
                
                if ((x + y) % 2 === 0) {
                    ctx.fillStyle = 'rgba(255,107,53,0.03)';
                    ctx.fillRect(px + 2, py + 2, cell - 4, cell - 4);
                }
                
                ctx.strokeStyle = 'rgba(68,68,68,0.3)';
                ctx.lineWidth = 0.5;
                ctx.strokeRect(px, py, cell, cell);
            }
        }
        
        // Paredes
        for (const wall of this.walls) {
            const px = wall.x * cell;
            const py = wall.y * cell;
            
            const gradient = ctx.createLinearGradient(px, py, px + cell, py + cell);
            gradient.addColorStop(0, '#4a3728');
            gradient.addColorStop(0.5, '#6b4c3b');
            gradient.addColorStop(1, '#3d2b1f');
            ctx.fillStyle = gradient;
            ctx.fillRect(px + 1, py + 1, cell - 2, cell - 2);
            
            ctx.strokeStyle = 'rgba(0,0,0,0.3)';
            ctx.lineWidth = 1;
            ctx.strokeRect(px + 1, py + 1, cell - 2, cell - 2);
            
            ctx.fillStyle = 'rgba(255,255,255,0.05)';
            ctx.fillRect(px + 4, py + 4, cell - 8, cell - 8);
        }
        
        // PORTA
        if (this.porta.ativo) {
            const px = this.porta.x * cell;
            const py = this.porta.y * cell;
            
            if (this.porta.aberta) {
                // PORTA ABERTA - VERDE
                const glow = ctx.createRadialGradient(
                    px + cell/2, py + cell/2, 0,
                    px + cell/2, py + cell/2, cell * 0.6
                );
                glow.addColorStop(0, 'rgba(0,255,100,0.25)');
                glow.addColorStop(1, 'rgba(0,255,100,0)');
                ctx.fillStyle = glow;
                ctx.beginPath();
                ctx.arc(px + cell/2, py + cell/2, cell * 0.6, 0, Math.PI * 2);
                ctx.fill();
                
                const gradient = ctx.createLinearGradient(px, py, px + cell, py + cell);
                gradient.addColorStop(0, '#00aa44');
                gradient.addColorStop(0.5, '#00ff66');
                gradient.addColorStop(1, '#008833');
                ctx.fillStyle = gradient;
                ctx.fillRect(px + 2, py + 2, cell - 4, cell - 4);
                
                ctx.strokeStyle = '#00ff88';
                ctx.lineWidth = 2;
                ctx.strokeRect(px + 2, py + 2, cell - 4, cell - 4);
                
                ctx.font = `${cell * 0.5}px Arial`;
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                ctx.fillStyle = '#ffffff';
                ctx.fillText('🚪', px + cell/2, py + cell/2 - 2);
                
                ctx.fillStyle = '#00ff88';
                ctx.font = `${cell * 0.2}px Arial`;
                ctx.textAlign = 'center';
                ctx.textBaseline = 'bottom';
                ctx.fillText('ABERTA', px + cell/2, py + cell - 2);
                
                ctx.fillStyle = 'rgba(0,255,100,0.5)';
                ctx.font = `${cell * 0.3}px Arial`;
                ctx.textBaseline = 'bottom';
                ctx.fillText('▼', px + cell/2, py + cell/2 + cell * 0.2);
                
            } else {
                // PORTA FECHADA - VERMELHA
                const glow = ctx.createRadialGradient(
                    px + cell/2, py + cell/2, 0,
                    px + cell/2, py + cell/2, cell * 0.6
                );
                glow.addColorStop(0, 'rgba(255,0,0,0.2)');
                glow.addColorStop(1, 'rgba(255,0,0,0)');
                ctx.fillStyle = glow;
                ctx.beginPath();
                ctx.arc(px + cell/2, py + cell/2, cell * 0.6, 0, Math.PI * 2);
                ctx.fill();
                
                const gradient = ctx.createLinearGradient(px, py, px + cell, py + cell);
                gradient.addColorStop(0, '#8B0000');
                gradient.addColorStop(0.5, '#cc0000');
                gradient.addColorStop(1, '#660000');
                ctx.fillStyle = gradient;
                ctx.fillRect(px + 2, py + 2, cell - 4, cell - 4);
                
                ctx.strokeStyle = '#ff0000';
                ctx.lineWidth = 2;
                ctx.strokeRect(px + 2, py + 2, cell - 4, cell - 4);
                
                ctx.fillStyle = '#ffd700';
                ctx.beginPath();
                ctx.arc(px + cell - 10, py + cell/2, 3, 0, Math.PI * 2);
                ctx.fill();
                
                ctx.strokeStyle = 'rgba(255,255,255,0.1)';
                ctx.lineWidth = 1;
                ctx.beginPath();
                ctx.moveTo(px + cell/2, py + 4);
                ctx.lineTo(px + cell/2, py + cell - 4);
                ctx.stroke();
                
                ctx.font = `${cell * 0.3}px Arial`;
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                ctx.fillStyle = 'rgba(255,200,0,0.7)';
                ctx.fillText('🔒', px + cell/2, py + cell/2 - 2);
                
                ctx.fillStyle = '#ff4444';
                ctx.font = `${cell * 0.2}px Arial`;
                ctx.textAlign = 'center';
                ctx.textBaseline = 'bottom';
                ctx.fillText('FECHADA', px + cell/2, py + cell - 2);
            }
        }
        
        for (const p of this.powerups) {
            const px = p.x * cell;
            const py = p.y * cell;
            
            const pulse = 1 + Math.sin(Date.now() / 200) * 0.1;
            const glow = ctx.createRadialGradient(
                px + cell/2, py + cell/2, 0,
                px + cell/2, py + cell/2, cell * 0.6 * pulse
            );
            glow.addColorStop(0, `rgba(255,215,0,${0.2 + (p.timer / 600) * 0.2})`);
            glow.addColorStop(1, 'rgba(255,215,0,0)');
            ctx.fillStyle = glow;
            ctx.beginPath();
            ctx.arc(px + cell/2, py + cell/2, cell * 0.6 * pulse, 0, Math.PI * 2);
            ctx.fill();
            
            ctx.font = `${cell * 0.6}px Arial`;
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(p.type, px + cell/2, py + cell/2);
            
            if (p.timer > 0) {
                const barWidth = cell * 0.6;
                const barHeight = 3;
                const barX = px + (cell - barWidth) / 2;
                const barY = py + cell - 6;
                
                ctx.fillStyle = 'rgba(0,0,0,0.5)';
                ctx.fillRect(barX, barY, barWidth, barHeight);
                
                const timePercent = p.timer / 600;
                ctx.fillStyle = timePercent > 0.3 ? '#00ff00' : '#ff0000';
                ctx.fillRect(barX, barY, barWidth * timePercent, barHeight);
            }
        }
        
        for (const obs of this.obstacles) {
            if (obs.destroyed) continue;
            const px = obs.x * cell;
            const py = obs.y * cell;
            
            ctx.fillStyle = 'rgba(0,0,0,0.3)';
            ctx.beginPath();
            ctx.ellipse(px + cell/2, py + cell - 4, cell * 0.3, 4, 0, 0, Math.PI * 2);
            ctx.fill();
            
            const gradient = ctx.createRadialGradient(
                px + cell/2, py + cell/2, 0,
                px + cell/2, py + cell/2, cell/2
            );
            gradient.addColorStop(0, '#8B7355');
            gradient.addColorStop(1, '#5C4033');
            ctx.fillStyle = gradient;
            ctx.beginPath();
            ctx.roundRect(px + 3, py + 3, cell - 6, cell - 6, 4);
            ctx.fill();
            
            ctx.font = `${cell * 0.5}px Arial`;
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(obs.item, px + cell/2, py + cell/2 - 2);
            
            if (obs.hp > 1) {
                ctx.fillStyle = '#ff6b35';
                ctx.font = `${cell * 0.25}px Arial`;
                ctx.fillText(`❤️${obs.hp}`, px + cell/2, py + cell - 6);
            }
            
            ctx.strokeStyle = 'rgba(255,107,53,0.3)';
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.roundRect(px + 3, py + 3, cell - 6, cell - 6, 4);
            ctx.stroke();
        }
        
        for (const car of this.bossCars) {
            const px = car.x * cell;
            const py = car.y * cell;
            
            ctx.fillStyle = 'rgba(0,0,0,0.3)';
            ctx.beginPath();
            ctx.ellipse(px + cell/2, py + cell - 4, cell * 0.3, 4, 0, 0, Math.PI * 2);
            ctx.fill();
            
            const glow = ctx.createRadialGradient(
                px + cell/2, py + cell/2, 0,
                px + cell/2, py + cell/2, cell * 0.5
            );
            glow.addColorStop(0, 'rgba(255,0,0,0.2)');
            glow.addColorStop(1, 'rgba(255,0,0,0)');
            ctx.fillStyle = glow;
            ctx.beginPath();
            ctx.arc(px + cell/2, py + cell/2, cell * 0.5, 0, Math.PI * 2);
            ctx.fill();
            
            const carGradient = ctx.createLinearGradient(px, py, px + cell, py + cell);
            carGradient.addColorStop(0, '#cc0000');
            carGradient.addColorStop(0.5, '#ff0000');
            carGradient.addColorStop(1, '#990000');
            ctx.fillStyle = carGradient;
            ctx.beginPath();
            ctx.roundRect(px + 4, py + 4, cell - 8, cell - 8, 6);
            ctx.fill();
            
            ctx.fillStyle = '#ffd700';
            ctx.beginPath();
            ctx.arc(px + 8, py + cell/2, 3, 0, Math.PI * 2);
            ctx.fill();
            ctx.beginPath();
            ctx.arc(px + cell - 8, py + cell/2, 3, 0, Math.PI * 2);
            ctx.fill();
            
            ctx.font = `${cell * 0.35}px Arial`;
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(car.type || '🚗', px + cell/2, py + cell/2);
            
            ctx.fillStyle = 'rgba(255,0,0,0.5)';
            ctx.strokeStyle = 'rgba(255,0,0,0.3)';
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.roundRect(px + 2, py + 2, cell - 4, cell - 4, 6);
            ctx.stroke();
        }
        
        for (const bomb of this.bombs) {
            if (bomb.exploded) continue;
            const px = bomb.x * cell;
            const py = bomb.y * cell;
            
            const secondsLeft = Math.ceil(bomb.timer / 60);
            const progress = 1 - (bomb.timer / bomb.maxTimer);
            const pulseSpeed = 0.1 + (1 - bomb.timer / bomb.maxTimer) * 0.3;
            const pulse = 1 + Math.sin(bomb.sparkTimer * pulseSpeed) * 0.08;
            
            const glowIntensity = 0.2 + progress * 0.5;
            const glow = ctx.createRadialGradient(
                px + cell/2, py + cell/2, 0,
                px + cell/2, py + cell/2, cell * 0.6 * pulse
            );
            glow.addColorStop(0, `rgba(255,0,0,${glowIntensity})`);
            glow.addColorStop(0.5, `rgba(255,50,0,${glowIntensity * 0.5})`);
            glow.addColorStop(1, 'rgba(255,0,0,0)');
            ctx.fillStyle = glow;
            ctx.beginPath();
            ctx.arc(px + cell/2, py + cell/2, cell * 0.6 * pulse, 0, Math.PI * 2);
            ctx.fill();
            
            const gradient = ctx.createRadialGradient(
                px + cell/2 - 4, py + cell/2 - 4, 0,
                px + cell/2, py + cell/2, cell * 0.38 * pulse
            );
            gradient.addColorStop(0, '#ff6b35');
            gradient.addColorStop(0.5, '#cc0000');
            gradient.addColorStop(1, '#660000');
            ctx.fillStyle = gradient;
            ctx.beginPath();
            ctx.arc(px + cell/2, py + cell/2, cell * 0.38 * pulse, 0, Math.PI * 2);
            ctx.fill();
            
            ctx.strokeStyle = `rgba(255,100,0,${0.3 + progress * 0.5})`;
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(px + cell/2, py + cell/2, cell * 0.38 * pulse, 0, Math.PI * 2);
            ctx.stroke();
            
            const sparkSize = 3 + Math.random() * 4;
            const sparkX = px + cell/2 + 6 * Math.sin(bomb.sparkTimer * 0.2);
            const sparkY = py + cell/2 - cell * 0.38 * pulse;
            
            const sparkGlow = ctx.createRadialGradient(
                sparkX, sparkY, 0,
                sparkX, sparkY, sparkSize * 3
            );
            sparkGlow.addColorStop(0, `rgba(255,200,100,${0.6 + progress * 0.4})`);
            sparkGlow.addColorStop(0.5, `rgba(255,100,0,${0.3 + progress * 0.3})`);
            sparkGlow.addColorStop(1, 'rgba(255,0,0,0)');
            ctx.fillStyle = sparkGlow;
            ctx.beginPath();
            ctx.arc(sparkX, sparkY, sparkSize * 3, 0, Math.PI * 2);
            ctx.fill();
            
            ctx.fillStyle = '#ffd700';
            ctx.beginPath();
            ctx.arc(sparkX, sparkY, sparkSize, 0, Math.PI * 2);
            ctx.fill();
            
            ctx.strokeStyle = '#6b4c3b';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(px + cell/2, py + cell/2 - cell * 0.35 * pulse);
            ctx.quadraticCurveTo(
                px + cell/2 + 10 * Math.sin(bomb.sparkTimer * 0.15),
                py + cell/2 - cell * 0.5 * pulse,
                sparkX,
                sparkY
            );
            ctx.stroke();
            
            if (secondsLeft > 0) {
                ctx.fillStyle = 'rgba(0,0,0,0.7)';
                ctx.beginPath();
                ctx.roundRect(px + cell/2 - 12, py + cell/2 - 12, 24, 24, 12);
                ctx.fill();
                
                const timerColor = secondsLeft <= 2 ? '#ff0000' : secondsLeft <= 3 ? '#ff6b35' : '#ffffff';
                ctx.fillStyle = timerColor;
                ctx.font = `bold ${cell * 0.35}px Arial`;
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                ctx.shadowColor = `rgba(255,0,0,${secondsLeft <= 2 ? 0.8 : 0.3})`;
                ctx.shadowBlur = 10;
                ctx.fillText(secondsLeft, px + cell/2, py + cell/2 + 1);
                ctx.shadowBlur = 0;
                
                if (secondsLeft <= 2 && Math.floor(bomb.timer / 10) % 2 === 0) {
                    ctx.fillStyle = `rgba(255,0,0,${0.2 + progress * 0.3})`;
                    ctx.beginPath();
                    ctx.arc(px + cell/2, py + cell/2, cell * 0.45, 0, Math.PI * 2);
                    ctx.fill();
                }
            }
            
            ctx.fillStyle = 'rgba(0,0,0,0.3)';
            ctx.beginPath();
            ctx.ellipse(px + cell/2, py + cell - 2, cell * 0.3, 4, 0, 0, Math.PI * 2);
            ctx.fill();
        }
        
        for (const exp of this.explosions) {
            const px = exp.x * cell;
            const py = exp.y * cell;
            const progress = 1 - (exp.timer / exp.maxTimer);
            
            const layers = [
                { radius: exp.radius * 1.5, color: 'rgba(255,200,0,' },
                { radius: exp.radius * 1.1, color: 'rgba(255,100,0,' },
                { radius: exp.radius * 0.7, color: 'rgba(255,0,0,' }
            ];
            
            for (const layer of layers) {
                const alpha = (1 - progress) * 0.9;
                const gradient = ctx.createRadialGradient(
                    px + cell/2, py + cell/2, 0,
                    px + cell/2, py + cell/2, layer.radius
                );
                gradient.addColorStop(0, layer.color + alpha + ')');
                gradient.addColorStop(1, layer.color + '0)');
                ctx.fillStyle = gradient;
                ctx.beginPath();
                ctx.arc(px + cell/2, py + cell/2, layer.radius, 0, Math.PI * 2);
                ctx.fill();
            }
            
            for (let i = 0; i < 8; i++) {
                const angle = (i / 8) * Math.PI * 2 + progress * 0.5;
                const dist = exp.radius * (0.7 + Math.random() * 0.3);
                const x = px + cell/2 + Math.cos(angle) * dist;
                const y = py + cell/2 + Math.sin(angle) * dist;
                const size = 3 + (1 - progress) * 10;
                
                ctx.fillStyle = `rgba(255,255,200,${(1 - progress) * 0.7})`;
                ctx.beginPath();
                ctx.arc(x, y, size, 0, Math.PI * 2);
                ctx.fill();
            }
        }
        
        for (const p of this.particles) {
            const alpha = p.life / p.maxLife;
            ctx.globalAlpha = alpha;
            ctx.fillStyle = p.color;
            ctx.beginPath();
            ctx.arc(p.x, p.y, Math.max(p.size * alpha, 0.5), 0, Math.PI * 2);
            ctx.fill();
        }
        ctx.globalAlpha = 1;
        
        if (this.gameOver) {
            ctx.fillStyle = 'rgba(0,0,0,0.75)';
            ctx.fillRect(0, 0, size, size);
            ctx.fillStyle = '#ff0000';
            ctx.font = 'bold 40px Arial';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.shadowColor = 'rgba(255,0,0,0.5)';
            ctx.shadowBlur = 20;
            ctx.fillText('💀 GAME OVER 💀', size/2, size/2 - 30);
            ctx.shadowBlur = 0;
            ctx.fillStyle = '#ff6b35';
            ctx.font = '16px Arial';
            ctx.fillText('Toque ⭐ para reiniciar', size/2, size/2 + 40);
        }
        
        ctx.restore();
    }
    
    gameLoop() {
        if (!this.gameOver) {
            this.updateBombs();
            this.updateExplosions();
            this.updateParticles();
            this.updatePowerups();
            this.updateBossCars();
            this.updateBoss();
            
            this.updateSpritePositions();
            this.updateUI();
        }
        
        this.draw();
        requestAnimationFrame(() => this.gameLoop());
    }
}

// ============================================================
// POLYFILL
// ============================================================
if (!CanvasRenderingContext2D.prototype.roundRect) {
    CanvasRenderingContext2D.prototype.roundRect = function(x, y, w, h, radii) {
        const r = typeof radii === 'number' ? radii : (radii || 0);
        this.moveTo(x + r, y);
        this.arcTo(x + w, y, x + w, y + h, r);
        this.arcTo(x + w, y + h, x, y + h, r);
        this.arcTo(x, y + h, x, y, r);
        this.arcTo(x, y, x + w, y, r);
        return this;
    };
}

// ============================================================
// INICIALIZAR
// ============================================================
window.addEventListener('load', () => {
    renderPlayerSelect();
    updateRanking();
});

document.addEventListener('touchmove', (e) => {
    if (e.target.closest('#gameContainer') || e.target.closest('#controls')) {
        e.preventDefault();
    }
}, { passive: false });

document.addEventListener('gesturestart', (e) => e.preventDefault());