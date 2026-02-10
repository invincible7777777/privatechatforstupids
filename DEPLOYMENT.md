# Potato & Tomato - Private Romantic Webchat PWA 💕

A full-featured private romantic chat application for two people with real-time messaging, mini-games, polls, photo sharing, and custom stickers.

## 🌟 Features

### Core Chat Features
- ✅ **Two Separate Accounts**: Potato & Tomato (password: 1)
- ✅ **Real-time Chat**: WebSocket-based instant messaging
- ✅ **Message History**: Persistent chat storage with Firebase/MongoDB
- ✅ **Typing Indicator**: See when partner is typing
- ✅ **Message Reactions**: React with ❤️, 😘, 🔥
- ✅ **Emoji Picker**: Full emoji support
- ✅ **Auto Messages**: Good morning (07:00) & Good night (22:00)
- ✅ **Anniversary Counter**: Days together since October 5, 2024

### Romantic Features
- ✅ **Heart Animations**: Floating hearts on new messages
- ✅ **Confetti Effects**: Celebration effects
- ✅ **Photo Sharing**: Upload and share photos
- ✅ **Custom Stickers**: 80+ romantic stickers
- ✅ **Beautiful UI**: Pink/purple gradient theme

### Mini-Games
- ✅ **Tic Tac Toe**: Real-time multiplayer
- ✅ **Rock Paper Scissors**: Real-time game play
- ✅ **Game Results Storage**: All games saved to history

### Interactive Features
- ✅ **Polls**: Create polls with live voting
- ✅ **Live Updates**: Real-time poll results

### PWA Features
- ✅ **Installable**: Add to home screen (iOS & Android)
- ✅ **Offline Support**: Service worker caching
- ✅ **Mobile-First**: Optimized for mobile devices
- ✅ **Portrait Mode**: Forced portrait orientation for best experience

## 🚀 Quick Deployment Guide

### Step 1: Get Firebase Credentials
1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Create project → Enable Firestore
3. Project Settings → Service Accounts → Generate private key
4. Copy the JSON content

### Step 2: Deploy Backend (Render)
1. Push code to GitHub
2. Create Web Service on Render
3. Root directory: `backend`
4. Build: `pip install -r requirements.txt`
5. Start: `uvicorn server:app --host 0.0.0.0 --port 8001`
6. Add env vars: MONGO_URL, DB_NAME, FIREBASE_CONFIG
7. Copy backend URL

### Step 3: Deploy Frontend (Vercel)
1. Update `/app/frontend/.env` with backend URL
2. Deploy via Vercel CLI or dashboard
3. Root directory: `frontend`
4. Build: `yarn build`
5. Add env var: REACT_APP_BACKEND_URL

### Step 4: Install as PWA
- **iOS**: Safari → Share → Add to Home Screen
- **Android**: Chrome → Menu → Add to Home screen

## 📱 Usage
- Login as "potato" or "tomato" (password: 1)
- Chat, share photos, play games, create polls
- See anniversary counter at top

---

Made with ❤️ for Potato & Tomato
