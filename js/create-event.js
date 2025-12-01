// Create Event page handler
document.addEventListener('DOMContentLoaded', () => {
  // Populate current year
  const year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();

  const form = document.getElementById('createEventForm');
  
  form && form.addEventListener('submit', (e) => {
    e.preventDefault();
    
    // Get form values
    const eventName = document.getElementById('eventName').value.trim();
    const eventDate = document.getElementById('eventDate').value;
    const eventTime = document.getElementById('eventTime').value;
    const eventLocation = document.getElementById('eventLocation').value.trim();
    const eventDescription = document.getElementById('eventDescription').value.trim();
    const eventOrganizer = document.getElementById('eventOrganizer').value.trim();

    // Basic validation
    if (!eventName || !eventDate || !eventTime || !eventLocation) {
      alert('Please fill in all required fields (Event Name, Date, Time, Location)');
      return;
    }

    // Load existing events
    const raw = localStorage.getItem('ss:events');
    const events = raw ? JSON.parse(raw) : [];

    // Create new event object
    const newEvent = {
      id: Date.now(),
      eventName,
      date: eventDate,
      time: eventTime,
      location: eventLocation,
      description: eventDescription,
      organizer: eventOrganizer,
      createdAt: new Date().toISOString()
    };

    // Add to beginning of array
    events.unshift(newEvent);

    // Save back to localStorage
    localStorage.setItem('ss:events', JSON.stringify(events));

    // Success feedback
    alert('Event created successfully! Redirecting to home page...');

    // Redirect back to home
    window.location.href = 'index.html';
  });
});
