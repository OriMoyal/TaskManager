import type { MouseEvent } from "react";
import { Box, IconButton, Tooltip, Typography } from "@mui/material";
import ThumbUpIcon from "@mui/icons-material/ThumbUp";
import ThumbUpOutlinedIcon from "@mui/icons-material/ThumbUpOutlined";
import ThumbDownIcon from "@mui/icons-material/ThumbDown";
import ThumbDownOutlinedIcon from "@mui/icons-material/ThumbDownOutlined";
import type { Task } from "../types/Task";
import type { ReactionType } from "../utils/taskReactions";
import {
  hasUserDisliked,
  hasUserLiked,
} from "../utils/taskReactions";

interface TaskReactionBarProps {
  task: Task;
  userId?: string;
  onToggle: (taskId: string, action: ReactionType) => void;
  disabled?: boolean;
}

function TaskReactionBar({
  task,
  userId,
  onToggle,
  disabled = false,
}: TaskReactionBarProps) {
  const liked = userId ? hasUserLiked(task, userId) : false;
  const disliked = userId ? hasUserDisliked(task, userId) : false;
  const likesCount = task.likes?.like?.length ?? 0;
  const dislikesCount = task.likes?.dislike?.length ?? 0;

  const handleClick = (
    event: MouseEvent,
    action: ReactionType,
  ) => {
    event.stopPropagation();
    if (!userId || disabled) return;
    onToggle(task.id, action);
  };

  return (
    <Box
      sx={{
        display: "flex",
        alignItems: "center",
        gap: 0.5,
      }}
      onClick={(e) => e.stopPropagation()}
    >
      <Tooltip title={liked ? "הסר לייק" : "לייק"}>
        <span>
          <IconButton
            size="small"
            disabled={!userId || disabled}
            onClick={(e) => handleClick(e, "like")}
            aria-label="Like task"
            aria-pressed={liked}
            color={liked ? "primary" : "default"}
          >
            {liked ? <ThumbUpIcon fontSize="small" /> : <ThumbUpOutlinedIcon fontSize="small" />}
          </IconButton>
        </span>
      </Tooltip>
      <Typography variant="body2" color="text.secondary" sx={{ minWidth: 16 }}>
        {likesCount}
      </Typography>

      <Tooltip title={disliked ? "הסר דיסלייק" : "דיסלייק"}>
        <span>
          <IconButton
            size="small"
            disabled={!userId || disabled}
            onClick={(e) => handleClick(e, "dislike")}
            aria-label="Dislike task"
            aria-pressed={disliked}
            color={disliked ? "warning" : "default"}
            sx={{ ml: 0.5 }}
          >
            {disliked ? (
              <ThumbDownIcon fontSize="small" />
            ) : (
              <ThumbDownOutlinedIcon fontSize="small" />
            )}
          </IconButton>
        </span>
      </Tooltip>
      <Typography variant="body2" color="text.secondary" sx={{ minWidth: 16 }}>
        {dislikesCount}
      </Typography>
    </Box>
  );
}

export default TaskReactionBar;
