import "dotenv/config";
import { PrismaClient } from "@prisma/client";

const adminDatabaseUrl = process.env.ADMIN_DATABASE_URL;

if (!adminDatabaseUrl) {
    throw new Error("ADMIN_DATABBASE_URL is not defined in .env")
}

const prisma = new PrismaClient({
    datasources: {
        db: {
            url: process.env.ADMIN_DATABASE_URL,
        },
    },
});

async function main() {
    try {
        console.log('Connectiing to MySQL Aiven...');
        
        await prisma.$connect();

        const database = await prisma.$queryRaw<
            { SCHEMA_NAME: string }[]
        >`
            SELECT SCHEMA_NAME
            FROM INFORMATION_SCHEMA.SCHEMATA
            WHERE SCHEMA_NAME = 'db_kaskita'
        `;

        if (database.length > 0) {
            console.warn(
                "⚠️ Database db_kaskita already exists. Skipping creation."
            );
            return;
        }
        
        console.log("Creating database db_kaskita...");
        
        await prisma.$executeRawUnsafe(
            "CREATE DATABASE IF NOT EXISTS `db_kaskita`"
        );
        
        console.log("✅ Database db_kaskita created successfully!");
    } catch (eror) {
        console.error("❌ Failed to create database:", eror);
        process.exitCode = 1;
    } finally {
        await prisma.$disconnect();
    }
}

main();