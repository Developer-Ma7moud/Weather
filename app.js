// 1. رسم النجوم في الخلفية (زي الصورة)
const canvas = document.getElementById('starsCanvas');
const ctx = canvas.getContext('2d');
let stars = [];

function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  initStars();
}

function initStars() {
  stars = [];
  for (let i = 0; i < 150; i++) {
    stars.push({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      radius: Math.random() * 1.5,
      alpha: Math.random(),
      speed: Math.random() * 0.02
    });
  }
}

function drawStars() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  stars.forEach(star => {
    ctx.beginPath();
    ctx.arc(star.x, star.y, star.radius, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(255, 255, 255, ${star.alpha})`;
    ctx.fill();
    
    // وميض النجوم
    star.alpha += star.speed;
    if (star.alpha > 1 || star.alpha < 0.1) star.speed *= -1;
  });
  requestAnimationFrame(drawStars);
}

window.addEventListener('resize', resizeCanvas);
resizeCanvas();
drawStars();

// 2. جلب البيانات من Open-Meteo
async function getWeather(lat, lon) {
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,weather_code&daily=temperature_2m_max,temperature_2m_min&timezone=auto`;
  const res = await fetch(url);
  const data = await res.json();
  
  // تحديث البيانات في الواجهة
  document.getElementById('currentTemp').textContent = Math.round(data.current.temperature_2m) + '°';
  document.getElementById('humidityVal').textContent = data.current.relative_humidity_2m + '%';
  document.getElementById('highLow').textContent = `↑${Math.round(data.daily.temperature_2m_max[0])}° / ↓${Math.round(data.daily.temperature_2m_min[0])}°`;
}

// تشغيل بالبيانات الافتراضية (القاهرة)
getWeather(30.0444, 31.2357);
