const $ = (id) => document.getElementById(id);
const canvas = $('weatherCanvas');
const ctx = canvas.getContext('2d');

const state = {
  unit: localStorage.getItem('unit') || 'c',
  effect: 'none',
  particles: [],
};

/* ========== WMO Code Map ========== */
const WMO = {
  0:  { label: 'صافي',              icon: 'sun',          bg: 'clear-day',    effect: 'none' },
  1:  { label: 'صافي غالباً',        icon: 'partly-day',   bg: 'clear-day',    effect: 'none' },
  2:  { label: 'غائم جزئياً',        icon: 'partly-day',   bg: 'clouds-day',   effect: 'none' },
  3:  { label: 'غائم',               icon: 'cloud',        bg: 'clouds-day',   effect: 'none' },
  45: { label: 'ضباب',               icon: 'fog',          bg: 'fog',          effect: 'none' },
  48: { label: 'ضباب متجمد',         icon: 'fog',          bg: 'fog',          effect: 'none' },
  51: { label: 'رذاذ خفيف',          icon: 'rain',         bg: 'rain',         effect: 'rain' },
  53: { label: 'رذاذ',               icon: 'rain',         bg: 'rain',         effect: 'rain' },
  55: { label: 'رذاذ كثيف',          icon: 'rain',         bg: 'rain',         effect: 'rain' },
  61: { label: 'مطر خفيف',           icon: 'rain',         bg: 'rain',         effect: 'rain' },
  63: { label: 'مطر',                icon: 'rain',         bg: 'rain',         effect: 'rain' },
  65: { label: 'مطر غزير',           icon: 'rain',         bg: 'rain',         effect: 'rain' },
  71: { label: 'ثلج خفيف',           icon: 'snow',         bg: 'snow',         effect: 'snow' },
  73: { label: 'ثلج',                icon: 'snow',         bg: 'snow',         effect: 'snow' },
  75: { label: 'ثلج كثيف',           icon: 'snow',         bg: 'snow',         effect: 'snow' },
  77: { label: 'حبيبات ثلج',         icon: 'snow',         bg: 'snow',         effect: 'snow' },
  80: { label: 'زخات مطر خفيفة',     icon: 'rain',         bg: 'rain',         effect: 'rain' },
  81: { label: 'زخات مطر',           icon: 'rain',         bg: 'rain',         effect: 'rain' },
  82: { label: 'زخات مطر غزيرة',     icon: 'storm',        bg: 'rain',         effect: 'rain' },
  85: { label: 'زخات ثلج',           icon: 'snow',         bg: 'snow',         effect: 'snow' },
  86: { label: 'زخات ثلج كثيفة',     icon: 'snow',         bg: 'snow',         effect: 'snow' },
  95: { label: 'عاصفة رعدية',        icon: 'storm',        bg: 'storm',        effect: 'rain' },
  96: { label: 'عاصفة مع برد',       icon: 'storm',        bg: 'storm',        effect: 'rain' },
  99: { label: 'عاصفة شديدة',        icon: 'storm',        bg: 'storm',        effect: 'rain' },
};

/* Weather themes: [bg-1, bg-2] */
const THEMES = {
  'clear-day':    ['#1e3a8a', '#3b82f6'],
  'clear-night':  ['#0b1120', '#1e1b4b'],
  'clouds-day':   ['#334155', '#64748b'],
  'clouds-night': ['#0f172a', '#334155'],
  'rain':         ['#0f172a', '#334155'],
  'snow':         ['#334155', '#94a3b8'],
  'storm':        ['#0a0016', '#2d1b4e'],
  'fog':          ['#374151', '#6b7280'],
};

const weatherInfo = (code) => WMO[code] || { label: 'غير معروف', icon: 'cloud', bg: 'clouds-night', effect: 'none' };

/* ========== Canvas ========== */
function resizeCanvas() {
  canvas.width = innerWidth;
  canvas.height = innerHeight;
}

