class LocationTracker {
    constructor() {
        this.map = null;
        this.currentMarker = null;
        this.watchId = null;
        this.locationHistory = [];
        this.visitors = [];
        this.visitorMarkers = [];
        this.isWatching = false;
        this.currentLocation = null;
        this.shareId = null;
        
        this.initializeElements();
        this.initializeEventListeners();
        this.initializeMap();
        this.checkGeolocationSupport();
        this.checkForSharedLocation();
        this.loadVisitors();
    }

    initializeElements() {
        this.elements = {
            getLocationBtn: document.getElementById('getLocationBtn'),
            watchLocationBtn: document.getElementById('watchLocationBtn'),
            stopWatchingBtn: document.getElementById('stopWatchingBtn'),
            shareLocationBtn: document.getElementById('shareLocationBtn'),
            clearHistoryBtn: document.getElementById('clearHistoryBtn'),
            shareLink: document.getElementById('shareLink'),
            copyLinkBtn: document.getElementById('copyLinkBtn'),
            visitorsList: document.getElementById('visitorsList'),
            status: document.getElementById('status'),
            accuracy: document.getElementById('accuracy'),
            lastUpdated: document.getElementById('lastUpdated'),
            latitude: document.getElementById('latitude'),
            longitude: document.getElementById('longitude'),
            altitude: document.getElementById('altitude'),
            speed: document.getElementById('speed'),
            heading: document.getElementById('heading'),
            address: document.getElementById('address'),
            locationHistory: document.getElementById('locationHistory'),
            errorMessage: document.getElementById('errorMessage'),
            errorText: document.getElementById('errorText')
        };
    }

    initializeEventListeners() {
        this.elements.getLocationBtn.addEventListener('click', () => this.getCurrentLocation());
        this.elements.watchLocationBtn.addEventListener('click', () => this.startWatchingLocation());
        this.elements.stopWatchingBtn.addEventListener('click', () => this.stopWatchingLocation());
        this.elements.shareLocationBtn.addEventListener('click', () => this.shareLocation());
        this.elements.copyLinkBtn.addEventListener('click', () => this.copyShareLink());
        this.elements.clearHistoryBtn.addEventListener('click', () => this.clearHistory());
    }

