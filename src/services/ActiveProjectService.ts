const STORAGE_KEY = "manafeMe.activeProject";

export const activeProjectService = {
    get(): string | null {
        return localStorage.getItem(STORAGE_KEY);
    },
    set(projectId: string | null) {
        if (projectId) {
            localStorage.setItem(STORAGE_KEY, projectId);
        } else {
            localStorage.removeItem(STORAGE_KEY);
        }
    }
};