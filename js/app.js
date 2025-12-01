// ShoreSquad - Google Maps + Weather integration
let map;
let markers = [];

// Initialize Google Maps (called by Maps API callback)
window.initMap = function() {
  const defaultCenter = { lat: 34.0195, lng: -118.4912 }; // Santa Monica, CA default
  
  map = new google.maps.Map(document.getElementById('mapCanvas'), {
    center: defaultCenter,
    zoom: 12,
    styles: [
      {
        featureType: 'water',
        elementType: 'geometry',
        stylers: [{ color: '#a8d5e2' }]
      },
      {
        featureType: 'landscape',
        elementType: 'geometry',
        stylers: [{ color: '#f6e9c9' }]
      }
    ]
  });

  // Load and display event markers
  loadEventMarkers();
};

function loadEvents(){
  const raw = localStorage.getItem('ss:events');
  return raw ? JSON.parse(raw) : [];
}

function saveEvents(events){
  localStorage.setItem('ss:events', JSON.stringify(events));
}

function loadEventMarkers() {
  // Clear existing markers
  markers.forEach(marker => marker.setMap(null));
  markers = [];

  const events = loadEvents();
  const geocoder = new google.maps.Geocoder();

  events.forEach(ev => {
    if (ev.location) {
      geocoder.geocode({ address: ev.location }, (results, status) => {
        if (status === 'OK' && results[0]) {
          const marker = new google.maps.Marker({
            map: map,
            position: results[0].geometry.location,
            title: ev.eventName || ev.title,
            icon: {
              path: google.maps.SymbolPath.CIRCLE,
              scale: 8,
              fillColor: '#FF6B6B',
              fillOpacity: 1,
              strokeColor: '#0B2545',
              strokeWeight: 2
            }
          });

          const infoWindow = new google.maps.InfoWindow({
            content: `<div style="padding:8px"><strong>${escapeHtml(ev.eventName || ev.title)}</strong><br>${escapeHtml(ev.date || '')} ${escapeHtml(ev.time || '')}<br><small>${escapeHtml(ev.location)}</small></div>`
          });

          marker.addListener('click', () => {
            infoWindow.open(map, marker);
          });

          markers.push(marker);
        }
      });
    }
  });
}

