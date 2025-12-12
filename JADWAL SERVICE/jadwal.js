// jadwal.js

import express from 'express';
import { pool } from './db.js'; 
// Catatan: Pastikan Anda telah menghapus import { v4 as uuidv4 } dari file ini
const router = express.Router(); 

// --- GET Semua Jadwal (dengan Filtering & Pagination): /schedules ---
router.get('/schedules', async (req, res) => {
    const { asal, tujuan, limit, offset } = req.query; 

    let sql = 'SELECT * FROM jadwal WHERE 1=1';
    const params = [];

    if (asal) {
        sql += ' AND asal = ?';
        params.push(asal);
    }

    if (tujuan) {
        sql += ' AND tujuan = ?';
        params.push(tujuan);
    }
    
    sql += ' ORDER BY tanggal_berangkat, jam_berangkat';

    const pageLimit = parseInt(limit) || 20; 
    const pageOffset = parseInt(offset) || 0; 
    sql += ' LIMIT ? OFFSET ?';
    params.push(pageLimit, pageOffset);

    try {
        const [rows] = await pool.query(sql, params);
        res.status(200).json(rows);
    } catch (e) {
        console.error("Error fetching schedules:", e);
        res.status(500).json({ error: 'Server error when fetching schedules', detail: e.message });
    }
});

// --- GET Jadwal berdasarkan ID: /schedules/:id ---
router.get('/schedules/:id', async (req, res) => {
    try {
        // ID diambil sebagai INT
        const [rows] = await pool.query('SELECT * FROM jadwal WHERE id=?', [req.params.id]);
        
        if (rows.length === 0) {
            return res.status(404).json({ error: 'Jadwal not found' });
        }
        res.status(200).json(rows[0]); 
    } catch (e) {
        console.error("Error fetching schedule by ID:", e);
        res.status(500).json({ error: 'Server error', detail: e.message });
    }
});

// --- POST Tambah Jadwal Baru: /schedules ---
router.post('/schedules', async (req, res) => {
    const { 
        idkapal, asal, tujuan, 
        tanggal_berangkat, jam_berangkat, 
        harga, available_seats 
    } = req.body;
    
    const created_at = new Date(); 
    
    if (!idkapal || !asal || !tujuan || !tanggal_berangkat || !jam_berangkat || !harga) {
        return res.status(400).json({ error: 'Missing required fields.' });
    }

    try {
        // SUDAH BENAR: Kolom 'id' dihilangkan dari daftar INSERT
        const query = `
            INSERT INTO jadwal 
            (idkapal, asal, tujuan, tanggal_berangkat, jam_berangkat, harga, available_seats, created_at) 
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        `;
        
        const [result] = await pool.query(query,
            [
                idkapal, asal, tujuan, 
                tanggal_berangkat, jam_berangkat, 
                harga, available_seats || 0, created_at
            ]
        );
        
        // SUDAH BENAR: Mengambil ID INT yang baru dibuat
        const newId = result.insertId; 
        
        res.status(201).json({ 
            message: 'Jadwal created successfully',
            id: newId, 
            data: { idkapal, asal, tujuan, tanggal_berangkat, jam_berangkat, harga, available_seats: available_seats || 0 }
        });
    } catch (e) {
        console.error("Error creating new schedule:", e);
        res.status(500).json({ 
            error: 'Server error when creating schedule', 
            detail: e.message 
        });
    }
});

// --- POST Decrement Seats: /schedules/:id/decrement ---
router.post('/schedules/:id/decrement', async (req, res) => {
    const conn = await pool.getConnection();
    try {
        await conn.beginTransaction(); 

        const [rows] = await conn.query('SELECT available_seats FROM jadwal WHERE id=? FOR UPDATE', [req.params.id]);
        
        if (rows.length === 0) { 
            await conn.rollback(); 
            return res.status(404).json({ error: 'Jadwal not found' }); 
        }

        const currentSeats = rows[0].available_seats;
        
        if (currentSeats <= 0) { 
            await conn.rollback(); 
            return res.status(400).json({ error: 'No available seats left' }); 
        }

        await conn.query('UPDATE jadwal SET available_seats=available_seats-1 WHERE id=?', [req.params.id]);
        
        await conn.commit(); 
        
        res.status(200).json({ 
            ok: true,
            message: 'Seat decremented successfully',
            new_available_seats: currentSeats - 1 
        });
    } catch (e) { 
        await conn.rollback();
        console.error("Error decrementing seats:", e);
        res.status(500).json({ 
            error: 'Transaction server error', 
            detail: e.message 
        }); 
    } finally { 
        conn.release(); 
    }
});

export default router;