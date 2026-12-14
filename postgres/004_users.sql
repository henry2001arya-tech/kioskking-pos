CREATE TABLE IF NOT EXISTS users (

  id SERIAL PRIMARY KEY,

  username VARCHAR(50) UNIQUE NOT NULL,

  password VARCHAR(255) NOT NULL,

  full_name VARCHAR(100),

  role VARCHAR(20) DEFAULT 'staff',

  store_code VARCHAR(10),

  terminal_code VARCHAR(10),

  is_active BOOLEAN DEFAULT TRUE,

  created_at TIMESTAMPTZ DEFAULT NOW()
);
