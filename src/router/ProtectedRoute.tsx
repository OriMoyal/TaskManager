import { Navigate, useLocation } from "react-router-dom";
import CircularProgress from "@mui/material/CircularProgress";
import { Box, Alert } from "@mui/material";
import { useUser } from "../providers/UserProvider";
import ROUTES from "./routes";
import type { ReactNode } from "react";

function ProtectedRoute({ children }: { children: ReactNode }) {
  const { user, loading, logout } = useUser();
  const location = useLocation();

  if (loading) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", p: 6 }}>
        <CircularProgress color="primary" />
      </Box>
    );
  }

  if (!user) {
    return <Navigate to={ROUTES.LOGIN} replace state={{ from: location.pathname }} />;
  }

  if (user.blocked) {
    void logout();
    return (
      <Navigate
        to={ROUTES.LOGIN}
        replace
        state={{ blocked: true, from: location.pathname }}
      />
    );
  }

  return <>{children}</>;
}

export default ProtectedRoute;
