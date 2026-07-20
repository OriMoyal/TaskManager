import { useState, useCallback, useContext, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import type { Task } from "../types/Task";
import { SnackContext } from "../providers/SnackProvider";
import {
  addTask,
  getTasks,
  getTasksByColumnIds,
  updateTask,
  deleteTask,
} from "../services/tasksDataServiceFireBase";
import {
  toggleTaskReaction,
  toggleTaskSaved,
} from "../services/taskLikesServiceFireBase";
import { useUser } from "../providers/UserProvider";
import {
  computeReactionUpdate,
  computeSaveUpdate,
  canManageTask,
  canCreateTaskInColumn,
  type ReactionType,
} from "../utils/taskReactions";
import type { Column } from "../types/Column";
import ROUTES from "../router/routes";
import { hasUserSaved } from "../utils/taskReactions";

type SnackContextValue = {
  raiseSnack: (
    color: "success" | "error" | "warning" | "info",
    message: string,
  ) => void;
};

function useTasks(columnIds?: string[], columns: Column[] = []) {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const { raiseSnack } = useContext(SnackContext) as SnackContextValue;
  const { user } = useUser();
  const navigate = useNavigate();

  const filteredTasks = useMemo(() => {
    if (!columnIds || columnIds.length === 0) return tasks;
    const columnIdSet = new Set(columnIds);
    return tasks.filter((task) => columnIdSet.has(task.columnId));
  }, [tasks, columnIds]);

  const handleGetTasks = useCallback(async () => {
    if (columnIds !== undefined && columnIds.length === 0) {
      setTasks([]);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    try {
      const savedTasks =
        columnIds && columnIds.length > 0
          ? await getTasksByColumnIds(columnIds)
          : await getTasks();
      setTasks(savedTasks);
    } catch {
      raiseSnack("error", "Failed to load data");
      setError("Error fetching tasks");
    } finally {
      setIsLoading(false);
    }
  }, [columnIds, raiseSnack]);

  const handleAddNewTask = useCallback(
    async (
      task: Omit<
        Task,
        | "id"
        | "createdAt"
        | "savedByUsers"
        | "likes"
        | "dislikes"
        | "createdByUserId"
      >,
    ) => {
      if (!user?.id) {
        raiseSnack("error", "Please sign in to create a task");
        return;
      }

      if (!task.columnId) {
        raiseSnack("error", "Please select a column for the task");
        return;
      }

      const column = columns.find((c) => c.id === task.columnId);
      if (!column || !canCreateTaskInColumn(user, column)) {
        raiseSnack("error", "You do not have permission to create a task in this column");
        return;
      }

      const newTaskData = {
        ...task,
        assignedUserId:
          task.assignedUserId === undefined || task.assignedUserId === ""
            ? user.id
            : task.assignedUserId,
        savedByUsers: [],
        likes: [],
        dislikes: [],
      };

      try {
        const newId = await addTask(newTaskData);
        const newTask: Task = {
          ...newTaskData,
          createdByUserId: user.id,
          id: newId,
          createdAt: new Date(),
        };
        setTasks((prev) => [...prev, newTask]);
        raiseSnack("success", "New task added successfully");
      } catch {
        raiseSnack("error", "Failed to create task");
      }
    },
    [raiseSnack, user, columns],
  );

  const moveTaskToColumn = useCallback(
    (taskId: string, nextColumnId: string) => {
      if (!user?.id) {
        raiseSnack("error", "Please sign in to update a task");
        return;
      }

      const task = tasks.find((t) => t.id === taskId);
      if (!task || task.columnId === nextColumnId) return;

      if (!canManageTask(user, task)) {
        raiseSnack("error", "You do not have permission to update this task");
        return;
      }

      setTasks((prev) =>
        prev.map((t) =>
          t.id === taskId ? { ...t, columnId: nextColumnId } : t,
        ),
      );

      updateTask(taskId, { columnId: nextColumnId }).catch(() => {
        raiseSnack("error", "Failed to save task position");
        handleGetTasks();
      });
    },
    [raiseSnack, user, tasks, handleGetTasks],
  );

  const handleEditTask = useCallback(
    async (task: Task) => {
      if (!user?.id) {
        raiseSnack("error", "Please sign in to edit a task");
        return;
      }

      if (!task.id) return;

      const existing = tasks.find((t) => t.id === task.id);
      const mergedTask: Task = {
        ...(existing ?? task),
        ...task,
        id: task.id,
        savedByUsers: existing?.savedByUsers ?? task.savedByUsers ?? [],
        likes: existing?.likes ?? task.likes ?? [],
        dislikes: existing?.dislikes ?? task.dislikes ?? [],
        createdByUserId: existing?.createdByUserId ?? task.createdByUserId,
        assignedUserId:
          task.assignedUserId === "" ? null : task.assignedUserId,
        createdAt: existing?.createdAt ?? task.createdAt ?? new Date(),
      };

      if (!canManageTask(user, mergedTask)) {
        raiseSnack("error", "You do not have permission to edit this task");
        return;
      }

      try {
        const {
          id: _taskId,
          createdAt: _createdAt,
          savedByUsers: _savedByUsers,
          likes: _likes,
          dislikes: _dislikes,
          createdByUserId: _createdByUserId,
          ...updateData
        } = mergedTask;
        await updateTask(task.id, updateData);
        setTasks((prev) =>
          prev.map((t) => (t.id === task.id ? mergedTask : t)),
        );
        raiseSnack("success", "Task updated successfully");
      } catch {
        raiseSnack("error", "Failed to edit task");
      }
    },
    [raiseSnack, tasks, user],
  );

  const handleDeleteTask = useCallback(
    async (id: string) => {
      if (!user?.id) {
        raiseSnack("error", "Please sign in to delete a task");
        return;
      }

      const task = tasks.find((t) => t.id === id);
      if (task && !canManageTask(user, task)) {
        raiseSnack("error", "You do not have permission to delete this task");
        return;
      }

      if (confirm("Are you sure you want to delete this task?")) {
        try {
          await deleteTask(id);
          setTasks((prev) => prev.filter((t) => t.id !== id));
          raiseSnack("success", "Task deleted successfully");
        } catch {
          raiseSnack("error", "Failed to delete task");
        }
      }
    },
    [raiseSnack, user, tasks],
  );

  const toggleSave = useCallback(
    async (taskId: string) => {
      if (!user?.id) {
        raiseSnack("error", "Please sign in to save a task");
        return;
      }

      let previousTask: Task | undefined;
      let wasSaved = false;

      setTasks((prev) => {
        const task = prev.find((t) => t.id === taskId);
        if (!task) return prev;

        previousTask = task;
        wasSaved = hasUserSaved(task, user.id);
        const { savedByUsers } = computeSaveUpdate(task, user.id);
        return prev.map((t) => (t.id === taskId ? { ...t, savedByUsers } : t));
      });

      try {
        const savedByUsers = await toggleTaskSaved(taskId, user.id);
        setTasks((prev) =>
          prev.map((t) => (t.id === taskId ? { ...t, savedByUsers } : t)),
        );

        if (!wasSaved && savedByUsers.includes(user.id)) {
          navigate(`${ROUTES.PERSONAL}?tab=saved`);
        }
      } catch {
        if (previousTask) {
          setTasks((prev) =>
            prev.map((t) => (t.id === taskId ? previousTask! : t)),
          );
        }
        raiseSnack("error", "Failed to save task");
      }
    },
    [raiseSnack, user, navigate],
  );

  const toggleReaction = useCallback(
    async (taskId: string, action: ReactionType) => {
      if (!user?.id) {
        raiseSnack("error", "Please sign in to react to a task");
        return;
      }

      let previousTask: Task | undefined;

      setTasks((prev) => {
        const task = prev.find((t) => t.id === taskId);
        if (!task) return prev;

        previousTask = task;
        const { likes, dislikes } = computeReactionUpdate(task, user.id, action);
        return prev.map((t) =>
          t.id === taskId ? { ...t, likes, dislikes } : t,
        );
      });

      try {
        const { likes, dislikes } = await toggleTaskReaction(
          taskId,
          user.id,
          action,
        );
        setTasks((prev) =>
          prev.map((t) =>
            t.id === taskId ? { ...t, likes, dislikes } : t,
          ),
        );
      } catch {
        if (previousTask) {
          setTasks((prev) =>
            prev.map((t) => (t.id === taskId ? previousTask! : t)),
          );
        }
        raiseSnack("error", "Failed to update like/dislike");
      }
    },
    [raiseSnack, user],
  );

  return {
    tasks: filteredTasks,
    allTasks: tasks,
    handleAddNewTask,
    handleEditTask,
    handleDeleteTask,
    handleGetTasks,
    toggleSave,
    toggleReaction,
    moveTaskToColumn,
    isLoading,
    error,
  };
}

export default useTasks;
