ALTER TABLE fixtures
    ALTER COLUMN leg TYPE smallint USING (leg::text)::smallint;

ALTER TABLE fixtures
    ADD CONSTRAINT fixtures_leg_check CHECK (leg IN (1, 2));

DROP TYPE leg_num;

ALTER TABLE competition
    DROP CONSTRAINT IF EXISTS competition_owner_check;

ALTER TABLE competition
    DROP COLUMN IF EXISTS isSystem;

UPDATE competition SET avatar = '' WHERE avatar IS NULL;

ALTER TABLE competition
    ALTER COLUMN avatar SET DEFAULT '';

ALTER TABLE competition
    ALTER COLUMN avatar SET NOT NULL;
