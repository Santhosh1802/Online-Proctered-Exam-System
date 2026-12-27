const Teacher = require("../models/TeacherSchema");
const Test = require("../models/TestSchema");
const Student = require("../models/StudentSchema");
const Report = require("../models/ReportSchema");
const nodemailer = require("nodemailer");
const { convertToISTWithTime } = require("../utils/time");

const getPrimaryFrontendUrl = () => {
  const urls = (process.env.FRONTEND_URL || "")
    .split(",")
    .map((u) => u.trim().replace(/\/+$/, ""))
    .filter(Boolean);
  return urls[0] || "http://localhost:3000";
};

const getTecherProfile = async (req, res) => {
  const response = {
    message: "",
    error: "",
    data: {},
  };
  try {
    const teacher = await Teacher.findOne({ email: req.user.email });
    if (teacher) {
      response.message = "Teacher Found";
      response.data.id = teacher._id;
      response.data.profile = teacher.profile;
      response.data.name = teacher.name;
      response.data.phone = teacher.phone;
      response.data.email = teacher.email;
      response.data.department = teacher.department;
      return res.status(200).send(response);
    }
    response.error = "Teacher not found";
    return res.status(404).send(response);
  } catch (error) {
    console.error("Error fetching teacher profile:", error.message);
    response.error = "Internal server error";
    return res.status(500).send(response);
  }
};

const updateTeacherProfile = async (req, res) => {
  const response = {
    message: "",
    error: "",
  };
  try {
    const email = req.user.email;
    const { name, phone, department, profile } = req.body;

    if (!name || !phone || !department) {
      response.error = "Name, phone, and department are required";
      return res.status(400).send(response);
    }

    const teacher = await Teacher.findOneAndUpdate(
      { email },
      {
        name,
        email,
        phone,
        department,
        profile,
      },
      { new: true, upsert: true, runValidators: true }
    );
    response.message = teacher
      ? "Teacher updated successfully"
      : "Teacher profile created successfully";
    return res.status(200).send(response);
  } catch (error) {
    console.error("Error updating teacher profile:", error.message);
    response.error = "An error occurred while updating profile";
    return res.status(400).send(response);
  }
};

const createTest = async (req, res) => {
  try {
    const {
      testname,
      description,
      start_date,
      end_date,
      duration,
      status,
      proctor_settings,
      questions,
    } = req.body;

    const teacher = await Teacher.findOne({ email: req.user.email });
    if (!teacher) {
      return res.status(404).json({ message: "Teacher not found" });
    }

    if (!Array.isArray(questions) || questions.length === 0) {
      return res
        .status(400)
        .json({ message: "At least one question is required" });
    }

    const validatedQuestions = questions.map((q) => ({
      questionText: q.questionText,
      type: q.type,
      options: q.options || [],
      correctAnswers: q.correctAnswers,
      marks: q.marks,
      negativeMarks: q.negativeMarks ?? 0,
      image: q.image || "",
    }));

    const newTest = new Test({
      testname,
      description,
      teacher_id: teacher._id,
      start_date,
      end_date,
      duration: parseInt(duration, 10),
      status: status || "pending",
      proctor_settings: Array.isArray(proctor_settings) ? proctor_settings : [],
      questions: validatedQuestions,
    });

    const savedTest = await newTest.save();

    teacher.tests.push(savedTest._id);
    await teacher.save();

    return res
      .status(201)
      .json({ message: "Test created successfully", test: savedTest });
  } catch (error) {
    console.error("Error creating test:", error.message);
    return res
      .status(500)
      .json({ message: "Internal server error", error: error.message });
  }
};

const getAllTest = async (req, res) => {
  const response = {
    message: "",
    error: "",
    data: [],
  };
  try {
    const teacher = await Teacher.findOne({ email: req.user.email }).select(
      "_id"
    );
    if (!teacher) {
      response.error = "Teacher not found";
      return res.status(404).send(response);
    }
    const tests = await Test.find({ teacher_id: teacher._id });
    response.message = "Tests Found";
    response.data = tests;
    return res.status(200).send(response);
  } catch (error) {
    response.error = "An error occurred while fetching tests";
    return res.status(500).send(response);
  }
};

const getOneTest = async (req, res) => {
  const response = {
    message: "",
    error: "",
    data: {},
  };
  try {
    const { id } = req.query;
    const teacher = await Teacher.findOne({ email: req.user.email }).select(
      "_id"
    );
    if (!teacher) {
      response.error = "Teacher not found";
      return res.status(404).send(response);
    }
    const test = await Test.findOne({ _id: id, teacher_id: teacher._id });
    if (!test) {
      response.error = "Test not found";
      return res.status(404).send(response);
    }
    response.message = "Tests Found";
    response.data = test;
    return res.status(200).send(response);
  } catch (error) {
    response.error = "An error occurred while fetching tests";
    return res.status(500).send(response);
  }
};

