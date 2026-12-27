import React, { useEffect, useState } from "react";
import AdminNavBar from "../components/AdminNavBar";
import { InputText } from "primereact/inputtext";
import { useSelector } from "react-redux";
import { Button } from "primereact/button";
import { Image } from "primereact/image";
import { FileUpload } from "primereact/fileupload";
import { Dialog } from "primereact/dialog";
import { profileString } from "../utils/profileString";
import axios from "axios";
import { API_ENDPOINTS } from "../utils/Api";
import PasswordInput from "../components/PasswordInput";

export default function AdminProfile({ toast }) {
  const [profile, setProfile] = useState(profileString);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [isDialogVisible, setIsDialogVisible] = useState(false);
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const userEmail = useSelector((state) => state.user.email);

  useEffect(() => {
    if (userEmail) {
      axios
        .get(API_ENDPOINTS.GET_ADMIN_DATA, {
          params: { email: userEmail },
          withCredentials: true,
        })
        .then((res) => {
          if (res.data.error === "") {
            setName(res.data.data.name);
            setPhone(res.data.data.phone);
            setProfile(res.data.data.profile);
          }
        })
        .catch((error) => {
          console.log(error);
        });
    } else {
      console.log("Error Call");
    }
  }, [userEmail]);

  const handleFileUpload = (e) => {
    const file = e.files[0];
    const reader = new FileReader();

    reader.onloadend = () => {
      setProfile(`${reader.result.split(",")[1]}`);
    };
    if (file) {
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (name === "" || phone === "" || userEmail === "") {
      toast.current.show({
        severity: "error",
        summary: "Error",
        detail: "All Fields are required",
      });
      return;
    }
    try {
      const res = await axios.post(
        API_ENDPOINTS.UPDATE_ADMIN_DATA,
        {
          email: userEmail,
          name: name,
          phone: phone,
          profile: profile,
        },
        { withCredentials: true }
      );
      if (res.data.error === "") {
        toast.current.show({
          severity: "success",
          summary: "Success",
          detail: "Profile Updated",
        });
      } else {
        toast.current.show({
          severity: "error",
          summary: "Error",
          detail: res.data.error,
        });
      }
    } catch (error) {
      console.log(error);
    }
  };

  const handlePasswordReset = async () => {
    if (oldPassword === "" || newPassword === "" || confirmPassword === "") {
      toast.current.show({
        severity: "error",
        summary: "Error",
        detail: "All password fields are required",
      });
      return;
    }

    if (newPassword !== confirmPassword) {
      toast.current.show({
        severity: "error",
        summary: "Error",
        detail: "New passwords do not match",
      });
      return;
    }

    try {
      const res = await axios.post(
        API_ENDPOINTS.RESET_PASSWORD,
        {
          email: userEmail,
          oldPassword,
          newPassword,
        },
        { withCredentials: true }
      );

      if (res.data.error === "") {
        toast.current.show({
          severity: "success",
          summary: "Success",
          detail: "Password Updated Successfully",
        });
        setOldPassword("");
        setNewPassword("");
        setConfirmPassword("");
        setIsDialogVisible(false);
      } else {
        toast.current.show({
          severity: "error",
          summary: "Error",
          detail: res.data.error,
        });
      }
    } catch (error) {
      toast.current.show({
        severity: "error",
        summary: "Error",
        detail: "Failed to update password",
      });
      console.error(error);
    }
  };

  return (
    <div
      style={{ display: "flex", flexDirection: "column", alignItems: "center" }}
    >
      <AdminNavBar />
      <div style={{ marginTop: "10vh" }}>
        <h1 style={{ marginLeft: "1.2em" }}>Admin Profile</h1>
        <form onSubmit={handleSubmit}>
          <Image
            src={`data:image/jpeg;base64,${profile}`}
            alt=""
            preview
            style={{
              border: "px solid black",
              zIndex: "0",
              marginLeft: "3em",
            }}
            width="200px"
            height="200px"
          />

          <FileUpload
            accept="image/*"
            mode="basic"
            chooseLabel="Upload Profile Image"
            onSelect={handleFileUpload}
            style={{ width: "200px", marginLeft: "3em" }}
          />

          <label htmlFor="name">Name</label>
          <br />
          <InputText
            id="name"
            value={name}
            placeholder="Enter your name"
            keyfilter={"alpha"}
            onChange={(e) => setName(e.target.value)}
            required
            style={{ width: "20em" }}
          />
          <br />
          <br />

          <label htmlFor="email">Email</label>
          <br />
          <InputText
            id="email"
            value={userEmail}
            required
            style={{ width: "20em" }}
            readOnly
          />
          <br />
          <br />

          <label htmlFor="phone">Phone</label>
          <br />
          <InputText
            id="phone"
            value={phone}
            required
            style={{ width: "20em" }}
            placeholder="Enter your phone number"
            keyfilter={"pnum"}
            onChange={(e) => setPhone(e.target.value)}
          />
          <br />
          <br />

          <Button
            label="Update Profile"
            type="submit"
            style={{ width: "20em" }}
          />
        </form>

        <Button
          label="Reset Password"
          severity="secondary"
          style={{ width: "20em", marginTop: "1em", marginBottom: "2em" }}
          onClick={() => setIsDialogVisible(true)}
        />
      </div>

      <Dialog
        header="Reset Password"
        visible={isDialogVisible}
        onHide={() => setIsDialogVisible(false)}
      >
        <label htmlFor="oldPassword">Old Password</label>
        <PasswordInput
          id="oldPassword"
          value={oldPassword}
          placeholder="Enter old password"
          onChange={(e) => setOldPassword(e.target.value)}
          autoComplete="current-password"
        />
        <br />

        <label htmlFor="newPassword">New Password</label>
        <PasswordInput
          id="newPassword"
          value={newPassword}
          placeholder="Enter new password"
          onChange={(e) => setNewPassword(e.target.value)}
          autoComplete="new-password"
        />
        <br />

        <label htmlFor="confirmPassword">Confirm Password</label>
        <PasswordInput
          id="confirmPassword"
          value={confirmPassword}
          placeholder="Confirm new password"
          onChange={(e) => setConfirmPassword(e.target.value)}
          autoComplete="new-password"
        />
        <br />
        <br />

        <Button
          label="Update Password"
          className="p-button-success"
          onClick={handlePasswordReset}
          style={{ width: "100%" }}
        />
      </Dialog>
    </div>
  );
}
