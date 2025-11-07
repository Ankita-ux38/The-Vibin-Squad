document.addEventListener("DOMContentLoaded", () => {

    // User location marker
let userMarker;

// Check if geolocation is available
if ("geolocation" in navigator) {
  // Watch the user's location continuously
  navigator.geolocation.watchPosition(
    (position) => {
      const lat = position.coords.latitude;
      const lng = position.coords.longitude;
      console.log("User location:", lat, lng);

      // If marker doesn't exist, create it
      if (!userMarker) {
        userMarker = L.marker([lat, lng], { icon: L.divIcon({
          html: "📍",
          className: "emoji-icon",
          iconSize: [30, 30],
          popupAnchor: [0, -15]
        })})
        .addTo(map)
        .bindPopup("📍 You are here")
        .openPopup();

        // Center map on user
        map.setView([lat, lng], 14);
      } else {
        // Update marker position
        userMarker.setLatLng([lat, lng]);
      }
    },
    (err) => {
      console.error("Geolocation error:", err);
      alert("Could not get your location. Make sure location is enabled and you're on HTTPS.");
    },
    {
      enableHighAccuracy: true,
      maximumAge: 0,
      timeout: 10000
    }
  );
} else {
  alert("Geolocation not supported by your browser.");
}

  // ----- Screen Navigation -----
  const screens = {
    home: document.getElementById("home"),
    booking: document.getElementById("bookingScreen"),
    sos: document.getElementById("sosScreen"),
    sosSent: document.getElementById("sosSentScreen")
  };

  function showScreen(name) {
    Object.values(screens).forEach(s => s.classList.remove("active"));
    screens[name].classList.add("active");
  }

  // ----- Buttons -----
  document.getElementById("bookBtn").addEventListener("click", () => showScreen("booking"));
  document.getElementById("backHomeBtn1").addEventListener("click", () => showScreen("home"));
  document.getElementById("sosBtn").addEventListener("click", startSOS);
  document.getElementById("cancelSOSBtn").addEventListener("click", () => {
    clearInterval(countdownInterval);
    showScreen("home");
  });
  document.getElementById("backHomeBtn2").addEventListener("click", () => showScreen("home"));

  // ----- SOS Countdown -----
  let countdownInterval;
  function startSOS() {
    showScreen("sos");
    let count = 10;
    document.getElementById("countdown").textContent = count;
    countdownInterval = setInterval(() => {
      count--;
      document.getElementById("countdown").textContent = count;
      if(count <= 0){
        clearInterval(countdownInterval);
        showScreen("sosSent");
      }
    },1000);
  }

  // ----- Leaflet Map -----
  const map = L.map('map').setView([19.076, 72.8777], 12);
  L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    attribution: "&copy; OpenStreetMap contributors"
  }).addTo(map);

  const ambulanceIcon = L.divIcon({html:"🚑", className:"emoji-icon", iconSize:[30,30], popupAnchor:[0,-15]});
  const hospitalIcon = L.divIcon({html:"🏥", className:"emoji-icon", iconSize:[30,30], popupAnchor:[0,-15]});
  const userIcon = L.divIcon({html:"📍", className:"emoji-icon", iconSize:[30,30], popupAnchor:[0,-15]});

  // Nearby ambulances
  const ambulances = [
    {lat:19.07,lng:72.87,eta:5},
    {lat:19.09,lng:72.875,eta:12}
  ];
  ambulances.forEach(a => L.marker([a.lat,a.lng],{icon:ambulanceIcon}).addTo(map).bindPopup(`🚑 Ambulance<br>ETA: ${a.eta} mins`));

  // Moving ambulance simulation
  let movingAmbulance = L.marker([19.08, 72.88], {icon: ambulanceIcon}).addTo(map).bindPopup("🚑 Ambulance (moving)").openPopup();
  const route = [
    [19.08, 72.88],
    [19.081, 72.881],
    [19.082, 72.882],
    [19.083, 72.883],
    [19.084, 72.884],
    [19.085, 72.885]
  ];
  let routeIndex = 0;
  setInterval(() => {
    routeIndex++;
    if(routeIndex >= route.length) routeIndex = 0;
    movingAmbulance.setLatLng(route[routeIndex]);
    movingAmbulance.bindPopup(`🚑 Ambulance (moving)<br>ETA: ${8 - routeIndex} mins`).openPopup();
  }, 3000);

  // Nearby hospitals
  const hospitals = [
    {lat:19.075,lng:72.88,name:"City Hospital"},
    {lat:19.078,lng:72.872,name:"Apollo Hospital"},
    {lat:19.07,lng:72.885,name:"Global Medical"}
  ];
  hospitals.forEach(h => L.marker([h.lat,h.lng],{icon:hospitalIcon}).addTo(map).bindPopup(`🏥 ${h.name}`));

  // Populate sidebar lists
  const ambulanceList = document.getElementById("ambulanceList");
  ambulances.forEach((a,i) => {
    const li = document.createElement("li");
    li.textContent = `🚑 Ambulance ${i+1} - ETA: ${a.eta} mins`;
    ambulanceList.appendChild(li);
  });

  const hospitalList = document.getElementById("hospitalList");
  hospitals.forEach(h => {
    const li = document.createElement("li");
    li.textContent = `🏥 ${h.name}`;
    hospitalList.appendChild(li);
  });

  // User location
  if ("geolocation" in navigator) {
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = pos.coords.latitude;
        const lng = pos.coords.longitude;
        map.setView([lat, lng], 14);
        L.marker([lat, lng], { icon: userIcon })
          .addTo(map)
          .bindPopup("📍 You are here")
          .openPopup();
      },
      (err) => {
        console.error(err);
        alert("Enable GPS/location permission to see your location.");
      },
      { enableHighAccuracy: true }
    );
  } else {
    alert("Geolocation not supported by your browser.");
  }

});
