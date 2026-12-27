import React, { useState } from "react";
import { Button } from "primereact/button";
import PasswordInput from "../components/PasswordInput";
import axios from "axios";
import { useLocation, useNavigate } from "react-router-dom";
import { API_ENDPOINTS } from "../utils/Api";
import AuthLayout from "../components/AuthLayout";

function ResetPassword({ toast, isDarkTheme }) {
  const [password, setPassword] = useState("");
  const [confirmpassword, setConfirmpassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const query = new URLSearchParams(useLocation().search);
  const token = query.get("token");
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (password === "" || confirmpassword === "") {
      toast.current.show({
        severity: "warn",
        summary: "Warning",
        detail: "Please fill both password and confirm password",
      });
      return;
    }
    if (password !== confirmpassword) {
      toast.current.show({
        severity: "warn",
        summary: "Warning",
        detail: "Passwords do not match",
      });
      return;
    }
    setSubmitting(true);
    try {
      const res = await axios.post(API_ENDPOINTS.RESET_PASSWORD_TOKEN, {
        token,
        password,
      });
      if (res.data.message === "") {
        toast.current.show({
          severity: "error",
          summary: "Error",
          detail: res.data.error,
        });
      } else if (res.data.error === "") {
        toast.current.show({
          severity: "success",
          summary: "Success",
          detail: res.data.message,
        });
        navigate("/login");
      }
    } catch (error) {
      console.log(error);
      toast.current.show({
        severity: "error",
        summary: "Error",
        detail: error?.response?.data?.error || "Failed to reset password.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout isDarkTheme={isDarkTheme}>
      <h1 style={{ textAlign: "center", marginTop: 0, marginBottom: "0.35rem" }}>
        Reset Password
      </h1>
      <p style={{ textAlign: "center", marginTop: 0, marginBottom: "1.75rem", opacity: 0.75 }}>
        Choose a new password for your ProctorPulse account
      </p>
      <form onSubmit={handleSubmit}>
        <div style={{ marginBottom: "1.15rem" }}>
          <label
            htmlFor="password"
            style={{ fontSize: "0.95rem", fontWeight: 600, display: "block", marginBottom: "0.4rem" }}
          >
            Password
          </label>
          <PasswordInput
            id="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="new-password"
            placeholder="Enter Password"
          />
        </div>

        <div style={{ marginBottom: "1.35rem" }}>
          <label
            htmlFor="confirmpassword"
            style={{ fontSize: "0.95rem", fontWeight: 600, display: "block", marginBottom: "0.4rem" }}
          >
            Confirm Password
          </label>
          <PasswordInput
            id="confirmpassword"
            value={confirmpassword}
            onChange={(e) => setConfirmpassword(e.target.value)}
            autoComplete="new-password"
            placeholder="Re-enter Password"
          />
        </div>

        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "0.5rem" }}>
          <Button
            label={submitting ? "Submitting..." : "Reset Password"}
            type="submit"
            loading={submitting}
            disabled={submitting}
            style={{ flex: 1 }}
          />
          <Button
            label="Login"
            type="button"
            link
            onClick={() => navigate("/login")}
          />
        </div>
      </form>
    </AuthLayout>
  );
}

export default ResetPassword;
