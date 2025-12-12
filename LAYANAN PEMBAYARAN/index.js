import express from 'express';
import { v4 as uuidv4 } from 'uuid';
import { pool } from './db.js';
import morgan from 'morgan';
import dotenv from 'dotenv';
import axios from 'axios';

dotenv.config();

const app = express();
app.use(express.json());
app.use(morgan('dev'));

const NOTIF_SERVICE_URL = process.env.NOTIF_SERVICE_URL || 'http://localhost:3005';

const router = express.Router();

// 1. Create Payment
router.post('/create', async (req, res) => {
  const { ticket_id, amount, method } = req.body;

  if (!ticket_id || !amount || !method) {
    return res.status(400).json({ error: 'ticket_id, amount, and method are required' });
  }

  const id = uuidv4();

  try {
    // FIX: Removed 'metode' from INSERT because the existing table doesn't have it.
    await pool.query(
      'INSERT INTO pembayaran (id, tiket_id, total, status, created_at) VALUES (?, ?, ?, ?, NOW())',
      [id, ticket_id, amount, 'PENDING']
    );

    res.json({
      payment_id: id,
      status: 'PENDING',
      message: 'Payment created. Please proceed with payment.',
      amount: amount,
      method: method,
      virtual_account: '1234567890'
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Database error' });
  }
});

// 2. Confirm Payment
router.post('/confirm', async (req, res) => {
  const { payment_id } = req.body;

  try {
    await pool.query('UPDATE pembayaran SET status=? WHERE id=?', ['SUCCESS', payment_id]);

    const [rows] = await pool.query('SELECT tiket_id, total FROM pembayaran WHERE id=?', [payment_id]);
    if (rows.length > 0) {
      const ticketId = rows[0].tiket_id;

      await pool.query('UPDATE tiket SET status=? WHERE id=?', ['PAID', ticketId]);

      const [ticketRows] = await pool.query('SELECT user_id FROM tiket WHERE id=?', [ticketId]);
      if (ticketRows.length > 0) {
        const userId = ticketRows[0].user_id;

        try {
          await axios.post(`${NOTIF_SERVICE_URL}/api/notify/send`, {
            user_id: userId,
            type: 'PAYMENT_SUCCESS',
            payload: {
              message: `Pembayaran tiket ${ticketId} berhasil sebesar Rp ${rows[0].total}.`,
              ticket_id: ticketId
            }
          });
        } catch (notifErr) {
          console.error("Failed to send notification:", notifErr.message);
        }
      }
    }

    res.json({ status: 'SUCCESS' });

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Confirmation failed' });
  }
});

router.get('/status/:id', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM pembayaran WHERE id=?', [req.params.id]);
    if (rows.length === 0) return res.status(404).json({ error: 'Payment not found' });
    res.json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// MOUNT ROUTER
app.use('/api/payment', router);

const port = process.env.PORT || 3004;
app.listen(port, () => console.log(`Payment Service running on ${port}`));
