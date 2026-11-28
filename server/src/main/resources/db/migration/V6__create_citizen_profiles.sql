CREATE TABLE citizen_profiles
(
    id                                  BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    user_id                             BIGINT        NOT NULL,

    date_of_birth                       DATE          NOT NULL,
    biological_sex                      VARCHAR(16)   NOT NULL,
    citizenship                         VARCHAR(16)   NOT NULL,

    municipality_id                     BIGINT,
    marital_status                      VARCHAR(16),
    education_level                     VARCHAR(16),
    student_status                      VARCHAR(16),
    employment_status                   VARCHAR(16),
    registered_at_labour_office         BOOLEAN,
    health_insured                      BOOLEAN,
    disability_percentage               INTEGER,
    monthly_income_per_household_member NUMERIC(10, 2),
    owns_vehicle                        BOOLEAN,
    owns_real_estate                    BOOLEAN,
    has_housing_loan                    BOOLEAN,
    number_of_children                  INTEGER,

    created_at                          TIMESTAMPTZ   NOT NULL,
    updated_at                          TIMESTAMPTZ   NOT NULL,

    CONSTRAINT uq_citizen_profiles_user UNIQUE (user_id),
    CONSTRAINT fk_citizen_profiles_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE,
    CONSTRAINT ck_citizen_profiles_biological_sex CHECK (biological_sex IN ('MALE', 'FEMALE')),
    CONSTRAINT ck_citizen_profiles_citizenship CHECK (citizenship IN ('BULGARIAN', 'EU', 'NON_EU')),
    CONSTRAINT fk_citizen_profiles_municipality FOREIGN KEY (municipality_id) REFERENCES municipalities (id),
    CONSTRAINT ck_citizen_profiles_marital_status CHECK (marital_status IN ('SINGLE', 'MARRIED', 'COHABITING', 'DIVORCED', 'WIDOWED')),
    CONSTRAINT ck_citizen_profiles_education_level CHECK (education_level IN ('NONE', 'PRIMARY', 'BASIC', 'SECONDARY', 'BACHELOR', 'MASTER', 'DOCTORATE')),
    CONSTRAINT ck_citizen_profiles_student_status CHECK (student_status IN ('NONE', 'SCHOOL', 'UNIVERSITY')),
    CONSTRAINT ck_citizen_profiles_employment_status CHECK (employment_status IN ('EMPLOYED', 'SELF_EMPLOYED', 'UNEMPLOYED', 'RETIRED', 'NOT_WORKING')),
    CONSTRAINT ck_citizen_profiles_disability_percentage CHECK (disability_percentage BETWEEN 0 AND 100),
    CONSTRAINT ck_citizen_profiles_monthly_income CHECK (monthly_income_per_household_member >= 0),
    CONSTRAINT ck_citizen_profiles_number_of_children CHECK (number_of_children >= 0)
);

CREATE INDEX idx_citizen_profiles_municipality_id ON citizen_profiles (municipality_id);
