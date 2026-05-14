import { describe, it, expect, beforeEach } from 'vitest';
import { notificationService } from '../services/NotificationService';
import { DatabaseService } from '../services/DatabaseService';

describe('LAB8 E2E Tests - Notifications', () => {
  beforeEach(async () => {
    await DatabaseService.init();
    await DatabaseService.clearAll();
  });

  it('should create a new notification', async () => {
    const notification = await notificationService.create({
      title: 'Test Notification',
      message: 'Test Message',
      priority: 'high',
      recipientId: 'user-1'
    });

    expect(notification).toBeDefined();
    expect(notification.id).toBeDefined();
    expect(notification.title).toBe('Test Notification');
    expect(notification.isRead).toBe(false);
    expect(notification.date).toBeDefined();
  });

  it('should get all notifications', async () => {
    await notificationService.create({
      title: 'Notification 1',
      message: 'Message 1',
      priority: 'high',
      recipientId: 'user-1'
    });

    await notificationService.create({
      title: 'Notification 2',
      message: 'Message 2',
      priority: 'medium',
      recipientId: 'user-2'
    });

    const notifications = await notificationService.getAll();
    expect(notifications.length).toBe(2);
  });

  it('should get notifications by user', async () => {
    await notificationService.create({
      title: 'Notification 1',
      message: 'Message 1',
      priority: 'high',
      recipientId: 'user-1'
    });

    await notificationService.create({
      title: 'Notification 2',
      message: 'Message 2',
      priority: 'high',
      recipientId: 'user-1'
    });

    await notificationService.create({
      title: 'Notification 3',
      message: 'Message 3',
      priority: 'medium',
      recipientId: 'user-2'
    });

    const notifications = await notificationService.getByUser('user-1');
    expect(notifications.length).toBe(2);
    expect(notifications[0].recipientId).toBe('user-1');
  });

  it('should get unread notifications by user', async () => {
    const notif1 = await notificationService.create({
      title: 'Notification 1',
      message: 'Message 1',
      priority: 'high',
      recipientId: 'user-1'
    });

    await notificationService.create({
      title: 'Notification 2',
      message: 'Message 2',
      priority: 'medium',
      recipientId: 'user-1'
    });

    // Mark first notification as read
    await notificationService.markAsRead(notif1.id);

    const unread = await notificationService.getUnreadByUser('user-1');
    expect(unread.length).toBe(1);
    expect(unread[0].title).toBe('Notification 2');
  });

  it('should mark notification as read', async () => {
    const notification = await notificationService.create({
      title: 'Test Notification',
      message: 'Test Message',
      priority: 'high',
      recipientId: 'user-1'
    });

    expect(notification.isRead).toBe(false);

    const marked = await notificationService.markAsRead(notification.id);
    expect(marked).toBe(true);

    const updated = await notificationService.getAll();
    const updatedNotif = updated.find(n => n.id === notification.id);
    expect(updatedNotif?.isRead).toBe(true);
  });

  it('should return false when marking non-existent notification as read', async () => {
    const marked = await notificationService.markAsRead('non-existent-id');
    expect(marked).toBe(false);
  });

  it('should clear all notifications', async () => {
    await notificationService.create({
      title: 'Notification 1',
      message: 'Message 1',
      priority: 'high',
      recipientId: 'user-1'
    });

    await notificationService.create({
      title: 'Notification 2',
      message: 'Message 2',
      priority: 'medium',
      recipientId: 'user-2'
    });

    await notificationService.clear();

    const notifications = await notificationService.getAll();
    expect(notifications.length).toBe(0);
  });

  it('should handle different priority levels', async () => {
    const high = await notificationService.create({
      title: 'High Priority',
      message: 'Message',
      priority: 'high',
      recipientId: 'user-1'
    });

    const medium = await notificationService.create({
      title: 'Medium Priority',
      message: 'Message',
      priority: 'medium',
      recipientId: 'user-1'
    });

    const low = await notificationService.create({
      title: 'Low Priority',
      message: 'Message',
      priority: 'low',
      recipientId: 'user-1'
    });

    expect(high.priority).toBe('high');
    expect(medium.priority).toBe('medium');
    expect(low.priority).toBe('low');
  });
});