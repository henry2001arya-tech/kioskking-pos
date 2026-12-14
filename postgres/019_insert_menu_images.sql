-- =========================================
-- BURGER
-- =========================================


UPDATE menu_items
SET image_url = '/uploads/menu/BURGER/CLASSIC ALOO TIKKI.jpeg'
WHERE name = 'Classic Aloo Tikki Burger';

UPDATE menu_items
SET image_url = '/uploads/menu/BURGER/CHEESY VEG BURGER.jpeg'
WHERE name = 'Cheesy Veg Burger';

UPDATE menu_items
SET image_url = '/uploads/menu/BURGER/K.K SPECIAL PANEER.jpeg'
WHERE name = 'K.K Special Paneer Burger';


-- =========================================
-- MOMOS
-- =========================================

UPDATE menu_items
SET image_url = '/uploads/menu/MOMOS/VEG MOMO.jpeg'
WHERE name IN (
  'Veg Momo Half',
  'Veg Momo Full'
);

UPDATE menu_items
SET image_url = '/uploads/menu/MOMOS/PANEER MOMO.jpeg'
WHERE name IN (
  'Paneer Momo Half',
  'Paneer Momo Full',
  'Chicken Momo Half',
  'Chicken Momo Full'
);

UPDATE menu_items
SET image_url = '/uploads/menu/MOMOS/KURKURE MOMO.jpeg'
WHERE name IN (
  'Veg Kurkure Half',
  'Veg Kurkure Full',
  'Paneer Kurkure Half',
  'Paneer Kurkure Full'
);

-- =========================================
-- FRIES
-- =========================================

UPDATE menu_items
SET image_url = '/uploads/menu/FRIES/SALTED CLASSIC.jpeg'
WHERE name IN (
  'Salted Classic Fries Small',
  'Salted Classic Fries Medium',
  'Salted Classic Fries Large'
 );

UPDATE menu_items
SET image_url = '/uploads/menu/FRIES/PERI PERI FRIES.jpeg'
WHERE name IN (
  'Peri Peri Fries Small',
  'Peri Peri Fries Medium',
  'Peri Peri Fries Large'
 );

UPDATE menu_items
SET image_url = '/uploads/menu/FRIES/PERI PERI CHEESY.jpeg'
WHERE name IN (
  'Peri Peri Cheesy Fries Small',
  'Peri Peri Cheesy Fries Medium',
  'Peri Peri Cheesy Fries Large'
 );
-- =========================================
-- SHAKES
-- =========================================


UPDATE menu_items
SET image_url = '/uploads/menu/SHAKES/OREO SHAKE.jpeg'
WHERE name IN (
  'Oreo Shake Medium',
  'Oreo Shake Large'
 );

UPDATE menu_items
SET image_url = '/uploads/menu/SHAKES/CHOCOLATE SHAKE.jpeg'
WHERE name IN (
  'Chocolate Shake Medium',
  'Chocolate Shake Large'
 );

UPDATE menu_items
SET image_url = '/uploads/menu/SHAKES/KITKAT SHAKE.jpeg'
WHERE name IN (
  'Kitkat Shake Medium',
  'Kitkat Shake Large'
 );

UPDATE menu_items
SET image_url = '/uploads/menu/SHAKES/STRAWBERRY SHAKE.jpeg'
WHERE name IN (
  'Strawberry Shake Medium',
  'Strawberry Shake Large'
 );

UPDATE menu_items
SET image_url = '/uploads/menu/SHAKES/BLUEBERRY SHAKE.jpeg'
WHERE name IN (
  'Blueberry Shake Medium',
  'Blueberry Shake Large'
 );

UPDATE menu_items
SET image_url = '/uploads/menu/SHAKES/BLUEBERRY SHAKE.jpeg'
WHERE name IN (
  'Black Currant Shake Medium',
  'Black Currant Shake Large'
 );

UPDATE menu_items
SET image_url = '/uploads/menu/SHAKES/BUTTERSCOTCH SHAKE.jpeg'
WHERE name IN (
  'ButterScotch Shake Medium',
  'ButterScotch Shake Large'
 );

-- =========================================
-- HOT COFFEE
-- =========================================

UPDATE menu_items
SET image_url = '/uploads/menu/HOT COFFEE/CLASSIC HOT COFFEE.jpeg'
WHERE name IN (
  'Classic Hot Coffee'
 );

UPDATE menu_items
SET image_url = '/uploads/menu/HOT COFFEE/VANILLA HOT COFFEE.jpeg'
WHERE name IN (
  'Vanilla Hot Coffee'
 );
UPDATE menu_items
SET image_url = '/uploads/menu/HOT COFFEE/HAZELNUT HOT COFFEE.jpeg'
WHERE name IN (
  'Hazelnut Hot Coffee'
 );
UPDATE menu_items
SET image_url = '/uploads/menu/HOT COFFEE/CARAMEL HOT COFFEE.jpeg'
WHERE name IN (
  'Caramel Hot Coffee'
 );
UPDATE menu_items
SET image_url = '/uploads/menu/HOT COFFEE/CAPPUCCINO HOT COFFEE.jpeg'
WHERE name IN (
  'Cappuccino Hot Coffee'
 );

UPDATE menu_items
SET image_url = '/uploads/menu/HOT COFFEE/HOT CHOCOLATE COFFEE.jpeg'
WHERE name IN (
  'Hot Chocolate Coffee'
 );

