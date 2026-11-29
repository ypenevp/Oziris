const newborn = (date) => ({ dateOfBirth: date, schoolGrade: null, disabilityPercentage: null });

export const LIFE_EVENTS = [
  { id: "START_JOB", icon: "work", changes: () => ({ employmentStatus: "EMPLOYED", registeredAtLabourOffice: false }) },
  { id: "SELF_EMPLOYED", icon: "work", changes: () => ({ employmentStatus: "SELF_EMPLOYED", registeredAtLabourOffice: false }) },
  { id: "LOSE_JOB", icon: "work", changes: () => ({ employmentStatus: "UNEMPLOYED" }) },
  { id: "RETIRE", icon: "clock", changes: () => ({ employmentStatus: "RETIRED", registeredAtLabourOffice: false }) },
  { id: "START_UNIVERSITY", icon: "education", changes: () => ({ studentStatus: "UNIVERSITY" }) },
  { id: "MARRY", icon: "family", changes: () => ({ maritalStatus: "MARRIED", isSingleParent: false }) },
  { id: "EXPECT_CHILD", icon: "family", changes: () => ({ expectingChild: true }) },
  { id: "HAVE_CHILD", icon: "family", needsDate: true, changes: (profile, date) => ({ children: [...(profile.children ?? []), newborn(date)], expectingChild: false }) },
];

export const findLifeEvent = (id) => LIFE_EVENTS.find((event) => event.id === id) ?? null;
