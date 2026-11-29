CREATE TABLE wg_houses (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    invite_code VARCHAR(8) NOT NULL UNIQUE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

ALTER TABLE residents
    ADD COLUMN house_id BIGINT REFERENCES wg_houses(id),
    ADD COLUMN role VARCHAR(20) NOT NULL DEFAULT 'MEMBER';

ALTER TABLE tasks
    ALTER COLUMN assignee TYPE VARCHAR(100),
    ADD COLUMN house_id BIGINT REFERENCES wg_houses(id),
    ADD COLUMN room VARCHAR(40) NOT NULL DEFAULT 'Allgemein',
    ADD COLUMN recurrence VARCHAR(20) NOT NULL DEFAULT 'NONE',
    ADD COLUMN completed_at TIMESTAMP;

ALTER TABLE grocery_items
    ADD COLUMN house_id BIGINT REFERENCES wg_houses(id),
    ADD COLUMN category VARCHAR(40) NOT NULL DEFAULT 'Sonstiges',
    ADD COLUMN purchased_by VARCHAR(100);

ALTER TABLE expenses
    ADD COLUMN house_id BIGINT REFERENCES wg_houses(id);

CREATE INDEX idx_residents_house_id ON residents(house_id);
CREATE INDEX idx_tasks_house_due_date ON tasks(house_id, due_date);
CREATE INDEX idx_grocery_items_house_category ON grocery_items(house_id, category);
CREATE INDEX idx_expenses_house_date ON expenses(house_id, expense_date);

-- Keep existing single-WG installations usable after the upgrade.
INSERT INTO wg_houses (name, invite_code)
SELECT 'Meine WG', upper(substr(md5(random()::text || clock_timestamp()::text), 1, 8))
WHERE EXISTS (SELECT 1 FROM residents);

UPDATE residents
SET house_id = (SELECT min(id) FROM wg_houses),
    role = CASE WHEN id = (SELECT min(id) FROM residents) THEN 'ADMIN' ELSE 'MEMBER' END
WHERE house_id IS NULL AND EXISTS (SELECT 1 FROM wg_houses);

UPDATE tasks SET house_id = (SELECT min(id) FROM wg_houses)
WHERE house_id IS NULL AND EXISTS (SELECT 1 FROM wg_houses);
UPDATE grocery_items SET house_id = (SELECT min(id) FROM wg_houses)
WHERE house_id IS NULL AND EXISTS (SELECT 1 FROM wg_houses);
UPDATE expenses SET house_id = (SELECT min(id) FROM wg_houses)
WHERE house_id IS NULL AND EXISTS (SELECT 1 FROM wg_houses);
