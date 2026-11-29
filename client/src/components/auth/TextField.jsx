import { useState } from "react";
import { useTranslation } from "react-i18next";
import Icon from "@/components/Icon";
import FieldError from "@/components/auth/FieldError";
import { fieldStyle, labelStyle } from "@/components/auth/fieldStyles";
import { theme } from "@/theme/theme";

export default function TextField({ id, label, type = "text", icon, hint, error, value, onChange, ...inputProps }) {
  const { t } = useTranslation();
  const [focused, setFocused] = useState(false);
  const [revealed, setRevealed] = useState(false);

  const isPassword = type === "password";
  const hintId = hint ? `${id}-hint` : undefined;
  const errorId = error ? `${id}-error` : undefined;
  const describedBy = [hintId, errorId].filter(Boolean).join(" ") || undefined;

  return (
    <div style={fieldStyle}>
      <label htmlFor={id} style={labelStyle}>
        {label}
      </label>
      {hint && (
        <p id={hintId} style={{ margin: 0, fontSize: theme.size.sm, color: theme.textMuted }}>
          {hint}
        </p>
      )}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: theme.space.md,
          minHeight: "3.5rem",
          paddingInline: theme.space.md,
          background: theme.surface,
          border: `1.5px solid ${error ? theme.danger : focused ? theme.focus : theme.borderStrong}`,
          borderRadius: theme.radius.sm,
          boxShadow: focused ? `0 0 0 2px ${theme.focus}` : "none",
        }}
      >
        {icon && (
          <span style={{ color: theme.textMuted }}>
            <Icon name={icon} />
          </span>
        )}
        <input
          id={id}
          name={id}
          type={isPassword && revealed ? "text" : type}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          spellCheck={type === "email" || isPassword ? false : undefined}
          autoCapitalize={type === "email" || isPassword ? "off" : undefined}
          {...inputProps}
          style={{
            flex: "1 1 0",
            width: 0,
            minWidth: 0,
            height: "3.4rem",
            border: 0,
            outline: "none",
            background: "transparent",
            color: theme.text,
            font: "inherit",
            fontSize: theme.size.md,
          }}
        />
        {isPassword && (
          <button
            type="button"
            onClick={() => setRevealed((v) => !v)}
            aria-label={revealed ? t("auth.fields.hidePassword") : t("auth.fields.showPassword")}
            aria-pressed={revealed}
            aria-controls={id}
            style={{
              display: "grid",
              placeItems: "center",
              width: "2.75rem",
              height: "2.75rem",
              marginRight: `calc(${theme.space.md} * -0.5)`,
              border: 0,
              borderRadius: theme.radius.sm,
              background: "transparent",
              color: theme.textMuted,
            }}
          >
            <Icon name={revealed ? "eyeOff" : "eye"} />
          </button>
        )}
      </div>
      <FieldError id={errorId}>{error}</FieldError>
    </div>
  );
}
