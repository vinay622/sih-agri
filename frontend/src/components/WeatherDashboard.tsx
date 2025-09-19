import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  Cloud,
  Sun,
  CloudRain,
  Thermometer,
  Droplets,
  Wind,
  Eye,
  AlertTriangle,
  Bell,
  Calendar,
  MapPin,
  Zap,
  Snowflake,
  Gauge
} from 'lucide-react';
import { weatherService, WeatherData, IrrigationSchedule } from '../services/weatherService';

// Type alias to avoid conflicts
type WeatherDashboardData = WeatherData;
type IrrigationScheduleData = IrrigationSchedule;

const WeatherDashboard: React.FC = () => {
  const [weatherData, setWeatherData] = useState<WeatherDashboardData | null>(null);
  const [selectedLocation, setSelectedLocation] = useState('Delhi, India');
  const [irrigationSchedule, setIrrigationSchedule] = useState<IrrigationScheduleData[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'overview' | 'forecast' | 'alerts' | 'irrigation'>('overview');

  // Fetch weather data using the service
  useEffect(() => {
    const fetchWeatherData = async () => {
      setLoading(true);
      try {
        const data = await weatherService.getWeatherData(selectedLocation);
        setWeatherData(data);
        
        // Get irrigation schedule
        const schedule = await weatherService.getIrrigationSchedule(data, ['Wheat', 'Rice', 'Tomatoes']);
        setIrrigationSchedule(schedule);
      } catch (error) {
        console.error('Error fetching weather data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchWeatherData();
  }, [selectedLocation]);

  const getWeatherIcon = (condition: string) => {
    switch (condition.toLowerCase()) {
      case 'sunny':
      case 'hot':
        return <Sun className="w-8 h-8 text-yellow-500" />;
      case 'partly-cloudy':
        return <Cloud className="w-8 h-8 text-blue-400" />;
      case 'rainy':
        return <CloudRain className="w-8 h-8 text-blue-600" />;
      case 'cloudy':
        return <Cloud className="w-8 h-8 text-gray-500" />;
      default:
        return <Sun className="w-8 h-8 text-yellow-500" />;
    }
  };

  const getAlertIcon = (type: string, severity: string) => {
    const iconClass = severity === 'high' ? 'text-red-500' : severity === 'medium' ? 'text-yellow-500' : 'text-blue-500';
    
    switch (type) {
      case 'heat':
        return <Thermometer className={`w-6 h-6 ${iconClass}`} />;
      case 'frost':
        return <Snowflake className={`w-6 h-6 ${iconClass}`} />;
      case 'rain':
        return <CloudRain className={`w-6 h-6 ${iconClass}`} />;
      case 'wind':
        return <Wind className={`w-6 h-6 ${iconClass}`} />;
      case 'storm':
        return <Zap className={`w-6 h-6 ${iconClass}`} />;
      default:
        return <AlertTriangle className={`w-6 h-6 ${iconClass}`} />;
    }
  };

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', { 
      weekday: 'short', 
      month: 'short', 
      day: 'numeric' 
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-green-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-green-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading weather data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-green-50 py-6">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Weather Integration Dashboard
          </h1>
          <p className="text-xl text-gray-600">
            Real-time weather monitoring and crop management insights
          </p>
        </motion.div>

        {/* Location Selector */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6"
        >
          <div className="flex items-center justify-center space-x-4">
            <MapPin className="w-5 h-5 text-green-600" />
            <select
              value={selectedLocation}
              onChange={(e) => setSelectedLocation(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
            >
              <option value="Delhi, India">Delhi, India</option>
              <option value="Mumbai, India">Mumbai, India</option>
              <option value="Bangalore, India">Bangalore, India</option>
              <option value="Chennai, India">Chennai, India</option>
            </select>
          </div>
        </motion.div>

        {/* Tab Navigation */}
        <div className="flex justify-center mb-8">
          <div className="flex space-x-1 bg-gray-100 rounded-lg p-1">
            {[
              { key: 'overview', label: 'Overview', icon: Gauge },
              { key: 'forecast', label: '7-Day Forecast', icon: Calendar },
              { key: 'alerts', label: 'Alerts', icon: Bell },
              { key: 'irrigation', label: 'Irrigation', icon: Droplets }
            ].map(({ key, label, icon: Icon }) => (
              <button
                key={key}
                onClick={() => setActiveTab(key as any)}
                className={`flex items-center space-x-2 px-4 py-2 rounded-md transition-colors ${
                  activeTab === key
                    ? 'bg-white text-green-600 shadow-sm'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Overview Tab */}
        {activeTab === 'overview' && weatherData && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Current Weather */}
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="lg:col-span-2 bg-white rounded-xl shadow-lg p-6"
            >
              <h2 className="text-2xl font-bold text-gray-900 mb-6">Current Weather</h2>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                <div className="text-center">
                  {getWeatherIcon(weatherData.current.condition)}
                  <p className="text-3xl font-bold text-gray-900 mt-2">
                    {weatherData.current.temperature}°C
                  </p>
                  <p className="text-gray-600">{weatherData.current.condition}</p>
                </div>
                
                <div className="text-center">
                  <Droplets className="w-8 h-8 text-blue-500 mx-auto" />
                  <p className="text-3xl font-bold text-gray-900 mt-2">
                    {weatherData.current.humidity}%
                  </p>
                  <p className="text-gray-600">Humidity</p>
                </div>
                
                <div className="text-center">
                  <Wind className="w-8 h-8 text-gray-500 mx-auto" />
                  <p className="text-3xl font-bold text-gray-900 mt-2">
                    {weatherData.current.windSpeed}
                  </p>
                  <p className="text-gray-600">km/h</p>
                </div>
                
                <div className="text-center">
                  <Gauge className="w-8 h-8 text-purple-500 mx-auto" />
                  <p className="text-3xl font-bold text-gray-900 mt-2">
                    {weatherData.current.pressure}
                  </p>
                  <p className="text-gray-600">hPa</p>
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-4 mt-6">
                <div className="flex items-center space-x-3">
                  <Eye className="w-5 h-5 text-gray-500" />
                  <span className="text-gray-700">Visibility: {weatherData.current.visibility}km</span>
                </div>
                <div className="flex items-center space-x-3">
                  <Sun className="w-5 h-5 text-yellow-500" />
                  <span className="text-gray-700">UV Index: {weatherData.current.uvIndex}</span>
                </div>
              </div>
            </motion.div>

            {/* Active Alerts */}
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-white rounded-xl shadow-lg p-6"
            >
              <h2 className="text-xl font-bold text-gray-900 mb-4">Active Alerts</h2>
              <div className="space-y-4">
                {weatherData.alerts.map((alert) => (
                  <div
                    key={alert.id}
                    className={`p-4 rounded-lg border-l-4 ${
                      alert.severity === 'high'
                        ? 'border-red-500 bg-red-50'
                        : alert.severity === 'medium'
                        ? 'border-yellow-500 bg-yellow-50'
                        : 'border-blue-500 bg-blue-50'
                    }`}
                  >
                    <div className="flex items-start space-x-3">
                      {getAlertIcon(alert.type, alert.severity)}
                      <div className="flex-1">
                        <p className="font-semibold text-gray-900">{alert.message}</p>
                        <p className="text-sm text-gray-600 mt-1">{alert.cropImpact}</p>
                        <p className="text-sm font-medium text-green-700 mt-2">
                          💡 {alert.recommendation}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          </div>
        )}

        {/* 7-Day Forecast Tab */}
        {activeTab === 'forecast' && weatherData && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-xl shadow-lg p-6"
          >
            <h2 className="text-2xl font-bold text-gray-900 mb-6">7-Day Weather Forecast</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-7 gap-4">
              {weatherData.forecast.map((day, index) => (
                <div
                  key={index}
                  className="text-center p-4 rounded-lg border border-gray-200 hover:shadow-md transition-shadow"
                >
                  <p className="font-semibold text-gray-900 mb-2">
                    {formatDate(day.date)}
                  </p>
                  {getWeatherIcon(day.condition)}
                  <p className="text-sm text-gray-600 mt-2">{day.condition}</p>
                  <div className="mt-3">
                    <p className="text-lg font-bold text-gray-900">{day.high}°</p>
                    <p className="text-sm text-gray-500">{day.low}°</p>
                  </div>
                  <div className="mt-3 space-y-1">
                    <div className="flex items-center justify-center space-x-1">
                      <CloudRain className="w-3 h-3 text-blue-500" />
                      <span className="text-xs text-gray-600">{day.precipitation}%</span>
                    </div>
                    <div className="flex items-center justify-center space-x-1">
                      <Droplets className="w-3 h-3 text-blue-400" />
                      <span className="text-xs text-gray-600">{day.humidity}%</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        )}

        {/* Alerts Tab */}
        {activeTab === 'alerts' && weatherData && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-xl shadow-lg p-6"
          >
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Weather Alerts & Recommendations</h2>
            <div className="space-y-6">
              {weatherData.alerts.map((alert) => (
                <div
                  key={alert.id}
                  className={`p-6 rounded-lg border ${
                    alert.severity === 'high'
                      ? 'border-red-300 bg-red-50'
                      : alert.severity === 'medium'
                      ? 'border-yellow-300 bg-yellow-50'
                      : 'border-blue-300 bg-blue-50'
                  }`}
                >
                  <div className="flex items-start space-x-4">
                    {getAlertIcon(alert.type, alert.severity)}
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <h3 className="text-lg font-semibold text-gray-900">{alert.message}</h3>
                        <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                          alert.severity === 'high'
                            ? 'bg-red-100 text-red-800'
                            : alert.severity === 'medium'
                            ? 'bg-yellow-100 text-yellow-800'
                            : 'bg-blue-100 text-blue-800'
                        }`}>
                          {alert.severity.toUpperCase()}
                        </span>
                      </div>
                      
                      <div className="mt-4 space-y-3">
                        <div>
                          <h4 className="font-medium text-gray-900">Crop Impact:</h4>
                          <p className="text-gray-700">{alert.cropImpact}</p>
                        </div>
                        
                        <div>
                          <h4 className="font-medium text-gray-900">Recommended Actions:</h4>
                          <p className="text-green-700 font-medium">{alert.recommendation}</p>
                        </div>
                        
                        <div className="flex items-center text-sm text-gray-500">
                          <Calendar className="w-4 h-4 mr-1" />
                          Valid until: {formatDate(alert.validUntil)}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        )}

        {/* Irrigation Tab */}
        {activeTab === 'irrigation' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-xl shadow-lg p-6"
          >
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Smart Irrigation Schedule</h2>
            <div className="space-y-4">
              {irrigationSchedule.map((schedule, index) => (
                <div
                  key={index}
                  className={`p-4 rounded-lg border-l-4 ${
                    schedule.priority === 'high'
                      ? 'border-red-500 bg-red-50'
                      : schedule.priority === 'medium'
                      ? 'border-yellow-500 bg-yellow-50'
                      : 'border-gray-500 bg-gray-50'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                      <div>
                        <p className="font-semibold text-gray-900">
                          {formatDate(schedule.date)}
                        </p>
                        <p className="text-sm text-gray-600">{schedule.cropType}</p>
                      </div>
                      
                      <div className="text-center">
                        <p className="text-lg font-bold text-blue-600">
                          {schedule.time === 'Skip' ? 'Skip' : schedule.time}
                        </p>
                        <p className="text-xs text-gray-500">
                          {schedule.duration > 0 ? `${schedule.duration} min` : 'No irrigation'}
                        </p>
                      </div>
                    </div>
                    
                    <div className="text-right">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        schedule.priority === 'high'
                          ? 'bg-red-100 text-red-800'
                          : schedule.priority === 'medium'
                          ? 'bg-yellow-100 text-yellow-800'
                          : 'bg-gray-100 text-gray-800'
                      }`}>
                        {schedule.priority}
                      </span>
                    </div>
                  </div>
                  
                  <p className="text-sm text-gray-700 mt-2">{schedule.reason}</p>
                </div>
              ))}
            </div>
            
            <div className="mt-8 p-4 bg-blue-50 rounded-lg">
              <h3 className="font-semibold text-blue-900 mb-2">💡 Smart Irrigation Tips</h3>
              <ul className="text-sm text-blue-800 space-y-1">
                <li>• Best irrigation times: Early morning (6-8 AM) or evening (6-8 PM)</li>
                <li>• Avoid irrigation during peak heat hours (12-4 PM)</li>
                <li>• Skip irrigation on rainy days to prevent waterlogging</li>
                <li>• Increase frequency during heat waves and dry periods</li>
              </ul>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
};

export default WeatherDashboard;