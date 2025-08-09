// src/controllers/aqiController.js
const AQIData = require('./models/AQIData');
const { predictAQI } = require('./mlService');

/**
 * @desc Get latest AQI data for all locations
 * @route GET /api/aqi/current
 * @access Public
 */
exports.getCurrentAQIData = async (req, res) => {
    try {
        // Find the latest AQI data for each unique location
        // This is a common pattern to get the "latest" document per group in MongoDB
        const latestData = await AQIData.aggregate([
            {
                $sort: { timestamp: -1 } // Sort by most recent first
            },
            {
                $group: {
                    _id: {
                        latitude: "$location.latitude",
                        longitude: "$location.longitude"
                    },
                    latestDoc: { $first: "$$ROOT" } // Get the first document in each group (which is the latest)
                }
            },
            {
                $replaceRoot: { newRoot: "$latestDoc" } // Promote the latestDoc to the root level
            }
        ]);

        res.status(200).json({ success: true, data: latestData });
    } catch (error) {
        console.error('Error fetching current AQI data:', error);
        res.status(500).json({ success: false, error: 'Server Error fetching current AQI' });
    }
};

/**
 * @desc Get historical AQI data for a specific location
 * @route GET /api/aqi/history/:latitude/:longitude
 * @access Public
 */
exports.getHistoricalAQIData = async (req, res) => {
    const { latitude, longitude } = req.params;
    const { days = 7 } = req.query; // Default to last 7 days

    try {
        const history = await AQIData.find({
            'location.latitude': parseFloat(latitude),
            'location.longitude': parseFloat(longitude),
            timestamp: { $gte: new Date(Date.now() - days * 24 * 60 * 60 * 1000) }
        }).sort({ timestamp: 1 }); // Sort in ascending order (oldest first)

        if (!history || history.length === 0) {
            return res.status(404).json({ success: false, message: 'No historical data found for this location.' });
        }

        res.status(200).json({ success: true, data: history });
    } catch (error) {
        console.error('Error fetching historical AQI data:', error);
        res.status(500).json({ success: false, error: 'Server Error fetching historical AQI' });
    }
};

/**
 * @desc Get predicted AQI for a specific location
 * @route GET /api/aqi/predict/:latitude/:longitude
 * @access Public
 */
exports.getPredictedAQI = async (req, res) => {
    const { latitude, longitude } = req.params;
    const { forecastHours = 6 } = req.query; // Predict for next X hours

    try {
        const predictionResult = await predictAQI(
            parseFloat(latitude),
            parseFloat(longitude),
            parseInt(forecastHours)
        );

        if (predictionResult.error) {
            return res.status(500).json({ success: false, error: predictionResult.error });
        }

        res.status(200).json({ success: true, data: predictionResult });
    } catch (error) {
        console.error('Error fetching predicted AQI:', error);
        res.status(500).json({ success: false, error: 'Server Error fetching predicted AQI' });
    }
};