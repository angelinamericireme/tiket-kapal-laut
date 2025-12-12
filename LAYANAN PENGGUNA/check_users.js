import { pool } from './db.js';

async function checkUsers() {
    try {
        const [users] = await pool.query('SELECT * FROM users');
        console.log('Users:', users);
        process.exit(0);
    } catch (e) {
        console.error(e);
        process.exit(1);
    }
}

checkUsers();