    initializeMap() {
        // Initialize map centered on a default location
        this.map = L.map('map').setView([40.7128, -74.0060], 13);
        
        // Add OpenStreetMap tiles
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution: '© OpenStreetMap contributors'
        }).addTo(this.map);

        // Add a scale control
        L.control.scale().addTo(this.map);
    }

    checkGeolocationSupport() {
        if (!navigator.geolocation) {
            this.showError('Geolocation is not supported by this browser.');
            this.disableButtons();
        } else {
            this.updateStatus('Ready');
        }
    }

    getCurrentLocation() {
        this.updateStatus('Getting location...');
        this.elements.getLocationBtn.classList.add('loading');
        
        const options = {
            enableHighAccuracy: true,
            timeout: 10000,
            maximumAge: 0
        };

        navigator.geolocation.getCurrentPosition(
            (position) => this.onLocationSuccess(position),
            (error) => this.onLocationError(error),
            options
        );
    }

    startWatchingLocation() {
        if (this.isWatching) return;

        this.updateStatus('Starting location watch...');
        this.isWatching = true;
        this.elements.watchLocationBtn.disabled = true;
        this.elements.stopWatchingBtn.disabled = false;

        const options = {
            enableHighAccuracy: true,
            timeout: 5000,
            maximumAge: 1000
        };

        this.watchId = navigator.geolocation.watchPosition(
            (position) => this.onLocationSuccess(position, true),
            (error) => this.onLocationError(error),
            options
        );
    }

    stopWatchingLocation() {
        if (!this.isWatching) return;

        if (this.watchId !== null) {
            navigator.geolocation.clearWatch(this.watchId);
            this.watchId = null;
        }

        this.isWatching = false;
        this.elements.watchLocationBtn.disabled = false;
        this.elements.stopWatchingBtn.disabled = true;
        this.updateStatus('Stopped watching location');
    }

    onLocationSuccess(position, isWatching = false) {
        const { latitude, longitude, accuracy, altitude, speed, heading } = position.coords;
        const timestamp = new Date(position.timestamp);

        // Store current location
        this.currentLocation = {
            latitude,
            longitude,
            accuracy,
            altitude,
            speed,
            heading,
            timestamp
        };

        // Update UI elements
        this.updateLocationInfo(this.currentLocation);

        // Update map
        this.updateMap(latitude, longitude, accuracy);

        // Get address
        this.getAddressFromCoordinates(latitude, longitude);

        // Add to history
        this.addToHistory(this.currentLocation);

        // Enable share button
        this.elements.shareLocationBtn.disabled = false;

        // If this is a visitor accessing a shared location, record their visit
        this.recordVisitorLocation();

        // Update status
        if (isWatching) {
            this.updateStatus('Watching location (live updates)');
        } else {
            this.updateStatus('Location found');
            this.elements.getLocationBtn.classList.remove('loading');
        }

        this.hideError();
    }

    onLocationError(error) {
        let errorMessage = '';
        
        switch (error.code) {
            case error.PERMISSION_DENIED:
                errorMessage = 'Location access denied by user. Please enable location permissions.';
                break;
            case error.POSITION_UNAVAILABLE:
                errorMessage = 'Location information is unavailable. Please check your GPS/network connection.';
                break;
            case error.TIMEOUT:
                errorMessage = 'Location request timed out. Please try again.';
                break;
            default:
                errorMessage = 'An unknown error occurred while retrieving location.';
                break;
        }

        this.showError(errorMessage);
        this.updateStatus('Error getting location');
        this.elements.getLocationBtn.classList.remove('loading');
        
        if (this.isWatching) {
            this.stopWatchingLocation();
        }
    }

    updateLocationInfo(data) {
        this.elements.latitude.textContent = data.latitude.toFixed(6);
        this.elements.longitude.textContent = data.longitude.toFixed(6);
        this.elements.accuracy.textContent = `${Math.round(data.accuracy)} meters`;
        this.elements.altitude.textContent = data.altitude ? `${Math.round(data.altitude)} meters` : 'N/A';
        this.elements.speed.textContent = data.speed ? `${(data.speed * 3.6).toFixed(1)} km/h` : 'N/A';
        this.elements.heading.textContent = data.heading ? `${Math.round(data.heading)}°` : 'N/A';
        this.elements.lastUpdated.textContent = data.timestamp.toLocaleTimeString();
    }

    updateMap(latitude, longitude, accuracy) {
        // Center map on new location
        this.map.setView([latitude, longitude], 15);

        // Remove existing marker
        if (this.currentMarker) {
            this.map.removeLayer(this.currentMarker);
        }

        // Add new marker
        this.currentMarker = L.marker([latitude, longitude])
            .addTo(this.map)
            .bindPopup(`
                <div style="text-align: center;">
                    <strong>📍 Current Location</strong><br>
                    <small>Lat: ${latitude.toFixed(6)}</small><br>
                    <small>Lng: ${longitude.toFixed(6)}</small><br>
                    <small>Accuracy: ±${Math.round(accuracy)}m</small>
                </div>
            `)
            .openPopup();

        // Add accuracy circle
        L.circle([latitude, longitude], {
            radius: accuracy,
            color: '#667eea',
            fillColor: '#667eea',
            fillOpacity: 0.1,
            weight: 2
        }).addTo(this.map);
    }

    async getAddressFromCoordinates(latitude, longitude) {
        try {
            this.elements.address.textContent = 'Loading address...';
            this.elements.address.classList.add('pulse');

            const response = await fetch(
                `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}&zoom=18&addressdetails=1`
            );
            
            if (response.ok) {
                const data = await response.json();
                const address = data.display_name || 'Address not found';
                this.elements.address.textContent = address;
            } else {
                this.elements.address.textContent = 'Unable to get address';
            }
        } catch (error) {
            console.error('Error getting address:', error);
            this.elements.address.textContent = 'Address lookup failed';
        } finally {
            this.elements.address.classList.remove('pulse');
        }
    }

    addToHistory(data) {
        const historyItem = {
            ...data,
            id: Date.now()
        };

        this.locationHistory.unshift(historyItem);
        
        // Keep only last 50 entries
        if (this.locationHistory.length > 50) {
            this.locationHistory = this.locationHistory.slice(0, 50);
        }

        this.updateHistoryDisplay();
    }

    updateHistoryDisplay() {
        const historyContainer = this.elements.locationHistory;
        
        if (this.locationHistory.length === 0) {
            historyContainer.innerHTML = '<p class="no-history">No location history yet. Click "Get My Location" to start tracking.</p>';
            return;
        }

        historyContainer.innerHTML = this.locationHistory.map(item => `
            <div class="history-item" onclick="locationTracker.showLocationOnMap(${item.latitude}, ${item.longitude})">
                <div class="history-time">${item.timestamp.toLocaleString()}</div>
                <div class="history-coords">
                    ${item.latitude.toFixed(6)}, ${item.longitude.toFixed(6)}
                </div>
                <div class="history-address">
                    Accuracy: ±${Math.round(item.accuracy)}m
                    ${item.speed ? ` | Speed: ${(item.speed * 3.6).toFixed(1)} km/h` : ''}
                </div>
            </div>
        `).join('');
    }

    showLocationOnMap(latitude, longitude) {
        this.map.setView([latitude, longitude], 16);
        
        // Highlight the selected location temporarily
        const tempMarker = L.marker([latitude, longitude], {
            icon: L.icon({
                iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-red.png',
                shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
                iconSize: [25, 41],
                iconAnchor: [12, 41],
                popupAnchor: [1, -34],
                shadowSize: [41, 41]
            })
        }).addTo(this.map);

        setTimeout(() => {
            this.map.removeLayer(tempMarker);
        }, 3000);
    }

    clearHistory() {
        if (confirm('Are you sure you want to clear all location history?')) {
            this.locationHistory = [];
            this.updateHistoryDisplay();
            this.updateStatus('History cleared');
        }
    }

    updateStatus(status) {
        this.elements.status.textContent = status;
    }

    showError(message) {
        this.elements.errorText.textContent = message;
        this.elements.errorMessage.style.display = 'flex';
        
        // Auto-hide error after 10 seconds
        setTimeout(() => {
            this.hideError();
        }, 10000);
    }

    hideError() {
        this.elements.errorMessage.style.display = 'none';
    }

    shareLocation() {
        if (!this.currentLocation) {
            this.showError('Please get your location first before sharing.');
            return;
        }

        // Generate unique share ID
        this.shareId = 'loc_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
        
        // Store shared location data
        const sharedData = {
            id: this.shareId,
            location: this.currentLocation,
            createdAt: new Date().toISOString(),
            visitors: []
        };
        
        localStorage.setItem(`shared_${this.shareId}`, JSON.stringify(sharedData));
        
        // Generate share link
        const shareUrl = `${window.location.origin}${window.location.pathname}?share=${this.shareId}`;
        this.elements.shareLink.value = shareUrl;
        this.elements.copyLinkBtn.disabled = false;
        
        this.updateStatus('Location shared! Copy the link to share with others.');
    }

    copyShareLink() {
        this.elements.shareLink.select();
        this.elements.shareLink.setSelectionRange(0, 99999); // For mobile devices
        
        try {
            document.execCommand('copy');
            this.updateStatus('Share link copied to clipboard!');
            
            // Visual feedback
            const originalText = this.elements.copyLinkBtn.textContent;
            this.elements.copyLinkBtn.textContent = '✅ Copied!';
            setTimeout(() => {
                this.elements.copyLinkBtn.textContent = originalText;
            }, 2000);
        } catch (err) {
            this.showError('Failed to copy link. Please copy manually.');
        }
    }

    checkForSharedLocation() {
        const urlParams = new URLSearchParams(window.location.search);
        const shareId = urlParams.get('share');
        
        if (shareId) {
            this.handleSharedLocation(shareId);
        }
    }

    handleSharedLocation(shareId) {
        const sharedData = localStorage.getItem(`shared_${shareId}`);
        
        if (sharedData) {
            try {
                const data = JSON.parse(sharedData);
                const sharedLocation = data.location;
                
                // Show shared location on map
                this.showSharedLocationOnMap(sharedLocation);
                
                // Update status
                this.updateStatus('Viewing shared location. Getting your location to show on map...');
                
                // Store the share ID for visitor tracking
                this.visitingShareId = shareId;
                
                // Automatically get visitor's location
                this.getCurrentLocation();
                
            } catch (error) {
                this.showError('Invalid share link.');
            }
        } else {
            this.showError('Share link not found or expired.');
        }
    }

    showSharedLocationOnMap(location) {
        // Center map on shared location
        this.map.setView([location.latitude, location.longitude], 15);
        
        // Add shared location marker
        const sharedMarker = L.marker([location.latitude, location.longitude], {
            icon: L.icon({
                iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-green.png',
                shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
                iconSize: [25, 41],
                iconAnchor: [12, 41],
                popupAnchor: [1, -34],
                shadowSize: [41, 41]
            })
        }).addTo(this.map);
        
        sharedMarker.bindPopup(`
            <div style="text-align: center;">
                <strong>📍 Shared Location</strong><br>
                <small>Lat: ${location.latitude.toFixed(6)}</small><br>
                <small>Lng: ${location.longitude.toFixed(6)}</small><br>
                <small>Shared: ${new Date(location.timestamp).toLocaleString()}</small>
            </div>
        `).openPopup();
    }

    recordVisitorLocation() {
        if (!this.visitingShareId || !this.currentLocation) {
            return;
        }
        
        const sharedData = localStorage.getItem(`shared_${this.visitingShareId}`);
        if (sharedData) {
            try {
                const data = JSON.parse(sharedData);
                
                // Add visitor data
                const visitorData = {
                    ...this.currentLocation,
                    visitedAt: new Date().toISOString(),
                    id: 'visitor_' + Date.now()
                };
                
                data.visitors.push(visitorData);
                localStorage.setItem(`shared_${this.visitingShareId}`, JSON.stringify(data));
                
                this.updateStatus('Your location has been shared with the link owner.');
            } catch (error) {
                console.error('Error recording visitor location:', error);
            }
        }
    }

    loadVisitors() {
        if (!this.shareId) return;
        
        const sharedData = localStorage.getItem(`shared_${this.shareId}`);
        if (sharedData) {
            try {
                const data = JSON.parse(sharedData);
                this.visitors = data.visitors || [];
                this.updateVisitorsDisplay();
                this.updateVisitorsOnMap();
            } catch (error) {
                console.error('Error loading visitors:', error);
            }
        }
        
        // Set up periodic checking for new visitors
        setInterval(() => {
            this.checkForNewVisitors();
        }, 5000);
    }

    checkForNewVisitors() {
        if (!this.shareId) return;
        
        const sharedData = localStorage.getItem(`shared_${this.shareId}`);
        if (sharedData) {
            try {
                const data = JSON.parse(sharedData);
                const newVisitors = data.visitors || [];
                
                if (newVisitors.length > this.visitors.length) {
                    this.visitors = newVisitors;
                    this.updateVisitorsDisplay();
                    this.updateVisitorsOnMap();
                    this.updateStatus(`New visitor detected! Total visitors: ${this.visitors.length}`);
                }
            } catch (error) {
                console.error('Error checking for new visitors:', error);
            }
        }
    }

    updateVisitorsDisplay() {
        const visitorsContainer = this.elements.visitorsList;
        
        if (this.visitors.length === 0) {
            visitorsContainer.innerHTML = '<p class="no-visitors">No visitors yet. Share your location link to see who visits!</p>';
            return;
        }
        
        visitorsContainer.innerHTML = this.visitors.map((visitor, index) => `
            <div class="visitor-item" onclick="locationTracker.showVisitorOnMap(${visitor.latitude}, ${visitor.longitude})">
                <div class="visitor-time">
                    <span class="visitor-badge">Visitor ${index + 1}</span>
                    ${new Date(visitor.visitedAt).toLocaleString()}
                </div>
                <div class="visitor-coords">
                    ${visitor.latitude.toFixed(6)}, ${visitor.longitude.toFixed(6)}
                </div>
                <div class="visitor-info">
                    <span>Accuracy: ±${Math.round(visitor.accuracy)}m</span>
                    ${visitor.speed ? `<span>Speed: ${(visitor.speed * 3.6).toFixed(1)} km/h</span>` : ''}
                </div>
            </div>
        `).join('');
    }

    updateVisitorsOnMap() {
        // Clear existing visitor markers
        this.visitorMarkers.forEach(marker => {
            this.map.removeLayer(marker);
        });
        this.visitorMarkers = [];
        
        // Add visitor markers
        this.visitors.forEach((visitor, index) => {
            const visitorMarker = L.marker([visitor.latitude, visitor.longitude], {
                icon: L.icon({
                    iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-red.png',
                    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
                    iconSize: [25, 41],
                    iconAnchor: [12, 41],
                    popupAnchor: [1, -34],
                    shadowSize: [41, 41]
                })
            }).addTo(this.map);
            
            visitorMarker.bindPopup(`
                <div style="text-align: center;">
                    <strong>👤 Visitor ${index + 1}</strong><br>
                    <small>Lat: ${visitor.latitude.toFixed(6)}</small><br>
                    <small>Lng: ${visitor.longitude.toFixed(6)}</small><br>
                    <small>Visited: ${new Date(visitor.visitedAt).toLocaleString()}</small><br>
                    <small>Accuracy: ±${Math.round(visitor.accuracy)}m</small>
                </div>
            `);
            
            this.visitorMarkers.push(visitorMarker);
        });
    }

    showVisitorOnMap(latitude, longitude) {
        this.map.setView([latitude, longitude], 16);
        
        // Find and open the popup for this visitor
        this.visitorMarkers.forEach(marker => {
            const markerLatLng = marker.getLatLng();
            if (Math.abs(markerLatLng.lat - latitude) < 0.000001 && 
                Math.abs(markerLatLng.lng - longitude) < 0.000001) {
                marker.openPopup();
            }
        });
    }

    disableButtons() {
        this.elements.getLocationBtn.disabled = true;
        this.elements.watchLocationBtn.disabled = true;
        this.elements.shareLocationBtn.disabled = true;
    }
}