function escapeHtml(s){
  if (!s) return '';
  return String(s).replace(/[&<>"']/g, (c) => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
}

function renderEvents(){
  const eventList = document.getElementById('eventList');
  if (!eventList) return;
  
  const events = loadEvents();
  eventList.innerHTML = '';
  
  if (!events.length){
    const li = document.createElement('li');
    li.className = 'empty';
    li.textContent = 'No events yet — create the first one!';
    eventList.appendChild(li);
    return;
  }
  
  events.forEach(ev => {
    const li = document.createElement('li');
    li.className = 'event-card';
    
    let content = `<div class="event-header"><strong>${escapeHtml(ev.eventName || ev.title)}</strong></div>`;
    content += `<div class="event-datetime">${escapeHtml(ev.date || '')} at ${escapeHtml(ev.time || '')}</div>`;
    content += `<div class="event-location">${escapeHtml(ev.location || 'Location TBD')}</div>`;
    
    if (ev.description) {
      content += `<div class="event-description">${escapeHtml(ev.description)}</div>`;
    }
    
    if (ev.organizer) {
      content += `<div class="event-organizer">Organized by ${escapeHtml(ev.organizer)}</div>`;
    }
    
    li.innerHTML = content;
    eventList.appendChild(li);
  });
}

// Weather icon mapping for better visuals
function getWeatherIcon(code) {
  const icons = {
    0: '☀️', 1: '🌤️', 2: '⛅', 3: '☁️',
    45: '🌫️', 48: '🌫️',
    51: '🌦️', 53: '🌧️', 55: '🌧️',
    61: '🌦️', 63: '🌧️', 65: '⛈️',
    71: '🌨️', 73: '❄️', 75: '❄️',
    80: '🌦️', 81: '🌧️', 82: '⛈️',
    95: '⛈️', 96: '⛈️', 99: '⛈️'
  };
  return icons[code] || '🌤️';
}

// Load weather automatically using Open-Meteo API (free, no key required)
async function loadWeather() {
  const weatherWidget = document.getElementById('weatherWidget');
  if (!weatherWidget) return;

  try {
    // Get user's approximate location or use default (Santa Monica)
    const defaultLat = 34.0195;
    const defaultLon = -118.4912;

    // Using Open-Meteo API (free, no key needed)
    const response = await fetch(
      `https://api.open-meteo.com/v1/forecast?latitude=${defaultLat}&longitude=${defaultLon}&current=temperature_2m,weathercode,windspeed_10m,relative_humidity_2m&daily=weathercode,temperature_2m_max,temperature_2m_min,precipitation_probability_max,uv_index_max&timezone=auto&forecast_days=5`
    );
    
    if (!response.ok) throw new Error('Weather API request failed');
    
    const data = await response.json();
    const current = data.current;
    const daily = data.daily;

    // Weather code mapping
    const weatherDesc = {
      0: 'Clear Sky', 1: 'Mainly Clear', 2: 'Partly Cloudy', 3: 'Overcast',
      45: 'Foggy', 48: 'Foggy', 51: 'Light Drizzle', 53: 'Drizzle', 55: 'Heavy Drizzle',
      61: 'Light Rain', 63: 'Rain', 65: 'Heavy Rain', 71: 'Light Snow', 73: 'Snow', 75: 'Heavy Snow',
      80: 'Rain Showers', 81: 'Rain Showers', 82: 'Heavy Showers',
      95: 'Thunderstorm', 96: 'Thunderstorm', 99: 'Thunderstorm'
    };

    const currentDesc = weatherDesc[current.weathercode] || 'Unknown';
    const currentIcon = getWeatherIcon(current.weathercode);
    
    let html = `<div class="weather-current">
      <div class="weather-now">
        <div class="weather-icon-large">${currentIcon}</div>
        <div class="weather-temp-large">${Math.round(current.temperature_2m)}°C</div>
      </div>
      <div class="weather-description">${currentDesc}</div>
      <div class="weather-details">
        <span class="weather-detail"><strong>💨 Wind:</strong> ${current.windspeed_10m} km/h</span>
        <span class="weather-detail"><strong>💧 Humidity:</strong> ${current.relative_humidity_2m}%</span>
      </div>
    </div>`;

    html += '<div class="weather-forecast"><strong>5-Day Forecast</strong><div class="forecast-grid">';
    
    for (let i = 0; i < 5; i++) {
      const date = new Date(daily.time[i]);
      const dayName = i === 0 ? 'Today' : date.toLocaleDateString('en-US', { weekday: 'short' });
      const desc = weatherDesc[daily.weathercode[i]] || 'Unknown';
      const icon = getWeatherIcon(daily.weathercode[i]);
      const tempMax = Math.round(daily.temperature_2m_max[i]);
      const tempMin = Math.round(daily.temperature_2m_min[i]);
      const precipProb = daily.precipitation_probability_max[i] || 0;
      const uvIndex = Math.round(daily.uv_index_max[i] || 0);
      
      html += `<div class="forecast-day">
        <div class="forecast-day-name">${dayName}</div>
        <div class="forecast-icon">${icon}</div>
        <div class="forecast-desc">${desc}</div>
        <div class="forecast-temp">${tempMax}° / ${tempMin}°</div>
        <div class="forecast-extra">
          <small>💧 ${precipProb}% • ☀️ UV ${uvIndex}</small>
        </div>
      </div>`;
    }
    
    html += '</div></div>';
    weatherWidget.innerHTML = html;

  } catch (error) {
    weatherWidget.innerHTML = `<div class="weather-error">
      <div style="font-size:2rem;margin-bottom:0.5rem">⚠️</div>
      <div>Unable to load weather forecast. Please check your connection and try again.</div>
    </div>`;
    console.error('Weather loading error:', error);
  }
}

document.addEventListener('DOMContentLoaded', () => {
  // Populate current year
  const year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();

  // Initialize with sample events if none exist
  initializeSampleEvents();

  // Find nearby (geolocation) — centers map on user location
  const findBtn = document.getElementById('find-events');
  findBtn && findBtn.addEventListener('click', () => {
    if (!navigator.geolocation){
      alert('Geolocation not supported in this browser.');
      return;
    }
    findBtn.disabled = true;
    findBtn.textContent = 'Locating…';
    
    navigator.geolocation.getCurrentPosition(pos => {
      const {latitude, longitude} = pos.coords;
      if (map) {
        map.setCenter({ lat: latitude, lng: longitude });
        map.setZoom(13);
        new google.maps.Marker({
          map: map,
          position: { lat: latitude, lng: longitude },
          title: 'Your Location',
          icon: {
            path: google.maps.SymbolPath.CIRCLE,
            scale: 6,
            fillColor: '#0E7CFF',
            fillOpacity: 1,
            strokeColor: '#FFF',
            strokeWeight: 2
          }
        });
      }
      findBtn.disabled = false;
      findBtn.textContent = 'Find Nearby';
    }, err => {
      alert('Could not get location: ' + err.message);
      findBtn.disabled = false;
      findBtn.textContent = 'Find Nearby';
    }, {timeout:10000});
  });

  // Initial render
  renderEvents();
  
  // Auto-load weather
  loadWeather();
});

// Expose function for create-event page to call after adding event
window.reloadEvents = function() {
  renderEvents();
  if (map) loadEventMarkers();
};

// Initialize sample events for demonstration
function initializeSampleEvents() {
  const existing = localStorage.getItem('ss:events');
  if (!existing || JSON.parse(existing).length === 0) {
    const sampleEvents = [
      {
        id: Date.now() + 1,
        eventName: 'Santa Monica Beach Cleanup',
        date: '2025-12-07',
        time: '09:00',
        location: 'Santa Monica State Beach, Santa Monica, CA',
        description: 'Join us for our weekly beach cleanup! We\'ll provide all supplies including gloves, bags, and refreshments. Meet at the pier.',
        organizer: 'Beach Warriors LA',
        createdAt: new Date().toISOString()
      },
      {
        id: Date.now() + 2,
        eventName: 'Venice Beach Sunrise Cleanup',
        date: '2025-12-10',
        time: '07:30',
        location: 'Venice Beach, Los Angeles, CA',
        description: 'Early morning cleanup session followed by coffee and donuts. Perfect way to start your day while making a difference!',
        organizer: 'Ocean Defenders',
        createdAt: new Date().toISOString()
      },
      {
        id: Date.now() + 3,
        eventName: 'Malibu Coastal Cleanup Day',
        date: '2025-12-14',
        time: '10:00',
        location: 'Zuma Beach, Malibu, CA',
        description: 'Family-friendly event with activities for kids. Bring the whole crew for a fun day of giving back to our beautiful coastline.',
        organizer: 'Malibu Environmental Team',
        createdAt: new Date().toISOString()
      },
      {
        id: Date.now() + 4,
        eventName: 'Manhattan Beach Eco Squad',
        date: '2025-12-15',
        time: '14:00',
        location: 'Manhattan Beach Pier, Manhattan Beach, CA',
        description: 'Afternoon cleanup with live music and beach games after. All ages welcome!',
        organizer: 'South Bay Cleanup Crew',
        createdAt: new Date().toISOString()
      }
    ];
    localStorage.setItem('ss:events', JSON.stringify(sampleEvents));
  }
}
/* ShoreSquad - initial interactive behaviors
   - Lightweight, no external libs yet
   - Stubs for map/weather integration and simple UI
*/

document.addEventListener('DOMContentLoaded', () => {
  const searchBtn = document.getElementById('search-btn');
  const joinBtn = document.getElementById('join-btn');
  const eventsList = document.getElementById('events-list');
  const locationInput = document.getElementById('location-input');

  // Sample events (would come from server/API)
  const sampleEvents = [
    {id:1, title:'South Beach Cleanup', date:'Sat, 09:00', spots:12},
    {id:2, title:'Lighthouse Point', date:'Sun, 08:30', spots:8}
  ];

  function renderEvents(){
    eventsList.innerHTML = '';
    sampleEvents.forEach(ev => {
      const li = document.createElement('li');
      li.innerHTML = `<strong>${ev.title}</strong><div class="meta">${ev.date} — ${ev.spots} spots</div>`;
      eventsList.appendChild(li);
    });
  }

  // Debounce utility for performance
  function debounce(fn, wait=250){
    let t; return (...args)=>{clearTimeout(t); t=setTimeout(()=>fn(...args), wait)}
  }

  // Simple search handler (stub) — replace with geocoding + map zoom
  const doSearch = debounce(()=>{
    const q = locationInput.value.trim();
    if(!q) return alert('Please enter a location to search.');
    // TODO: Integrate geocoding and center map
    console.log('Searching for', q);
    alert('Search would run for: ' + q + '\n(Integrate geocoding API)');
  }, 300);

  searchBtn.addEventListener('click', doSearch);

  // Join button: demo of local RSVP using localStorage
  joinBtn.addEventListener('click', ()=>{
    const joined = JSON.parse(localStorage.getItem('shore_joined') || '[]');
    if(joined.length === 0){
      joined.push({eventId: sampleEvents[0].id, joinedAt: Date.now()});
      localStorage.setItem('shore_joined', JSON.stringify(joined));
      alert('You joined: ' + sampleEvents[0].title);
    } else {
      alert('You are already signed up for an event. Check your profile.');
    }
  });

  // Init app
  renderEvents();

  // Progressive enhancement: register a service worker if available (improves offline reliability)
  if('serviceWorker' in navigator){
    navigator.serviceWorker.register('/sw.js').catch(()=>{/* sw optional */});
  }
});

// Exported helper for future modules
export function hello(){ console.log('ShoreSquad helper loaded'); }
