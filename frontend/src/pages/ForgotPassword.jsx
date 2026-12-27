import React, { useState } from "react";
import { InputText } from "primereact/inputtext";
import { Button } from "primereact/button";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { API_ENDPOINTS } from "../utils/Api";
import AuthLayout from "../components/AuthLayout";

function ForgotPassword({ toast, isDarkTheme }) {
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (email.trim() === "") {
      toast.current.show({
        severity: "warn",
        summary: "Warning",
        detail: "Email Required",
      });
      return;
    }
    setSubmitting(true);
    try {
      const res = await axios.post(API_ENDPOINTS.FORGOT_PASSWORD, {
        email: email.trim(),
      });
      if (res.data.message === "") {
        toast.current.show({
          severity: "error",
          summary: "Error",
          detail: `${res.data.error}`,
        });
        return;
      }
      if (res.data.error === "") {
        toast.current.show({
          severity: "success",
          summary: "Success",
          detail: `${res.data.message}`,
        });
        return;
      }
    } catch (error) {
      console.log(error);
      toast.current.show({
        severity: "error",
        summary: "Error",
        detail: error?.response?.data?.error || "Failed to send reset email.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout isDarkTheme={isDarkTheme}>
      <h1 style={{ textAlign: "center", marginTop: 0, marginBottom: "0.35rem" }}>
        Forgot Password
      </h1>
      <p style={{ textAlign: "center", marginTop: 0, marginBottom: "1.75rem", opacity: 0.75 }}>
        Enter your account email to receive a reset link
      </p>
      <form onSubmit={handleSubmit}>
        <div style={{ marginBottom: "1.35rem" }}>
          <label
            htmlFor="email"
            style={{ fontSize: "0.95rem", fontWeight: 600, display: "block", marginBottom: "0.4rem" }}
          >
            Email
          </label>
          <InputText
            id="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Enter Email"
            style={{ width: "100%" }}
          />
        </div>

        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "0.5rem" }}>
          <Button
            label={submitting ? "Sending..." : "Send Reset Link"}
            type="submit"
            loading={submitting}
            disabled={submitting}
            style={{ flex: 1 }}
          />
          <Button
            label="Back to login"
            type="button"
            link
            onClick={() => navigate("/login")}
          />
        </div>
      </form>
    </AuthLayout>
  );
}

export default ForgotPassword;
