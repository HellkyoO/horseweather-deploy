const $ = id => document.getElementById(id);
const KEY = "horseweather.profile.v1";
let profile = null, installPrompt = null;
function show(id){$(id).classList.remove("hidden")}
function hide(id){$(id).classList.add("hidden")}
function status(message,error=false){$("status").textContent=message;$("status").classList.toggle("error",error)}
function weatherLabel(c){
 if(c===0)return["Ciel dégagé","☀"]; if([1,2].includes(c))return["Éclaircies et nuages","🌤"];
 if(c===3)return["Ciel couvert","☁"]; if([45,48].includes(c))return["Brouillard","🌫"];
 if([51,53,55,56,57].includes(c))return["Bruine","🌦"];
 if([61,63,65,66,67,80,81,82].includes(c))return["Pluie","🌧"];
 if([71,73,75,77,85,86].includes(c))return["Neige ou neige fondue","❄"];
 if([95,96,99].includes(c))return["Orage","⛈"]; return["Conditions variables","☁"];
}
const wetCodes=[51,53,55,56,57,61,63,65,66,67,80,81,82,85,86];
async function geocode(place){
 const r=await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(place)}&count=1&language=fr&format=json`);
 if(!r.ok)throw Error("Recherche de ville impossible.");
 const d=await r.json(); if(!d.results?.length)throw Error("Ville introuvable. Vérifiez le nom ou le code postal.");
 return d.results[0];
}
async function getWeather(loc){
 const q=new URLSearchParams({latitude:loc.latitude,longitude:loc.longitude,
 current:"temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,weather_code,wind_speed_10m",
 hourly:"temperature_2m,apparent_temperature,relative_humidity_2m,precipitation_probability,precipitation,weather_code,wind_speed_10m",
 forecast_days:"2",timezone:"auto"});
 const r=await fetch(`https://api.open-meteo.com/v1/forecast?${q}`);
 if(!r.ok)throw Error("Prévisions météo indisponibles."); return r.json();
}
const hourOf=t=>Number((t.match(/T(\d{2}):/)||[])[1]||12);
const max=(a,ix)=>Math.max(...ix.map(i=>Number(a?.[i]??0)));
const min=(a,ix)=>Math.min(...ix.map(i=>Number(a?.[i]??0)));
const avg=(a,ix)=>ix.reduce((s,i)=>s+Number(a?.[i]??0),0)/ix.length;
function periods(h,current){
 const day=current.slice(0,10),tomorrow=new Date(Date.parse(day+"T12:00:00")+86400000).toISOString().slice(0,10);
 const morningDay=hourOf(current)>10?tomorrow:day;
 const m=[],e=[];
 h.time.forEach((t,i)=>{const d=t.slice(0,10),hr=hourOf(t);if(d===morningDay&&hr>=6&&hr<=10)m.push(i);if((d===day&&hr>=18)||(d===tomorrow&&hr<=6))e.push(i)});
 const nearest=(a,target)=>a.reduce((b,i)=>Math.abs(hourOf(h.time[i])-target)<Math.abs(hourOf(h.time[b])-target)?i:b,a[0]);
 return {m:m.length?{ix:m,at:nearest(m,8)}:{ix:[0],at:0},e:e.length?{ix:e,at:nearest(e,21)}:{ix:[h.time.length-1],at:h.time.length-1}};
}
function summarize(h,p,isNight){
 const i=p.at,ix=p.ix,t=Number(h.temperature_2m[i]),feels=Number(h.apparent_temperature?.[i]??t);
 return {temp:t,feels,wind:max(h.wind_speed_10m,ix),chance:max(h.precipitation_probability,ix),
 rain:ix.reduce((s,j)=>s+Number(h.precipitation?.[j]??0),0),humidity:avg(h.relative_humidity_2m,ix),
 code:max(h.weather_code,ix),minimum:min(h.apparent_temperature??h.temperature_2m,ix),night:isNight};
}
function advice(w,p){
 let score=0; const cold=w.night?w.minimum:w.feels;
 if(cold<=5)score++; if(cold<=0)score+=2; if(w.wind>=25)score++; if(w.wind>=40)score++;
 if(w.chance>=50)score++; if(w.rain>=1||wetCodes.includes(w.code))score++; if(w.rain>=3&&w.wind>=20)score++;
 if(p.coat==="trace")score++; if(p.coat==="clipped")score+=2;
 if(p.sensitivity==="sensitive")score++; if(p.sensitivity==="robust")score--;
 if(p.age==="young"||p.age==="senior")score++; if(p.condition==="thin")score++;
 if(p.shelter==="no")score++; if(p.shelter==="partial")score+=.5; if(p.shelter==="yes")score-=.5;
 const why=[];
 if(cold<=5)why.push(w.night?`minimum ressentie de ${Math.round(w.minimum)} °C cette nuit`:`ressenti de ${Math.round(w.feels)} °C`);
 if(w.wind>=25)why.push(`vent jusqu'à ${Math.round(w.wind)} km/h`);
 if(w.chance>=50||w.rain>=1)why.push("risque de pluie");
 if(p.coat==="clipped")why.push("cheval tondu"); else if(p.coat==="trace")why.push("tonte partielle");
 if(p.sensitivity==="sensitive")why.push("sensibilité au froid"); if(p.shelter==="no")why.push("absence d'abri");
 if(score>=5)return ["Protection à envisager",`Plusieurs facteurs appellent à la vigilance : ${why.slice(0,3).join(", ")||"météo et profil du cheval"}. Vérifiez son confort et l'adéquation de sa couverture avant de décider.`];
 if(score>=3)return ["Surveillez son confort",`Les conditions méritent une observation : ${why.slice(0,3).join(", ")||"conditions variables"}. Tenez compte de son comportement, de son poil et de l'abri disponible.`];
 return ["Pas de signal météo fort",w.night?"Les prévisions de soirée et de nuit ne montrent pas de facteur marqué dans ce calcul. Contrôlez tout de même son confort au coucher et au matin.":"Les conditions de la matinée semblent modérées pour les informations renseignées. Observez le cheval et adaptez selon son confort réel."];
}
function render(prefix,h,w){
 const [title,body]=advice(w,profile);$(`${prefix}Title`).textContent=title;$(`${prefix}Text`).textContent=body;
 $(`${prefix}Weather`).textContent=`${Math.round(w.temp)} °C (ressenti ${Math.round(w.feels)} °C) · pluie ${Math.round(w.chance)} % · vent max ${Math.round(w.wind)} km/h${w.night?` · mini nuit ${Math.round(w.minimum)} °C ressenti`:""}`;
}
async function refreshWeather(){
 status("Recherche de la météo locale…");
 try{
  const loc=await geocode(profile.place),data=await getWeather(loc),c=data.current,[label,icon]=weatherLabel(c.weather_code);
  $("locationLabel").textContent=`${loc.name}${loc.admin1?" · "+loc.admin1:""}`;$("weatherSummary").textContent=label;$("weatherIcon").textContent=icon;
  $("tempNow").textContent=`${Math.round(c.temperature_2m)} °C`;$("rainNow").textContent=`${Number(c.precipitation).toFixed(1)} mm`;$("windNow").textContent=`${Math.round(c.wind_speed_10m)} km/h`;
  const ps=periods(data.hourly,data.current.time);render("morning",data.hourly,summarize(data.hourly,ps.m,false));render("evening",data.hourly,summarize(data.hourly,ps.e,true));
  $("dateLine").textContent=new Intl.DateTimeFormat("fr-FR",{weekday:"long",day:"numeric",month:"long"}).format(new Date());$("dayLabel").textContent="Aujourd'hui";
  status(`Prévisions actualisées pour ${loc.name}. Repères indicatifs, à confronter à l'observation du cheval.`);
 }catch(err){status(err.message||"Une erreur est survenue.",true)}
}
function load(){try{return JSON.parse(localStorage.getItem(KEY))}catch{return null}}
function save(p){profile=p;localStorage.setItem(KEY,JSON.stringify(p));$("horseName").textContent=p.name;
 $("reminderState").textContent=p.reminders?`Rappels souhaités à ${p.morning} et ${p.evening} (application ouverte)`:"Rappels désactivés";hide("setup");show("dashboard");refreshWeather()}
