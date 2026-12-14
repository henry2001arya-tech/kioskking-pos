CREATE TABLE inventory_transactions (

    id BIGSERIAL PRIMARY KEY,

    item_id BIGINT NOT NULL REFERENCES inventory_items(id),

    transaction_type VARCHAR(50) NOT NULL,
    -- PURCHASE
    -- SALE
    -- WASTAGE
    -- ADJUSTMENT
    -- RETURN

    quantity DECIMAL(12,2) NOT NULL,

    previous_stock DECIMAL(12,2) NOT NULL,

    new_stock DECIMAL(12,2) NOT NULL,

    notes TEXT,

    reference_type VARCHAR(50),

    reference_id BIGINT,

    created_by VARCHAR(100),

    created_at TIMESTAMP DEFAULT NOW()

);