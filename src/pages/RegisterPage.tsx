import { Box, Button, TextField } from "@mui/material";
import { useForm } from "react-hook-form";
import { joiResolver } from "@hookform/resolvers/joi";
import Joi from "joi";
import { useUser } from "../providers/UserProvider";
import { Navigate } from "react-router-dom";
import ROUTES from "../router/routes";
import AuthCard from "../components/AuthCard";

const userSchema = Joi.object({
  firstName: Joi.string().min(2).max(50).required().messages({
    "string.empty": "First name is required",
    "string.min": "First name must be at least 2 characters",
    "any.required": "First name is required",
  }),
  lastName: Joi.string().min(2).max(50).required().messages({
    "string.empty": "Last name is required",
    "string.min": "Last name must be at least 2 characters",
    "any.required": "Last name is required",
  }),
  email: Joi.string()
    .email({ tlds: { allow: false } })
    .required()
    .messages({
      "string.empty": "Email is required",
      "string.email": "Invalid email address",
      "any.required": "Email is required",
    }),
  password: Joi.string().min(6).required().messages({
    "string.empty": "Password is required",
    "string.min": "Password must be at least 6 characters",
    "any.required": "Password is required",
  }),
  phone: Joi.string()
    .pattern(/^[0-9\-\+]{9,15}$/)
    .required()
    .messages({
      "string.empty": "Phone number is required",
      "string.pattern.base": "Invalid phone number",
      "any.required": "Phone number is required",
    }),
  address: Joi.string().min(5).required().messages({
    "string.empty": "Address is required",
    "string.min": "Please provide a more detailed address",
    "any.required": "Address is required",
  }),
});

type RegisterForm = {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  phone: string;
  address: string;
};

function RegisterPage() {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterForm>({
    resolver: joiResolver(userSchema),
  });

  const { signup, user } = useUser();

  const onSubmit = (data: RegisterForm) => {
    signup(data);
  };

  if (user) {
    return <Navigate to={ROUTES.HOME} replace />;
  }

  return (
    <AuthCard title="Sign up" subtitle="Create an account and start managing tasks">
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
          <TextField
            {...register("firstName")}
            label="First name"
            fullWidth
            error={!!errors.firstName}
            helperText={errors.firstName?.message as string}
          />
          <TextField
            {...register("lastName")}
            label="Last name"
            fullWidth
            error={!!errors.lastName}
            helperText={errors.lastName?.message as string}
          />
          <TextField
            {...register("phone")}
            label="Phone"
            type="tel"
            fullWidth
            error={!!errors.phone}
            helperText={errors.phone?.message as string}
          />
          <TextField
            {...register("address")}
            label="Address"
            multiline
            rows={2}
            fullWidth
            error={!!errors.address}
            helperText={errors.address?.message as string}
          />
          <Button variant="contained" type="submit" size="large" fullWidth>
            Sign up
          </Button>
        </Box>
      </form>
    </AuthCard>
  );
}

export default RegisterPage;
