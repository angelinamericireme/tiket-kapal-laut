import mysql from 'mysql2/promise';
import dotenv from 'dotenv';
dotenv.config();

async function checkStructure() {
    try {
        const connection = await mysql.createConnection({
            host: process.env.DB_HOST || 'localhost',
            user: process.env.DB_USER || 'root',
            password: process.env.DB_PASS || '',
            database: process.env.DB_NAME || 'tiket kapal'
        });

        console.log("--- COLUMNS: pembayaran ---");
        try {
            const [cols] = await connection.query("DESCRIBE pembayaran");
            cols.forEach(c => console.log(c.Field));
        } catch (e) { console.log(e.message); }

        console.log("--- COLUMNS: notifikasi ---");
        try {
            const [cols2] = await connection.query("DESCRIBE notifikasi");
            cols2.forEach(c => console.log(c.Field));
        } catch (e) { console.log(e.message); }

        await connection.end();
    } catch (err) {
        console.error(err);
    }
}

checkStructure();
