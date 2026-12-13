let weatherCache = {};
let activeWeatherSpotId = null;

function degToCompass(deg) {
  const dirs = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'];
  return dirs[Math.round(deg / 22.5) % 16];
}

function isCoastalWaterway(spot) {
  return spot.id === 'eagle-point' || spot.id === 'westernport';
}

function getStorageNote(spotId) {
  const notes = {
    'blue-rock': 'Managed by Southern Rural Water (Tanjil River). Typically fluctuates between 75%–100% capacity; check SRW Storage Reports after heavy Gippsland rain.',
    'nillahcootie': 'Managed by Goulburn-Murray Water (Broken River). Relatively shallow basin—bank access changes noticeably when below 60% capacity.',
    'eildon': 'Managed by Goulburn-Murray Water. High water floods grassy margins (prime Cod/Yella territory); lower levels expose rocky points and standing timber.'
  };
  return notes[spotId] || 'Inland freshwater impoundment.';
}

async function loadWeatherForSelectedWaterway(forceRefresh = false) {
  const selectedId = document.getElementById('waterway-select')?.value || 'blue-rock';
  const spot = WATERWAYS_DATA.find(w => w.id === selectedId) || WATERWAYS_DATA[0];
  activeWeatherSpotId = spot.id;

  const statusEl = document.getElementById('weather-status');
  statusEl.textContent = `Fetching live BOM / Open-Meteo data for ${spot.name}...`;

  if (!forceRefresh && weatherCache[spot.id]) {
    renderWeatherDashboard(spot, weatherCache[spot.id]);
    return;
  }

  const [lat, lon] = spot.coords;
  const weatherUrl = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&hourly=temperature_2m,precipitation_probability,precipitation,pressure_msl,wind_speed_10m,wind_direction_10m,wind_gusts_10m,cloud_cover&daily=temperature_2m_max,temperature_2m_min,sunrise,sunset,precipitation_sum,wind_speed_10m_max,wind_direction_10m_dominant&past_days=2&forecast_days=14&timezone=Australia%2FMelbourne`;

  try {
    const promises = [fetch(weatherUrl).then(r => r.json())];

    if (isCoastalWaterway(spot)) {
      const marineUrl = `https://marine-api.open-meteo.com/v1/marine?latitude=${lat}&longitude=${lon}&hourly=sea_level_height_msl,wave_height&past_days=2&forecast_days=7&timezone=Australia%2FMelbourne`;
      promises.push(fetch(marineUrl).then(r => r.json()).catch(() => null));
    } else {
      promises.push(Promise.resolve(null));
    }

    const [forecastData, marineData] = await Promise.all(promises);
    weatherCache[spot.id] = { forecast: forecastData, marine: marineData };
    renderWeatherDashboard(spot, weatherCache[spot.id]);
  } catch (err) {
    statusEl.textContent = 'Unable to fetch weather. Check internet connection and tap Refresh.';
  }
}

function renderWeatherDashboard(spot, data) {
  const { forecast, marine } = data;
  const statusEl = document.getElementById('weather-status');
  statusEl.textContent = `${spot.name} (${spot.coords[0].toFixed(2)}, ${spot.coords[1].toFixed(2)}) • Updated`;

  // Find current hour index in hourly array (past_days=2 means index ~48 is today 00:00)
  const nowIso = new Date().toLocaleString('sv-SE', { timeZone: 'Australia/Melbourne' }).replace(' ', 'T').slice(0, 13);
  let startIdx = forecast.hourly.time.findIndex(t => t.startsWith(nowIso));
  if (startIdx < 0) startIdx = 48;

  // Allow sliding up to 7 days (168 hours) ahead from current hour
  const maxIdx = Math.min(forecast.hourly.time.length - 1, startIdx + 168);

  const slider = document.getElementById('time-slider');
  slider.min = startIdx;
  slider.max = maxIdx;
  slider.value = startIdx;

  slider.oninput = () => updateSliderHour(spot, data, parseInt(slider.value, 10));
  updateSliderHour(spot, data, startIdx);
  renderFourteenDayForecast(forecast);
}

