-- =========================================
-- ORDERS
-- =========================================

CREATE INDEX IF NOT EXISTS idx_orders_created_at
ON orders(created_at DESC);

CREATE INDEX IF NOT EXISTS idx_orders_status
ON orders(order_status);

CREATE INDEX IF NOT EXISTS idx_orders_customer_uid
ON orders(customer_uid);

CREATE INDEX IF NOT EXISTS idx_orders_order_source
ON orders(order_source);

CREATE INDEX IF NOT EXISTS idx_orders_source_status
ON orders(order_source, order_status);

CREATE INDEX IF NOT EXISTS idx_orders_created_status
ON orders(created_at DESC, order_status);

-- =========================================
-- ORDER ITEMS
-- =========================================

CREATE INDEX IF NOT EXISTS idx_order_items_order_id
ON order_items(order_id);

CREATE INDEX IF NOT EXISTS idx_order_items_menu_item_id
ON order_items(menu_item_id);

-- =========================================
-- CUSTOMERS
-- =========================================

CREATE INDEX IF NOT EXISTS idx_customers_customer_uid
ON customers(customer_uid);

CREATE INDEX IF NOT EXISTS idx_customers_phone
ON customers(phone);

-- =========================================
-- MENU
-- =========================================

CREATE INDEX IF NOT EXISTS idx_menu_items_available
ON menu_items(is_available);

CREATE INDEX IF NOT EXISTS idx_menu_items_category
ON menu_items(category_id);

-- =========================================
-- INVENTORY
-- =========================================

CREATE INDEX IF NOT EXISTS idx_inventory_transactions_item_id
ON inventory_transactions(item_id);

CREATE INDEX IF NOT EXISTS idx_inventory_transactions_created_at
ON inventory_transactions(created_at DESC);

-- =========================================
-- DAILY TOKENS
-- =========================================

CREATE INDEX IF NOT EXISTS idx_daily_tokens_store_date
ON daily_tokens(store_id, token_date);