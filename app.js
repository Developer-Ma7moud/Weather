const $ = (id) => document.getElementById(id);
const canvas = $('weatherCanvas');
const ctx = canvas.getContext('2d');

/* ============ State ============ */
const state = {
  unit: localStorage.getItem('unit') || 'c',
  effect: 'none',
  particles: [],
};

/* ============ Weather code map ============ */
const WMO = {
  0:  { label: 'صافي',                icon: '☀️',  bg: 'clear-day',    effect: 'none' },
  1:  { label: 'صافي غالباً',          icon: '🌤️',  bg: 'clouds-day',   effect: 'none' },
  2:  { label: 'غائم جزئياً',          icon: '⛅',  bg: 'clouds-day',   effect: 'none' },
  3:  { label: 'غائم',                 icon: '☁️',  bg: 'clouds-day',   effect: 'none' },
  45: { label: 'ضباب',                 icon: '🌫️', bg: 'fog',          effect: 'none' },
  48: { label: 'ضباب متجمد',           icon: '🌫️', bg: 'fog',          effect: 'none' },
  51: { label: 'رذاذ خفيف',            icon: '🌦️', bg: 'rain',         effect: 'rain' },
  53: { label: 'رذاذ',                 icon: '🌦️', bg: 'rain',         effect: 'rain' },
  55: { label: 'رذاذ كثيف',            icon: '🌧️', bg: 'rain',         effect: 'rain' },
  61: { label: 'مطر خفيف',             icon: '🌧️', bg: 'rain',         effect: 'rain' },
  63: { label: 'مطر',                  icon: '🌧️', bg: 'rain',         effect: 'rain' },
  65: { label: 'مطر غزير',             icon: '🌧️', bg: 'rain',         effect: 'rain' },
  66: { label: 'مطر متجمد',            icon: '🌧️', bg: 'rain',         effect: 'rain' },
  67: { label: 'مطر غزير متجمد',       icon: '🌧️', bg: 'rain',         effect: 'rain' },
  71: { label: 'ثلج خفيف',             icon: '🌨️', bg: 'snow',         effect: 'snow' },
  73: { label: 'ثلج',                  icon: '🌨️', bg: 'snow',         effect: 'snow' },
  75: { label: 'ثلج كثيف',             icon: '❄️', bg: 'snow',         effect: 'snow' },
  77: { label: 'حبيبات ثلج',           icon: '🌨️', bg: 'snow',         effect: 'snow' },
  80: { label: 'زخات مطر خفيفة',       icon: '🌦️', bg: 'rain',         effect: 'rain' },
  81: { label: 'زخات مطر',             icon: '🌧️', bg: 'rain',         effect: 'rain' },
  82: { label: 'زخات مطر غزيرة',       icon: '⛈️', bg: 'rain',         effect: 'rain' },
  85: { label: 'زخات ثلج',             icon: '🌨️', bg: 'snow',         effect: 'snow' },
  86: { label: 'زخات ثلج كثيفة',       icon: '❄️', bg: 'snow',         effect: 'snow' },
  95: { label: 'عاصفة رعدية',          icon: '⛈️', bg: 'storm',        effect: 'rain' },
  96: { label: 'عاصفة مع برد',         icon: '⛈️', bg: 'storm',        effect: 'rain' },
  99: { label: 'عاصفة شديدة',          icon: '⛈️', bg: 'storm',        effect: 'rain' },
};

const weatherInfo = (code) => WMO[code] || { label: 'غير معروف', icon: '❔', bg: 'clouds-night', effect: 'none' };

/* ============ Canvas particles ============ */
function resizeCanvas() {
  canvas.width = innerWidth;
  canvas.height = innerHeight;
}

function initParticles(effect) {
  state.effect = effect;
  state.particles = [];
  const count = effect === 'rain' ? 180 : effect === 'snow' ? 120 : 0;
  for (let i = 0; i < count; i++) {
    state.particles.push({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      len: 8 + Math.random() * 18,
      speed: effect === 'snow' ? 0.6 + Math.random() * 1.2 : 8 + Math.random() * 10,
      size: 0.8 + Math.random() * 2.2,
      drift: (Math.random() - 0.5) * 2,
    });
  }
}

