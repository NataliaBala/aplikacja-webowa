import type { Notification } from "../models/Notification";
import { getStorage } from "./storage";

const storage = getStorage<Notification>('notifications');

export const notificationService = {
    getAll: () => storage.getAll(),

    async getByUser(userId: string): Promise<Notification[]> {
        const notifications = await this.getAll();
        return notifications.filter(n => n.recipientId === userId);
    },

    async getUnreadByUser(userId: string): Promise<Notification[]> {
        const notifications = await this.getAll();
        return notifications.filter(n => n.recipientId === userId && !n.isRead);
    },

    create: (notification: Omit<Notification, "id" | "date" | "isRead">) => {
        return storage.create({
            date: new Date().toISOString(),
            isRead: false,
            ...notification
        });
    },

    async markAsRead(id: string): Promise<boolean> {
        const notification = (await this.getAll()).find(n => n.id === id);
        if (!notification) return false;
        await storage.update(id, { isRead: true });
        return true;
    },

    clear: () => storage.clear()
};