import { Box, IconButton } from "@mui/material";
import DragIndicatorIcon from "@mui/icons-material/DragIndicator";
import { useDraggable } from "@dnd-kit/react";
import { memo } from "react";
import type { Column } from "../types/Column";
import type { Task } from "../types/Task";
import type { ReactionType } from "../utils/taskReactions";
import TaskCard from "./TaskCard";

interface DraggableTaskCardProps {
  task: Task;
  columns: Column[];
  handleEditTask: (data: Task) => void;
  handleDeleteTask: (id: string) => void;
  toggleReaction: (id: string, action: ReactionType) => void;
}

function DraggableTaskCard({
  task,
  columns,
  handleEditTask,
  handleDeleteTask,
  toggleReaction,
}: DraggableTaskCardProps) {
  const { ref, handleRef, isDragging } = useDraggable({
    id: task.id,
    data: { columnId: task.column },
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
        sx={{ mt: 1, cursor: "grab" }}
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
        />
      </Box>
    </Box>
  );
}

export default memo(DraggableTaskCard);
