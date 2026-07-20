import {
  Box,
  Card,
  CardActionArea,
  CardActions,
  CardContent,
  Chip,
  IconButton,
  Typography,
} from "@mui/material";
import { useNavigate } from "react-router-dom";
import type { Column } from "../types/Column";
import type { Task } from "../types/Task";
import ROUTES from "../router/routes";
import EditIcon from "@mui/icons-material/Edit";
import TaskFormDialog from "./TaskFormDialog";
import TaskReactionBar from "./TaskReactionBar";
import { useState, memo } from "react";
import ClearIcon from "@mui/icons-material/Clear";
import { useUser } from "../providers/UserProvider";
import { useUsersDirectory } from "../hooks/useUsersDirectory";
import { canManageTask } from "../utils/taskReactions";
import type { ReactionType } from "../utils/taskReactions";

interface TaskProps {
  task: Task;
  columns: Column[];
  handleEditTask: (data: Task) => void;
  handleDeleteTask: (id: string) => void;
  toggleReaction: (id: string, action: ReactionType) => void;
  toggleSave: (id: string) => void;
}

function TaskCard({
  task,
  columns,
  handleEditTask,
  handleDeleteTask,
  toggleReaction,
  toggleSave,
}: TaskProps) {
  const [isOpen, setIsOpen] = useState(false);
  const navigate = useNavigate();
  const { user } = useUser();
  const { getDisplayName, loading: usersLoading } = useUsersDirectory();
  const canManage = canManageTask(user, task);
  const assigneeName = getDisplayName(task.assignedUserId);

  let assigneeLabel = "Unassigned";
  if (task.assignedUserId) {
    if (assigneeName) {
      assigneeLabel =
        user?.id === task.assignedUserId
          ? `${assigneeName} (Me)`
          : assigneeName;
    } else if (usersLoading) {
      assigneeLabel = "…";
    } else {
      assigneeLabel = "Unknown user";
    }
  }

  return (
    <Card
      sx={{
        minHeight: 200,
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        bgcolor: "background.paper",
      }}
      elevation={0}
    >
      <CardActionArea
        onClick={() => {
          navigate(ROUTES.TASK_PAGE + task.id);
        }}
      >
        <CardContent>
          <Typography variant="h6" component="h2" gutterBottom>
            {task.title}
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            {task.description}
          </Typography>
        </CardContent>
        <Box sx={{ p: 2, pt: 0 }}>
          <Chip
            label={task.status}
            color={task.status === "completed" ? "success" : "warning"}
            variant="filled"
            sx={{ textTransform: "capitalize" }}
          />
        </Box>
      </CardActionArea>

      <CardActions
        sx={{
          flexDirection: "column",
          alignItems: "stretch",
          gap: 0.5,
          px: 2,
          pb: 1.5,
        }}
      >
        <Box
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <TaskReactionBar
            task={task}
            userId={user?.id}
            onToggleReaction={toggleReaction}
            onToggleSave={toggleSave}
          />

          {canManage && (
            <Box>
              <IconButton
                size="small"
                onClick={(e) => {
                  e.stopPropagation();
                  setIsOpen(true);
                }}
                aria-label="Edit task"
              >
                <EditIcon color="primary" fontSize="small" />
              </IconButton>
              <IconButton
                size="small"
                onClick={(e) => {
                  e.stopPropagation();
                  handleDeleteTask(task.id);
                }}
                aria-label="Delete task"
              >
                <ClearIcon color="error" fontSize="small" />
              </IconButton>
            </Box>
          )}
        </Box>

        <Typography
          variant="caption"
          color="text.disabled"
          sx={{ alignSelf: "flex-end", pr: 0.5 }}
        >
          Assigned to: {assigneeLabel}
        </Typography>
      </CardActions>

      {isOpen && (
        <TaskFormDialog
          open={isOpen}
          onClose={() => setIsOpen(false)}
          initialValues={task}
          columns={columns}
          handleSave={handleEditTask}
        />
      )}
    </Card>
  );
}

export default memo(TaskCard);
