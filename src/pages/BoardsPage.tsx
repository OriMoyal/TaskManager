import { useEffect, useState, memo } from "react";
import {
  Box,
  Typography,
  Button,
  Card,
  CardContent,
  CardActions,
  IconButton,
  CircularProgress,
  Fab,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import DashboardIcon from "@mui/icons-material/Dashboard";
import { useNavigate } from "react-router-dom";
import useBoards from "../hooks/useBoards";
import BoardFormDialog from "../components/BoardFormDialog";
import type { Board } from "../types/Board";
import ROUTES from "../router/routes";
import { useUser } from "../providers/UserProvider";
import { canManageBoard } from "../utils/taskReactions";

function BoardsPage() {
  const navigate = useNavigate();
  const { user } = useUser();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingBoard, setEditingBoard] = useState<Board | undefined>();
  const {
    boards,
    isLoading,
    handleGetBoards,
    handleAddBoard,
    handleEditBoard,
    handleDeleteBoard,
  } = useBoards();

  useEffect(() => {
    handleGetBoards();
  }, [handleGetBoards]);

  const handleSave = (data: Board | Pick<Board, "title">) => {
    if ("id" in data) {
      handleEditBoard(data);
    } else {
      handleAddBoard(data.title);
    }
  };

  if (isLoading) {
    return (
      <Box sx={{ p: 6, display: "flex", justifyContent: "center" }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box sx={{ p: 3, pb: 10 }}>
      <Typography
        variant="h4"
        component="h1"
        gutterBottom
        sx={{ fontWeight: 700, color: "primary.dark" }}
      >
        BOARDS
      </Typography>

      {boards.length === 0 ? (
        <Box sx={{ textAlign: "center", py: 8 }}>
          <Typography variant="h6" gutterBottom>
            No boards — create your first board to get started
          </Typography>
          <Button
            variant="contained"
            startIcon={<DashboardIcon />}
            onClick={() => {
              setEditingBoard(undefined);
              setIsDialogOpen(true);
            }}
            sx={{ mt: 2 }}
          >
            Create first board
          </Button>
        </Box>
      ) : (
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: {
              xs: "1fr",
              sm: "repeat(2, 1fr)",
              md: "repeat(3, 1fr)",
            },
            gap: 2,
          }}
        >
          {boards.map((board) => {
            const canManage = canManageBoard(user, board);

            return (
            <Card key={board.id} elevation={0} sx={{ borderTop: 4, borderColor: "primary.main" }}>
              <CardContent>
                <Typography variant="h6" component="h2" gutterBottom sx={{textAlign: "center", fontWeight: 700,marginTop: 2 }}>
                  {board.title}
                </Typography>
              </CardContent>
              <CardActions sx={{ justifyContent: "space-between", px: 2, pb: 2 }}>
                <Button
                  variant="contained"
                  onClick={() => navigate(`${ROUTES.BOARD}${board.id}`)}
                >
                  Open board
                </Button>
                {canManage && (
                  <Box>
                    <IconButton
                      aria-label="Edit board"
                      onClick={() => {
                        setEditingBoard(board);
                        setIsDialogOpen(true);
                      }}
                    >
                      <EditIcon fontSize="small" />
                    </IconButton>
                    <IconButton
                      aria-label="Delete board"
                      onClick={() => {
                        if (confirm("Delete this board?")) {
                          handleDeleteBoard(board);
                        }
                      }}
                    >
                      <DeleteIcon fontSize="small" color="error" />
                    </IconButton>
                  </Box>
                )}
              </CardActions>
            </Card>
            );
          })}
        </Box>
      )}

      <Fab
        color="primary"
        aria-label="add board"
        onClick={() => {
          setEditingBoard(undefined);
          setIsDialogOpen(true);
        }}
        sx={{ position: "fixed", bottom: 80, right: 16 }}
      >
        <AddIcon />
      </Fab>

      {isDialogOpen && (
        <BoardFormDialog
          open={isDialogOpen}
          onClose={() => setIsDialogOpen(false)}
          initialValues={editingBoard}
          handleSave={handleSave}
        />
      )}
    </Box>
  );
}

export default memo(BoardsPage);
