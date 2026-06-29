export type TaskLikes = {
  like: string[];
  dislike: string[];
};

export type Task = {
  id: string;
  title: string;
  description: string;
  userId: string;
  createdAt: Date | { seconds: number; nanoseconds: number };
  likes: TaskLikes;
  column: string;
  status: "completed" | "pending" | "in-progress";
  dueDate: Date | { seconds: number; nanoseconds: number };
  priority: "high" | "medium" | "low";
};
