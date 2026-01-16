/**
 * 用户认证模块 - auth.js
 * 处理用户登录、注册和会话管理
 */

const Auth = {
    // 当前登录用户的会话数据
    currentSession: null,
    // 游客数据（内存存储）
    guestData: null,

    /** 初始化认证模块 */
    init() {
        const username = Storage.getCurrentUser();
        if (username) {
            const user = Storage.getUser(username);
            if (user) {
                this.currentSession = { username: username, loginTime: new Date() };
                return user;
            }
        }
        return null;
    },

    /** 用户登录或注册 */
    login(username, password = '') {
        username = username.trim();
        if (!username) return { success: false, message: '请输入用户名' };
        if (username.length < 2) return { success: false, message: '用户名至少需要2个字符' };
        if (username.length > 20) return { success: false, message: '用户名不能超过20个字符' };

        let user = Storage.getUser(username);
        let isNewUser = false;

        if (user) {
            if (user.password && user.password !== password) {
                return { success: false, message: '密码错误' };
            }
        } else {
            user = Storage.createUser(username, password);
            isNewUser = true;
        }

        const loginTime = new Date().toISOString();
        Storage.updateUser(username, { lastLogin: loginTime });
        Storage.setCurrentUser(username);
        this.currentSession = { username: username, loginTime: new Date(loginTime) };
        this.guestData = null;

        return { success: true, message: isNewUser ? '注册成功！' : '登录成功！', user, isNewUser };
    },

    /** 用户登出 */
    logout() {
        Storage.clearCurrentUser();
        this.currentSession = null;
        this.guestData = null;
    },

    /** 获取当前登录用户 */
    getCurrentUser() {
        if (!this.currentSession) return null;
        if (this.isGuest()) return this.guestData;
        return Storage.getUser(this.currentSession.username);
    },

    /** 获取当前用户名 */
    getCurrentUsername() {
        return this.currentSession?.username || null;
    },

    /** 检查是否已登录 */
    isLoggedIn() {
        return this.currentSession !== null;
    },

    /** 检查是否是游客 */
    isGuest() {
        return this.currentSession?.isGuest === true;
    },

    /** 获取本次登录时间（格式化） */
    getLoginTime() {
        if (!this.currentSession?.loginTime) return '--:--';
        const time = this.currentSession.loginTime;
        return `${time.getHours().toString().padStart(2, '0')}:${time.getMinutes().toString().padStart(2, '0')}`;
    },

    /** 获取用户统计数据 */
    getUserStats() {
        const username = this.getCurrentUsername();
        if (!username) return { highScore: 0, totalGames: 0, totalScore: 0, loginTime: '--:--' };

        if (this.isGuest() && this.guestData) {
            return {
                highScore: this.guestData.highScore || 0,
                totalGames: this.guestData.totalGames || 0,
                totalScore: this.guestData.totalScore || 0,
                loginTime: this.getLoginTime()
            };
        }
        const stats = Storage.getUserStats(username);
        stats.loginTime = this.getLoginTime();
        return stats;
    },

    /** 获取用户游戏记录 */
    getGameRecords() {
        const username = this.getCurrentUsername();
        if (!username) return [];
        if (this.isGuest() && this.guestData) return this.guestData.records || [];
        return Storage.getGameRecords(username);
    },

    /** 保存游戏记录 */
    saveGameRecord(score, duration) {
        const username = this.getCurrentUsername();
        if (!username) return;

        const record = {
            score: score,
            duration: duration,
            date: new Date().toLocaleDateString('zh-CN'),
            time: new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })
        };

        if (this.isGuest() && this.guestData) {
            // 游客模式：存入内存
            this.guestData.records = this.guestData.records || [];
            this.guestData.records.unshift(record);
            if (this.guestData.records.length > 20) this.guestData.records = this.guestData.records.slice(0, 20);
            this.guestData.highScore = Math.max(this.guestData.highScore || 0, score);
            this.guestData.totalGames = (this.guestData.totalGames || 0) + 1;
            this.guestData.totalScore = (this.guestData.totalScore || 0) + score;
        } else {
            // 正常用户：存入LocalStorage
            Storage.addGameRecord(username, record);
        }
    },

    /** 游客登录 */
    guestLogin() {
        const guestName = '游客' + Math.floor(Math.random() * 10000);
        this.guestData = { username: guestName, highScore: 0, totalGames: 0, totalScore: 0, records: [] };
        this.currentSession = { username: guestName, loginTime: new Date(), isGuest: true };
        return { success: true, message: '欢迎游客！', user: this.guestData, isGuest: true };
    }
};

window.Auth = Auth;
