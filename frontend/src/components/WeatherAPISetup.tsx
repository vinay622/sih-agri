import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Key, ExternalLink, CheckCircle, AlertTriangle, Settings } from 'lucide-react';

const WeatherAPISetup: React.FC = () => {
  const [apiKey, setApiKey] = useState('');
  const [useRealAPI, setUseRealAPI] = useState(false);
  const [testStatus, setTestStatus] = useState<'idle' | 'testing' | 'success' | 'error'>('idle');
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    // Load current settings
    const currentApiKey = process.env.REACT_APP_WEATHER_API_KEY || '';
    const currentUseReal = process.env.REACT_APP_USE_REAL_WEATHER_API === 'true';
    
    setApiKey(currentApiKey);
    setUseRealAPI(currentUseReal);
  }, []);

  const testAPIKey = async () => {
    if (!apiKey.trim()) {
      setErrorMessage('Please enter an API key');
      setTestStatus('error');
      return;
    }

    setTestStatus('testing');
    setErrorMessage('');

    try {
      const response = await fetch(
        `https://api.openweathermap.org/data/2.5/weather?q=London&appid=${apiKey}&units=metric`
      );

      if (response.ok) {
        setTestStatus('success');
      } else {
        const error = await response.json();
        setErrorMessage(error.message || 'Invalid API key');
        setTestStatus('error');
      }
    } catch (error) {
      setErrorMessage('Network error. Please check your connection.');
      setTestStatus('error');
    }
  };

  const saveSettings = () => {
    // In a real application, you would save these to your backend or local storage
    // For this demo, we'll show instructions to update the .env file
    alert(`Please update your .env file with:
REACT_APP_WEATHER_API_KEY=${apiKey}
REACT_APP_USE_REAL_WEATHER_API=${useRealAPI}

Then restart your development server.`);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-green-50 py-6">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Weather API Setup
          </h1>
          <p className="text-xl text-gray-600">
            Configure your OpenWeatherMap API for real-time weather data
          </p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Setup Instructions */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="bg-white rounded-xl shadow-lg p-6"
          >
            <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center">
              <Settings className="w-6 h-6 mr-2 text-blue-600" />
              Setup Instructions
            </h2>

            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  Step 1: Get Your API Key
                </h3>
                <p className="text-gray-700 mb-3">
                  Sign up for a free account at OpenWeatherMap to get your API key.
                </p>
                <a
                  href="https://openweathermap.org/api"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  <ExternalLink className="w-4 h-4 mr-2" />
                  Get API Key
                </a>
              </div>

              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  Step 2: API Features
                </h3>
                <ul className="text-gray-700 space-y-1">
                  <li>• Current weather conditions</li>
                  <li>• 5-day / 3-hour forecast</li>
                  <li>• UV Index data</li>
                  <li>• Geocoding for location lookup</li>
                  <li>• Free tier: 1,000 calls/day</li>
                </ul>
              </div>

              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  Step 3: Environment Setup
                </h3>
                <p className="text-gray-700 mb-2">
                  Add these variables to your .env file:
                </p>
                <div className="bg-gray-100 p-3 rounded-lg font-mono text-sm">
                  <div>REACT_APP_WEATHER_API_KEY=your_key_here</div>
                  <div>REACT_APP_USE_REAL_WEATHER_API=true</div>
                </div>
              </div>
            </div>
          </motion.div>

          {/* API Configuration */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="bg-white rounded-xl shadow-lg p-6"
          >
            <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center">
              <Key className="w-6 h-6 mr-2 text-green-600" />
              API Configuration
            </h2>

            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  OpenWeatherMap API Key
                </label>
                <input
                  type="password"
                  value={apiKey}
                  onChange={(e) => setApiKey(e.target.value)}
                  placeholder="Enter your API key..."
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="useRealAPI"
                  checked={useRealAPI}
                  onChange={(e) => setUseRealAPI(e.target.checked)}
                  className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
                />
                <label htmlFor="useRealAPI" className="ml-2 text-sm text-gray-700">
                  Enable real-time weather API
                </label>
              </div>

              <button
                onClick={testAPIKey}
                disabled={!apiKey.trim() || testStatus === 'testing'}
                className="w-full bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
              >
                {testStatus === 'testing' ? 'Testing...' : 'Test API Key'}
              </button>

              {/* Test Status */}
              {testStatus === 'success' && (
                <div className="flex items-center p-3 bg-green-50 border border-green-200 rounded-lg">
                  <CheckCircle className="w-5 h-5 text-green-600 mr-2" />
                  <span className="text-green-800">API key is valid!</span>
                </div>
              )}

              {testStatus === 'error' && (
                <div className="flex items-center p-3 bg-red-50 border border-red-200 rounded-lg">
                  <AlertTriangle className="w-5 h-5 text-red-600 mr-2" />
                  <span className="text-red-800">{errorMessage}</span>
                </div>
              )}

              {testStatus === 'success' && (
                <button
                  onClick={saveSettings}
                  className="w-full bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors"
                >
                  Save Configuration
                </button>
              )}
            </div>
          </motion.div>
        </div>

        {/* Current Status */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-8 bg-white rounded-xl shadow-lg p-6"
        >
          <h2 className="text-xl font-bold text-gray-900 mb-4">Current Configuration</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="text-center p-4 bg-gray-50 rounded-lg">
              <h3 className="font-semibold text-gray-900">API Status</h3>
              <p className={`mt-1 ${useRealAPI ? 'text-green-600' : 'text-yellow-600'}`}>
                {useRealAPI ? 'Real API Enabled' : 'Mock Data Mode'}
              </p>
            </div>
            <div className="text-center p-4 bg-gray-50 rounded-lg">
              <h3 className="font-semibold text-gray-900">API Key</h3>
              <p className="mt-1 text-gray-600">
                {apiKey ? '••••••••••••' + apiKey.slice(-4) : 'Not configured'}
              </p>
            </div>
            <div className="text-center p-4 bg-gray-50 rounded-lg">
              <h3 className="font-semibold text-gray-900">Data Source</h3>
              <p className="mt-1 text-gray-600">
                {useRealAPI && apiKey ? 'OpenWeatherMap' : 'Mock Data'}
              </p>
            </div>
          </div>
        </motion.div>

        {/* Note */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-6 p-4 bg-yellow-50 border border-yellow-200 rounded-lg"
        >
          <p className="text-yellow-800 text-sm">
            <strong>Note:</strong> The weather dashboard will automatically fall back to mock data if the API is unavailable or if there's an error. This ensures the application continues to work even without internet connectivity.
          </p>
        </motion.div>
      </div>
    </div>
  );
};

export default WeatherAPISetup;