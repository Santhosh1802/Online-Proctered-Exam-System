import axios from "axios";

export const API_BASE_URL = (
  process.env.REACT_APP_API_URL || "http://localhost:5000"
).replace(/\/+$/, "");

export const getEndpoint = (envValue, path) =>
  envValue || `${API_BASE_URL}${path}`;

export const API_ENDPOINTS = {
  LOGIN: getEndpoint(process.env.REACT_APP_LOGIN_API, "/login"),
  REGISTER: getEndpoint(process.env.REACT_APP_REGISTER_API, "/register"),
  FORGOT_PASSWORD: getEndpoint(
    process.env.REACT_APP_FORGOT_PASS_API,
    "/forgotpassword"
  ),
  RESET_PASSWORD_TOKEN: getEndpoint(
    process.env.REACT_APP_RESET_PASS_API,
    "/resetpassword"
  ),
  RESET_PASSWORD: getEndpoint(
    process.env.REACT_APP_RESET_PASSWORD,
    "/reset-password"
  ),
  LOGOUT: getEndpoint(process.env.REACT_APP_LOGOUT, "/logout"),
  SESSION: getEndpoint(process.env.REACT_APP_SESSION_API, "/session"),
  REFRESH_SESSION: getEndpoint(
    process.env.REACT_APP_REFRESH_SESSION_API,
    "/refresh-session"
  ),
  GET_ADMIN_DATA: getEndpoint(
    process.env.REACT_APP_GET_ADMIN_DATA,
    "/adminprofile"
  ),
  UPDATE_ADMIN_DATA: getEndpoint(
    process.env.REACT_APP_UPDATE_ADMIN_DATA,
    "/adminupdateprofile"
  ),
  GET_TEACHER_DATA: getEndpoint(
    process.env.REACT_APP_GET_TEACHER_DATA,
    "/teacherprofile"
  ),
  UPDATE_TEACHER_DATA: getEndpoint(
    process.env.REACT_APP_UPDATE_TEACHER_DATA,
    "/updateteacherprofile"
  ),
  GET_STUDENT_DATA: getEndpoint(
    process.env.REACT_APP_GET_STUDENT_DATA,
    "/studentprofile"
  ),
  UPDATE_STUDENT_DATA: getEndpoint(
    process.env.REACT_APP_UPDATE_STUDENT_DATA,
    "/updatestudentprofile"
  ),
  ADMIN_GET_TEACHERS: getEndpoint(
    process.env.REACT_APP_ADMIN_GET_TEACHERS,
    "/getallteacher"
  ),
  ADMIN_GET_STUDENTS: getEndpoint(
    process.env.REACT_APP_ADMIN_GET_STUDENTS,
    "/getallstudent"
  ),
  ADMIN_GET_ONE_TEACHER: getEndpoint(
    process.env.REACT_APP_ADMIN_GET_ONE_TEACHER,
    "/getteacher"
  ),
  ADMIN_GET_ONE_STUDENT: getEndpoint(
    process.env.REACT_APP_ADMIN_GET_ONE_STUDENT,
    "/getstudent"
  ),
  ADMIN_DELETE_TEACHER: getEndpoint(
    process.env.REACT_APP_ADMIN_DELETE_TEACHER,
    "/deleteteacher"
  ),
  ADMIN_DELETE_STUDENT: getEndpoint(
    process.env.REACT_APP_ADMIN_DELETE_STUDENT,
    "/deletestudent"
  ),
  ADMIN_GET_STATS: getEndpoint(
    process.env.REACT_APP_ADMIN_GET_STATS,
    "/getstats"
  ),
  ADMIN_CREATE_TEACHER: getEndpoint(
    process.env.REACT_APP_ADMIN_CREATE_TEACHER,
    "/createteacher"
  ),
  ADMIN_CREATE_STUDENT: getEndpoint(
    process.env.REACT_APP_ADMIN_CREATE_STUDENT,
    "/createstudent"
  ),
  ADMIN_BULK_UPLOAD_STUDENT: getEndpoint(
    process.env.REACT_APP_ADMIN_BULK_UPLOAD_STUDENT,
    "/bulkuploadstudents"
  ),
  GET_ALL_TEST_ADMIN: getEndpoint(
    process.env.REACT_APP_GET_ALL_TEST_ADMIN,
    "/getalltestadmin"
  ),
  ADMIN_GET_REPORT_BY_TEST: getEndpoint(
    process.env.REACT_APP_ADMIN_GET_REPORT_BY_TEST,
    "/get-test-by-test-id-admin"
  ),
  TEACHER_CREATE_TEST: getEndpoint(
    process.env.REACT_APP_TEACHER_CREATE_TEST,
    "/create-test"
  ),
  TEACHER_GET_TESTS: getEndpoint(
    process.env.REACT_APP_TEACHER_GET_TESTS,
    "/getAlltest-teacher"
  ),
  TEACHER_GET_ONE_TEST: getEndpoint(
    process.env.REACT_APP_TEACHER_GET_ONE_TEST,
    "/getOnetest-teacher"
  ),
  TEACHER_UPDATE_ONE_TEST: getEndpoint(
    process.env.REACT_APP_TEACHER_UPDATE_ONE_TEST,
    "/updateOnetest-teacher"
  ),
  GET_UNIQUE_DEPARTMENTS: getEndpoint(
    process.env.REACT_APP_GET_UNIQUE_DEPARTMENTS,
    "/getuniquedepts"
  ),
  GET_UNIQUE_BATCHES: getEndpoint(
    process.env.REACT_APP_GET_UNIQUE_BATCHES,
    "/getuniquebatch"
  ),
  GET_UNIQUE_SECTIONS: getEndpoint(
    process.env.REACT_APP_GET_UNIQUE_SECTIONS,
    "/getuniquesections"
  ),
  ASSIGN_TEST_TO_STUDENTS: getEndpoint(
    process.env.REACT_APP_ASSIGN_TEST_TO_STUDENTS,
    "/assign-test"
  ),
  TEACHER_DEASSIGN_TEST: getEndpoint(
    process.env.REACT_APP_TEACHER_DEASSIGN_TEST,
    "/deassign-test"
  ),
  GET_TEACHER_DASHBOARD_DATA: getEndpoint(
    process.env.REACT_APP_GET_TEACHER_DASHBOARD_DATA,
    "/getTeacherDashboardData"
  ),
  TEACHER_GET_REPORT_BY_TEST: getEndpoint(
    process.env.REACT_APP_TEACHER_GET_REPORT_BY_TEST,
    "/get-report-by-test_id"
  ),
  GET_ASSIGNED_TESTS: getEndpoint(
    process.env.REACT_APP_GET_ASSIGNED_TESTS,
    "/get-test-student"
  ),
  STUDENT_GET_ONE_TEST: getEndpoint(
    process.env.REACT_APP_STUDENT_GET_ONE_TEST,
    "/getOne-test-student"
  ),
  STUDENT_SUBMIT_TEST: getEndpoint(
    process.env.REACT_APP_STUDENT_SUBMIT_TEST,
    "/submit-test"
  ),
  STUDENT_GET_ALL_REPORT: getEndpoint(
    process.env.REACT_APP_STUDENT_GET_ALL_REPORT,
    "/get-report-student"
  ),
};

let interceptorRegistered = false;

export const setupAxiosInterceptors = (onSessionExpired) => {
  axios.defaults.withCredentials = true;
  if (interceptorRegistered) return;
  interceptorRegistered = true;

  axios.interceptors.response.use(
    (response) => response,
    (error) => {
      const status = error?.response?.status;
      const requestUrl = error?.config?.url || "";
      const isPublicAuthRequest =
        requestUrl.includes("/login") ||
        requestUrl.includes("/register") ||
        requestUrl.includes("/forgotpassword") ||
        requestUrl.includes("/resetpassword");

      if (status === 401 && !isPublicAuthRequest && typeof onSessionExpired === "function") {
        onSessionExpired();
      }
      return Promise.reject(error);
    }
  );
};
