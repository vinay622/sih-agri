const axios = require('axios');

class WeatherService {
  constructor() {
    this.baseURL = process.env.WEATHER_BASE_URL || 'https://api.openweathermap.org/data/2.5';
    this.apiKey = process.env.WEATHER_API_KEY;
    this.useRealAPI = !!this.apiKey;
  }

  // Get current weather and forecast
  async getWeatherData(location) {
    try {
      if (this.useRealAPI) {
        console.log('Fetching real weather data for:', location);
        return await this.fetchRealWeatherData(location);
      } else {
        console.log('Using mock weather data for:', location);
        return this.getMockWeatherData(location);
      }
    } catch (error) {
      console.error('Error fetching weather data:', error);
      console.log('Falling back to mock data');
      return this.getMockWeatherData(location);
    }
  }

  // Fetch real weather data from OpenWeatherMap API
  async fetchRealWeatherData(location) {
    try {
      const locationQuery = this.parseLocation(location);
      
      const [currentResponse, forecastResponse] = await Promise.all([
        axios.get(`${this.baseURL}/weather?${locationQuery}&appid=${this.apiKey}&units=metric`),
        axios.get(`${this.baseURL}/forecast?${locationQuery}&appid=${this.apiKey}&units=metric`)
      ]);

      // Get UV Index data (requires coordinates)
      let uvData = null;
      if (currentResponse.data.coord) {
        try {
          const uvResponse = await axios.get(
            `${this.baseURL}/uvi?lat=${currentResponse.data.coord.lat}&lon=${currentResponse.data.coord.lon}&appid=${this.apiKey}`
          );
          uvData = uvResponse.data;
        } catch (uvError) {
          console.warn('Could not fetch UV data:', uvError.message);
        }
      }

      return this.transformAPIResponse(currentResponse.data, forecastResponse.data, uvData);
    } catch (error) {
      console.error('Error in fetchRealWeatherData:', error.message);
      throw error;
    }
  }

  // Parse location string to API query format
  parseLocation(location) {
    if (location.includes(',')) {
      return `q=${encodeURIComponent(location)}`;
    } else if (location.includes('lat:') && location.includes('lon:')) {
      const latMatch = location.match(/lat:([\d.-]+)/);
      const lonMatch = location.match(/lon:([\d.-]+)/);
      if (latMatch && lonMatch) {
        return `lat=${latMatch[1]}&lon=${lonMatch[1]}`;
      }
    }
    return `q=${encodeURIComponent(location)}`;
  }

  // Transform API response to our format
  transformAPIResponse(current, forecast, uv) {
    const dailyForecasts = this.processForecastData(forecast.list);

    return {
      current: {
        temperature: Math.round(current.main.temp),
        humidity: current.main.humidity,
        windSpeed: Math.round((current.wind?.speed || 0) * 3.6), // Convert m/s to km/h
        condition: this.mapWeatherCondition(current.weather[0].main),
        icon: current.weather[0].icon,
        pressure: current.main.pressure,
        visibility: Math.round((current.visibility || 10000) / 1000), // Convert m to km
        uvIndex: uv?.value || 0,
        feelsLike: Math.round(current.main.feels_like),
        dewPoint: Math.round(this.calculateDewPoint(current.main.temp, current.main.humidity))
      },
      forecast: dailyForecasts,
      alerts: this.generateWeatherAlerts(current, dailyForecasts),
      location: {
        name: current.name,
        lat: current.coord.lat,
        lon: current.coord.lon,
        timezone: 'UTC'
      }
    };
  }

  // Process 5-day forecast data (3-hour intervals) into daily summaries
  processForecastData(forecastList) {
    const dailyData = {};
    
    // Group forecasts by date
    forecastList.forEach(item => {
      const date = new Date(item.dt * 1000).toISOString().split('T')[0];
      if (!dailyData[date]) {
        dailyData[date] = [];
      }
      dailyData[date].push(item);
    });

    // Convert to daily summaries
    return Object.entries(dailyData)
      .slice(0, 7) // Take only 7 days
      .map(([date, dayData]) => {
        const temps = dayData.map(d => d.main.temp);
        const humidity = dayData.map(d => d.main.humidity);
        const precipitation = dayData.map(d => (d.pop || 0) * 100);
        const windSpeeds = dayData.map(d => (d.wind?.speed || 0) * 3.6);
        
        // Use the forecast closest to midday for condition
        const middayForecast = dayData.find(d => {
          const hour = new Date(d.dt * 1000).getHours();
          return hour >= 12 && hour <= 15;
        }) || dayData[0];

        return {
          date,
          high: Math.round(Math.max(...temps)),
          low: Math.round(Math.min(...temps)),
          condition: this.mapWeatherCondition(middayForecast.weather[0].main),
          icon: middayForecast.weather[0].icon,
          precipitation: Math.round(Math.max(...precipitation)),
          humidity: Math.round(humidity.reduce((a, b) => a + b) / humidity.length),
          windSpeed: Math.round(windSpeeds.reduce((a, b) => a + b) / windSpeeds.length),
          windDirection: this.getWindDirection(middayForecast.wind?.deg || 0)
        };
      });
  }

