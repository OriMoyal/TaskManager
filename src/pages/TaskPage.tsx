import {
  Card,
  CardContent,
  Typography,
  Chip,
  Box,
  Divider,
  CircularProgress,
  IconButton,
} from "@mui/material";
import CalendarTodayIcon from "@mui/icons-material/CalendarToday";
import EditIcon from "@mui/icons-material/Edit";
import ClearIcon from "@mui/icons-material/Clear";
import { useParams, useNavigate } from "react-router-dom";
import { useCallback, useContext, useEffect, useState } from "react";
import type { Task } from "../types/Task";
import type { Column } from "../types/Column";
import { getPriorityColor, getStatusColor } from "../utils/tasksHelpers";
import {
  getTaskById,
  updateTask,
  deleteTask,
} from "../services/tasksDataServiceFireBase";
import { getColumns } from "../services/columnsDataServiceFireBase";
import {
  toggleTaskReaction,
  toggleTaskSaved,
} from "../services/taskLikesServiceFireBase";
import TaskFormDialog from "../components/TaskFormDialog";
import TaskReactionBar from "../components/TaskReactionBar";
import { useUser } from "../providers/UserProvider";
import {
  computeReactionUpdate,
  computeSaveUpdate,
  hasUserSaved,
  canManageTask,
  type ReactionType,
} from "../utils/taskReactions";
import { SnackContext } from "../providers/SnackProvider";
import ROUTES from "../router/routes";

export default function TaskPage() {
  const [task, setTask] = useState<Task | null>(null);
  const [columns, setColumns] = useState<Column[]>([]);
  const [loading, setLoading] = useState(true);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useUser();
  const { raiseSnack } = useContext(SnackContext) as {
    raiseSnack: (color: "success" | "error", message: string) => void;
  };

  const canManage = task ? canManageTask(user, task) : false;

  const handleGetTask = useCallback(async () => {
    if (!id) return;

    setLoading(true);
    const [savedTask, allColumns] = await Promise.all([
      getTaskById(id),
      getColumns(),
    ]);
    setTask(savedTask);
    setColumns(allColumns);
    setLoading(false);
  }, [id]);

  useEffect(() => {
    handleGetTask();
  }, [handleGetTask]);

  const toggleSave = useCallback(
    async (_taskId: string) => {
      if (!task || !user?.id) {
        raiseSnack("error", "Please sign in to save a task");
        return;
      }

      const previousTask = task;
      const wasSaved = hasUserSaved(task, user.id);
      const { savedByUsers } = computeSaveUpdate(task, user.id);
      setTask({ ...task, savedByUsers });

      try {
        const nextSavedByUsers = await toggleTaskSaved(task.id, user.id);
        setTask({ ...task, savedByUsers: nextSavedByUsers });

        if (!wasSaved && nextSavedByUsers.includes(user.id)) {
          navigate(`${ROUTES.PERSONAL}?tab=saved`);
        }
      } catch {
        setTask(previousTask);
        raiseSnack("error", "Failed to save task");
      }
    },
    [task, user, raiseSnack, navigate],
  );

  const toggleReaction = useCallback(
    async (_taskId: string, action: ReactionType) => {
      if (!task || !user?.id) {
        raiseSnack("error", "Please sign in to react to a task");
        return;
      }

      const previousTask = task;
      const { likes, dislikes } = computeReactionUpdate(task, user.id, action);
      setTask({ ...task, likes, dislikes });

      try {
        const next = await toggleTaskReaction(task.id, user.id, action);
        setTask({ ...task, likes: next.likes, dislikes: next.dislikes });
      } catch {
        setTask(previousTask);
        raiseSnack("error", "Failed to update like/dislike");
      }
    },
    [task, user, raiseSnack],
  );

  const handleEditTask = useCallback(
    async (updatedTask: Task) => {
      if (!task || !user?.id) return;

      const mergedTask: Task = {
        ...task,
        ...updatedTask,
        id: task.id,
        assignedUserId:
          updatedTask.assignedUserId === "" ? null : updatedTask.assignedUserId,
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
        setTask(mergedTask);
        setIsEditOpen(false);
        raiseSnack("success", "Task updated successfully");
      } catch {
        raiseSnack("error", "Failed to edit task");
      }
    },
    [task, user, raiseSnack],
  );

  const handleDeleteTask = useCallback(async () => {
    if (!task || !user?.id) return;

    if (!canManageTask(user, task)) {
      raiseSnack("error", "You do not have permission to delete this task");
      return;
    }

    if (!confirm("Are you sure you want to delete this task?")) return;

    try {
      await deleteTask(task.id);
      raiseSnack("success", "Task deleted successfully");
      navigate(ROUTES.BOARDS);
    } catch {
      raiseSnack("error", "Failed to delete task");
    }
  }, [task, user, raiseSnack, navigate]);

  if (loading) {
    return (
      <Box sx={{ p: 6, display: "flex", justifyContent: "center" }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box sx={{ display: "flex", justifyContent: "center", p: 4 }}>
      <Card sx={{ maxWidth: 500, width: "100%", borderRadius: 2 }} elevation={0}>
        {task ? (
          <CardContent sx={{ p: 3 }}>
            <Box
              sx={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "flex-start",
                mb: 2,
              }}
            >
              <Typography variant="h5" component="h1" color="text.primary">
                {task.title}
              </Typography>
              <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1, alignItems: "center" }}>
                {canManage && (
                  <Box>
                    <IconButton
                      size="small"
                      onClick={() => setIsEditOpen(true)}
                      aria-label="Edit task"
                    >
                      <EditIcon color="primary" fontSize="small" />
                    </IconButton>
                    <IconButton
                      size="small"
                      onClick={handleDeleteTask}
                      aria-label="Delete task"
                    >
                      <ClearIcon color="error" fontSize="small" />
                    </IconButton>
                  </Box>
                )}
                <Chip
                  label={task.priority.toUpperCase()}
                  color={getPriorityColor(task.priority)}
                  size="small"
                  variant="outlined"
                />
                <Chip
                  label={task.status.toUpperCase()}
                  color={getStatusColor(task.status)}
                  size="small"
                />
              </Box>
            </Box>

            <Divider sx={{ my: 2 }} />

            <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
              {task.description}
            </Typography>

            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                color: "text.secondary",
                mb: 2,
              }}
            >
              <CalendarTodayIcon fontSize="small" sx={{ mr: 1 }} />
              <Typography variant="body2">
                Due:{" "}
                {task.dueDate instanceof Date
                  ? task.dueDate.toLocaleDateString("en-GB")
                  : ""}
              </Typography>
            </Box>

            <Divider sx={{ my: 2 }} />

            <TaskReactionBar
              task={task}
              userId={user?.id}
              onToggleReaction={toggleReaction}
              onToggleSave={toggleSave}
            />
          </CardContent>
        ) : (
          <CardContent>
            <Typography>Task not found</Typography>
          </CardContent>
        )}
      </Card>

      {isEditOpen && task && (
        <TaskFormDialog
          open={isEditOpen}
          onClose={() => setIsEditOpen(false)}
          initialValues={task}
          columns={columns}
          handleSave={handleEditTask}
        />
      )}
    </Box>
  );
}
