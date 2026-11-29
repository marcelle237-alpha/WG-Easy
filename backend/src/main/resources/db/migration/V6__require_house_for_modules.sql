ALTER TABLE tasks
    ALTER COLUMN house_id SET NOT NULL;

ALTER TABLE grocery_items
    ALTER COLUMN house_id SET NOT NULL;

ALTER TABLE expenses
    ALTER COLUMN house_id SET NOT NULL;
