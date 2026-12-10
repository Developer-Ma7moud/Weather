const $ = (id) => document.getElementById(id);
const state = {lat:30.0444, lon:31.2357, city:"القاهرة", country:"مصر", unit:"c", weather:null, timer:null};
const weatherInfo = (code) => {
  if (code === 0) return ["سماء صافية","سماء صافية"];
  if ([1,2].includes(code)) return ["غائم جزئياً","غيوم خفيفة"];
  if (code === 3) return ["غائم","سحب تغطي السماء"];
  if ([45,48].includes(code)) return ["شبورة","ضباب في الأجواء"];
  if ([51,53,55,56,57].includes(code)) return ["رذاذ","فرصة لرذاذ خفيف"];
  if ([61,63,65,66,67,80,81,82].includes(code)) return ["أمطار","أجواء ممطرة"];
  if ([71,73,75,77,85,86].includes(code)) return ["ثلوج","تساقط ثلجي"];
  if ([95,96,99].includes(code)) return ["عواصف رعدية","احتمال نشاط رعدي"];
  return ["حالة جوية متغيرة","تابع تحديثات الطقس"];
};
const iconFor = (code, hour) => {
  const night = hour !== undefined && (hour < 6 || hour >= 19);
  if ([0,1].includes(code)) return night ? "☾" : "☀";
  if ([2,3].includes(code)) return night ? "☁" : "🌤";
  if ([45,48].includes(code)) return "🌫";
  if ([51,53,55,56,57,61,63,65,66,67,80,81,82].includes(code)) return "🌧";
  if ([71,73,75,77,85,86].includes(code)) return "❄";
  if ([95,96,99].includes(code)) return "⛈";
  return "☁";
};
const toC = (v) => state.unit === "c" ? Math.round(v) : Math.round(v*9/5+32);
const temp = (v) => state.unit === "c" ? Math.round(v) : Math.round(v*9/5+32);
const timeOnly = (value) => value ? value.slice(11,16) : "--:--";
const weekday = (date, i) => i === 0 ? "اليوم" : new Intl.DateTimeFormat("ar-EG",{weekday:"long"}).format(new Date(date+"T12:00:00"));
const direction = (deg) => ["شمال","شمال شرقي","شرق","جنوب شرقي","جنوب","جنوب غربي","غرب","شمال غربي"][Math.round(deg/45)%8];
const setText = (id,value) => { $(id).textContent = value; };
function showToast(message){const el=$("toast");el.textContent=message;el.classList.add("show");clearTimeout(showToast.t);showToast.t=setTimeout(()=>el.classList.remove("show"),2800);}
function setBusy(busy){$("searchHint").textContent=busy?"بنحدّث حالة الطقس...":"جرّب البحث عن القاهرة أو الإسكندرية أو أي مدينة حول العالم";}
async function loadWeather(lat,lon,city,country){
  setBusy(true);
  try{
    const url=new URL("https://api.open-meteo.com/v1/forecast");
    url.search=new URLSearchParams({latitude:lat,longitude:lon,current:"temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,pressure_msl,surface_pressure,wind_speed_10m,wind_direction_10m",hourly:"temperature_2m,precipitation_probability,weather_code",daily:"weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset,uv_index_max,precipitation_probability_max",timezone:"auto",forecast_days:"7",forecast_hours:"24",wind_speed_unit:"kmh"}).toString();
    const response=await fetch(url);if(!response.ok)throw new Error("تعذر الاتصال بمصدر الطقس");const data=await response.json();
    state.lat=lat;state.lon=lon;state.city=city;state.country=country;state.weather=data;
    render(data);localStorage.setItem("weather-place",JSON.stringify({lat,lon,city,country}));
    $("citySearch").value="";$("suggestions").innerHTML="";
  }catch(error){showToast("حصلت مشكلة في تحميل الطقس. جرّب تاني.");console.error(error);}
  finally{setBusy(false);}
}
function render(data){
  const c=data.current,d=data.daily,h=data.hourly;
  const [condition,summary]=weatherInfo(c.weather_code);
  setText("cityName",state.city+(state.country?"، "+state.country:""));
  setText("localDate",new Intl.DateTimeFormat("ar-EG",{weekday:"long",day:"numeric",month:"long"}).format(new Date(c.time)));
  setText("temperature",temp(c.temperature_2m));setText("condition",condition);
  $("weatherSymbol").innerHTML='<span class="sun-core"></span><span class="sun-halo"></span>';
  if(c.weather_code!==0 && c.weather_code!==1){$("weatherSymbol").innerHTML='<span style="font-size:62px;filter:drop-shadow(0 0 18px #83dff177)">'+iconFor(c.weather_code,Number(c.time.slice(11,13)))+'</span>';}
  setText("feelsLike",temp(c.apparent_temperature)+"°");setText("highTemp",temp(d.temperature_2m_max[0])+"°");setText("lowTemp",temp(d.temperature_2m_min[0])+"°");
  setText("weatherSummary",summary+" في "+state.city+". "+(c.is_day?"استمتع بباقي يومك.":"نتمنى لك ليلة هادئة."));
  setText("sunrise",timeOnly(d.sunrise[0]));setText("sunset",timeOnly(d.sunset[0]));
  setText("updatedAt","آخر تحديث "+timeOnly(c.time));
  setText("humidity",c.relative_humidity_2m);$("humidityBar").style.width=c.relative_humidity_2m+"%";
  setText("wind",Math.round(c.wind_speed_10m));setText("windDirection","اتجاه الرياح: "+direction(c.wind_direction_10m));
  const currentHourIndex=h.time.findIndex(t=>t.slice(0,13)===c.time.slice(0,13));const rainChance=currentHourIndex>=0?(h.precipitation_probability[currentHourIndex]??0):0;setText("rain",rainChance);$("rainBar").style.width=rainChance+"%";
  const uv=d.uv_index_max[0]??0;setText("uv",uv.toFixed(1));setText("uvNote",uv<3?"منخفض — حماية بسيطة تكفي":uv<6?"متوسط — يُفضّل استخدام واقٍ":"مرتفع — تجنّب شمس الظهيرة");$("uvBar").style.width=Math.min(100,uv/11*100)+"%";
  setText("pressure",Math.round(c.pressure_msl));setText("visibility","--");setText("visibilityNote","غير متاحة من المصدر الحالي");
  renderHourly(h);renderWeekly(d);
}
function renderHourly(h){
  const now=state.weather.current.time.slice(0,13);
  let start=h.time.findIndex(t=>t.slice(0,13)>=now);if(start<0)start=0;
  const rows=Array.from({length:8},(_,i)=>{const n=start+i*3;return n<h.time.length?{time:h.time[n],temp:h.temperature_2m[n],rain:h.precipitation_probability[n],code:h.weather_code[n]}:null;}).filter(Boolean);
  $("hourlyForecast").innerHTML=rows.map((x,i)=>'<div class="hour-item"><div class="hour-time">'+(i===0?"الآن":timeOnly(x.time))+'</div><div class="hour-icon">'+iconFor(x.code,Number(x.time.slice(11,13)))+'</div><div class="hour-temp">'+temp(x.temp)+'°</div><div class="hour-rain">💧 '+(x.rain??0)+'%</div></div>').join("");
}
function renderWeekly(d){
  $("weeklyForecast").innerHTML=d.time.map((date,i)=>{const [desc]=weatherInfo(d.weather_code[i]);return '<div class="day-row"><span class="day-name">'+weekday(date,i)+'</span><span class="day-icon">'+iconFor(d.weather_code[i],13)+'</span><span class="day-desc">'+desc+'</span><span class="day-rain">💧 '+(d.precipitation_probability_max[i]??0)+'%</span><span class="day-temps"><span>'+temp(d.temperature_2m_max[i])+'°</span><span>'+temp(d.temperature_2m_min[i])+'°</span></span></div>';}).join("");
}
async function searchCities(query){
  if(query.trim().length<2){$("suggestions").innerHTML="";return;}
  try{const url=new URL("https://geocoding-api.open-meteo.com/v1/search");url.search=new URLSearchParams({name:query,count:6,language:"ar",format:"json"}).toString();const res=await fetch(url);const data=await res.json();
    $("suggestions").innerHTML=(data.results||[]).map((p,i)=>'<button class="suggestion" data-index="'+i+'" type="button">'+p.name+' <small>'+[p.admin1,p.country].filter(Boolean).join("، ")+'</small></button>').join("");
    [...$("suggestions").querySelectorAll("button")].forEach((button,i)=>button.addEventListener("click",()=>{const p=data.results[i];loadWeather(p.latitude,p.longitude,p.name,p.country||"");}));
    if(!data.results?.length)$("suggestions").innerHTML='<div class="suggestion">ملقيناش المدينة دي. جرّب اسم تاني.</div>';
  }catch(e){showToast("البحث مش متاح دلوقتي.");}
}
$("citySearch").addEventListener("input",e=>{clearTimeout(state.timer);state.timer=setTimeout(()=>searchCities(e.target.value),350);});
document.addEventListener("click",e=>{if(!e.target.closest(".search-wrap"))$("suggestions").innerHTML="";});
$("locationBtn").addEventListener("click",()=>{if(!navigator.geolocation){showToast("المتصفح لا يدعم تحديد الموقع.");return;}showToast("بنحدد موقعك...");navigator.geolocation.getCurrentPosition(pos=>loadWeather(pos.coords.latitude,pos.coords.longitude,"موقعك الحالي",""),()=>showToast("مقدرناش نوصل لموقعك. ابحث عن مدينتك يدويًا."),{enableHighAccuracy:true,timeout:10000});});
$("unitToggle").addEventListener("click",()=>{state.unit=state.unit==="c"?"f":"c";$("unitToggle").innerHTML=state.unit==="c"?'<span class="unit-active">°C</span><span>°F</span>':'<span>°C</span><span class="unit-active">°F</span>';if(state.weather)render(state.weather);});
const canvas=$("weatherCanvas"),ctx=canvas.getContext("2d");let particles=[];
function resizeCanvas(){const dpr=Math.min(devicePixelRatio||1,2);canvas.width=innerWidth*dpr;canvas.height=innerHeight*dpr;ctx.setTransform(dpr,0,0,dpr,0,0);particles=Array.from({length:65},()=>({x:Math.random()*innerWidth,y:Math.random()*innerHeight,r:Math.random()*1.5+.3,a:Math.random()*.5+.12,s:Math.random()*.22+.06}));}
function animate(){ctx.clearRect(0,0,innerWidth,innerHeight);for(const p of particles){p.y-=p.s;if(p.y<0){p.y=innerHeight;p.x=Math.random()*innerWidth;}ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,Math.PI*2);ctx.fillStyle='rgba(177,225,245,'+p.a+')';ctx.fill();}requestAnimationFrame(animate);}
window.addEventListener("resize",resizeCanvas);resizeCanvas();animate();
async function startWithAutomaticLocation(){
  setText("cityName","بنحدد موقعك تلقائيًا...");
  setText("localDate","اسمح للمتصفح بالوصول للموقع لعرض طقس منطقتك");
  if(!navigator.geolocation){fallbackLocation("المتصفح لا يدعم تحديد الموقع تلقائيًا.");return;}
  navigator.geolocation.getCurrentPosition(async position=>{
    try{
      const {latitude,longitude}=position.coords;
      let city="موقعك الحالي",country="";
      try{
        const reverse=new URL("https://geocoding-api.open-meteo.com/v1/reverse");
        reverse.search=new URLSearchParams({latitude,longitude,language:"ar",format:"json"}).toString();
        const response=await fetch(reverse);const result=await response.json();const place=result.results?.[0];
        if(place){city=place.name||city;country=place.country||"";}
      }catch(_){}
      setText("searchHint","تم تحديد موقعك تلقائيًا ✓");
      await loadWeather(latitude,longitude,city,country);
    }catch(_){fallbackLocation("تعذر تحديد اسم منطقتك.");}
  },error=>{
    const message=error.code===1?"إذن الموقع مرفوض. فعّل صلاحية الموقع من إعدادات المتصفح.":"لم نتمكن من تحديد موقعك الآن.";
    fallbackLocation(message);
  },{enableHighAccuracy:true,timeout:12000,maximumAge:300000});
}
function fallbackLocation(message){
  const saved=localStorage.getItem("weather-place");
  if(saved){try{const p=JSON.parse(saved);loadWeather(p.lat,p.lon,p.city,p.country);}catch{loadWeather(state.lat,state.lon,state.city,state.country);}}
  else loadWeather(state.lat,state.lon,state.city,state.country);
  setText("searchHint",message+" يعرض الموقع القاهرة مؤقتًا؛ يمكنك البحث عن مدينتك.");
}
startWithAutomaticLocation();
