// src/routes/aqiRoutes.js
const express = require('express');
const {
    getCurrentAQIData,
    getHistoricalAQIData,
    getPredictedAQI
} = require('./aqiController');

const router = express.Router();

router.get('/current', getCurrentAQIData);
router.get('/history/:latitude/:longitude', getHistoricalAQIData);
router.get('/predict/:latitude/:longitude', getPredictedAQI);

module.exports = router;