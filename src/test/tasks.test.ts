import { describe, it, expect, beforeEach } from 'vitest';
import { taskStorage } from '../services/TaskStorage';
import { DatabaseService } from '../services/DatabaseService';

describe('LAB8 E2E Tests - Tasks', () => {
  beforeEach(async () => {
    await DatabaseService.init();
    await DatabaseService.clearAll();
  });

  it('should create a new task', async () => {
    const task = await taskStorage.create({
      name: 'Test Task',
      description: 'Test Description',
      priority: 'wysoki',
      storyId: 'story-1',
      estimatedHours: 5,
      status: 'todo'
    });

    expect(task).toBeDefined();
    expect(task.id).toBeDefined();
    expect(task.name).toBe('Test Task');
    expect(task.createdAt).toBeDefined();
  });

  it('should get all tasks', async () => {
    await taskStorage.create({
      name: 'Task 1',
      description: 'Desc 1',
      priority: 'średni',
      storyId: 'story-1',
      estimatedHours: 3,
      status: 'todo'
    });

    await taskStorage.create({
      name: 'Task 2',
      description: 'Desc 2',
      priority: 'niski',
      storyId: 'story-1',
      estimatedHours: 2,
      status: 'doing'
    });

    const tasks = await taskStorage.getAll();
    expect(tasks.length).toBe(2);
  });

  it('should get tasks by story', async () => {
    await taskStorage.create({
      name: 'Task 1',
      description: 'Desc',
      priority: 'średni',
      storyId: 'story-1',
      estimatedHours: 3,
      status: 'todo'
    });

    await taskStorage.create({
      name: 'Task 2',
      description: 'Desc',
      priority: 'średni',
      storyId: 'story-2',
      estimatedHours: 5,
      status: 'todo'
    });

    const tasks = await taskStorage.getByStory('story-1');
    expect(tasks.length).toBe(1);
    expect(tasks[0].name).toBe('Task 1');
  });

  it('should update a task', async () => {
    const task = await taskStorage.create({
      name: 'Original',
      description: 'Original Desc',
      priority: 'niski',
      storyId: 'story-1',
      estimatedHours: 2,
      status: 'todo'
    });

    const updated = await taskStorage.update(task.id, {
      name: 'Updated',
      status: 'doing',
      assignedUserId: 'user-1'
    });

    expect(updated?.name).toBe('Updated');
    expect(updated?.status).toBe('doing');
    expect(updated?.assignedUserId).toBe('user-1');
  });

  it('should remove a task', async () => {
    const task = await taskStorage.create({
      name: 'To Delete',
      description: 'Test',
      priority: 'średni',
      storyId: 'story-1',
      estimatedHours: 5,
      status: 'todo'
    });

    const removed = await taskStorage.remove(task.id);
    expect(removed).toBe(true);

    const tasks = await taskStorage.getAll();
    expect(tasks.length).toBe(0);
  });

  it('should update task with timestamps', async () => {
    const task = await taskStorage.create({
      name: 'Test Task',
      description: 'Test',
      priority: 'średni',
      storyId: 'story-1',
      estimatedHours: 5,
      status: 'todo'
    });

    const now = new Date().toISOString();
    const updated = await taskStorage.update(task.id, {
      status: 'doing',
      startedAt: now
    });

    expect(updated?.startedAt).toBe(now);
  });

  it('should track task completion time', async () => {
    const task = await taskStorage.create({
      name: 'Test Task',
      description: 'Test',
      priority: 'średni',
      storyId: 'story-1',
      estimatedHours: 5,
      status: 'todo'
    });

    const completedAt = new Date().toISOString();
    const updated = await taskStorage.update(task.id, {
      status: 'done',
      completedAt: completedAt
    });

    expect(updated?.status).toBe('done');
    expect(updated?.completedAt).toBe(completedAt);
  });
});