import mysql from 'mysql2/promise';

async function checkDatabase() {
    try {
        // First, connect without specifying a database
        const connection = await mysql.createConnection({
            host: 'localhost',
            user: 'root',
            password: '',
            connectTimeout: 10000
        });

        console.log('✓ Connected to MySQL server');

        // List all databases
        const [databases] = await connection.query('SHOW DATABASES');
        console.log('\nAvailable databases:');
        databases.forEach(db => {
            console.log(' -', Object.values(db)[0]);
        });

        // Try to use the database
        try {
            await connection.query('USE `tiket kapal`');
            console.log('\n✓ Database "tiket kapal" exists and is accessible');

            const [tables] = await connection.query('SHOW TABLES');
            console.log('\nTables in database:');
            tables.forEach(t => {
                console.log(' -', Object.values(t)[0]);
            });

            const [schedules] = await connection.query('SELECT * FROM jadwal LIMIT 5');
            console.log('\nSample schedules:', schedules.length, 'records');
            if (schedules.length > 0) {
                console.log('First record:', schedules[0]);
            }
        } catch (e) {
            console.error('\n✗ Error accessing database:', e.message);
        }

        await connection.end();
    } catch (e) {
        console.error('✗ Connection error:', e.message);
        console.error('Full error:', e);
    }
}

checkDatabase();
