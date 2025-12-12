import express from 'express';
import morgan from 'morgan';
import dotenv from 'dotenv';
import { v4 as uuidv4 } from 'uuid';
import mysql from 'mysql2/promise';

dotenv.config();

export const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASS || '',
  database: process.env.DB_NAME || 'tiket kapal',
  waitForConnections: true,
  connectionLimit: 10
});

const app = express();
app.use(express.json());
app.use(morgan('dev'));

const router = express.Router();

router.post('/send', async (req, res) => {
  const { user_id, type, payload } = req.body;
  const id = uuidv4();
  const message = payload.message || JSON.stringify(payload);

  console.log('NOTIFY:', { user_id, type, message });

  try {
    await pool.query(
      'INSERT INTO notifikasi (id, user_id, message, is_read, created_at) VALUES (?, ?, ?, ?, NOW())',
      [id, user_id, message, false]
    );
    res.json({ ok: true, id });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to save notification' });
  }
});

router.get('/user/:user_id', async (req, res) => {
  try {
    const [rows] = await pool.query(
      'SELECT * FROM notifikasi WHERE user_id=? ORDER BY created_at DESC',
      [req.params.user_id]
    );
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// MOUNT ROUTER
app.use('/api/notify', router);

const port = process.env.PORT || 3005;
app.listen(port, () => console.log(`Notification Service running on ${port}`));
