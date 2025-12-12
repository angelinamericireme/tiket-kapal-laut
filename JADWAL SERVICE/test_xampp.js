import mysql from 'mysql2/promise';

async function testXAMPPConnection() {
    const configs = [
        {
            name: 'Config 1: localhost with socket',
            config: {
                host: 'localhost',
                user: 'root',
                password: '',
                socketPath: '/tmp/mysql.sock',
                connectTimeout: 10000
            }
        },
        {
            name: 'Config 2: localhost without socket',
            config: {
                host: 'localhost',
                user: 'root',
                password: '',
                connectTimeout: 10000
            }
        },
        {
            name: 'Config 3: 127.0.0.1',
            config: {
                host: '127.0.0.1',
                port: 3306,
                user: 'root',
                password: '',
                connectTimeout: 10000
            }
        },
        {
            name: 'Config 4: localhost with port',
            config: {
                host: 'localhost',
                port: 3306,
                user: 'root',
                password: '',
                connectTimeout: 10000
            }
        }
    ];

    for (const { name, config } of configs) {
        try {
            console.log(`\n--- Testing ${name} ---`);
            console.log('Config:', JSON.stringify(config, null, 2));

            const connection = await mysql.createConnection(config);
            console.log('✓ Connected successfully!');

            const [databases] = await connection.query('SHOW DATABASES');
            console.log('✓ Databases:', databases.map(db => Object.values(db)[0]).join(', '));

            await connection.end();
            console.log('✓ This configuration works!\n');

            // If successful, try to use the database
            const dbConnection = await mysql.createConnection({
                ...config,
                database: 'tiket kapal'
            });

            const [tables] = await dbConnection.query('SHOW TABLES');
            console.log('✓ Tables in "tiket kapal":', tables.map(t => Object.values(t)[0]).join(', '));

            const [schedules] = await dbConnection.query('SELECT COUNT(*) as count FROM jadwal');
            console.log('✓ Jadwal records:', schedules[0].count);

            await dbConnection.end();

            console.log('\n=== SUCCESS! Use this configuration ===');
            console.log(JSON.stringify(config, null, 2));
            break;

        } catch (e) {
            console.log('✗ Failed:', e.message);
        }
    }
}

testXAMPPConnection();
