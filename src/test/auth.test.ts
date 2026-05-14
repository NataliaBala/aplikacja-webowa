import { describe, it, expect, beforeEach } from 'vitest';
import { AuthService } from '../services/AuthService';
import { DatabaseService } from '../services/DatabaseService';

describe('LAB8 E2E Tests - Authentication', () => {
  beforeEach(async () => {
    await DatabaseService.init();
    await DatabaseService.clearAll();
  });

  it('should initialize database successfully', async () => {
    await DatabaseService.init();
    expect(DatabaseService).toBeDefined();
  });

  it('should login with valid credentials', async () => {
    const user = await AuthService.login('Jan', 'password');
    expect(user).toBeDefined();
    expect(user?.firstName).toBe('Jan');
    expect(user?.role).toBe('admin');
  });

  it('should fail login with invalid credentials', async () => {
    const user = await AuthService.login('Jan', 'wrongpassword');
    expect(user).toBeNull();
  });

  it('should fail login with non-existent user', async () => {
    const user = await AuthService.login('NonExistent', 'password');
    expect(user).toBeNull();
  });

  it('should get current user after login', async () => {
    await AuthService.login('Anna', 'password');
    const user = await AuthService.getCurrentUser();
    expect(user).toBeDefined();
    expect(user?.firstName).toBe('Anna');
    expect(user?.role).toBe('developer');
  });

  it('should check if authenticated', async () => {
    await AuthService.login('Piotr', 'password');
    const isAuth = await AuthService.isAuthenticated();
    expect(isAuth).toBe(true);
  });

  it('should logout and clear session', async () => {
    await AuthService.login('Jan', 'password');
    await AuthService.logout();
    const isAuth = await AuthService.isAuthenticated();
    expect(isAuth).toBe(false);
  });

  it('should check user role correctly', async () => {
    await AuthService.login('Jan', 'password');
    const isAdmin = await AuthService.hasRole('admin');
    expect(isAdmin).toBe(true);

    const isDeveloper = await AuthService.hasRole('developer');
    expect(isDeveloper).toBe(false);
  });

  it('should check any role correctly', async () => {
    await AuthService.login('Anna', 'password');
    const hasAnyRole = await AuthService.hasAnyRole(['admin', 'developer', 'devops']);
    expect(hasAnyRole).toBe(true);

    const hasAdminRole = await AuthService.hasAnyRole(['admin']);
    expect(hasAdminRole).toBe(false);
  });

  it('should allow admin to access admin features', async () => {
    await AuthService.login('Jan', 'password');
    const canAccess = await AuthService.canAccessAdminFeatures();
    expect(canAccess).toBe(true);
  });

  it('should allow developer to access dev features', async () => {
    await AuthService.login('Anna', 'password');
    const canAccess = await AuthService.canAccessDevFeatures();
    expect(canAccess).toBe(true);
  });
});