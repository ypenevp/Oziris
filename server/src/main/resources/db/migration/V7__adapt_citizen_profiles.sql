ALTER TABLE citizen_profiles ADD COLUMN region VARCHAR(100),
    ADD COLUMN monthly_income NUMERIC(10,2) CHECK (monthly_income >= 0),
    ADD COLUMN is_single_parent BOOLEAN,
    ADD COLUMN expecting_child BOOLEAN,
    ADD COLUMN identity_card_expiry_date DATE,
    ADD COLUMN children_known BOOLEAN NOT NULL DEFAULT FALSE;

UPDATE citizen_profiles p SET region = m.oblast FROM municipalities m WHERE p.municipality_id = m.id;
UPDATE citizen_profiles SET children_known = TRUE WHERE number_of_children IS NOT NULL;

CREATE TABLE citizen_children (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    profile_id BIGINT NOT NULL REFERENCES citizen_profiles(id) ON DELETE CASCADE,
    date_of_birth DATE,
    school_grade INTEGER CHECK (school_grade BETWEEN 0 AND 12),
    disability_percentage INTEGER CHECK (disability_percentage BETWEEN 0 AND 100)
);
CREATE INDEX idx_citizen_children_profile ON citizen_children(profile_id);

-- Preserve the old count without inventing birth dates or school grades.
INSERT INTO citizen_children (profile_id)
SELECT p.id FROM citizen_profiles p CROSS JOIN LATERAL generate_series(1, p.number_of_children) n
WHERE p.number_of_children IS NOT NULL;

-- Historical fields are retained; household income must NEVER become personal income.
