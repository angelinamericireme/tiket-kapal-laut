// index.js

import express from 'express';
// --- Import Router ---
import jadwalRouter from './jadwal.js';
// --- Import utility ---
import morgan from 'morgan';
import dotenv from 'dotenv';

dotenv.config();

const app = express();

// Middleware
app.use(express.json());
app.use(morgan('dev'));

// --- Rute Kesehatan Server ---
app.get('/', (req, res) => {
    res.status(200).json({
        service: 'Jadwal Service',
        status: 'Running Healthy',
        message: 'Layanan jadwal berjalan dan merespons dengan benar.'
    });
});

//Mendaftarkan Router: Semua rute di jadwal.js kini memiliki awalan /api/jadwal
app.use('/api/jadwal', jadwalRouter);

// --- Rute Penanganan 404 ---
app.use((req, res, next) => {
    res.status(404).json({
        error: 'Not Found',
        message: `Cannot ${req.method} ${req.originalUrl}`
    });
});

const port = process.env.PORT || 8000;

app.listen(port, () => {
    console.log(`Jadwal Service running on port ${port}`);
    console.log(`Testing endpoint: http://localhost:${port}/api/jadwal/schedules`);
}); 