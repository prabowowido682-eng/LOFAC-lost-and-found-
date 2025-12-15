// Storage Manager for handling localStorage operations
export class StorageManager {
    static KEYS = {
        USERS: 'lofac_users',
        LOST_ITEMS: 'lofac_lost_items',
        FOUND_ITEMS: 'lofac_found_items',
        NOTIFICATIONS: 'lofac_notifications',
        CURRENT_USER: 'lofac_current_user'
    };

    static init() {
        // Initialize storage if not exists
        if (!localStorage.getItem(this.KEYS.USERS)) {
            localStorage.setItem(this.KEYS.USERS, JSON.stringify([
                {
                    id: 'admin001',
                    name: 'Admin',
                    email: 'admin@kampus.ac.id',
                    password: 'admin123',
                    role: 'admin',
                    reputation: 100,
                    badges: ['trusted', 'helper'],
                    createdAt: new Date().toISOString()
                }
            ]));
        }
        
        if (!localStorage.getItem(this.KEYS.LOST_ITEMS)) {
            localStorage.setItem(this.KEYS.LOST_ITEMS, JSON.stringify([]));
        }
        
        if (!localStorage.getItem(this.KEYS.FOUND_ITEMS)) {
            localStorage.setItem(this.KEYS.FOUND_ITEMS, JSON.stringify([]));
        }
        
        if (!localStorage.getItem(this.KEYS.NOTIFICATIONS)) {
            localStorage.setItem(this.KEYS.NOTIFICATIONS, JSON.stringify([]));
        }
    }

    static getUsers() {
        return JSON.parse(localStorage.getItem(this.KEYS.USERS) || '[]');
    }

    static saveUsers(users) {
        localStorage.setItem(this.KEYS.USERS, JSON.stringify(users));
    }

    static getCurrentUser() {
        const userJson = localStorage.getItem(this.KEYS.CURRENT_USER);
        return userJson ? JSON.parse(userJson) : null;
    }

    static setCurrentUser(user) {
        localStorage.setItem(this.KEYS.CURRENT_USER, JSON.stringify(user));
    }

    static logout() {
        localStorage.removeItem(this.KEYS.CURRENT_USER);
    }

    static getLostItems() {
        return JSON.parse(localStorage.getItem(this.KEYS.LOST_ITEMS) || '[]');
    }

    static saveLostItems(items) {
        localStorage.setItem(this.KEYS.LOST_ITEMS, JSON.stringify(items));
    }

    static getFoundItems() {
        return JSON.parse(localStorage.getItem(this.KEYS.FOUND_ITEMS) || '[]');
    }

    static saveFoundItems(items) {
        localStorage.setItem(this.KEYS.FOUND_ITEMS, JSON.stringify(items));
    }

    static getAllItems() {
        const lostItems = this.getLostItems().map(item => ({...item, type: 'lost'}));
        const foundItems = this.getFoundItems().map(item => ({...item, type: 'found'}));
        const allItems = [...lostItems, ...foundItems];
        
        // Sort by date (newest first)
        allItems.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        
        return allItems;
    }

    static getItemById(id) {
        const allItems = this.getAllItems();
        return allItems.find(item => item.id === id);
    }

    static addItem(item, type) {
        if (type === 'lost') {
            const items = this.getLostItems();
            items.push(item);
            this.saveLostItems(items);
        } else {
            const items = this.getFoundItems();
            items.push(item);
            this.saveFoundItems(items);
        }
        
        // Create notification for all users
        this.createNotification({
            message: `Barang baru dilaporkan: ${item.title}`,
            type: type,
            itemId: item.id,
            timestamp: new Date().toISOString()
        });
    }

    static updateItem(id, updates, type) {
        if (type === 'lost') {
            const items = this.getLostItems();
            const index = items.findIndex(item => item.id === id);
            if (index !== -1) {
                items[index] = {...items[index], ...updates};
                this.saveLostItems(items);
            }
        } else {
            const items = this.getFoundItems();
            const index = items.findIndex(item => item.id === id);
            if (index !== -1) {
                items[index] = {...items[index], ...updates};
                this.saveFoundItems(items);
            }
        }
    }

    static deleteItem(id, type) {
        if (type === 'lost') {
            const items = this.getLostItems();
            const filtered = items.filter(item => item.id !== id);
            this.saveLostItems(filtered);
        } else {
            const items = this.getFoundItems();
            const filtered = items.filter(item => item.id !== id);
            this.saveFoundItems(filtered);
        }
    }

    static getNotifications(userId = null) {
        const notifications = JSON.parse(localStorage.getItem(this.KEYS.NOTIFICATIONS) || '[]');
        if (userId) {
            return notifications.filter(n => !n.userId || n.userId === userId);
        }
        return notifications;
    }

    static createNotification(notification) {
        const notifications = this.getNotifications();
        notifications.push({
            id: this.generateId(),
            ...notification,
            read: false
        });
        localStorage.setItem(this.KEYS.NOTIFICATIONS, JSON.stringify(notifications));
    }

    static markNotificationAsRead(notificationId) {
        const notifications = this.getNotifications();
        const notification = notifications.find(n => n.id === notificationId);
        if (notification) {
            notification.read = true;
            localStorage.setItem(this.KEYS.NOTIFICATIONS, JSON.stringify(notifications));
        }
    }

    static getStatistics() {
        const lostItems = this.getLostItems();
        const foundItems = this.getFoundItems();
        const users = this.getUsers();
        
        const totalReturned = [...lostItems, ...foundItems].filter(item => item.status === 'returned').length;
        
        return {
            totalLost: lostItems.length,
            totalFound: foundItems.length,
            totalReturned: totalReturned,
            totalUsers: users.length
        };
    }

    static generateId() {
        return 'id_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    }

    static updateUserReputation(userId, points) {
        const users = this.getUsers();
        const user = users.find(u => u.id === userId);
        if (user) {
            user.reputation = (user.reputation || 0) + points;
            
            // Check for badge unlocks
            if (user.reputation >= 50 && !user.badges.includes('helper')) {
                user.badges.push('helper');
            }
            if (user.reputation >= 100 && !user.badges.includes('trusted')) {
                user.badges.push('trusted');
            }
            
            this.saveUsers(users);
            
            // Update current user if it's the same
            const currentUser = this.getCurrentUser();
            if (currentUser && currentUser.id === userId) {
                this.setCurrentUser(user);
            }
        }
    }
}

// Make it available globally
window.StorageManager = StorageManager;