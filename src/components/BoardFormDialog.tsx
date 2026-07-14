import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Button,
} from "@mui/material";
import { useForm, Controller } from "react-hook-form";
import type { Board } from "../types/Board";

interface BoardFormDialogProps {
  open: boolean;
  onClose: () => void;
  initialValues?: Board;
  handleSave: (data: Board | Pick<Board, "title">) => void;
}

function BoardFormDialog({
  open,
  onClose,
  initialValues,
  handleSave,
}: BoardFormDialogProps) {
  const { control, handleSubmit, reset } = useForm<{ title: string }>({
    defaultValues: { title: initialValues?.title ?? "" },
  });

  const onSubmit = (data: { title: string }) => {
    if (initialValues) {
      handleSave({ ...initialValues, title: data.title });
    } else {
      handleSave({ title: data.title });
    }
    reset();
    onClose();
  };

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="xs">
      <DialogTitle>{initialValues ? "Edit board" : "Create new board"}</DialogTitle>
      <form onSubmit={handleSubmit(onSubmit)}>
        <DialogContent dividers>
          <Controller
            name="title"
            control={control}
            rules={{ required: "Title is required" }}
            render={({ field, fieldState: { error } }) => (
              <TextField
                {...field}
                label="Board title"
                fullWidth
                autoFocus
                error={!!error}
                helperText={error?.message}
              />
            )}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={onClose} color="inherit">
            Cancel
          </Button>
          <Button type="submit" variant="contained">
            {initialValues ? "Save" : "Create board"}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}

export default BoardFormDialog;
