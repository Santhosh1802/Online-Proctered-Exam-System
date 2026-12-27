const bcrypt = require("bcrypt");
const nodemailer = require("nodemailer");
const jwt = require("jsonwebtoken");
const Login = require("../models/LoginSchema");
const Teacher = require("../models/TeacherSchema");
const Student = require("../models/StudentSchema");
const Test = require("../models/TestSchema");
const { issueSessionCookie, clearSessionCookie } = require("../utils/cookie");

const getPrimaryFrontendUrl = () => {
  const urls = (process.env.FRONTEND_URL || "")
    .split(",")
    .map((u) => u.trim().replace(/\/+$/, ""))
    .filter(Boolean);
  return urls[0] || "http://localhost:3000";
};

const handleUserLogin = async (req, res) => {
  const response = {
    message: "",
    error: "",
    usertype: "",
  };
  const email = typeof req.body.email === "string" ? req.body.email.trim() : "";
  const password =
    typeof req.body.password === "string" ? req.body.password : "";

  if (!email || !password) {
    response.error = "Email and password are required";
    return res.status(400).json(response);
  }

  try {
    const user = await Login.findOne({ email_id: email });
    if (!user) {
      response.error = "User not found";
      return res.status(401).json(response);
    }

    const isValidPassword = await bcrypt.compare(password, user.password);
    if (!isValidPassword) {
      response.error = "Invalid Password";
      return res.status(400).json(response);
    }

    response.message = "Login Success";
    response.usertype = user.role;
    response.email_id = user.email_id;

    issueSessionCookie(res, req, { email: user.email_id, role: user.role });

    await Login.findOneAndUpdate(
      { email_id: user.email_id },
      { last_login: new Date() }
    );

    return res.status(202).json(response);
  } catch (error) {
    console.error("Login error:", error.message);
    response.error = "An error occurred during login";
    return res.status(500).json(response);
  }
};

const handleSessionCheck = async (req, res) => {
  return res.status(200).json({
    authenticated: true,
    usertype: req.user.role,
    email_id: req.user.email,
    message: "Session active",
    error: "",
  });
};

const handleStudentRegister = async (req, res) => {
  const response = {
    message: "",
    error: "",
  };
  const email = typeof req.body.email === "string" ? req.body.email.trim() : "";
  const password =
    typeof req.body.password === "string" ? req.body.password : "";
  const confirmpassword =
    typeof req.body.confirmpassword === "string"
      ? req.body.confirmpassword
      : "";
  const user_name =
    typeof req.body.user_name === "string" ? req.body.user_name.trim() : "";

  if (!email || !password || !confirmpassword || !user_name) {
    response.error = "All fields are required";
    return res.status(400).json(response);
  }
  if (!/^\S+@\S+\.\S+$/.test(email)) {
    response.error = "Invalid email format";
    return res.status(400).json(response);
  }
  if (password.length < 6) {
    response.error = "Password must be at least 6 characters";
    return res.status(400).json(response);
  }
  if (password !== confirmpassword) {
    response.error = "Password do not match";
    return res.status(400).json(response);
  }

  try {
    const existingUser = await Login.findOne({ email_id: email });
    if (existingUser) {
      response.error = "Email is already registered";
      return res.status(409).json(response);
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    // Always enforce student role on public registration to prevent privilege escalation
    const newUser = new Login({
      email_id: email,
      password: hashedPassword,
      role: "student",
      user_name: user_name,
    });
    await newUser.save();
    response.message = "User Successfully registered";
    return res.status(201).json(response);
  } catch (error) {
    console.error("Registration error:", error.message);
    response.error = "An error occurred while registering the user";
    return res.status(500).json(response);
  }
};

const handleForgotPassword = async (req, res) => {
  const response = {
    message: "",
    error: "",
  };

  const email = typeof req.body.email === "string" ? req.body.email.trim() : "";
  if (!email) {
    response.error = "Email is required";
    return res.status(400).json(response);
  }

  if (!process.env.GMAIL_USER || !process.env.APP_PASS) {
    response.error = "Email service is not configured on the server.";
    return res.status(503).json(response);
  }

  try {
    const registered = await Login.findOne({ email_id: email });
    if (!registered) {
      response.error = "User Not Registered";
      return res.status(200).json(response);
    }

    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: process.env.GMAIL_USER,
        pass: process.env.APP_PASS,
      },
    });

    const token = jwt.sign(
      { email: registered.email_id, purpose: "password_reset" },
      process.env.JWT_SECRET,
      { expiresIn: "1h" }
    );
    const resetLink = `${getPrimaryFrontendUrl()}/resetpassword?token=${token}`;
    const mailOptions = {
      from: process.env.GMAIL_USER,
      to: registered.email_id,
      subject: "Password Reset Mail",
      html: `
        <div style="text-align: center; font-family: Arial, sans-serif;">
          <h1>Password Reset Request</h1>
          <p>We received a request to reset your password. Please click the button below to reset your password:</p>
          <a
            href="${resetLink}"
            target="_blank"
            style="
              display: inline-block;
              padding: 10px 20px;
              margin: 20px 0;
              background-color: #007bff;
              color: #ffffff;
              text-decoration: none;
              font-size: 16px;
              border-radius: 5px;
            ">
            Reset Password
          </a>
          <p>This link will expire in 1 hour. If you did not request a password reset, please ignore this email.</p>
        </div>
      `,
    };
    await transporter.sendMail(mailOptions);
    response.message = "Password reset email sent Successfully";
    return res.status(200).json(response);
  } catch (error) {
    console.error("Forgot password error:", error.message);
    response.error = "Error sending password reset email.";
    return res.status(500).json(response);
  }
};

