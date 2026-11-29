import { useState } from "react";
import { useTranslation } from "react-i18next";
import Notice from "@/components/auth/Notice";
import Button from "@/components/ui/Button";
import Pager from "@/components/ui/Pager";
import QueryState from "@/components/ui/QueryState";
import { useCorrectProtectedFields, useDeactivateUser, useUsers } from "@/hooks/useAdmin";
import { useProfile } from "@/hooks/useProfile";
import { theme } from "@/theme/theme";
import { controlStyle, listReset, mutedText } from "@/theme/ui";
import { apiErrorMessage, serverFieldErrors } from "@/utils/apiErrors";
import { todayIso } from "@/utils/dates";
import { ENUM_OPTIONS } from "@/utils/profileFields";

const field = { display: "grid", gap: theme.space.xs, minWidth: 0 };

function ProtectedFieldsForm({ user, onDone }) {
  const { t } = useTranslation();
  const correct = useCorrectProtectedFields();
  const [values, setValues] = useState({ dateOfBirth: "", biologicalSex: "", citizenship: "" });
  const [errors, setErrors] = useState({});
  const set = (key) => (e) => {
    setValues((v) => ({ ...v, [key]: e.target.value }));
    setErrors((x) => ({ ...x, [key]: null }));
  };
  const server = serverFieldErrors(correct.error);
  const shown = (key) => errors[key] ?? (server[key] ? t(server[key]) : null);

  const submit = (e) => {
    e.preventDefault();
    const next = {};
    if (!values.dateOfBirth || values.dateOfBirth >= todayIso() || values.dateOfBirth < "1900-01-01") next.dateOfBirth = t("questions.dateInvalid");
    if (!values.biologicalSex) next.biologicalSex = t("questions.chooseOne");
    if (!values.citizenship) next.citizenship = t("questions.chooseOne");
    setErrors(next);
    if (Object.keys(next).length) return;
    correct.mutate({ id: user.id, ...values }, { onSuccess: onDone });
  };

  const prefix = `pf-${user.id}`;
  return (
    <form noValidate onSubmit={submit} style={{ display: "grid", gap: theme.space.md, padding: theme.space.lg, border: `1px solid ${theme.border}`, borderRadius: theme.radius.sm }}>
      <p style={{ margin: 0, fontWeight: theme.weight.semibold }}>{t("admin.users.protectedTitle")}</p>
      <p style={{ ...mutedText, margin: 0 }}>{t("admin.users.protectedLead")}</p>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(12rem, 100%), 1fr))", gap: theme.space.md }}>
        <div style={field}>
          <label htmlFor={`${prefix}-dob`}>{t("fields.dateOfBirth")}</label>
          <input id={`${prefix}-dob`} type="date" max={todayIso()} min="1900-01-01" value={values.dateOfBirth} onChange={set("dateOfBirth")} aria-invalid={shown("dateOfBirth") ? true : undefined} style={controlStyle} />
          {shown("dateOfBirth") && <span role="alert" style={{ color: theme.danger, fontSize: theme.size.sm }}>{shown("dateOfBirth")}</span>}
        </div>
        {["biologicalSex", "citizenship"].map((key) => (
          <div key={key} style={field}>
            <label htmlFor={`${prefix}-${key}`}>{t(`fields.${key}`)}</label>
            <select id={`${prefix}-${key}`} value={values[key]} onChange={set(key)} aria-invalid={shown(key) ? true : undefined} style={controlStyle}>
              <option value="">{t("questions.chooseOne")}</option>
              {ENUM_OPTIONS[key].map((v) => (
                <option key={v} value={v}>
                  {t(`enums.${key}.${v}`)}
                </option>
              ))}
            </select>
            {shown(key) && <span role="alert" style={{ color: theme.danger, fontSize: theme.size.sm }}>{shown(key)}</span>}
          </div>
        ))}
      </div>
      {correct.isError && !Object.keys(server).length && <Notice>{apiErrorMessage(correct.error, t, { 404: "admin.users.noProfile" })}</Notice>}
      <div style={{ display: "flex", flexWrap: "wrap", gap: theme.space.sm }}>
        <Button type="submit" icon="check" loading={correct.isPending}>
          {t("admin.users.saveProtected")}
        </Button>
        <Button variant="quiet" onClick={onDone} disabled={correct.isPending}>
          {t("common.cancel")}
        </Button>
      </div>
    </form>
  );
}

