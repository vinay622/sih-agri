# Firebase Setup Guide - Quick Fix

## 🚨 **Immediate Fix (2 minutes)**

You're getting the Firebase error because your Firebase configuration is missing. Here's the quickest way to fix it:

### Option 1: Quick Setup (Recommended)
1. **Visit the Firebase Setup page**: http://localhost:3001/firebase-setup
2. **Follow the step-by-step guide** in the web interface
3. **Copy the generated .env configuration**
4. **Restart your development server**

### Option 2: Manual Setup
1. **Go to [Firebase Console](https://console.firebase.google.com/)**
2. **Create a new project** (or use existing)
3. **Add a web app** to your project
4. **Copy the configuration values**
5. **Update your .env file** with the values below

## 🔧 **Required .env Variables**

Replace the placeholder values in your `.env` file:

```bash
# Firebase Configuration (REQUIRED)
REACT_APP_FIREBASE_API_KEY=your_actual_firebase_api_key
REACT_APP_FIREBASE_AUTH_DOMAIN=your-project-id.firebaseapp.com
REACT_APP_FIREBASE_PROJECT_ID=your-project-id
REACT_APP_FIREBASE_STORAGE_BUCKET=your-project-id.appspot.com
REACT_APP_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
REACT_APP_FIREBASE_APP_ID=your_app_id
REACT_APP_FIREBASE_MEASUREMENT_ID=your_measurement_id
```

## ⚠️ **Important Steps**

1. **Enable Authentication**: Go to Firebase Console → Authentication → Sign-in method → Enable Email/Password
2. **Enable Firestore**: Go to Firebase Console → Firestore Database → Create database → Start in test mode
3. **Restart Server**: After updating .env, stop your dev server (Ctrl+C) and run `npm start` again

## 🎯 **Where to Find Firebase Config**

1. Go to your Firebase project
2. Click the gear icon (Project Settings)
3. Scroll down to "Your apps"
4. Click on your web app or "Add app" if none exists
5. Copy the `firebaseConfig` object values

## 🔗 **Helpful Links**

- **Firebase Setup UI**: http://localhost:3001/firebase-setup
- **Firebase Console**: https://console.firebase.google.com/
- **Firebase Docs**: https://firebase.google.com/docs/web/setup

## 📱 **After Setup**

Once configured, your app will have:
- ✅ User authentication (login/register)
- ✅ Profile management
- ✅ Data storage (products, announcements)
- ✅ Real-time updates

**Need help?** Visit `/firebase-setup` in your app for a guided setup experience!