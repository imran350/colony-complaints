# PWA Troubleshooting Guide

## Issue: Install Button Nahi Dikh Raha

### Quick Fixes:

1. **Hard Refresh Karo:**
   - Press: `Ctrl + Shift + Delete`
   - "Cached images and files" check karo
   - "Clear data" click karo
   - Browser close karo
   - Phir se kholo: http://localhost:3000

2. **Console Check Karo:**
   - F12 press karo
   - Console tab mein dekho
   - Errors dikh rahe hain?
   - "Service Worker registered" message aana chahiye

3. **Application Tab Check:**
   - F12 → Application tab
   - Left sidebar → Manifest
   - Manifest dikh raha hai?
   - Service Workers → Status "activated" hona chahiye

4. **HTTPS Issue:**
   - PWA sirf HTTPS ya localhost pe kaam karta hai
   - Localhost pe ho toh theek hai
   - Agar IP address use kar rahe ho toh issue ho sakta hai

## Manual Install (Agar Button Nahi Dikha):

### Chrome/Edge:
1. Address bar ke right side mein
2. Install icon (⊕ ya computer icon) dikhega
3. Click karo → Install

### Firefox:
1. Address bar mein "..." menu
2. "Install Colony Complaints"
3. Click karo

## Testing Steps:

1. Browser completely close karo
2. Phir se kholo
3. Login karo
4. 2-3 seconds wait karo
5. Install button dikhna chahiye

## Console Commands to Check:

```javascript
// Check if service worker registered
navigator.serviceWorker.getRegistrations().then(r => console.log(r))

// Check if install prompt available
console.log(window.deferredPrompt)

// Check manifest
fetch('/manifest.json').then(r => r.json()).then(d => console.log(d))
```

## Agar Abhi Bhi Nahi Dikha:

PWA features background mein kaam kar rahe hain:
- Offline caching active hai
- Service worker registered hai
- Manual install kar sakte ho browser menu se

Install button sirf tab dikhta hai jab:
- App pehli baar load ho
- PWA criteria meet ho
- Browser support kare
- Already installed na ho
