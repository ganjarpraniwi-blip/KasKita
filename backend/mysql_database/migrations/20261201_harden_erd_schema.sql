-- One-time hardening migration for a database created from the ERD SQL
-- (users.role, transactions.transaction_date, and receipts already exist).
-- Back up the database and run all preflight checks in README.md first.

ALTER TABLE `users`
    MODIFY COLUMN `name` VARCHAR(120) NOT NULL,
    MODIFY COLUMN `email` VARCHAR(254) NOT NULL,
    MODIFY COLUMN `password` VARCHAR(255) NOT NULL,
    MODIFY COLUMN `role` ENUM('owner', 'cashier') NOT NULL DEFAULT 'cashier',
    MODIFY COLUMN `created_at` TIMESTAMP(0) NOT NULL DEFAULT CURRENT_TIMESTAMP;

ALTER TABLE `categories`
    MODIFY COLUMN `name` VARCHAR(120) NOT NULL,
    MODIFY COLUMN `type` ENUM('income', 'expense') NOT NULL,
    MODIFY COLUMN `created_at` TIMESTAMP(0) NOT NULL DEFAULT CURRENT_TIMESTAMP;

ALTER TABLE `transactions`
    DROP FOREIGN KEY `transactions_ibfk_1`,
    DROP FOREIGN KEY `transactions_ibfk_2`;

ALTER TABLE `transactions`
    MODIFY COLUMN `user_id` INT NOT NULL,
    MODIFY COLUMN `category_id` INT NOT NULL,
    MODIFY COLUMN `amount` DECIMAL(15, 2) NOT NULL,
    MODIFY COLUMN `transaction_date` TIMESTAMP(0) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    MODIFY COLUMN `created_at` TIMESTAMP(0) NOT NULL DEFAULT CURRENT_TIMESTAMP,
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

ALTER TABLE `receipts`
    DROP FOREIGN KEY `receipts_ibfk_1`;

ALTER TABLE `receipts`
    MODIFY COLUMN `transaction_id` INT NOT NULL,
    MODIFY COLUMN `file_url` VARCHAR(2048) NOT NULL,
    MODIFY COLUMN `created_at` TIMESTAMP(0) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    ADD COLUMN `public_id` VARCHAR(255) NULL AFTER `file_url`,
    ADD KEY `receipts_transaction_id_idx` (`transaction_id`),
    ADD CONSTRAINT `receipts_transaction_id_fkey`
        FOREIGN KEY (`transaction_id`) REFERENCES `transactions` (`id`)
        ON DELETE CASCADE ON UPDATE CASCADE;
