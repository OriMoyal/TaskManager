import {
  AppBar,
  Toolbar,
  Typography,
  Button,
  Box,
  IconButton,
} from "@mui/material";
import MenuIcon from "@mui/icons-material/Menu";
import NavItem from "../../router/NavItem";
import ROUTES from "../../router/routes";
import { useNavigate } from "react-router-dom";
import {
  ProjectThemeContext,
  type ThemeContextType,
} from "../../providers/ProjectThemeProvider";
import { Brightness4, Brightness7 } from "@mui/icons-material";
import { useContext } from "react";
import { useUser } from "../../providers/UserProvider";

function Header() {
  const navigate = useNavigate();
  const { isDark, toggleMode } = useContext(
    ProjectThemeContext,
  ) as ThemeContextType;
  const { user, logout } = useUser();

  return (
    <AppBar position="sticky" elevation={0}>
      <Toolbar sx={{ justifyContent: "space-between", gap: 2 }}>
        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
          <IconButton
            size="large"
            edge="start"
            color="inherit"
            aria-label="menu"
            sx={{ display: { xs: "inline-flex", md: "none" } }}
          >
            <MenuIcon />
          </IconButton>
          <Typography
            variant="h6"
            component="div"
            sx={{ fontWeight: 700, cursor: "pointer", letterSpacing: "-0.03em" }}
            onClick={() => navigate(ROUTES.HOME)}
          >
            Task
            <Box component="span" sx={{ color: "primary.main" }}>
              Flow
            </Box>
          </Typography>
        </Box>

        <Box sx={{ display: "flex", alignItems: "center" }}>
          <Box sx={{ display: { xs: "none", md: "flex" } }}>
            <NavItem to={ROUTES.HOME} label="Home" />
            <NavItem to={ROUTES.ABOUT} label="About" />
            <NavItem to={ROUTES.CONTACT} label="Contact" />
          </Box>

          {user ? (
            <Button
              onClick={() => logout()}
              variant="outlined"
              color="primary"
              sx={{ ml: 1 }}
            >
              Log Out
            </Button>
          ) : (
            <>
              <Button
                onClick={() => navigate(ROUTES.LOGIN)}
                variant="outlined"
                color="primary"
                sx={{ ml: 1 }}
              >
                Log In
              </Button>
              <Button
                onClick={() => navigate(ROUTES.REGISTER)}
                variant="contained"
                color="primary"
                sx={{ ml: 1 }}
              >
                Register
              </Button>
            </>
          )}

          <IconButton onClick={toggleMode} color="inherit" sx={{ ml: 0.5 }}>
            {isDark ? <Brightness7 /> : <Brightness4 />}
          </IconButton>
        </Box>
      </Toolbar>
    </AppBar>
  );
}

export default Header;
