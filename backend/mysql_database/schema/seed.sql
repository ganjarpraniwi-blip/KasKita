INSERT INTO `categories` (`name`, `type`)
SELECT seed.`name`, seed.`type`
FROM (
    SELECT 'Penjualan Tunai' AS `name`, 'income' AS `type`
    UNION ALL SELECT 'Pendapatan Jasa', 'income'
    UNION ALL SELECT 'Pembelian Bahan Baku', 'expense'
    UNION ALL SELECT 'Biaya Utilitas (Listrik/Air/Internet)', 'expense'
    UNION ALL SELECT 'Gaji Karyawan', 'expense'
) AS seed
WHERE NOT EXISTS (
    SELECT 1
    FROM `categories` AS existing
    WHERE existing.`name` = seed.`name`
      AND existing.`type` = seed.`type`
);
