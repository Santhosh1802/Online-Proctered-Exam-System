const jwt = require("jsonwebtoken");
const {
  SLIDING_REFRESH_THRESHOLD_SEC,
  issueSessionCookie,
} = require("../utils/cookie");

/**
 * Verifies the JWT session cookie, enforces role access, and extends active sessions.
 */
const authenticateRole = (allowedRoles, { forceRefresh = false } = {}) => {
  return (req, res, next) => {
    const token = req.cookies?.token;

    if (!token) {
      return res
        .status(401)
        .json({ message: "Unauthorized: No token provided" });
    }

    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      if (!decoded?.email || !decoded?.role) {
        return res.status(401).json({ message: "Unauthorized: Invalid token" });
      }

      if (allowedRoles.length > 0 && !allowedRoles.includes(decoded.role)) {
        return res
          .status(403)
          .json({ message: `Forbidden: Invalid Role ${decoded.role}` });
      }

      req.user = decoded;

      // Sliding session extension: re-issue cookie when active user approaches refresh threshold
      const nowSec = Math.floor(Date.now() / 1000);
      const remainingSec = (decoded.exp || 0) - nowSec;
      if (forceRefresh || remainingSec < SLIDING_REFRESH_THRESHOLD_SEC) {
        issueSessionCookie(res, req, {
          email: decoded.email,
          role: decoded.role,
        });
      }

      next();
    } catch (error) {
      return res.status(401).json({ message: "Unauthorized: Invalid token" });
    }
  };
};

const isAuthenticated = authenticateRole([]);
const isAuthenticatedWithRefresh = authenticateRole([], { forceRefresh: true });
const isStudentAuthenticated = authenticateRole(["student"]);
const isAdminAuthenticated = authenticateRole(["admin"]);
const isTeacherAuthenticated = authenticateRole(["teacher"]);

module.exports = {
  isAuthenticated,
  isAuthenticatedWithRefresh,
  isStudentAuthenticated,
  isAdminAuthenticated,
  isTeacherAuthenticated,
};
