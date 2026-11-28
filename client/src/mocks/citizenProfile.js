// Session-only preview until the citizen-profile API contract is available.
export const emptyCitizenProfile = {
  birthDate: "", gender: "", citizenship: "", municipality: "",
  maritalStatus: "", childrenCount: null, educationStatus: "",
  employmentStatus: "", hasVehicle: null, hasProperty: null,
};

export const profileSections = [
  { id: "personal", icon: "user", fields: [
    { id: "birthDate", type: "date" },
    { id: "gender", options: ["FEMALE", "MALE", "OTHER"] },
    { id: "citizenship", type: "text" },
    { id: "municipality", type: "text" },
  ] },
  { id: "family", icon: "family", fields: [
    { id: "maritalStatus", options: ["SINGLE", "MARRIED", "DIVORCED", "WIDOWED"] },
    { id: "childrenCount", type: "number" },
  ] },
  { id: "work", icon: "work", fields: [
    { id: "educationStatus", options: ["PUPIL", "STUDENT", "NOT_ENROLLED"] },
    { id: "employmentStatus", options: ["EMPLOYED", "UNEMPLOYED", "SELF_EMPLOYED", "RETIRED", "INACTIVE"] },
  ] },
  { id: "property", icon: "home", fields: [
    { id: "hasVehicle", type: "boolean" },
    { id: "hasProperty", type: "boolean" },
  ] },
];

export function isProvided(value) {
  return value !== null && value !== undefined && value !== "";
}

export function localDateString(date = new Date()) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

export function getAge(value, today = localDateString()) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value ?? "") || value > today) return null;
  const [year, month, day] = value.split("-").map(Number);
  const parsed = new Date(`${value}T00:00:00Z`);
  if (year < 1 || Number.isNaN(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== value) return null;
  const [y, m, d] = today.split("-").map(Number);
  return y - year - Number(m < month || (m === month && d < day));
}
