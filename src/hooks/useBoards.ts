import { useState, useCallback, useContext } from "react";
import type { Board } from "../types/Board";
import { SnackContext } from "../providers/SnackProvider";
import {
  addBoard,
  getBoards,
  updateBoard,
  deleteBoard,
} from "../services/boardsDataServiceFireBase";
import { getColumnsByBoardId } from "../services/columnsDataServiceFireBase";
import { useUser } from "../providers/UserProvider";
import { canManageBoard } from "../utils/taskReactions";

function useBoards() {
  const [boards, setBoards] = useState<Board[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { raiseSnack } = useContext(SnackContext) as {
    raiseSnack: (
      color: "success" | "error" | "warning" | "info",
      message: string,
    ) => void;
  };
  const { user } = useUser();

  const handleGetBoards = useCallback(async () => {
    setIsLoading(true);
    try {
      const savedBoards = await getBoards();
      setBoards(savedBoards);
    } catch {
      raiseSnack("error", "התרחשה שגיאה בייבוא הלוחות");
    } finally {
      setIsLoading(false);
    }
  }, [raiseSnack]);

  const handleAddBoard = useCallback(
    async (title: string) => {
      if (!user?.id) {
        raiseSnack("error", "יש להתחבר כדי ליצור לוח");
        return;
      }

      try {
        const newId = await addBoard(title);
        const newBoard: Board = { id: newId, title, createdByUserId: user.id };
        setBoards((prev) => [...prev, newBoard]);
        raiseSnack("success", "לוח חדש נוצר בהצלחה");
      } catch {
        raiseSnack("error", "התרחשה שגיאה ביצירת הלוח");
      }
    },
    [raiseSnack, user],
  );

  const handleEditBoard = useCallback(
    async (board: Board) => {
      if (!canManageBoard(user, board)) {
        raiseSnack("error", "אין הרשאה לערוך לוח זה");
        return;
      }

      try {
        await updateBoard(board.id, { title: board.title });
        setBoards((prev) =>
          prev.map((b) => (b.id === board.id ? board : b)),
        );
        raiseSnack("success", "הלוח עודכן בהצלחה");
      } catch {
        raiseSnack("error", "שגיאה בעריכת הלוח");
      }
    },
    [raiseSnack, user],
  );

  const handleDeleteBoard = useCallback(
    async (board: Board) => {
      if (!canManageBoard(user, board)) {
        raiseSnack("error", "אין הרשאה למחוק לוח זה");
        return;
      }

      try {
        const boardColumns = await getColumnsByBoardId(board.id);
        if (boardColumns.length > 0) {
          raiseSnack("warning", "לא ניתן למחוק לוח שמכיל עמודות");
          return;
        }

        await deleteBoard(board.id);
        setBoards((prev) => prev.filter((b) => b.id !== board.id));
        raiseSnack("success", "הלוח נמחק בהצלחה");
      } catch {
        raiseSnack("error", "שגיאה במחיקת הלוח");
      }
    },
    [raiseSnack, user],
  );

  return {
    boards,
    isLoading,
    handleGetBoards,
    handleAddBoard,
    handleEditBoard,
    handleDeleteBoard,
  };
}

export default useBoards;
