CREATE TABLE inventory_items (

    id BIGSERIAL PRIMARY KEY,

    item_name VARCHAR(150) NOT NULL,

    item_code VARCHAR(50) UNIQUE,

    category VARCHAR(100),

    unit VARCHAR(20) NOT NULL,
    -- pcs, kg, litre, gm

    current_stock DECIMAL(12,2) DEFAULT 0,

    min_stock_level DECIMAL(12,2) DEFAULT 0,

    critical_stock_level DECIMAL(12,2) DEFAULT 0,

    last_purchase_cost DECIMAL(12,2) DEFAULT 0,

    is_active BOOLEAN DEFAULT true,

    created_at TIMESTAMP DEFAULT NOW(),

    updated_at TIMESTAMP DEFAULT NOW()

);