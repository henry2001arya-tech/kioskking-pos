INSERT INTO users
(
  store_id,
  full_name,
  username,
  password_hash,
  role,
  active,
  terminal_code
)

VALUES

(
  1,
  'Arjun Admin',
  'admin',
  '$2b$10$f49NTi2cw68IdFTriH1wReqCyHuggv4W.IgMB9Qo56WWvYM7tMvua',
  'admin',
  true,
  'T1'
),

(
  1,
  'Inventory Staff',
  'inventory1',
  '$2b$10$khYqqCWgCo23cuJIM569xu8Lb1YvX2WTfuVtR8R1cgUy3fYktxiry',
  'inventory',
  true,
  'INV1'
),

(
  1,
  'Kitchen Staff',
  'kitchen1',
  '$2b$10$5BNFzZ7NCsivat8GQR2VJuRQcHm1WV/tZSUXjAY3hDeC6OJ3COc46',
  'kitchen',
  true,
  'K1'
),

(
  1,
  'POS Staff',
  'staff1',
  '$2b$10$g7P7RcJrxAavuJ4pa5NvCuhntvjYoQ3lxaX8KyoaRZOheI8aOqSq6',
  'pos',
  true,
  'POS1'
);