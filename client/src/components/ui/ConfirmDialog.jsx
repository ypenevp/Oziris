import { useEffect, useId, useRef } from "react";
import Button from "@/components/ui/Button";
import { theme } from "@/theme/theme";

const dialogStyle = {
  width: "min(30rem, calc(100% - 2rem))",
  padding: 0,
  border: `1px solid ${theme.borderStrong}`,
  borderRadius: theme.radius.sm,
  background: theme.surface,
  color: theme.text,
  overscrollBehavior: "contain",
};

export default function ConfirmDialog({ open, title, children, confirmLabel, cancelLabel, onConfirm, onCancel }) {
  const ref = useRef(null);
  const titleId = useId();
  const bodyId = useId();

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  const cancel = (event) => {
    event.preventDefault();
    onCancel();
  };

  return (
    <dialog
      ref={ref}
      className="oz-dialog"
      aria-labelledby={titleId}
      aria-describedby={bodyId}
      onCancel={cancel}
      onClick={(event) => event.target === ref.current && onCancel()}
      style={dialogStyle}
    >
      <div style={{ display: "grid", gap: theme.space.lg, padding: theme.space.xl }}>
        <h2 id={titleId} style={{ margin: 0, fontSize: theme.size.lg, fontWeight: theme.weight.semibold, lineHeight: theme.lineHeight.tight }}>{title}</h2>
        <div id={bodyId} style={{ fontSize: theme.size.md, lineHeight: theme.lineHeight.normal }}>{children}</div>
        <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "flex-end", gap: theme.space.sm }}>
          <Button variant="quiet" onClick={onCancel}>{cancelLabel}</Button>
          <Button icon="check" onClick={onConfirm} autoFocus>{confirmLabel}</Button>
        </div>
      </div>
    </dialog>
  );
}
