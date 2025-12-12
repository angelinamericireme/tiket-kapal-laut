// index.js (di dalam folder USERS SERVICE)

import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { v4 as uuidv4 } from 'uuid';
import { pool } from './db.js';
import morgan from 'morgan';
import dotenv from 'dotenv';

dotenv.config();

// 1. Inisialisasi Aplikasi & Middleware
const app = express();
app.use(express.json()); // Middleware untuk parsing JSON body
app.use(morgan('dev')); // Middleware logging

const JWT_SECRET = process.env.JWT_SECRET || 'secretjwtdefault';
const PORT = process.env.PORT || 8001;

const router = express.Router();

// --- Endpoint Status ---
// Digunakan untuk mengecek apakah layanan berjalan dengan baik
router.get('/', (req, res) => {
    res.status(200).json({
        service: 'User Service',
        status: 'Running Healthy',
        message: 'Layanan user berjalan dan merespons dengan benar.'
    });
});

// --- Endpoint Pendaftaran Pengguna Baru ---
// Menerima (nama, email, password, phone)
router.post('/register', async (req, res) => {
    console.log("Received registration request:", req.body);
    try {
        const { nama, email, password, phone } = req.body;

        // Validasi input dasar: memastikan semua field penting ada
        if (!nama || !email || !password || !phone) {
            return res.status(400).json({ error: 'nama, email, password, and phone are required' });
        }

        console.log("Checking if email exists...");
        // Cek apakah email sudah terdaftar (menggunakan COUNT(*) untuk efisiensi)
        const [rows] = await pool.query('SELECT COUNT(*) as count FROM users WHERE email=?', [email]);
        console.log("Email check result:", rows);

        if (rows[0].count > 0) {
            return res.status(400).json({ error: 'email already exists' });
        }

        // Hash password (salt round 10 adalah standar yang aman)
        const hash = await bcrypt.hash(password, 10);
        const id = uuidv4(); // Membuat ID unik UUIDv4

        console.log("Inserting new user...");
        // Masukkan data pengguna ke database
        await pool.query(
            'INSERT INTO users (id, nama, email, password, phone) VALUES (?, ?, ?, ?, ?)',
            [id, nama, email, hash, phone]
        );
        console.log("User inserted!");

        res.status(201).json({
            message: 'User registered successfully',
            user: { id, nama, email }
        });

    } catch (e) {
        console.error('Error during registration:', e);
        // Menggunakan kode kesalahan yang lebih spesifik jika memungkinkan (misalnya, kesalahan DB)
        res.status(500).json({ error: 'server error', details: e.message });
    }
});

// --- Endpoint Login Pengguna ---
// Menerima (email, password)
router.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;

        // Validasi input
        if (!email || !password) {
            return res.status(400).json({ error: 'email and password are required' });
        }

        // Ambil data pengguna berdasarkan email
        const [rows] = await pool.query('SELECT id, nama, email, password FROM users WHERE email=?', [email]);
        // Jika tidak ada pengguna dengan email tersebut
        if (!rows.length) return res.status(401).json({ error: 'Invalid credentials' });

        const user = rows[0];

        // Bandingkan password yang diinput dengan hash di database
        const passwordMatch = await bcrypt.compare(password, user.password);
        if (!passwordMatch) return res.status(401).json({ error: 'Invalid credentials' });

        // Buat token JWT (payload berisi ID dan email pengguna)
        const token = jwt.sign(
            { sub: user.id, email: user.email, name: user.nama },
            JWT_SECRET,
            { expiresIn: '6h' } // Token berlaku selama 6 jam
        );

        res.json({ token });

    } catch (e) {
        console.error('Error during login:', e);
        res.status(500).json({ error: 'server error' });
    }
});

// --- Endpoint Ambil Data Pengguna berdasarkan ID ---
router.get('/:id', async (req, res) => {
    try {
        const id = req.params.id;

        // Ambil data pengguna (PENTING: JANGAN sertakan field 'password')
        const [rows] = await pool.query('SELECT id, nama, email, phone FROM users WHERE id=?', [id]);

        if (!rows.length) return res.status(404).json({ error: 'User not found' });

        res.json(rows[0]);
    } catch (e) {
        console.error('Error fetching user:', e);
        res.status(500).json({ error: 'server error' });
    }
});

// Mount router
app.use('/api/users', router);

// Handle 404
app.use((req, res) => {
    res.status(404).json({
        error: 'Not Found',
        message: `Cannot ${req.method} ${req.originalUrl}`
    });
});


// 4. Menjalankan Server
app.listen(PORT, () => console.log(`🚀 User Service running on http://localhost:${PORT}`));