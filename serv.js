const dotenv = require('dotenv');
dotenv.config(); // THIS MUST BE HERE, AND EARLY!

const http = require('http');
const cron = require('node-cron');
const connectDB = require('./db'); // If db.js is a sibling
const { initSocket } = require('./socket');
const app = require('./app');
const { fetchAndStoreAQIData } = require('./fetchaqi');

const PORT = process.env.PORT || 5000;

// Connect to MongoDB
connectDB();

// Create an HTTP server from the Express app
const server = http.createServer(app);

// Initialize Socket.IO with the HTTP server
initSocket(server);

// --- Schedule AQI data fetching every 5 minutes ---
// The cron string '*/5 * * * *' means "every 5th minute"
cron.schedule('*/5 * * * *', () => {
    console.log('Running scheduled task: fetching and updating AQI data...');
    fetchAndStoreAQIData();
}, {
    scheduled: true,
    timezone: "Asia/Kolkata" // Set to your desired timezone, e.g., "Asia/Kolkata"
});

// Initial fetch when the server starts
fetchAndStoreAQIData();


// Start the server
server.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
    console.log(`Open http://localhost:${PORT}`);
});

// Handle unhandled promise rejections
process.on('unhandledRejection', (err, promise) => {
    console.error(`Error: ${err.message}`);
    // Close server & exit process
    server.close(() => process.exit(1));
});