const handleResetPassword = async (req, res) => {
  const response = {
    message: "",
    error: "",
  };
  const { token, password } = req.body;

  if (!token || typeof token !== "string") {
    response.error = "Invalid or expired token";
    return res.status(200).json(response);
  }
  if (!password || typeof password !== "string" || password.length < 6) {
    response.error = "Password must be at least 6 characters";
    return res.status(200).json(response);
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    if (!decoded?.email) {
      response.error = "Invalid or expired token";
      return res.status(200).json(response);
    }
    const hashedPassword = await bcrypt.hash(password, 10);
    await Login.updateOne(
      { email_id: decoded.email },
      { password: hashedPassword }
    );
    response.message = "Password reset successfully";
    return res.status(200).json(response);
  } catch (error) {
    response.error = "Invalid or expired token";
    return res.status(200).json(response);
  }
};

const handleLogout = async (req, res) => {
  const response = {
    message: "",
    error: "",
  };
  try {
    clearSessionCookie(res, req);
    response.message = "Logout Success";
    return res.status(200).json(response);
  } catch (error) {
    response.error = "An error occurred during logout";
    console.error("Logout error:", error.message);
    return res.status(500).json(response);
  }
};

const resetPassword = async (req, res) => {
  try {
    const { oldPassword, newPassword } = req.body;
    const authenticatedEmail = req.user.email;

    if (!oldPassword || !newPassword || newPassword.length < 6) {
      return res.status(400).json({
        error: "Current password and a new password (min 6 chars) are required",
      });
    }

    const user = await Login.findOne({ email_id: authenticatedEmail });
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    const isMatch = await bcrypt.compare(oldPassword, user.password);
    if (!isMatch) {
      return res.status(400).json({ error: "Incorrect current password" });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(newPassword, salt);

    user.password = hashedPassword;
    await user.save();

    return res.json({ error: "", message: "Password reset successful" });
  } catch (error) {
    console.error("Reset Password Error:", error);
    return res.status(500).json({ error: "Internal Server Error" });
  }
};

const handleUpdateDemoDates = async (req, res) => {
  try {
    const now = new Date();
    const oneWeekLater = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);

    const demoTeacher = await Teacher.findOne({
      email: "teacher.demo@proctorai.edu",
    }).select("_id");

    if (!demoTeacher) {
      return res.status(404).json({
        error: "Demo teacher not found. Run seed script first.",
      });
    }

    const testUpdateResult = await Test.updateMany(
      { teacher_id: demoTeacher._id },
      {
        $set: {
          start_date: now,
          end_date: oneWeekLater,
        },
      }
    );

    const demoTests = await Test.find({ teacher_id: demoTeacher._id }).select(
      "_id"
    );
    const demoTestIds = demoTests.map((t) => t._id);

    await Student.updateMany(
      {
        email: {
          $in: ["student1.demo@proctorai.edu", "student2.demo@proctorai.edu"],
        },
        "ongoingTests.testId": { $in: demoTestIds },
      },
      {
        $set: {
          "ongoingTests.$[].start_date": now,
          "ongoingTests.$[].end_date": oneWeekLater,
        },
      }
    );

    return res.status(200).json({
      message: "Demo assessment dates updated to a 1-week window",
      start_date: now.toISOString(),
      end_date: oneWeekLater.toISOString(),
      updatedTests: testUpdateResult.modifiedCount,
    });
  } catch (error) {
    console.error("Update demo dates error:", error.message);
    return res.status(500).json({
      error: "Failed to update demo assessment dates",
    });
  }
};

module.exports = {
  handleUserLogin,
  handleStudentRegister,
  handleForgotPassword,
  handleResetPassword,
  handleLogout,
  resetPassword,
  handleSessionCheck,
  handleUpdateDemoDates,
};
