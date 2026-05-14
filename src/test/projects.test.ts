import { describe, it, expect, beforeEach } from 'vitest';
import { projectStorage } from '../services/ProjectStorage';
import { DatabaseService } from '../services/DatabaseService';

describe('LAB8 E2E Tests - Projects', () => {
  beforeEach(async () => {
    await DatabaseService.init();
    await DatabaseService.clearAll();
  });

  it('should create a new project', async () => {
    const project = await projectStorage.create({
      name: 'Test Project',
      description: 'Test Description'
    });

    expect(project).toBeDefined();
    expect(project.id).toBeDefined();
    expect(project.name).toBe('Test Project');
    expect(project.description).toBe('Test Description');
  });

  it('should get all projects', async () => {
    await projectStorage.create({ name: 'Project 1', description: 'Desc 1' });
    await projectStorage.create({ name: 'Project 2', description: 'Desc 2' });

    const projects = await projectStorage.getAll();
    expect(projects.length).toBe(2);
    expect(projects[0].name).toBe('Project 1');
  });

  it('should update a project', async () => {
    const project = await projectStorage.create({
      name: 'Original',
      description: 'Original Desc'
    });

    const updated = await projectStorage.update(project.id, {
      name: 'Updated',
      description: 'Updated Desc'
    });

    expect(updated?.name).toBe('Updated');
    expect(updated?.description).toBe('Updated Desc');
  });

  it('should return undefined when updating non-existent project', async () => {
    const updated = await projectStorage.update('non-existent-id', {
      name: 'Updated',
      description: 'Updated'
    });

    expect(updated).toBeUndefined();
  });

  it('should remove a project', async () => {
    const project = await projectStorage.create({
      name: 'To Delete',
      description: 'Test'
    });

    const removed = await projectStorage.remove(project.id);
    expect(removed).toBe(true);

    const projects = await projectStorage.getAll();
    expect(projects.length).toBe(0);
  });

  it('should return false when removing non-existent project', async () => {
    const removed = await projectStorage.remove('non-existent-id');
    expect(removed).toBe(false);
  });

  it('should clear all projects', async () => {
    await projectStorage.create({ name: 'Project 1', description: 'Desc 1' });
    await projectStorage.create({ name: 'Project 2', description: 'Desc 2' });

    await projectStorage.clear();

    const projects = await projectStorage.getAll();
    expect(projects.length).toBe(0);
  });

  it('should trim whitespace from project name and description', async () => {
    const project = await projectStorage.create({
      name: '  Test Project  ',
      description: '  Test Desc  '
    });

    expect(project.name).toBe('Test Project');
    expect(project.description).toBe('Test Desc');
  });
});