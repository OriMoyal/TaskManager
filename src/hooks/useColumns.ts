import { useState, useCallback, useContext } from "react";
import type { Column } from "../types/Column";
import { SnackContext } from "../providers/SnackProvider";
import {
  addColumn,
  getColumnsByBoardId,
  updateColumn,
  deleteColumn,
} from "../services/columnsDataServiceFireBase";
import { getTasksByColumnIds } from "../services/tasksDataServiceFireBase";
import { useUser } from "../providers/UserProvider";
import { canManageColumn, isAdmin } from "../utils/taskReactions";

function useColumns(boardId: string, boardOwnerId?: string) {
  const [columns, setColumns] = useState<Column[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { raiseSnack } = useContext(SnackContext) as {
    raiseSnack: (
      color: "success" | "error" | "warning" | "info",
      message: string,
    ) => void;
  };
  const { user } = useUser();

  const handleGetColumns = useCallback(async () => {
    if (!boardId) {
      setColumns([]);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    try {
      const savedColumns = await getColumnsByBoardId(boardId);
      setColumns(savedColumns);
    } catch {
      raiseSnack("error", "Failed to load columns");
    } finally {
      setIsLoading(false);
    }
  }, [boardId, raiseSnack]);

  const handleAddColumn = useCallback(
    async (column: Pick<Column, "title">) => {
      if (!user?.id) {
        raiseSnack("error", "Please sign in to create a column");
        return;
      }

      if (!boardId || !boardOwnerId) {
        raiseSnack("error", "No board found to create a column");
        return;
      }

      if (!isAdmin(user) && user.id !== boardOwnerId) {
        raiseSnack("error", "You do not have permission to create a column on this board");
        return;
      }

      const columnData = {
        title: column.title,
        order: columns.length,
        boardId,
        createdByUserId: user.id,
      };

      try {
        const newId = await addColumn(columnData);
        const newColumn: Column = { id: newId, ...columnData };
        setColumns((prev) => [...prev, newColumn]);
        raiseSnack("success", "New column added successfully");
      } catch {
        raiseSnack("error", "Failed to create column");
      }
    },
    [boardId, boardOwnerId, columns.length, raiseSnack, user],
  );

  const handleEditColumn = useCallback(
    async (column: Column) => {
      if (!canManageColumn(user, column)) {
        raiseSnack("error", "You do not have permission to edit this column");
        return;
      }

      if (!column.id) return;

      try {
        await updateColumn(column.id, {
          title: column.title,
          order: column.order,
        });
        setColumns((prev) =>
          prev.map((c) => (c.id === column.id ? column : c)),
        );
        raiseSnack("success", "Column updated successfully");
      } catch {
        raiseSnack("error", "Failed to edit column");
      }
    },
    [raiseSnack, user],
  );

  const handleDeleteColumn = useCallback(
    async (column: Column) => {
      if (!canManageColumn(user, column)) {
        raiseSnack("error", "You do not have permission to delete this column");
        return;
      }

      try {
        const tasks = await getTasksByColumnIds([column.id]);
        if (tasks.length > 0) {
          raiseSnack("warning", "Cannot delete a column that contains tasks");
          return;
        }

        await deleteColumn(column.id);
        setColumns((prev) => prev.filter((c) => c.id !== column.id));
        raiseSnack("success", "Column deleted successfully");
      } catch {
        raiseSnack("error", "Failed to delete column");
      }
    },
    [raiseSnack, user],
  );

  return {
    columns,
    isLoading,
    handleGetColumns,
    handleAddColumn,
    handleEditColumn,
    handleDeleteColumn,
  };
}

export default useColumns;
