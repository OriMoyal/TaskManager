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
} from "@mui/material";
import BlockIcon from "@mui/icons-material/Block";
import LockOpenIcon from "@mui/icons-material/LockOpen";
import type { User } from "../types/User";
import { useUser } from "../providers/UserProvider";
import {
  getAllUsers,
  setUserBlocked,
} from "../services/usersDataServiceFireBase";

function AdminPage() {
  const { user: currentUser } = useUser();
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingUserId, setUpdatingUserId] = useState<string | null>(null);

  const loadUsers = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const allUsers = await getAllUsers();
      setUsers(
        allUsers.sort((a, b) => a.displayName.localeCompare(b.displayName, "he")),
      );
    } catch {
      setError("שגיאה בטעינת רשימת המשתמשים");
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

    try {
      const nextBlocked = !targetUser.blocked;
      await setUserBlocked(targetUser.id, nextBlocked);
      setUsers((prev) =>
        prev.map((u) =>
          u.id === targetUser.id ? { ...u, blocked: nextBlocked } : u,
        ),
      );
    } catch {
      setError("שגיאה בעדכון סטטוס המשתמש");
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
        ניהול משתמשים
      </Typography>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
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
                <TableCell>שם</TableCell>
                <TableCell>אימייל</TableCell>
                <TableCell>תפקיד</TableCell>
                <TableCell>סטטוס</TableCell>
                <TableCell align="right">פעולות</TableCell>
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
                        label={user.role === "admin" ? "מנהל" : "משתמש"}
                        color={user.role === "admin" ? "primary" : "default"}
                        size="small"
                      />
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={user.blocked ? "חסום" : "פעיל"}
                        color={user.blocked ? "error" : "success"}
                        size="small"
                        variant="outlined"
                      />
                    </TableCell>
                    <TableCell align="right">
                      {isSelf ? (
                        <Typography variant="body2" color="text.secondary">
                          החשבון שלך
                        </Typography>
                      ) : (
                        <Button
                          size="small"
                          variant="outlined"
                          color={user.blocked ? "success" : "error"}
                          disabled={isUpdating}
                          startIcon={
                            user.blocked ? <LockOpenIcon /> : <BlockIcon />
                          }
                          onClick={() => handleToggleBlock(user)}
                        >
                          {isUpdating
                            ? "מעדכן..."
                            : user.blocked
                              ? "בטל חסימה"
                              : "חסום משתמש"}
                        </Button>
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
