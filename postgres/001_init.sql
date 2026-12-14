-- =========================================
-- KIOSKKING POS DATABASE INIT
-- =========================================
-- Created By: Arjun Singh Chamyal
-- Project: KIOSKKING POS
-- Version: 1.0.0
-- Last Updated: 2026-05-16
--
-- IMPORTANT NOTICE:
-- Before making any structural updates
-- to this database schema, tables,
-- relationships, authentication logic,
-- or core POS flow, please consult
-- with Arjun first.
--
-- Unauthorized schema modifications
-- may cause issues in:
-- - POS operations
-- - Order syncing
-- - Reports & analytics
-- - Billing calculations
-- - Multi-terminal support
-- - Future migrations
--
-- Recommended Approach:
-- Use versioned SQL files instead
-- of modifying old files directly.
--
-- Example:
-- postgres/
--   001_init.sql
--   002_add_customer_table.sql
--   003_add_kitchen_queue.sql
--
-- =========================================



-- =========================================
-- STORES
-- =========================================

CREATE TABLE IF NOT EXISTS stores (
    id SERIAL PRIMARY KEY,

    store_code VARCHAR(10) UNIQUE NOT NULL,
    store_name VARCHAR(255) NOT NULL,

    address TEXT,

    active BOOLEAN DEFAULT TRUE,

    created_at TIMESTAMPTZ DEFAULT NOW()
);



-- =========================================
-- TERMINALS
-- =========================================

CREATE TABLE IF NOT EXISTS terminals (
    id SERIAL PRIMARY KEY,

    store_id INT REFERENCES stores(id) ON DELETE CASCADE,

    terminal_code VARCHAR(20) NOT NULL,
    terminal_name VARCHAR(255) NOT NULL,

    active BOOLEAN DEFAULT TRUE,

    created_at TIMESTAMPTZ DEFAULT NOW(),

    UNIQUE(store_id, terminal_code)
);



-- =========================================
-- USERS
-- =========================================

CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,

    store_id INT REFERENCES stores(id) ON DELETE CASCADE,

    full_name VARCHAR(255) NOT NULL,

    username VARCHAR(100) UNIQUE NOT NULL,

    password_hash TEXT NOT NULL,

    role VARCHAR(50) NOT NULL DEFAULT 'staff',

    active BOOLEAN DEFAULT TRUE,
    
    terminal_code VARCHAR(10),

    created_at TIMESTAMPTZ DEFAULT NOW()
);



-- =========================================
-- CATEGORIES
-- =========================================

CREATE TABLE IF NOT EXISTS categories (
    id SERIAL PRIMARY KEY,

    name VARCHAR(255) UNIQUE NOT NULL,

    image_url TEXT,

    sort_order INT DEFAULT 0,

    active BOOLEAN DEFAULT TRUE,

    created_at TIMESTAMPTZ DEFAULT NOW()
);



-- =========================================
-- MENU ITEMS
-- =========================================

CREATE TABLE IF NOT EXISTS menu_items (
    id SERIAL PRIMARY KEY,

    category_id INT NOT NULL REFERENCES categories(id),

    item_code VARCHAR(50) UNIQUE NOT NULL,

    name VARCHAR(255) NOT NULL,

    description TEXT,

    price NUMERIC(10,2) NOT NULL,

    tax_percent NUMERIC(5,2) DEFAULT 0,

    image_url TEXT,

    is_available BOOLEAN DEFAULT TRUE,

    created_at TIMESTAMPTZ DEFAULT NOW(),

    updated_at TIMESTAMPTZ DEFAULT NOW()
);



-- =========================================
-- ORDERS
-- =========================================

