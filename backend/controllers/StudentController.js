const Student = require("../models/StudentSchema");
const Test = require("../models/TestSchema");
const Report = require("../models/ReportSchema");

const getStudentProfile = async (req, res) => {
  const response = {
    message: "",
    error: "",
    data: {},
  };
  try {
    const email = req.user.email;
    const student = await Student.findOne({ email });
    if (student) {
      response.message = "Student Found";
      response.data.id = student._id;
      response.data.profile = student.profile;
      response.data.name = student.name;
      response.data.phone = student.phone;
      response.data.email = student.email;
      response.data.department = student.department;
      response.data.registerNumber = student.registerNumber;
      response.data.batch = student.batch;
      response.data.section = student.section;
      return res.status(200).send(response);
    }
    response.error = "Fill Details to continue";
    return res.status(400).send(response);
  } catch (error) {
    console.error("Error fetching student profile:", error.message);
    response.error = "Internal server error";
    return res.status(500).send(response);
  }
};

const updateStudentProfile = async (req, res) => {
  const response = {
    message: "",
    error: "",
  };
  try {
    const email = req.user.email;
    const { profile, name, phone, department } = req.body;

    const updateFields = {};
    if (profile !== undefined) updateFields.profile = profile;
    if (name !== undefined && name !== "") updateFields.name = name;
    if (phone !== undefined && phone !== "") updateFields.phone = phone;
    if (department !== undefined && department !== "")
      updateFields.department = department;

    const student = await Student.findOneAndUpdate(
      { email },
      { $set: updateFields },
      { new: true, runValidators: true }
    );
    if (!student) {
      response.error = "Student profile not found";
      return res.status(404).send(response);
    }
    response.message = "Student updated successfully";
    return res.status(200).send(response);
  } catch (error) {
    console.error("Error updating student profile:", error.message);
    response.error = "An error occurred while updating profile";
    return res.status(500).send(response);
  }
};

const getStudentTests = async (req, res) => {
  const response = {
    message: "",
    error: "",
    data: {},
  };

  try {
    const student = await Student.findOne({ email: req.user.email }).select(
      "ongoingTests completedTests"
    );

    if (!student) {
      response.error = "Student not found";
      return res.status(404).json(response);
    }

    const ongoingTestsRaw = await Promise.all(
      student.ongoingTests.map(async (test) => {
        const testDetails = await Test.findById(test.testId).select(
          "testname description duration start_date end_date"
        );
        if (!testDetails) return null;

        return {
          testId: test.testId,
          testname: testDetails.testname || "Unknown",
          description: testDetails.description || "No description",
          duration: testDetails.duration || 0,
          start_date: testDetails.start_date,
          end_date: testDetails.end_date,
        };
      })
    );
    const ongoingTests = ongoingTestsRaw.filter(Boolean);

    const completedTestsRaw = await Promise.all(
      student.completedTests.map(async (test) => {
        const testDetails = await Test.findById(test.testId).select(
          "testname description duration"
        );
        return {
          testId: test.testId,
          testname: testDetails?.testname || "Unknown",
          description: testDetails?.description || "No description",
          duration: testDetails?.duration || 0,
          completedAt: test.completedAt,
          score: test.score,
        };
      })
    );
    const completedTests = completedTestsRaw.filter(Boolean);

    response.message = "Student tests fetched successfully";
    response.data = {
      ongoingTests,
      completedTests,
    };

    return res.status(200).json(response);
  } catch (error) {
    console.error("Error fetching student tests:", error.message);
    response.error = error.message;
    return res.status(500).json(response);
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
    if (!id) {
      return res.status(400).send({ message: "No Id", error: "Test id is required" });
    }

    const student = await Student.findOne({ email: req.user.email }).select(
      "ongoingTests completedTests"
    );
    if (!student) {
      return res.status(404).json({ error: "Student not found" });
    }

    const isOngoing = student.ongoingTests.some(
      (t) => t.testId && t.testId.toString() === id
    );
    const isCompleted = student.completedTests.some(
      (t) => t.testId && t.testId.toString() === id
    );

    if (!isOngoing && !isCompleted) {
      return res
        .status(403)
        .json({ error: "Forbidden: Test is not assigned to this student" });
    }

    // Only expose correctAnswers after the student has completed the test (for PDF report generation).
    const testQuery = Test.findOne({ _id: id });
    if (!isCompleted) {
      testQuery.select("-questions.correctAnswers");
    }
    const test = await testQuery;

    if (!test) {
      return res.status(404).json({ error: "Test not found" });
    }

    response.message = "Tests Found";
    response.data = test;
    return res.status(200).send(response);
  } catch (error) {
    console.error("Error fetching test:", error.message);
    response.error = "An error occurred while fetching tests";
    return res.status(500).send(response);
  }
};

