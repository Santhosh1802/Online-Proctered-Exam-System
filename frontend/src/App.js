import "./App.css";
import { useRef, useState, useEffect, Suspense, lazy, useCallback } from "react";
import { BrowserRouter, Navigate, Route, Routes, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import axios from "axios";
import { Toast } from "primereact/toast";
import { ToggleButton } from "primereact/togglebutton";
import { ProgressSpinner } from "primereact/progressspinner";
import CookieConsent from "react-cookie-consent";
import { persistor } from "./store";
import { logout } from "./store/userSlice";
import { API_ENDPOINTS, setupAxiosInterceptors } from "./utils/Api";

const Home = lazy(() => import("./pages/Home"));
const Login = lazy(() => import("./pages/Login"));
const Demo = lazy(() => import("./pages/Demo"));
const ForgotPassword = lazy(() => import("./pages/ForgotPassword"));
const ResetPassword = lazy(() => import("./pages/ResetPassword"));
const StudentDashboard = lazy(() => import("./pages/StudentDashboard"));
const StudentViewReport = lazy(() => import("./pages/StudentViewReport"));
const StudentProfile = lazy(() => import("./pages/StudentProfile"));
const AdminDashboard = lazy(() => import("./pages/AdminDashboard"));
const AdminProfile = lazy(() => import("./pages/AdminProfile"));
const AdminManageStudent = lazy(() => import("./pages/AdminManageStudent"));
const AdminManageTeacher = lazy(() => import("./pages/AdminManageTeacher"));
const AdminViewReport = lazy(() => import("./pages/AdminViewReport"));
const TeacherDashboard = lazy(() => import("./pages/TeacherDashboard"));
const TeacherAssignTest = lazy(() => import("./pages/TeacherAssignTest"));
const TeacherManageTest = lazy(() => import("./pages/TeacherManageTest"));
const TeacherProfile = lazy(() => import("./pages/TeacherProfile"));
const TestForm = lazy(() => import("./pages/TestForm"));
const EditTestForm = lazy(() => import("./pages/EditTestForm"));
const TestTakingPage = lazy(() => import("./pages/TestTakingPage"));
const InstructionsPage = lazy(() => import("./pages/InstructionsPage"));
const TeacherViewReport = lazy(() => import("./pages/TeacherViewReport"));

const ROLE_HOME = {
  admin: "/admindashboard",
  teacher: "/teacherdashboard",
  student: "/studentdashboard",
};

function ProtectedRoute({ allowedRoles, children }) {
  const { loggedIn, user_type } = useSelector((state) => state.user);

  if (!loggedIn) {
    return <Navigate to="/login" replace />;
  }
  if (allowedRoles && !allowedRoles.includes(user_type)) {
    return <Navigate to={ROLE_HOME[user_type] || "/login"} replace />;
  }
  return children;
}

function App() {
  const toast = useRef(null);
  const [isDarkTheme, setIsDarkTheme] = useState(false);

  useEffect(() => {
    if (!localStorage.getItem("theme")) {
      localStorage.setItem("theme", "light");
    }
    const savedTheme = localStorage.getItem("theme");
    setIsDarkTheme(savedTheme === "dark");
  }, []);

  const handleThemeChange = (e) => {
    const selectedTheme = e.value ? "dark" : "light";
    setIsDarkTheme(e.value);
    localStorage.setItem("theme", selectedTheme);
  };

  useEffect(() => {
    const themeLink = document.getElementById("theme-link");
    if (themeLink) {
      themeLink.href = `/primereact-themes/${
        isDarkTheme ? "md-dark-indigo.css" : "md-light-indigo.css"
      }`;
    }
  }, [isDarkTheme]);

  return (
    <BrowserRouter>
      <div>
        <Toast ref={toast} />
        <div className="toggle-button-container">
          <ToggleButton
            checked={isDarkTheme}
            onChange={handleThemeChange}
            onLabel="Dark"
            offLabel="Light"
            onIcon="pi pi-moon"
            offIcon="pi pi-sun"
            className="w-8rem"
            style={{ zIndex: "2" }}
            aria-label="Theme Toggle Button"
            aria-roledescription="Toggle theme between light and dark"
          />
        </div>
        <Suspense
          fallback={
            <div className="loading-container">
              <ProgressSpinner />
            </div>
          }
        >
          <AppRoutes toast={toast} isDarkTheme={isDarkTheme} />
        </Suspense>
      </div>
    </BrowserRouter>
  );
}

function AppRoutes({ toast, isDarkTheme }) {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { loggedIn } = useSelector((state) => state.user);
  const lastActivityRef = useRef(Date.now());

  const handleSessionExpired = useCallback(() => {
    persistor.purge().then(() => {
      dispatch(logout());
      navigate("/login", { replace: true });
    });
  }, [dispatch, navigate]);

  useEffect(() => {
    setupAxiosInterceptors(handleSessionExpired);
  }, [handleSessionExpired]);

  // Verify and extend active session cookie on initial load and user activity
  useEffect(() => {
    if (!loggedIn) return;

    axios
      .get(API_ENDPOINTS.SESSION, { withCredentials: true })
      .catch(() => {
        // 401 is handled by axios interceptor
      });

    const markActivity = () => {
      lastActivityRef.current = Date.now();
    };

    const activityEvents = ["mousedown", "keydown", "scroll", "touchstart"];
    activityEvents.forEach((evt) =>
      window.addEventListener(evt, markActivity, { passive: true })
    );

    // Refresh session every 10 minutes while the user has been active recently
    const keepAliveInterval = setInterval(() => {
      const inactiveMs = Date.now() - lastActivityRef.current;
      if (inactiveMs < 20 * 60 * 1000) {
        axios
          .post(API_ENDPOINTS.REFRESH_SESSION, {}, { withCredentials: true })
          .catch(() => {});
      }
    }, 10 * 60 * 1000);

    return () => {
      activityEvents.forEach((evt) =>
        window.removeEventListener(evt, markActivity)
      );
      clearInterval(keepAliveInterval);
    };
  }, [loggedIn]);

  return (
    <div>
      <CookieConsent
        location="bottom"
        buttonText="Accept"
        enableDeclineButton
        onAccept={() => (document.cookie = "userConsent=true;path=/")}
      >
        This website uses cookies Accept or else it won't perform{" "}
      </CookieConsent>
      <Routes>
        <Route path="/" element={<Home isDarkTheme={isDarkTheme} />} />
        <Route path="/login" element={<Login toast={toast} isDarkTheme={isDarkTheme} />} />
        <Route path="/demo" element={<Demo toast={toast} isDarkTheme={isDarkTheme} />} />
        <Route
          path="/forgotpassword"
          element={<ForgotPassword toast={toast} isDarkTheme={isDarkTheme} />}
        />
        <Route
          path="/resetpassword"
          element={<ResetPassword toast={toast} isDarkTheme={isDarkTheme} />}
        />

        <Route
          path="/studentdashboard"
          element={
            <ProtectedRoute allowedRoles={["student"]}>
              <StudentDashboard toast={toast} />
            </ProtectedRoute>
          }
        />
        <Route
          path="/studentprofile"
          element={
            <ProtectedRoute allowedRoles={["student"]}>
              <StudentProfile toast={toast} />
            </ProtectedRoute>
          }
        />
        <Route
          path="/studentreport"
          element={
            <ProtectedRoute allowedRoles={["student"]}>
              <StudentViewReport toast={toast} />
            </ProtectedRoute>
          }
        />
        <Route
          path="/test/:testId"
          element={
            <ProtectedRoute allowedRoles={["student"]}>
              <TestTakingPage toast={toast} />
            </ProtectedRoute>
          }
        />
        <Route
          path="/instructions/:testId"
          element={
            <ProtectedRoute allowedRoles={["student"]}>
              <InstructionsPage toast={toast} />
            </ProtectedRoute>
          }
        />

        <Route
          path="/admindashboard"
          element={
            <ProtectedRoute allowedRoles={["admin"]}>
              <AdminDashboard toast={toast} />
            </ProtectedRoute>
          }
        />
        <Route
          path="/adminprofile"
          element={
            <ProtectedRoute allowedRoles={["admin"]}>
              <AdminProfile toast={toast} />
            </ProtectedRoute>
          }
        />
        <Route
          path="/adminstudent"
          element={
            <ProtectedRoute allowedRoles={["admin"]}>
              <AdminManageStudent toast={toast} />
            </ProtectedRoute>
          }
        />
        <Route
          path="/adminteacher"
          element={
            <ProtectedRoute allowedRoles={["admin"]}>
              <AdminManageTeacher toast={toast} />
            </ProtectedRoute>
          }
        />
        <Route
          path="/adminreport"
          element={
            <ProtectedRoute allowedRoles={["admin"]}>
              <AdminViewReport toast={toast} />
            </ProtectedRoute>
          }
        />

        <Route
          path="/teacherdashboard"
          element={
            <ProtectedRoute allowedRoles={["teacher"]}>
              <TeacherDashboard toast={toast} />
            </ProtectedRoute>
          }
        />
        <Route
          path="/teacherstudent"
          element={
            <ProtectedRoute allowedRoles={["teacher"]}>
              <TeacherAssignTest toast={toast} />
            </ProtectedRoute>
          }
        />
        <Route
          path="/teachertest"
          element={
            <ProtectedRoute allowedRoles={["teacher"]}>
              <TeacherManageTest toast={toast} />
            </ProtectedRoute>
          }
        />
        <Route
          path="/teacherreport"
          element={
            <ProtectedRoute allowedRoles={["teacher"]}>
              <TeacherViewReport toast={toast} />
            </ProtectedRoute>
          }
        />
        <Route
          path="/createtest"
          element={
            <ProtectedRoute allowedRoles={["teacher"]}>
              <TestForm toast={toast} />
            </ProtectedRoute>
          }
        />
        <Route
          path="/edittest/:testId"
          element={
            <ProtectedRoute allowedRoles={["teacher"]}>
              <EditTestForm toast={toast} />
            </ProtectedRoute>
          }
        />
        <Route
          path="/teacherprofile"
          element={
            <ProtectedRoute allowedRoles={["teacher"]}>
              <TeacherProfile toast={toast} />
            </ProtectedRoute>
          }
        />

        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </div>
  );
}

export default App;
