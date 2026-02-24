# Colony Complaints System - Context

## Project Overview
- Built with: Node.js + Express + SQLite
- Frontend: HTML/CSS/JS (no frameworks)
- Location: D:\Work\claude\colony-complaints
- Database: complaints.db (SQLite file)

## How to Start
```bash
cd D:\Work\claude\colony-complaints
npm start
```
Then open http://localhost:3000

## Current Features
- User authentication system (Admin/Staff roles)
- Dashboard with charts and analytics
- Add/edit/delete complaints
- Filter complaints by date/trade/status
- Daily and monthly reports
- Export to CSV
- Print reports
- **Priority levels** (High/Medium/Low) with color-coded badges
- **Push notifications** for new complaints and status updates
- **PWA support** (installable as desktop/mobile app)
- **Firebase sync** for cloud backup
- **Offline mode** with service worker
- **Electron desktop app**

## Trade Types
Plumber, Electrician, Carpenter, Painter, Sweeper, Mason, Gardener, Sewerage

## Database Schema
- users (id, username, password_hash, full_name, role, is_active)
- complaints (id, date, resident_name, flat_number, contact_number, trade_type, complaint_description, status, **priority**, assigned_to, remarks, created_by, created_at)

## Known Issues
- Priority badges show in incognito mode but require cache clear in normal browser
- Browser cache aggressively caches app.js - use Ctrl+Shift+R or incognito for testing

## Future Ideas
- SMS notifications
- Photo attachments (Firebase Storage ready)
- Multi-language support (Urdu/English)
- Deploy online (Heroku/DigitalOcean)

## Last Modified
Date: 2026-02-23
