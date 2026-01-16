/**
 * 应用入口模块 - app.js
 * 初始化应用、管理页面切换和UI交互
 */

const App = {
    // DOM 元素缓存
    elements: {},

    /** 初始化应用 */
    init() {
        this.cacheElements();
        this.bindEvents();
        this.checkAuth();
    },

    /** 缓存DOM元素 */
    cacheElements() {
        this.elements = {
            // 页面
            loginScreen: document.getElementById('login-screen'),
            gameScreen: document.getElementById('game-screen'),
            // 登录表单
            usernameInput: document.getElementById('username'),
            passwordInput: document.getElementById('password'),
            loginBtn: document.getElementById('login-btn'),
            guestBtn: document.getElementById('guest-btn'),
            // 游戏界面
            currentUser: document.getElementById('current-user'),
            currentScore: document.getElementById('current-score'),
            highScore: document.getElementById('high-score'),
            logoutBtn: document.getElementById('logout-btn'),
            // 游戏控制
            gameCanvas: document.getElementById('game-canvas'),
            gameOverlay: document.getElementById('game-overlay'),
            overlayTitle: document.getElementById('overlay-title'),
            overlayMessage: document.getElementById('overlay-message'),
            overlayScore: document.getElementById('overlay-score'),
            startBtn: document.getElementById('start-btn'),
            pauseBtn: document.getElementById('pause-btn'),
            restartBtn: document.getElementById('restart-btn'),
            // 游戏记录
            totalGames: document.getElementById('total-games'),
            totalScore: document.getElementById('total-score'),
            loginTime: document.getElementById('login-time'),
            gameHistory: document.getElementById('game-history'),
            // 移动端控制
            mobileControls: document.querySelector('.mobile-controls')
        };
    },

    /** 绑定事件 */
    bindEvents() {
        // 登录按钮
        this.elements.loginBtn.addEventListener('click', () => this.handleLogin());
        // 回车登录
        this.elements.usernameInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.handleLogin();
        });
        this.elements.passwordInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.handleLogin();
        });
        // 登出
        this.elements.logoutBtn.addEventListener('click', () => this.handleLogout());
        // 游客登录
        this.elements.guestBtn.addEventListener('click', () => this.handleGuestLogin());
        // 游戏控制按钮
        this.elements.startBtn.addEventListener('click', () => this.startGame());
        this.elements.pauseBtn.addEventListener('click', () => this.togglePause());
        this.elements.restartBtn.addEventListener('click', () => this.restartGame());
        // 移动端控制
        document.querySelectorAll('.control-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const dir = btn.dataset.direction;
                if (dir) SnakeGame.setDirection(dir);
            });
        });
        // 检测移动设备
        if ('ontouchstart' in window) {
            this.elements.mobileControls.classList.remove('hidden');
        }
    },

    /** 检查登录状态 */
    checkAuth() {
        const user = Auth.init();
        if (user) {
            this.showGameScreen();
        } else {
            this.showLoginScreen();
        }
    },

    /** 处理登录 */
    handleLogin() {
        const username = this.elements.usernameInput.value;
        const password = this.elements.passwordInput.value;
        const result = Auth.login(username, password);
        if (result.success) {
            this.showGameScreen();
        } else {
            alert(result.message);
        }
    },

    /** 处理登出 */
    handleLogout() {
        Auth.logout();
        SnakeGame.reset();
        this.showLoginScreen();
    },

    /** 处理游客登录 */
    handleGuestLogin() {
        Auth.guestLogin();
        this.showGameScreen();
    },

    /** 显示登录页面 */
    showLoginScreen() {
        this.elements.loginScreen.classList.remove('hidden');
        this.elements.gameScreen.classList.add('hidden');
        this.elements.usernameInput.value = '';
        this.elements.passwordInput.value = '';
        this.elements.usernameInput.focus();
    },

    /** 显示游戏页面 */
    showGameScreen() {
        this.elements.loginScreen.classList.add('hidden');
        this.elements.gameScreen.classList.remove('hidden');
        this.updateUserInfo();
        this.updateStats();
        this.updateHistory();
        this.initGame();
    },

    /** 更新用户信息显示 */
    updateUserInfo() {
        const username = Auth.getCurrentUsername();
        this.elements.currentUser.textContent = username || '玩家';
    },

    /** 更新统计数据显示 */
    updateStats() {
        const stats = Auth.getUserStats();
        this.elements.highScore.textContent = stats.highScore;
        this.elements.totalGames.textContent = stats.totalGames;
        this.elements.totalScore.textContent = stats.totalScore;
        this.elements.loginTime.textContent = stats.loginTime;
    },

    /** 更新历史记录显示 */
    updateHistory() {
        const records = Auth.getGameRecords();
        const list = this.elements.gameHistory;
        if (records.length === 0) {
            list.innerHTML = '<li class="empty-hint">暂无游戏记录</li>';
            return;
        }
        list.innerHTML = records.slice(0, 10).map(r =>
            `<li class="history-item"><span class="history-score">${r.score}分</span><span class="history-time">${r.date} ${r.time}</span></li>`
        ).join('');
    },

    /** 初始化游戏 */
    initGame() {
        SnakeGame.init(this.elements.gameCanvas, {
            onScoreUpdate: (score) => this.onScoreUpdate(score),
            onGameOver: (score, duration) => this.onGameOver(score, duration),
            onGameStart: () => this.onGameStart()
        });
        this.showOverlay('准备开始', '按 空格键 或点击下方按钮开始游戏');
    },

    /** 开始游戏 */
    startGame() {
        SnakeGame.start();
    },

    /** 切换暂停 */
    togglePause() {
        SnakeGame.togglePause();
        const state = SnakeGame.getState();
        if (state.isPaused) {
            this.elements.pauseBtn.textContent = '继续';
            this.showOverlay('已暂停', '按 空格键 继续游戏');
        } else {
            this.elements.pauseBtn.textContent = '暂停';
            this.hideOverlay();
        }
    },

    /** 重新开始 */
    restartGame() {
        SnakeGame.reset();
        SnakeGame.start();
    },

    /** 游戏开始回调 */
    onGameStart() {
        this.hideOverlay();
        this.elements.currentScore.textContent = '0';
        this.elements.startBtn.classList.add('hidden');
        this.elements.pauseBtn.classList.remove('hidden');
        this.elements.pauseBtn.textContent = '暂停';
        this.elements.restartBtn.classList.remove('hidden');
    },

    /** 分数更新回调 */
    onScoreUpdate(score) {
        this.elements.currentScore.textContent = score;
        const stats = Auth.getUserStats();
        if (score > stats.highScore) {
            this.elements.highScore.textContent = score;
        }
    },

    /** 游戏结束回调 */
    onGameOver(score, duration) {
        Auth.saveGameRecord(score, duration);
        this.updateStats();
        this.updateHistory();
        this.showOverlay('游戏结束', '点击重新开始再来一局', `本局得分: ${score}`);
        this.elements.startBtn.textContent = '再来一局';
        this.elements.startBtn.classList.remove('hidden');
        this.elements.pauseBtn.classList.add('hidden');
    },

    /** 显示覆盖层 */
    showOverlay(title, message, score = '') {
        this.elements.overlayTitle.textContent = title;
        this.elements.overlayMessage.textContent = message;
        if (score) {
            this.elements.overlayScore.textContent = score;
            this.elements.overlayScore.classList.remove('hidden');
        } else {
            this.elements.overlayScore.classList.add('hidden');
        }
        this.elements.gameOverlay.classList.remove('hidden');
    },

    /** 隐藏覆盖层 */
    hideOverlay() {
        this.elements.gameOverlay.classList.add('hidden');
    }
};

// 页面加载完成后初始化应用
document.addEventListener('DOMContentLoaded', () => App.init());
