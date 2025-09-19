import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  Database, 
  ExternalLink, 
  CheckCircle, 
  AlertTriangle, 
  Copy, 
  Eye, 
  EyeOff,
  Settings,
  User,
  Shield
} from 'lucide-react';

interface FirebaseConfig {
  apiKey: string;
  authDomain: string;
  projectId: string;
  storageBucket: string;
  messagingSenderId: string;
  appId: string;
  measurementId: string;
}

const FirebaseSetup: React.FC = () => {
  const [config, setConfig] = useState<FirebaseConfig>({
    apiKey: '',
    authDomain: '',
    projectId: '',
    storageBucket: '',
    messagingSenderId: '',
    appId: '',
    measurementId: ''
  });
  
  const [showValues, setShowValues] = useState(false);
  const [testStatus, setTestStatus] = useState<'idle' | 'testing' | 'success' | 'error'>('idle');

  const handleInputChange = (field: keyof FirebaseConfig, value: string) => {
    setConfig(prev => ({ ...prev, [field]: value }));
    
    // Auto-populate related fields when project ID is entered
    if (field === 'projectId' && value) {
      setConfig(prev => ({
        ...prev,
        authDomain: `${value}.firebaseapp.com`,
        storageBucket: `${value}.appspot.com`
      }));
    }
  };

  const generateEnvFile = () => {
    const envContent = `# OpenWeatherMap API Configuration
REACT_APP_WEATHER_API_KEY=5ace6e44418440a0870338423321f09b
REACT_APP_WEATHER_BASE_URL=https://api.openweathermap.org/data/2.5

# Optional: Enable real API (set to 'true' when you have the API key)
REACT_APP_USE_REAL_WEATHER_API=true

# Firebase Configuration
REACT_APP_FIREBASE_API_KEY=${config.apiKey}
REACT_APP_FIREBASE_AUTH_DOMAIN=${config.authDomain}
REACT_APP_FIREBASE_PROJECT_ID=${config.projectId}
REACT_APP_FIREBASE_STORAGE_BUCKET=${config.storageBucket}
REACT_APP_FIREBASE_MESSAGING_SENDER_ID=${config.messagingSenderId}
REACT_APP_FIREBASE_APP_ID=${config.appId}
REACT_APP_FIREBASE_MEASUREMENT_ID=${config.measurementId}`;

    navigator.clipboard.writeText(envContent).then(() => {
      alert('Environment configuration copied to clipboard!\n\nPaste this into your .env file and restart your development server.');
    });
  };

  const validateConfig = () => {
    setTestStatus('testing');
    
    // Basic validation
    const requiredFields = ['apiKey', 'authDomain', 'projectId', 'storageBucket', 'messagingSenderId', 'appId'];
    const missingFields = requiredFields.filter(field => !config[field as keyof FirebaseConfig]);
    
    if (missingFields.length > 0) {
      setTestStatus('error');
      return;
    }
    
    // If all required fields are present, mark as success
    setTimeout(() => {
      setTestStatus('success');
    }, 1000);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 to-red-50 py-6">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Firebase Setup
          </h1>
          <p className="text-xl text-gray-600">
            Configure Firebase for authentication and data storage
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
              <Database className="w-6 h-6 mr-2 text-orange-600" />
              Setup Instructions
            </h2>

            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  Step 1: Create Firebase Project
                </h3>
                <ol className="text-gray-700 space-y-2 list-decimal list-inside">
                  <li>Go to Firebase Console</li>
                  <li>Click "Create a project"</li>
                  <li>Enter your project name</li>
                  <li>Enable Google Analytics (optional)</li>
                  <li>Click "Create project"</li>
                </ol>
                <a
                  href="https://console.firebase.google.com/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center mt-3 px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors"
                >
                  <ExternalLink className="w-4 h-4 mr-2" />
                  Open Firebase Console
                </a>
              </div>

              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  Step 2: Enable Authentication
                </h3>
                <ol className="text-gray-700 space-y-2 list-decimal list-inside">
                  <li>Go to Authentication → Sign-in method</li>
                  <li>Enable "Email/Password"</li>
                  <li>Enable "Google" (optional)</li>
                  <li>Save your changes</li>
                </ol>
              </div>

              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  Step 3: Enable Firestore Database
                </h3>
                <ol className="text-gray-700 space-y-2 list-decimal list-inside">
                  <li>Go to Firestore Database</li>
                  <li>Click "Create database"</li>
                  <li>Choose "Start in test mode"</li>
                  <li>Select your region</li>
                  <li>Click "Done"</li>
                </ol>
              </div>

              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  Step 4: Get Configuration
                </h3>
                <ol className="text-gray-700 space-y-2 list-decimal list-inside">
                  <li>Go to Project Settings (gear icon)</li>
                  <li>Scroll down to "Your apps"</li>
                  <li>Click "Add app" → Web app</li>
                  <li>Enter app nickname</li>
                  <li>Copy the configuration object</li>
                </ol>
              </div>
            </div>
          </motion.div>

          {/* Configuration Form */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="bg-white rounded-xl shadow-lg p-6"
          >
            <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center">
              <Settings className="w-6 h-6 mr-2 text-orange-600" />
              Firebase Configuration
            </h2>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  API Key
                </label>
                <div className="relative">
                  <input
                    type={showValues ? "text" : "password"}
                    value={config.apiKey}
                    onChange={(e) => handleInputChange('apiKey', e.target.value)}
                    placeholder="AIza..."
                    className="w-full px-3 py-2 pr-10 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                  />
                  <button
                    type="button"
                    onClick={() => setShowValues(!showValues)}
                    className="absolute right-3 top-2.5 text-gray-400 hover:text-gray-600"
                  >
                    {showValues ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Project ID
                </label>
                <input
                  type="text"
                  value={config.projectId}
                  onChange={(e) => handleInputChange('projectId', e.target.value)}
                  placeholder="your-project-id"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Auth Domain
                </label>
                <input
                  type="text"
                  value={config.authDomain}
                  onChange={(e) => handleInputChange('authDomain', e.target.value)}
                  placeholder="your-project-id.firebaseapp.com"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Storage Bucket
                </label>
                <input
                  type="text"
                  value={config.storageBucket}
                  onChange={(e) => handleInputChange('storageBucket', e.target.value)}
                  placeholder="your-project-id.appspot.com"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Messaging Sender ID
                </label>
                <input
                  type="text"
                  value={config.messagingSenderId}
                  onChange={(e) => handleInputChange('messagingSenderId', e.target.value)}
                  placeholder="123456789"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  App ID
                </label>
                <input
                  type="text"
                  value={config.appId}
                  onChange={(e) => handleInputChange('appId', e.target.value)}
                  placeholder="1:123456789:web:abcdef123456"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Measurement ID (Optional)
                </label>
                <input
                  type="text"
                  value={config.measurementId}
                  onChange={(e) => handleInputChange('measurementId', e.target.value)}
                  placeholder="G-XXXXXXXXXX"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                />
              </div>

              <button
                onClick={validateConfig}
                disabled={testStatus === 'testing'}
                className="w-full bg-orange-600 text-white px-4 py-2 rounded-lg hover:bg-orange-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
              >
                {testStatus === 'testing' ? 'Validating...' : 'Validate Configuration'}
              </button>

              {/* Test Status */}
              {testStatus === 'success' && (
                <div className="flex items-center p-3 bg-green-50 border border-green-200 rounded-lg">
                  <CheckCircle className="w-5 h-5 text-green-600 mr-2" />
                  <span className="text-green-800">Configuration looks good!</span>
                </div>
              )}

              {testStatus === 'error' && (
                <div className="flex items-center p-3 bg-red-50 border border-red-200 rounded-lg">
                  <AlertTriangle className="w-5 h-5 text-red-600 mr-2" />
                  <span className="text-red-800">Please fill all required fields</span>
                </div>
              )}

              {testStatus === 'success' && (
                <button
                  onClick={generateEnvFile}
                  className="w-full bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors flex items-center justify-center"
                >
                  <Copy className="w-4 h-4 mr-2" />
                  Copy .env Configuration
                </button>
              )}
            </div>
          </motion.div>
        </div>

        {/* Features Overview */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-8 bg-white rounded-xl shadow-lg p-6"
        >
          <h2 className="text-xl font-bold text-gray-900 mb-4">Firebase Features in Your App</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="text-center p-4 bg-orange-50 rounded-lg">
              <User className="w-8 h-8 text-orange-600 mx-auto mb-2" />
              <h3 className="font-semibold text-gray-900">Authentication</h3>
              <p className="text-sm text-gray-600 mt-1">
                User registration, login, and profile management
              </p>
            </div>
            <div className="text-center p-4 bg-blue-50 rounded-lg">
              <Database className="w-8 h-8 text-blue-600 mx-auto mb-2" />
              <h3 className="font-semibold text-gray-900">Firestore Database</h3>
              <p className="text-sm text-gray-600 mt-1">
                Store farmer profiles, products, and application data
              </p>
            </div>
            <div className="text-center p-4 bg-green-50 rounded-lg">
              <Shield className="w-8 h-8 text-green-600 mx-auto mb-2" />
              <h3 className="font-semibold text-gray-900">Security</h3>
              <p className="text-sm text-gray-600 mt-1">
                Secure user data with Firebase security rules
              </p>
            </div>
          </div>
        </motion.div>

        {/* Important Note */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-6 p-4 bg-red-50 border border-red-200 rounded-lg"
        >
          <p className="text-red-800 text-sm">
            <strong>Important:</strong> After updating your .env file, you must restart your development server for the changes to take effect. Use Ctrl+C to stop the server, then run `npm start` again.
          </p>
        </motion.div>
      </div>
    </div>
  );
};

export default FirebaseSetup;