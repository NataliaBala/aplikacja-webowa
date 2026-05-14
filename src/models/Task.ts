export type TaskPriority = "niski" | "średni" | "wysoki";
export type TaskStatus = " todo " | " doing " | " done ";

export type Task = {
    id: string;
    name: string;
    description: string;
    priority: TaskPriority;
    storyId: string; // Historyjka do której przynależy
    estimatedHours: number; // Przewidywany czas wykonania
    status: TaskStatus;
    createdAt: string; // ISO string, Data dodania
    startedAt?: string; // ISO string, Data startu
    completedAt?: string; // ISO string, Data zakończenia
    assignedUserId?: string; // Użytkownik odpowiedzialny za zadanie
};