export type Task = {
  id: string;
  columnId: string;
  title: string;
  description: string;
  assignedUserId: string | null;
  createdByUserId: string;
  savedByUsers: string[];
  likes: string[];
  dislikes: string[];
  createdAt: Date | { seconds: number; nanoseconds: number };
  status: "completed" | "pending" | "in-progress";
  dueDate: Date | { seconds: number; nanoseconds: number };
  priority: "high" | "medium" | "low";
};