function animate() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  if (state.effect === 'rain') {
    ctx.strokeStyle = 'rgba(174,194,224,0.55)';
    ctx.lineWidth = 1.4;
    ctx.lineCap = 'round';
    for (const p of state.particles) {
      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
      ctx.lineTo(p.x + p.drift * 3, p.y + p.len);
      ctx.stroke();
      p.y += p.speed;
      p.x += p.drift;
      if (p.y > canvas.height + 20) { p.y = -20; p.x = Math.random() * canvas.width; }
    }
  } else if (state.effect === 'snow') {
    ctx.fillStyle = 'rgba(255,255,255,0.9)';
    for (const p of state.particles) {
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
      p.y += p.speed;
      p.x += Math.sin(p.y * 0.012) * 0.9 + p.drift * 0.4;
      if (p.y > canvas.height + 10) { p.y = -10; p.x = Math.random() * canvas.width; }
    }
  }
  requestAnimationFrame(animate);
}

/* ============ Helpers ============ */
const toF = (c) => Math.round((c * 9) / 5 + 32);
const fmtTemp = (c) => (state.unit === 'c' ? Math.round(c) : toF(c)) + '°';
const fmtHour = (iso) => new Date(iso).toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit', hour12: true });
const fmtDay = (iso) => new Date(iso).toLocaleDateString('ar-EG', { weekday: 'short' });
const fmtClock = (iso) => new Date(iso).toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit', hour12: true });

