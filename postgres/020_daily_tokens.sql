CREATE TABLE daily_tokens (
    store_id INTEGER NOT NULL,
    token_date DATE NOT NULL,
    last_token INTEGER NOT NULL DEFAULT 99,

    PRIMARY KEY (store_id, token_date)
);
CREATE SEQUENCE IF NOT EXISTS order_number_seq;