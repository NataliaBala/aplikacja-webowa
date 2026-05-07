export type StoryPriority = "niski" | "średni" | "wysoki";
export type StoryStatus = "todo" | "doing" | "done";

export type Story = {
    id: string;
    name: string;
    description: string;
    priority: StoryPriority;
    projectId: string;
    createdAt: string; // ISO string
    status: StoryStatus;
    ownerId: string; // User ID
};