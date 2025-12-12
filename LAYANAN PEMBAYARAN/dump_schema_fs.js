import mysql from 'mysql2/promise';
import dotenv from 'dotenv';
import fs from 'fs';
dotenv.config();

async function check() {
    try {
        const connection = await mysql.createConnection({
            host: process.env.DB_HOST || 'localhost',
            user: process.env.DB_USER || 'root',
            password: process.env.DB_PASS || '',
            database: process.env.DB_NAME || 'tiket kapal'
        });

        let output = "";

        output += "--- TABLE: pembayaran ---\n";
        try {
            const [cols] = await connection.query("DESCRIBE pembayaran");
            cols.forEach(c => output += c.Field + "\n");
        } catch (e) { output += "Error: " + e.message + "\n"; }

        output += "\n--- TABLE: notifikasi ---\n";
        try {
            const [cols2] = await connection.query("DESCRIBE notifikasi");
            cols2.forEach(c => output += c.Field + "\n");
        } catch (e) { output += "Error: " + e.message + "\n"; }

        fs.writeFileSync('schema_out.txt', output);
        console.log("Done writing structure.");
        await connection.end();
    } catch (err) {
        console.error(err);
    }
}

check();
