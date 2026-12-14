ALTER TABLE customers
ADD COLUMN last_visit TIMESTAMPTZ DEFAULT NOW(),
ADD COLUMN coins INT DEFAULT 0,
ADD COLUMN tier VARCHAR(20) DEFAULT 'bronze',
ADD COLUMN total_spent NUMERIC(10,2) DEFAULT 0,
ADD COLUMN phone VARCHAR(20),
ADD COLUMN birth_day SMALLINT,
ADD COLUMN birth_month SMALLINT,
ADD COLUMN games_played INTEGER DEFAULT 0,
ADD COLUMN source VARCHAR(20) DEFAULT 'GAME',
ADD COLUMN status VARCHAR(20) DEFAULT 'ACTIVE',
ADD COLUMN customer_uid TEXT;

ALTER TABLE customers
ADD CONSTRAINT customers_customer_uid_unique
UNIQUE (customer_uid);

ALTER TABLE customers
ADD CONSTRAINT customers_phone_unique
UNIQUE (phone);

ALTER TABLE customers
ALTER COLUMN customer_uid SET NOT NULL;

ALTER TABLE customers
ADD CONSTRAINT chk_birth_day
CHECK (birth_day BETWEEN 1 AND 31);

ALTER TABLE customers
ADD CONSTRAINT chk_birth_month
CHECK (birth_month BETWEEN 1 AND 12);