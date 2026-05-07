import type { Task } from "../models/Task";

const STORAGE_KEY = "manafeMe.tasks";

function read(): Task[] {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    try {
        return JSON.parse(raw) as Task[];
    } catch {
        return [];
    }
}

function write(tasks: Task[]) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

export const taskStorage = {
    getAll(): Task[] {
        return read();
    },
    getByStory(storyId: string): Task[] {
        return read().filter(t => t.storyId === storyId);
    },
    create(input: Omit<Task, "id" | "createdAt">): Task {
        const tasks = read();
        const newTask: Task = {
            id: crypto.randomUUID(),
            createdAt: new Date().toISOString(),
            ...input
        };
        tasks.unshift(newTask);
        write(tasks);
        return newTask;
    },
    update(id: string, patch: Partial<Omit<Task, "id" | "createdAt">>): Task | undefined {
        const tasks = read();
        const idx = tasks.findIndex(t => t.id === id);
        if (idx === -1) return undefined;

        tasks[idx] = {
            ...tasks[idx],
            ...patch
        };
        write(tasks);
        return tasks[idx];
    },
    remove(id: string): boolean {
        const tasks = read();
        const next = tasks.filter(t => t.id !== id);
        if (next.length === tasks.length) {
            return false;
        }
        write(next);
        return true;
    },
    clear() {
        localStorage.removeItem(STORAGE_KEY);
    }
};