  // Map OpenWeatherMap conditions to our format
  mapWeatherCondition(condition) {
    const conditionMap = {
      'Clear': 'Sunny',
      'Clouds': 'Cloudy',
      'Rain': 'Rainy',
      'Drizzle': 'Rainy',
      'Thunderstorm': 'Stormy',
      'Snow': 'Snowy',
      'Mist': 'Misty',
      'Fog': 'Foggy',
      'Haze': 'Hazy'
    };
    return conditionMap[condition] || condition;
  }

  // Calculate dew point from temperature and humidity
  calculateDewPoint(temp, humidity) {
    const a = 17.27;
    const b = 237.7;
    const alpha = ((a * temp) / (b + temp)) + Math.log(humidity / 100);
    return (b * alpha) / (a - alpha);
  }

  // Generate weather alerts based on conditions
  generateWeatherAlerts(current, forecast) {
    const alerts = [];
    const now = new Date();

    // Heat wave alert
    const highTemps = forecast.filter(day => day.high > 35);
    if (highTemps.length >= 3) {
      alerts.push({
        id: 'heat-wave-' + Date.now(),
        type: 'heat',
        severity: 'high',
        message: `Extreme heat warning: Temperatures above 35°C for ${highTemps.length} days`,
        cropImpact: 'Heat stress may affect wheat, barley, and vegetable crops. Increased water demand.',
        recommendation: 'Increase irrigation frequency, provide shade cover, harvest early morning',
        validUntil: new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000).toISOString(),
        issuedAt: now.toISOString()
      });
    }

    // Heavy rain alert
    const rainyDays = forecast.filter(day => day.precipitation > 70);
    if (rainyDays.length >= 2) {
      alerts.push({
        id: 'heavy-rain-' + Date.now(),
        type: 'rain',
        severity: 'medium',
        message: `Heavy rainfall expected for ${rainyDays.length} days`,
        cropImpact: 'Risk of waterlogging, beneficial for rice crops, may delay field operations',
        recommendation: 'Ensure proper drainage, delay fertilizer application, cover stored produce',
        validUntil: new Date(now.getTime() + 5 * 24 * 60 * 60 * 1000).toISOString(),
        issuedAt: now.toISOString()
      });
    }

    // Frost warning
    const coldDays = forecast.filter(day => day.low < 5);
    if (coldDays.length > 0) {
      alerts.push({
        id: 'frost-warning-' + Date.now(),
        type: 'frost',
        severity: 'high',
        message: `Frost warning: Low temperatures below 5°C expected`,
        cropImpact: 'Severe damage to tender crops, vegetables, and fruit trees',
        recommendation: 'Cover sensitive plants, use frost protection methods, harvest mature crops',
        validUntil: new Date(now.getTime() + 3 * 24 * 60 * 60 * 1000).toISOString(),
        issuedAt: now.toISOString()
      });
    }

