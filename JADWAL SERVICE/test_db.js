import { pool } from './db.js';

async function testConnection() {
    try {
        console.log('Testing database connection...');
        console.log('Config:', {
            host: process.env.DB_HOST || 'localhost',
            user: process.env.DB_USER || 'root',
            database: process.env.DB_NAME || 'tiket kapal'
        });

        const connection = await pool.getConnection();
        console.log('✓ Connected to database successfully!');

        const [tables] = await connection.query('SHOW TABLES');
        console.log('✓ Tables found:', tables.map(t => Object.values(t)[0]));

        const [schedules] = await connection.query('SELECT COUNT(*) as count FROM jadwal');
        console.log('✓ Jadwal records:', schedules[0].count);

        connection.release();
        console.log('✓ All tests passed!');
        process.exit(0);
    } catch (e) {
        console.error('✗ Error:', e.message);
        console.error('Full error:', e);
        process.exit(1);
    }
}

testConnection();
