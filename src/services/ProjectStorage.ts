import type { Project } from "../models/Project";
import { getStorage } from "./storage";

const storage = getStorage<Project>('projects');

export const projectStorage = {
  getAll: () => storage.getAll(),

  create: (input: Omit<Project, "id">) => {
    return storage.create({
      name: input.name.trim(),
      description: input.description.trim(),
    });
  },

  update: (id: string, patch: Partial<Omit<Project, "id">>) => {
    return storage.update(id, {
      name: patch.name?.trim(),
      description: patch.description?.trim(),
    });
  },

  remove: (id: string) => storage.remove(id),

  clear: () => storage.clear()
};
