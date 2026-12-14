CREATE TABLE order_payments (
    id SERIAL PRIMARY KEY,

    order_id INTEGER NOT NULL
        REFERENCES orders(id) ON DELETE CASCADE,

    payment_type VARCHAR(30) NOT NULL
        CHECK (
            payment_type IN (
                'cash',
                'upi',
                'card',
                'wallet',
                'uoi'
            )
        ),

    amount NUMERIC(10,2) NOT NULL,

    transaction_reference VARCHAR(255),

    payment_metadata JSONB,

    created_by INTEGER
        REFERENCES users(id),

    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_order_payments_order_id
ON order_payments(order_id);

CREATE INDEX idx_order_payments_payment_type
ON order_payments(payment_type);

CREATE INDEX idx_order_payments_created_at
ON order_payments(created_at);


CREATE TABLE order_discounts (
    id SERIAL PRIMARY KEY,

    order_id INTEGER NOT NULL
        REFERENCES orders(id) ON DELETE CASCADE,

    discount_type VARCHAR(50) NOT NULL,

    code VARCHAR(100),

    amount NUMERIC(10,2) NOT NULL,

    remarks TEXT,

    created_by INTEGER
        REFERENCES users(id),

    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_order_discounts_order_id
ON order_discounts(order_id);


CREATE TABLE order_status_history (
    id SERIAL PRIMARY KEY,

    order_id INTEGER NOT NULL
        REFERENCES orders(id) ON DELETE CASCADE,

    status VARCHAR(50) NOT NULL
        CHECK (
            status IN (
                'payment_pending',
                'confirmed',
                'accepted',
                'preparing',
                'ready',
                'delivered',
                'completed',
                'cancelled',
                'expired'
            )
        ),

    remarks TEXT,

    updated_by INTEGER
        REFERENCES users(id),

    created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_order_status_history_order_id
ON order_status_history(order_id);

CREATE INDEX idx_order_status_history_status
ON order_status_history(status);

CREATE INDEX idx_order_status_history_order_created
ON order_status_history(order_id, created_at);

ALTER TABLE order_payments
ADD COLUMN status VARCHAR(50);

ALTER TABLE orders
ADD COLUMN IF NOT EXISTS cancelled_at TIMESTAMP;

CREATE INDEX idx_orders_created_at
ON orders(created_at);

CREATE INDEX idx_orders_status
ON orders(order_status);

CREATE INDEX idx_orders_source
ON orders(order_source);

CREATE INDEX idx_orders_customer_uid
ON orders(customer_uid);

CREATE UNIQUE INDEX idx_orders_local_id
ON orders(local_id);

CREATE UNIQUE INDEX idx_orders_number
ON orders(order_number);