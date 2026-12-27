const bcrypt = require("bcrypt");
const Login = require("../models/LoginSchema");
const Admin = require("../models/AdminSchema");
const Student = require("../models/StudentSchema");
const Teacher = require("../models/TeacherSchema");
const Test = require("../models/TestSchema");
const Report = require("../models/ReportSchema");

const getAdminProfile = async (req, res) => {
  const response = {
    message: "",
    error: "",
    data: {},
  };
  try {
    const email = req.user.email;
    const admin = await Admin.findOne({ email });

    if (admin) {
      response.message = "Admin Found";
      response.data.profile = admin.profile;
      response.data.name = admin.name;
      response.data.phone = admin.phone;
      response.data.email = admin.email;

      return res.status(200).send(response);
    }
    response.error = "Fill Details to continue";
    return res.status(400).send(response);
  } catch (error) {
    response.error = error.message;
    return res.status(500).send(response);
  }
};

const updateAdminProfile = async (req, res) => {
  const response = {
    message: "",
    error: "",
  };
  try {
    const email = req.user.email;
    const { name, phone, profile } = req.body;
    if (!name || !phone) {
      response.error = "missing details";
      return res.status(400).send(response);
    }
    const admin = await Admin.findOneAndUpdate(
      { email },
      { name, email, phone, profile },
      { new: true, upsert: true, runValidators: true }
    );
    response.message = admin
      ? "Admin updated successfully"
      : "Admin profile created successfully";
    return res.status(200).send(response);
  } catch (error) {
    response.error = "An error occurred while updating profile";
    return res.status(500).send(response);
  }
};

const getAllTeacher = async (req, res) => {
  const response = {
    message: "",
    error: "",
    data: [],
  };
  try {
    const teachers = await Teacher.find();
    if (!teachers || teachers.length === 0) {
      response.message = "No data found";
      return res.status(200).json(response);
    }
    response.data = teachers;
    return res.status(200).json(response);
  } catch (error) {
    console.error(error.message);
    response.error = error.message;
    return res.status(500).json(response);
  }
};

const getAllStudent = async (req, res) => {
  const response = {
    message: "",
    error: "",
    data: [],
  };
  try {
    const students = await Student.find();
    if (!students || students.length === 0) {
      response.message = "No data found";
      return res.status(200).json(response);
    }
    response.data = students;
    return res.status(200).json(response);
  } catch (error) {
    console.error(error.message);
    response.error = error.message;
    return res.status(500).json(response);
  }
};

const getOneTeacher = async (req, res) => {
  const response = {
    message: "",
    error: "",
    data: {},
  };

  try {
    const teacher = await Teacher.findOne({ email: req.query.email });
    if (!teacher) {
      response.message = "No data found";
      return res.status(200).json(response);
    }
    response.data = teacher;
    response.message = "Teacher found";
    return res.status(200).send(response);
  } catch (error) {
    response.error = error.message;
    console.error(error.message);
    return res.status(500).send(response);
  }
};

const getOneStudent = async (req, res) => {
  const response = {
    message: "",
    error: "",
    data: {},
  };
  try {
    const student = await Student.findOne({ email: req.query.email });
    if (!student) {
      response.message = "No data found";
      return res.status(200).json(response);
    }
    response.data = student;
    response.message = "Student found";
    return res.status(200).send(response);
  } catch (error) {
    response.error = error.message;
    console.error(error.message);
    return res.status(500).send(response);
  }
};

const deleteTeacher = async (req, res) => {
  const response = {
    message: "",
    error: "",
    data: {},
  };
  try {
    const loginTeacher = await Login.findOneAndDelete({
      email_id: req.query.email,
      role: "teacher",
    });
    if (!loginTeacher) {
      response.message = "No data found";
      return res.status(404).json(response);
    }
    const teacher = await Teacher.findOneAndDelete({ email: req.query.email });
    if (!teacher) {
      response.message = "No data found";
      response.error = "Teacher only found in login";
      return res.status(200).json(response);
    }
    response.message = "Teacher deleted";
    return res.status(200).send(response);
  } catch (error) {
    response.error = error.message;
    console.error(error.message);
    return res.status(500).send(response);
  }
};

const deleteStudent = async (req, res) => {
  const response = {
    message: "",
    error: "",
    data: {},
  };
  try {
    const loginStudent = await Login.findOneAndDelete({
      email_id: req.query.email,
      role: "student",
    });
    if (!loginStudent) {
      response.message = "No data found";
      return res.status(404).json(response);
    }
    const student = await Student.findOneAndDelete({ email: req.query.email });
    if (!student) {
      response.message = "No data found";
      response.error = "Student only found in login";
      return res.status(200).json(response);
    }
    response.message = "Student deleted";
    return res.status(200).send(response);
  } catch (error) {
    response.error = error.message;
    console.error(error.message);
    return res.status(500).send(response);
  }
};

