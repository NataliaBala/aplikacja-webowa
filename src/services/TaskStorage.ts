import type { Task } from "../models/Task";
import { getStorage } from "./storage";

const storage = getStorage<Task>('tasks');

export const taskStorage = {
    getAll: () => storage.getAll(),

    async getByStory(storyId: string): Promise<Task[]> {
        const tasks = await this.getAll();
        return tasks.filter(t => t.storyId === storyId);
    },

    create: (input: Omit<Task, "id" | "createdAt">) => {
        return storage.create({
            createdAt: new Date().toISOString(),
            ...input
        });
    },

    update: (id: string, patch: Partial<Omit<Task, "id" | "createdAt">>) => {
        return storage.update(id, patch);
    },

    remove: (id: string) => storage.remove(id),

    clear: () => storage.clear()
};