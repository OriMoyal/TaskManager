import { useState, useCallback, useContext } from "react";
import type { Column } from "../types/Column";
import { SnackContext } from "../providers/SnackProvider";
import {
  addColumn,
  getColumns,
  updateColumn,
  deleteColumn,
} from "../services/columnsDataServiceFireBase";
import { getTasks } from "../services/tasksDataServiceFireBase";
import { useUser } from "../providers/UserProvider";

function useColumns() {
  const [columns, setColumns] = useState<Column[]>([]);
  const { raiseSnack } = useContext(SnackContext) as {
    raiseSnack: (
      color: "success" | "error" | "warning" | "info",
      message: string,
    ) => void;
  };
  const { user } = useUser();

  const handleGetColumns = useCallback(async () => {
    try {
      const savedColumns = await getColumns();
      setColumns(savedColumns);
    } catch {
      raiseSnack("error", "התרחשה שגיאה בייבוא העמודות");
    }
  }, [raiseSnack]);

  const handleAddColumn = useCallback(
    async (column: Pick<Column, "title">) => {
      if (!user?.uid) {
        raiseSnack("error", "יש להתחבר כדי ליצור עמודה");
        return;
      }

      const columnData = {
        title: column.title,
        order: columns.length,
        userId: user.uid,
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
    [raiseSnack, user, columns.length],
  );

  const handleEditColumn = useCallback(
    async (column: Column) => {
      if (!column.id) return;

      try {
        const { id, ...updateData } = column;
        await updateColumn(id, updateData);
        setColumns((prev) =>
          prev.map((c) => (c.id === column.id ? column : c)),
        );
        raiseSnack("success", "עמודה נערכה בהצלחה");
      } catch {
        raiseSnack("error", "שגיאה בעריכת העמודה");
      }
    },
    [raiseSnack],
  );

  const handleDeleteColumn = useCallback(
    async (id: string) => {
      if (!user?.uid) return;

      try {
        const tasks = await getTasks();
        if (tasks.some((t) => t.column === id)) {
          raiseSnack("warning", "לא ניתן למחוק עמודה שמכילה משימות");
          return;
        }

        await deleteColumn(id);
        setColumns((prev) => prev.filter((c) => c.id !== id));
        raiseSnack("success", "עמודה נמחקה בהצלחה");
      } catch {
        raiseSnack("error", "שגיאה במחיקת העמודה");
      }
    },
    [raiseSnack, user?.uid],
  );

  return {
    columns,
    handleGetColumns,
    handleAddColumn,
    handleEditColumn,
    handleDeleteColumn,
  };
}

export default useColumns;
