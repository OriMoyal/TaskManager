import {
  AppBar,
  Toolbar,
  Typography,
  Button,
  Box,
  IconButton,
  Drawer,
  List,
  ListItem,
  ListItemButton,
  ListItemText,
} from "@mui/material";
import MenuIcon from "@mui/icons-material/Menu";
import NavItem from "../../router/NavItem";
import ROUTES from "../../router/routes";
import { NavLink, useNavigate } from "react-router-dom";
import {
  ProjectThemeContext,
  type ThemeContextType,
} from "../../providers/ProjectThemeProvider";
import { Brightness4, Brightness7 } from "@mui/icons-material";
import { useContext, useState } from "react";
import { useUser } from "../../providers/UserProvider";
import { isAdmin } from "../../utils/taskReactions";

const MOBILE_NAV_ITEMS = [
  { to: ROUTES.BOARDS, label: "Boards" },
  { to: ROUTES.PERSONAL, label: "Personal" },
];

function getTimeGreeting(): string {
  const hour = new Date().getHours();
  if (hour >= 5 && hour < 12) return "Good morning";
  if (hour >= 12 && hour < 17) return "Good afternoon";
  if (hour >= 17 && hour < 21) return "Good evening";
  return "Good night";
}

function Header() {
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const { isDark, toggleMode } = useContext(
    ProjectThemeContext,
  ) as ThemeContextType;
  const { user, logout } = useUser();
  const showAdminNav = isAdmin(user);

  const navItems = showAdminNav
    ? [...MOBILE_NAV_ITEMS, { to: ROUTES.ADMIN, label: "Admin" }]
    : MOBILE_NAV_ITEMS;

  const closeMobileMenu = () => setMobileOpen(false);
  const greeting = user ? `${getTimeGreeting()}, ${user.displayName}` : null;

  return (
    <AppBar position="sticky" elevation={0}>
      <Toolbar sx={{ justifyContent: "space-between", gap: 2 }}>
        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
          {user && (
            <IconButton
              size="large"
              edge="start"
              color="inherit"
              aria-label="open navigation menu"
              onClick={() => setMobileOpen(true)}
              sx={{ display: { xs: "inline-flex", md: "none" } }}
            >
              <MenuIcon />
            </IconButton>
          )}
          <Typography
            variant="h6"
            component="div"
            sx={{ fontWeight: 700, cursor: "pointer", letterSpacing: "-0.03em" }}
            onClick={() => navigate(ROUTES.BOARDS)}
          >
            Task
            <Box component="span" sx={{ color: "primary.main" }}>
              Flow
            </Box>
          </Typography>
          {greeting && (
            <Typography
              variant="body2"
              sx={{
                ml: 1.5,
                color: "text.secondary",
                whiteSpace: "nowrap",
                maxWidth: { xs: 140, sm: 240 },
                overflow: "hidden",
                textOverflow: "ellipsis",
              }}
            >
              {greeting}
            </Typography>
          )}
        </Box>

        <Box sx={{ display: "flex", alignItems: "center" }}>
          {user && (
            <Box sx={{ display: { xs: "none", md: "flex" } }}>
              <NavItem to={ROUTES.BOARDS} label="Boards" />
              <NavItem to={ROUTES.PERSONAL} label="Personal" />
              {showAdminNav && <NavItem to={ROUTES.ADMIN} label="Admin" />}
            </Box>
          )}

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

      <Drawer
        anchor="left"
        open={mobileOpen}
        onClose={closeMobileMenu}
        sx={{ display: { xs: "block", md: "none" } }}
        ModalProps={{ keepMounted: true }}
      >
        <Box
          sx={{ width: 260, pt: 2 }}
          role="presentation"
          onClick={closeMobileMenu}
        >
          <List>
            {navItems.map((item) => (
              <ListItem key={item.to} disablePadding>
                <ListItemButton component={NavLink} to={item.to}>
                  <ListItemText primary={item.label} />
                </ListItemButton>
              </ListItem>
            ))}
          </List>
        </Box>
      </Drawer>
    </AppBar>
  );
}

export default Header;
