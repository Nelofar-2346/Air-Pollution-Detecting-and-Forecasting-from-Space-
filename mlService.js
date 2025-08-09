// src/services/mlService.js
const AQIData = require('./models/AQIData');
const { getAQICategory } = require('./fetchaqi'); // Re-use AQI category helper

/**
 * Placeholder for an AI/ML prediction service.
 * In a real scenario, this would:
 * 1. Load a pre-trained ML model (e.g., from Python microservice via HTTP, or a TensorFlow.js model).
 * 2. Fetch historical data for the given location (and potentially meteorological data).
 * 3. Preprocess the data into features the model expects.
 * 4. Make a prediction.
 * 5. Return the predicted AQI and category.
 */
async function predictAQI(latitude, longitude, forecastHours = 6) {
    console.log(`Attempting to predict AQI for ${latitude}, ${longitude} for next ${forecastHours} hours...`);

    try {
        // --- In a real scenario, this would involve: ---
        // 1. Fetching historical data:
        //    const historicalData = await AQIData.find({
        //        'location.latitude': latitude,
        //        'location.longitude': longitude,
        //        timestamp: { $gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) } // Last 30 days
        //    }).sort({ timestamp: 1 }).limit(100);

        // 2. Calling an external Python ML microservice:
        //    const mlResponse = await axios.post('http://localhost:5001/predict', {
        //        latitude,
        //        longitude,
        //        historicalData: historicalData.map(d => ({ aqi: d.aqi, timestamp: d.timestamp }))
        //    });
        //    const predictedAQI = mlResponse.data.prediction;

        // 3. Or running a TensorFlow.js model in Node.js:
        //    const tf = require('@tensorflow/tfjs-node');
        //    const model = await tf.loadLayersModel('file:///path/to/your/tfjs/model/model.json');
        //    // Prepare input tensor from historicalData
        //    // const inputTensor = tf.tensor2d(...);
        //    // const prediction = model.predict(inputTensor);
        //    // const predictedAQI = prediction.dataSync()[0];


        // --- SIMULATED PREDICTION FOR DEMO ---
        // Simulate a prediction based on current time and a slight variance
        const currentHour = new Date().getHours();
        let simulatedPredictedAQI;
        if (currentHour >= 20 || currentHour < 6) { // Simulate worse AQI at night
            simulatedPredictedAQI = Math.floor(Math.random() * (400 - 150 + 1)) + 150; // 150-400
        } else {
            simulatedPredictedAQI = Math.floor(Math.random() * (200 - 50 + 1)) + 50; // 50-200
        }
        console.log(`Simulated predicted AQI: ${simulatedPredictedAQI}`);
        // End SIMULATED PREDICTION

        const predictedCategory = getAQICategory(simulatedPredictedAQI);

        return {
            predictedAQI: simulatedPredictedAQI,
            predictedCategory: predictedCategory,
            forecastTime: new Date(Date.now() + forecastHours * 60 * 60 * 1000) // e.g., 6 hours from now
        };

    } catch (error) {
        console.error('Error in AQI prediction service:', error.message);
        return {
            predictedAQI: null,
            predictedCategory: 'Unknown',
            forecastTime: null,
            error: error.message
        };
    }
}

module.exports = {
    predictAQI
};