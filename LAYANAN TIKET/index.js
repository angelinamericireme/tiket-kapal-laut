import express from 'express';
import { v4 as uuidv4 } from 'uuid';
import { pool } from './db.js';
import morgan from 'morgan';
import dotenv from 'dotenv';
dotenv.config();

const app = express();
app.use(express.json());
app.use(morgan('dev'));

const router = express.Router();

// 🚀 Endpoint Sambutan/Root
router.get('/', (req, res) => {
  res.json({
    service: 'Ticketing Service',
    status: 'Running',
    version: '1.0',
    endpoints: {
      post: '/pesan',
      get_user_tickets: '/user/:user_id',
      get_ticket_by_id: '/:id',
      post_update_status: '/:id/status'
    }
  });
});

// Create ticket (Pesan Tiket)
router.post('/pesan', async (req, res) => {
  try {
    const { user_id, subject, description, status = 'open', priority = 'medium' } = req.body;

    if (!user_id || !subject || !description)
      return res.status(400).json({ error: 'user_id, subject & description required' });

    const id = uuidv4();

    await pool.query(
      `INSERT INTO tiket 
      (id, user_id, subject, description, status, priority, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, NOW(), NOW())`,
      [id, user_id, subject, description, status, priority]
    );

    res.status(201).json({ ticket_id: id, message: 'Ticket created successfully' });
  } catch (e) {
    console.error(e.response?.data || e.message);
    res.status(500).json({ error: 'failed' });
  }
});

// Get all tickets for a user
router.get('/user/:user_id', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM tiket WHERE user_id = ?', [req.params.user_id]);
    res.json(rows);
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'failed to fetch tickets' });
  }
});

// Get ticket by id
router.get('/:id', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM tiket WHERE id = ?', [req.params.id]);
    if (!rows.length) return res.status(404).json({ error: 'not found' });
    res.json(rows[0]);
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'failed to fetch ticket' });
  }
});

// Update ticket status
router.post('/:id/status', async (req, res) => {
  try {
    const { status, closed_at } = req.body;
    if (!status) return res.status(400).json({ error: 'status is required' });

    let query = 'UPDATE tiket SET status = ?, updated_at = NOW()';
    const params = [status];

    if (closed_at) {
      query += ', closed_at = ?';
      params.push(closed_at);
    }

    query += ' WHERE id = ?';
    params.push(req.params.id);

    await pool.query(query, params);
    res.json({ ok: true, message: 'Status updated' });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'failed to update status' });
  }
});

// Mount Routes
app.use('/api/tiket', router);

// 404 Handler
app.use((req, res) => {
  res.status(404).json({
    error: 'Not Found',
    message: `Cannot ${req.method} ${req.originalUrl}`
  });
});

const port = process.env.PORT || 8001;

app.listen(port, () => console.log(`Ticketing Service running on port ${port}`));