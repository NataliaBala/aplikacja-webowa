import type { User } from "../models/User";
import { DatabaseService, STORES } from "./DatabaseService";
import { users } from "./UserService";

export class AuthService {
    static async login(email: string, password: string): Promise<User | null> {
        // Simple mock authentication - in real app this would call an API
        // For demo purposes, we'll use firstName as username and "password" as password
        const user = users.find(u => u.firstName.toLowerCase() === email.toLowerCase());
        if (user && password === "password") {
            await DatabaseService.put(STORES.SETTINGS, { key: "auth_user", value: JSON.stringify(user) });
            return user;
        }
        return null;
    }

    static async logout(): Promise<void> {
        const settings = await DatabaseService.getAll<{ key: string; value: string }>(STORES.SETTINGS);
        const setting = settings.find(s => s.key === "auth_user");
        if (setting) {
            await DatabaseService.delete(STORES.SETTINGS, "auth_user");
        }
    }

    static async getCurrentUser(): Promise<User | null> {
        try {
            const settings = await DatabaseService.getAll<{ key: string; value: string }>(STORES.SETTINGS);
            const setting = settings.find(s => s.key === "auth_user");
            if (setting) {
                return JSON.parse(setting.value);
            }
        } catch {
            return null;
        }
        return null;
    }

    static async isAuthenticated(): Promise<boolean> {
        const user = await this.getCurrentUser();
        return user !== null;
    }

    static async hasRole(role: string): Promise<boolean> {
        const user = await this.getCurrentUser();
        return user?.role === role;
    }

    static async hasAnyRole(roles: string[]): Promise<boolean> {
        const user = await this.getCurrentUser();
        return user ? roles.includes(user.role) : false;
    }

    static async canAccessAdminFeatures(): Promise<boolean> {
        return this.hasRole("admin");
    }

    static async canAccessDevFeatures(): Promise<boolean> {
        return this.hasAnyRole(["admin", "devops", "developer"]);
    }
}