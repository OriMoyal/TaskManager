import { Box, Button, TextField, Alert } from "@mui/material";
import { useContext } from "react";
import { useForm } from "react-hook-form";
import { joiResolver } from "@hookform/resolvers/joi";
import Joi from "joi";
import { useUser } from "../providers/UserProvider";
import { SnackContext } from "../providers/SnackProvider";
import ROUTES from "../router/routes";
import { Navigate, useLocation } from "react-router-dom";
import AuthCard from "../components/AuthCard";

type SnackContextValue = {
  raiseSnack: (
    color: "success" | "error" | "warning" | "info",
    message: string,
    delay?: number,
    variant?: "filled" | "standard" | "outlined",
  ) => void;
};

const loginSchema = Joi.object({
  email: Joi.string()
    .email({ tlds: { allow: false } })
    .required()
    .messages({
      "string.empty": "Email is required",
      "string.email": "Invalid email address",
    }),
  password: Joi.string().min(6).required().messages({
    "string.empty": "Password is required",
    "string.min": "Password must be at least 6 characters",
  }),
});

type LoginForm = {
  email: string;
  password: string;
};

function LoginPage() {
  const location = useLocation();
  const from =
    (location.state as { from?: string } | null)?.from ?? ROUTES.HOME;
  const blocked = Boolean(
    (location.state as { blocked?: boolean } | null)?.blocked,
  );

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginForm>({
    resolver: joiResolver(loginSchema),
  });
  const { login, user } = useUser();
  const { raiseSnack } = useContext(SnackContext) as SnackContextValue;

  const onSubmit = async (data: LoginForm) => {
    try {
      await login(data.email, data.password);
    } catch (error) {
      if (error instanceof Error && error.message === "ACCOUNT_BLOCKED") {
        raiseSnack(
          "error",
          "Your account is blocked. Please contact an administrator.",
        );
        return;
      }
      raiseSnack("error", "Login failed. Please check your credentials.");
    }
  };

  if (user) {
    return <Navigate to={from} replace />;
  }

  return (
    <AuthCard title="Welcome back" subtitle="Sign in to manage your tasks">
      {blocked && (
        <Alert severity="error" sx={{ mb: 2 }}>
          Your account is blocked. Please contact an administrator.
        </Alert>
      )}
      <form onSubmit={handleSubmit(onSubmit)}>
        <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
          <TextField
            {...register("email")}
            label="Email"
            fullWidth
            error={!!errors.email}
            helperText={errors.email?.message as string}
          />
          <TextField
            {...register("password")}
            label="Password"
            type="password"
            fullWidth
            error={!!errors.password}
            helperText={errors.password?.message as string}
          />
          <Button variant="contained" type="submit" size="large" fullWidth>
            Sign in
          </Button>
        </Box>
      </form>
    </AuthCard>
  );
}

export default LoginPage;
