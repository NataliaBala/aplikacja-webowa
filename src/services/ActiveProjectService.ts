import { DatabaseService, STORES } from "./DatabaseService";

export const activeProjectService = {
    async get(): Promise<string | null> {
        const settings = await DatabaseService.getAll<{ key: string; value: string }>(STORES.SETTINGS);
        const setting = settings.find(s => s.key === "activeProject");
        return setting?.value ?? null;
    },

    async set(projectId: string | null): Promise<void> {
        if (projectId) {
            await DatabaseService.put(STORES.SETTINGS, { key: "activeProject", value: projectId });
        } else {
            const settings = await DatabaseService.getAll<{ key: string; value: string }>(STORES.SETTINGS);
            const setting = settings.find(s => s.key === "activeProject");
            if (setting) {
                await DatabaseService.delete(STORES.SETTINGS, "activeProject");
            }
        }
    }
};