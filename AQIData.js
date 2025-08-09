// src/models/AQIData.js
const mongoose = require('mongoose');

const AQIDataSchema = new mongoose.Schema({
    location: {
        name: {
            type: String,
            required: true,
            trim: true
        },
        latitude: {
            type: Number,
            required: true
        },
        longitude: {
            type: Number,
            required: true
        }
    },
    aqi: {
        type: Number,
        required: true
    },
    pollutants: { // Detailed breakdown of pollutants (optional, but good for ML)
        pm25: { type: Number, default: null },
        pm10: { type: Number, default: null },
        o3: { type: Number, default: null },
        no2: { type: Number, default: null },
        so2: { type: Number, default: null },
        co: { type: Number, default: null }
    },
    category: { // Derived from AQI (Good, Moderate, Unhealthy, etc.)
        type: String,
        enum: ['Good', 'Moderate', 'Unhealthy for Sensitive Groups', 'Unhealthy', '            Very Unhealthy', 'Hazardous', 'Unknown'],
        default: 'Unknown'
    },
    timestamp: {
        type: Date,
        default: Date.now
    }
});

// Index for faster queries based on location and time
AQIDataSchema.index({ 'location.latitude': 1, 'location.longitude': 1, timestamp: -1 });

module.exports = mongoose.model('AQIData', AQIDataSchema);