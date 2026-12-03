-- Local test data only. Run once against an empty/non-production KasKita database.
-- Developer accounts and the "Devloper" role are intentionally not seeded.
START TRANSACTION;

INSERT INTO `roles` (`name`, `description`)
VALUES
  ('owner', 'Akun owner untuk pengujian'),
  ('cashier', 'Akun cashier untuk pengujian')
ON DUPLICATE KEY UPDATE `name` = VALUES(`name`);

INSERT INTO `permissions` (`name`, `description`)
VALUES
  ('transaction:read', 'Membaca transaksi'),
  ('transaction:write', 'Mencatat transaksi'),
  ('category:manage', 'Mengelola kategori'),
  ('user:manage', 'Mengelola akun cashier')
ON DUPLICATE KEY UPDATE `name` = VALUES(`name`);

INSERT INTO `transaction_types` (`name`, `description`)
VALUES
  ('income', 'Pemasukan'),
  ('expense', 'Pengeluaran')
ON DUPLICATE KEY UPDATE `name` = VALUES(`name`);

INSERT IGNORE INTO `role_permissions` (`role_id`, `permission_id`)
SELECT r.`id`, p.`id`
FROM `roles` r
JOIN `permissions` p ON
  (r.`name` = 'cashier' AND p.`name` IN ('transaction:read', 'transaction:write'))
  OR (r.`name` = 'owner' AND p.`name` IN ('category:manage', 'user:manage'));

INSERT INTO `categories` (`name`, `type_id`)
SELECT seed.`name`, tt.`id`
FROM (
  SELECT 'Penjualan Test' AS `name`, 'income' AS `type_name`
  UNION ALL
  SELECT 'Belanja Test', 'expense'
) seed
JOIN `transaction_types` tt ON tt.`name` = seed.`type_name`
WHERE NOT EXISTS (
  SELECT 1 FROM `categories` c
  WHERE c.`type_id` = tt.`id` AND c.`name` = seed.`name`
);

INSERT INTO `users` (`name`, `email`, `password`, `role_id`)
SELECT seed.`name`, seed.`email`, seed.`password`, r.`id`
FROM (
  SELECT
    'Owner Test' AS `name`,
    'owner.testing@example.local' AS `email`,
    '$2b$12$bXN5QrRGF1x4.EUuwV/8g.kFjtRlmzDJB5zlzhfrVg8gtv10ob2LW' AS `password`,
    'owner' AS `role_name`
  UNION ALL
  SELECT
    'Cashier Test',
    'cashier.testing@example.local',
    '$2b$12$bXN5QrRGF1x4.EUuwV/8g.kFjtRlmzDJB5zlzhfrVg8gtv10ob2LW',
    'cashier'
) seed
JOIN `roles` r ON r.`name` = seed.`role_name`
ON DUPLICATE KEY UPDATE
  `name` = VALUES(`name`),
  `password` = VALUES(`password`),
  `role_id` = VALUES(`role_id`);

INSERT INTO `transactions`
  (`user_id`, `category_id`, `amount`, `description`, `transaction_date`)
SELECT u.`id`, c.`id`, seed.`amount`, seed.`description`, CURRENT_TIMESTAMP
FROM (
  SELECT 'cashier.testing@example.local' AS `email`, 'Penjualan Test' AS `category_name`,
    250000 AS `amount`, 'Transaksi pemasukan dummy' AS `description`
  UNION ALL
  SELECT 'cashier.testing@example.local', 'Belanja Test', 75000, 'Transaksi pengeluaran dummy'
) seed
JOIN `users` u ON u.`email` = seed.`email`
JOIN `categories` c ON c.`name` = seed.`category_name`;

INSERT INTO `receipts` (`transaction_id`, `file_url`)
SELECT t.`id`, CONCAT('https://example.invalid/receipts/', t.`id`, '.jpg')
FROM `transactions` t
WHERE t.`description` IN ('Transaksi pemasukan dummy', 'Transaksi pengeluaran dummy')
  AND NOT EXISTS (
    SELECT 1 FROM `receipts` r WHERE r.`transaction_id` = t.`id`
  );

COMMIT;

-- Login password for both seeded accounts: KasKitaTesting123!
