require('dotenv').config();
const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const path = require('path');

const routes = require('./routes');
const { errorHandler, notFound } = require('./middleware/errorHandler');

const app = express();

// ============ CORS CONFIGURATION (SANGAT PERMISIF) ============
app.use(cors({
  origin: function (origin, callback) {
    // Izinkan request tanpa origin (seperti Postman, server-to-server)
    if (!origin) return callback(null, true);
    
    // Izinkan semua domain netlify, railway, dan localhost
    if (origin.includes('netlify.app') || origin.includes('localhost') || origin.includes('railway.app')) {
      callback(null, true);
    } else {
      console.log('Diblokir CORS untuk origin:', origin);
      callback(new Error('Origin tidak diizinkan oleh kebijakan CORS.'));
    }
  },
  credentials: true,
}));

// ============ MIDDLEWARE ============
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(morgan('dev'));

// Static files
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// ============ ROUTES ============
app.get('/', (req, res) => {
  res.json({ success: true, message: 'PerpusKu API Server Berjalan' });
});
app.use('/api', routes);

// ============ ERROR HANDLERS ============
app.use(notFound);
app.use(errorHandler);

// ============ START SERVER ============
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`🚀 PerpusKu API berjalan di port ${PORT}`);
});