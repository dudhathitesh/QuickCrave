require('dotenv').config();

module.exports = {
    PORT: process.env.PORT || 3000,
    // MONGO_URI: process.env.MONGO_URI || 'mongodb://localhost:27017/bakery-bliss',
    MONGO_URI: process.env.MONGO_URI || 'mongodb://localhost:27017/QuickCrave',
    JWT_SECRET: process.env.JWT_SECRET || '7607a8845d76242a48d4acea024a7fbb',
    JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || '5m'
};
