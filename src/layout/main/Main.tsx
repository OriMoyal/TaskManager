import { Box, useTheme } from "@mui/material";
import type { ReactNode } from "react";

function Main({ children }: { children: ReactNode }) {
  const theme = useTheme();
  const isDark = theme.palette.mode === "dark";

  return (
    <Box
      component="main"
      sx={{
        minHeight: "80vh",
        padding: 2,
        background: isDark
          ? "radial-gradient(ellipse at 20% 0%, rgba(245, 184, 0, 0.08) 0%, transparent 55%), linear-gradient(180deg, #1A1812 0%, #221F18 100%)"
          : "radial-gradient(ellipse at 20% 0%, rgba(255, 213, 79, 0.35) 0%, transparent 50%), linear-gradient(180deg, #FFFBF0 0%, #FFF8E1 100%)",
      }}
    >
      {children}
    </Box>
  );
}

export default Main;
