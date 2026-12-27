const dotenv = require("dotenv");
const mongoose = require("mongoose");
const bcrypt = require("bcrypt");

dotenv.config();

const Login = require("./models/LoginSchema");
const Admin = require("./models/AdminSchema");
const Teacher = require("./models/TeacherSchema");
const Student = require("./models/StudentSchema");
const Test = require("./models/TestSchema");
const Report = require("./models/ReportSchema");

const DEMO_USERS = {
  admin: {
    name: "Demo Admin",
    email: "admin.demo@proctorai.edu",
    phone: 9876543210,
    password: "DemoAdmin@123",
  },
  teacher: {
    name: "Dr. Priya Nair",
    email: "teacher.demo@proctorai.edu",
    phone: "9876543211",
    department: "CSE",
    password: "DemoTeacher@123",
  },
  students: [
    {
      name: "Arjun Kumar",
      email: "student1.demo@proctorai.edu",
      phone: 9876543212,
      department: "CSE",
      registerNumber: "22CSE001",
      batch: "2026",
      section: "A",
      password: "DemoStudent@123",
    },
    {
      name: "Meera Krishnan",
      email: "student2.demo@proctorai.edu",
      phone: 9876543213,
      department: "CSE",
      registerNumber: "22CSE002",
      batch: "2026",
      section: "A",
      password: "DemoStudent@123",
    },
  ],
};

