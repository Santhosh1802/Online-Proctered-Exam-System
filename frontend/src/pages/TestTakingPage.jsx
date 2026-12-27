/* eslint-disable react-hooks/exhaustive-deps */
import React, { useEffect, useState, Suspense } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { Button } from "primereact/button";
import { Card } from "primereact/card";
import { RadioButton } from "primereact/radiobutton";
import { Checkbox } from "primereact/checkbox";
import { InputText } from "primereact/inputtext";
import axios from "axios";

import NoiseDetection from "../components/NoiseDetection";
import TabSwitchDetector from "../components/TabSwitcherDetector";

import {
  IncrementTestCurrentTime,
  resetTest,
  saveAnswer,
  selectProctoring,
  setAnswers,
  setTestDuration,
  setTestId,
} from "../store/testSlice";
import { API_ENDPOINTS } from "../utils/Api";

const FaceDetection = React.lazy(() => import("../components/FaceDetection"));

export default function TestTakingPage({ toast }) {
  const { testId } = useParams();
  const dispatch = useDispatch();
  const testSlice = useSelector((state) => state.test);
  const userSlice = useSelector((state) => state.user);
  const proctoring = useSelector(selectProctoring);
  const [test, setTest] = useState(null);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswersState] = useState({});
  const [timeLeft, setTimeLeft] = useState(null);
  const [submitted, setSubmitted] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    axios
      .get(`${API_ENDPOINTS.STUDENT_GET_ONE_TEST}?id=${testId}`, {
        withCredentials: true,
      })
      .then((res) => {
        const testData = res.data.data;
        setTest(testData);
        const totalDurationSec =
          testSlice.test_id === testId && testSlice.test_duration > 0
            ? testSlice.test_duration
            : (testData.duration || 10) * 60;
        if (testSlice.test_id !== testId || testSlice.test_duration === 0) {
          dispatch(setTestId(testId));
          dispatch(setTestDuration(totalDurationSec));
        }
        const elapsed =
          testSlice.test_id === testId ? testSlice.test_current_time : 0;
        setTimeLeft(Math.max(1, totalDurationSec - elapsed));

        if (Object.keys(testSlice.answers).length === 0) {
          const initialAnswers = testData.answers || {};
          dispatch(setAnswers(initialAnswers));
          setAnswersState(initialAnswers);
        } else {
          setAnswersState(testSlice.answers);
        }
      })
      .catch((err) => {
        console.error("Error fetching test:", err);
        toast?.current?.show({
          severity: "error",
          summary: "Error",
          detail:
            err?.response?.data?.error || "Unable to load this assessment.",
        });
        navigate("/studentdashboard");
      });
  }, [testId]);

  useEffect(() => {
    if (timeLeft === null) return;
    if (timeLeft > 0) {
      const timer = setInterval(() => {
        setTimeLeft((prevTime) => (prevTime > 0 ? prevTime - 1 : 0));
      }, 1000);
      return () => clearInterval(timer);
    } else if (timeLeft === 0 && !submitted && test) {
      handleSubmit();
    }
  }, [timeLeft, submitted, test]);

  useEffect(() => {
    const interval = setInterval(() => {
      dispatch(IncrementTestCurrentTime());
    }, 5000);
    return () => clearInterval(interval);
  }, [dispatch]);

  const handleAnswerChange = (questionId, value, isMultiple = false) => {
    setAnswersState((prevAnswers) => {
      const updatedAnswers = { ...prevAnswers };

      if (isMultiple) {
        const currentAnswers = updatedAnswers[questionId]
          ? updatedAnswers[questionId].split(",").filter(Boolean)
          : [];
        const index = currentAnswers.indexOf(value);

        if (index !== -1) {
          currentAnswers.splice(index, 1);
        } else {
          currentAnswers.push(value);
        }

        updatedAnswers[questionId] = currentAnswers.join(",");
      } else {
        updatedAnswers[questionId] = value;
      }

      return updatedAnswers;
    });
  };

  const clearAnswer = (questionId) => {
    setAnswersState((prevAnswers) => ({
      ...prevAnswers,
      [questionId]: "",
    }));
  };

  const saveCurrentAnswer = () => {
    if (!test || !test.questions || !test.questions[currentQuestionIndex]) {
      return;
    }
    const questionId = test.questions[currentQuestionIndex]._id;
    const answer = answers[questionId];
    const isMultiple =
      test.questions[currentQuestionIndex].type === "choose-multiple";

    dispatch(
      saveAnswer({
        questionId,
        answer,
        isMultiple,
      })
    );
  };

  const nextQuestion = () => {
    saveCurrentAnswer();
    if (currentQuestionIndex < test.questions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
    }
  };

  const prevQuestion = () => {
    saveCurrentAnswer();
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(currentQuestionIndex - 1);
    }
  };

  const handleSubmit = () => {
    if (submitted) return;
    saveCurrentAnswer();
    setSubmitted(true);

    axios
      .post(
        API_ENDPOINTS.STUDENT_SUBMIT_TEST,
        {
          testId,
          answers,
          test_duration: testSlice.test_current_time,
          proctor_scores: proctoring,
          student_id: userSlice.id,
        },
        { withCredentials: true }
      )
      .then(() => {
        dispatch(resetTest());
        toast?.current?.show({
          severity: "success",
          summary: "Success",
          detail: "Test Submitted Successfully!",
        });
        navigate("/studentdashboard");
      })
      .catch((err) => {
        console.error("Error submitting test:", err);
        setSubmitted(false);
        toast?.current?.show({
          severity: "error",
          summary: "Submission Failed",
          detail:
            err?.response?.data?.message ||
            "Could not submit test. Please try again.",
        });
      });
  };

  if (!test) return <p>Loading test...</p>;

  const question = test.questions[currentQuestionIndex];

  const formatTime = (seconds) => {
    const safeSeconds = Math.max(0, seconds || 0);
    const minutes = Math.floor(safeSeconds / 60);
    const remainingSeconds = safeSeconds % 60;
    return `${minutes}:${remainingSeconds < 10 ? "0" : ""}${remainingSeconds}`;
  };

  return (
    <div style={{ display: "flex", height: "100vh" }}>
      <div
        style={{
          overflowY: "auto",
          borderRight: "1px solid #ddd",
          padding: "1rem",
        }}
      >
        <div style={{ width: "100%", height: "300px" }}>
          <h3 style={{ marginLeft: "5px" }}>
            {test.proctor_settings.length > 0
              ? "Proctoring Enabled Test"
              : "No Proctoring for this test"}
          </h3>
          <Suspense fallback={<div>Loading...</div>}>
            {test.proctor_settings.includes("Face Detection") && (
              <FaceDetection toast={toast} />
            )}
          </Suspense>
          {test.proctor_settings.includes("Noise Detection") && (
            <NoiseDetection toast={toast} />
          )}
          {test.proctor_settings.includes("Tab Switching") && (
            <TabSwitchDetector toast={toast} />
          )}
          <div>{test.proctor_settings.length === 0 ? test.testname : ""}</div>
        </div>
        <h3>Questions</h3>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(4, 1fr)",
            gap: "10px",
            width: "300px",
          }}
        >
          {test.questions.map((q, index) => (
            <Button
              key={q._id}
              label={`${index + 1}`}
              onClick={() => {
                saveCurrentAnswer();
                setCurrentQuestionIndex(index);
              }}
              className={
                answers[q._id] ? "p-button-success" : "p-button-secondary"
              }
              style={{ width: "50px", height: "50px" }}
            />
          ))}
        </div>
      </div>
      <div style={{ flex: 1, padding: "2rem", overflowY: "auto" }}>
        <h1>{test.testname}</h1>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <h3
            style={{
              padding: "1em",
              borderRadius: "1em",
            }}
          >
            Time Left: {formatTime(timeLeft)}
          </h3>
        </div>
        <Card title={`Question ${currentQuestionIndex + 1}`}>
          <div style={{ display: "flex", justifyContent: "space-between" }}>
            <div style={{ flex: 1, marginRight: "2rem" }}>
              <p>{question.questionText}</p>
              {question.image && (
                <img
                  src={question.image}
                  alt="question"
                  style={{ width: "100%", marginBottom: "1rem" }}
                />
              )}
            </div>
            <div style={{ flex: 1 }}>
              <h4>{question.type.replace("-", " ").toUpperCase()}</h4>
              <div style={{ marginBottom: "1rem" }}>
                {question.type === "choose-one" &&
                  question.options.map((option, index) => (
                    <div
                      key={index}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        marginBottom: "0.5rem",
                        padding: "1em",
                        border: "1px solid grey",
                        backgroundColor:
                          answers[question._id] &&
                          answers[question._id].toString() === option
                            ? "grey"
                            : "",
                        color:
                          answers[question._id] &&
                          answers[question._id].toString() === option
                            ? "black"
                            : "",
                      }}
                    >
                      <RadioButton
                        inputId={option}
                        name={question._id}
                        value={option}
                        onChange={(e) =>
                          handleAnswerChange(question._id, e.value)
                        }
                        checked={
                          answers[question._id] &&
                          answers[question._id].toString() === option
                        }
                      />
                      <label
                        htmlFor={option}
                        style={{ width: "100%", marginLeft: "1rem" }}
                      >
                        {option}
                      </label>
                    </div>
                  ))}
                {question.type === "choose-multiple" &&
                  question.options.map((option, index) => (
                    <div
                      key={index}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        marginBottom: "0.5rem",
                        padding: "1em",
                        border: "1px solid grey",
                      }}
                    >
                      <Checkbox
                        inputId={option}
                        name={question._id}
                        value={option}
                        onChange={(e) =>
                          handleAnswerChange(question._id, e.value, true)
                        }
                        checked={
                          answers[question._id] &&
                          answers[question._id].split(",").includes(option)
                        }
                      />
                      <label
                        htmlFor={option}
                        style={{ width: "100%", marginLeft: "1rem" }}
                      >
                        {option}
                      </label>
                    </div>
                  ))}
                {question.type === "true-false" && (
                  <>
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        marginBottom: "0.5rem",
                        padding: "1em",
                        border: "1px solid grey",
                        backgroundColor:
                          answers[question._id] &&
                          answers[question._id].toString() === "true"
                            ? "grey"
                            : "",
                        color:
                          answers[question._id] &&
                          answers[question._id].toString() === "true"
                            ? "black"
                            : "",
                      }}
                    >
                      <RadioButton
                        inputId="true"
                        name="answer"
                        value="true"
                        onChange={() =>
                          handleAnswerChange(question._id, "true")
                        }
                        checked={
                          answers[question._id] &&
                          answers[question._id].toString() === "true"
                        }
                      />
                      <label
                        htmlFor="true"
                        style={{ width: "100%", marginLeft: "1rem" }}
                      >
                        True
                      </label>
                    </div>
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        marginBottom: "0.5rem",
                        padding: "1em",
                        border: "1px solid grey",
                        backgroundColor:
                          answers[question._id] &&
                          answers[question._id].toString() === "false"
                            ? "grey"
                            : "",
                        color:
                          answers[question._id] &&
                          answers[question._id].toString() === "false"
                            ? "black"
                            : "",
                      }}
                    >
                      <RadioButton
                        inputId="false"
                        name="answer"
                        value="false"
                        onChange={() =>
                          handleAnswerChange(question._id, "false")
                        }
                        checked={
                          answers[question._id] &&
                          answers[question._id].toString() === "false"
                        }
                      />
                      <label
                        htmlFor="false"
                        style={{ width: "100%", marginLeft: "1rem" }}
                      >
                        False
                      </label>
                    </div>
                  </>
                )}
                {question.type === "fill-in-the-blanks" && (
                  <InputText
                    value={answers[question._id] ? answers[question._id] : ""}
                    onChange={(e) =>
                      handleAnswerChange(question._id, e.target.value)
                    }
                    placeholder="Type your answer..."
                    style={{ width: "100%", marginTop: "1rem" }}
                  />
                )}
              </div>
              <Button
                label="Clear Selection"
                onClick={() => clearAnswer(question._id)}
                style={{ border: "none", color: "grey", background: "none" }}
              />
            </div>
          </div>
        </Card>
        <div
          style={{
            marginTop: "1rem",
            display: "flex",
            justifyContent: "space-between",
          }}
        >
          <Button
            label="Previous"
            onClick={prevQuestion}
            disabled={currentQuestionIndex === 0}
          />
          {currentQuestionIndex === test.questions.length - 1 ? (
            <Button
              label={submitted ? "Submitting..." : "Submit Test"}
              onClick={handleSubmit}
              disabled={submitted}
              className="p-button-success"
            />
          ) : (
            <Button label="Next" onClick={nextQuestion} />
          )}
        </div>
      </div>
    </div>
  );
}
