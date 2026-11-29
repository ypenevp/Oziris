import { useState } from "react";
import { useTranslation } from "react-i18next";
import Notice from "@/components/auth/Notice";
import Button from "@/components/ui/Button";
import Pager from "@/components/ui/Pager";
import QueryState from "@/components/ui/QueryState";
import { useCollectionStatus, useDocument, useDocuments, useDownloadOriginal, useStartCollection } from "@/hooks/useAdmin";
import { theme } from "@/theme/theme";
import { listReset, mutedText } from "@/theme/ui";
import { apiErrorMessage } from "@/utils/apiErrors";
import { downloadBlob } from "@/utils/download";
import { isSafeExternalUrl } from "@/utils/safeUrl";

const box = { display: "grid", gap: theme.space.md, padding: theme.space.xl, border: `1px solid ${theme.border}`, borderRadius: theme.radius.sm };
const STATE_COLOR = { RUNNING: theme.primaryText, SUCCESS: theme.success, COMPLETED_WITH_ERRORS: theme.danger, IDLE: theme.textMuted };

function formatTime(value) {
  return value ? new Intl.DateTimeFormat("bg-BG", { dateStyle: "medium", timeStyle: "short", timeZone: "Europe/Sofia" }).format(new Date(value)) : "—";
}

function CollectionStatus() {
  const { t } = useTranslation();
  const status = useCollectionStatus();
  const start = useStartCollection();
  const s = status.data;
  const running = s?.state === "RUNNING";
  const counters = ["fetched", "changed", "processed", "generatedRules"];

  return (
    <section aria-labelledby="collection-title" style={box}>
      <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: theme.space.md }}>
        <h2 id="collection-title" style={{ margin: 0, fontSize: theme.size.xl }}>
          {t("admin.data.title")}
        </h2>
        <Button icon="refresh" loading={start.isPending} disabled={running} onClick={() => start.mutate()}>
          {running ? t("admin.data.running") : t("admin.data.start")}
        </Button>
      </div>
      <p style={mutedText}>{t("admin.data.lead")}</p>
      {start.isError && <Notice>{apiErrorMessage(start.error, t, { 409: "admin.data.alreadyRunning" })}</Notice>}
      <QueryState query={status}>
        {s && (
          <div role="status" aria-live="polite" style={{ display: "grid", gap: theme.space.md }}>
            <p style={{ margin: 0, fontWeight: theme.weight.semibold, color: STATE_COLOR[s.state] ?? theme.text }}>{t(`admin.data.states.${s.state}`)}</p>
            <p style={{ ...mutedText, margin: 0 }}>
              {t("admin.data.started")}: {formatTime(s.startedAt)} · {t("admin.data.finished")}: {formatTime(s.finishedAt)}
            </p>
            <dl style={{ margin: 0, display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(9rem, 100%), 1fr))", gap: theme.space.md }}>
              {counters.map((key) => (
                <div key={key} style={{ display: "grid", gap: theme.space.xs }}>
                  <dt style={mutedText}>{t(`admin.data.counters.${key}`)}</dt>
                  <dd style={{ margin: 0, fontSize: theme.size.xl, fontWeight: theme.weight.semibold }}>{s[key] ?? 0}</dd>
                </div>
              ))}
            </dl>
            {s.errors?.length > 0 && (
              <div>
                <p style={{ margin: 0, fontWeight: theme.weight.semibold, color: theme.danger }}>{t("admin.data.errors")}</p>
                <ul style={{ margin: 0, paddingLeft: "1.4rem", color: theme.danger }}>
                  {s.errors.map((e, i) => (
                    <li key={i}>{e}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </QueryState>
    </section>
  );
}

function DocumentText({ id }) {
  const { t } = useTranslation();
  const document = useDocument(id);
  return (
    <QueryState query={document}>
      {document.data && (
        <pre tabIndex={0} aria-label={t("admin.data.text")} style={{ margin: 0, maxHeight: "24rem", overflow: "auto", whiteSpace: "pre-wrap", overflowWrap: "anywhere", fontSize: theme.size.sm, padding: theme.space.md, background: theme.surfaceSunken, borderRadius: theme.radius.sm }}>
          {document.data.text}
        </pre>
      )}
    </QueryState>
  );
}

function DocumentRow({ doc }) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const original = useDownloadOriginal();
  const download = () => original.mutate(doc.id, { onSuccess: (blob) => downloadBlob(blob, `document-${doc.id}.bin`) });

  return (
    <li style={{ display: "grid", gap: theme.space.sm, padding: `${theme.space.lg} 0`, borderBottom: `1px solid ${theme.border}` }}>
      <div style={{ display: "flex", flexWrap: "wrap", gap: theme.space.sm, alignItems: "baseline", justifyContent: "space-between" }}>
        <span style={{ fontWeight: theme.weight.semibold, overflowWrap: "anywhere" }}>{doc.title || doc.sourceUrl}</span>
        <span style={{ ...mutedText, color: doc.status === "FAILED" ? theme.danger : theme.textMuted }}>
          {t(`admin.data.documentStates.${doc.status}`)} · v{doc.version}
          {doc.active ? "" : ` · ${t("admin.data.inactive")}`}
        </span>
      </div>
      <p style={{ ...mutedText, margin: 0 }}>
        {t(`admin.data.categories.${doc.category}`)} · {t("admin.data.checked")}: {formatTime(doc.lastCheckedAt)}
      </p>
      {doc.error && <p style={{ margin: 0, color: theme.danger }}>{doc.error}</p>}
      <div style={{ display: "flex", flexWrap: "wrap", gap: theme.space.sm }}>
        <Button size="sm" variant="secondary" icon={open ? "close" : "document"} aria-expanded={open} onClick={() => setOpen((v) => !v)}>
          {open ? t("admin.data.hideText") : t("admin.data.showText")}
        </Button>
        <Button size="sm" variant="quiet" icon="download" loading={original.isPending} onClick={download}>
          {t("admin.data.original")}
        </Button>
        {isSafeExternalUrl(doc.sourceUrl) && (
          <Button size="sm" variant="quiet" href={doc.sourceUrl} iconEnd="external">
            {t("admin.openSource")}
          </Button>
        )}
      </div>
      {original.isError && <Notice>{apiErrorMessage(original.error, t)}</Notice>}
      {open && <DocumentText id={doc.id} />}
    </li>
  );
}

export default function AdminDataPage() {
  const { t } = useTranslation();
  const [page, setPage] = useState(0);
  const documents = useDocuments(page);
  const items = documents.data?.content ?? [];

  return (
    <div style={{ display: "grid", gap: theme.space.xxl }}>
      <CollectionStatus />
      <section aria-labelledby="documents-title" style={{ display: "grid", gap: theme.space.md }}>
        <h2 id="documents-title" style={{ margin: 0, fontSize: theme.size.xl }}>
          {t("admin.data.documents")}
        </h2>
        <QueryState query={documents} isEmpty={items.length === 0} empty={t("admin.data.noDocuments")}>
          <ul style={listReset}>
            {items.map((doc) => (
              <DocumentRow key={doc.id} doc={doc} />
            ))}
          </ul>
        </QueryState>
        <Pager page={page} totalPages={documents.data?.totalPages ?? documents.data?.page?.totalPages} onChange={setPage} />
      </section>
    </div>
  );
}