function calculateBiteRating(spot, forecast, marine, idx) {
  let score = 52;
  const reasons = [];

  const pressureNow = forecast.hourly.pressure_msl[idx];
  const pressure3hAgo = forecast.hourly.pressure_msl[Math.max(0, idx - 3)];
  const pressure6hAgo = forecast.hourly.pressure_msl[Math.max(0, idx - 6)];
  const diff3h = pressureNow - pressure3hAgo;
  const diff6h = pressureNow - pressure6hAgo;

  // 1. Barometric Pressure & Trend
  if (diff3h <= -1.2 || diff6h <= -2.2) {
    score += 18;
    reasons.push(`Dropping barometer (${diff3h.toFixed(1)} hPa/3h) triggers pre-front feeding`);
  } else if (pressureNow >= 1013 && pressureNow <= 1022 && Math.abs(diff3h) < 1.0) {
    score += 12;
    reasons.push(`Steady prime pressure (${pressureNow.toFixed(0)} hPa)`);
  } else if (diff3h >= 1.8) {
    score -= 12;
    reasons.push(`Rapidly rising pressure (+${diff3h.toFixed(1)} hPa/3h) can slow bite`);
  } else if (pressureNow < 1004) {
    score -= 8;
    reasons.push(`Deep low pressure (${pressureNow.toFixed(0)} hPa)`);
  }

  // 2. Time of Day (Dawn & Dusk Major Windows)
  const timeStr = forecast.hourly.time[idx];
  const hour = parseInt(timeStr.split('T')[1].split(':')[0], 10);
  if ((hour >= 5 && hour <= 8) || (hour >= 17 && hour <= 20)) {
    score += 16;
    reasons.push('Prime dawn/dusk low-light feeding window');
  } else if (hour >= 11 && hour <= 14) {
    score -= 6;
    reasons.push('High midday sun (fish hold deeper in structure)');
  }

  // 3. Wind Speed & Gusts
  const wind = forecast.hourly.wind_speed_10m[idx];
  if (wind >= 6 && wind <= 18) {
    score += 8;
    reasons.push(`Light ripple (${Math.round(wind)} km/h) breaks surface glare`);
  } else if (wind > 28) {
    score -= 16;
    reasons.push(`Strong wind (${Math.round(wind)} km/h) limits boat/kayak control`);
  }

  // 4. Tide Movement (if coastal/estuary)
  if (isCoastalWaterway(spot) && marine && marine.hourly && marine.hourly.sea_level_height_msl) {
    const hNow = marine.hourly.sea_level_height_msl[idx];
    const hPrev = marine.hourly.sea_level_height_msl[Math.max(0, idx - 1)];
    if (hNow !== null && hPrev !== null) {
      const rate = Math.abs(hNow - hPrev);
      if (rate >= 0.12 && rate <= 0.45) {
        score += 10;
        reasons.push('Active tidal flow moving baitfish');
      } else if (rate < 0.04) {
        score -= 4;
        reasons.push('Slack water (good for deep channels, slower on flats)');
      }
    }
  }

  // 5. Cloud Cover Bonus
  const cloud = forecast.hourly.cloud_cover[idx];
  if (cloud >= 65) {
    score += 5;
    reasons.push('Overcast sky reduces fish wariness');
  }

  score = Math.max(10, Math.min(98, Math.round(score)));
  let label = 'Fair';
  let color = '#eab308';
  if (score >= 78) { label = 'HOT BITE'; color = '#22c55e'; }
  else if (score >= 62) { label = 'Good'; color = '#38bdf8'; }
  else if (score < 42) { label = 'Tough'; color = '#ef4444'; }

  return { score, label, color, reasons: reasons.slice(0, 3) };
}