/* ============ API ============ */
async function geocode(name) {
  const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(name)}&count=6&language=ar&format=json`;
  const r = await fetch(url);
  const data = await r.json();
  return data.results || [];
}

async function fetchWeather(lat, lon) {
  const url =
    `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}` +
    `&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m` +
    `&hourly=temperature_2m,weather_code` +
    `&daily=weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset` +
    `&timezone=auto&forecast_days=7`;
  const r = await fetch(url);
  return r.json();
}

/* ============ Render ============ */
function applyWeatherTheme(code, isDay) {
  const info = weatherInfo(code);
  let bg = info.bg;
  if (!isDay && bg === 'clear-day')   bg = 'clear-night';
  if (!isDay && bg === 'clouds-day')  bg = 'clouds-night';

  $('bgLayer').className = 'bg-layer ' + bg;
  $('weatherIcon').textContent = info.icon;
  $('desc').textContent = info.label;
  initParticles(info.effect);
}

function renderCurrent(data, placeName) {
  const c = data.current;
  const isDay = (() => {
    const now = new Date(c.time);
    const sr = new Date(data.daily.sunrise[0]);
    const ss = new Date(data.daily.sunset[0]);
    return now >= sr && now < ss;
  })();

  $('locationName').textContent = placeName;
  $('temp').textContent = state.unit === 'c' ? Math.round(c.temperature_2m) : toF(c.temperature_2m);
  $('feelsLike').textContent = `الإحساس ${fmtTemp(c.apparent_temperature)} · رطوبة ${c.relative_humidity_2m}%`;
  $('wind').textContent = `${Math.round(c.wind_speed_10m)} كم/س`;
  $('humidity').textContent = `${c.relative_humidity_2m}%`;
  $('sunrise').textContent = fmtClock(data.daily.sunrise[0]);
  $('sunset').textContent = fmtClock(data.daily.sunset[0]);
  $('updatedAt').textContent = 'آخر تحديث: ' + new Date().toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' });

  applyWeatherTheme(c.weather_code, isDay);
  renderHourly(data);
  renderDaily(data);

  localStorage.setItem('lastPlace', JSON.stringify({ name: placeName, lat: data.latitude, lon: data.longitude }));
}

function renderHourly(data) {
  const now = new Date();
  const idx = data.hourly.time.findIndex((t) => new Date(t) >= now);
  const slice = data.hourly.time.slice(idx, idx + 24);
  const temps = data.hourly.temperature_2m.slice(idx, idx + 24);
  const codes = data.hourly.weather_code.slice(idx, idx + 24);

  $('hourly').innerHTML = slice
    .map((t, i) => {
      const info = weatherInfo(codes[i]);
      return `
        <div class="hour-card">
          <div class="hour-time">${fmtHour(t)}</div>
          <div class="hour-icon">${info.icon}</div>
          <div class="hour-temp">${fmtTemp(temps[i])}</div>
        </div>`;
    })
    .join('');
}

function renderDaily(data) {
  $('daily').innerHTML = data.daily.time
    .map((t, i) => {
      const info = weatherInfo(data.daily.weather_code[i]);
      const max = fmtTemp(data.daily.temperature_2m_max[i]);
      const min = fmtTemp(data.daily.temperature_2m_min[i]);
      const name = i === 0 ? 'اليوم' : fmtDay(t);
      return `
        <div class="day-row">
          <div class="day-name">${name}</div>
          <div class="day-icon">${info.icon}</div>
          <div class="day-temps"><span class="max">${max}</span><span class="min">${min}</span></div>
        </div>`;
    })
    .join('');
}

/* ============ Actions ============ */
async function loadPlace(lat, lon, name) {
  try {
    const data = await fetchWeather(lat, lon);
    renderCurrent(data, name);
  } catch (e) {
    console.error(e);
    alert('حصلت مشكلة في تحميل بيانات الطقس. جرّب تاني.');
  }
}

async function search(name) {
  if (!name.trim()) return;
  const results = await geocode(name);
  if (!results.length) { alert('مش لاقي المدينة دي، جرّب اسم تاني.'); return; }
  const r = results[0];
  loadPlace(r.latitude, r.longitude, `${r.name}${r.admin1 ? '، ' + r.admin1 : ''}${r.country ? ' · ' + r.country : ''}`);
}

function useGeolocation() {
  if (!navigator.geolocation) { alert('متصفحك مش بيدعم تحديد الموقع'); return; }
  navigator.geolocation.getCurrentPosition(
    (pos) => loadPlace(pos.coords.latitude, pos.coords.longitude, 'موقعي الحالي'),
    () => alert('معرفناش نجيب موقعك. اسمح بالوصول للموقع وجرب تاني.')
  );
}

/* ============ Autocomplete ============ */
let suggestTimer;
function bindAutocomplete() {
  const input = $('searchInput');
  const box = $('suggestions');

  input.addEventListener('input', () => {
    clearTimeout(suggestTimer);
    const q = input.value.trim();
    if (q.length < 2) { box.classList.remove('active'); return; }

    suggestTimer = setTimeout(async () => {
      const results = await geocode(q);
      if (!results.length) { box.classList.remove('active'); return; }
      box.innerHTML = results
        .map((r) => `
          <div class="suggestion-item" data-lat="${r.latitude}" data-lon="${r.longitude}"
               data-name="${r.name}${r.admin1 ? '، ' + r.admin1 : ''}${r.country ? ' · ' + r.country : ''}">
            ${r.name}<small>${r.admin1 || ''} ${r.country || ''}</small>
          </div>`)
        .join('');
      box.classList.add('active');

      box.querySelectorAll('.suggestion-item').forEach((el) => {
        el.addEventListener('click', () => {
          input.value = '';
          box.classList.remove('active');
          loadPlace(parseFloat(el.dataset.lat), parseFloat(el.dataset.lon), el.dataset.name);
        });
      });
    }, 300);
  });

  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      box.classList.remove('active');
      search(input.value);
      input.value = '';
    }
  });

  document.addEventListener('click', (e) => {
    if (!e.target.closest('.search-wrap')) box.classList.remove('active');
  });
}

/* ============ Unit toggle ============ */
function updateUnitBtn() {
  $('unitBtn').textContent = state.unit === 'c' ? '°C' : '°F';
}

function toggleUnit() {
  state.unit = state.unit === 'c' ? 'f' : 'c';
  localStorage.setItem('unit', state.unit);
  updateUnitBtn();
  const last = JSON.parse(localStorage.getItem('lastPlace') || 'null');
  if (last) loadPlace(last.lat, last.lon, last.name);
}

/* ============ Init ============ */
function init() {
  resizeCanvas();
  animate();
  updateUnitBtn();
  bindAutocomplete();

  $('geoBtn').addEventListener('click', useGeolocation);
  $('unitBtn').addEventListener('click', toggleUnit);

  const last = JSON.parse(localStorage.getItem('lastPlace') || 'null');
  if (last) {
    loadPlace(last.lat, last.lon, last.name);
  } else {
    // Default: Cairo
    loadPlace(30.0444, 31.2357, 'القاهرة · مصر');
  }
}

window.addEventListener('resize', resizeCanvas);
init();
