const jwt = require("jsonwebtoken");

const SESSION_DURATION_MS = 3 * 60 * 60 * 1000; // 3 hours
const SESSION_EXPIRES_IN = "3h";
const SLIDING_REFRESH_THRESHOLD_SEC = 2.5 * 60 * 60; // Refresh if < 2.5h remains (every ~30m of activity)

const isSecureRequest = (req) => {
  if (process.env.NODE_ENV === "production") return true;
  if (req?.secure) return true;
  const forwardedProto = req?.headers?.["x-forwarded-proto"];
  if (
    typeof forwardedProto === "string" &&
    forwardedProto.split(",")[0].trim() === "https"
  ) {
    return true;
  }
  const origin = req?.headers?.origin || "";
  return origin.startsWith("https://");
};

const getCookieOptions = (req) => {
  const secure = isSecureRequest(req);
  return {
    httpOnly: true,
    maxAge: SESSION_DURATION_MS,
    sameSite: secure ? "None" : "Lax",
    secure,
    path: "/",
  };
};

const issueSessionCookie = (res, req, payload) => {
  const token = jwt.sign(
    { email: payload.email, role: payload.role },
    process.env.JWT_SECRET,
    { expiresIn: SESSION_EXPIRES_IN }
  );
  res.cookie("token", token, getCookieOptions(req));
  return token;
};

const clearSessionCookie = (res, req) => {
  const opts = getCookieOptions(req);
  res.clearCookie("token", {
    httpOnly: opts.httpOnly,
    sameSite: opts.sameSite,
    secure: opts.secure,
    path: opts.path,
  });
};

module.exports = {
  SESSION_DURATION_MS,
  SLIDING_REFRESH_THRESHOLD_SEC,
  getCookieOptions,
  issueSessionCookie,
  clearSessionCookie,
};
