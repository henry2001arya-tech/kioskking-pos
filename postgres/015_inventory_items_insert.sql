INSERT INTO inventory_items
(item_name, item_code, category, unit, current_stock, min_stock_level, critical_stock_level, last_purchase_cost)

VALUES

-- FLOUR & BASE
('Maida', 'RAW001', 'Flour', 'kg', 0, 5, 2, 40),
('Bread Crumbs', 'RAW002', 'Flour', 'kg', 0, 2, 1, 120),

-- VEGETABLES
('Cabbage', 'RAW003', 'Vegetable', 'kg', 0, 3, 1, 30),
('Onion', 'RAW004', 'Vegetable', 'kg', 0, 5, 2, 35),
('Capsicum', 'RAW005', 'Vegetable', 'kg', 0, 2, 1, 60),
('Tomato', 'RAW006', 'Vegetable', 'kg', 0, 3, 1, 40),
('Green Chilli', 'RAW007', 'Vegetable', 'kg', 0, 1, 0.5, 80),
('Coriander', 'RAW008', 'Vegetable', 'kg', 0, 1, 0.5, 120),

-- DAIRY
('Paneer', 'RAW009', 'Dairy', 'kg', 0, 3, 1, 320),
('Cheese Slice', 'RAW010', 'Dairy', 'pcs', 0, 20, 10, 12),
('Mozzarella Cheese', 'RAW011', 'Dairy', 'kg', 0, 2, 1, 450),
('Milk', 'RAW012', 'Dairy', 'ltr', 0, 5, 2, 60),
('Butter', 'RAW013', 'Dairy', 'kg', 0, 1, 0.5, 520),

-- NON VEG
('Chicken', 'RAW014', 'NonVeg', 'kg', 0, 3, 1, 240),

-- BAKERY
('Burger Bun', 'RAW015', 'Bakery', 'pcs', 0, 25, 10, 5),
('Pizza Base', 'RAW016', 'Bakery', 'pcs', 0, 10, 5, 35),

-- FROZEN ITEMS
('French Fries', 'RAW017', 'Frozen', 'kg', 0, 5, 2, 140),

-- OIL & SAUCES
('Cooking Oil', 'RAW018', 'Cooking', 'ltr', 0, 5, 2, 140),
('Red Chilli Sauce', 'RAW019', 'Sauce', 'ltr', 0, 2, 1, 110),
('Green Chilli Sauce', 'RAW020', 'Sauce', 'ltr', 0, 2, 1, 120),
('Tomato Ketchup', 'RAW021', 'Sauce', 'ltr', 0, 3, 1, 90),
('Mayonnaise', 'RAW022', 'Sauce', 'kg', 0, 2, 1, 180),
('Peri Peri Seasoning', 'RAW023', 'Seasoning', 'kg', 0, 1, 0.5, 450),

-- COFFEE & BEVERAGE
('Coffee Powder', 'RAW024', 'Beverage', 'kg', 0, 1, 0.5, 850),
('Chocolate Syrup', 'RAW025', 'Beverage', 'ltr', 0, 1, 0.5, 280),
('Vanilla Syrup', 'RAW026', 'Beverage', 'ltr', 0, 1, 0.5, 320),
('Hazelnut Syrup', 'RAW027', 'Beverage', 'ltr', 0, 1, 0.5, 420),
('Caramel Syrup', 'RAW028', 'Beverage', 'ltr', 0, 1, 0.5, 380),

-- MOCKTAILS
('Mint Leaves', 'RAW029', 'Mocktail', 'kg', 0, 1, 0.5, 180),
('Lemon', 'RAW030', 'Mocktail', 'kg', 0, 2, 1, 90),
('Soda', 'RAW031', 'Mocktail', 'ltr', 0, 5, 2, 40),
('Blue Curacao Syrup', 'RAW032', 'Mocktail', 'ltr', 0, 1, 0.5, 450),

-- SPICES
('Salt', 'RAW033', 'Spices', 'kg', 0, 2, 1, 25),
('Black Pepper', 'RAW034', 'Spices', 'kg', 0, 1, 0.5, 600),
('Chilli Flakes', 'RAW035', 'Spices', 'kg', 0, 1, 0.5, 500),
('Oregano', 'RAW036', 'Spices', 'kg', 0, 1, 0.5, 700),

-- PACKAGING
('Momo Plate', 'RAW037', 'Packaging', 'pcs', 0, 100, 50, 1.5),
('Burger Wrapper', 'RAW038', 'Packaging', 'pcs', 0, 100, 50, 1),
('Coffee Cup', 'RAW039', 'Packaging', 'pcs', 0, 100, 50, 3),
('Straw 10MM', 'RAW040', 'Packaging', 'pcs', 0, 200, 100, 0.5),
('Straw 12MM', 'RAW041', 'Packaging', 'pcs', 0, 200, 100, 0.5),
('Tissue Paper', 'RAW042', 'Packaging', 'pcs', 0, 200, 100, 0.2),
('Hand Gloves', 'RAW043', 'Packaging', 'pcs', 0, 200, 100, 0.2),
('Bin Bag', 'RAW044', 'Packaging', 'pcs', 0, 200, 100, 0.2),
('Paper Bag', 'RAW045', 'Packaging', 'pcs', 0, 200, 100, 0.2),
('Mocktail Glass', 'RAW046', 'Packaging', 'pcs', 0, 100, 50, 3),
('Container Medium', 'RAW047', 'Packaging', 'pcs', 0, 100, 50, 1.5),
('Container Large', 'RAW048', 'Packaging', 'pcs', 0, 100, 50, 1.5),
('Coffee Cup cap', 'RAW049', 'Packaging', 'pcs', 0, 100, 50, 3),
('Momo Chatni Box', 'RAW050', 'Packaging', 'pcs', 0, 100, 50, 1.5);