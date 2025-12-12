import { pool } from './db.js';

async function check() {
    try {
        console.log('Checking database connection...');
        const connection = await pool.getConnection();
        console.log('Connected!');

        const [tables] = await connection.query('SHOW TABLES');
        console.log('Tables:', tables.map(t => Object.values(t)[0]));

        const [users] = await connection.query('SELECT COUNT(*) as count FROM users');
        console.log('Users count:', users[0].count);

        const [jadwal] = await connection.query('SELECT COUNT(*) as count FROM jadwal');
        console.log('Jadwal count:', jadwal[0].count);

        connection.release();
        process.exit(0);
    } catch (e) {
        console.error('Error:', e.message);
        process.exit(1);
    }
}

check();
