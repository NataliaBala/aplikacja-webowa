export type UserRole = "admin" | "devops" | "developer" | "guest";

export type User = {
    id: string;
    firstName: string;
    lastName: string;
    role: UserRole;
};