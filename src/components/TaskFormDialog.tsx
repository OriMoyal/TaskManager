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

type TaskFormValues = Omit<Task, "id" | "createdAt" | "savedByUsers" | "likes" | "dislikes">;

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
  const { control, handleSubmit, reset } = useForm<TaskFormValues>({
    defaultValues: initialValues
      ? {
          title: initialValues.title,
          description: initialValues.description,
          status: initialValues.status,
          dueDate: initialValues.dueDate,
          priority: initialValues.priority,
          columnId: initialValues.columnId,
          assignedUserId: initialValues.assignedUserId ?? "",
        }
      : {
          title: "",
          description: "",
          status: "pending",
          dueDate: new Date(),
          priority: "medium",
          columnId: columns[0]?.id ?? "",
          assignedUserId: "",
        },
  });

  const onSubmit = (data: TaskFormValues) => {
    handleSave({
      ...data,
      id: initialValues?.id ?? "",
      assignedUserId: data.assignedUserId?.trim() || null,
      savedByUsers: initialValues?.savedByUsers ?? [],
      likes: initialValues?.likes ?? [],
      dislikes: initialValues?.dislikes ?? [],
      createdAt: initialValues?.createdAt ?? new Date(),
    });

    reset();
    onClose();
  };

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle>
        {initialValues ? "עריכת משימה" : "הוספת משימה חדשה"}
      </DialogTitle>
      <form onSubmit={handleSubmit(onSubmit)}>
        <DialogContent dividers>
          <Stack spacing={3}>
            <Controller
              name="title"
              control={control}
              rules={{ required: "זהו שדה חובה" }}
              render={({ field, fieldState: { error } }) => (
                <TextField
                  {...field}
                  label="כותרת"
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
                  label="תיאור"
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
                  label="מזהה משתמש מוקצה (UID)"
                  fullWidth
                  helperText="השאר ריק להקצאה אוטומטית למשתמש הנוכחי"
                />
              )}
            />

            <Controller
              name="columnId"
              control={control}
              rules={{ required: "יש לבחור עמודה" }}
              render={({ field, fieldState: { error } }) => (
                <TextField
                  {...field}
                  select
                  label="עמודה"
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
                  <TextField {...field} select label="סטטוס" fullWidth>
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
                  <TextField {...field} select label="עדיפות" fullWidth>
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
                  label="תאריך יעד"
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
            ביטול
          </Button>
          <Button type="submit" variant="contained" color="primary">
            {initialValues ? "עריכה" : "צור משימה"}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}

export default TaskFormDialog;