function updateSliderHour(spot, data, idx) {
  const { forecast, marine } = data;
  const timeIso = forecast.hourly.time[idx];
  const dt = new Date(timeIso);
  const formattedTime = dt.toLocaleDateString('en-AU', { weekday: 'short', day: 'numeric', month: 'short' }) +
                        ' • ' + dt.toLocaleTimeString('en-AU', { hour: '2-digit', minute: '2-digit' });

  document.getElementById('slider-time-display').textContent = formattedTime;

  // Bite Rating
  const bite = calculateBiteRating(spot, forecast, marine, idx);
  const badgeEl = document.getElementById('bite-score-badge');
  badgeEl.textContent = `${bite.score}% — ${bite.label}`;
  badgeEl.style.backgroundColor = bite.color;
  badgeEl.style.color = '#0f172a';

  document.getElementById('bite-reasons').innerHTML = bite.reasons.map(r => `• ${r}`).join('<br/>');

  // Hourly Metrics
  const temp = forecast.hourly.temperature_2m[idx];
  const wind = forecast.hourly.wind_speed_10m[idx];
  const gusts = forecast.hourly.wind_gusts_10m[idx];
  const windDir = degToCompass(forecast.hourly.wind_direction_10m[idx]);
  const baro = forecast.hourly.pressure_msl[idx];
  const baro3h = forecast.hourly.pressure_msl[Math.max(0, idx - 3)];
  const baroDelta = baro - baro3h;
  const baroArrow = baroDelta > 0.4 ? '↗ Rising' : (baroDelta < -0.4 ? '↘ Falling' : '→ Steady');
  const rainProb = forecast.hourly.precipitation_probability[idx];
  const rainMm = forecast.hourly.precipitation[idx];

  document.getElementById('metric-temp').textContent = `${temp.toFixed(1)}°C`;
  document.getElementById('metric-wind').textContent = `${Math.round(wind)} km/h ${windDir} (G ${Math.round(gusts)})`;
  document.getElementById('metric-baro').textContent = `${baro.toFixed(1)} hPa (${baroArrow})`;
  document.getElementById('metric-rain').textContent = `${rainProb}% (${rainMm.toFixed(1)} mm)`;

  // Render Barometer History Sparkline (past 24h to +6h around selected hour)
  renderBaroChart(forecast.hourly.pressure_msl, forecast.hourly.time, idx);

  // Render Tide or Water Level Card
  renderTideOrLevelCard(spot, marine, idx);
}

function renderBaroChart(pressures, times, currentIdx) {
  const start = Math.max(0, currentIdx - 24);
  const end = Math.min(pressures.length - 1, currentIdx + 6);
  const slice = pressures.slice(start, end + 1);
  if (slice.length < 2) return;

  const minP = Math.min(...slice) - 0.5;
  const maxP = Math.max(...slice) + 0.5;
  const range = Math.max(1, maxP - minP);

  const w = 300;
  const h = 75;
  const points = slice.map((val, i) => {
    const x = (i / (slice.length - 1)) * w;
    const y = h - ((val - minP) / range) * (h - 16) - 8;
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  }).join(' ');

  const activeRelIdx = currentIdx - start;
  const activeX = (activeRelIdx / (slice.length - 1)) * w;
  const activeY = h - ((pressures[currentIdx] - minP) / range) * (h - 16) - 8;

  document.getElementById('baro-chart-container').innerHTML = `
    <svg viewBox="0 0 ${w} ${h}" style="width:100%; height:80px; overflow:visible;">
      <polyline fill="none" stroke="#38bdf8" stroke-width="2.5" points="${points}" />
      <line x1="${activeX}" y1="0" x2="${activeX}" y2="${h}" stroke="#f59e0b" stroke-dasharray="3,3" stroke-width="1.5" />
      <circle cx="${activeX}" cy="${activeY}" r="4.5" fill="#f59e0b" stroke="#0f172a" stroke-width="1.5" />
    </svg>
    <div style="display:flex; justify-content:space-between; font-size:0.72rem; color:#94a3b8; margin-top:2px;">
      <span>-24h (${slice[0].toFixed(1)} hPa)</span>
      <span style="color:#f59e0b; font-weight:600;">Selected: ${pressures[currentIdx].toFixed(1)} hPa</span>
      <span>+6h (${slice[slice.length - 1].toFixed(1)} hPa)</span>
    </div>
  `;
}

