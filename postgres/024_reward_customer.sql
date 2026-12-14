ALTER TABLE user_permissions
ADD COLUMN rewards BOOLEAN NOT NULL DEFAULT FALSE;

UPDATE user_permissions
SET rewards = TRUE
WHERE user_id = 1;

UPDATE user_permissions
SET rewards = TRUE
WHERE user_id = 2;

ALTER TABLE customers
ADD COLUMN last_reward_score INTEGER NOT NULL DEFAULT 0,
ADD COLUMN reward_count INTEGER NOT NULL DEFAULT 0,
ADD COLUMN last_reward_at TIMESTAMPTZ;