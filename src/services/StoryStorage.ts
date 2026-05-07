import type { Story } from "../models/Story";
import { taskStorage } from "./TaskStorage";

const STORAGE_KEY = "manafeMe.stories";

function read(): Story[] {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    try {
        return JSON.parse(raw) as Story[];
    } catch {
        return [];
    }
}

function write(stories: Story[]) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(stories));
}

export const storyStorage = {
    getAll(): Story[] {
        return read();
    },
    getByProject(projectId: string): Story[] {
        return read().filter(s => s.projectId === projectId);
    },
    create(input: Omit<Story, "id" | "createdAt">): Story {
        const stories = read();
        const newStory: Story = {
            id: crypto.randomUUID(),
            createdAt: new Date().toISOString(),
            ...input
        };
        stories.unshift(newStory);
        write(stories);
        return newStory;
    },
    update(id: string, patch: Partial<Omit<Story, "id" | "createdAt">>): Story | undefined {
        const stories = read();
        const idx = stories.findIndex(s => s.id === id);
        if (idx === -1) return undefined;

        stories[idx] = {
            ...stories[idx],
            ...patch
        };
        write(stories);
        return stories[idx];
    },
    updateStatusBasedOnTasks(storyId: string) {
        const story = read().find(s => s.id === storyId);
        if (!story) return;

        const tasks = taskStorage.getByStory(storyId);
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
            this.update(storyId, { status: newStatus });
        }
    },
    remove(id: string): boolean {
        const stories = read();
        const next = stories.filter(s => s.id !== id);
        if (next.length === stories.length) {
            return false;
        }
        write(next);
        return true;
    },
    clear() {
        localStorage.removeItem(STORAGE_KEY);
    }
};