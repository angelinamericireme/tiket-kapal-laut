import { pool } from './db.js';

async function setupDatabase() {
    let connection;
    try {
        console.log('🔄 Connecting to database...');
        connection = await pool.getConnection();
        console.log('✅ Connected to database successfully!');

        // Create jadwal table if it doesn't exist
        const createTableQuery = `
            CREATE TABLE IF NOT EXISTS jadwal (
                id INT AUTO_INCREMENT PRIMARY KEY,
                idkapal VARCHAR(50) NOT NULL,
                asal VARCHAR(100) NOT NULL,
                tujuan VARCHAR(100) NOT NULL,
                tanggal_berangkat DATE NOT NULL,
                jam_berangkat TIME NOT NULL,
                harga DECIMAL(10, 2) NOT NULL,
                available_seats INT DEFAULT 0,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                INDEX idx_asal_tujuan (asal, tujuan),
                INDEX idx_tanggal (tanggal_berangkat)
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
        `;

        await connection.query(createTableQuery);
        console.log('✅ Table "jadwal" is ready');

        // Check if table has data
        const [countResult] = await connection.query('SELECT COUNT(*) as count FROM jadwal');
        const count = countResult[0].count;
        console.log(`📊 Current jadwal records: ${count}`);

        // Insert sample data if table is empty
        if (count === 0) {
            console.log('📝 Inserting sample data...');
            const sampleData = [
                ['KPL001', 'Jakarta', 'Surabaya', '2025-12-15', '08:00:00', 250000, 100],
                ['KPL002', 'Jakarta', 'Bali', '2025-12-15', '10:00:00', 350000, 80],
                ['KPL003', 'Surabaya', 'Bali', '2025-12-16', '09:00:00', 200000, 120],
                ['KPL001', 'Jakarta', 'Surabaya', '2025-12-16', '08:00:00', 250000, 100],
                ['KPL004', 'Jakarta', 'Makassar', '2025-12-17', '07:00:00', 450000, 90]
            ];

            const insertQuery = `
                INSERT INTO jadwal 
                (idkapal, asal, tujuan, tanggal_berangkat, jam_berangkat, harga, available_seats) 
                VALUES ?
            `;

            await connection.query(insertQuery, [sampleData]);
            console.log('✅ Sample data inserted successfully');

            const [newCount] = await connection.query('SELECT COUNT(*) as count FROM jadwal');
            console.log(`📊 Total jadwal records: ${newCount[0].count}`);
        }

        // Display sample records
        const [sampleRecords] = await connection.query('SELECT * FROM jadwal LIMIT 5');
        console.log('\n📋 Sample records:');
        console.table(sampleRecords);

        console.log('\n✅ Database setup completed successfully!');
        console.log('🚀 You can now start the JADWAL SERVICE');

    } catch (error) {
        console.error('❌ Error setting up database:', error.message);
        console.error('Full error:', error);
        process.exit(1);
    } finally {
        if (connection) {
            connection.release();
        }
        await pool.end();
        process.exit(0);
    }
}

setupDatabase();
