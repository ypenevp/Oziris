import { useState } from "react";
import FieldError from "@/components/auth/FieldError";
import { fieldStyle, labelStyle } from "@/components/auth/fieldStyles";
import { theme } from "@/theme/theme";
import { CODE_LENGTH } from "@/utils/validation";

export default function CodeInput({ id, label, value, onChange, error, autoFocus }) {
  const [focused, setFocused] = useState(false);
  const errorId = error ? `${id}-error` : undefined;
  const activeIndex = Math.min(value.length, CODE_LENGTH - 1);

  return (
    <div style={fieldStyle}>
      <label htmlFor={id} style={labelStyle}>
        {label}
      </label>
      <div style={{ position: "relative" }}>
        <div
          aria-hidden="true"
          style={{ display: "grid", gridTemplateColumns: `repeat(${CODE_LENGTH}, minmax(0, 1fr))`, gap: theme.space.sm }}
        >
          {Array.from({ length: CODE_LENGTH }, (_, i) => {
            const isActive = focused && i === activeIndex;
            return (
              <span
                key={i}
                style={{
                  display: "grid",
                  placeItems: "center",
                  height: "3.5rem",
                  border: `1.5px solid ${error ? theme.danger : isActive ? theme.focus : theme.borderStrong}`,
                  borderRadius: theme.radius.sm,
                  background: value[i] ? theme.surfaceSunken : theme.surface,
                  boxShadow: isActive ? `0 0 0 2px ${theme.focus}` : "none",
                  fontSize: theme.size.xl,
                  fontWeight: theme.weight.semibold,
                  fontVariantNumeric: "tabular-nums",
                  color: theme.text,
                }}
              >
                {value[i] ?? ""}
              </span>
            );
          })}
        </div>
        <input
          id={id}
          name={id}
          value={value}
          onChange={(e) => onChange(e.target.value.replace(/\D/g, "").slice(0, CODE_LENGTH))}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          inputMode="numeric"
          autoComplete="one-time-code"
          spellCheck={false}
          maxLength={CODE_LENGTH}
          pattern={`[0-9]{${CODE_LENGTH}}`}
          autoFocus={autoFocus}
          aria-invalid={error ? true : undefined}
          aria-describedby={errorId}
          style={{
            position: "absolute",
            inset: 0,
            width: "100%",
            opacity: 0,
            fontSize: "16px",
            cursor: "text",
            outline: "none",
          }}
        />
      </div>
      <FieldError id={errorId}>{error}</FieldError>
    </div>
  );
}
