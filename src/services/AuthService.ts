import type { User } from "../models/User";
import { users } from "./UserService";

export class AuthService {
    private static readonly AUTH_KEY = "auth_user";

    static login(email: string, password: string): User | null {
        // Simple mock authentication - in real app this would call an API
        // For demo purposes, we'll use firstName as username and "password" as password
        const user = users.find(u => u.firstName.toLowerCase() === email.toLowerCase());
        if (user && password === "password") {
            localStorage.setItem(this.AUTH_KEY, JSON.stringify(user));
            return user;
        }
        return null;
    }

    static logout(): void {
        localStorage.removeItem(this.AUTH_KEY);
    }

    static getCurrentUser(): User | null {
        const stored = localStorage.getItem(this.AUTH_KEY);
        if (stored) {
            try {
                return JSON.parse(stored);
            } catch {
                return null;
            }
        }
        return null;
    }

    static isAuthenticated(): boolean {
        return this.getCurrentUser() !== null;
    }

    static hasRole(role: string): boolean {
        const user = this.getCurrentUser();
        return user?.role === role;
    }

    static hasAnyRole(roles: string[]): boolean {
        const user = this.getCurrentUser();
        return user ? roles.includes(user.role) : false;
    }

    static canAccessAdminFeatures(): boolean {
        return this.hasRole("admin");
    }

    static canAccessDevFeatures(): boolean {
        return this.hasAnyRole(["admin", "devops", "developer"]);
    }
}