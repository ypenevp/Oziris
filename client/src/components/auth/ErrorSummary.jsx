import { useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import Icon from "@/components/Icon";
import { theme } from "@/theme/theme";

export default function ErrorSummary({ items, focusKey }) {
  const { t } = useTranslation();
  const ref = useRef(null);

  useEffect(() => {
    if (focusKey) ref.current?.focus();
  }, [focusKey]);

  if (!items.length) return null;

  return (
    <div
      ref={ref}
      role="alert"
      tabIndex={-1}
      style={{
        display: "grid",
        gap: theme.space.xs,
        padding: `${theme.space.md} ${theme.space.lg}`,
        border: `1.5px solid ${theme.danger}`,
        borderRadius: theme.radius.sm,
        background: theme.dangerBg,
        color: theme.text,
      }}
    >
      <strong style={{ display: "flex", alignItems: "center", gap: theme.space.sm, color: theme.danger, fontWeight: theme.weight.semibold }}>
        <Icon name="alert" size="1.1em" />
        {t("auth.summaryTitle", { count: items.length })}
      </strong>
      <ul style={{ margin: 0, paddingLeft: "1.6rem" }}>
        {items.map(({ id, text }) => (
          <li key={id}>
            <a
              href={`#${id}`}
              onClick={(e) => {
                e.preventDefault();
                document.getElementById(id)?.focus();
              }}
              style={{ color: theme.danger }}
            >
              {text}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