function renderTideOrLevelCard(spot, marine, idx) {
  const container = document.getElementById('tide-level-card');

  if (!isCoastalWaterway(spot) || !marine || !marine.hourly || !marine.hourly.sea_level_height_msl) {
    container.innerHTML = `
      <h3>Water Level & Storage Info</h3>
      <p>${getStorageNote(spot.id)}</p>
      <p style="font-size:0.8rem; color:#94a3b8;">Tip: Falling water levels concentrate baitfish into main river channels; rising water floods bankside grass and grubs.</p>
    `;
    return;
  }

  const levels = marine.hourly.sea_level_height_msl;
  const times = marine.hourly.time;
  const hNow = levels[idx];
  const hPrev = levels[Math.max(0, idx - 1)];

  if (hNow === null || hNow === undefined) {
    container.innerHTML = `<h3>Tide & Swell</h3><p>Marine grid point unavailable for this exact coordinate.</p>`;
    return;
  }

  const diff = hNow - hPrev;
  const state = Math.abs(diff) < 0.03 ? 'Slack Water' : (diff > 0 ? 'Incoming (Rising) Tide ↗' : 'Outgoing (Falling) Tide ↘');

  // Find next High and Low turning points over the next 14 hours
  let turns = [];
  for (let i = Math.max(1, idx); i < Math.min(levels.length - 1, idx + 14); i++) {
    if (levels[i] > levels[i - 1] && levels[i] >= levels[i + 1]) {
      const t = new Date(times[i]).toLocaleTimeString('en-AU', { hour: '2-digit', minute: '2-digit' });
      turns.push(`High ${t} (${levels[i].toFixed(2)}m)`);
    } else if (levels[i] < levels[i - 1] && levels[i] <= levels[i + 1]) {
      const t = new Date(times[i]).toLocaleTimeString('en-AU', { hour: '2-digit', minute: '2-digit' });
      turns.push(`Low ${t} (${levels[i].toFixed(2)}m)`);
    }
  }

  container.innerHTML = `
    <h3>Tide State & Turning Times</h3>
    <div class="tackle-row">
      <span class="tackle-key">Current Tide Flow (at Slider Time)</span>
      <strong style="color:#38bdf8;">${state}</strong> • Sea Level: ${hNow.toFixed(2)}m MSL
    </div>
    <div class="tackle-row">
      <span class="tackle-key">Upcoming Tide Turns</span>
      ${turns.length ? turns.slice(0, 3).join('  |  ') : 'No turn in next 14h'}
    </div>
  `;
}

function renderFourteenDayForecast(forecast) {
  const daily = forecast.daily;
  const hourly = forecast.hourly;
  const listEl = document.getElementById('fourteen-day-list');
  let html = '';

  for (let d = 0; d < daily.time.length; d++) {
    const dateObj = new Date(daily.time[d] + 'T12:00:00');
    const dayLabel = dateObj.toLocaleDateString('en-AU', { weekday: 'short', day: 'numeric', month: 'short' });
    const sunrise = daily.sunrise[d].split('T')[1];
    const sunset = daily.sunset[d].split('T')[1];
    const minT = Math.round(daily.temperature_2m_min[d]);
    const maxT = Math.round(daily.temperature_2m_max[d]);
    const windMax = Math.round(daily.wind_speed_10m_max[d]);
    const windDir = degToCompass(daily.wind_direction_10m_dominant[d]);
    const rain = daily.precipitation_sum[d].toFixed(1);

    // Grab midday pressure for that day
    const middayIdx = d * 24 + 12;
    const middayBaro = hourly.pressure_msl[middayIdx] ? `${hourly.pressure_msl[middayIdx].toFixed(0)} hPa` : '-';

    html += `
      <div class="card" style="padding:11px 14px; margin-bottom:8px;">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:6px;">
          <strong style="color:#f1f5f9; font-size:0.95rem;">${dayLabel}</strong>
          <span style="color:#38bdf8; font-weight:700; font-size:0.9rem;">${minT}° / ${maxT}°C</span>
        </div>
        <div style="display:grid; grid-template-columns: 1fr 1fr; gap:4px; font-size:0.8rem; color:#cbd5e1;">
          <div>🌅 ${sunrise}  •  🌇 ${sunset}</div>
          <div>💨 ${windMax} km/h ${windDir}</div>
          <div>🌧️ Rain: ${rain} mm</div>
          <div>⏲️ Baro: ${middayBaro}</div>
        </div>
      </div>
    `;
  }

  listEl.innerHTML
