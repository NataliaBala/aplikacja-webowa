import type { Project } from "../models/Project";
const STORAGE_KEY = "manafeMe.projects";

function read(): Project[] {
    const raw = localStorage.getItem(STORAGE_KEY);
    if(!raw) return [];
    try {
        return JSON.parse(raw) as Project[];

    }catch {
        return[];
    }
}

function write(projects: Project[]) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(projects));

}

export const projectStorage = {
    getAll(): Project[] {
        return read();
    },
    create(input: Omit<Project, "id">): Project {
        const projects = read();
        const newProject: Project = {
            id: crypto.randomUUID(),
            name: input.name.trim(),
            description: input.description.trim(),

        };
        projects.unshift(newProject);
        write(projects);
        return newProject;
    },

    update(id: string, patch: Omit<Project, "id">): Project | undefined {
        const projects = read();
        const idx =  projects.findIndex(p => p.id ==id);
        if(idx === -1)return undefined;

        projects[idx] = {
            ...projects[idx],
            name: patch.name.trim(),
            description: patch.description.trim(),
        };
        write(projects);
        return projects[idx];
    },
   remove(id: string): boolean {
 const projects = read();
 const next = projects.filter(p => p.id !== id);
 if (next.length === projects.length) {
   return false; 
 }
 write(next); 
 return true;
},

    clear() {
        localStorage.removeItem(STORAGE_KEY);
    }
};