const assignTestToStudents = async (req, res) => {
  try {
    const { department, batch, section, testId } = req.body;

    if (!department || !batch || !section || !testId) {
      return res.status(400).json({
        error:
          "Missing required parameters: department, batch, section, or testId",
      });
    }

    const teacher = await Teacher.findOne({ email: req.user.email }).select(
      "_id"
    );
    if (!teacher) {
      return res.status(404).json({ message: "Teacher not found" });
    }

    const test = await Test.findOne({ _id: testId, teacher_id: teacher._id });
    if (!test) {
      return res.status(404).json({ message: "Test not found" });
    }

    const students = await Student.find({ department, batch, section });

    if (students.length === 0) {
      return res
        .status(200)
        .json({ message: "No students found for the given filters" });
    }

    const hasMailConfig = Boolean(process.env.GMAIL_USER && process.env.APP_PASS);
    const transporter = hasMailConfig
      ? nodemailer.createTransport({
          service: "gmail",
          auth: {
            user: process.env.GMAIL_USER,
            pass: process.env.APP_PASS,
          },
        })
      : null;

    for (const student of students) {
      const alreadyAssigned = student.ongoingTests.some(
        (ongoingTest) => ongoingTest.testId.toString() === testId
      );

      const alreadyCompleted = student.completedTests.some(
        (completedTest) => completedTest.testId.toString() === testId
      );

      if (!alreadyAssigned && !alreadyCompleted) {
        student.ongoingTests.push({
          testId,
          AssignedOn: new Date(),
          start_date: test.start_date,
          end_date: test.end_date,
          duration: test.duration,
        });
        await student.save();

        if (transporter) {
          const mailOptions = {
            from: process.env.GMAIL_USER,
            to: student.email,
            subject: `New Test Assigned: ${test.testname}`,
            html: `
              <div style="max-width: 600px; margin: auto; font-family: Arial, sans-serif; padding: 20px; border: 1px solid #e0e0e0; border-radius: 10px; background-color: #f9f9f9;">
                <div style="background-color: #007bff; color: white; padding: 15px; text-align: center; border-radius: 10px 10px 0 0;">
                  <h2>New Test Assigned</h2>
                </div>
                <div style="padding: 20px; background-color: white;">
                  <p style="font-size: 18px;">Hello <strong>${student.name}</strong>,</p>
                  <p style="color: #333;">You have been assigned a new test. Please review the details below:</p>
                  <table style="width: 100%; border-collapse: collapse; margin-top: 15px;">
                    <tr>
                      <td style="padding: 10px; font-weight: bold; background-color: #f2f2f2;">Test Title:</td>
                      <td style="padding: 10px;">${test.testname}</td>
                    </tr>
                    <tr>
                      <td style="padding: 10px; font-weight: bold; background-color: #f2f2f2;">Start Date:</td>
                      <td style="padding: 10px;">${convertToISTWithTime(test.start_date)}</td>
                    </tr>
                    <tr>
                      <td style="padding: 10px; font-weight: bold; background-color: #f2f2f2;">Duration:</td>
                      <td style="padding: 10px;">${test.duration} minutes</td>
                    </tr>
                    <tr>
                      <td style="padding: 10px; font-weight: bold; background-color: #f2f2f2;">End Date:</td>
                      <td style="padding: 10px;">${convertToISTWithTime(test.end_date)}</td>
                    </tr>
                  </table>
                  <p style="margin-top: 20px; text-align: center;">
                    <a href="${getPrimaryFrontendUrl()}/login" target="_blank"
                      style="background-color: #28a745; color: white; padding: 12px 20px; text-decoration: none; font-size: 16px; border-radius: 5px; display: inline-block;">
                      Take Test Now
                    </a>
                  </p>
                </div>
              </div>
            `,
          };
          transporter.sendMail(mailOptions).catch((mailErr) => {
            console.warn(
              `Could not send test notification email to ${student.email}:`,
              mailErr.message
            );
          });
        }
      }
    }

    return res.status(200).json({ message: "Test assigned successfully." });
  } catch (error) {
    console.error("Error:", error.message);
    return res.status(500).json({ error: error.message });
  }
};

