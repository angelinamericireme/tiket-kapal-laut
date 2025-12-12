// GERBANG API/index.js
require('dotenv').config();
const express = require('express');
const { createProxyMiddleware } = require('http-proxy-middleware');
const morgan = require('morgan');

const app = express();
app.use(morgan('dev'));

// --- CORS Middleware ---
app.use((req, res, next) => {
    res.header('Access-Control-Allow-Origin', '*');
    res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
    res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept, Authorization');
    if (req.method === 'OPTIONS') {
        return res.status(200).send();
    }
    next();
});

// Use 127.0.0.1 to avoid Node.js 17+ localhost (IPv6) resolution issues
const USER_URL = process.env.USER_URL || 'http://127.0.0.1:3001';
const JADWAL_URL = process.env.JADWAL_URL || 'http://127.0.0.1:8000';
const TICKET_URL = process.env.TICKET_URL || 'http://127.0.0.1:8001';
const PAYMENT_URL = process.env.PAYMENT_URL || 'http://127.0.0.1:3004';
const NOTIF_URL = process.env.NOTIF_URL || 'http://127.0.0.1:3005';

app.use('/api/users', createProxyMiddleware({ target: USER_URL, changeOrigin: true }));
app.use('/api/jadwal', createProxyMiddleware({ target: JADWAL_URL, changeOrigin: false }));
app.use('/api/tiket', createProxyMiddleware({ target: TICKET_URL, changeOrigin: true }));
app.use('/api/payment', createProxyMiddleware({ target: PAYMENT_URL, changeOrigin: true }));
app.use('/api/notify', createProxyMiddleware({ target: NOTIF_URL, changeOrigin: true }));

app.get('/', (req, res) => res.send('API Gateway for Tiket Kapal Microservice'));

const port = process.env.PORT || 3000;
app.listen(port, () => console.log(`API Gateway running on ${port}`));
