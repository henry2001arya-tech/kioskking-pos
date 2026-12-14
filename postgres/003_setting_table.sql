CREATE TABLE settings (

  setting_key TEXT PRIMARY KEY,

  setting_value TEXT
);

INSERT INTO settings (
  setting_key,
  setting_value
)
VALUES

('kiosk_ordering_enabled','true'),

('kitchen_mode','false'),

('game_enabled','true')

ON CONFLICT (setting_key)

DO NOTHING;