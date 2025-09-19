# Weather API Integration Setup Guide

## Quick Setup (5 minutes)

### 1. Get Your Free API Key
1. Visit [OpenWeatherMap](https://openweathermap.org/api)
2. Click "Sign Up" and create a free account
3. Verify your email address
4. Go to API Keys section and copy your key

### 2. Configure Your Application
1. Open your `.env` file in the frontend directory
2. Replace `your_api_key_here` with your actual API key:
   ```
   REACT_APP_WEATHER_API_KEY=your_actual_api_key_here
   REACT_APP_USE_REAL_WEATHER_API=true
   ```
3. Save the file and restart your development server

### 3. Test Your Setup
1. Navigate to `/weather-setup` in your application
2. Enter your API key and test it
3. Enable real-time API if the test passes

## API Features Available

### Current Weather
- Real-time temperature, humidity, pressure
- Wind speed and direction
- Visibility and UV index
- Feels-like temperature

### 7-Day Forecast
- Daily high/low temperatures
- Precipitation probability
- Detailed weather conditions
- Wind information

### Smart Alerts
- Heat wave warnings
- Frost alerts
- Heavy rainfall notifications
- Crop-specific recommendations

### Advanced Features
- Geocoding for location lookup
- Multiple location support
- Automatic fallback to mock data
- Error handling and retry logic

## API Limits

### Free Tier (Recommended for development)
- 1,000 API calls per day
- 60 calls per minute
- Current weather + 5-day forecast
- Basic weather data

### Paid Tiers (For production)
- More API calls per day
- Historical weather data
- Weather maps
- Minute-by-minute forecasts

## Troubleshooting

### Common Issues

**API Key Not Working**
- Ensure you've activated your account via email
- Check if your API key is correct (no extra spaces)
- Wait 10-15 minutes after creating the key

**Rate Limit Exceeded**
- You've exceeded 1,000 calls/day (free tier)
- Implement caching to reduce API calls
- Consider upgrading to a paid plan

**Network Errors**
- Check your internet connection
- Verify the API endpoint URLs
- The app will automatically fall back to mock data

**Location Not Found**
- Try different location formats:
  - "Delhi, IN"
  - "New Delhi, India"
  - "lat:28.6139,lon:77.2090"

### Development Tips

1. **Cache API Responses**: Store weather data locally to reduce API calls
2. **Handle Errors Gracefully**: Always have fallback mock data
3. **Monitor Usage**: Track your API calls to stay within limits
4. **Test Offline**: Ensure the app works without internet connection

## Environment Variables Reference

```bash
# Required - Your OpenWeatherMap API key
REACT_APP_WEATHER_API_KEY=your_api_key_here

# Required - Enable/disable real API
REACT_APP_USE_REAL_WEATHER_API=true

# Optional - Custom API base URL
REACT_APP_WEATHER_BASE_URL=https://api.openweathermap.org/data/2.5
```

## Next Steps

1. **Production Deployment**: Remember to set environment variables on your hosting platform
2. **Monitoring**: Set up alerts for API errors or high usage
3. **Caching**: Implement Redis or similar for production caching
4. **Backup APIs**: Consider multiple weather providers for redundancy

## Support

- [OpenWeatherMap Documentation](https://openweathermap.org/api/one-call-api)
- [API Status Page](https://status.openweathermap.org/)
- Check the browser console for detailed error messages
- Use the `/weather-setup` page to test your configuration