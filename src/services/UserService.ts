import type { User } from "../models/User";

// Mock users list
export const users: User[] = [
    {
        id: "user-1",
        firstName: "Jan",
        lastName: "Kowalski",
        role: "admin"
    },
    {
        id: "user-2",
        firstName: "Anna",
        lastName: "Nowak",
        role: "developer"
    },
    {
        id: "user-3",
        firstName: "Piotr",
        lastName: "Zielinski",
        role: "devops"
    }
];

// Logged-in user (admin)
export const loggedUser: User = users[0];