    return alerts;
  }

  // Generate smart irrigation schedule
  async getIrrigationSchedule(weatherData, crops = ['wheat', 'rice', 'tomatoes']) {
    const schedule = [];
    const today = new Date();

    for (let i = 0; i < 7; i++) {
      const date = new Date(today.getTime() + i * 24 * 60 * 60 * 1000);
      const dateStr = date.toISOString().split('T')[0];
      const forecastDay = weatherData.forecast.find(f => f.date === dateStr);

      if (forecastDay) {
        const irrigationNeeded = this.calculateIrrigationNeed(forecastDay, crops);
        
        if (irrigationNeeded.needed || irrigationNeeded.skip) {
          schedule.push({
            date: dateStr,
            time: irrigationNeeded.time,
            duration: irrigationNeeded.duration,
            reason: irrigationNeeded.reason,
            cropType: irrigationNeeded.cropType,
            priority: irrigationNeeded.priority,
            waterAmount: irrigationNeeded.waterAmount,
            method: irrigationNeeded.method
          });
        }
      }
    }

    return schedule;
  }

  // Calculate irrigation needs based on weather
  calculateIrrigationNeed(forecast, crops) {
    // Skip irrigation if heavy rain expected
    if (forecast.precipitation > 70) {
      return {
        needed: false,
        skip: true,
        reason: 'Heavy rainfall expected - skip irrigation to prevent waterlogging',
        time: 'Skip',
        duration: 0,
        cropType: 'All crops',
        priority: 'low',
        waterAmount: 0,
        method: 'drip'
      };
    }

    // High priority irrigation for hot days
    if (forecast.high > 35) {
      return {
        needed: true,
        time: '06:00',
        duration: 60,
        reason: 'Heat stress prevention - extra irrigation needed',
        cropType: crops[0] || 'Mixed crops',
        priority: 'high',
        waterAmount: 150,
        method: 'drip',
        skip: false
      };
    }

    // Regular irrigation for moderate conditions
    if (forecast.precipitation < 20 && forecast.humidity < 60) {
      return {
        needed: true,
        time: '18:00',
        duration: 45,
        reason: 'Regular watering schedule - dry conditions',
        cropType: crops[0] || 'Mixed crops',
        priority: 'medium',
        waterAmount: 100,
        method: 'drip',
        skip: false
      };
    }

    return { 
      needed: false, 
      skip: false,
      reason: 'Optimal conditions - no irrigation needed',
      time: 'Skip',
      duration: 0,
      cropType: 'All crops',
      priority: 'low',
      waterAmount: 0,
      method: 'drip'
    };
  }

  // Convert wind degrees to direction
  getWindDirection(degrees) {
    const directions = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'];
    const index = Math.round(degrees / 22.5) % 16;
    return directions[index];
  }

  // Mock data for demo purposes
  getMockWeatherData(location) {
    const baseTemp = location.includes('Mumbai') ? 30 : location.includes('Delhi') ? 28 : 26;
    
    return {
      current: {
        temperature: baseTemp,
        humidity: 65,
        windSpeed: 12,
        condition: 'Partly Cloudy',
        icon: '02d',
        pressure: 1013,
        visibility: 10,
        uvIndex: 6,
        feelsLike: baseTemp + 2,
        dewPoint: 18
      },
      forecast: [
        { date: this.getDateString(0), high: baseTemp + 2, low: baseTemp - 10, condition: 'Sunny', icon: '01d', precipitation: 0, humidity: 60, windSpeed: 10, windDirection: 'NE' },
        { date: this.getDateString(1), high: baseTemp + 4, low: baseTemp - 8, condition: 'Partly Cloudy', icon: '02d', precipitation: 10, humidity: 65, windSpeed: 12, windDirection: 'E' },
        { date: this.getDateString(2), high: baseTemp + 1, low: baseTemp - 11, condition: 'Rainy', icon: '10d', precipitation: 80, humidity: 85, windSpeed: 15, windDirection: 'SE' },
        { date: this.getDateString(3), high: baseTemp - 2, low: baseTemp - 13, condition: 'Cloudy', icon: '04d', precipitation: 20, humidity: 70, windSpeed: 8, windDirection: 'S' },
        { date: this.getDateString(4), high: baseTemp, low: baseTemp - 12, condition: 'Sunny', icon: '01d', precipitation: 0, humidity: 55, windSpeed: 9, windDirection: 'SW' },
        { date: this.getDateString(5), high: baseTemp + 3, low: baseTemp - 9, condition: 'Partly Cloudy', icon: '02d', precipitation: 5, humidity: 60, windSpeed: 11, windDirection: 'W' },
        { date: this.getDateString(6), high: baseTemp + 5, low: baseTemp - 7, condition: 'Hot', icon: '01d', precipitation: 0, humidity: 50, windSpeed: 14, windDirection: 'NW' }
      ],
      alerts: [
        {
          id: '1',
          type: 'heat',
          severity: 'high',
          message: 'Extreme heat warning for next 3 days',
          cropImpact: 'Heat stress may affect wheat and barley crops',
          recommendation: 'Increase irrigation frequency and provide shade cover',
          validUntil: this.getDateString(3),
          issuedAt: new Date().toISOString()
        },
        {
          id: '2',
          type: 'rain',
          severity: 'medium',
          message: 'Heavy rainfall expected tomorrow',
          cropImpact: 'Beneficial for rice crops, may cause waterlogging in other areas',
          recommendation: 'Ensure proper drainage and delay fertilizer application',
          validUntil: this.getDateString(2),
          issuedAt: new Date().toISOString()
        }
      ],
      location: {
        name: location,
        lat: 28.6139,
        lon: 77.2090,
        timezone: 'Asia/Kolkata'
      }
    };
  }

  getDateString(daysFromNow) {
    const date = new Date();
    date.setDate(date.getDate() + daysFromNow);
    return date.toISOString().split('T')[0];
  }
}

module.exports = new WeatherService();