$("horseForm").addEventListener("submit",ev=>{ev.preventDefault();const f=new FormData(ev.currentTarget);save({name:f.get("name").trim(),place:f.get("place").trim(),coat:f.get("coat"),age:f.get("age"),sensitivity:f.get("sensitivity"),shelter:f.get("shelter"),condition:f.get("condition"),morning:f.get("morning"),evening:f.get("evening"),reminders:f.get("reminders")==="on"})});
$("editProfile").addEventListener("click",()=>{if(!profile)return;const form=$("horseForm");Object.entries(profile).forEach(([k,v])=>{const el=form.elements.namedItem(k);if(el){if(el.type==="checkbox")el.checked=!!v;else el.value=v}});hide("dashboard");show("setup")});
$("refreshBtn").addEventListener("click",refreshWeather);

$("resetProfile").addEventListener("click",()=>{
 if(!confirm("Supprimer le profil de ce cheval de cet appareil et recommencer ?")) return;
 localStorage.removeItem(KEY);
 profile=null;
 $("horseForm").reset();
 hide("dashboard");
 show("setup");
 status("Créez un nouveau profil pour commencer.");
});

$("enableNotifications").addEventListener("click",async()=>{if(!("Notification"in window)){alert("Notifications non prises en charge.");return}const p=await Notification.requestPermission();if(p==="granted"){new Notification("HorseWeather",{body:"Permission accordée. Les rappels automatiques application fermée ne sont pas encore configurés."});$("reminderState").textContent="Permission accordée · rappels automatiques non configurés"}else alert("Autorisation non accordée.")});
window.addEventListener("beforeinstallprompt",ev=>{ev.preventDefault();installPrompt=ev;show("installBtn")});
$("installBtn").addEventListener("click",async()=>{if(!installPrompt)return;installPrompt.prompt();await installPrompt.userChoice;installPrompt=null;hide("installBtn")});
if("serviceWorker"in navigator&&location.protocol.startsWith("http"))window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}));
profile=load();
if(profile){$("horseName").textContent=profile.name;hide("setup");show("dashboard");$("reminderState").textContent=profile.reminders?`Rappels souhaités à ${profile.morning} et ${profile.evening} (application ouverte)`:"Rappels désactivés";refreshWeather()}else show("setup");
