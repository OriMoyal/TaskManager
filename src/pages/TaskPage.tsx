import {
  Card,
  CardContent,
  Typography,
  Chip,
  Box,
  Divider,
} from "@mui/material";
import CalendarTodayIcon from "@mui/icons-material/CalendarToday";
import { useParams } from "react-router-dom";
import { useCallback, useContext, useEffect, useState } from "react";
import type { Task } from "../types/Task";
import { getPriorityColor, getStatusColor } from "../utils/tasksHelpers";
import { getTaskById } from "../services/tasksDataServiceFireBase";
import { toggleUserReaction } from "../services/taskLikesServiceFireBase";
import TaskReactionBar from "../components/TaskReactionBar";
import { useUser } from "../providers/UserProvider";
import { computeReactionUpdate } from "../utils/taskReactions";
import type { ReactionType } from "../utils/taskReactions";
import { SnackContext } from "../providers/SnackProvider";

export default function TaskPage() {
  const [task, setTask] = useState<Task | null>(null);
  const { id } = useParams();
  const { user } = useUser();
  const { raiseSnack } = useContext(SnackContext) as {
    raiseSnack: (color: "success" | "error", message: string) => void;
  };

  const handleGetTask = useCallback(async () => {
    if (!id) return;

    const savedTask = await getTaskById(id);
    if (savedTask) {
      setTask(savedTask);
    }
  }, [id]);

  useEffect(() => {
    handleGetTask();
  }, [handleGetTask]);

  const toggleReaction = useCallback(
    async (_taskId: string, action: ReactionType) => {
      if (!task || !user?.uid) {
        raiseSnack("error", "יש להתחבר כדי להגיב למשימה");
        return;
      }

      const previousTask = task;
      const { likes: optimisticLikes } = computeReactionUpdate(
        task,
        user.uid,
        action,
      );
      setTask({ ...task, likes: optimisticLikes });

      try {
        const likes = await toggleUserReaction(task.id, user.uid, action);
        setTask({ ...task, likes });
      } catch {
        setTask(previousTask);
        raiseSnack("error", "שגיאה בעדכון הלייק/דיסלייק");
      }
    },
    [task, user, raiseSnack],
  );

  return (
    <Box
      sx={{
        display: "flex",
        justifyContent: "center",
        p: 4,
      }}
    >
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
              userId={user?.uid}
              onToggle={toggleReaction}
            />
          </CardContent>
        ) : null}
      </Card>
    </Box>
  );
}
