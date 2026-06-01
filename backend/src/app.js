const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');

// Import Routes
const authRoutes = require('./routes/auth.routes');
const productRoutes = require('./routes/product.routes');
const orderRoutes = require('./routes/order.routes');
const adminRoutes = require('./routes/admin.routes');
const deliveryRoutes = require('./routes/delivery.routes');
const categoryRoutes = require('./routes/category.routes');
const contactRoutes = require('./routes/contact.routes');
const paymentRoutes = require('./routes/payment.routes');
const reviewRoutes = require('./routes/review.routes');

// Connect Database
connectDB().then(() => {
    require('./utils/seedCategories')();
});

const app = express();

// Middleware
app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));

// Custom API Logger Middleware
app.use((req, res, next) => {
    const start = Date.now();
    res.on('finish', () => {
        const duration = Date.now() - start;
        const status = res.statusCode;
        let statusColor = '\x1b[32m'; // Green for 2xx
        if (status >= 400) statusColor = '\x1b[31m'; // Red for 4xx/5xx
        if (status >= 300 && status < 400) statusColor = '\x1b[33m'; // Yellow for 3xx
        
        console.log(`[API] ${req.method} ${req.originalUrl} - ${statusColor}${status}\x1b[0m (${duration}ms)`);
    });
    next();
});

// Serve static files from upload directory
app.use('/upload', express.static('upload'));

// Route Definitions
app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/delivery', deliveryRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/contact', contactRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/reviews', reviewRoutes);

// Health Check
app.get('/', (req, res) => {
    res.send({ message: 'QuickCrave API is running...' });
});

// Error handling middleware
app.use((err, req, res, next) => {
    console.error('Error details:', err);
    res.status(500).send({ message: err.message || 'Something went wrong!' });
});

module.exports = app;
