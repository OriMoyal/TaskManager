import { Box, Button, Paper, TextField, Typography } from "@mui/material";
import { decrement, increment, reset, setStep } from "../store/counterSlice";
import { useAppDispatch, useAppSelector } from "../store/hooks";

function Counter() {
  const dispatch = useAppDispatch();
  const { count, step } = useAppSelector((state) => state.counter);

  return (
    <Paper sx={{ p: 3, maxWidth: 400, mx: "auto", mt: 4 }}>
      <Typography variant="h5" gutterBottom>
        Counter (Redux)
      </Typography>

      <Typography variant="h3" align="center" sx={{ my: 2 }}>
        {count}
      </Typography>

      <Box sx={{ display: "flex", gap: 1, justifyContent: "center", mb: 2 }}>
        <Button variant="contained" onClick={() => dispatch(decrement())}>
          -
        </Button>
        <Button variant="contained" onClick={() => dispatch(increment())}>
          +
        </Button>
        <Button variant="outlined" onClick={() => dispatch(reset())}>
          Reset
        </Button>
      </Box>

      <TextField
        label="Step"
        type="number"
        size="small"
        fullWidth
        value={step}
        onChange={(e) => dispatch(setStep(Number(e.target.value) || 1))}
      />
    </Paper>
  );
}

export default Counter;
