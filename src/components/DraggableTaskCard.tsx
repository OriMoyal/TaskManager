import { Box, IconButton } from "@mui/material";
import DragIndicatorIcon from "@mui/icons-material/DragIndicator";
import { useDraggable } from "@dnd-kit/react";
import { memo } from "react";
import type { Column } from "../types/Column";
import type { Task } from "../types/Task";
import type { ReactionType } from "../utils/taskReactions";
import { canManageTask } from "../utils/taskReactions";
import { useUser } from "../providers/UserProvider";
import TaskCard from "./TaskCard";

interface DraggableTaskCardProps {
  task: Task;
  columns: Column[];
  handleEditTask: (data: Task) => void;
  handleDeleteTask: (id: string) => void;
  toggleReaction: (id: string, action: ReactionType) => void;
  toggleSave: (id: string) => void;
}

function DraggableTaskCard({
  task,
  columns,
  handleEditTask,
  handleDeleteTask,
  toggleReaction,
  toggleSave,
}: DraggableTaskCardProps) {
  const { user } = useUser();
  const canDrag = canManageTask(user, task);

  const { ref, handleRef, isDragging } = useDraggable({
    id: task.id,
    data: { columnId: task.columnId },
    disabled: !canDrag,
  });

  return (
    <Box
      ref={ref}
      sx={{
        opacity: isDragging ? 0.5 : 1,
        display: "flex",
        gap: 0.5,
        alignItems: "flex-start",
      }}
    >
      <IconButton
        ref={handleRef}
        size="small"
        aria-label="גרור משימה"
        disabled={!canDrag}
        sx={{ mt: 1, cursor: canDrag ? "grab" : "default" }}
      >
        <DragIndicatorIcon />
      </IconButton>
      <Box sx={{ flex: 1, minWidth: 0 }}>
        <TaskCard
          task={task}
          columns={columns}
          handleEditTask={handleEditTask}
          handleDeleteTask={handleDeleteTask}
          toggleReaction={toggleReaction}
          toggleSave={toggleSave}
        />
      </Box>
    </Box>
  );
}

export default memo(DraggableTaskCard);
