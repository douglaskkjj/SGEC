
ALTER TABLE companies ADD COLUMN IF NOT EXISTS name  VARCHAR(150);
ALTER TABLE companies ADD COLUMN IF NOT EXISTS email VARCHAR(150);
UPDATE companies SET name = COALESCE(trade_name, corporate_name) WHERE name IS NULL;
ALTER TABLE companies ALTER COLUMN name SET NOT NULL;

ALTER TABLE spaces ADD COLUMN IF NOT EXISTS location     VARCHAR(150);
ALTER TABLE spaces ADD COLUMN IF NOT EXISTS equipment    TEXT;
ALTER TABLE spaces ADD COLUMN IF NOT EXISTS terms_of_use TEXT;

ALTER TABLE space_availability
    ADD COLUMN IF NOT EXISTS is_external_allowed BOOLEAN NOT NULL DEFAULT TRUE;

ALTER TABLE bookings ADD COLUMN IF NOT EXISTS observations     TEXT;
ALTER TABLE bookings ADD COLUMN IF NOT EXISTS rejection_reason TEXT;

ALTER TABLE users DROP CONSTRAINT IF EXISTS chk_user_role;
ALTER TABLE users ADD CONSTRAINT chk_user_role
    CHECK (role IN ('ADMIN', 'USER', 'CLIENT', 'RECEPTION'));
ALTER TABLE users ALTER COLUMN role SET DEFAULT 'USER';

ALTER TABLE space_availability DROP CONSTRAINT IF EXISTS chk_availability_day;
ALTER TABLE space_availability ADD CONSTRAINT chk_availability_day
    CHECK (day_of_week BETWEEN 1 AND 7);