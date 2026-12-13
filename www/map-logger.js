let mapInstance = null;
let userLocationMarker = null;
let pinsLayerGroup = null;
let pendingLatLng = null;

// Load saved pins from phone storage
function getSavedPins() {
  try {
    return JSON.parse(localStorage.getItem('vic_angler_pins') || '[]');
  } catch (e) {
    return [];
  }
}

function savePinsToStorage(pins) {
  localStorage.setItem('vic_angler_pins', JSON.stringify(pins));
}

function initMapIfNeeded() {
  if (mapInstance) {
    setTimeout(() => {
      mapInstance.invalidateSize();
    }, 150);
    return;
  }

  // Default to currently selected waterway coordinates
  const selectedId = document.getElementById('waterway-select')?.value || 'blue-rock';
  const spot = WATERWAYS_DATA.find(w => w.id === selectedId) || WATERWAYS_DATA[0];

  mapInstance = L.map('fishing-map', {
    zoomControl: true
  }).setView(spot.coords, 14);

  // Satellite Imagery Layer (great for seeing banks, jetties, and timber)
  const satellite = L.tileLayer(
    'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
    { attribution: 'Esri Satellite', maxZoom: 18 }
  );

  // Standard Street/Water Map Layer
  const street = L.tileLayer(
    'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
    { attribution: 'OpenStreetMap', maxZoom: 18 }
  );

  satellite.addTo(mapInstance);
  L.control.layers({ "Satellite": satellite, "Map": street }).addTo(mapInstance);

  pinsLayerGroup = L.layerGroup().addTo(mapInstance);

  // Tap anywhere on map to open pin modal
  mapInstance.on('click', function (e) {
    openPinModal(e.latlng.lat, e.latlng.lng);
  });

  renderAllPins();
}

function jumpToSelectedWaterway() {
  if (!mapInstance) return;
  const selectedId = document.getElementById('waterway-select')?.value;
  const spot = WATERWAYS_DATA.find(w => w.id === selectedId);
  if (spot) {
    mapInstance.setView(spot.coords, 14);
  }
}

