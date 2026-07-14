import type { MouseEvent } from "react";
import { Box, IconButton, Tooltip, Typography } from "@mui/material";
import ThumbUpIcon from "@mui/icons-material/ThumbUp";
import ThumbUpOutlinedIcon from "@mui/icons-material/ThumbUpOutlined";
import ThumbDownIcon from "@mui/icons-material/ThumbDown";
import ThumbDownOutlinedIcon from "@mui/icons-material/ThumbDownOutlined";
import BookmarkIcon from "@mui/icons-material/Bookmark";
import BookmarkBorderIcon from "@mui/icons-material/BookmarkBorder";
import type { Task } from "../types/Task";
import type { ReactionType } from "../utils/taskReactions";
import {
  hasUserDisliked,
  hasUserLiked,
  hasUserSaved,
} from "../utils/taskReactions";

interface TaskReactionBarProps {
  task: Task;
  userId?: string;
  onToggleReaction: (taskId: string, action: ReactionType) => void;
  onToggleSave: (taskId: string) => void;
  disabled?: boolean;
}

function TaskReactionBar({
  task,
  userId,
  onToggleReaction,
  onToggleSave,
  disabled = false,
}: TaskReactionBarProps) {
  const liked = userId ? hasUserLiked(task, userId) : false;
  const disliked = userId ? hasUserDisliked(task, userId) : false;
  const saved = userId ? hasUserSaved(task, userId) : false;
  const likesCount = task.likes?.length ?? 0;
  const dislikesCount = task.dislikes?.length ?? 0;
  const savedCount = task.savedByUsers?.length ?? 0;

  const handleReactionClick = (
    event: MouseEvent,
    action: ReactionType,
  ) => {
    event.stopPropagation();
    if (!userId || disabled) return;
    onToggleReaction(task.id, action);
  };

  const handleSaveClick = (event: MouseEvent) => {
    event.stopPropagation();
    if (!userId || disabled) return;
    onToggleSave(task.id);
  };

  return (
    <Box
      sx={{
        display: "flex",
        alignItems: "center",
        gap: 1,
        flexWrap: "wrap",
      }}
      onClick={(e) => e.stopPropagation()}
    >
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          gap: 0.25,
          px: 0.5,
          borderRadius: 2,
          bgcolor: "action.hover",
        }}
      >
        <Tooltip title={liked ? "Remove like" : "Like"}>
          <span>
            <IconButton
              size="small"
              disabled={!userId || disabled}
              onClick={(e) => handleReactionClick(e, "like")}
              aria-label="Like task"
              aria-pressed={liked}
              color={liked ? "success" : "default"}
            >
              {liked ? (
                <ThumbUpIcon fontSize="small" />
              ) : (
                <ThumbUpOutlinedIcon fontSize="small" />
              )}
            </IconButton>
          </span>
        </Tooltip>
        <Typography variant="body2" color="text.secondary" sx={{ minWidth: 12 }}>
          {likesCount}
        </Typography>

        <Tooltip title={disliked ? "Remove dislike" : "Dislike"}>
          <span>
            <IconButton
              size="small"
              disabled={!userId || disabled}
              onClick={(e) => handleReactionClick(e, "dislike")}
              aria-label="Dislike task"
              aria-pressed={disliked}
              color={disliked ? "error" : "default"}
            >
              {disliked ? (
                <ThumbDownIcon fontSize="small" />
              ) : (
                <ThumbDownOutlinedIcon fontSize="small" />
              )}
            </IconButton>
          </span>
        </Tooltip>
        <Typography variant="body2" color="text.secondary" sx={{ minWidth: 12 }}>
          {dislikesCount}
        </Typography>
      </Box>

      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          gap: 0.25,
          px: 0.5,
          borderRadius: 2,
          bgcolor: "primary.light",
        }}
      >
        <Tooltip title={saved ? "Unsave" : "Save task"}>
          <span>
            <IconButton
              size="small"
              disabled={!userId || disabled}
              onClick={handleSaveClick}
              aria-label="Save task"
              aria-pressed={saved}
              color={saved ? "primary" : "default"}
            >
              {saved ? (
                <BookmarkIcon fontSize="small" />
              ) : (
                <BookmarkBorderIcon fontSize="small" />
              )}
            </IconButton>
          </span>
        </Tooltip>
        <Typography variant="body2" color="text.secondary" sx={{ minWidth: 12 }}>
          {savedCount}
        </Typography>
      </Box>
    </Box>
  );
}

export default TaskReactionBar;
