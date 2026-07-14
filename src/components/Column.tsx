import { Box, IconButton, Paper, Typography } from "@mui/material";
import EditIcon from "@mui/icons-material/Edit";
import ClearIcon from "@mui/icons-material/Clear";
import { useDroppable } from "@dnd-kit/react";
import { memo } from "react";
import type { Column as ColumnType } from "../types/Column";
import type { Task } from "../types/Task";
import type { ReactionType } from "../utils/taskReactions";
import { canManageColumn } from "../utils/taskReactions";
import { useUser } from "../providers/UserProvider";
import DraggableTaskCard from "./DraggableTaskCard";

interface ColumnProps {
  column: ColumnType;
  tasks: Task[];
  columns: ColumnType[];
  onEditColumn: (column: ColumnType) => void;
  onDeleteColumn: (column: ColumnType) => void;
  handleEditTask: (data: Task) => void;
  handleDeleteTask: (id: string) => void;
  toggleReaction: (id: string, action: ReactionType) => void;
  toggleSave: (id: string) => void;
}

function Column({
  column,
  tasks,
  columns,
  onEditColumn,
  onDeleteColumn,
  handleEditTask,
  handleDeleteTask,
  toggleReaction,
  toggleSave,
}: ColumnProps) {
  const { user } = useUser();
  const canManage = canManageColumn(user, column);

  const { ref, isDropTarget } = useDroppable({
    id: column.id,
  });

  return (
    <Paper
      elevation={0}
      sx={{
        minWidth: 280,
        maxWidth: 320,
        flexShrink: 0,
        display: "flex",
        flexDirection: "column",
        bgcolor: isDropTarget ? "secondary.light" : "background.paper",
        transition: "background-color 0.2s, box-shadow 0.2s",
        borderTop: 4,
        borderColor: "primary.main",
      }}
    >
      <Box
        sx={{
          p: 1.5,
          borderBottom: 1,
          borderColor: "divider",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <Typography variant="h6" component="h2" noWrap>
          {column.title}
        </Typography>
        {canManage && (
          <Box>
            <IconButton
              size="small"
              onClick={() => onEditColumn(column)}
              aria-label="Edit column"
            >
              <EditIcon fontSize="small" />
            </IconButton>
            <IconButton
              size="small"
              onClick={() => onDeleteColumn(column)}
              aria-label="Delete column"
            >
              <ClearIcon fontSize="small" sx={{ color: "error.main" }} />
            </IconButton>
          </Box>
        )}
      </Box>

      <Box
        ref={ref}
        sx={{
          p: 1.5,
          flex: 1,
          minHeight: 200,
          display: "flex",
          flexDirection: "column",
          gap: 1.5,
        }}
      >
        {tasks.length > 0 ? (
          tasks.map((task) => (
            <DraggableTaskCard
              key={task.id}
              task={task}
              columns={columns}
              handleEditTask={handleEditTask}
              handleDeleteTask={handleDeleteTask}
              toggleReaction={toggleReaction}
              toggleSave={toggleSave}
            />
          ))
        ) : (
          <Typography
            variant="body2"
            color="text.secondary"
            sx={{ textAlign: "center", py: 4 }}
          >
            No tasks in this column
          </Typography>
        )}
      </Box>
    </Paper>
  );
}

export default memo(Column);
