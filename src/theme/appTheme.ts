import { createTheme, type ThemeOptions } from "@mui/material/styles";

const yellow = {
  main: "#F5B800",
  light: "#FFD54F",
  dark: "#E5A800",
  contrastText: "#1A1A1A",
};

const amber = {
  main: "#FFF8E1",
  light: "#FFFEF5",
  dark: "#FFE082",
  contrastText: "#5D4E00",
};

const sharedTypography = {
  fontFamily: '"Plus Jakarta Sans", "Inter", "Segoe UI", sans-serif',
  h1: { fontWeight: 700, letterSpacing: "-0.02em" },
  h2: { fontWeight: 700, letterSpacing: "-0.02em" },
  h3: { fontWeight: 600 },
  h4: { fontWeight: 600 },
  h5: { fontWeight: 600 },
  h6: { fontWeight: 600 },
  button: { textTransform: "none" as const, fontWeight: 600 },
};

const sharedShape = { borderRadius: 14 };

function getComponents(isDark: boolean): ThemeOptions["components"] {
  return {
    MuiCssBaseline: {
      styleOverrides: {
        body: {
          scrollbarColor: isDark ? "#F5B800 #2A2618" : "#F5B800 #FFF8E1",
          "&::-webkit-scrollbar, & *::-webkit-scrollbar": {
            width: 8,
            height: 8,
          },
          "&::-webkit-scrollbar-thumb, & *::-webkit-scrollbar-thumb": {
            borderRadius: 8,
            backgroundColor: "#F5B800",
          },
          "&::-webkit-scrollbar-track, & *::-webkit-scrollbar-track": {
            backgroundColor: isDark ? "#2A2618" : "#FFF8E1",
          },
        },
      },
    },
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: {
        root: { borderRadius: 12, padding: "9px 22px" },
      },
      variants: [
        {
          props: { variant: "contained", color: "primary" },
          style: {
            background: "linear-gradient(135deg, #FFD54F 0%, #F5B800 100%)",
            color: "#1A1A1A",
            boxShadow: "0 4px 14px rgba(245, 184, 0, 0.35)",
            "&:hover": {
              background: "linear-gradient(135deg, #FFE082 0%, #FFC107 100%)",
              boxShadow: "0 6px 20px rgba(245, 184, 0, 0.45)",
            },
          },
        },
        {
          props: { variant: "outlined", color: "primary" },
          style: {
            borderWidth: 2,
            "&:hover": { borderWidth: 2 },
          },
        },
      ],
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          backgroundImage: "none",
          borderRadius: 16,
          border: isDark
            ? "1px solid rgba(245, 184, 0, 0.15)"
            : "1px solid rgba(245, 184, 0, 0.12)",
          boxShadow: isDark
            ? "0 8px 32px rgba(0, 0, 0, 0.3)"
            : "0 8px 32px rgba(245, 184, 0, 0.08)",
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: 16,
          border: isDark
            ? "1px solid rgba(245, 184, 0, 0.12)"
            : "1px solid rgba(245, 184, 0, 0.18)",
          boxShadow: "0 4px 20px rgba(245, 184, 0, 0.1)",
          transition: "transform 0.2s ease, box-shadow 0.2s ease",
          "&:hover": {
            transform: "translateY(-2px)",
            boxShadow: "0 12px 28px rgba(245, 184, 0, 0.18)",
          },
        },
      },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          borderRadius: 12,
          backgroundColor: isDark ? "rgba(255,255,255,0.04)" : "#FFFFFF",
        },
      },
    },
    MuiFab: {
      styleOverrides: {
        primary: {
          background: "linear-gradient(135deg, #FFD54F, #F5B800)",
          color: "#1A1A1A",
          boxShadow: "0 8px 24px rgba(245, 184, 0, 0.4)",
          "&:hover": {
            background: "linear-gradient(135deg, #FFE082, #FFC107)",
          },
        },
      },
    },
    MuiAppBar: {
      styleOverrides: {
        root: {
          backdropFilter: "blur(16px)",
          borderBottom: "1px solid rgba(245, 184, 0, 0.25)",
          backgroundColor: isDark
            ? "rgba(26, 24, 18, 0.92)"
            : "rgba(255, 255, 255, 0.88)",
          color: isDark ? "#FFFEF5" : "#1A1A1A",
          boxShadow: "0 4px 24px rgba(245, 184, 0, 0.1)",
        },
      },
    },
    MuiDialog: {
      styleOverrides: {
        paper: { borderRadius: 20 },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: { fontWeight: 600 },
      },
    },
  };
}

export function createAppTheme(isDark: boolean) {
  return createTheme({
    palette: {
      mode: isDark ? "dark" : "light",
      primary: yellow,
      secondary: amber,
      ...(isDark
        ? {
            background: {
              default: "#1A1812",
              paper: "#252218",
            },
            text: {
              primary: "#FFFEF5",
              secondary: "#C4B89A",
            },
            divider: "rgba(245, 184, 0, 0.12)",
          }
        : {
            background: {
              default: "#FFFBF0",
              paper: "#FFFFFF",
            },
            text: {
              primary: "#1A1A1A",
              secondary: "#6B6560",
            },
            divider: "rgba(245, 184, 0, 0.2)",
          }),
      success: { main: "#22C55E" },
      error: { main: "#EF4444" },
      warning: { main: "#F59E0B" },
      info: { main: "#F5B800" },
    },
    typography: sharedTypography,
    shape: sharedShape,
    components: getComponents(isDark),
  });
}
