import { Routes, Route } from "react-router-dom";
import BoardsPage from "../pages/BoardsPage";
import BoardPage from "../pages/BoardPage";
import PersonalPage from "../pages/PersonalPage";
import AboutPage from "../pages/AboutPage";
import ContactPage from "../pages/ContactPage";
import AdminPage from "../pages/AdminPage";
import ROUTES from "./routes";
import TaskPage from "../pages/TaskPage";
import LoginPage from "../pages/LoginPage";
import RegisterPage from "../pages/RegisterPage";
import PageNotFound from "../pages/PageNotFound";
import ProtectedRoute from "./ProtectedRoute";
import AdminRoute from "./AdminRoute";

function Router() {
  return (
    <Routes>
      <Route
        path={ROUTES.HOME}
        element={
          <ProtectedRoute>
            <BoardsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path={`${ROUTES.BOARD}:boardId`}
        element={
          <ProtectedRoute>
            <BoardPage />
          </ProtectedRoute>
        }
      />
      <Route
        path={ROUTES.PERSONAL}
        element={
          <ProtectedRoute>
            <PersonalPage />
          </ProtectedRoute>
        }
      />
      <Route
        path={ROUTES.ABOUT}
        element={
          <ProtectedRoute>
            <AboutPage />
          </ProtectedRoute>
        }
      />
      <Route
        path={ROUTES.CONTACT}
        element={
          <ProtectedRoute>
            <ContactPage />
          </ProtectedRoute>
        }
      />
      <Route
        path={`${ROUTES.TASK_PAGE}:id`}
        element={
          <ProtectedRoute>
            <TaskPage />
          </ProtectedRoute>
        }
      />
      <Route
        path={ROUTES.ADMIN}
        element={
          <ProtectedRoute>
            <AdminRoute>
              <AdminPage />
            </AdminRoute>
          </ProtectedRoute>
        }
      />
      <Route path={ROUTES.LOGIN} element={<LoginPage />} />
      <Route path={ROUTES.REGISTER} element={<RegisterPage />} />
      <Route path="/*" element={<PageNotFound />} />
    </Routes>
  );
}

export default Router;
