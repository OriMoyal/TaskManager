import { useCallback, useEffect, useState } from "react";
import {
  Box,
  Typography,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  Button,
  CircularProgress,
  Alert,
  IconButton,
} from "@mui/material";
import BlockIcon from "@mui/icons-material/Block";
import LockOpenIcon from "@mui/icons-material/LockOpen";
import DeleteIcon from "@mui/icons-material/Delete";
import type { User } from "../types/User";
import { useUser } from "../providers/UserProvider";
import {
  getAllUsers,
  setUserBlocked,
  deleteUserCompletely,
} from "../services/usersDataServiceFireBase";

function AdminPage() {
  const { user: currentUser } = useUser();
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [warning, setWarning] = useState("");
  const [updatingUserId, setUpdatingUserId] = useState<string | null>(null);

  const loadUsers = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const allUsers = await getAllUsers();
      setUsers(
        allUsers.sort((a, b) => a.displayName.localeCompare(b.displayName, "en")),
      );
    } catch {
      setError("Failed to load users");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  const handleToggleBlock = async (targetUser: User) => {
    if (!currentUser || targetUser.id === currentUser.id) return;

    setUpdatingUserId(targetUser.id);
    setError("");
    setWarning("");

    try {
      const nextBlocked = !targetUser.blocked;
      await setUserBlocked(targetUser.id, nextBlocked);
      setUsers((prev) =>
        prev.map((u) =>
          u.id === targetUser.id ? { ...u, blocked: nextBlocked } : u,
        ),
      );
    } catch {
      setError("Failed to update user status");
    } finally {
      setUpdatingUserId(null);
    }
  };

  const handleDeleteUser = async (targetUser: User) => {
    if (!currentUser || targetUser.id === currentUser.id) return;

    const confirmed = confirm(
      `Delete ${targetUser.displayName} permanently?\n\nThis will remove their profile, boards, columns, tasks, reactions, and contact messages. This cannot be undone.`,
    );
    if (!confirmed) return;

    setUpdatingUserId(targetUser.id);
    setError("");
    setWarning("");

    try {
      const result = await deleteUserCompletely(targetUser.id);
      setUsers((prev) => prev.filter((u) => u.id !== targetUser.id));
      if (!result.authDeleted) {
        setWarning(
          `${targetUser.displayName}'s data was deleted, but their Auth login could not be removed automatically. Deploy Cloud Functions or delete them from Firebase Console → Authentication.`,
        );
      }
    } catch (err) {
      const message =
        err instanceof Error && err.message
          ? err.message
          : "Failed to delete user";
      setError(message);
    } finally {
      setUpdatingUserId(null);
    }
  };

  return (
    <Box sx={{ p: 3, maxWidth: 960, mx: "auto" }}>
      <Typography
        variant="h4"
        component="h1"
        gutterBottom
        sx={{ fontWeight: 700, color: "primary.dark", mb: 3 }}
      >
        User management
      </Typography>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      {warning && (
        <Alert severity="warning" sx={{ mb: 2 }} onClose={() => setWarning("")}>
          {warning}
        </Alert>
      )}

      {loading ? (
        <Box sx={{ display: "flex", justifyContent: "center", py: 6 }}>
          <CircularProgress />
        </Box>
      ) : (
        <TableContainer component={Paper} elevation={0}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Name</TableCell>
                <TableCell>Email</TableCell>
                <TableCell>Role</TableCell>
                <TableCell>Status</TableCell>
                <TableCell align="right" sx={{ width: 200, whiteSpace: "nowrap" }}>
                  Actions
                </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {users.map((user) => {
                const isSelf = user.id === currentUser?.id;
                const isUpdating = updatingUserId === user.id;

                return (
                  <TableRow key={user.id} hover>
                    <TableCell>{user.displayName}</TableCell>
                    <TableCell>{user.email}</TableCell>
                    <TableCell>
                      <Chip
                        label={user.role === "admin" ? "Admin" : "User"}
                        color={user.role === "admin" ? "primary" : "default"}
                        size="small"
                      />
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={user.blocked ? "Blocked" : "Active"}
                        color={user.blocked ? "error" : "success"}
                        size="small"
                        variant="outlined"
                      />
                    </TableCell>
                    <TableCell align="right" sx={{ width: 200, whiteSpace: "nowrap" }}>
                      {isSelf ? (
                        <Typography variant="body2" color="text.secondary">
                          Your account
                        </Typography>
                      ) : (
                        <Box
                          sx={{
                            display: "inline-flex",
                            alignItems: "center",
                            justifyContent: "flex-end",
                            gap: 0.5,
                            width: "100%",
                          }}
                        >
                          <Button
                            size="small"
                            variant="outlined"
                            color={user.blocked ? "success" : "error"}
                            disabled={isUpdating}
                            startIcon={
                              user.blocked ? <LockOpenIcon /> : <BlockIcon />
                            }
                            onClick={() => handleToggleBlock(user)}
                            sx={{ minWidth: 128 }}
                          >
                            {isUpdating
                              ? "Updating..."
                              : user.blocked
                                ? "Unblock"
                                : "Block"}
                          </Button>
                          <IconButton
                            size="small"
                            color="error"
                            disabled={isUpdating}
                            aria-label={`Delete ${user.displayName}`}
                            onClick={() => handleDeleteUser(user)}
                          >
                            <DeleteIcon fontSize="small" />
                          </IconButton>
                        </Box>
                      )}
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </TableContainer>
      )}
    </Box>
  );
}

export default AdminPage;
