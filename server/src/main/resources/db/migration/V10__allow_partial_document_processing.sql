ALTER TABLE government_documents
    DROP CONSTRAINT government_documents_status_check;

ALTER TABLE government_documents
    ADD CONSTRAINT government_documents_status_check
        CHECK (status IN ('NEW', 'PROCESSED', 'PARTIAL', 'FAILED'));
