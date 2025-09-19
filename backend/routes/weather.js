const express = require('express');
const router = express.Router();
const weatherService = require('../services/weatherService');

// @route   GET /api/weather/current
// @desc    Get current weather and 7-day forecast for a location
// @access  Public
router.get('/current', async (req, res) => {
  try {
    const { location = 'Delhi, India' } = req.query;
    
    if (!location) {
      return res.status(400).json({
        success: false,
        message: 'Location is required'
      });
    }

    const weatherData = await weatherService.getWeatherData(location);
    
    res.json({
      success: true,
      data: weatherData,
      message: 'Weather data retrieved successfully'
    });
  } catch (error) {
    console.error('Error fetching weather data:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch weather data',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

// @route   GET /api/weather/irrigation
// @desc    Get smart irrigation schedule based on weather forecast
// @access  Public
router.get('/irrigation', async (req, res) => {
  try {
    const { location = 'Delhi, India', crops } = req.query;
    
    // Parse crops from query parameter
    const cropList = crops ? crops.split(',').map(crop => crop.trim()) : ['wheat', 'rice', 'tomatoes'];
    
    // Get weather data first
    const weatherData = await weatherService.getWeatherData(location);
    
    // Generate irrigation schedule
    const irrigationSchedule = await weatherService.getIrrigationSchedule(weatherData, cropList);
    
    res.json({
      success: true,
      data: {
        location: weatherData.location,
        schedule: irrigationSchedule,
        crops: cropList
      },
      message: 'Irrigation schedule generated successfully'
    });
  } catch (error) {
    console.error('Error generating irrigation schedule:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to generate irrigation schedule',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

// @route   GET /api/weather/alerts
// @desc    Get weather alerts for a location
// @access  Public
router.get('/alerts', async (req, res) => {
  try {
    const { location = 'Delhi, India' } = req.query;
    
    const weatherData = await weatherService.getWeatherData(location);
    
    res.json({
      success: true,
      data: {
        location: weatherData.location,
        alerts: weatherData.alerts,
        alertCount: weatherData.alerts.length
      },
      message: 'Weather alerts retrieved successfully'
    });
  } catch (error) {
    console.error('Error fetching weather alerts:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch weather alerts',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

// @route   GET /api/weather/forecast
// @desc    Get detailed 7-day weather forecast
// @access  Public
router.get('/forecast', async (req, res) => {
  try {
    const { location = 'Delhi, India' } = req.query;
    
    const weatherData = await weatherService.getWeatherData(location);
    
    res.json({
      success: true,
      data: {
        location: weatherData.location,
        current: weatherData.current,
        forecast: weatherData.forecast
      },
      message: 'Weather forecast retrieved successfully'
    });
  } catch (error) {
    console.error('Error fetching weather forecast:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch weather forecast',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

// @route   GET /api/weather/locations
// @desc    Get supported locations
// @access  Public
router.get('/locations', (req, res) => {
  const supportedLocations = [
    { name: 'Delhi, India', coordinates: { lat: 28.6139, lon: 77.2090 } },
    { name: 'Mumbai, India', coordinates: { lat: 19.0760, lon: 72.8777 } },
    { name: 'Bangalore, India', coordinates: { lat: 12.9716, lon: 77.5946 } },
    { name: 'Chennai, India', coordinates: { lat: 13.0827, lon: 80.2707 } },
    { name: 'Kolkata, India', coordinates: { lat: 22.5726, lon: 88.3639 } },
    { name: 'Hyderabad, India', coordinates: { lat: 17.3850, lon: 78.4867 } },
    { name: 'Pune, India', coordinates: { lat: 18.5204, lon: 73.8567 } },
    { name: 'Ahmedabad, India', coordinates: { lat: 23.0225, lon: 72.5714 } }
  ];
  
  res.json({
    success: true,
    data: supportedLocations,
    message: 'Supported locations retrieved successfully'
  });
});

// @route   POST /api/weather/bulk
// @desc    Get weather data for multiple locations
// @access  Public
router.post('/bulk', async (req, res) => {
  try {
    const { locations } = req.body;
    
    if (!locations || !Array.isArray(locations) || locations.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Locations array is required'
      });
    }
    
    if (locations.length > 10) {
      return res.status(400).json({
        success: false,
        message: 'Maximum 10 locations allowed per request'
      });
    }
    
    const weatherPromises = locations.map(async (location) => {
      try {
        const data = await weatherService.getWeatherData(location);
        return { location, data, success: true };
      } catch (error) {
        return { location, error: error.message, success: false };
      }
    });
    
    const results = await Promise.all(weatherPromises);
    
    res.json({
      success: true,
      data: results,
      message: 'Bulk weather data retrieved'
    });
  } catch (error) {
    console.error('Error in bulk weather request:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to process bulk weather request',
      error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
});

module.exports = router;