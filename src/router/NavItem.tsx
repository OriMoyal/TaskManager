import { NavLink } from "react-router-dom";
import { useTheme } from "@mui/material";

function NavItem({ to, label }: { to: string; label: string }) {
  const theme = useTheme();

  return (
    <NavLink
      to={to}
      style={({ isActive }) => ({
        fontFamily: theme.typography.fontFamily,
        textDecoration: "none",
        color: isActive ? theme.palette.primary.dark : theme.palette.text.primary,
        padding: "8px 14px",
        borderRadius: "12px",
        fontSize: "0.95rem",
        fontWeight: isActive ? 600 : 500,
        transition: "all 0.2s ease",
        display: "inline-flex",
        alignItems: "center",
        backgroundColor: isActive ? "rgba(245, 184, 0, 0.18)" : "transparent",
        border: isActive
          ? "1px solid rgba(245, 184, 0, 0.35)"
          : "1px solid transparent",
      })}
    >
      {label}
    </NavLink>
  );
}

export default NavItem;
