// src/app.js
const express = require('express');
const cors = require('cors');
const morgan = require('morgan'); // For logging HTTP requests
const aqiRoutes = require('./aqiRoute');

const app = express();

// Middleware
app.use(cors()); // Enable CORS for all origins (adjust for production)
app.use(express.json()); // Body parser for JSON requests
app.use(morgan('dev')); // HTTP request logger

// Routes
app.use('/api/aqi', aqiRoutes);

// Basic root route
app.get('/', (req, res) => {
    res.send('Danger Zone Alert API is running!');
});

// Error handling middleware (optional, but good practice)
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).send('Something broke!');
});

module.exports = app;