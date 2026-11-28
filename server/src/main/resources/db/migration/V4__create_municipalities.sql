CREATE TABLE municipalities
(
    id     BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    code   VARCHAR(5)   NOT NULL,
    name   VARCHAR(100) NOT NULL,
    oblast VARCHAR(100) NOT NULL,

    CONSTRAINT uq_municipalities_code UNIQUE (code),
    CONSTRAINT ck_municipalities_code CHECK (code ~ '^[A-Z]{3}[0-9]{2}$')
);

CREATE INDEX idx_municipalities_name_oblast ON municipalities (name, oblast);
