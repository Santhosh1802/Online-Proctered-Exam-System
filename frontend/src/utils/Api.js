import axios from "axios";

export const API_BASE_URL = (
  process.env.REACT_APP_API_URL || "http://localhost:5000"
).replace(/\/+$/, "");

// Centralized Axios API middleware instance
export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
});

export const API_PATHS = {
  LOGIN: "/login",
  REGISTER: "/register",
  FORGOT_PASSWORD: "/forgotpassword",
  RESET_PASSWORD_TOKEN: "/resetpassword",
  RESET_PASSWORD: "/reset-password",
  LOGOUT: "/logout",
  SESSION: "/session",
  REFRESH_SESSION: "/refresh-session",
  GET_ADMIN_DATA: "/adminprofile",
  UPDATE_ADMIN_DATA: "/adminupdateprofile",
  GET_TEACHER_DATA: "/teacherprofile",
  UPDATE_TEACHER_DATA: "/updateteacherprofile",
  GET_STUDENT_DATA: "/studentprofile",
  UPDATE_STUDENT_DATA: "/updatestudentprofile",
  ADMIN_GET_TEACHERS: "/getallteacher",
  ADMIN_GET_STUDENTS: "/getallstudent",
  ADMIN_GET_ONE_TEACHER: "/getteacher",
  ADMIN_GET_ONE_STUDENT: "/getstudent",
  ADMIN_DELETE_TEACHER: "/deleteteacher",
  ADMIN_DELETE_STUDENT: "/deletestudent",
  ADMIN_GET_STATS: "/getstats",
  ADMIN_CREATE_TEACHER: "/createteacher",
  ADMIN_CREATE_STUDENT: "/createstudent",
  ADMIN_BULK_UPLOAD_STUDENT: "/bulkuploadstudents",
  GET_ALL_TEST_ADMIN: "/getalltestadmin",
  ADMIN_GET_REPORT_BY_TEST: "/get-test-by-test-id-admin",
  TEACHER_CREATE_TEST: "/create-test",
  TEACHER_GET_TESTS: "/getAlltest-teacher",
  TEACHER_GET_ONE_TEST: "/getOnetest-teacher",
  TEACHER_UPDATE_ONE_TEST: "/updateOnetest-teacher",
  GET_UNIQUE_DEPARTMENTS: "/getuniquedepts",
  GET_UNIQUE_BATCHES: "/getuniquebatch",
  GET_UNIQUE_SECTIONS: "/getuniquesections",
  ASSIGN_TEST_TO_STUDENTS: "/assign-test",
  TEACHER_DEASSIGN_TEST: "/deassign-test",
  GET_TEACHER_DASHBOARD_DATA: "/getTeacherDashboardData",
  TEACHER_GET_REPORT_BY_TEST: "/get-report-by-test_id",
  GET_ASSIGNED_TESTS: "/get-test-student",
  STUDENT_GET_ONE_TEST: "/getOne-test-student",
  STUDENT_SUBMIT_TEST: "/submit-test",
  STUDENT_GET_ALL_REPORT: "/get-report-student",
};

export const API_ENDPOINTS = Object.fromEntries(
  Object.entries(API_PATHS).map(([key, path]) => [
    key,
    `${API_BASE_URL}${path}`,
  ])
);

let interceptorRegistered = false;

export const setupAxiosInterceptors = (onSessionExpired) => {
  axios.defaults.baseURL = API_BASE_URL;
  axios.defaults.withCredentials = true;

  if (interceptorRegistered) return;
  interceptorRegistered = true;

  const attachResponseInterceptor = (instance) => {
    instance.interceptors.response.use(
      (response) => response,
      (error) => {
        const status = error?.response?.status;
        const requestUrl = error?.config?.url || "";
        const isPublicAuthRequest =
          requestUrl.includes("/login") ||
          requestUrl.includes("/register") ||
          requestUrl.includes("/forgotpassword") ||
          requestUrl.includes("/resetpassword");

        if (
          status === 401 &&
          !isPublicAuthRequest &&
          typeof onSessionExpired === "function"
        ) {
          onSessionExpired();
        }
        return Promise.reject(error);
      }
    );
  };

  attachResponseInterceptor(axios);
  attachResponseInterceptor(apiClient);
};
