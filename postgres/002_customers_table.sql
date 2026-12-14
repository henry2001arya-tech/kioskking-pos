CREATE TABLE customers (

  id SERIAL PRIMARY KEY,

  name VARCHAR(255),

  total_visits INT DEFAULT 0,

  highest_score INT DEFAULT 0,

  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE orders
ADD COLUMN customer_id INT
REFERENCES customers(id),
ADD COLUMN customer_rating INT,
ADD COLUMN customer_feedback TEXT,
ADD COLUMN customer_uid TEXT,
ADD COLUMN ready_at TIMESTAMPTZ,
ADD COLUMN ready_notification_sent BOOLEAN DEFAULT FALSE;