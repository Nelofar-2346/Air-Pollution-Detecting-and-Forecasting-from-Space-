// src/services/aqiFetcher.js
const AQIData = require('./models/AQIData');
const { getSocketIO } = require('./socket');
const axios = require('axios'); // For making HTTP requests to external APIs

// Helper to determine AQI category (using simplified US EPA standards for example)
const getAQICategory = (aqi) => {
    if (aqi <= 50) return 'Good';
    if (aqi <= 100) return 'Moderate';
    if (aqi <= 150) return 'Unhealthy for Sensitive Groups';
    if (aqi <= 200) return 'Unhealthy';
    if (aqi <= 300) return 'Very Unhealthy';
    if (aqi > 300) return 'Hazardous';
    return 'Unknown';
};

// --- Placeholder for a real AQI API call ---
// You would replace this with actual logic to call an external AQI API
// For example, using https://aqicn.org/api/ with your API key
// Or OpenWeather's Air Pollution API: https://openweathermap.org/api/air-pollution

async function fetchRealAQIFromExternalAPI(latitude, longitude) {
    try {
        // Example with AQICN API (replace with your actual coordinates and API key)
        // const response = await axios.get(`https://api.waqi.info/feed/geo:${latitude};${longitude}/?token=${process.env.AQI_API_KEY}`);
        // if (response.data && response.data.status === 'ok') {
        //     const data = response.data.data;
        //     return {
        //         aqi: data.aqi,
        //         pollutants: {
        //             pm25: data.iaqi.pm25 ? data.iaqi.pm25.v : null,
        //             pm10: data.iaqi.pm10 ? data.iaqi.pm10.v : null,
        //             o3: data.iaqi.o3 ? data.iaqi.o3.v : null,
        //             no2: data.iaqi.no2 ? data.iaqi.no2.v : null,
        //             so2: data.iaqi.so2 ? data.iaqi.so2.v : null,
        //             co: data.iaqi.co ? data.iaqi.co.v : null,
        //         }
        //     };
        // }

        // --- SIMULATED DATA FOR DEMO ---
        // In a real scenario, you'd get this from an API call
        const simulatedAQI = Math.floor(Math.random() * 400) + 1; // Random AQI between 1 and 400
        const simulatedPollutants = {
            pm25: Math.floor(Math.random() * 200),
            pm10: Math.floor(Math.random() * 300),
            o3: Math.floor(Math.random() * 150),
            no2: Math.floor(Math.random() * 100),
            so2: Math.floor(Math.random() * 80),
            co: Math.floor(Math.random() * 50)
        };
        console.log(`Simulating AQI for ${latitude},${longitude}: ${simulatedAQI}`);
        return {
            aqi: simulatedAQI,
            pollutants: simulatedPollutants
        };

    } catch (error) {
        console.error('Error fetching AQI from external API:', error.message);
        return null;
    }
}


const fetchAndStoreAQIData = async () => {
    console.log('Fetching and storing AQI data...');
    const io = getSocketIO();

    // Define some example locations. In a real app, these might come from a config or database.
    const locations = [{
            name: 'Asansol, West Bengal',
            latitude: 23.68,
            longitude: 86.99
        },
        {
            name: 'Kolkata, West Bengal',
            latitude: 22.57,
            longitude: 88.36
        },
        {
            name: 'Delhi, India',
            latitude: 28.70,
            longitude: 77.10
        },
        {
            name: 'Mumbai, India',
            latitude: 19.07,
            longitude: 72.87
        }
    ];

    const latestAQIData = [];

    for (const loc of locations) {
        const fetchedData = await fetchRealAQIFromExternalAPI(loc.latitude, loc.longitude);

        if (fetchedData) {
            const newAQIData = {
                location: loc,
                aqi: fetchedData.aqi,
                pollutants: fetchedData.pollutants,
                category: getAQICategory(fetchedData.aqi),
                timestamp: new Date()
            };

            try {
                const savedData = await AQIData.create(newAQIData);
                latestAQIData.push(savedData);
            } catch (error) {
                console.error('Error saving AQI data to DB:', error.message);
            }
        }
    }

    if (latestAQIData.length > 0) {
        // Emit the latest data to all connected clients
        io.emit('aqiUpdate', latestAQIData);
        console.log(`Emitted ${latestAQIData.length} AQI updates via Socket.IO.`);
    }
};

module.exports = {
    fetchAndStoreAQIData,
    getAQICategory
};