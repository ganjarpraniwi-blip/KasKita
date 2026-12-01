-- One-time migration for the existing db_kaskita schema in Aiven.
-- Take a backup and run the preflight checks in README.md before executing.
-- This preserves the legacy role_id and receipt_image columns for rollback.

ALTER TABLE `users`
    ADD COLUMN `role` ENUM('owner', 'cashier') NULL AFTER `password`;

UPDATE `users` AS u
LEFT JOIN `roles` AS r ON r.`id` = u.`role_id`
SET u.`role` = CASE LOWER(COALESCE(r.`role_name`, 'cashier'))
    WHEN 'owner' THEN 'owner'
    ELSE 'cashier'
END;

ALTER TABLE `users`
    MODIFY COLUMN `role` ENUM('owner', 'cashier') NOT NULL DEFAULT 'cashier',
    MODIFY COLUMN `name` VARCHAR(120) NOT NULL,
    MODIFY COLUMN `email` VARCHAR(254) NOT NULL;

ALTER TABLE `users`
    DROP FOREIGN KEY `users_ibfk_1`;

ALTER TABLE `categories`
    MODIFY COLUMN `name` VARCHAR(120) NOT NULL;

ALTER TABLE `transactions`
    ADD COLUMN `transaction_date` TIMESTAMP(0) NULL DEFAULT NULL AFTER `description`;

UPDATE `transactions`
SET `transaction_date` = `created_at`
WHERE `transaction_date` IS NULL;

ALTER TABLE `transactions`
    DROP FOREIGN KEY `transactions_ibfk_1`,
    DROP FOREIGN KEY `transactions_ibfk_2`;

ALTER TABLE `transactions`
    MODIFY COLUMN `transaction_date` TIMESTAMP(0) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    MODIFY COLUMN `amount` DECIMAL(15, 2) NOT NULL,
    ADD KEY `transactions_user_id_created_at_idx` (`user_id`, `created_at`),
    ADD KEY `transactions_category_id_idx` (`category_id`),
    ADD CONSTRAINT `transactions_user_id_fkey`
        FOREIGN KEY (`user_id`) REFERENCES `users` (`id`)
        ON DELETE RESTRICT ON UPDATE CASCADE,
    ADD CONSTRAINT `transactions_category_id_fkey`
        FOREIGN KEY (`category_id`) REFERENCES `categories` (`id`)
        ON DELETE RESTRICT ON UPDATE CASCADE,
    ADD CONSTRAINT `transactions_amount_positive_check`
        CHECK (`amount` > 0);

CREATE TABLE `receipts` (
    `id` INT NOT NULL AUTO_INCREMENT,
    `transaction_id` INT NOT NULL,
    `file_url` VARCHAR(2048) NOT NULL,
    `public_id` VARCHAR(255) NULL,
    `created_at` TIMESTAMP(0) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (`id`),
    KEY `receipts_transaction_id_idx` (`transaction_id`),
    CONSTRAINT `receipts_transaction_id_fkey`
        FOREIGN KEY (`transaction_id`) REFERENCES `transactions` (`id`)
        ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO `receipts` (`transaction_id`, `file_url`, `created_at`)
SELECT t.`id`, t.`receipt_image`, t.`created_at`
FROM `transactions` AS t
WHERE t.`receipt_image` IS NOT NULL
  AND t.`receipt_image` <> '';
