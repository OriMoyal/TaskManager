import React from "react";
import {
  Container,
  Typography,
  Box,
  Paper,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
} from "@mui/material";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import TaskAltIcon from "@mui/icons-material/TaskAlt";

const AboutPage: React.FC = () => {
  const features = [
    "Smart task management and tracking",
    "Set priorities and schedules",
    "A simple, clean, and intuitive interface",
    "Full sync and better productivity",
  ];

  return (
    <Container maxWidth="md">
      <Box sx={{ mt: 8, mb: 8 }}>
        <Paper elevation={0} sx={{ p: { xs: 3, md: 6 }, borderRadius: 3 }}>
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              mb: 3,
              justifyContent: "center",
            }}
          >
            <TaskAltIcon color="primary" sx={{ fontSize: 40, mr: 2 }} />
            <Typography variant="h4" component="h1" color="primary">
              About our system
            </Typography>
          </Box>

          <Typography variant="body1" sx={{ mb: 2 }}>
            Welcome to our task management system. Our main goal in building it
            was to give you a simple, effective way to bring order to the chaos.
          </Typography>

          <Typography variant="body1">
            Whether you are working on personal projects, everyday to-dos, or
            work tasks, the system helps make sure nothing falls through the
            cracks.
          </Typography>

          <Box
            sx={{
              mt: 5,
              bgcolor: "background.paper",
              p: 3,
              borderRadius: 2,
              border: 1,
              borderColor: "divider",
            }}
          >
            <Typography variant="h6" component="h2" gutterBottom>
              What do we offer?
            </Typography>

            <List>
              {features.map((feature, index) => (
                <ListItem key={index} disablePadding sx={{ mb: 1 }}>
                  <ListItemIcon sx={{ minWidth: 40 }}>
                    <CheckCircleIcon color="success" />
                  </ListItemIcon>

                  <ListItemText
                    primary={feature}
                    slotProps={{
                      primary: {
                        sx: {
                          color: "text.primary",
                          fontWeight: 500,
                        },
                      },
                    }}
                  />
                </ListItem>
              ))}
            </List>
          </Box>
        </Paper>
      </Box>
    </Container>
  );
};

export default AboutPage;