const deassignTestFromStudents = async (req, res) => {
  try {
    const { department, batch, section, testId } = req.body;

    if (!department || !batch || !section || !testId) {
      return res.status(400).json({
        error:
          "Missing required parameters: department, batch, section, or testId",
      });
    }

    const teacher = await Teacher.findOne({ email: req.user.email }).select(
      "_id"
    );
    if (!teacher) {
      return res.status(404).json({ message: "Teacher not found" });
    }

    const test = await Test.findOne({ _id: testId, teacher_id: teacher._id });
    if (!test) {
      return res.status(404).json({ message: "Test not found" });
    }

    const students = await Student.find({ department, batch, section });

    if (students.length === 0) {
      return res
        .status(404)
        .json({ message: "No students found for the given filters" });
    }

    const updates = students.map(async (student) => {
      student.ongoingTests = student.ongoingTests.filter(
        (ongoingTest) => ongoingTest.testId.toString() !== testId
      );
      await student.save();
    });

    await Promise.all(updates);

    return res
      .status(200)
      .json({ message: "Test deassigned successfully from students." });
  } catch (error) {
    console.error("Error:", error.message);
    return res.status(500).json({ error: error.message });
  }
};

const updateOneTest = async (req, res) => {
  const response = {
    message: "",
    error: "",
  };
  try {
    const { id } = req.query;
    const {
      testname,
      description,
      start_date,
      end_date,
      duration,
      status,
      proctor_settings,
      questions,
    } = req.body;

    if (!id) {
      return res.status(400).json({ error: "Missing required parameter: id" });
    }

    const teacher = await Teacher.findOne({ email: req.user.email }).select(
      "_id"
    );
    if (!teacher) {
      return res.status(404).json({ error: "Teacher not found" });
    }

    const updatedTest = await Test.findOneAndUpdate(
      { _id: id, teacher_id: teacher._id },
      {
        testname,
        description,
        start_date,
        end_date,
        duration: parseInt(duration, 10),
        status,
        proctor_settings,
        questions,
      },
      { new: true, runValidators: true }
    );

    if (!updatedTest) {
      return res.status(404).json({ error: "Test not found" });
    }

    response.message = "Test updated successfully";
    response.data = updatedTest;
    return res.status(200).send(response);
  } catch (error) {
    response.error = "An error occurred while updating the test";
    return res.status(500).send(response);
  }
};

const getUniqueDepartments = async (req, res) => {
  try {
    const departments = await Student.distinct("department");
    return res.status(200).json({ departments });
  } catch (error) {
    console.error("Error fetching departments:", error);
    return res.status(500).json({ error: error.message });
  }
};

const getUniqueBatches = async (req, res) => {
  try {
    const { department } = req.query;
    const batches = await Student.distinct("batch", { department });
    return res.status(200).json({ batches });
  } catch (error) {
    console.error("Error fetching batches:", error);
    return res.status(500).json({ error: error.message });
  }
};

const getUniqueSections = async (req, res) => {
  try {
    const { department, batch } = req.query;
    const sections = await Student.distinct("section", { department, batch });
    return res.status(200).json({ sections });
  } catch (error) {
    console.error("Error fetching sections:", error);
    return res.status(500).json({ error: error.message });
  }
};

const getTeacherDashboardData = async (req, res) => {
  try {
    const teacher = await Teacher.findOne({ email: req.user.email });
    if (!teacher) {
      return res.status(404).json({ message: "Teacher not found" });
    }

    const testCount = await Test.countDocuments({ teacher_id: teacher._id });
    const tests = await Test.find({ teacher_id: teacher._id }).select("_id");
    const testIds = tests.map((test) => test._id);

    const studentCount = await Student.countDocuments({
      "ongoingTests.testId": { $in: testIds },
    });
    const completedTestCount = await Student.countDocuments({
      "completedTests.testId": { $in: testIds },
    });

    return res.status(200).json({
      message: "Teacher data fetched successfully",
      data: {
        name: teacher.name,
        email: teacher.email,
        testCount,
        studentCount,
        completedTestCount,
      },
    });
  } catch (error) {
    console.error("Error fetching teacher dashboard data:", error.message);
    return res
      .status(500)
      .json({ message: "Internal server error", error: error.message });
  }
};

const getTestReports = async (req, res) => {
  try {
    const { test_id } = req.query;
    if (!test_id) {
      return res.status(400).json({ message: "test_id is required" });
    }

    const teacher = await Teacher.findOne({ email: req.user.email }).select(
      "_id"
    );
    if (!teacher) {
      return res.status(404).json({ message: "Teacher not found" });
    }

    const test = await Test.findOne({
      _id: test_id,
      teacher_id: teacher._id,
    }).select("_id");
    if (!test) {
      return res.status(404).json({ message: "Test not found" });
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
  getTecherProfile,
  updateTeacherProfile,
  createTest,
  getAllTest,
  getOneTest,
  assignTestToStudents,
  deassignTestFromStudents,
  updateOneTest,
  getUniqueDepartments,
  getUniqueBatches,
  getUniqueSections,
  getTeacherDashboardData,
  getTestReports,
};
