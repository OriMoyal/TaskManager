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
      raiseSnack("error", "התרחשה שגיאה בייבוא העמודות");
    } finally {
      setIsLoading(false);
    }
  }, [boardId, raiseSnack]);

  const handleAddColumn = useCallback(
    async (column: Pick<Column, "title">) => {
      if (!user?.id) {
        raiseSnack("error", "יש להתחבר כדי ליצור עמודה");
        return;
      }

      if (!boardId || !boardOwnerId) {
        raiseSnack("error", "לא נמצא לוח ליצירת עמודה");
        return;
      }

      if (!isAdmin(user) && user.id !== boardOwnerId) {
        raiseSnack("error", "אין הרשאה ליצור עמודה בלוח זה");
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
        raiseSnack("success", "עמודה חדשה התווספה בהצלחה");
      } catch {
        raiseSnack("error", "התרחשה שגיאה ביצירת העמודה");
      }
    },
    [boardId, boardOwnerId, columns.length, raiseSnack, user],
  );

  const handleEditColumn = useCallback(
    async (column: Column) => {
      if (!canManageColumn(user, column)) {
        raiseSnack("error", "אין הרשאה לערוך עמודה זו");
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
        raiseSnack("success", "עמודה נערכה בהצלחה");
      } catch {
        raiseSnack("error", "שגיאה בעריכת העמודה");
      }
    },
    [raiseSnack, user],
  );

  const handleDeleteColumn = useCallback(
    async (column: Column) => {
      if (!canManageColumn(user, column)) {
        raiseSnack("error", "אין הרשאה למחוק עמודה זו");
        return;
      }

      try {
        const tasks = await getTasksByColumnIds([column.id]);
        if (tasks.length > 0) {
          raiseSnack("warning", "לא ניתן למחוק עמודה שמכילה משימות");
          return;
        }

        await deleteColumn(column.id);
        setColumns((prev) => prev.filter((c) => c.id !== column.id));
        raiseSnack("success", "עמודה נמחקה בהצלחה");
      } catch {
        raiseSnack("error", "שגיאה במחיקת העמודה");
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
