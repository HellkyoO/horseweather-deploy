const $ = (id) => document.getElementById(id);
const STORAGE_KEY = "horseweather.profile.v1";
let profile = null;
let deferredInstallPrompt = null;

function show(id) { $(id).classList.remove("hidden"); }
function hide(id) { $(id).classList.add("hidden"); }
function setStatus(message, error=false) { $("status").textContent=message; $("status").classList.toggle("error",error); }
function weatherLabel(code) {
  if (code===0) return ["Ciel dégagé","☀"];
  if ([1,2].includes(code)) return ["Éclaircies et nuages","🌤"];
  if (code===3) return ["Ciel couvert","☁"];
  if ([45,48].includes(code)) return ["Brouillard","🌫"];
  if ([51,53,55,56,57].includes(code)) return ["Bruine","🌦"];
  if ([61,63,65,66,67,80,81,82].includes(code)) return ["Pluie","🌧"];
  if ([71,73,75,77,85,86].includes(code)) return ["Neige ou neige fondue","❄"];
  if ([95,96,99].includes(code)) return ["Orage","⛈"];
  return ["Conditions variables","☁"];
}
async function geocode(place) {
  const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(place)}&count=1&language=fr&format=json`;
  const response = await fetch(url);
  if (!response.ok) throw new Error("Recherche de ville impossible.");
  const data = await response.json();
  if (!data.results?.length) throw new Error("Ville introuvable. Vérifiez le nom ou le code postal.");
  return data.results[0];
}
async function getWeather(location) {
  const params = new URLSearchParams({
    latitude: location.latitude, longitude: location.longitude,
    current: "temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,weather_code,wind_speed_10m",
    hourly: "temperature_2m,precipitation_probability,precipitation,weather_code,wind_speed_10m",
    forecast_days: "2", timezone: "auto"
  });
  const response = await fetch(`https://api.open-meteo.com/v1/forecast?${params}`);
  if (!response.ok) throw new Error("Les prévisions météo ne sont pas disponibles pour le moment.");
  return response.json();
}
function closestHour(hourly, targetHour) {
  const now = new Date();
  const today = now.toISOString().slice(0,10);
  let best=-1, delta=Infinity;
  hourly.time.forEach((time,i)=>{
    const d = new Date(time);
    if (time.startsWith(today)) {
      const diff = Math.abs(d.getHours()-targetHour);
      if (diff<delta) {delta=diff;best=i;}
    }
  });
  if (best<0) best=0;
  return best;
}
function adviceFor(temp, rain, wind, code, p) {
  let score=0;
  if (temp < 8) score+=1;
  if (temp < 3) score+=1;
  if (temp < 0) score+=1;
  if (wind >= 30) score+=1;
  if (rain >= 60 || [61,63,65,80,81,82].includes(code)) score+=1;
  if (p.coat==="trace") score+=1;
  if (p.coat==="clipped") score+=2;
  if (p.sensitivity==="sensitive") score+=1;
  if (p.sensitivity==="robust") score-=1;
  if (p.age==="young" || p.age==="senior") score+=1;
  if (p.condition==="thin") score+=1;
  if (p.shelter==="no") score+=1;
  if (p.shelter==="yes") score-=1;
  if (score>=5) return ["Vigilance : une protection peut être à envisager","Le froid, le vent ou l'humidité peuvent augmenter les besoins de protection. Vérifiez le cheval et choisissez une couverture adaptée, sans surchauffer."];
  if (score>=3) return ["À évaluer selon son confort","Les conditions sont intermédiaires. Observez votre cheval, son poil, son état et l'accès à un abri avant de décider."];
  return ["Pas de besoin évident selon ces repères","Les conditions semblent plutôt modérées pour le profil renseigné. Contrôlez tout de même son confort et adaptez si nécessaire."];
}
function renderSlot(prefix, hourly, index) {
  const t=hourly.temperature_2m[index], rain=hourly.precipitation_probability[index] ?? 0;
  const wind=hourly.wind_speed_10m[index], code=hourly.weather_code[index];
  const [title, body]=adviceFor(t,rain,wind,code,profile);
  $(`${prefix}Title`).textContent=title;
  $(`${prefix}Text`).textContent=body;
  $(`${prefix}Weather`).textContent=`${Math.round(t)} °C · pluie ${Math.round(rain)} % · vent ${Math.round(wind)} km/h`;
}
async function refreshWeather() {
  setStatus("Recherche de la météo locale…");
  try {
    const location=await geocode(profile.place);
    const data=await getWeather(location);
    const c=data.current;
    const [label,icon]=weatherLabel(c.weather_code);
    $("locationLabel").textContent=`${location.name}${location.admin1 ? " · "+location.admin1 : ""}`;
    $("weatherSummary").textContent=label;
    $("weatherIcon").textContent=icon;
    $("tempNow").textContent=`${Math.round(c.temperature_2m)} °C`;
    $("rainNow").textContent=`${Math.round(c.precipitation)} mm`;
    $("windNow").textContent=`${Math.round(c.wind_speed_10m)} km/h`;
    const morningIndex=closestHour(data.hourly,8);
    const eveningIndex=closestHour(data.hourly,20);
    renderSlot("morning",data.hourly,morningIndex);
    renderSlot("evening",data.hourly,eveningIndex);
    $("dateLine").textContent=new Intl.DateTimeFormat("fr-FR",{weekday:"long",day:"numeric",month:"long"}).format(new Date());
    $("dayLabel").textContent="Aujourd'hui";
    setStatus(`Prévisions actualisées pour ${location.name}.`);
  } catch (error) { setStatus(error.message || "Une erreur est survenue.",true); }
}
function loadProfile() {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY)); } catch { return null; }
}
function saveProfile(data) {
  profile=data; localStorage.setItem(STORAGE_KEY,JSON.stringify(data));
  $("horseName").textContent=data.name;
  $("reminderState").textContent=data.reminders ? `Rappels souhaités à ${data.morning} et ${data.evening} (l'application doit rester ouverte)` : "Rappels désactivés";
  hide("setup"); show("dashboard"); refreshWeather();
}
$("horseForm").addEventListener("submit",event=>{
  event.preventDefault();
  const f=new FormData(event.currentTarget);
  saveProfile({
    name:f.get("name").trim(),place:f.get("place").trim(),coat:f.get("coat"),
    age:f.get("age"),sensitivity:f.get("sensitivity"),shelter:f.get("shelter"),
    condition:f.get("condition"),morning:f.get("morning"),evening:f.get("evening"),
    reminders:f.get("reminders")==="on"
  });
});
$("editProfile").addEventListener("click",()=>{
  if (!profile) return;
  const form=$("horseForm");
  Object.entries(profile).forEach(([key,value])=>{
    const input=form.elements.namedItem(key);
    if (!input) return;
    if (input.type==="checkbox") input.checked=!!value; else input.value=value;
  });
  hide("dashboard");show("setup");
});
$("refreshBtn").addEventListener("click",refreshWeather);
$("enableNotifications").addEventListener("click",async()=>{
  if (!("Notification" in window)) { alert("Les notifications ne sont pas prises en charge par ce navigateur."); return; }
  const permission=await Notification.requestPermission();
  if(permission==="granted"){
    new Notification("HorseWeather",{body:"Les notifications sont autorisées sur cet appareil. Pour les rappels fiables même application fermée, une configuration push sera nécessaire."});
    $("reminderState").textContent="Permission accordée · rappels en bêta";
  } else alert("Autorisation de notification refusée ou non accordée.");
});
window.addEventListener("beforeinstallprompt",event=>{
  event.preventDefault();deferredInstallPrompt=event;show("installBtn");
});
$("installBtn").addEventListener("click",async()=>{
  if(!deferredInstallPrompt)return;
  deferredInstallPrompt.prompt();await deferredInstallPrompt.userChoice;
  deferredInstallPrompt=null;hide("installBtn");
});
if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
  window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}));
}
profile=loadProfile();
if(profile){$("horseName").textContent=profile.name;hide("setup");show("dashboard");$("reminderState").textContent=profile.reminders?`Rappels souhaités à ${profile.morning} et ${profile.evening} (application ouverte)`:"Rappels désactivés";refreshWeather();}
else show("setup");
