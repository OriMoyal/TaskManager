import { useEffect, useState, memo, useContext, useMemo } from "react";
import {
  Box,
  Fab,
  Typography,
  Button,
  Paper,
  CircularProgress,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import CloseIcon from "@mui/icons-material/Close";
import ViewColumnIcon from "@mui/icons-material/ViewColumn";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import { useNavigate, useParams } from "react-router-dom";
import TaskFormDialog from "../components/TaskFormDialog";
import ColumnFormDialog from "../components/ColumnFormDialog";
import KanbanBoard from "../components/KanbanBoard";
import useTasks from "../hooks/useTasks";
import useColumns from "../hooks/useColumns";
import { SnackContext } from "../providers/SnackProvider";
import type { Column } from "../types/Column";
import { useUser } from "../providers/UserProvider";
import { getBoardById } from "../services/boardsDataServiceFireBase";
import type { Board } from "../types/Board";
import ROUTES from "../router/routes";
import { canManageBoard, isAdmin } from "../utils/taskReactions";

function BoardPage() {
  const { boardId = "" } = useParams();
  const navigate = useNavigate();
  const [board, setBoard] = useState<Board | null>(null);
  const [isTaskDialogOpen, setIsTaskDialogOpen] = useState(false);
  const [isColumnDialogOpen, setIsColumnDialogOpen] = useState(false);
  const [editingColumn, setEditingColumn] = useState<Column | undefined>();
  const { user } = useUser();
  const { raiseSnack } = useContext(SnackContext) as {
    raiseSnack: (
      color: "success" | "error" | "warning" | "info",
      message: string,
    ) => void;
  };

  const {
    columns,
    isLoading: columnsLoading,
    handleGetColumns,
    handleAddColumn,
    handleEditColumn,
    handleDeleteColumn,
  } = useColumns(boardId, board?.createdByUserId);

  const columnIds = useMemo(
    () => columns.map((column) => column.id),
    [columns],
  );

  const taskColumns = useMemo(
    () =>
      isAdmin(user)
        ? columns
        : columns.filter((column) => column.createdByUserId === user?.id),
    [columns, user],
  );

  const canManageCurrentBoard = board ? canManageBoard(user, board) : false;

  const {
    tasks,
    handleAddNewTask,
    handleEditTask,
    handleDeleteTask,
    handleGetTasks,
    toggleSave,
    toggleReaction,
    moveTaskToColumn,
    isLoading: tasksLoading,
    error,
  } = useTasks(columnIds, columns);

  const columnIdSet = useMemo(() => new Set(columnIds), [columnIds]);

  useEffect(() => {
    if (!boardId) return;
    getBoardById(boardId).then((loadedBoard) => {
      if (!loadedBoard) {
        raiseSnack("error", "Board not found");
        navigate(ROUTES.BOARDS);
        return;
      }
      setBoard(loadedBoard);
    });
  }, [boardId, navigate, raiseSnack]);

  useEffect(() => {
    if (!boardId) return;
    handleGetColumns();
  }, [boardId, handleGetColumns]);

  useEffect(() => {
    if (columnIds.length === 0) {
      return;
    }
    handleGetTasks();
  }, [columnIds, handleGetTasks]);

  const handleTaskFabClick = () => {
    if (taskColumns.length === 0) {
      raiseSnack("warning", "No columns available to create tasks in");
      return;
    }
    setIsTaskDialogOpen((prev) => !prev);
  };

  const handleOpenAddColumn = () => {
    setEditingColumn(undefined);
    setIsColumnDialogOpen(true);
  };

  const handleOpenEditColumn = (column: Column) => {
    setEditingColumn(column);
    setIsColumnDialogOpen(true);
  };

  const handleColumnSave = (data: Column | Pick<Column, "title">) => {
    if ("id" in data) {
      handleEditColumn(data);
    } else {
      handleAddColumn(data);
    }
  };

  const hasColumns = columns.length > 0;

  if (error) {
    return (
      <Box sx={{ p: 3 }}>
        <Typography variant="h6" color="error">
          {error}
        </Typography>
      </Box>
    );
  }

  if (columnsLoading) {
    return (
      <Box sx={{ p: 3, display: "flex", justifyContent: "center" }}>
        <CircularProgress color="primary" />
      </Box>
    );
  }

  return (
    <Box sx={{ p: 3, pb: 10 }}>
      <Button
        startIcon={<ArrowBackIcon />}
        onClick={() => navigate(ROUTES.BOARDS)}
        sx={{ mb: 2 }}
      >
        Back to boards
      </Button>

      <Typography
        variant="h4"
        component="h1"
        gutterBottom
        sx={{ fontWeight: 700, color: "primary.dark" }}
      >
        {board?.title ?? "Task board"}
      </Typography>

      {!hasColumns ? (
        <Box sx={{ textAlign: "center", py: 6 }}>
          <Typography variant="h6" gutterBottom>
            {canManageCurrentBoard
              ? "No columns — create your first column to get started"
              : "No columns on this board"}
          </Typography>
          {canManageCurrentBoard && (
            <Button
              variant="contained"
              startIcon={<ViewColumnIcon />}
              onClick={handleOpenAddColumn}
              sx={{ mt: 2 }}
            >
              Create first column
            </Button>
          )}
        </Box>
      ) : (
        <>
          {tasksLoading && (
            <Box sx={{ display: "flex", justifyContent: "center", mb: 2 }}>
              <CircularProgress size={28} />
            </Box>
          )}
          <KanbanBoard
            columns={columns}
            tasks={tasks}
            columnIds={columnIdSet}
            onMoveTask={moveTaskToColumn}
            onEditColumn={handleOpenEditColumn}
            onDeleteColumn={handleDeleteColumn}
            handleEditTask={handleEditTask}
            handleDeleteTask={handleDeleteTask}
            toggleReaction={toggleReaction}
            toggleSave={toggleSave}
          />

          {canManageCurrentBoard && (
            <Paper
              elevation={1}
              sx={{
                mt: 2,
                p: 2,
                display: "inline-flex",
                alignItems: "center",
                cursor: "pointer",
                border: 1,
                borderStyle: "dashed",
                borderColor: "divider",
              }}
              onClick={handleOpenAddColumn}
            >
              <ViewColumnIcon sx={{ mr: 1 }} color="action" />
              <Typography color="text.secondary">+ Add column</Typography>
            </Paper>
          )}
        </>
      )}

      {canManageCurrentBoard && (
        <Fab
          color="secondary"
          aria-label="add column"
          onClick={handleOpenAddColumn}
          sx={{
            position: "fixed",
            bottom: 80,
            right: hasColumns && taskColumns.length > 0 ? 88 : 16,
          }}
        >
          <ViewColumnIcon />
        </Fab>
      )}

      {taskColumns.length > 0 && user && (
        <Fab
          color={isTaskDialogOpen ? "secondary" : "primary"}
          aria-label="add task"
          onClick={handleTaskFabClick}
          sx={{ position: "fixed", bottom: 80, right: 16 }}
        >
          {isTaskDialogOpen ? <CloseIcon /> : <AddIcon />}
        </Fab>
      )}

      {isColumnDialogOpen && (
        <ColumnFormDialog
          open={isColumnDialogOpen}
          onClose={() => setIsColumnDialogOpen(false)}
          initialValues={editingColumn}
          handleSave={handleColumnSave}
        />
      )}

      {isTaskDialogOpen && taskColumns.length > 0 && user && (
        <TaskFormDialog
          open={isTaskDialogOpen}
          onClose={() => setIsTaskDialogOpen(false)}
          columns={taskColumns}
          handleSave={handleAddNewTask}
        />
      )}
    </Box>
  );
}

export default memo(BoardPage);
