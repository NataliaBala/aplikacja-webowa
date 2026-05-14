import { describe, it, expect, beforeEach } from 'vitest';
import { storyStorage } from '../services/StoryStorage';
import { taskStorage } from '../services/TaskStorage';
import { DatabaseService } from '../services/DatabaseService';

describe('LAB8 E2E Tests - Stories', () => {
  beforeEach(async () => {
    await DatabaseService.init();
    await DatabaseService.clearAll();
  });

  it('should create a new story', async () => {
    const story = await storyStorage.create({
      name: 'Test Story',
      description: 'Test Description',
      priority: 'wysoki',
      projectId: 'project-1',
      status: 'todo',
      ownerId: 'user-1'
    });

    expect(story).toBeDefined();
    expect(story.id).toBeDefined();
    expect(story.name).toBe('Test Story');
    expect(story.createdAt).toBeDefined();
  });

  it('should get all stories', async () => {
    await storyStorage.create({
      name: 'Story 1',
      description: 'Desc 1',
      priority: 'średni',
      projectId: 'project-1',
      status: 'todo',
      ownerId: 'user-1'
    });

    await storyStorage.create({
      name: 'Story 2',
      description: 'Desc 2',
      priority: 'niski',
      projectId: 'project-1',
      status: 'doing',
      ownerId: 'user-1'
    });

    const stories = await storyStorage.getAll();
    expect(stories.length).toBe(2);
  });

  it('should get stories by project', async () => {
    await storyStorage.create({
      name: 'Story 1',
      description: 'Desc',
      priority: 'średni',
      projectId: 'project-1',
      status: 'todo',
      ownerId: 'user-1'
    });

    await storyStorage.create({
      name: 'Story 2',
      description: 'Desc',
      priority: 'średni',
      projectId: 'project-2',
      status: 'todo',
      ownerId: 'user-1'
    });

    const stories = await storyStorage.getByProject('project-1');
    expect(stories.length).toBe(1);
    expect(stories[0].name).toBe('Story 1');
  });

  it('should update a story', async () => {
    const story = await storyStorage.create({
      name: 'Original',
      description: 'Original Desc',
      priority: 'niski',
      projectId: 'project-1',
      status: 'todo',
      ownerId: 'user-1'
    });

    const updated = await storyStorage.update(story.id, {
      name: 'Updated',
      priority: 'wysoki'
    });

    expect(updated?.name).toBe('Updated');
    expect(updated?.priority).toBe('wysoki');
  });

  it('should update story status based on tasks', async () => {
    const story = await storyStorage.create({
      name: 'Test Story',
      description: 'Test',
      priority: 'średni',
      projectId: 'project-1',
      status: 'todo',
      ownerId: 'user-1'
    });

    // Create a task
    await taskStorage.create({
      name: 'Task 1',
      description: 'Test Task',
      priority: 'średni',
      storyId: story.id,
      estimatedHours: 5,
      status: 'done'
    });

    // Update story status based on tasks
    await storyStorage.updateStatusBasedOnTasks(story.id);

    const updated = await storyStorage.getAll();
    const updatedStory = updated.find(s => s.id === story.id);
    expect(updatedStory?.status).toBe('done');
  });

  it('should remove a story', async () => {
    const story = await storyStorage.create({
      name: 'To Delete',
      description: 'Test',
      priority: 'średni',
      projectId: 'project-1',
      status: 'todo',
      ownerId: 'user-1'
    });

    const removed = await storyStorage.remove(story.id);
    expect(removed).toBe(true);

    const stories = await storyStorage.getAll();
    expect(stories.length).toBe(0);
  });
});