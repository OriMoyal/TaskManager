import { useEffect, useMemo, memo, useState } from "react";
import {
  Box,
  Typography,
  Tabs,
  Tab,
  CircularProgress,
  Grid,
} from "@mui/material";
import { useSearchParams } from "react-router-dom";
import useTasks from "../hooks/useTasks";
import { useUser } from "../providers/UserProvider";
import TaskCard from "../components/TaskCard";
import { getColumns } from "../services/columnsDataServiceFireBase";

function PersonalPage() {
  const { user } = useUser();
  const [searchParams, setSearchParams] = useSearchParams();
  const tab = searchParams.get("tab") === "saved" ? 1 : 0;
  const [allColumns, setAllColumns] = useState<
    Awaited<ReturnType<typeof getColumns>>
  >([]);

  const {
    allTasks,
    handleGetTasks,
    handleEditTask,
    handleDeleteTask,
    toggleSave,
    toggleReaction,
    isLoading,
  } = useTasks();

  useEffect(() => {
    handleGetTasks();
    getColumns().then(setAllColumns);
  }, [handleGetTasks]);

  const myTasks = useMemo(
    () => allTasks.filter((task) => task.assignedUserId === user?.id),
    [allTasks, user?.id],
  );

  const savedTasks = useMemo(
    () =>
      allTasks.filter((task) =>
        user?.id ? task.savedByUsers.includes(user.id) : false,
      ),
    [allTasks, user?.id],
  );

  const visibleTasks = tab === 0 ? myTasks : savedTasks;

  const handleTabChange = (_: React.SyntheticEvent, value: number) => {
    if (value === 1) {
      setSearchParams({ tab: "saved" });
    } else {
      setSearchParams({});
    }
  };

  if (isLoading) {
    return (
      <Box sx={{ p: 6, display: "flex", justifyContent: "center" }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box sx={{ p: 3 }}>
      <Typography
        variant="h4"
        component="h1"
        gutterBottom
        sx={{ fontWeight: 700, color: "primary.dark" }}
      >
        {tab === 0 ? "My tasks" : "Saved tasks"}
      </Typography>

      <Tabs value={tab} onChange={handleTabChange} sx={{ mb: 3 }}>
        <Tab label={`My Tasks (${myTasks.length})`} />
        <Tab label={`Saved Tasks (${savedTasks.length})`} />
      </Tabs>

      {visibleTasks.length === 0 ? (
        <Typography color="text.secondary">
          {tab === 0
            ? "No tasks assigned to you across all boards"
            : "No saved tasks"}
        </Typography>
      ) : (
        <Grid container spacing={2}>
          {visibleTasks.map((task) => (
            <Grid key={task.id} size={{ xs: 12, sm: 6, md: 4 }}>
              <TaskCard
                task={task}
                columns={allColumns}
                handleEditTask={handleEditTask}
                handleDeleteTask={handleDeleteTask}
                toggleReaction={toggleReaction}
                toggleSave={toggleSave}
              />
            </Grid>
          ))}
        </Grid>
      )}
    </Box>
  );
}

export default memo(PersonalPage);