function initParticles(effect) {
  state.effect = effect;
  state.particles = [];
  const count = effect === 'rain' ? 140 : effect === 'snow' ? 90 : 0;
  for (let i = 0; i < count; i++) {
    state.particles.push({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      len: 8 + Math.random() * 16,
      speed: effect === 'snow' ? 0.5 + Math.random() * 1 : 7 + Math.random() * 8,
      size: 0.8 + Math.random() * 2,
      drift: (Math.random() - 0.5) * 1.5,
    });
  }
}

function animate() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  if (state.effect === 'rain') {
    ctx.strokeStyle = 'rgba(174,194,224,0.45)';
    ctx.lineWidth = 1.2;
    ctx.lineCap = 'round';
    for (const p of state.particles) {
      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
      ctx.lineTo(p.x + p.drift * 3, p.y + p.len);
      ctx.stroke();
      p.y += p.speed; p.x += p.drift;
      if (p.y > canvas.height + 20) { p.y = -20; p.x = Math.random() * canvas.width; }
    }
  } else if (state.effect === 'snow') {
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    for (const p of state.particles) {
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
      p.y += p.speed;
      p.x += Math.sin(p.y * 0.01) * 0.8 + p.drift * 0.3;
      if (p.y > canvas.height + 10) { p.y = -10; p.x = Math.random() * canvas.width; }
    }
  }
  requestAnimationFrame(animate);
}

/* ========== Helpers ========== */
const toF = (c) => Math.round((c * 9) / 5 + 32);
const fmtTemp = (c) => (state.unit === 'c' ? Math.round(c) : toF(c)) + '°';
const fmtHour = (iso) => new Date(iso).toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit', hour12: true });
const fmtDay = (iso) => new Date(iso).toLocaleDateString('ar-EG', { weekday: 'short' });
const fmtClock = (iso) => new Date(iso).toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit', hour12: true });
const fmtWind = (kmh) => Math.round(kmh) + ' كم/س';

function resolveIcon(iconName, isDay) {
  if (isDay) return iconName;
  if (iconName === 'sun') return 'moon';
  if (iconName === 'partly-day') return 'partly-night';
  return iconName;
}

/* ========== API ========== */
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

/* ========== Render ========== */
function applyTheme(bgKey) {
  const theme = THEMES[bgKey] || THEMES['clouds-night'];
  document.documentElement.style.setProperty('--bg-1', theme[0]);
  document.documentElement.style.setProperty('--bg-2', theme[1]);
}

function setMainIcon(iconName) {
  const use = document.querySelector('#weatherIcon use');
  use.setAttribute('href', `#wi-${iconName}`);
}

function renderCurrent(data, placeName) {
  const c = data.current;
  const isDay = (() => {
    const now = new Date(c.time);
    const sr = new Date(data.daily.sunrise[0]);
    const ss = new Date(data.daily.sunset[0]);
    return now >= sr && now < ss;
  })();

  const info = weatherInfo(c.weather_code);
  const icon = resolveIcon(info.icon, isDay);
  const bgKey = (!isDay && info.bg === 'clear-day') ? 'clear-night'
              : (!isDay && info.bg === 'clouds-day') ? 'clouds-night'
              : info.bg;

  $('locationName').textContent = placeName;
  $('temp').textContent = state.unit === 'c' ? Math.round(c.temperature_2m) : toF(c.temperature_2m);
  $('desc').textContent = info.label;
  $('feelsLike').textContent = `الإحساس ${fmtTemp(c.apparent_temperature)}`;
  $('wind').textContent = fmtWind(c.wind_speed_10m);
  $('humidity').textContent = `${c.relative_humidity_2m}%`;
  $('sunrise').textContent = fmtClock(data.daily.sunrise[0]);
  $('sunset').textContent = fmtClock(data.daily.sunset[0]);
  $('updatedAt').textContent = 'آخر تحديث ' + new Date().toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' });

  setMainIcon(icon);
  applyTheme(bgKey);
  initParticles(info.effect);
  renderHourly(data, isDay);
  renderDaily(data);

  localStorage.setItem('lastPlace', JSON.stringify({ name: placeName, lat: data.latitude, lon: data.longitude }));
}

