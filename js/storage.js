/**
 * 数据存储模块 - storage.js
 * 使用 LocalStorage 管理用户数据和游戏记录
 */

const Storage = {
    // 存储键名常量
    KEYS: {
        USERS: 'snake_game_users',          // 用户列表
        CURRENT_USER: 'snake_game_current', // 当前登录用户
        GAME_RECORDS: 'snake_game_records'  // 游戏记录
    },

    /**
     * 获取所有用户数据
     * @returns {Object} 用户数据对象 { username: userData }
     */
    getUsers() {
        const data = localStorage.getItem(this.KEYS.USERS);
        return data ? JSON.parse(data) : {};
    },

    /**
     * 保存用户数据
     * @param {Object} users - 用户数据对象
     */
    saveUsers(users) {
        localStorage.setItem(this.KEYS.USERS, JSON.stringify(users));
    },

    /**
     * 获取单个用户数据
     * @param {string} username - 用户名
     * @returns {Object|null} 用户数据或null
     */
    getUser(username) {
        const users = this.getUsers();
        return users[username] || null;
    },

    /**
     * 创建新用户
     * @param {string} username - 用户名
     * @param {string} password - 密码（可以为空）
     * @returns {Object} 新创建的用户数据
     */
    createUser(username, password = '') {
        const users = this.getUsers();
        const newUser = {
            username: username,
            password: password, // 注意：实际项目应该加密存储
            createdAt: new Date().toISOString(),
            highScore: 0,
            totalGames: 0,
            totalScore: 0,
            lastLogin: null
        };
        users[username] = newUser;
        this.saveUsers(users);
        return newUser;
    },

    /**
     * 更新用户数据
     * @param {string} username - 用户名
     * @param {Object} updates - 要更新的字段
     * @returns {Object|null} 更新后的用户数据
     */
    updateUser(username, updates) {
        const users = this.getUsers();
        if (users[username]) {
            users[username] = { ...users[username], ...updates };
            this.saveUsers(users);
            return users[username];
        }
        return null;
    },

    /**
     * 设置当前登录用户
     * @param {string} username - 用户名
     */
    setCurrentUser(username) {
        localStorage.setItem(this.KEYS.CURRENT_USER, username);
    },

    /**
     * 获取当前登录用户名
     * @returns {string|null} 当前用户名或null
     */
    getCurrentUser() {
        return localStorage.getItem(this.KEYS.CURRENT_USER);
    },

    /**
     * 清除当前登录用户
     */
    clearCurrentUser() {
        localStorage.removeItem(this.KEYS.CURRENT_USER);
    },

    /**
     * 获取用户的游戏记录
     * @param {string} username - 用户名
     * @returns {Array} 游戏记录数组
     */
    getGameRecords(username) {
        const data = localStorage.getItem(this.KEYS.GAME_RECORDS);
        const allRecords = data ? JSON.parse(data) : {};
        return allRecords[username] || [];
    },

    /**
     * 添加游戏记录
     * @param {string} username - 用户名
     * @param {Object} record - 游戏记录
     */
    addGameRecord(username, record) {
        const data = localStorage.getItem(this.KEYS.GAME_RECORDS);
        const allRecords = data ? JSON.parse(data) : {};
        
        if (!allRecords[username]) {
            allRecords[username] = [];
        }
        
        // 添加时间戳
        record.timestamp = new Date().toISOString();
        allRecords[username].unshift(record); // 新记录放在前面
        
        // 只保留最近20条记录
        if (allRecords[username].length > 20) {
            allRecords[username] = allRecords[username].slice(0, 20);
        }
        
        localStorage.setItem(this.KEYS.GAME_RECORDS, JSON.stringify(allRecords));
        
        // 同时更新用户统计数据
        const user = this.getUser(username);
        if (user) {
            this.updateUser(username, {
                highScore: Math.max(user.highScore, record.score),
                totalGames: user.totalGames + 1,
                totalScore: user.totalScore + record.score
            });
        }
    },

    /**
     * 获取用户统计数据
     * @param {string} username - 用户名
     * @returns {Object} 统计数据
     */
    getUserStats(username) {
        const user = this.getUser(username);
        if (!user) {
            return {
                highScore: 0,
                totalGames: 0,
                totalScore: 0,
                lastLogin: null
            };
        }
        return {
            highScore: user.highScore || 0,
            totalGames: user.totalGames || 0,
            totalScore: user.totalScore || 0,
            lastLogin: user.lastLogin
        };
    }
};

// 导出供其他模块使用
window.Storage = Storage;