function UserRow({ user, isSelf }) {
  const { t } = useTranslation();
  const deactivate = useDeactivateUser();
  const [confirming, setConfirming] = useState(false);
  const [editing, setEditing] = useState(false);
  const [saved, setSaved] = useState(false);

  return (
    <li style={{ display: "grid", gap: theme.space.md, padding: `${theme.space.lg} 0`, borderBottom: `1px solid ${theme.border}` }}>
      <div style={{ display: "flex", flexWrap: "wrap", alignItems: "baseline", justifyContent: "space-between", gap: theme.space.sm }}>
        <span style={{ fontWeight: theme.weight.semibold }}>
          {user.firstName} {user.lastName} <span style={{ ...mutedText, fontWeight: theme.weight.regular }}>#{user.id}</span>
        </span>
        <span style={{ fontWeight: theme.weight.semibold, color: user.active ? theme.success : theme.danger }}>{user.active ? t("admin.users.active") : t("admin.users.inactive")}</span>
      </div>
      <span style={{ ...mutedText, overflowWrap: "anywhere" }}>{user.email}</span>
      {saved && !editing && <Notice variant="success">{t("admin.users.protectedSaved")}</Notice>}
      {editing ? (
        <ProtectedFieldsForm
          user={user}
          onDone={(result) => {
            setEditing(false);
            setSaved(Boolean(result?.id));
          }}
        />
      ) : (
        <div style={{ display: "flex", flexWrap: "wrap", gap: theme.space.sm }}>
          <Button size="sm" variant="secondary" icon="pencil" onClick={() => { setSaved(false); setEditing(true); }}>
            {t("admin.users.editProtected")}
          </Button>
          {user.active && !isSelf && !confirming && (
            <Button size="sm" variant="dangerQuiet" icon="lock" onClick={() => setConfirming(true)}>
              {t("admin.users.deactivate")}
            </Button>
          )}
          {confirming && (
            <>
              <Button size="sm" variant="danger" loading={deactivate.isPending} onClick={() => deactivate.mutate(user.id, { onSuccess: () => setConfirming(false) })}>
                {t("admin.users.confirmDeactivate")}
              </Button>
              <Button size="sm" variant="quiet" disabled={deactivate.isPending} onClick={() => setConfirming(false)}>
                {t("common.cancel")}
              </Button>
            </>
          )}
        </div>
      )}
      {deactivate.isError && <Notice>{apiErrorMessage(deactivate.error, t)}</Notice>}
    </li>
  );
}

export default function AdminUsersPage() {
  const { t } = useTranslation();
  const [page, setPage] = useState(0);
  const users = useUsers(page);
  const me = useProfile();
  const items = users.data?.content ?? [];

  return (
    <section aria-labelledby="users-title" style={{ display: "grid", gap: theme.space.md }}>
      <h2 id="users-title" style={{ margin: 0, fontSize: theme.size.xl }}>
        {t("admin.users.title")}
      </h2>
      <QueryState query={users} isEmpty={items.length === 0} empty={t("admin.users.empty")}>
        <ul style={listReset}>
          {items.map((user) => (
            <UserRow key={user.id} user={user} isSelf={user.id === me.data?.id} />
          ))}
        </ul>
      </QueryState>
      <Pager page={page} totalPages={users.data?.totalPages ?? users.data?.page?.totalPages} onChange={setPage} />
    </section>
  );
}