-- =========================================
-- BOBA DRINKS
-- =========================================

UPDATE menu_items
SET image_url = '/uploads/menu/BOBA/PINA COLADA BOBA.jpeg'
WHERE name IN (
  'Pina Colada Boba Drink Medium',
  'Pina Colada Boba Drink Large'
 );
UPDATE menu_items
SET image_url = '/uploads/menu/BOBA/PEACH BOBA.jpeg'
WHERE name IN (
  'Peach Boba Drink Medium',
  'Peach Boba Drink Large'
 );
UPDATE menu_items
SET image_url = '/uploads/menu/BOBA/GREEN APPLE BOBA.jpeg'
WHERE name IN (
  'Green Apple Boba Drink Medium',
  'Green Apple Boba Drink Large'
 );
UPDATE menu_items
SET image_url = '/uploads/menu/BOBA/BLUEBERRY BOBA.jpeg'
WHERE name IN (
  'Blueberry Boba Drink Medium',
  'Blueberry Boba Drink Large'
 );
UPDATE menu_items
SET image_url = '/uploads/menu/BOBA/PASSION FRUIT BOBA.jpeg'
WHERE name IN (
  'Passion Fruit Boba Drink Medium',
  'Passion Fruit Boba Drink Large'
 );
UPDATE menu_items
SET image_url = '/uploads/menu/BOBA/MANGO BOBA.jpeg'
WHERE name IN (
  'Mango Boba Drink Medium',
  'Mango Boba Drink Large'
 );
UPDATE menu_items
SET image_url = '/uploads/menu/BOBA/WATERMELON BOBA.jpeg'
WHERE name IN (
  'Watermelon Boba Drink Medium',
  'Watermelon Boba Drink Large'
 );


UPDATE menu_items
SET image_url = '/uploads/menu/BOBA/PINEAPPLE BOBA.jpeg'
WHERE name IN (
  'Pineapple Boba Drink Medium',
  'Pineapple Boba Drink Large'
 );


-- =========================================
-- ICE TEA
-- =========================================


UPDATE menu_items
SET image_url = '/uploads/menu/ICE TEA/LEMON ICE TEA.jpeg'
WHERE name IN (
  'Lemon Ice Tea Medium',
  'Lemon Ice Tea Large'
 );
UPDATE menu_items
SET image_url = '/uploads/menu/ICE TEA/PEACH ICE TEA.jpeg'
WHERE name IN (
  'Peach Ice Tea Medium',
  'Peach Ice Tea Large'
 );
UPDATE menu_items
SET image_url = '/uploads/menu/ICE TEA/GREEN APPLE ICE TEA.jpeg'
WHERE name IN (
  'Green Apple Ice Tea Medium',
  'Green Apple Ice Tea Large'
 );
UPDATE menu_items
SET image_url = '/uploads/menu/ICE TEA/BLUEBERRY ICE TEA.jpeg'
WHERE name IN (
  'Blueberry Ice Tea Medium',
  'Blueberry Ice Tea Large'
 );







-- =========================================
-- MOJITO
-- =========================================

UPDATE menu_items
SET image_url = '/uploads/menu/MOJITO/MINT MOJITO.jpeg'
WHERE name IN (
  'Mint Mojito Medium',
  'Mint Mojito Large'
 );
UPDATE menu_items
SET image_url = '/uploads/menu/MOJITO/WATERMELON.jpeg'
WHERE name IN (
  'Watermelon Mojito Medium',
  'Watermelon Mojito Large'
 );
UPDATE menu_items
SET image_url = '/uploads/menu/MOJITO/BLUELAGOON.jpeg'
WHERE name IN (
  'Blue Lagoon Mojito Medium',
  'Blue Lagoon Mojito Large'
 );
-- =========================================
-- COLD COFFEE
-- =========================================

UPDATE menu_items
SET image_url = '/uploads/menu/COLD COFFEE/CLASSIC COLD COFFEE.jpeg'
WHERE name IN (
  'Classic Cold Coffee Medium',
  'Classic Cold Coffee Large'
 );
UPDATE menu_items
SET image_url = '/uploads/menu/COLD COFFEE/CLASSIC COLD COFFEE.jpeg'
WHERE name IN (
  'Vanilla Cold Coffee Medium',
  'Vanilla Cold Coffee Large'
 );

UPDATE menu_items
SET image_url = '/uploads/menu/COLD COFFEE/HAZELNUT COLD COFFEE.jpeg'
WHERE name IN (
  'Hazelnut Cold Coffee Medium',
  'Hazelnut Cold Coffee Large'
 );
UPDATE menu_items
SET image_url = '/uploads/menu/COLD COFFEE/CARAMEL COLD COFFEE.jpeg'
WHERE name IN (
  'Caramel Cold Coffee Medium',
  'Caramel Cold Coffee Large'
 );

-- =========================================
-- COLD COFFEE
-- =========================================

UPDATE menu_items
SET image_url = '/uploads/menu/ADD ONS/DRINKING WATER.jpeg'
WHERE name IN (
  'Drinking Water'
 );
UPDATE menu_items
SET image_url = '/uploads/menu/ADD ONS/ADD ON BOBA.jpeg'
WHERE name IN (
  'Add On Boba'
 );

