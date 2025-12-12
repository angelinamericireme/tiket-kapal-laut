import mysql from 'mysql2/promise';
import dotenv from 'dotenv';
import { v4 as uuidv4 } from 'uuid';
dotenv.config();

async function testInsert() {
    try {
        const connection = await mysql.createConnection({
            host: process.env.DB_HOST || 'localhost',
            user: process.env.DB_USER || 'root',
            password: process.env.DB_PASS || '',
            database: process.env.DB_NAME || 'tiket kapal'
        });

        console.log("Connected to DB.");

        const id = uuidv4();
        const ticket_id = 'test_ticket';
        const amount = 10000;
        const method = 'CASH';

        console.log("Attempting INSERT...");
        await connection.query(
            'INSERT INTO pembayaran (id, tiket_id, total, metode, status, created_at) VALUES (?, ?, ?, ?, ?, NOW())',
            [id, ticket_id, amount, method, 'PENDING']
        );
        console.log("INSERT SUCCESS!");
        await connection.end();
    } catch (err) {
        console.error("INSERT FAILED:");
        console.error(err);
    }
}

testInsert();
