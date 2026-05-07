import type { Notification } from "../models/Notification";

const STORAGE_KEY = "manafeMe.notifications";

function read(): Notification[] {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    try {
        return JSON.parse(raw) as Notification[];
    } catch {
        return [];
    }
}

function write(notifications: Notification[]) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(notifications));
}

export const notificationService = {
    getAll(): Notification[] {
        return read();
    },
    getByUser(userId: string): Notification[] {
        return read().filter(n => n.recipientId === userId);
    },
    getUnreadByUser(userId: string): Notification[] {
        return read().filter(n => n.recipientId === userId && !n.isRead);
    },
    create(notification: Omit<Notification, "id" | "date" | "isRead">): Notification {
        const notifications = read();
        const newNotification: Notification = {
            id: crypto.randomUUID(),
            date: new Date().toISOString(),
            isRead: false,
            ...notification
        };
        notifications.unshift(newNotification);
        write(notifications);
        return newNotification;
    },
    markAsRead(id: string): boolean {
        const notifications = read();
        const idx = notifications.findIndex(n => n.id === id);
        if (idx === -1) return false;
        notifications[idx].isRead = true;
        write(notifications);
        return true;
    },
    clear() {
        localStorage.removeItem(STORAGE_KEY);
    }
};