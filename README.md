# 🌍 Location Tracker

A comprehensive web-based location tracking application that uses the browser's Geolocation API to track and display your current location on an interactive map.

## ✨ Features

- **Real-time Location Tracking**: Get your current GPS coordinates instantly
- **Live Location Monitoring**: Continuously watch and update your location
- **Interactive Map**: View your location on a detailed OpenStreetMap
- **Address Lookup**: Automatically converts coordinates to readable addresses
- **Location History**: Keep track of all your previous locations
- **Responsive Design**: Works perfectly on desktop and mobile devices
- **Accuracy Information**: Shows GPS accuracy and other location metadata
- **Export Functionality**: Export your location history as JSON

## 🚀 How to Use

### Getting Started
1. Open `index.html` in any modern web browser
2. Allow location permissions when prompted
3. Click "📍 Get My Location" to get your current position

### Main Features

#### 🎯 Get Current Location
- Click the "📍 Get My Location" button
- Your browser will request location permission
- Your current coordinates and address will be displayed
- The map will center on your location

#### 👁️ Watch Location (Live Tracking)
- Click "👁️ Watch Location" to start continuous tracking
- Your location will update automatically as you move
- Perfect for tracking during walks, drives, or travel
- Click "⏹️ Stop Watching" to stop live tracking

#### 🗺️ Interactive Map
- View your location on a detailed map
- Zoom in/out using mouse wheel or touch gestures
- Double-click the map to enter fullscreen mode
- Click on history items to jump to that location on the map

#### 📋 Location History
- All your locations are automatically saved
- View timestamp, coordinates, and accuracy for each entry
- Click any history item to view it on the map
- Export your history using Ctrl+E (or Cmd+E on Mac)

#### 🗑️ Clear History
- Click "🗑️ Clear History" to remove all saved locations
- Confirmation dialog prevents accidental deletion

### 🎮 Keyboard Shortcuts
- **Ctrl+L** (Cmd+L): Get current location
- **Ctrl+W** (Cmd+W): Start/stop watching location

## 📱 Mobile Usage

The application is fully responsive and works great on mobile devices:
- Touch-friendly interface
- Optimized button sizes
- Swipe gestures on map
- GPS accuracy typically better on mobile devices

## 🔧 Technical Details

### Technologies Used
- **HTML5**: Structure and semantic markup
- **CSS3**: Modern styling with gradients and animations
- **JavaScript ES6+**: Core functionality and geolocation handling
- **Leaflet.js**: Interactive mapping library
- **OpenStreetMap**: Free map tiles and data
- **Nominatim API**: Address lookup service

### Browser Requirements
- Modern browser with Geolocation API support
- HTTPS connection (required for location access)
- JavaScript enabled

### Supported Browsers
- ✅ Chrome 50+
- ✅ Firefox 55+
- ✅ Safari 11+
- ✅ Edge 79+
- ✅ Mobile browsers (iOS Safari, Chrome Mobile)

## 🔒 Privacy & Security

- **No Data Collection**: All location data stays in your browser
- **Local Storage Only**: History is stored locally on your device
- **No Server Communication**: Except for map tiles and address lookup
- **Permission Based**: Only works with explicit user permission

## 🛠️ Customization

### Changing Map Style
You can modify the map tiles in `script.js`:
```javascript
L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '© OpenStreetMap contributors'
}).addTo(this.map);
```

### Adjusting Accuracy Settings
Modify the geolocation options in `script.js`:
```javascript
const options = {
    enableHighAccuracy: true,  // Use GPS if available
    timeout: 10000,           // 10 second timeout
    maximumAge: 0             // Don't use cached positions
};
```

## 🐛 Troubleshooting

### Location Not Working?
1. **Check Permissions**: Ensure location access is allowed in browser settings
2. **HTTPS Required**: The app must be served over HTTPS for location access
3. **GPS Signal**: Make sure you have a clear view of the sky (for GPS)
4. **Network Connection**: Required for map tiles and address lookup

### Common Issues
- **"Location access denied"**: Grant location permissions in browser
- **"Position unavailable"**: Check GPS/network connection
- **"Request timed out"**: Try again, may be temporary network issue
- **Map not loading**: Check internet connection

### Browser-Specific Notes
- **Chrome**: May require HTTPS even for localhost
- **Firefox**: Generally works well with geolocation
- **Safari**: May need location services enabled in system preferences
- **Mobile**: Usually provides better GPS accuracy

## 📊 Data Export Format

Exported location history includes:
```json
{
  "exportDate": "2024-01-15T10:30:00.000Z",
  "totalLocations": 25,
  "locations": [
    {
      "latitude": 40.7128,
      "longitude": -74.0060,
      "accuracy": 10,
      "altitude": 15,
      "speed": 0,
      "heading": null,
      "timestamp": "2024-01-15T10:25:00.000Z"
    }
  ]
}
```

## 🤝 Contributing

Feel free to enhance this application:
- Add new map providers
- Implement location sharing features
- Add route tracking
- Improve mobile experience
- Add more export formats

## 📄 License

This project is open source and available under the MIT License.

---

**Enjoy tracking your adventures! 🗺️✨**
