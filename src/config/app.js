const express = require('express');
const cors = require('cors');
const path = require('path');
const swaggerUi = require('swagger-ui-express');
require('dotenv').config();

const db = require('./db');
const swaggerSpec = require('./swagger');
const chatbotRoutes = require('../routes/chatbotRoutes');

const app = express();
app.use(cors());
app.use(express.json());

// Endpoint cek koneksi server & database
app.get('/api/health', async (req, res) => {
    try {
        await db.query('SELECT 1');
        res.json({ status: 'ok', message: 'Server Hargaloka & PostgreSQL terhubung!' });
    } catch (error) {
        res.status(500).json({ status: 'error', message: error.message });
    }
});

// Swagger UI
app.use(
  '/api-docs',
  swaggerUi.serve,
  swaggerUi.setup(swaggerSpec, {
    customCssUrl: 'https://cdnjs.cloudflare.com/ajax/libs/swagger-ui/5.17.14/swagger-ui.min.css',
    customJs: [
      'https://cdnjs.cloudflare.com/ajax/libs/swagger-ui/5.17.14/swagger-ui-bundle.min.js',
      'https://cdnjs.cloudflare.com/ajax/libs/swagger-ui/5.17.14/swagger-ui-standalone-preset.min.js',
    ],
  })
);

// Tampilan UI Chatbot
app.use(express.static(path.join(__dirname, '../../public')));
app.get('/chatbot', (req, res) => {
    res.sendFile(path.join(__dirname, '../../public/chatbot.html'));
});

// API Routes
app.use('/api/auth', require('../routes/authRoutes'));
app.use('/api/categories', require('../routes/categoryRoutes'));
app.use('/api/stores', require('../routes/storeRoutes'));
app.use('/api/products', require('../routes/productRoutes'));
app.use('/api/price-reports', require('../routes/reportRoutes'));
app.use('/api/watchlists', require('../routes/watchlistRoutes'));
app.use('/api/chatbot', chatbotRoutes);

// Endpoint yang tidak dikenal (WAJIB di bawah semua route)
app.use((req, res) => {
    res.status(404).json({ message: 'Endpoint tidak ditemukan' });
});

// Penangkap error terakhir (misalnya JSON rusak) agar server tidak crash
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
    if (err.type === 'entity.parse.failed') {
        return res.status(400).json({ message: 'Format JSON tidak valid' });
    }
    return res.status(500).json({ message: 'Terjadi kesalahan server', error: err.message });
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
    console.log(`Server berjalan di http://localhost:${PORT}`);
});