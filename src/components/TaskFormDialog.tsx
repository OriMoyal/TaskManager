import { useEffect, useState } from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Button,
  MenuItem,
  Stack,
} from "@mui/material";
import { useForm, Controller } from "react-hook-form";
import type { Column } from "../types/Column";
import type { Task } from "../types/Task";
import type { User } from "../types/User";
import { getAllUsers } from "../services/usersDataServiceFireBase";
import { useUser } from "../providers/UserProvider";

type TaskFormValues = Omit<
  Task,
  "id" | "createdAt" | "savedByUsers" | "likes" | "dislikes"
>;

interface TaskFormDialogProps {
  open: boolean;
  onClose: () => void;
  initialValues?: Task;
  columns: Column[];
  handleSave: (data: Task) => void;
}

function TaskFormDialog({
  open,
  onClose,
  initialValues,
  columns,
  handleSave,
}: TaskFormDialogProps) {
  const { user: currentUser } = useUser();
  const [users, setUsers] = useState<User[]>([]);
  const [usersLoading, setUsersLoading] = useState(false);

  const { control, handleSubmit, reset } = useForm<TaskFormValues>({
    defaultValues: {
      title: "",
      description: "",
      status: "pending",
      dueDate: new Date(),
      priority: "medium",
      columnId: columns[0]?.id ?? "",
      assignedUserId: currentUser?.id ?? "",
      createdByUserId: currentUser?.id ?? "",
    },
  });

  useEffect(() => {
    if (!open) return;

    reset(
      initialValues
        ? {
            title: initialValues.title,
            description: initialValues.description,
            status: initialValues.status,
            dueDate: initialValues.dueDate,
            priority: initialValues.priority,
            columnId: initialValues.columnId,
            assignedUserId: initialValues.assignedUserId ?? "",
            createdByUserId: initialValues.createdByUserId,
          }
        : {
            title: "",
            description: "",
            status: "pending",
            dueDate: new Date(),
            priority: "medium",
            columnId: columns[0]?.id ?? "",
            assignedUserId: currentUser?.id ?? "",
            createdByUserId: currentUser?.id ?? "",
          },
    );
  }, [open, initialValues, columns, currentUser?.id, reset]);

  useEffect(() => {
    if (!open) return;

    let cancelled = false;
    setUsersLoading(true);

    getAllUsers()
      .then((allUsers) => {
        if (cancelled) return;
        const sorted = allUsers
          .filter((u) => !u.blocked)
          .sort((a, b) => a.displayName.localeCompare(b.displayName, "en"));

        // Always include the current user so self-assign works even if the list is partial.
        if (
          currentUser &&
          !sorted.some((u) => u.id === currentUser.id)
        ) {
          sorted.unshift(currentUser);
        }

        setUsers(sorted);
      })
      .catch(() => {
        if (!cancelled) {
          setUsers(currentUser ? [currentUser] : []);
        }
      })
      .finally(() => {
        if (!cancelled) setUsersLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [open, currentUser]);

  const onSubmit = (data: TaskFormValues) => {
    handleSave({
      ...data,
      id: initialValues?.id ?? "",
      assignedUserId: data.assignedUserId?.trim() || null,
      savedByUsers: initialValues?.savedByUsers ?? [],
      likes: initialValues?.likes ?? [],
      dislikes: initialValues?.dislikes ?? [],
      createdAt: initialValues?.createdAt ?? new Date(),
      createdByUserId:
        initialValues?.createdByUserId ?? currentUser?.id ?? "",
    });

    onClose();
  };

  const formatUserLabel = (u: User) => {
    const base = u.displayName || u.email;
    if (u.id === currentUser?.id) {
      return `${base} (Me)`;
    }
    return `${base} (${u.email})`;
  };

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle>
        {initialValues ? "Edit task" : "Add new task"}
      </DialogTitle>
      <form onSubmit={handleSubmit(onSubmit)}>
        <DialogContent dividers>
          <Stack spacing={3}>
            <Controller
              name="title"
              control={control}
              rules={{ required: "This field is required" }}
              render={({ field, fieldState: { error } }) => (
                <TextField
                  {...field}
                  label="Title"
                  fullWidth
                  error={!!error}
                  helperText={error?.message}
                />
              )}
            />

            <Controller
              name="description"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  label="Description"
                  fullWidth
                  multiline
                  rows={3}
                />
              )}
            />

            <Controller
              name="assignedUserId"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  select
                  label="Assignee"
                  fullWidth
                  disabled={usersLoading}
                  helperText={
                    usersLoading
                      ? "Loading users..."
                      : "Assign to yourself or another registered user — they will see it under My Tasks"
                  }
                >
                  <MenuItem value="">
                    <em>Unassigned</em>
                  </MenuItem>
                  {users.map((u) => (
                    <MenuItem key={u.id} value={u.id}>
                      {formatUserLabel(u)}
                    </MenuItem>
                  ))}
                </TextField>
              )}
            />

            <Controller
              name="columnId"
              control={control}
              rules={{ required: "Please select a column" }}
              render={({ field, fieldState: { error } }) => (
                <TextField
                  {...field}
                  select
                  label="Column"
                  fullWidth
                  error={!!error}
                  helperText={error?.message}
                >
                  {columns.map((col) => (
                    <MenuItem key={col.id} value={col.id}>
                      {col.title}
                    </MenuItem>
                  ))}
                </TextField>
              )}
            />

            <Stack direction="row" spacing={2}>
              <Controller
                name="status"
                control={control}
                render={({ field }) => (
                  <TextField {...field} select label="Status" fullWidth>
                    <MenuItem value="pending">Pending</MenuItem>
                    <MenuItem value="in-progress">In Progress</MenuItem>
                    <MenuItem value="completed">Completed</MenuItem>
                  </TextField>
                )}
              />

              <Controller
                name="priority"
                control={control}
                render={({ field }) => (
                  <TextField {...field} select label="Priority" fullWidth>
                    <MenuItem value="low">Low</MenuItem>
                    <MenuItem value="medium">Medium</MenuItem>
                    <MenuItem value="high">High</MenuItem>
                  </TextField>
                )}
              />
            </Stack>

            <Controller
              name="dueDate"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  label="Due date"
                  type="date"
                  fullWidth
                  onChange={(e) => field.onChange(new Date(e.target.value))}
                  value={
                    field.value instanceof Date
                      ? field.value.toISOString().split("T")[0]
                      : field.value
                  }
                />
              )}
            />
          </Stack>
        </DialogContent>

        <DialogActions>
          <Button onClick={onClose} color="inherit">
            Cancel
          </Button>
          <Button type="submit" variant="contained" color="primary">
            {initialValues ? "Save" : "Create task"}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}

export default TaskFormDialog;