function locateUser(dropPinAfter = false) {
  const statusEl = document.getElementById('gps-status');
  statusEl.textContent = "Acquiring GPS lock...";

  if (!navigator.geolocation) {
    statusEl.textContent = "GPS not supported on this device.";
    return;
  }

  navigator.geolocation.getCurrentPosition(
    (pos) => {
      const lat = pos.coords.latitude;
      const lng = pos.coords.longitude;
      const acc = Math.round(pos.coords.longitude ? pos.coords.accuracy : 0);

      statusEl.textContent = `GPS Locked (${lat.toFixed(5)}, ${lng.toFixed(5)} • ±${acc}m)`;

      if (mapInstance) {
        mapInstance.setView([lat, lng], 16);
        if (userLocationMarker) {
          userLocationMarker.setLatLng([lat, lng]);
        } else {
          userLocationMarker = L.circleMarker([lat, lng], {
            radius: 8,
            fillColor: '#38bdf8',
            color: '#ffffff',
            weight: 2,
            opacity: 1,
            fillOpacity: 0.9
          }).addTo(mapInstance).bindPopup("Your Current GPS Position");
        }
      }

      if (dropPinAfter) {
        openPinModal(lat, lng);
      }
    },
    (err) => {
      statusEl.textContent = "GPS Error: Enable Location permissions in Android settings.";
    },
    { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
  );
}

function openPinModal(lat, lng) {
  pendingLatLng = { lat, lng };
  document.getElementById('modal-coords').textContent = `${lat.toFixed(5)}, ${lng.toFixed(5)}`;
  document.getElementById('pin-species').value = '';
  document.getElementById('pin-size').value = '';
  document.getElementById('pin-lure').value = '';
  document.getElementById('pin-poi-title').value = '';
  document.getElementById('pin-notes').value = '';
  togglePinTypeFields();
  document.getElementById('pin-modal').style.display = 'flex';
}

function closePinModal() {
  document.getElementById('pin-modal').style.display = 'none';
  pendingLatLng = null;
}

function togglePinTypeFields() {
  const type = document.getElementById('pin-type').value;
  document.getElementById('catch-fields').style.display = type === 'catch' ? 'block' : 'none';
  document.getElementById('poi-fields').style.display = type === 'poi' ? 'block' : 'none';
}

function saveNewPin() {
  if (!pendingLatLng) return;

  const type = document.getElementById('pin-type').value;
  const notes = document.getElementById('pin-notes').value.trim();
  const now = new Date();
  const dateStr = now.toLocaleDateString('en-AU', { day: 'numeric', month: 'short', year: 'numeric' }) +
                  ' ' + now.toLocaleTimeString('en-AU', { hour: '2-digit', minute: '2-digit' });

  const newPin = {
    id: Date.now(),
    type: type,
    lat: pendingLatLng.lat,
    lng: pendingLatLng.lng,
    date: dateStr,
    notes: notes
  };

  if (type === 'catch') {
    newPin.species = document.getElementById('pin-species').value.trim() || 'Unknown Species';
    newPin.size = document.getElementById('pin-size').value.trim();
    newPin.lure = document.getElementById('pin-lure').value.trim();
  } else {
    newPin.title = document.getElementById('pin-poi-title').value.trim() || 'Point of Interest';
  }

  const pins = getSavedPins();
  pins.unshift(newPin);
  savePinsToStorage(pins);

  closePinModal();
  renderAllPins();
}

function deletePin(id) {
  const pins = getSavedPins().filter(p => p.id !== id);
  savePinsToStorage(pins);
  renderAllPins();
}

function focusPin(lat, lng) {
  if (mapInstance) {
    mapInstance.setView([lat, lng], 17);
  }
}

function renderAllPins() {
  const pins = getSavedPins();
  const listEl = document.getElementById('saved-pins-list');

  if (pinsLayerGroup) {
    pinsLayerGroup.clearLayers();
  }

  if (pins.length === 0) {
    listEl.innerHTML = `<div class="card"><p>No catches or POIs logged yet. Tap <strong>Drop Pin at My GPS</strong> or tap anywhere on the map to log your first spot.</p></div>`;
    return;
  }

  let listHtml = '';

  pins.forEach(pin => {
    const isCatch = pin.type === 'catch';
    const markerColor = isCatch ? '#22c55e' : '#f59e0b';
    const title = isCatch
      ? `🐟 ${pin.species}${pin.size ? ` (${pin.size} cm)` : ''}`
      : `📍 ${pin.title}`;

    const detailLine = isCatch
      ? (pin.lure ? `Lure/Bait: ${pin.lure}` : 'No lure/bait recorded')
      : `POI Marker`;

    if (pinsLayerGroup) {
      const marker = L.circleMarker([pin.lat, pin.lng], {
        radius: 9,
        fillColor: markerColor,
        color: '#0f172a',
        weight: 2,
        opacity: 1,
        fillOpacity: 0.95
      });

      const popupHtml = `
        <div style="color:#0f172a; font-size:13px; min-width:160px;">
          <strong>${title}</strong><br/>
          <span style="color:#475569; font-size:11px;">${pin.date}</span><br/>
          ${isCatch && pin.lure ? `<b>Used:</b> ${pin.lure}<br/>` : ''} ${pin.notes ? `<i>"${pin.notes}"</i><br/>` : ''}
          <button onclick="deletePin(${pin.id})" style="margin-top:6px; background:#ef4444; color:white; border:none; padding:4px 8px; border-radius:4px; font-size:11px;">Delete Pin</button>
        </div>
      `;
      marker.bindPopup(popupHtml);
      pinsLayerGroup.addLayer(marker);
    }

    listHtml += `
      <div class="card" style="border-left: 4px solid ${markerColor};">
        <div style="display:flex; justify-content:space-between; align-items:flex-start;">
          <div>
            <h2 style="font-size:1rem;">${title}</h2>
            <p style="font-size:0.78rem; color:#94a3b8; margin-bottom:4px;">${pin.date} • ${pin.lat.toFixed(4)}, ${pin.lng.toFixed(4)}</p>
          </div>
          <div style="display:flex; gap:6px;">
            <button onclick="focusPin(${pin.lat}, ${pin.lng})" style="background:#0284c7; color:#fff; border:none; padding:6px 10px; border-radius:6px; font-size:0.78rem; font-weight:600;">View</button>
            <button onclick="deletePin(${pin.id})" style="background:#334155; color:#f87171; border:none; padding:6px 10px; border-radius:6px; font-size:0.78rem; font-weight:600;">✕</button>
          </div>
        </div>
        <p style="font-size:0.85rem; margin-top:4px;">${detailLine}${pin.notes ? ` — <em>${pin.notes}</em>` : ''}</p>
      </div>
    `;
  });

  listEl.innerHTML = listHtml;
}