CREATE TABLE IF NOT EXISTS orders (
    id SERIAL PRIMARY KEY,

    local_id VARCHAR(255) UNIQUE,

    order_number VARCHAR(100) UNIQUE NOT NULL,

    store_id INT REFERENCES stores(id),

    terminal_id INT REFERENCES terminals(id),

    user_id INT REFERENCES users(id),

    subtotal NUMERIC(10,2) NOT NULL DEFAULT 0,

    tax_amount NUMERIC(10,2) NOT NULL DEFAULT 0,

    discount_amount NUMERIC(10,2) NOT NULL DEFAULT 0,

    total_amount NUMERIC(10,2) NOT NULL DEFAULT 0,

    payment_method VARCHAR(50),

    payment_status VARCHAR(50) DEFAULT 'pending',

    order_status VARCHAR(50) DEFAULT 'completed',

    customer_name VARCHAR(255),

    customer_phone VARCHAR(20),

    notes TEXT,

    synced BOOLEAN DEFAULT TRUE,

    created_at TIMESTAMPTZ DEFAULT NOW()
);



-- =========================================
-- ORDER ITEMS
-- =========================================

CREATE TABLE IF NOT EXISTS order_items (
    id SERIAL PRIMARY KEY,

    order_id INT REFERENCES orders(id) ON DELETE CASCADE,

    menu_item_id INT REFERENCES menu_items(id),

    item_name VARCHAR(255) NOT NULL,

    quantity INT NOT NULL DEFAULT 1,

    item_price NUMERIC(10,2) NOT NULL,

    tax_percent NUMERIC(5,2) DEFAULT 0,

    total_price NUMERIC(10,2) NOT NULL,

    created_at TIMESTAMPTZ DEFAULT NOW()
);




-- =========================================
-- MIGRATION HISTORY
-- =========================================

CREATE TABLE IF NOT EXISTS schema_versions (
    id SERIAL PRIMARY KEY,

    version VARCHAR(20),

    description TEXT,

    applied_at TIMESTAMPTZ DEFAULT NOW()
);



-- =========================================
-- INDEXES
-- =========================================

CREATE INDEX IF NOT EXISTS idx_orders_created_at
ON orders(created_at);

CREATE INDEX IF NOT EXISTS idx_orders_store_id
ON orders(store_id);

CREATE INDEX IF NOT EXISTS idx_orders_terminal_id
ON orders(terminal_id);

CREATE INDEX IF NOT EXISTS idx_orders_user_id
ON orders(user_id);

CREATE INDEX IF NOT EXISTS idx_order_items_order_id
ON order_items(order_id);

CREATE INDEX IF NOT EXISTS idx_menu_items_category_id
ON menu_items(category_id);



-- =========================================
-- DEFAULT STORE
-- =========================================

INSERT INTO stores (
    store_code,
    store_name,
    address
)
VALUES (
    'HLD',
    'KIOSKKING Hauz Khas',
    'Delhi'
)
ON CONFLICT (store_code) DO NOTHING;



-- =========================================
-- DEFAULT TERMINALS
-- =========================================

INSERT INTO terminals (
    store_id,
    terminal_code,
    terminal_name
)
SELECT
    s.id,
    t.terminal_code,
    t.terminal_name
FROM stores s
CROSS JOIN (
    VALUES
        ('T1', 'Main Counter'),
        ('T2', 'Second Counter'),
        ('T3', 'Third Counter'),
        ('T4', 'Fourth Counter')
) AS t(terminal_code, terminal_name)
WHERE s.store_code = 'HLD'
ON CONFLICT (store_id, terminal_code) DO NOTHING;



-- =========================================
-- DEFAULT CATEGORIES
-- =========================================

INSERT INTO categories (
    name,
    sort_order
)
VALUES
('Cold Coffee', 1),
('Boba Drinks', 2),
('Shakes', 3),
('Mojito', 4),
('Ice Tea', 5),
('Momos', 6),
('Fries', 7),
('Burger', 8),
('Hot Coffee', 9),
('Add Ons',10)
ON CONFLICT (name) DO NOTHING;




-- =========================================
-- INITIAL SCHEMA VERSION
-- =========================================

INSERT INTO schema_versions (
    version,
    description
)
VALUES (
    '1.0.0',
    'Initial KIOSKKING POS schema'
);
