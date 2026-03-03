'use strict';

require('dotenv').config();

const app = require('./app');
const { sequelize } = require('./models');

const PORT = process.env.PORT || 3000;

const startServer = async () => {
    try {
        await sequelize.authenticate();
        console.log('Database connection established successfully.');

        if (process.env.NODE_ENV === 'development') {
            await sequelize.sync({ alter: false });
            console.log('Database synced.');
        }

        app.listen(PORT, () => {
            console.log(`\n E-Commerce API Server`);
            console.log(`   Environment: ${process.env.NODE_ENV || 'development'}`);
            console.log(`   Port:        ${PORT}`);
            console.log(`   API:         http://localhost:${PORT}/api`);
            console.log(`   Health:      http://localhost:${PORT}/health`);
            console.log(`\n Available Endpoints:`);
            console.log(`   POST   /api/auth/register`);
            console.log(`   POST   /api/auth/login`);
            console.log(`   GET    /api/products`);
            console.log(`   GET    /api/categories`);
            console.log(`   GET    /api/cart`);
            console.log(`   POST   /api/orders`);
            console.log(`   GET    /api/reviews/product/:id`);
            console.log(`   GET    /api/wishlist`);
            console.log(`   GET    /api/addresses`);
            console.log(`   GET    /api/analytics/dashboard`);
            console.log('');
        });
    } catch (error) {
        console.error('Unable to start server:', error.message);
        process.exit(1);
    }
};

process.on('unhandledRejection', (err) => {
    console.error('UNHANDLED REJECTION! Shutting down...');
    console.error(err.name, err.message);
    process.exit(1);
});

process.on('uncaughtException', (err) => {
    console.error('UNCAUGHT EXCEPTION! Shutting down...');
    console.error(err.name, err.message);
    process.exit(1);
});

process.on('SIGTERM', () => {
    console.log('SIGTERM received. Shutting down gracefully...');
    sequelize.close().then(() => {
        process.exit(0);
    });
});

startServer();
