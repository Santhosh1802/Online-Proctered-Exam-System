import React, { useState } from "react";
import { InputText } from "primereact/inputtext";
import { Button } from "primereact/button";

export default function PasswordInput({
  id,
  name,
  value,
  onChange,
  placeholder = "Enter password",
  autoComplete,
  title,
  required,
  tooltip,
  tooltipOptions,
  style,
}) {
  const [showPassword, setShowPassword] = useState(false);

  return (
    <div
      className="p-inputgroup"
      style={{
        display: "flex",
        alignItems: "stretch",
        width: "100%",
        ...style,
      }}
    >
      <InputText
        id={id}
        name={name}
        type={showPassword ? "text" : "password"}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        autoComplete={autoComplete}
        title={title}
        required={required}
        tooltip={tooltip}
        tooltipOptions={tooltipOptions}
        style={{ flex: 1, width: "100%" }}
      />
      <Button
        type="button"
        icon={showPassword ? "pi pi-eye-slash" : "pi pi-eye"}
        severity="secondary"
        outlined
        onClick={() => setShowPassword((prev) => !prev)}
        aria-label={showPassword ? "Hide password" : "Show password"}
        title={showPassword ? "Hide password" : "Show password"}
      />
    </div>
  );
}
