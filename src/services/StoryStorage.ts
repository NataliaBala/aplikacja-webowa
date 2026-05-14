import type { Story } from "../models/Story";
import { getStorage } from "./storage";
import { taskStorage } from "./TaskStorage";

const storage = getStorage<Story>('stories');

export const storyStorage = {
    getAll: () => storage.getAll(),

    async getByProject(projectId: string): Promise<Story[]> {
        const stories = await this.getAll();
        return stories.filter(s => s.projectId === projectId);
    },

    create: (input: Omit<Story, "id" | "createdAt">) => {
        return storage.create({
            createdAt: new Date().toISOString(),
            ...input
        });
    },

    update: (id: string, patch: Partial<Omit<Story, "id" | "createdAt">>) => {
        return storage.update(id, patch);
    },

    async updateStatusBasedOnTasks(storyId: string) {
        const story = (await this.getAll()).find(s => s.id === storyId);
        if (!story) return;

        const tasks = await taskStorage.getByStory(storyId);
        if (tasks.length === 0) return;

        const allDone = tasks.every(t => t.status === "done");
        const anyDoing = tasks.some(t => t.status === "doing");

        let newStatus: Story["status"] = story.status;
        if (allDone) {
            newStatus = "done";
        } else if (anyDoing) {
            newStatus = "doing";
        }

        if (newStatus !== story.status) {
            await this.update(storyId, { status: newStatus });
        }
    },

    remove: (id: string) => storage.remove(id),

    clear: () => storage.clear()
};