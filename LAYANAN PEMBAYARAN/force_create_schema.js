import mysql from 'mysql2/promise';
import dotenv from 'dotenv';
dotenv.config();

async function forceCreate() {
    try {
        const connection = await mysql.createConnection({
            host: process.env.DB_HOST || 'localhost',
            user: process.env.DB_USER || 'root',
            password: process.env.DB_PASS || '',
            database: process.env.DB_NAME || 'tiket kapal'
        });

        console.log("Connected. Creating tables if not exist...");

        await connection.query(`
            CREATE TABLE IF NOT EXISTS pembayaran (
                id VARCHAR(36) PRIMARY KEY,
                tiket_id VARCHAR(36) NOT NULL,
                total DECIMAL(10, 2),
                metode VARCHAR(20),
                status VARCHAR(20) DEFAULT 'PENDING',
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        `);
        console.log("Table 'pembayaran' ensured.");

        await connection.query(`
            CREATE TABLE IF NOT EXISTS notifikasi (
                id VARCHAR(36) PRIMARY KEY,
                user_id VARCHAR(36),
                message TEXT,
                is_read BOOLEAN DEFAULT FALSE,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        `);
        console.log("Table 'notifikasi' ensured.");

        await connection.end();
    } catch (err) {
        console.error("Schema Create Error:", err);
    }
}

forceCreate();
