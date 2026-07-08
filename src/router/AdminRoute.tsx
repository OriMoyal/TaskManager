import { Navigate } from "react-router-dom";
import CircularProgress from "@mui/material/CircularProgress";
import { Box } from "@mui/material";
import { useUser } from "../providers/UserProvider";
import ROUTES from "./routes";
import type { ReactNode } from "react";

function AdminRoute({ children }: { children: ReactNode }) {
  const { user, loading } = useUser();

  if (loading) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", p: 6 }}>
        <CircularProgress color="primary" />
      </Box>
    );
  }

  if (!user || user.role !== "admin") {
    return <Navigate to={ROUTES.HOME} replace />;
  }

  return children;
}

export default AdminRoute;
