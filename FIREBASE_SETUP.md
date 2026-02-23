# Firebase Setup Guide

## Step 1: Create Firebase Project

1. Go to: https://console.firebase.google.com/
2. Click "Add Project" or "Create a project"
3. Enter project name: `colony-complaints` (or any name you like)
4. Disable Google Analytics (optional, not needed for this project)
5. Click "Create Project"

## Step 2: Enable Firestore Database

1. In Firebase Console, click "Firestore Database" from left menu
2. Click "Create database"
3. Choose "Start in **test mode**" (for development)
   - Test mode allows read/write without authentication
   - We'll secure it later
4. Choose location: `asia-south1` (Mumbai) or closest to you
5. Click "Enable"

## Step 3: Get Firebase Configuration

1. Click the gear icon (⚙️) next to "Project Overview"
2. Click "Project settings"
3. Scroll down to "Your apps" section
4. Click the web icon `</>` to add a web app
5. Enter app nickname: `Colony Complaints Web`
6. Click "Register app"
7. Copy the `firebaseConfig` object

## Step 4: Add Configuration to Project

1. Open file: `public/firebase-config.js`
2. Replace the placeholder values with your actual Firebase config:

```javascript
const firebaseConfig = {
    apiKey: "AIzaSyXXXXXXXXXXXXXXXXXXXXXXXXXXXXX",
    authDomain: "colony-complaints-xxxxx.firebaseapp.com",
    projectId: "colony-complaints-xxxxx",
    storageBucket: "colony-complaints-xxxxx.appspot.com",
    messagingSenderId: "123456789012",
    appId: "1:123456789012:web:xxxxxxxxxxxxx"
};
```

## Step 5: Setup Firestore Collections

Your Firestore will have these collections:
- `complaints` - All complaint records
- `users` - User accounts
- `sync_log` - Sync history (optional)

Collections will be created automatically when first data is synced.

## Step 6: Security Rules (Later)

For now, test mode is fine. Later, add these rules:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /complaints/{complaintId} {
      allow read, write: if request.auth != null;
    }
    match /users/{userId} {
      allow read, write: if request.auth != null;
    }
  }
}
```

## Free Tier Limits

Firebase Free Tier (Spark Plan):
- ✅ 50,000 reads/day
- ✅ 20,000 writes/day
- ✅ 20,000 deletes/day
- ✅ 1 GB storage
- ✅ 10 GB/month bandwidth

**Perfect for your colony complaints app!**

## Next Steps

After completing Firebase setup:
1. Update `firebase-config.js` with your credentials
2. Test the sync functionality
3. App will work offline and sync when online

## Support

If you need help:
- Firebase Docs: https://firebase.google.com/docs/firestore
- Firebase Console: https://console.firebase.google.com/