// Initialize the location tracker when the page loads
document.addEventListener('DOMContentLoaded', () => {
    window.locationTracker = new LocationTracker();
});

// Add some utility functions for enhanced functionality
document.addEventListener('DOMContentLoaded', () => {
    // Add keyboard shortcuts
    document.addEventListener('keydown', (e) => {
        if (e.ctrlKey || e.metaKey) {
            switch (e.key) {
                case 'l':
                    e.preventDefault();
                    document.getElementById('getLocationBtn').click();
                    break;
                case 'w':
                    e.preventDefault();
                    if (!window.locationTracker.isWatching) {
                        document.getElementById('watchLocationBtn').click();
                    } else {
                        document.getElementById('stopWatchingBtn').click();
                    }
                    break;
            }
        }
    });

    // Add fullscreen map functionality
    const mapContainer = document.getElementById('map');
    mapContainer.addEventListener('dblclick', () => {
        if (mapContainer.requestFullscreen) {
            mapContainer.requestFullscreen();
        } else if (mapContainer.webkitRequestFullscreen) {
            mapContainer.webkitRequestFullscreen();
        } else if (mapContainer.msRequestFullscreen) {
            mapContainer.msRequestFullscreen();
        }
    });

    // Add export functionality
    window.exportLocationHistory = () => {
        if (window.locationTracker.locationHistory.length === 0) {
            alert('No location history to export.');
            return;
        }

        const data = {
            exportDate: new Date().toISOString(),
            totalLocations: window.locationTracker.locationHistory.length,
            locations: window.locationTracker.locationHistory
        };

        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `location-history-${new Date().toISOString().split('T')[0]}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    };
});