const createTeacher = async (req, res) => {
  const response = {
    message: "",
    error: "",
    data: {},
  };

  try {
    const { name, email, phone, department, profile, password } = req.body;

    if (!name || !email || !phone || !department || !password) {
      response.error = "Missing details";
      return res.status(400).json(response);
    }

    const existingUser = await Login.findOne({ email_id: email });
    if (existingUser) {
      response.error = "Teacher Email already exists";
      return res.status(200).json(response);
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const login = new Login({
      email_id: email,
      password: hashedPassword,
      user_name: name,
      role: "teacher",
    });
    await login.save();

    try {
      const teacher = new Teacher({
        name,
        email,
        phone,
        department,
        profile,
      });
      await teacher.save();
    } catch (teacherErr) {
      await Login.deleteOne({ _id: login._id });
      throw teacherErr;
    }

    response.message = "Teacher created successfully";
    return res.status(201).json(response);
  } catch (error) {
    if (error.code === 11000) {
      response.error = "Teacher Email or phone already exists";
      return res.status(200).json(response);
    }

    response.error = error.message;
    console.error("Error creating teacher:", error);
    return res.status(500).json(response);
  }
};

const createStudent = async (req, res) => {
  const response = {
    message: "",
    error: "",
    data: {},
  };

  try {
    const {
      name,
      email,
      phone,
      department,
      profile,
      registerNumber,
      batch,
      section,
      password,
    } = req.body;

    if (
      !name ||
      !email ||
      !phone ||
      !department ||
      !registerNumber ||
      !batch ||
      !section ||
      !password
    ) {
      response.error = "Missing details";
      return res.status(400).json(response);
    }

    const existingUser = await Login.findOne({ email_id: email });
    if (existingUser) {
      response.error = "Student Email already exists";
      return res.status(409).json(response);
    }

    const existingStudent = await Student.findOne({ registerNumber });
    if (existingStudent) {
      response.error = "Student Register number already exists";
      return res.status(409).json(response);
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const login = new Login({
      email_id: email,
      password: hashedPassword,
      user_name: name,
      role: "student",
    });
    await login.save();

    try {
      const student = new Student({
        name,
        email,
        phone,
        department,
        profile,
        registerNumber,
        batch,
        section,
      });
      await student.save();
    } catch (studentErr) {
      await Login.deleteOne({ _id: login._id });
      throw studentErr;
    }

    response.message = "Student created successfully";
    return res.status(201).json(response);
  } catch (error) {
    if (error.code === 11000) {
      response.error = "Student already exists";
      return res.status(409).json(response);
    }

    response.error = error.message;
    console.error("Error creating student:", error);
    return res.status(500).json(response);
  }
};

const BulkUploadStudents = async (req, res) => {
  const response = {
    message: "",
    error: [],
    data: {},
  };

  try {
    const students = req.body.students;
    if (!Array.isArray(students) || students.length === 0) {
      return res.status(400).json({ error: "No data found in the request." });
    }

    const validationErrors = [];

    students.forEach((student, index) => {
      const row = index + 2;

      if (!student.name || typeof student.name !== "string") {
        validationErrors.push(
          `Row ${row}, Column 'name': Invalid or missing value`
        );
      }
      if (!student.email || !/^\S+@\S+\.\S+$/.test(student.email)) {
        validationErrors.push(
          `Row ${row}, Column 'email': Invalid email format`
        );
      }
      if (!student.phone || !/^\d{10}$/.test(String(student.phone))) {
        validationErrors.push(
          `Row ${row}, Column 'phone': Must be a 10-digit number`
        );
      }
      if (!student.department || typeof student.department !== "string") {
        validationErrors.push(
          `Row ${row}, Column 'department': Invalid or missing value`
        );
      }
      if (
        !student.registerNumber ||
        typeof student.registerNumber !== "string"
      ) {
        validationErrors.push(
          `Row ${row}, Column 'registerNumber': Invalid or missing value`
        );
      }
      if (!student.batch) {
        validationErrors.push(
          `Row ${row}, Column 'batch': Invalid or missing value`
        );
      }
      if (!student.section || typeof student.section !== "string") {
        validationErrors.push(
          `Row ${row}, Column 'section': Invalid or missing value`
        );
      }
    });

    if (validationErrors.length > 0) {
      return res.status(400).json({ error: validationErrors });
    }

    const emails = students.map((s) => s.email);
    const registerNumbers = students.map((s) => s.registerNumber);

    const existingStudents = await Student.find({
      $or: [
        { email: { $in: emails } },
        { registerNumber: { $in: registerNumbers } },
      ],
    });

    if (existingStudents.length > 0) {
      const duplicateErrors = existingStudents.map((s) => {
        return `Duplicate entry: Email '${s.email}' or Register Number '${s.registerNumber}' already exists.`;
      });
      return res.status(400).json({ error: duplicateErrors });
    }

    const hashedPassword = await bcrypt.hash("Student@123", 10);

    const studentDocs = students.map((student) => ({
      ...student,
      batch: String(student.batch),
    }));

    const loginDocs = students.map((student) => ({
      user_name: student.name,
      email_id: student.email,
      password: hashedPassword,
      role: "student",
    }));

    await Promise.all([
      Student.insertMany(studentDocs),
      Login.insertMany(loginDocs),
    ]);

    response.message = "Students and login records created successfully";
    return res.status(200).json(response);
  } catch (error) {
    console.error("Error:", error);

    if (error.code === 11000) {
      const duplicateKey = Object.keys(error.keyValue)[0];
      const duplicateValue = error.keyValue[duplicateKey];
      return res.status(400).json({
        error: `Duplicate key error: ${duplicateKey} '${duplicateValue}' already exists.`,
      });
    }

    return res.status(500).json({ error: error.message });
  }
};

const getStats = async (req, res) => {
  const response = {
    message: "",
    error: "",
    data: {},
  };
  try {
    const totalTeachers = await Teacher.countDocuments();
    const totalStudents = await Student.countDocuments();
    const activeUsers = await Login.countDocuments();
    const ongoingQuizzesAggregation = await Student.aggregate([
      { $unwind: "$ongoingTests" },
      { $group: { _id: "$ongoingTests.testId" } },
      { $count: "uniqueOngoingQuizzes" },
    ]);

    const ongoingQuizzes =
      ongoingQuizzesAggregation.length > 0
        ? ongoingQuizzesAggregation[0].uniqueOngoingQuizzes
        : 0;
    response.data.totalTeachers = totalTeachers;
    response.data.totalStudents = totalStudents;
    response.data.activeUsers = activeUsers;
    response.data.ongoingQuizzes = ongoingQuizzes;
    response.message = "Data found";
    return res.status(200).send(response);
  } catch (error) {
    response.error = error.message;
    console.error(error.message);
    return res.status(500).send(response);
  }
};

const getAllTestsForAdmin = async (req, res) => {
  const response = {
    message: "",
    error: "",
    data: [],
  };

  try {
    const tests = await Test.find();

    response.message = "All tests retrieved successfully";
    response.data = tests;
    return res.status(200).send(response);
  } catch (error) {
    response.error = "An error occurred while fetching tests";
    return res.status(500).send(response);
  }
};

const getLoginTrends = async (req, res) => {
  try {
    const days = Number(req.query.days) || 7;
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);
    const loginTrends = await Login.aggregate([
      {
        $match: {
          last_login: { $gte: startDate },
        },
      },
      {
        $group: {
          _id: { $dayOfWeek: "$last_login" },
          count: { $sum: 1 },
        },
      },
      {
        $sort: { _id: 1 },
      },
    ]);

    const dayMapping = {
      1: "Sunday",
      2: "Monday",
      3: "Tuesday",
      4: "Wednesday",
      5: "Thursday",
      6: "Friday",
      7: "Saturday",
    };

    const formattedTrends = loginTrends.map((entry) => ({
      day: dayMapping[entry._id],
      count: entry.count,
    }));

    return res.status(200).json({
      message: "Login trends retrieved successfully",
      data: formattedTrends,
    });
  } catch (error) {
    console.error("Error fetching login trends:", error);
    return res.status(500).json({
      error: "An error occurred while retrieving login trends",
    });
  }
};

const getTestReports = async (req, res) => {
  try {
    const { test_id } = req.query;
    if (!test_id) {
      return res.status(400).json({ message: "test_id is required" });
    }

    const reports = await Report.find({ test_id }).populate(
      "student_id",
      "name department section batch"
    );

    if (!reports.length) {
      return res
        .status(200)
        .json({ message: "No reports found for this test.", reports: [] });
    }

    return res.status(200).json({ reports });
  } catch (error) {
    console.error("Error fetching test reports:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
};

module.exports = {
  getAdminProfile,
  updateAdminProfile,
  getAllTeacher,
  getAllStudent,
  getOneTeacher,
  getOneStudent,
  deleteTeacher,
  deleteStudent,
  createTeacher,
  createStudent,
  BulkUploadStudents,
  getStats,
  getAllTestsForAdmin,
  getLoginTrends,
  getTestReports,
};
