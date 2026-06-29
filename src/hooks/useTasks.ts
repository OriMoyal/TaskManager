import { useState, useCallback, useContext } from "react";
import type { Task } from "../types/Task";
import { SnackContext } from "../providers/SnackProvider";
import {
  addTask,
  getTasks,
  updateTask,
  deleteTask,
} from "../services/tasksDataServiceFireBase";
import { toggleUserReaction } from "../services/taskLikesServiceFireBase";
import { useUser } from "../providers/UserProvider";
import {
  computeReactionUpdate,
  canManageTask,
  type ReactionType,
} from "../utils/taskReactions";

function useTasks() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const { raiseSnack } = useContext(SnackContext) as any;
  const { user } = useUser();

  const handleGetTasks = useCallback(async () => {
    setIsLoading(true);
    try {
      const savedTasks = await getTasks();
      setTasks(savedTasks);
    } catch {
      raiseSnack("error", "התרחשה שגיאה בייבוא הנתונים");
      setError("Error fetching tasks");
    } finally {
      setIsLoading(false);
    }
  }, [raiseSnack]);

  const handleAddNewTask = useCallback(
    async (task: Omit<Task, "id" | "createdAt" | "userId" | "likes">) => {
      if (!user?.uid) {
        raiseSnack("error", "יש להתחבר כדי ליצור משימה");
        return;
      }

      if (!task.column) {
        raiseSnack("error", "יש לבחור עמודה למשימה");
        return;
      }

      const newTaskData = {
        ...task,
        userId: user.uid,
      };

      try {
        const newId = await addTask(newTaskData);
        const newTask: Task = {
          ...newTaskData,
          id: newId,
          createdAt: new Date(),
          likes: { like: [], dislike: [] },
        };
        setTasks((prev) => [...prev, newTask]);
        raiseSnack("success", "משימה חדשה התווספה בהצלחה");
      } catch {
        raiseSnack("error", "התרחשה שגיאה ביצירת המשימה");
      }
    },
    [raiseSnack, user],
  );

  const moveTaskToColumn = useCallback(
    (taskId: string, columnId: string) => {
      if (!user?.uid) {
        raiseSnack("error", "יש להתחבר כדי לעדכן משימה");
        return;
      }

      const task = tasks.find((t) => t.id === taskId);
      if (!task || task.column === columnId) return;

      if (!canManageTask(user, task)) {
        raiseSnack("error", "אין הרשאה לעדכן משימה זו");
        return;
      }

      setTasks((prev) =>
        prev.map((t) => (t.id === taskId ? { ...t, column: columnId } : t)),
      );

      updateTask(taskId, { column: columnId }).catch(() => {
        raiseSnack("error", "שגיאה בשמירת מיקום המשימה");
        handleGetTasks();
      });
    },
    [raiseSnack, user, tasks, handleGetTasks],
  );

  const handleEditTask = useCallback(
    async (task: Task) => {
      if (!user?.uid) {
        raiseSnack("error", "יש להתחבר כדי לערוך משימה");
        return;
      }

      if (!task.id) return;

      const existing = tasks.find((t) => t.id === task.id);
      const mergedTask: Task = {
        ...(existing ?? task),
        ...task,
        id: task.id,
        likes: existing?.likes ?? task.likes ?? { like: [], dislike: [] },
        userId: existing?.userId ?? task.userId,
        createdAt: existing?.createdAt ?? task.createdAt ?? new Date(),
      };

      if (!canManageTask(user, mergedTask)) {
        raiseSnack("error", "אין הרשאה לערוך משימה זו");
        return;
      }

      try {
        const {
          id: _taskId,
          createdAt: _createdAt,
          likes: _likes,
          ...updateData
        } = mergedTask;
        await updateTask(task.id, updateData);
        setTasks((prev) =>
          prev.map((t) => (t.id === task.id ? mergedTask : t)),
        );
        raiseSnack("success", "משימה נערכה בהצלחה");
      } catch {
        raiseSnack("error", "שגיאה בעריכת המשימה");
      }
    },
    [raiseSnack, tasks, user],
  );

  const handleDeleteTask = useCallback(
    async (id: string) => {
      if (!user?.uid) {
        raiseSnack("error", "יש להתחבר כדי למחוק משימה");
        return;
      }

      const task = tasks.find((t) => t.id === id);
      if (task && !canManageTask(user, task)) {
        raiseSnack("error", "אין הרשאה למחוק משימה זו");
        return;
      }

      if (confirm("האם את/ה בטוח/ה שברצונך למחוק את המשימה?")) {
        try {
          await deleteTask(id);
          setTasks((prev) => prev.filter((t) => t.id !== id));
          raiseSnack("success", "המשימה נמחקה בהצלחה");
        } catch {
          raiseSnack("error", "שגיאה במחיקת המשימה");
        }
      }
    },
    [raiseSnack, user, tasks],
  );

  const toggleReaction = useCallback(
    async (taskId: string, action: ReactionType) => {
      if (!user?.uid) {
        raiseSnack("error", "יש להתחבר כדי להגיב למשימה");
        return;
      }

      let previousTask: Task | undefined;

      setTasks((prev) => {
        const task = prev.find((t) => t.id === taskId);
        if (!task) return prev;

        previousTask = task;
        const { likes } = computeReactionUpdate(task, user.uid, action);

        return prev.map((t) => (t.id === taskId ? { ...t, likes } : t));
      });

      try {
        const likes = await toggleUserReaction(taskId, user.uid, action);
        setTasks((prev) =>
          prev.map((t) => (t.id === taskId ? { ...t, likes } : t)),
        );
      } catch {
        if (previousTask) {
          setTasks((prev) =>
            prev.map((t) => (t.id === taskId ? previousTask! : t)),
          );
        }
        raiseSnack("error", "שגיאה בעדכון הלייק/דיסלייק");
      }
    },
    [raiseSnack, user],
  );

  return {
    tasks,
    handleAddNewTask,
    handleEditTask,
    handleDeleteTask,
    handleGetTasks,
    toggleReaction,
    moveTaskToColumn,
    isLoading,
    error,
  };
}

export default useTasks;
