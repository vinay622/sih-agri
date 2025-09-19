// Types for weather data
// Types for weather data
export interface WeatherData {
  current: {
    temperature: number;
    humidity: number;
    windSpeed: number;
    condition: string;
    icon: string;
    pressure: number;
    visibility: number;
    uvIndex: number;
    feelsLike: number;
    dewPoint: number;
  };
  forecast: {
    date: string;
    high: number;
    low: number;
    condition: string;
    icon: string;
    precipitation: number;
    humidity: number;
    windSpeed: number;
    windDirection: string;
  }[];
  alerts: {
    id: string;
    type: 'frost' | 'heat' | 'rain' | 'drought' | 'wind' | 'storm';
    severity: 'low' | 'medium' | 'high';
    message: string;
    cropImpact: string;
    recommendation: string;
    validUntil: string;
    issuedAt: string;
  }[];
  location: {
    name: string;
    lat: number;
    lon: number;
    timezone: string;
  };
}

export interface IrrigationSchedule {
  date: string;
  time: string;
  duration: number;
  reason: string;
  cropType: string;
  priority: 'low' | 'medium' | 'high';
  waterAmount: number;
  method: 'drip' | 'sprinkler' | 'flood' | 'furrow';
}

export interface CropWeatherRecommendation {
  cropType: string;
  currentStage: string;
  recommendations: string[];
  warnings: string[];
  optimalConditions: {
    temperature: { min: number; max: number };
    humidity: { min: number; max: number };
    rainfall: number;
  };
}

class WeatherService {
  private baseURL = 'http://localhost:5001/api/weather';

  // Get current weather and forecast from backend
  async getWeatherData(location: string): Promise<WeatherData> {
    try {
      const response = await fetch(`${this.baseURL}/current?location=${encodeURIComponent(location)}`);
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const result = await response.json();
      
      if (!result.success) {
        throw new Error(result.message || 'Failed to fetch weather data');
      }
      
      return result.data;
    } catch (error) {
      console.error('Error fetching weather data:', error);
      throw error;
    }
  }

  // Get irrigation schedule from backend
  async getIrrigationSchedule(weatherData: WeatherData, crops: string[]): Promise<IrrigationSchedule[]> {
    try {
      const cropsParam = crops.join(',');
      const response = await fetch(`${this.baseURL}/irrigation?location=${encodeURIComponent(weatherData.location.name)}&crops=${encodeURIComponent(cropsParam)}`);
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const result = await response.json();
      
      if (!result.success) {
        throw new Error(result.message || 'Failed to fetch irrigation schedule');
      }
      
      return result.data.schedule;
    } catch (error) {
      console.error('Error fetching irrigation schedule:', error);
      throw error;
    }
  }

  // Get weather alerts from backend
  async getWeatherAlerts(location: string) {
    try {
      const response = await fetch(`${this.baseURL}/alerts?location=${encodeURIComponent(location)}`);
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const result = await response.json();
      
      if (!result.success) {
        throw new Error(result.message || 'Failed to fetch weather alerts');
      }
      
      return result.data;
    } catch (error) {
      console.error('Error fetching weather alerts:', error);
      throw error;
    }
  }

  // Get supported locations
  async getSupportedLocations() {
    try {
      const response = await fetch(`${this.baseURL}/locations`);
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const result = await response.json();
      
      if (!result.success) {
        throw new Error(result.message || 'Failed to fetch locations');
      }
      
      return result.data;
    } catch (error) {
      console.error('Error fetching locations:', error);
      return [
        { name: 'Delhi, India', coordinates: { lat: 28.6139, lon: 77.2090 } },
        { name: 'Mumbai, India', coordinates: { lat: 19.0760, lon: 72.8777 } },
        { name: 'Bangalore, India', coordinates: { lat: 12.9716, lon: 77.5946 } },
        { name: 'Chennai, India', coordinates: { lat: 13.0827, lon: 80.2707 } }
      ];
    }
  }

  // Get crop-specific recommendations (placeholder - implement backend endpoint if needed)
  async getCropRecommendations(weatherData: WeatherData, cropType: string): Promise<CropWeatherRecommendation> {
    // This can be enhanced to call a backend endpoint if needed
    return {
      cropType,
      currentStage: 'Growing',
      recommendations: [
        'Monitor soil moisture levels',
        'Apply organic fertilizers as needed',
        'Watch for pest activity'
      ],
      warnings: [
        'Temperature variations may affect growth'
      ],
      optimalConditions: {
        temperature: { min: 15, max: 30 },
        humidity: { min: 50, max: 80 },
        rainfall: 700
      }
    };
  }
}

export const weatherService = new WeatherService();