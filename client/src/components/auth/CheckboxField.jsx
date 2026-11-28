import FieldError from "@/components/auth/FieldError";
import { fieldStyle } from "@/components/auth/fieldStyles";
import { theme } from "@/theme/theme";

export default function CheckboxField({ id, checked, onChange, error, children }) {
  const errorId = error ? `${id}-error` : undefined;

  return (
    <div style={fieldStyle}>
      <label
        htmlFor={id}
        style={{ display: "flex", alignItems: "flex-start", gap: theme.space.md, fontSize: theme.size.sm, cursor: "pointer" }}
      >
        <input
          id={id}
          name={id}
          type="checkbox"
          checked={checked}
          onChange={(e) => onChange(e.target.checked)}
          aria-invalid={error ? true : undefined}
          aria-describedby={errorId}
          style={{ width: "1.3rem", height: "1.3rem", margin: "0.1rem 0 0", flex: "none", accentColor: theme.primary }}
        />
        <span>{children}</span>
      </label>
      <FieldError id={errorId}>{error}</FieldError>
    </div>
  );
}
