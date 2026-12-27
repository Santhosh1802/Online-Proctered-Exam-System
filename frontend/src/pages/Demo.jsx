import React, { useState } from "react";
import { Card } from "primereact/card";
import { Button } from "primereact/button";
import { Tag } from "primereact/tag";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { setLogin, setStoreEmail, setUserType } from "../store/userSlice";
import { API_ENDPOINTS } from "../utils/Api";

const DEMO_ACCOUNTS = [
  {
    role: "admin",
    title: "Administrator",
    severity: "danger",
    name: "Demo Admin",
    email: "admin.demo@proctorai.edu",
    password: "DemoAdmin@123",
    details: "Manage teachers, students, bulk uploads, and view system-wide test analytics.",
    dashboard: "/admindashboard",
  },
  {
    role: "teacher",
    title: "Teacher / Instructor",
    severity: "info",
    name: "Dr. Priya Nair (CSE)",
    email: "teacher.demo@proctorai.edu",
    password: "DemoTeacher@123",
    details: "Create assessments, configure AI proctoring, assign tests, and review reports.",
    dashboard: "/teacherdashboard",
  },
  {
    role: "student",
    title: "Student 1 (With Ongoing & Completed Tests)",
    severity: "success",
    name: "Arjun Kumar (22CSE001 · CSE · 2026 · Sec A)",
    email: "student1.demo@proctorai.edu",
    password: "DemoStudent@123",
    details:
      "Take both 10-question General Knowledge demo tests (with and without AI proctoring) or download the sample PDF report.",
    dashboard: "/studentdashboard",
  },
  {
    role: "student",
    title: "Student 2 (Ongoing Test Assigned)",
    severity: "success",
    name: "Meera Krishnan (22CSE002 · CSE · 2026 · Sec A)",
    email: "student2.demo@proctorai.edu",
    password: "DemoStudent@123",
    details:
      "Ready to test both 10-question General Knowledge exams (proctored & unproctored) from scratch.",
    dashboard: "/studentdashboard",
  },
];

export default function Demo({ toast, isDarkTheme }) {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [loadingEmail, setLoadingEmail] = useState("");
  const theme =
    isDarkTheme !== undefined
      ? isDarkTheme
        ? "dark"
        : "light"
      : localStorage.getItem("theme") || "light";

  const copyValue = async (label, value) => {
    try {
      await navigator.clipboard.writeText(value);
      toast?.current?.show({
        severity: "info",
        summary: "Copied",
        detail: `${label} copied to clipboard`,
        life: 2000,
      });
    } catch (err) {
      toast?.current?.show({
        severity: "warn",
        summary: "Copy Failed",
        detail: `Please copy manually: ${value}`,
      });
    }
  };

  const handleQuickLogin = async (account) => {
    setLoadingEmail(account.email);
    try {
      const res = await axios.post(
        API_ENDPOINTS.LOGIN,
        {
          email: account.email,
          password: account.password,
        },
        { withCredentials: true }
      );
      if (res.data.error === "") {
        dispatch(setUserType(res.data.usertype));
        dispatch(setLogin(true));
        dispatch(setStoreEmail(res.data.email_id));
        toast?.current?.show({
          severity: "success",
          summary: "Demo Login Success",
          detail: `Signed in as ${account.name}`,
          life: 2500,
        });
        navigate(account.dashboard);
      } else {
        toast?.current?.show({
          severity: "error",
          summary: "Error",
          detail: res.data.error,
        });
      }
    } catch (err) {
      toast?.current?.show({
        severity: "error",
        summary: "Login Failed",
        detail:
          err?.response?.data?.error ||
          "Unable to reach server. Make sure the backend is running and seeded.",
      });
    } finally {
      setLoadingEmail("");
    }
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        padding: "3rem 1.5rem",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        backgroundColor: theme === "dark" ? "#1e293b" : "#f8fafc",
        color: theme === "dark" ? "#f8fafc" : "#0f172a",
      }}
    >
      <div style={{ width: "100%", maxWidth: "1000px" }}>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: "1rem",
            marginBottom: "1.5rem",
          }}
        >
          <div>
            <h1 style={{ margin: 0 }}>ProctorPulse Demo Credentials</h1>
            <p style={{ marginTop: "0.5rem", opacity: 0.85 }}>
              Use any of the seeded accounts below to explore the Admin, Teacher,
              and Student workflows.
            </p>
          </div>
          <div style={{ display: "flex", gap: "0.5rem", marginRight: "8.5rem" }}>
            <Button
              label="Home"
              icon="pi pi-home"
              severity="secondary"
              outlined
              onClick={() => navigate("/")}
            />
            <Button
              label="Back to Login"
              icon="pi pi-arrow-left"
              severity="secondary"
              onClick={() => navigate("/login")}
            />
          </div>
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(290px, 1fr))",
            gap: "1.25rem",
          }}
        >
          {DEMO_ACCOUNTS.map((account) => (
            <Card
              key={account.email}
              title={account.title}
              subTitle={account.name}
              style={{
                borderRadius: "0.75rem",
              }}
            >
              <div style={{ marginBottom: "0.75rem" }}>
                <Tag
                  value={account.role.toUpperCase()}
                  severity={account.severity}
                />
              </div>
              <p style={{ minHeight: "3rem", opacity: 0.9 }}>
                {account.details}
              </p>

              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: "0.5rem",
                  marginBottom: "1rem",
                  fontSize: "0.95rem",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    gap: "0.5rem",
                  }}
                >
                  <span>
                    <strong>Email:</strong> <code>{account.email}</code>
                  </span>
                  <Button
                    icon="pi pi-copy"
                    text
                    rounded
                    size="small"
                    aria-label={`Copy ${account.role} email`}
                    onClick={() => copyValue("Email", account.email)}
                  />
                </div>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    gap: "0.5rem",
                  }}
                >
                  <span>
                    <strong>Password:</strong> <code>{account.password}</code>
                  </span>
                  <Button
                    icon="pi pi-copy"
                    text
                    rounded
                    size="small"
                    aria-label={`Copy ${account.role} password`}
                    onClick={() => copyValue("Password", account.password)}
                  />
                </div>
              </div>

              <Button
                label={
                  loadingEmail === account.email
                    ? "Signing in..."
                    : `Sign in as ${account.role}`
                }
                icon="pi pi-sign-in"
                className="w-full"
                loading={loadingEmail === account.email}
                disabled={Boolean(loadingEmail)}
                onClick={() => handleQuickLogin(account)}
              />
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
