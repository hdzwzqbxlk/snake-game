/**
 * 贪吃蛇游戏核心模块 - game.js
 */

const SnakeGame = {
    canvas: null,
    ctx: null,

    config: {
        gridSize: 20,
        gridCount: 20,
        initialSpeed: 150,
        speedIncrease: 5,
        minSpeed: 50
    },

    state: {
        snake: [],
        food: null,
        direction: 'right',
        nextDirection: 'right',
        score: 0,
        isRunning: false,
        isPaused: false,
        isGameOver: false,
        speed: 150,
        gameLoop: null,
        startTime: null,
    },

    colors: {
        background: '#0f172a',
        grid: 'rgba(148, 163, 184, 0.1)',
        snakeHead: '#22d3ee',
        snakeBody: '#06b6d4',
        snakeGlow: 'rgba(34, 211, 238, 0.5)',
        food: '#e879f9',
        foodGlow: 'rgba(232, 121, 249, 0.5)'
    },

    callbacks: {
        onScoreUpdate: null,
        onGameOver: null,
        onGameStart: null
    },

    init(canvas, callbacks = {}) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        this.callbacks = { ...this.callbacks, ...callbacks };
        const size = this.config.gridSize * this.config.gridCount;
        this.canvas.width = size;
        this.canvas.height = size;
        this.reset();
        this.bindKeyboard();
        this.render();
    },

    reset() {
        if (this.state.gameLoop) {
            clearInterval(this.state.gameLoop);
            this.state.gameLoop = null;
        }
        const centerX = Math.floor(this.config.gridCount / 2);
        const centerY = Math.floor(this.config.gridCount / 2);
        this.state.snake = [
            { x: centerX, y: centerY },
            { x: centerX - 1, y: centerY },
            { x: centerX - 2, y: centerY }
        ];
        this.state.direction = 'right';
        this.state.nextDirection = 'right';
        this.state.score = 0;
        this.state.isRunning = false;
        this.state.isPaused = false;
        this.state.isGameOver = false;
        this.state.speed = this.config.initialSpeed;
        this.state.startTime = null;
        this.spawnFood();
    },

    start() {
        if (this.state.isRunning && !this.state.isPaused) return;
        if (this.state.isGameOver) this.reset();
        this.state.isRunning = true;
        this.state.isPaused = false;
        this.state.startTime = this.state.startTime || Date.now();
        this.state.gameLoop = setInterval(() => this.update(), this.state.speed);
        if (this.callbacks.onGameStart) this.callbacks.onGameStart();
    },

    pause() {
        if (!this.state.isRunning || this.state.isGameOver) return;
        this.state.isPaused = true;
        if (this.state.gameLoop) {
            clearInterval(this.state.gameLoop);
            this.state.gameLoop = null;
        }
    },

    resume() {
        if (!this.state.isPaused || this.state.isGameOver) return;
        this.state.isPaused = false;
        this.state.gameLoop = setInterval(() => this.update(), this.state.speed);
    },

    togglePause() {
        if (this.state.isPaused) this.resume();
        else this.pause();
    },

    update() {
        if (!this.state.isRunning || this.state.isPaused) return;
        this.state.direction = this.state.nextDirection;
        const head = { ...this.state.snake[0] };
        switch (this.state.direction) {
            case 'up': head.y--; break;
            case 'down': head.y++; break;
            case 'left': head.x--; break;
            case 'right': head.x++; break;
        }
        if (this.checkCollision(head)) { this.gameOver(); return; }
        this.state.snake.unshift(head);
        if (head.x === this.state.food.x && head.y === this.state.food.y) {
            this.state.score += 10;
            this.spawnFood();
            this.increaseSpeed();
            if (this.callbacks.onScoreUpdate) this.callbacks.onScoreUpdate(this.state.score);
        } else {
            this.state.snake.pop();
        }
        this.render();
    },

    checkCollision(head) {
        if (head.x < 0 || head.x >= this.config.gridCount || head.y < 0 || head.y >= this.config.gridCount) return true;
        for (let i = 0; i < this.state.snake.length; i++) {
            if (this.state.snake[i].x === head.x && this.state.snake[i].y === head.y) return true;
        }
        return false;
    },

    spawnFood() {
        const gridCount = this.config.gridCount;
        let newFood;
        do {
            newFood = { x: Math.floor(Math.random() * gridCount), y: Math.floor(Math.random() * gridCount) };
        } while (this.isOnSnake(newFood));
        this.state.food = newFood;
    },

    isOnSnake(pos) {
        return this.state.snake.some(s => s.x === pos.x && s.y === pos.y);
    },

    increaseSpeed() {
        if (this.state.speed > this.config.minSpeed) {
            this.state.speed = Math.max(this.config.minSpeed, this.state.speed - this.config.speedIncrease);
            if (this.state.gameLoop) {
                clearInterval(this.state.gameLoop);
                this.state.gameLoop = setInterval(() => this.update(), this.state.speed);
            }
        }
    },

    gameOver() {
        this.state.isRunning = false;
        this.state.isGameOver = true;
        if (this.state.gameLoop) { clearInterval(this.state.gameLoop); this.state.gameLoop = null; }
        const duration = Math.floor((Date.now() - this.state.startTime) / 1000);
        if (this.callbacks.onGameOver) this.callbacks.onGameOver(this.state.score, duration);
        this.render();
    },

    render() {
        const ctx = this.ctx;
        const gs = this.config.gridSize;
        const w = this.canvas.width, h = this.canvas.height;
        ctx.fillStyle = this.colors.background;
        ctx.fillRect(0, 0, w, h);
        ctx.strokeStyle = this.colors.grid;
        ctx.lineWidth = 1;
        for (let i = 0; i <= this.config.gridCount; i++) {
            const pos = i * gs;
            ctx.beginPath(); ctx.moveTo(pos, 0); ctx.lineTo(pos, h); ctx.stroke();
            ctx.beginPath(); ctx.moveTo(0, pos); ctx.lineTo(w, pos); ctx.stroke();
        }
        if (this.state.food) {
            const fx = this.state.food.x * gs + gs / 2, fy = this.state.food.y * gs + gs / 2;
            ctx.shadowColor = this.colors.foodGlow; ctx.shadowBlur = 15;
            ctx.fillStyle = this.colors.food;
            ctx.beginPath(); ctx.arc(fx, fy, gs / 2 - 2, 0, Math.PI * 2); ctx.fill();
            ctx.shadowBlur = 0;
        }
        this.state.snake.forEach((seg, i) => {
            const x = seg.x * gs, y = seg.y * gs, p = 2;
            if (i === 0) { ctx.shadowColor = this.colors.snakeGlow; ctx.shadowBlur = 10; ctx.fillStyle = this.colors.snakeHead; }
            else { ctx.shadowBlur = 0; ctx.fillStyle = `rgba(6, 182, 212, ${1 - (i / this.state.snake.length) * 0.5})`; }
            this.roundRect(ctx, x + p, y + p, gs - p * 2, gs - p * 2, 4); ctx.fill();
        });
        ctx.shadowBlur = 0;
    },

    roundRect(ctx, x, y, w, h, r) {
        ctx.beginPath();
        ctx.moveTo(x + r, y); ctx.lineTo(x + w - r, y);
        ctx.quadraticCurveTo(x + w, y, x + w, y + r);
        ctx.lineTo(x + w, y + h - r); ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
        ctx.lineTo(x + r, y + h); ctx.quadraticCurveTo(x, y + h, x, y + h - r);
        ctx.lineTo(x, y + r); ctx.quadraticCurveTo(x, y, x + r, y);
        ctx.closePath();
    },

    bindKeyboard() {
        document.addEventListener('keydown', (e) => {
            if (e.code === 'Space') {
                e.preventDefault();
                if (!this.state.isRunning || this.state.isGameOver) this.start();
                else this.togglePause();
                return;
            }
            if (!this.state.isRunning || this.state.isPaused) return;
            const keyMap = { 'ArrowUp': 'up', 'ArrowDown': 'down', 'ArrowLeft': 'left', 'ArrowRight': 'right', 'KeyW': 'up', 'KeyS': 'down', 'KeyA': 'left', 'KeyD': 'right' };
            const newDir = keyMap[e.code];
            if (newDir) { e.preventDefault(); this.setDirection(newDir); }
        });
    },

    setDirection(dir) {
        const opp = { 'up': 'down', 'down': 'up', 'left': 'right', 'right': 'left' };
        if (opp[dir] !== this.state.direction) this.state.nextDirection = dir;
    },

    getScore() { return this.state.score; },
    getState() { return { isRunning: this.state.isRunning, isPaused: this.state.isPaused, isGameOver: this.state.isGameOver, score: this.state.score }; }
};

window.SnakeGame = SnakeGame;
