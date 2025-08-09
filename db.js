// D:\air pollu\server\db.js (assuming you moved it here)

const mongoose = require('mongoose');
const dotenv = require('dotenv'); // This dotenv.config() here is redundant if done in serv.js, but harmless.
                                 // However, if serv.js isn't loading it, this *might* be the problem.
                                 // Let's rely on serv.js for now.

dotenv.config(); // If you put this here, it needs to be very early in db.js too.
                 // But best practice is to load env variables once in the main entry file (serv.js).

const connectDB = async () => {
    try {
        // This is the line we're checking
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('MongoDB Connected successfully!');
    } catch (err) {
        console.error('MongoDB Connection Failed:', err.message);
        process.exit(1);
    }
};

module.exports = connectDB;