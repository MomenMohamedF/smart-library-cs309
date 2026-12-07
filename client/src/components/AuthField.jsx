import { useState } from "react";
import { Icon } from "./LibraryArtwork";

export function AuthField({
  prefix,
  label,
  name,
  icon,
  error,
  hint,
  trailing,
  ...inputProps
}) {
  const messageId = `${name}-message`;
  return (
    <div className={`${prefix}-field`}>
      <label htmlFor={name}>{label}</label>
      <div
        className={
          error ? `${prefix}-control ${prefix}-control-invalid` : `${prefix}-control`
        }
      >
        <Icon name={icon} className={`${prefix}-icon`} />
        <input
          id={name}
          name={name}
          aria-invalid={error ? "true" : "false"}
          aria-describedby={error || hint ? messageId : undefined}
          {...inputProps}
        />
        {trailing}
      </div>
      {error ? (
        <p id={messageId} className={`${prefix}-message ${prefix}-message-error`}>
          {error}
        </p>
      ) : (
        hint && (
          <p id={messageId} className={`${prefix}-message`}>
            {hint}
          </p>
        )
      )}
    </div>
  );
}

export function AuthPasswordField({ prefix, autoComplete = "new-password", ...props }) {
  const [visible, setVisible] = useState(false);
  return (
    <AuthField
      {...props}
      prefix={prefix}
      icon="lock"
      type={visible ? "text" : "password"}
      autoComplete={autoComplete}
      trailing={
        <button
          type="button"
          className={`${prefix}-toggle`}
          onClick={() => setVisible((v) => !v)}
          aria-label={visible ? "Hide password" : "Show password"}
        >
          <Icon name={visible ? "eyeOff" : "eye"} className={`${prefix}-icon`} />
        </button>
      }
    />
  );
}
