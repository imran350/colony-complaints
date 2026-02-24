# 🏘️ Colony Complaints Management System

A comprehensive complaint management system designed for residential colonies and housing societies. Built with Node.js, Express, SQLite, and modern web technologies.

![Version](https://img.shields.io/badge/version-1.2.0-blue.svg)
![License](https://img.shields.io/badge/license-MIT-green.svg)
![Node](https://img.shields.io/badge/node-%3E%3D14.0.0-brightgreen.svg)

## 📋 Table of Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Installation](#installation)
- [Usage](#usage)
- [Configuration](#configuration)
- [Database Schema](#database-schema)
- [API Endpoints](#api-endpoints)
- [PWA Features](#pwa-features)
- [Firebase Integration](#firebase-integration)
- [Electron Desktop App](#electron-desktop-app)
- [Development](#development)
- [Troubleshooting](#troubleshooting)
- [License](#license)

## ✨ Features

### Core Features
- 🔐 **User Authentication** - Secure login system with role-based access (Admin/Staff)
- 📊 **Dashboard Analytics** - Real-time statistics and charts
- 📝 **Complaint Management** - Add, edit, delete, and track complaints
- 🎯 **Priority Levels** - High/Medium/Low priority with color-coded badges
- 🔍 **Advanced Filtering** - Filter by date, trade type, status, and search
- 📈 **Reports** - Daily and monthly reports with print and CSV export
- 👥 **User Management** - Admin can manage staff accounts
- 🎨 **Dark Mode** - Toggle between light and dark themes
- 🌐 **Multi-language Support** - English and Urdu (اردو)

### Modern Features
- 📱 **Progressive Web App (PWA)** - Install as desktop/mobile app
- 🔔 **Push Notifications** - Real-time notifications for new complaints and status updates
- ☁️ **Firebase Cloud Sync** - Backup data to cloud storage
- 📴 **Offline Mode** - Works without internet connection
- 🖥️ **Electron Desktop App** - Native Windows application
- 🎭 **Service Worker** - Smart caching for better performance
- 📊 **Chart.js Integration** - Beautiful data visualizations

### Trade Types Supported
- 🔧 Plumber
- ⚡ Electrician
- 🔨 Carpenter
- 🎨 Painter
- 🧹 Sweeper
- 🧱 Mason
- 🌿 Gardener
- 🚰 Sewerage

## 🛠️ Tech Stack

### Backend
- **Node.js** - JavaScript runtime
- **Express.js** - Web framework
- **SQLite3** - Database
- **bcrypt** - Password hashing
- **express-session** - Session management
- **session-file-store** - Persistent sessions
- **Puppeteer** - PDF generation (optional)

### Frontend
- **Vanilla JavaScript** - No frameworks, pure JS
- **HTML5 & CSS3** - Modern web standards
- **Chart.js** - Data visualization
- **Font Awesome** - Icons
- **Service Worker** - PWA functionality

### Additional Technologies
- **Firebase** - Cloud storage and sync
- **Electron** - Desktop application
- **PWA** - Progressive Web App

## 📦 Installation

### Prerequisites
- Node.js (v14 or higher)
- npm (comes with Node.js)
- Git (optional)

### Step 1: Clone the Repository
```bash
git clone https://github.com/yourusername/colony-complaints.git
cd colony-complaints
```

### Step 2: Install Dependencies
```bash
npm install
```

### Step 3: Start the Server
```bash
npm start
```

The application will be available at: **http://localhost:3000**

### Default Login Credentials
- **Admin Account**
  - Username: `admin`
  - Password: `admin123`

- **Staff Account**
  - Username: `staff`
  - Password: `staff123`

⚠️ **Important:** Change these default passwords after first login!

## 🚀 Usage

### Starting the Application

#### Development Mode
```bash
npm start
```

#### With Auto-Reload (using nodemon)
```bash
npm run dev
```

#### Electron Desktop App
```bash
# Start server first
npm start

# In another terminal, start Electron
npm run electron
```

### Building Desktop App
```bash
# Build for Windows
npm run build-win

# Build portable version
npm run build-win-portable
```

The built application will be in the `build-output/` directory.

## ⚙️ Configuration

### Environment Variables
Create a `.env` file in the root directory:

```env
PORT=3000
SESSION_SECRET=your-secret-key-here
COMPLAINTS_DB_PATH=./complaints.db
```

### Firebase Configuration
To enable cloud sync, update `public/firebase-config.js`:

```javascript
const firebaseConfig = {
    apiKey: "your-api-key",
    authDomain: "your-project.firebaseapp.com",
    projectId: "your-project-id",
    storageBucket: "your-project.appspot.com",
    messagingSenderId: "your-sender-id",
    appId: "your-app-id"
};
```

See [CLAUDE.md](CLAUDE.md) for detailed Firebase setup instructions.

## 🗄️ Database Schema

### Users Table
```sql
CREATE TABLE users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    full_name TEXT NOT NULL,
    role TEXT DEFAULT 'staff',
    is_active INTEGER DEFAULT 1,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

### Complaints Table
```sql
CREATE TABLE complaints (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    date TEXT NOT NULL,
    resident_name TEXT NOT NULL,
    flat_number TEXT NOT NULL,
    contact_number TEXT,
    trade_type TEXT NOT NULL,
    complaint_description TEXT NOT NULL,
    status TEXT DEFAULT 'Pending',
    priority TEXT DEFAULT 'Medium',
    assigned_to TEXT,
    completed_date TEXT,
    remarks TEXT,
    created_by INTEGER,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (created_by) REFERENCES users(id)
);
```

### Trades Table
```sql
CREATE TABLE trades (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT UNIQUE NOT NULL,
    is_active INTEGER DEFAULT 1
);
```

## 🔌 API Endpoints

### Authentication
- `POST /api/auth/login` - User login
- `POST /api/auth/logout` - User logout
- `GET /api/auth/me` - Get current user

### Complaints
- `GET /api/complaints` - Get all complaints (with filters)
- `GET /api/complaints/:id` - Get single complaint
- `POST /api/complaints` - Create new complaint
- `PUT /api/complaints/:id` - Update complaint
- `DELETE /api/complaints/:id` - Delete complaint

### Users (Admin only)
- `GET /api/users` - Get all users
- `POST /api/users` - Create new user
- `PUT /api/users/:id` - Update user
- `DELETE /api/users/:id` - Delete user

### Trades
- `GET /api/trades` - Get all trades
- `POST /api/trades` - Add new trade
- `PUT /api/trades/:id` - Update trade
- `DELETE /api/trades/:id` - Delete trade

### Reports
- `GET /api/reports/daily` - Daily report
- `GET /api/reports/monthly` - Monthly report
- `GET /api/reports/export-csv` - Export to CSV

## 📱 PWA Features

### Installation
1. Open the app in a modern browser (Chrome, Edge, Safari)
2. Click the "Install" button in the header
3. Or use browser's install prompt (⊕ icon in address bar)

### Offline Support
- Service Worker caches essential files
- Works without internet connection
- Data syncs when connection is restored

### Push Notifications
- Get notified when new complaints are added
- Status update notifications
- Permission requested on first login

## ☁️ Firebase Integration

### Features
- **Cloud Backup** - Automatic data backup to Firestore
- **Manual Sync** - Click sync button to upload data
- **Logout Sync** - Automatically syncs before logout
- **Real-time Status** - Online/offline indicator

### Sync Behavior
Data syncs in these scenarios:
1. **Manual Sync** - Click the sync button in header
2. **Before Logout** - Automatically saves data when logging out

**Note:** Automatic sync on page refresh has been disabled to reduce unnecessary syncing.

## 🖥️ Electron Desktop App

### Features
- Native Windows application
- System tray integration
- Auto-start on Windows boot (optional)
- Offline-first architecture
- Local database storage

### Building
```bash
npm run build-win
```

### Running
Double-click the executable in `build-output/win-unpacked/` or use the desktop shortcut.

## 👨‍💻 Development

### Project Structure
```
colony-complaints/
├── public/                 # Frontend files
│   ├── app.js             # Main application logic
│   ├── index.html         # Main HTML file
│   ├── styles.css         # Styles
│   ├── priority.js        # Priority badge functions
│   ├── service-worker.js  # PWA service worker
│   ├── firebase-config.js # Firebase configuration
│   └── manifest.json      # PWA manifest
├── sessions/              # Session storage (gitignored)
├── server.js              # Express server
├── electron-main.js       # Electron main process
├── preload.js            # Electron preload script
├── complaints.db         # SQLite database (gitignored)
├── package.json          # Dependencies
├── CLAUDE.md             # Project context for AI
└── README.md             # This file
```

### Adding New Features
1. Update database schema if needed
2. Add API endpoints in `server.js`
3. Update frontend in `public/app.js`
4. Test thoroughly
5. Update version in `package.json`
6. Commit changes

### Code Style
- Use ES6+ features
- Follow existing code patterns
- Add comments for complex logic
- Keep functions small and focused

## 🐛 Troubleshooting

### Common Issues

#### 1. Port Already in Use
```bash
# Find process using port 3000
netstat -ano | grep :3000

# Kill the process (Windows)
taskkill /PID <process-id> /F
```

#### 2. Database Locked
- Close all connections to the database
- Restart the server
- Check if another instance is running

#### 3. Session Logout on Refresh
- Clear browser cache: `Ctrl + Shift + Delete`
- Unregister service worker in DevTools
- Hard refresh: `Ctrl + Shift + R`

#### 4. Priority Badges Not Showing
- Visit: http://localhost:3000/clear-cache.html
- Click "Clear All Cache Now"
- Close all tabs and reopen

#### 5. Firebase Sync Not Working
- Check `firebase-config.js` configuration
- Verify internet connection
- Check browser console for errors

### Cache Issues
If you experience caching issues:
1. Open: http://localhost:3000/clear-cache.html
2. Click "Clear All Cache Now"
3. Close all browser tabs
4. Reopen the application

### Debug Mode
Enable debug logging in browser console:
```javascript
localStorage.setItem('debug', 'true');
```

## 📄 License

This project is licensed under the MIT License.

## 👥 Authors

- **CityServices** - Initial work and development

## 🙏 Acknowledgments

- Chart.js for beautiful charts
- Font Awesome for icons
- Firebase for cloud storage
- Electron for desktop app framework
- All contributors and testers

## 📞 Support

For issues and questions, please open an issue on GitHub.

## 🔄 Version History

### v1.2.0 (2026-02-24)
- Changed Firebase sync behavior to manual only
- Added sync before logout
- Improved session persistence with localStorage
- Fixed priority update issues
- Enhanced caching strategy

### v1.1.0 (2026-02-23)
- Added priority levels (High/Medium/Low)
- Implemented push notifications
- Added PWA support
- Firebase cloud sync integration
- Offline mode with service worker

### v1.0.0 (2026-02-17)
- Initial release
- Basic complaint management
- User authentication
- Dashboard with analytics
- Reports and exports

---

**Made with ❤️ for better community management**