function renderHourly(data, isDay) {
  const now = new Date();
  let idx = data.hourly.time.findIndex((t) => new Date(t) >= now);
  if (idx < 0) idx = 0;

  const times = data.hourly.time.slice(idx, idx + 24);
  const temps = data.hourly.temperature_2m.slice(idx, idx + 24);
  const codes = data.hourly.weather_code.slice(idx, idx + 24);

  $('hourly').innerHTML = times.map((t, i) => {
    const info = weatherInfo(codes[i]);
    const icon = resolveIcon(info.icon, isDay);
    const isNow = i === 0;
    const label = isNow ? 'الآن' : fmtHour(t);
    return `
      <div class="hour ${isNow ? 'now' : ''}">
        <div class="hour-time">${label}</div>
        <svg viewBox="0 0 64 64"><use href="#wi-${icon}"/></svg>
        <div class="hour-temp">${fmtTemp(temps[i])}</div>
      </div>`;
  }).join('');
}

function renderDaily(data) {
  const weekMin = Math.min(...data.daily.temperature_2m_min);
  const weekMax = Math.max(...data.daily.temperature_2m_max);
  const range = weekMax - weekMin || 1;

  $('daily').innerHTML = data.daily.time.map((t, i) => {
    const info = weatherInfo(data.daily.weather_code[i]);
    const dMin = data.daily.temperature_2m_min[i];
    const dMax = data.daily.temperature_2m_max[i];
    const start = ((dMin - weekMin) / range) * 100;
    const width = ((dMax - dMin) / range) * 100;
    const name = i === 0 ? 'اليوم' : fmtDay(t);

    return `
      <div class="day">
        <span class="day-name">${name}</span>
        <span class="day-icon"><svg viewBox="0 0 64 64"><use href="#wi-${info.icon}"/></svg></span>
        <div class="day-bar-wrap">
          <div class="day-bar" style="--min:${start}%;--width:${width}%"></div>
        </div>
        <span class="day-low">${fmtTemp(dMin)}</span>
        <span class="day-high">${fmtTemp(dMax)}</span>
      </div>`;
  }).join('');
}

/* ========== Actions ========== */
async function loadPlace(lat, lon, name) {
  try {
    const data = await fetchWeather(lat, lon);
    renderCurrent(data, name);
  } catch (e) {
    console.error(e);
    alert('حصلت مشكلة في تحميل بيانات الطقس.');
  }
}

async function search(name) {
  if (!name.trim()) return;
  const results = await geocode(name);
  if (!results.length) { alert('مش لاقي المدينة دي.'); return; }
  const r = results[0];
  loadPlace(r.latitude, r.longitude, `${r.name}${r.admin1 ? '، ' + r.admin1 : ''}${r.country ? ' · ' + r.country : ''}`);
}

function useGeolocation() {
  if (!navigator.geolocation) { alert('متصفحك مش بيدعم تحديد الموقع'); return; }
  navigator.geolocation.getCurrentPosition(
    (pos) => loadPlace(pos.coords.latitude, pos.coords.longitude, 'موقعي الحالي'),
    () => alert('معرفناش نجيب موقعك.')
  );
}

/* ========== Autocomplete ========== */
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
      box.innerHTML = results.map((r) => `
        <div class="suggestion-item"
             data-lat="${r.latitude}" data-lon="${r.longitude}"
             data-name="${r.name}${r.admin1 ? '، ' + r.admin1 : ''}${r.country ? ' · ' + r.country : ''}">
          <span>${r.name}</span>
          <small>${r.admin1 || ''} ${r.country || ''}</small>
        </div>`).join('');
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

/* ========== Unit Toggle ========== */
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

/* ========== Init ========== */
function init() {
  resizeCanvas();
  animate();
  updateUnitBtn();
  bindAutocomplete();

  $('geoBtn').addEventListener('click', useGeolocation);
  $('unitBtn').addEventListener('click', toggleUnit);

  const last = JSON.parse(localStorage.getItem('lastPlace') || 'null');
  if (last) loadPlace(last.lat, last.lon, last.name);
  else loadPlace(30.0444, 31.2357, 'القاهرة · مصر');
}

window.addEventListener('resize', resizeCanvas);
init();
