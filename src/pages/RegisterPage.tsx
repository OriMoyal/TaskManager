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
    "string.empty": "שם פרטי הוא שדה חובה",
    "string.min": "שם פרטי חייב להכיל לפחות 2 תווים",
    "any.required": "שם פרטי הוא שדה חובה",
  }),
  lastName: Joi.string().min(2).max(50).required().messages({
    "string.empty": "שם משפחה הוא שדה חובה",
    "string.min": "שם משפחה חייב להכיל לפחות 2 תווים",
    "any.required": "שם משפחה הוא שדה חובה",
  }),
  email: Joi.string()
    .email({ tlds: { allow: false } })
    .required()
    .messages({
      "string.empty": "אימייל הוא שדה חובה",
      "string.email": "כתובת האימייל אינה תקינה",
      "any.required": "אימייל הוא שדה חובה",
    }),
  password: Joi.string().min(6).required().messages({
    "string.empty": "סיסמה היא שדה חובה",
    "string.min": "הסיסמה חייבת להכיל לפחות 6 תווים",
    "any.required": "סיסמה היא שדה חובה",
  }),
  phone: Joi.string()
    .pattern(/^[0-9\-\+]{9,15}$/)
    .required()
    .messages({
      "string.empty": "מספר טלפון הוא שדה חובה",
      "string.pattern.base": "מספר הטלפון אינו תקין",
      "any.required": "מספר טלפון הוא שדה חובה",
    }),
  address: Joi.string().min(5).required().messages({
    "string.empty": "כתובת מגורים היא שדה חובה",
    "string.min": "הכתובת חייבת להיות מפורטת יותר",
    "any.required": "כתובת מגורים היא שדה חובה",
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
    <AuthCard title="הרשמה" subtitle="צרו חשבון והתחילו לנהל משימות">
      <form onSubmit={handleSubmit(onSubmit)}>
        <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
          <TextField
            {...register("email")}
            label="אימייל"
            fullWidth
            error={!!errors.email}
            helperText={errors.email?.message as string}
          />
          <TextField
            {...register("password")}
            label="סיסמה"
            type="password"
            fullWidth
            error={!!errors.password}
            helperText={errors.password?.message as string}
          />
          <TextField
            {...register("firstName")}
            label="שם פרטי"
            fullWidth
            error={!!errors.firstName}
            helperText={errors.firstName?.message as string}
          />
          <TextField
            {...register("lastName")}
            label="שם משפחה"
            fullWidth
            error={!!errors.lastName}
            helperText={errors.lastName?.message as string}
          />
          <TextField
            {...register("phone")}
            label="טלפון"
            type="tel"
            fullWidth
            error={!!errors.phone}
            helperText={errors.phone?.message as string}
          />
          <TextField
            {...register("address")}
            label="כתובת"
            multiline
            rows={2}
            fullWidth
            error={!!errors.address}
            helperText={errors.address?.message as string}
          />
          <Button variant="contained" type="submit" size="large" fullWidth>
            הרשמה
          </Button>
        </Box>
      </form>
    </AuthCard>
  );
}

export default RegisterPage;