async function seedDatabase() {
  if (!process.env.DBURL) {
    throw new Error("DBURL is not configured in environment variables.");
  }

  await mongoose.connect(process.env.DBURL, { serverSelectionTimeoutMS: 10000 });
  console.log("Connected to MongoDB for wipe & seed.");

  // Wipe existing collections
  await Promise.all([
    Login.deleteMany({}),
    Admin.deleteMany({}),
    Teacher.deleteMany({}),
    Student.deleteMany({}),
    Test.deleteMany({}),
    Report.deleteMany({}),
  ]);
  console.log("Cleared existing database collections.");

  const saltRounds = 10;
  const [adminPasswordHash, teacherPasswordHash, studentPasswordHash] =
    await Promise.all([
      bcrypt.hash(DEMO_USERS.admin.password, saltRounds),
      bcrypt.hash(DEMO_USERS.teacher.password, saltRounds),
      bcrypt.hash(DEMO_USERS.students[0].password, saltRounds),
    ]);

  // Create Admin
  await Login.create({
    user_name: DEMO_USERS.admin.name,
    email_id: DEMO_USERS.admin.email,
    password: adminPasswordHash,
    role: "admin",
    last_login: new Date(),
  });
  await Admin.create({
    name: DEMO_USERS.admin.name,
    email: DEMO_USERS.admin.email,
    phone: DEMO_USERS.admin.phone,
  });

  // Create Teacher
  await Login.create({
    user_name: DEMO_USERS.teacher.name,
    email_id: DEMO_USERS.teacher.email,
    password: teacherPasswordHash,
    role: "teacher",
    last_login: new Date(),
  });
  const teacherDoc = await Teacher.create({
    name: DEMO_USERS.teacher.name,
    email: DEMO_USERS.teacher.email,
    phone: DEMO_USERS.teacher.phone,
    department: DEMO_USERS.teacher.department,
    tests: [],
  });

  // Create Students
  const studentDocs = [];
  for (const s of DEMO_USERS.students) {
    await Login.create({
      user_name: s.name,
      email_id: s.email,
      password: studentPasswordHash,
      role: "student",
      last_login: new Date(),
    });
    const studentDoc = await Student.create({
      name: s.name,
      email: s.email,
      phone: s.phone,
      department: s.department,
      registerNumber: s.registerNumber,
      batch: s.batch,
      section: s.section,
      ongoingTests: [],
      completedTests: [],
    });
    studentDocs.push(studentDoc);
  }

  const now = new Date();
  const nextMonth = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
  const lastWeek = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);

  // Create 10-question General Knowledge demo test WITH proctoring
  const proctoredGeneralTest = await Test.create({
    testname: "General Knowledge Assessment (With Proctoring)",
    description:
      "10-question general knowledge demo test with Face Detection, Tab Switching, and Noise Detection enabled.",
    teacher_id: teacherDoc._id,
    start_date: now,
    end_date: nextMonth,
    duration: 15,
    status: "ongoing",
    proctor_settings: ["Face Detection", "Tab Switching", "Noise Detection"],
    questions: [
      {
        questionText: "What is the capital city of Japan?",
        type: "choose-one",
        options: ["Seoul", "Tokyo", "Kyoto", "Osaka"],
        correctAnswers: ["Tokyo"],
        marks: 1,
        negativeMarks: 0,
      },
      {
        questionText: "Which planet is known as the Red Planet?",
        type: "choose-one",
        options: ["Venus", "Mars", "Jupiter", "Saturn"],
        correctAnswers: ["Mars"],
        marks: 1,
        negativeMarks: 0,
      },
      {
        questionText: "Select all primary colors in the RGB color model.",
        type: "choose-multiple",
        options: ["Red", "Green", "Blue", "Yellow"],
        correctAnswers: ["Red", "Green", "Blue"],
        marks: 2,
        negativeMarks: 0,
      },
      {
        questionText: "Water boils at 100 degrees Celsius at standard atmospheric pressure.",
        type: "true-false",
        options: [],
        correctAnswers: ["true"],
        marks: 1,
        negativeMarks: 0,
      },
      {
        questionText: "What is the largest ocean on Earth?",
        type: "fill-in-the-blanks",
        options: [],
        correctAnswers: ["Pacific"],
        marks: 1,
        negativeMarks: 0,
      },
      {
        questionText: "Who wrote the play 'Romeo and Juliet'?",
        type: "choose-one",
        options: [
          "Charles Dickens",
          "William Shakespeare",
          "Mark Twain",
          "Jane Austen",
        ],
        correctAnswers: ["William Shakespeare"],
        marks: 1,
        negativeMarks: 0,
      },
      {
        questionText: "The Great Wall of China is located in India.",
        type: "true-false",
        options: [],
        correctAnswers: ["false"],
        marks: 1,
        negativeMarks: 0,
      },
      {
        questionText: "Select all continents located entirely or partially in the Southern Hemisphere.",
        type: "choose-multiple",
        options: ["Australia", "South America", "Africa", "Europe"],
        correctAnswers: ["Australia", "South America", "Africa"],
        marks: 2,
        negativeMarks: 0,
      },
      {
        questionText: "What is the chemical symbol for Gold?",
        type: "fill-in-the-blanks",
        options: [],
        correctAnswers: ["Au"],
        marks: 1,
        negativeMarks: 0,
      },
      {
        questionText: "How many days are there in a leap year?",
        type: "choose-one",
        options: ["364", "365", "366", "367"],
        correctAnswers: ["366"],
        marks: 1,
        negativeMarks: 0,
      },
    ],
  });

  // Create 10-question General Knowledge demo test WITHOUT proctoring
  const unproctoredGeneralTest = await Test.create({
    testname: "General Knowledge Practice (No Proctoring)",
    description:
      "10-question general knowledge demo test without webcam, audio, or tab-switch proctoring.",
    teacher_id: teacherDoc._id,
    start_date: now,
    end_date: nextMonth,
    duration: 15,
    status: "ongoing",
    proctor_settings: [],
    questions: [
      {
        questionText: "Which gas do plants primarily absorb from the atmosphere for photosynthesis?",
        type: "choose-one",
        options: ["Oxygen", "Nitrogen", "Carbon Dioxide", "Hydrogen"],
        correctAnswers: ["Carbon Dioxide"],
        marks: 1,
        negativeMarks: 0,
      },
      {
        questionText: "Which is the smallest prime number?",
        type: "choose-one",
        options: ["0", "1", "2", "3"],
        correctAnswers: ["2"],
        marks: 1,
        negativeMarks: 0,
      },
      {
        questionText: "Select all programming languages.",
        type: "choose-multiple",
        options: ["Python", "JavaScript", "HTML", "TypeScript"],
        correctAnswers: ["Python", "JavaScript", "TypeScript"],
        marks: 2,
        negativeMarks: 0,
      },
      {
        questionText: "The Earth revolves around the Sun.",
        type: "true-false",
        options: [],
        correctAnswers: ["true"],
        marks: 1,
        negativeMarks: 0,
      },
      {
        questionText: "What is the currency of the United Kingdom?",
        type: "fill-in-the-blanks",
        options: [],
        correctAnswers: ["Pound"],
        marks: 1,
        negativeMarks: 0,
      },
      {
        questionText: "Which organ pumps blood throughout the human body?",
        type: "choose-one",
        options: ["Liver", "Heart", "Kidney", "Lungs"],
        correctAnswers: ["Heart"],
        marks: 1,
        negativeMarks: 0,
      },
      {
        questionText: "A triangle has four sides.",
        type: "true-false",
        options: [],
        correctAnswers: ["false"],
        marks: 1,
        negativeMarks: 0,
      },
      {
        questionText: "Select all renewable energy sources.",
        type: "choose-multiple",
        options: ["Solar", "Wind", "Coal", "Hydroelectric"],
        correctAnswers: ["Solar", "Wind", "Hydroelectric"],
        marks: 2,
        negativeMarks: 0,
      },
      {
        questionText: "How many minutes are there in one hour?",
        type: "fill-in-the-blanks",
        options: [],
        correctAnswers: ["60"],
        marks: 1,
        negativeMarks: 0,
      },
      {
        questionText: "Which continent has the largest land area?",
        type: "choose-one",
        options: ["Africa", "Asia", "North America", "Europe"],
        correctAnswers: ["Asia"],
        marks: 1,
        negativeMarks: 0,
      },
    ],
  });

  // Create completed sample assessment for reports & analytics
  const completedTest = await Test.create({
    testname: "Data Structures Baseline Quiz",
    description: "Completed baseline quiz with sample analytics and proctoring report.",
    teacher_id: teacherDoc._id,
    start_date: lastWeek,
    end_date: nextMonth,
    duration: 10,
    status: "completed",
    proctor_settings: ["Face Detection", "Tab Switching"],
    questions: [
      {
        questionText: "Which data structure operates in FIFO order?",
        type: "choose-one",
        options: ["Stack", "Queue", "Tree", "Graph"],
        correctAnswers: ["Queue"],
        marks: 5,
        negativeMarks: 0,
      },
      {
        questionText: "Binary search requires a sorted array.",
        type: "true-false",
        options: [],
        correctAnswers: ["true"],
        marks: 5,
        negativeMarks: 0,
      },
    ],
  });

  teacherDoc.tests.push(
    proctoredGeneralTest._id,
    unproctoredGeneralTest._id,
    completedTest._id
  );
  await teacherDoc.save();

  // Assign both 10-question demo tests (with and without proctoring) to both demo students
  for (const studentDoc of studentDocs) {
    studentDoc.ongoingTests.push(
      {
        testId: proctoredGeneralTest._id,
        AssignedOn: now,
        start_date: proctoredGeneralTest.start_date,
        end_date: proctoredGeneralTest.end_date,
        duration: proctoredGeneralTest.duration,
      },
      {
        testId: unproctoredGeneralTest._id,
        AssignedOn: now,
        start_date: unproctoredGeneralTest.start_date,
        end_date: unproctoredGeneralTest.end_date,
        duration: unproctoredGeneralTest.duration,
      }
    );
  }

  // Seed a completed report for Student 1 so reports & PDF export work right away
  const studentOne = studentDocs[0];
  const sampleAnswers = {
    [completedTest.questions[0]._id.toString()]: "Queue",
    [completedTest.questions[1]._id.toString()]: "true",
  };

  const sampleReport = await Report.create({
    testname: completedTest.testname,
    test_id: completedTest._id,
    student_id: studentOne._id,
    answers: sampleAnswers,
    score: 10,
    proctoring_report: {
      noise_score: 0,
      face_score: 1,
      mobile_score: 0,
      tab_score: 0,
    },
    duration_taken: "4:15",
    submitted_at: now,
    flags: ["No Face Detected at 12/27/2026 10:05 AM"],
  });

  completedTest.report.push(sampleReport._id);
  await completedTest.save();

  studentOne.completedTests.push({
    testId: completedTest._id,
    completedAt: now,
    score: 10,
    start_date: completedTest.start_date,
    end_date: completedTest.end_date,
    duration_taken: "4:15",
  });

  await Promise.all(studentDocs.map((s) => s.save()));

  console.log("Seeded demo accounts and sample tests successfully:");
  console.log(`  Admin   : ${DEMO_USERS.admin.email} / ${DEMO_USERS.admin.password}`);
  console.log(`  Teacher : ${DEMO_USERS.teacher.email} / ${DEMO_USERS.teacher.password}`);
  console.log(`  Student1: ${DEMO_USERS.students[0].email} / ${DEMO_USERS.students[0].password}`);
  console.log(`  Student2: ${DEMO_USERS.students[1].email} / ${DEMO_USERS.students[1].password}`);
}

seedDatabase()
  .then(() => mongoose.disconnect())
  .then(() => process.exit(0))
  .catch((err) => {
    console.error("Seed failed:", err.message);
    process.exit(1);
  });
