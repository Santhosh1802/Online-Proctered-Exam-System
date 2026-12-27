import React, { useState } from "react";
import { InputText } from "primereact/inputtext";
import { Button } from "primereact/button";
import PasswordInput from "../components/PasswordInput";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { setLogin, setStoreEmail, setUserType } from "../store/userSlice";
import { API_ENDPOINTS } from "../utils/Api";
import AuthLayout from "../components/AuthLayout";

function Login({ toast, isDarkTheme }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      toast.current.show({
        severity: "warn",
        summary: "Warning",
        detail: "Please enter both email and password",
      });
      return;
    }
    setSubmitting(true);
    try {
      const res = await axios.post(
        API_ENDPOINTS.LOGIN,
        {
          email: email.trim(),
          password: password,
        },
        { withCredentials: true }
      );
      if (res.data.error === "") {
        toast.current.show({
          severity: "success",
          summary: "Success",
          detail: `${res.data.message}`,
        });
        dispatch(setUserType(res.data.usertype));
        dispatch(setLogin(true));
        dispatch(setStoreEmail(res.data.email_id));
        switch (res.data.usertype) {
          case "student":
            navigate("/studentdashboard");
            break;
          case "admin":
            navigate("/admindashboard");
            break;
          case "teacher":
            navigate("/teacherdashboard");
            break;
          default:
            navigate("/");
        }
      } else {
        toast.current.show({
          severity: "error",
          summary: "Error",
          detail: `${res.data.error}`,
        });
      }
    } catch (err) {
      console.error(err);
      toast.current.show({
        severity: "error",
        summary: "Error",
        detail:
          err?.response?.data?.error ||
          "Unable to connect to the server. Please try again.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout isDarkTheme={isDarkTheme}>
      <h1 style={{ textAlign: "center", marginTop: 0, marginBottom: "0.35rem" }}>
        Sign In
      </h1>
      <p style={{ textAlign: "center", marginTop: 0, marginBottom: "1.75rem", opacity: 0.75 }}>
        Access your ProctorPulse assessment portal
      </p>
      <form onSubmit={handleSubmit}>
        <div style={{ marginBottom: "1.15rem" }}>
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
            style={{ width: "100%" }}
            placeholder="Enter Email"
            title="User Email"
          />
        </div>

        <div style={{ marginBottom: "1.35rem" }}>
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
            autoComplete="current-password"
            placeholder="Enter Password"
            title="User Password"
          />
        </div>

        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "0.5rem" }}>
          <Button
            label={submitting ? "Logging in..." : "Login"}
            type="submit"
            loading={submitting}
            disabled={submitting}
            style={{ flex: 1 }}
          />
          <Button
            label="Forgot password?"
            link
            type="button"
            onClick={() => navigate("/forgotpassword")}
          />
        </div>

        <div style={{ marginTop: "1rem", display: "flex", gap: "0.5rem" }}>
          <Button
            label="Demo Accounts"
            icon="pi pi-users"
            severity="secondary"
            outlined
            type="button"
            onClick={() => navigate("/demo")}
            style={{ flex: 1 }}
          />
          <Button
            label="Home"
            icon="pi pi-home"
            severity="secondary"
            text
            type="button"
            onClick={() => navigate("/")}
          />
        </div>
      </form>
    </AuthLayout>
  );
}

export default Login;
