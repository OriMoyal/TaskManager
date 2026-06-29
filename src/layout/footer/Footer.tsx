import {
  Box,
  BottomNavigation,
  BottomNavigationAction,
  Paper,
  useTheme,
} from "@mui/material";
import HomeIcon from "@mui/icons-material/Home";
import EmailIcon from "@mui/icons-material/Email";
import InfoIcon from "@mui/icons-material/Info";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import ROUTES from "../../router/routes";

function Footer() {
  const [value, setValue] = useState(0);
  const navigate = useNavigate();
  const theme = useTheme();

  return (
    <Box sx={{ pb: 7 }}>
      <Paper
        elevation={0}
        sx={{
          position: "fixed",
          bottom: 0,
          left: 0,
          right: 0,
          borderTop: `1px solid ${theme.palette.divider}`,
          backgroundColor:
            theme.palette.mode === "dark"
              ? "rgba(26, 24, 18, 0.92)"
              : "rgba(255, 255, 255, 0.92)",
          backdropFilter: "blur(16px)",
        }}
      >
        <BottomNavigation
          showLabels
          value={value}
          onChange={(_, newValue) => setValue(newValue)}
          sx={{
            backgroundColor: "transparent",
            "& .MuiBottomNavigationAction-root": {
              color: theme.palette.text.secondary,
              "&.Mui-selected": { color: theme.palette.primary.main },
            },
          }}
        >
          <BottomNavigationAction
            label="Home"
            icon={<HomeIcon />}
            onClick={() => navigate(ROUTES.HOME)}
          />
          <BottomNavigationAction
            label="Contact"
            icon={<EmailIcon />}
            onClick={() => navigate(ROUTES.CONTACT)}
          />
          <BottomNavigationAction
            label="About"
            icon={<InfoIcon />}
            onClick={() => navigate(ROUTES.ABOUT)}
          />
        </BottomNavigation>
      </Paper>
    </Box>
  );
}

export default Footer;
