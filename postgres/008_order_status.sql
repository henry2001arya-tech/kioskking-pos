ALTER TABLE orders
ALTER COLUMN order_status SET DEFAULT 'confirmed';

ALTER TABLE orders
ADD COLUMN order_source VARCHAR(50) DEFAULT 'staff',

ADD COLUMN confirmed_at TIMESTAMPTZ,

ADD COLUMN expired_at TIMESTAMPTZ,

ADD COLUMN completed_at TIMESTAMPTZ;

