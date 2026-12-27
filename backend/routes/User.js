const express = require("express");
const router = express.Router();
const {
  handleUserLogin,
  handleStudentRegister,
  handleForgotPassword,
  handleResetPassword,
  handleLogout,
  resetPassword,
  handleSessionCheck,
} = require("../controllers/UserController");
const {
  isAuthenticated,
  isAuthenticatedWithRefresh,
} = require("../middlewares/authentication");

router.post("/login", handleUserLogin);
router.post("/register", handleStudentRegister);
router.post("/forgotpassword", handleForgotPassword);
router.post("/resetpassword", handleResetPassword);
router.post("/logout", handleLogout);
router.post("/reset-password", isAuthenticated, resetPassword);
router.get("/session", isAuthenticatedWithRefresh, handleSessionCheck);
router.post("/refresh-session", isAuthenticatedWithRefresh, handleSessionCheck);

module.exports = router;