const submitTest = async (req, res) => {
  try {
    const { testId, answers, proctor_scores, test_duration } = req.body;

    if (!testId) {
      return res.status(400).json({ message: "testId is required" });
    }

    const student = await Student.findOne({ email: req.user.email });
    if (!student) {
      return res.status(404).json({ message: "Student not found" });
    }

    const isAssigned = student.ongoingTests.some(
      (t) => t.testId && t.testId.toString() === testId
    );
    const alreadyCompleted = student.completedTests.some(
      (t) => t.testId && t.testId.toString() === testId
    );

    if (alreadyCompleted) {
      return res
        .status(409)
        .json({ message: "You have already submitted this test" });
    }
    if (!isAssigned) {
      return res
        .status(403)
        .json({ message: "This test is not assigned to you" });
    }

    const test = await Test.findById(testId);
    if (!test) {
      return res.status(404).json({ message: "Test not found" });
    }

    const safeAnswers =
      answers && typeof answers === "object" && !Array.isArray(answers)
        ? answers
        : {};

    let studentScore = 0;

    test.questions.forEach((question) => {
      const questionId = question._id.toString();
      const studentAnswer = safeAnswers[questionId];
      const correctAnswers = (question.correctAnswers || []).map((ans) =>
        ans.toString().toLowerCase().trim()
      );

      if (studentAnswer !== undefined && studentAnswer !== null && studentAnswer !== "") {
        const answerString = studentAnswer.toString().trim().toLowerCase();
        let isCorrect = false;

        if (question.type === "choose-multiple") {
          const studentAnswersArray = answerString
            .split(",")
            .map((ans) => ans.trim().toLowerCase())
            .filter(Boolean);

          isCorrect = arraysEqualIgnoreOrder(
            studentAnswersArray,
            correctAnswers
          );
        } else {
          isCorrect = correctAnswers.includes(answerString);
        }

        if (isCorrect) {
          studentScore += question.marks;
        } else {
          studentScore -= question.negativeMarks || 0;
        }
      }
    });

    studentScore = Math.max(0, studentScore);

    const safeProctorScores = {
      noise_score: Math.max(0, Number(proctor_scores?.noise_score) || 0),
      face_score: Math.max(0, Number(proctor_scores?.face_score) || 0),
      mobile_score: Math.max(0, Number(proctor_scores?.mobile_score) || 0),
      tab_score: Math.max(0, Number(proctor_scores?.tab_score) || 0),
    };
    const safeFlags = Array.isArray(proctor_scores?.flags)
      ? proctor_scores.flags.map((f) => String(f)).slice(0, 500)
      : [];

    const maxDurationSec = (test.duration || 0) * 60 + 60;
    const safeDurationSec = Math.min(
      Math.max(0, Math.floor(Number(test_duration) || 0)),
      maxDurationSec
    );

    const proctorPenalty = calculateProctorPenalty(safeProctorScores);
    const finalScore = Math.max(0, studentScore - proctorPenalty);

    const report = new Report({
      testname: test.testname,
      test_id: testId,
      student_id: student._id,
      answers: safeAnswers,
      score: finalScore,
      proctoring_report: safeProctorScores,
      duration_taken: formatDuration(safeDurationSec),
      submitted_at: new Date(),
      flags: safeFlags,
    });

    await report.save();

    if (!test.report) {
      test.report = [];
    }
    test.report.push(report._id);
    await test.save();

    if (!student.completedTests) {
      student.completedTests = [];
    }
    student.completedTests.push({
      testId,
      completedAt: new Date(),
      score: finalScore,
      start_date: test.start_date,
      end_date: test.end_date,
      duration_taken: formatDuration(safeDurationSec),
    });

    student.ongoingTests = student.ongoingTests.filter(
      (t) => t.testId.toString() !== testId
    );

    await student.save();

    return res.status(200).json({
      message: "Test submitted successfully",
      report_id: report._id,
      final_score: finalScore,
    });
  } catch (err) {
    console.error("Error in submitTest:", err);
    return res.status(500).json({ message: "Server error" });
  }
};

const arraysEqualIgnoreOrder = (arr1, arr2) => {
  if (arr1.length !== arr2.length) return false;
  const sorted1 = [...arr1].sort();
  const sorted2 = [...arr2].sort();
  return sorted1.join(",") === sorted2.join(",");
};

const calculateProctorPenalty = (scores) => {
  const { noise_score, face_score, mobile_score, tab_score } = scores;

  let penalty = 0;
  if (noise_score > 3) penalty += 1;
  if (face_score > 3) penalty += 1;
  if (mobile_score > 0) penalty += 1;
  if (tab_score > 0) penalty += 1;

  return penalty;
};

const formatDuration = (seconds) => {
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;
  return `${minutes}:${remainingSeconds < 10 ? "0" : ""}${remainingSeconds}`;
};

const getStudentReports = async (req, res) => {
  try {
    const student = await Student.findOne({ email: req.user.email }).select("_id");
    if (!student) {
      return res.status(404).json({ message: "Student not found" });
    }

    const reports = await Report.find({ student_id: student._id });

    if (!reports.length) {
      return res
        .status(200)
        .json({ message: "No reports found for this student.", reports: [] });
    }

    return res.status(200).json({ reports });
  } catch (error) {
    console.error("Error fetching student reports:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
};

module.exports = {
  getStudentProfile,
  updateStudentProfile,
  getStudentTests,
  getOneTest,
  submitTest,
  getStudentReports,
};
