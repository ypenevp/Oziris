import { useTranslation } from "react-i18next";
import { theme } from "@/theme/theme";

const formatTime = (seconds) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;

export default function ResendCode({ secondsLeft, pending, onResend }) {
  const { t } = useTranslation();
  const waiting = secondsLeft > 0;
  const disabled = waiting || pending;

  return (
    <p style={{ margin: `${theme.space.xl} 0 0`, textAlign: "center", fontSize: theme.size.sm, color: theme.textMuted }}>
      {t("auth.resend.prompt")}{" "}
      <button
        type="button"
        onClick={onResend}
        disabled={disabled}
        aria-live="polite"
        className="oz-text-btn"
        style={{
          padding: 0,
          border: 0,
          background: "none",
          font: "inherit",
          fontWeight: disabled ? theme.weight.medium : theme.weight.semibold,
          color: disabled ? theme.textMuted : theme.primaryText,
          textDecorationLine: disabled ? "none" : "underline",
          textUnderlineOffset: "0.2em",
          cursor: disabled ? "default" : "pointer",
        }}
      >
        {pending ? t("auth.resend.sending") : waiting ? t("auth.resend.wait", { time: formatTime(secondsLeft) }) : t("auth.resend.action")}
      </button>
    </p>
  );
}
