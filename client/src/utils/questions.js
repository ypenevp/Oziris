import { ENUM_OPTIONS, FIELD_KIND } from "@/utils/profileFields";

export const BASIC_QUESTIONS = [
  { id: "dateOfBirth", kind: "date" },
  { id: "biologicalSex", kind: "enum" },
  { id: "citizenship", kind: "enum" },
];

const notWorking = (v) => v.employmentStatus === null || v.employmentStatus === undefined || ["UNEMPLOYED", "NOT_WORKING"].includes(v.employmentStatus);
const hasChildren = (v) => Array.isArray(v.children) && v.children.length > 0;

export const PROFILE_QUESTIONS = [
  { ...FIELD_KIND.region },
  { ...FIELD_KIND.maritalStatus },
  { ...FIELD_KIND.children },
  { ...FIELD_KIND.isSingleParent, when: (v) => hasChildren(v) && v.maritalStatus !== "MARRIED" },
  { ...FIELD_KIND.expectingChild },
  { ...FIELD_KIND.employmentStatus },
  { ...FIELD_KIND.registeredAtLabourOffice, when: notWorking },
  { ...FIELD_KIND.monthlyIncome },
  { ...FIELD_KIND.educationLevel },
  { ...FIELD_KIND.studentStatus },
  { ...FIELD_KIND.healthInsured },
  { ...FIELD_KIND.identityCardExpiryDate },
  { ...FIELD_KIND.disabilityPercentage },
];

export function optionsFor(question, t) {
  if (question.kind === "boolean") {
    return [
      { value: true, label: t("common.yes") },
      { value: false, label: t("common.no") },
    ];
  }
  return ENUM_OPTIONS[question.id].map((v) => ({ value: v, label: t(`enums.${question.id}.${v}`) }));
}

export const askable = (questions, values) => questions.filter((q) => !q.when || q.when(values));
