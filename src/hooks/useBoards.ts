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
      raiseSnack("error", "Failed to load boards");
    } finally {
      setIsLoading(false);
    }
  }, [raiseSnack]);

  const handleAddBoard = useCallback(
    async (title: string) => {
      if (!user?.id) {
        raiseSnack("error", "Please sign in to create a board");
        return;
      }

      try {
        const newId = await addBoard(title);
        const newBoard: Board = { id: newId, title, createdByUserId: user.id };
        setBoards((prev) => [...prev, newBoard]);
        raiseSnack("success", "New board created successfully");
      } catch {
        raiseSnack("error", "Failed to create board");
      }
    },
    [raiseSnack, user],
  );

  const handleEditBoard = useCallback(
    async (board: Board) => {
      if (!canManageBoard(user, board)) {
        raiseSnack("error", "You do not have permission to edit this board");
        return;
      }

      try {
        await updateBoard(board.id, { title: board.title });
        setBoards((prev) =>
          prev.map((b) => (b.id === board.id ? board : b)),
        );
        raiseSnack("success", "Board updated successfully");
      } catch {
        raiseSnack("error", "Failed to edit board");
      }
    },
    [raiseSnack, user],
  );

  const handleDeleteBoard = useCallback(
    async (board: Board) => {
      if (!canManageBoard(user, board)) {
        raiseSnack("error", "You do not have permission to delete this board");
        return;
      }

      try {
        const boardColumns = await getColumnsByBoardId(board.id);
        if (boardColumns.length > 0) {
          raiseSnack("warning", "Cannot delete a board that contains columns");
          return;
        }

        await deleteBoard(board.id);
        setBoards((prev) => prev.filter((b) => b.id !== board.id));
        raiseSnack("success", "Board deleted successfully");
      } catch {
        raiseSnack("error", "Failed to delete board");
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
