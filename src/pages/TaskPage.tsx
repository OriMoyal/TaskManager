import {
  Card,
  CardContent,
  Typography,
  Chip,
  Box,
  Divider,
  CircularProgress,
} from "@mui/material";
import CalendarTodayIcon from "@mui/icons-material/CalendarToday";
import { useParams, useNavigate } from "react-router-dom";
import { useCallback, useContext, useEffect, useState } from "react";
import type { Task } from "../types/Task";
import { getPriorityColor, getStatusColor } from "../utils/tasksHelpers";
import { getTaskById } from "../services/tasksDataServiceFireBase";
import {
  toggleTaskReaction,
  toggleTaskSaved,
} from "../services/taskLikesServiceFireBase";
import TaskReactionBar from "../components/TaskReactionBar";
import { useUser } from "../providers/UserProvider";
import {
  computeReactionUpdate,
  computeSaveUpdate,
  hasUserSaved,
  type ReactionType,
} from "../utils/taskReactions";
import { SnackContext } from "../providers/SnackProvider";
import ROUTES from "../router/routes";

export default function TaskPage() {
  const [task, setTask] = useState<Task | null>(null);
  const [loading, setLoading] = useState(true);
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useUser();
  const { raiseSnack } = useContext(SnackContext) as {
    raiseSnack: (color: "success" | "error", message: string) => void;
  };

  const handleGetTask = useCallback(async () => {
    if (!id) return;

    setLoading(true);
    const savedTask = await getTaskById(id);
    setTask(savedTask);
    setLoading(false);
  }, [id]);

  useEffect(() => {
    handleGetTask();
  }, [handleGetTask]);

  const toggleSave = useCallback(
    async (_taskId: string) => {
      if (!task || !user?.id) {
        raiseSnack("error", "יש להתחבר כדי לשמור משימה");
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
        raiseSnack("error", "שגיאה בשמירת המשימה");
      }
    },
    [task, user, raiseSnack, navigate],
  );

  const toggleReaction = useCallback(
    async (_taskId: string, action: ReactionType) => {
      if (!task || !user?.id) {
        raiseSnack("error", "יש להתחבר כדי להגיב למשימה");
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
        raiseSnack("error", "שגיאה בעדכון הלייק/דיסלייק");
      }
    },
    [task, user, raiseSnack],
  );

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
              <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1 }}>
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
            <Typography>המשימה לא נמצאה</Typography>
          </CardContent>
        )}
      </Card>
    </Box>
  );
}
