export const PROTECTED_FIELDS = ["dateOfBirth", "biologicalSex", "citizenship"];

export const ENUM_OPTIONS = {
  biologicalSex: ["FEMALE", "MALE"],
  citizenship: ["BULGARIAN", "EU", "NON_EU"],
  maritalStatus: ["SINGLE", "MARRIED", "COHABITING", "DIVORCED", "WIDOWED"],
  educationLevel: ["NONE", "PRIMARY", "BASIC", "SECONDARY", "BACHELOR", "MASTER", "DOCTORATE"],
  studentStatus: ["NONE", "SCHOOL", "UNIVERSITY"],
  employmentStatus: ["EMPLOYED", "SELF_EMPLOYED", "UNEMPLOYED", "RETIRED", "NOT_WORKING"],
};

export const PROFILE_SECTIONS = [
  { id: "place", fields: [{ id: "region", kind: "region" }] },
  { id: "family", fields: [{ id: "maritalStatus", kind: "enum" }, { id: "children", kind: "children" }, { id: "isSingleParent", kind: "boolean" }, { id: "expectingChild", kind: "boolean" }] },
  { id: "work", fields: [{ id: "employmentStatus", kind: "enum" }, { id: "registeredAtLabourOffice", kind: "boolean" }, { id: "monthlyIncome", kind: "money" }] },
  { id: "education", fields: [{ id: "educationLevel", kind: "enum" }, { id: "studentStatus", kind: "enum" }] },
  { id: "health", fields: [{ id: "healthInsured", kind: "boolean" }, { id: "disabilityPercentage", kind: "integer", max: 100 }] },
  { id: "documents", fields: [{ id: "identityCardExpiryDate", kind: "anyDate" }] },
];

export const EDITABLE_FIELDS = PROFILE_SECTIONS.flatMap((s) => s.fields.map((f) => f.id));
export const FIELD_KIND = Object.fromEntries(PROFILE_SECTIONS.flatMap((s) => s.fields.map((f) => [f.id, f])));

export const isKnown = (value) => value !== null && value !== undefined && value !== "";

const childRequest = ({ dateOfBirth = null, schoolGrade = null, disabilityPercentage = null }) => ({ dateOfBirth, schoolGrade, disabilityPercentage });

export function editableFromProfile(profile) {
  return Object.fromEntries(
    EDITABLE_FIELDS.map((id) => {
      if (id === "children") return [id, Array.isArray(profile?.children) ? profile.children.map(childRequest) : null];
      if (id === "monthlyIncome") return [id, profile?.monthlyIncome === null || profile?.monthlyIncome === undefined ? null : Number(profile.monthlyIncome)];
      return [id, profile?.[id] ?? null];
    })
  );
}

export function parseFieldInput(kind, raw) {
  if (raw === "" || raw === null || raw === undefined) return { value: null, error: null };
  if (kind === "integer") {
    return /^\d+$/.test(raw) ? { value: Number(raw), error: null } : { value: raw, error: "validation.wholeNumber" };
  }
  if (kind === "money") {
    const normalized = String(raw).replace(",", ".").trim();
    return /^\d{1,8}(\.\d{1,2})?$/.test(normalized) ? { value: Number(normalized), error: null } : { value: raw, error: "validation.money" };
  }
  return { value: raw, error: null };
}

export function missingProfileFields(fields = []) {
  const mapped = fields.map((field) => (field.startsWith("children") || field === "numberOfChildren" ? "children" : field));
  return [...new Set(mapped.filter((field) => EDITABLE_FIELDS.includes(field)))];
}
