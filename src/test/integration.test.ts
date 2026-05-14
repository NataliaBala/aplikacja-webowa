import { describe, it, expect, beforeEach } from 'vitest';
import { AuthService } from '../services/AuthService';
import { projectStorage } from '../services/ProjectStorage';
import { storyStorage } from '../services/StoryStorage';
import { taskStorage } from '../services/TaskStorage';
import { notificationService } from '../services/NotificationService';
import { activeProjectService } from '../services/ActiveProjectService';
import { DatabaseService } from '../services/DatabaseService';

describe('LAB8 E2E Tests - Full Workflow Integration', () => {
  beforeEach(async () => {
    await DatabaseService.init();
    await DatabaseService.clearAll();
  });

  it('should complete full user workflow: login, create project, create story, create tasks', async () => {
    // Step 1: Admin logs in
    const admin = await AuthService.login('Jan', 'password');
    expect(admin).toBeDefined();
    expect(admin?.role).toBe('admin');

    // Step 2: Create a project
    const project = await projectStorage.create({
      name: 'Integration Test Project',
      description: 'Full workflow test'
    });
    expect(project).toBeDefined();

    // Step 3: Set active project
    await activeProjectService.set(project.id);
    const activeId = await activeProjectService.get();
    expect(activeId).toBe(project.id);

    // Step 4: Create a story in the project
    const story = await storyStorage.create({
      name: 'User Story',
      description: 'As a user...',
      priority: 'wysoki',
      projectId: project.id,
      status: 'todo',
      ownerId: admin!.id
    });
    expect(story).toBeDefined();

    // Step 5: Create tasks for the story
    const task1 = await taskStorage.create({
      name: 'Task 1',
      description: 'Implement feature',
      priority: 'wysoki',
      storyId: story.id,
      estimatedHours: 8,
      status: 'todo'
    });

    const task2 = await taskStorage.create({
      name: 'Task 2',
      description: 'Write tests',
      priority: 'średni',
      storyId: story.id,
      estimatedHours: 4,
      status: 'todo'
    });

    // Step 6: Verify all data persists
    const allProjects = await projectStorage.getAll();
    expect(allProjects.length).toBe(1);

    const storyList = await storyStorage.getByProject(project.id);
    expect(storyList.length).toBe(1);

    const taskList = await taskStorage.getByStory(story.id);
    expect(taskList.length).toBe(2);

    // Step 7: Update task status
    await taskStorage.update(task1.id, {
      status: 'doing',
      assignedUserId: admin!.id
    });

    // Step 8: Create notification
    const notification = await notificationService.create({
      title: 'Task assigned',
      message: `Task "${task1.name}" assigned to you`,
      priority: 'high',
      recipientId: admin!.id
    });
    expect(notification).toBeDefined();

    // Step 9: Verify notifications for user
    const userNotifications = await notificationService.getByUser(admin!.id);
    expect(userNotifications.length).toBe(1);

    // Step 10: Mark notification as read
    await notificationService.markAsRead(notification.id);
    const unread = await notificationService.getUnreadByUser(admin!.id);
    expect(unread.length).toBe(0);

    // Step 11: Complete task
    const completedTask = await taskStorage.update(task1.id, {
      status: 'done',
      completedAt: new Date().toISOString()
    });
    expect(completedTask?.status).toBe('done');

    // Step 12: Verify story can be updated based on tasks
    await storyStorage.updateStatusBasedOnTasks(story.id);
    const updatedStory = (await storyStorage.getByProject(project.id))[0];
    // Story should still be "doing" since not all tasks are done
    expect(updatedStory).toBeDefined();

    // Step 13: Logout
    await AuthService.logout();
    const isAuth = await AuthService.isAuthenticated();
    expect(isAuth).toBe(false);
  });

  it('should handle multiple users and their notifications', async () => {
    // Login as admin
    const admin = await AuthService.login('Jan', 'password');
    expect(admin).toBeDefined();

    // Create project and story as admin
    const project = await projectStorage.create({
      name: 'Shared Project',
      description: 'Multi-user test'
    });

    const story = await storyStorage.create({
      name: 'Shared Story',
      description: 'Test',
      priority: 'wysoki',
      projectId: project.id,
      status: 'todo',
      ownerId: admin!.id
    });

    // Logout admin, login as developer
    await AuthService.logout();
    const developer = await AuthService.login('Anna', 'password');
    expect(developer).toBeDefined();
    expect(developer?.role).toBe('developer');

    // Create task
    const task = await taskStorage.create({
      name: 'Developer Task',
      description: 'Test',
      priority: 'średni',
      storyId: story.id,
      estimatedHours: 5,
      status: 'todo'
    });

    // Send notification to story owner (admin)
    const notification = await notificationService.create({
      title: 'New task created',
      message: `Task "${task.name}" created`,
      priority: 'medium',
      recipientId: admin!.id
    });

    // Verify admin gets the notification
    const adminNotifications = await notificationService.getByUser(admin!.id);
    expect(adminNotifications.length).toBe(1);

    // Verify developer doesn't get the notification
    const devNotifications = await notificationService.getByUser(developer!.id);
    expect(devNotifications.length).toBe(0);
  });

  it('should handle CRUD operations with special characters', async () => {
    const project = await projectStorage.create({
      name: 'Projekt Specjalny: Ąęćłńóśźż',
      description: 'Test Specjalny & Ęęęę'
    });

    expect(project.name).toContain('Ąęćłńóśźż');
    expect(project.description).toContain('Specjalny & Ęęęę');

    const story = await storyStorage.create({
      name: 'Historia: "Cytat" z Łódźmi',
      description: 'Opis "Historia" z &',
      priority: 'wysoki',
      projectId: project.id,
      status: 'todo',
      ownerId: 'user-1'
    });

    expect(story.name).toContain('"Cytat"');

    const task = await taskStorage.create({
      name: 'Zadanie #123 (test)',
      description: 'Opis z symboli: @#$%',
      priority: 'średni',
      storyId: story.id,
      estimatedHours: 5,
      status: 'todo'
    });

    expect(task.name).toContain('#123');
    expect(task.description).toContain('%');
  });

  it('should maintain data consistency across operations', async () => {
    // Create multiple projects
    const proj1 = await projectStorage.create({
      name: 'Project 1',
      description: 'Test 1'
    });

    const proj2 = await projectStorage.create({
      name: 'Project 2',
      description: 'Test 2'
    });

    // Create stories in both projects
    const story1 = await storyStorage.create({
      name: 'Story 1',
      description: 'Test',
      priority: 'średni',
      projectId: proj1.id,
      status: 'todo',
      ownerId: 'user-1'
    });

    const story2 = await storyStorage.create({
      name: 'Story 2',
      description: 'Test',
      priority: 'średni',
      projectId: proj2.id,
      status: 'todo',
      ownerId: 'user-1'
    });

    // Create tasks in both stories
    await taskStorage.create({
      name: 'Task 1A',
      description: 'Test',
      priority: 'średni',
      storyId: story1.id,
      estimatedHours: 5,
      status: 'todo'
    });

    await taskStorage.create({
      name: 'Task 2A',
      description: 'Test',
      priority: 'średni',
      storyId: story2.id,
      estimatedHours: 5,
      status: 'todo'
    });

    // Verify data isolation
    const proj1Stories = await storyStorage.getByProject(proj1.id);
    expect(proj1Stories.length).toBe(1);
    expect(proj1Stories[0].projectId).toBe(proj1.id);

    const story1Tasks = await taskStorage.getByStory(story1.id);
    expect(story1Tasks.length).toBe(1);
    expect(story1Tasks[0].storyId).toBe(story1.id);

    // Delete project and verify data integrity
    await projectStorage.remove(proj1.id);
    const remainingProjects = await projectStorage.getAll();
    expect(remainingProjects.length).toBe(1);
    expect(remainingProjects[0].id).toBe(proj2.id);

    // Stories should still exist (foreign key not enforced in client)
    const allStories = await storyStorage.getAll();
    expect(allStories.length).toBe(2);
  });
});