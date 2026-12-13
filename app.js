// ------ разпознаване на международни автобусни направления ------
// Скрейпнатите данни често нямат intl флаг → познаваме по името на града.
var __INTL_RE = /(истанб|istanbul|одрин|edirne|бурса|bursa|измир|izmir|анкара|ankara|анталия|antalya|солун|thessalon|атина|athen|скопие|skopje|битоля|bitola|охрид|ohrid|белград|belgrad|ниш|\bnis\b|нови сад|novi sad|букурещ|bucharest|bucure|русе-букурещ|крайова|craiova|тимишоара|timis|загреб|zagreb|любляна|ljubljan|сараево|saraje|подгорица|podgoric|тирана|tiran|прищина|pristin|priştin|виена|vienna|wien|мюнхен|munich|münchen|берлин|berlin|хамбург|hamburg|кьолн|cologne|köln|щутгарт|stuttgart|франкфурт|frankfurt|дюселдорф|dусseldorf|прага|prague|praha|братислава|bratislav|будапеща|budapest|варшава|warsaw|warszaw|краков|krakow|милано|milan|рим|\broma\b|\brome\b|венеция|venice|venezia|болоня|bologna|торино|turin|неапол|naples|napoli|флоренция|florence|firenze|барселона|barcelona|мадрид|madrid|валенсия|valencia|лисабон|lisbon|порто|porto|париж|paris|лион|lyon|марсилия|marseille|брюксел|brussels|амстердам|amsterdam|ротердам|rotterdam|цюрих|zurich|zürich|женева|geneva|базел|basel|берн|\bbern\b|лондон|london|стокхолм|stockholm|осло|\boslo\b|копенхаген|copenhagen|хелзинки|helsinki|кишинев|chisinau|chişin|киев|kyiv|kiev|одеса|odesa|odessa|москва|moscow)/i;
function isIntlBus(o){
  if(!o) return false;
  if(o.intl === true) return true;
  var txt = [o.origin, o.from, o.name, o.to, o.operator].filter(Boolean).join(' ');
  return __INTL_RE.test(txt);
}
// map-div-shim-v40 — <div id="map"> е глобалното `map` в браузъра, а Leaflet
// картата е в затворен обхват. Даваме на div-а методите на картата, за да не
// гърми никой inline onclick, който вика map.setView / map.invalidateSize.
(function(){
  var METHODS = ['invalidateSize','setView','flyTo','panTo','setZoom','zoomIn','zoomOut',
                 'fitBounds','getZoom','getCenter','getBounds','openPopup','closePopup',
                 'addLayer','removeLayer','eachLayer','locate','stop'];
  function attach(){
    try{
      var el = document.getElementById('map');
      if(!el || el.__mapShim) return;
      el.__mapShim = 1;
      METHODS.forEach(function(fn){
        if(typeof el[fn] !== 'undefined') return;      // не пипаме DOM методи
        el[fn] = function(){
          var m = window.__leafletMap;
          if(m && typeof m[fn] === 'function'){
            try{ return m[fn].apply(m, arguments); }catch(e){}
          }
          return undefined;
        };
      });
    }catch(e){}
  }
  attach();
  var t = setInterval(function(){ attach(); }, 1000);
  setTimeout(function(){ clearInterval(t); }, 30000);
})();

// inline-closer-v23 — работещи реализации за inline хендлъри от index.html
(function(){
  function hideOwner(){
    try{
      var ev = window.event;
      var t = ev && (ev.target || ev.srcElement);
      if(t){
        var n = t;
        for(var i = 0; i < 7 && n; i++){
          n = n.parentElement;
          if(!n) break;
          var cls = (n.className || '').toString();
          if(n.id || /alert|event|banner|toast|popup|hint|modal|box/i.test(cls)){
            n.style.display = 'none';
            return true;
          }
        }
        if(t.parentElement){ t.parentElement.style.display = 'none'; return true; }
      }
      var ids = ['event-alert','eventAlert','event-banner','alert-box',
                 'bakshish-box','direction-hint','karyk-banner','rain-banner'];
      for(var k = 0; k < ids.length; k++){
        var e = document.getElementById(ids[k]);
        if(e && e.offsetParent !== null){ e.style.display = 'none'; return true; }
      }
    }catch(err){}
    return false;
  }
  var N = ["closeDirHint", "closeNav", ];
  N.forEach(function(n){
    if(typeof window[n] === 'function') return;
    window[n] = hideOwner;
  });
})();

// inline-fallback-v21 — предпазни заглушки, за да не гърми inline onclick
(function(){ var N = ["function"];
  N.forEach(function(n){
    if(typeof window[n] === 'function') return;
    window[n] = function(){
      try{
        var ids = ['event-alert','eventAlert','event-banner','alert-box'];
        ids.forEach(function(id){ var e=document.getElementById(id); if(e) e.style.display='none'; });
      }catch(e){}
    };
  });
})();

// __leafletMap-hook (v20) — прихваща Leaflet картата при създаване
(function(){
  try{
    if(window.L && typeof L.map === 'function'){
      var _origMap = L.map;
      L.map = function(){
        var m = _origMap.apply(this, arguments);
        try{ window.__leafletMap = m; }catch(e){}
        return m;
      };
      for(var k in _origMap){ try{ L.map[k] = _origMap[k]; }catch(e){} }
    }
  }catch(e){}
  // фокусиране на зона от списъка — вика се от inline onclick
  window.__focusZone = function(lat, lng, zoom){
    try{
      var el = document.getElementById('map');
      if(el && el.scrollIntoView) el.scrollIntoView({behavior:'smooth', block:'center'});
      var m = window.__leafletMap;
      if(!m || typeof m.setView !== 'function') return;
      setTimeout(function(){
        try{
          if(typeof m.invalidateSize === 'function') m.invalidateSize();
          m.setView([lat, lng], zoom || 15);
        }catch(e){}
      }, 220);
    }catch(e){}
  };
})();

// bak-rescue-v16 — ловец на грешки (вмъкнат НАЙ-ОТГОРЕ)
(function(){
  var shown = 0;
  function show(msg, extra){
    if (shown >= 3) return;
    shown++;
    try{
      var d = document.createElement('div');
      d.style.cssText = 'position:fixed;left:0;right:0;top:0;z-index:99999;'
        + 'background:#7f1d1d;color:#fff;font:12px/1.35 monospace;padding:8px 30px 8px 10px;'
        + 'white-space:pre-wrap;word-break:break-word;box-shadow:0 2px 8px rgba(0,0,0,.6)';
      d.textContent = '⚠ ' + msg + (extra ? ('\n' + extra) : '');
      var x = document.createElement('span');
      x.textContent = '✕';
      x.style.cssText = 'position:absolute;right:8px;top:6px;cursor:pointer;font-size:16px';
      x.onclick = function(){ d.remove(); };
      d.appendChild(x);
      (document.body || document.documentElement).appendChild(d);
    }catch(e){}
  }
  window.addEventListener('error', function(ev){
    var f = (ev.filename||'').split('/').pop();
    show((ev.message||'грешка'), f + ':' + ev.lineno + ':' + ev.colno);
  });
  window.addEventListener('unhandledrejection', function(ev){
    var r = ev.reason;
    show('Promise: ' + ((r && (r.message||r)) || 'отхвърлен'), '');
  });
  // защита: грешка в един DOMContentLoaded хендлър да не спира другите
  var origAdd = document.addEventListener.bind(document);
  document.addEventListener = function(ev, fn, opt){
    if (ev === 'DOMContentLoaded' && typeof fn === 'function'){
      var wrapped = function(e){
        try { return fn.call(this, e); }
        catch(err){
          show('DOMContentLoaded: ' + (err && err.message),
               ((err && err.stack)||'').split('\n')[1] || '');
          throw err;
        }
      };
      return origAdd(ev, wrapped, opt);
    }
    return origAdd(ev, fn, opt);
  };
})();

document.addEventListener('DOMContentLoaded', function() {

if (typeof L === 'undefined') {
  document.getElementById('map').innerHTML =
    '<div style="color:#ef4444;padding:20px;font-family:monospace">Leaflet не се зареди.</div>';
  return;
}

// ═══════════════════════════════════════════════
// GLOBAL STATE
// ═══════════════════════════════════════════════
let currentHour       = 16;
let karykMode         = false;
let autoTime          = true;
let weatherBoost      = 0;
let userLat           = null;
let userLng           = null;
let watchId           = null;
let userMarker        = null;
let navTarget         = null;
let deviceHeading     = null;
let dirHintZid        = null;
let dirHintSuppressed = false;
let flightHours       = Array(24).fill(0);
let flightDetails     = []; // [{from, exitFrom, exitTo, fn, nonSchengen}]
let airportStatus     = 'offline';
let demandCurve       = [];
let alertedEvents     = new Set();

// ═══════════════════════════════════════════════
// ZONE DEFINITIONS
// ═══════════════════════════════════════════════
const ZONES = window.__ZONES = [
  { id:"airport",        name:"Летище София (СОФ)",                     icon:"✈️",  lat:42.6885, lng:23.4082, radius:600, type:"airport",          wazeName:"Летище София" },
  { id:"bpark",          name:"Business Park Sofia",                    icon:"🏢", lat:42.6269, lng:23.3784, radius:220, type:"office",           wazeName:"Business Park Sofia" },
  { id:"garitage",       name:"Garitage Park",                          icon:"🏢", lat:42.6227, lng:23.3735, radius:320, type:"office",           wazeName:"Garitage Park Sofia" },
  { id:"polygraphia",    name:"Polygraphia Office Center (Цариградско 47)",              icon:"🏢", lat:42.6874, lng:23.344, radius:260, type:"office",           wazeName:"Polygraphia Office Center Sofia" },
  { id:"capital_fort",   name:"Capital Fort",                           icon:"🏢", lat:42.6464, lng:23.3958, radius:230, type:"office",           wazeName:"Capital Fort Sofia" },
  { id:"megapark",       name:"Megapark / The Mall офиси",              icon:"🏢", lat:42.661, lng:23.38, radius:260, type:"office",           wazeName:"Megapark Sofia" },
  { id:"advance_bc",     name:"Advance Business Center",                icon:"🏢", lat:42.6294, lng:23.3747, radius:190, type:"office",           wazeName:"Advance Business Center Sofia" },
  { id:"expo2000",       name:"Ellipse Center (Цариградско шосе)",             icon:"🏢", lat:42.6458, lng:23.3972, radius:280, type:"office",           wazeName:"Expo 2000 Sofia" },
  { id:"iec",            name:"IEC / Интер Експо Център (Цариградско 147)",               icon:"🏢", lat:42.6491, lng:23.3952, radius:280, type:"office",           wazeName:"Inter Expo Center Sofia" },
  { id:"office_center",  name:"Офис Център (пл.Патриарх Евтимий)",     icon:"🏢", lat:42.6883, lng:23.3285, radius:230, type:"office",           wazeName:"площад Патриарх Евтимий София" },
  { id:"sopharma_bc",    name:"Sopharma Business Towers (Лъчезар Станчев 5)",               icon:"🏢", lat:42.6661, lng:23.3571, radius:200, type:"office",           wazeName:"Sopharma Business Towers Sofia" },
  { id:"sopharma_rozhen", name:"Sopharma Trading (бул.Рожен 16)", icon:"🏢", lat:42.7289, lng:23.3133, radius:180, type:"office", wazeName:"Sopharma Trading бул Рожен 16 София" },
  { id:"telus",          name:"Telus Tower / пл.Македония",             icon:"🏢", lat:42.6947, lng:23.3154, radius:180, type:"office",           wazeName:"Telus Tower Sofia" },
  { id:"millennium",     name:"Millennium Center (бул.Витоша)",         icon:"🏢", lat:42.6822, lng:23.3147, radius:200, type:"office",           wazeName:"Millennium Center Sofia" },
  

  { id:"serdika",        name:"Мол Сердика (бул.Ситняково 48)",                            icon:"🛍", lat:42.6918, lng:23.3532, radius:240, type:"mall", hours:[10,22],             wazeName:"Serdika Center Sofia" },
  { id:"paradise",       name:"Paradise Center",                        icon:"🛍", lat:42.6578, lng:23.3144, radius:290, type:"mall", hours:[10,22],             wazeName:"Paradise Center Sofia" },
  { id:"mall_sofia",     name:"Mall of Sofia",                          icon:"🛍", lat:42.6981, lng:23.3086, radius:210, type:"mall", hours:[10,22],             wazeName:"Mall of Sofia" },
  { id:"ring_mall",      name:"Ring Mall / IKEA",                       icon:"🛍", lat:42.6246, lng:23.3519, radius:340, type:"mall", hours:[10,22],             wazeName:"Ring Mall Sofia" },
  { id:"the_mall",       name:"The Mall Sofia",                         icon:"🛍", lat:42.6605, lng:23.3822, radius:290, type:"mall", hours:[10,22],             wazeName:"The Mall Sofia" },
  { id:"bulgaria_mall",  name:"България Мол",                           icon:"🛍", lat:42.6641, lng:23.2885, radius:240, type:"mall", hours:[10,22],             wazeName:"Bulgaria Mall Sofia" },
  { id:"park_center",    name:"Park Center (бул.Арсеналски 2)",    icon:"🛍", lat:42.6788, lng:23.3208, radius:190, type:"mall", hours:[10,22],             wazeName:"Park Center Sofia" },

  { id:"hotels_ctr",     name:"Хотели Център (Radisson/Hilton)",        icon:"🏨", lat:42.6953, lng:23.3242, radius:280, type:"hotel",            wazeName:"Radisson Blu Sofia" },
  { id:"hotels_ndk",     name:"Хотел Hilton (бул.България 1)",       icon:"🏨", lat:42.6829, lng:23.3195, radius:180, type:"hotel",            wazeName:"Kempinski Hotel Zografski Sofia" },
  { id:"hotel_marinela", name:"Хотел Маринела (Джеймс Баучер 100)",    icon:"🏨", lat:42.6724, lng:23.319, radius:160, type:"hotel",            wazeName:"Hotel Marinela Sofia" },

  { id:"cjp",            name:"Централна ЖП гара",                      icon:"🚂", lat:42.7121, lng:23.3210, radius:240, type:"transit",          wazeName:"Централна жп гара София" },
  { id:"cab_north",      name:"Централна автогара",                     icon:"🚌", lat:42.7103, lng:23.3233, radius:200, type:"transit",          wazeName:"Централна автогара София" },
  { id:"cas_intl", name:"Международна автогара Сердика", icon:"🌍", lat:42.7108, lng:23.3224, radius:150, type:"transit", wazeName:"Международна автогара Сердика София" },
  { id:"ag_yug",         name:"Автогара Юг (бул.Драган Цанков)",        icon:"🚌", lat:42.6689, lng:23.3526, radius:190, type:"transit",          hours:[7.5,18.5], wazeName:"Автогара Юг София" },
  { id:"ag_pod",         name:"Автогара Подуяне",                       icon:"🚌", lat:42.7034, lng:23.3601, radius:190, type:"transit",          wazeName:"Автогара Подуяне София" },

  { id:"arena",          name:"Арена 8888",                             icon:"🎸", lat:42.6711, lng:23.3692, radius:290, type:"venue",            wazeName:"Arena Sofia 8888" },
  { id:"ndk",            name:"НДК",                                    icon:"🎭", lat:42.6855, lng:23.3188, radius:260, type:"venue",            wazeName:"Национален дворец на културата НДК" },
  { id:"borisova",       name:"Борисова градина (към Цариградско)",      icon:"🌳", lat:42.6805, lng:23.342, radius:400, type:"leisure",          wazeName:"Борисова градина София" },
  { id:"vl_stadium", name:"Нац. стадион Васил Левски", icon:"🏟️", lat:42.6882, lng:23.3346, radius:320, type:"leisure", wazeName:"Национален стадион Васил Левски София" },
  { id:"nat_theatre",    name:"Народен театър Иван Вазов",              icon:"🎭", lat:42.6944, lng:23.3261, radius:180, type:"theatre",          wazeName:"Народен театър Иван Вазов София" },
  { id:"opera",          name:"Национална опера и балет",               icon:"🎶", lat:42.6975, lng:23.3305, radius:180, type:"theatre",          wazeName:"Национална опера и балет София" },
  { id:"ndk_theatre",    name:"Театри / НДК зона",                      icon:"🎭", lat:42.6843, lng:23.3196, radius:200, type:"theatre",          wazeName:"НДК театри София" },

  { id:"pirogov",        name:"УМБАЛ Пирогов (бул.Тотлебен 21)",        icon:"🏥", lat:42.6901, lng:23.3072, radius:190, type:"hospital",         wazeName:"УМБАЛСМ Пирогов бул Тотлебен 21 София" },
  { id:"alexand",        name:"Александровска болница",                 icon:"🏥", lat:42.6854, lng:23.3114, radius:190, type:"hospital",         wazeName:"УМБАЛ Александровска болница София" },
  { id:"vma",            name:"ВМА (Георги Софийски 3)",         icon:"🏥", lat:42.6842, lng:23.3045, radius:170, type:"hospital",         wazeName:"ВМА Военномедицинска академия София" },
  { id:"sv_anna",        name:"УМБАЛ Света Анна",                       icon:"🏥", lat:42.6605, lng:23.3734, radius:160, type:"hospital",         wazeName:"УМБАЛ Света Анна Sofia" },
  { id:"sv_ekaterina",   name:"УМБАЛ Света Екатерина",                  icon:"🏥", lat:42.6851, lng:23.3125, radius:160, type:"hospital",         wazeName:"УМБАЛ Света Екатерина Sofia" },
  { id:"acibadem_ortho", name:"Acibadem Ортопедия (Околовръстен 127)", icon:"🏥", lat:42.64, lng:23.3181, radius:150, type:"hospital",         wazeName:"Acibadem Ортопедия Околовръстен Sofia" },
  { id:"isul",           name:"ИСУЛ – Царица Йоанна (Бяло море 8)",                 icon:"🏥", lat:42.7008, lng:23.3391, radius:160, type:"hospital",         wazeName:"ИСУЛ болница Sofia" },

  { id:"unss",           name:"УНСС",                                   icon:"🎓", lat:42.6513, lng:23.349, radius:240, type:"university",       wazeName:"УНСС София" },
  { id:"nbu",            name:"НБУ (ул.Монтевидео 21)",                 icon:"🎓", lat:42.6782, lng:23.2527, radius:190, type:"university",       wazeName:"Нов Български Университет НБУ" },
  { id:"tu",             name:"Технически университет",                 icon:"🎓", lat:42.657, lng:23.3554, radius:210, type:"university",       wazeName:"Технически университет София" },
  { id:"su",             name:"Софийски университет",                   icon:"🎓", lat:42.6936, lng:23.3349, radius:200, type:"university",       wazeName:"Софийски университет Св Климент Охридски" },
  { id:"studentski",     name:"Студентски град",                        icon:"🎓", lat:42.6475, lng:23.3530, radius:380, type:"university",       wazeName:"Студентски град Sofia" },

    { id:"loven_park",     name:"Ловен парк (Вила Виктория)",             icon:"🍽️", lat:42.6626, lng:23.3401, radius:240, type:"nightlife",       wazeName:"Ловен парк София" },
  { id:"zoo",            name:"Зоопарк София",                          icon:"🦁", lat:42.6608, lng:23.3433, radius:260, type:"attraction",      hours:[9,19], wazeName:"Зоопарк София" },
  { id:"gradina",        name:"ж.к. Градина",                           icon:"🌳", lat:42.6742, lng:23.2894, radius:280, type:"residential",     wazeName:"жк Градина София" },
  { id:"simeonovo",      name:"Симеоново",                              icon:"⛰️", lat:42.6272, lng:23.3464, radius:300, type:"residential_lux", wazeName:"Симеоново София" },
  { id:"dragalevtsi",    name:"Драгалевци",                             icon:"🌲", lat:42.6383, lng:23.3186, radius:300, type:"residential_lux", wazeName:"Драгалевци София" },
  { id:"boyana",         name:"Бояна",                                  icon:"🏔️", lat:42.6469, lng:23.2647, radius:300, type:"residential_lux", wazeName:"Бояна София" },
  { id:"krastova_vada",  name:"Кръстова вада",                          icon:"🏙️", lat:42.6573, lng:23.3232, radius:280, type:"residential",     wazeName:"Кръстова вада София" },
  { id:"malinova",       name:"кв. Малинова долина",                    icon:"🌿", lat:42.6317, lng:23.3571, radius:300, type:"residential_lux", wazeName:"Малинова долина София" },
  { id:"kv_vitosha",     name:"кв. Витоша",                             icon:"🌄", lat:42.6487, lng:23.3122, radius:280, type:"residential_lux", wazeName:"кв Витоша София" },
  { id:"manast",         name:"Манастирски ливади",                     icon:"🏘", lat:42.6637, lng:23.2910, radius:380, type:"residential_lux",  wazeName:"Манастирски ливади София" },
    { id:"kambanite",      name:"Камбаните (Околовръстен)",               icon:"⛰️",  lat:42.6155, lng:23.3780, radius:210, type:"residential_lux",  wazeName:"Камбаните София" },

  { id:"lyulin",         name:"жк Люлин",                               icon:"🏘", lat:42.7050, lng:23.2650, radius:400, type:"residential",      wazeName:"жк Люлин Sofia" },
  { id:"nadezhda",       name:"жк Надежда",                             icon:"🏘", lat:42.7200, lng:23.2900, radius:350, type:"residential",      wazeName:"жк Надежда Sofia" },
  { id:"ovcha_kupel",    name:"жк Овча купел",                          icon:"🏘", lat:42.69, lng:23.2541, radius:300, type:"residential",      wazeName:"жк Овча купел Sofia" },
  { id:"druzhba",        name:"жк Дружба / Горубляне",                  icon:"🏘", lat:42.6590, lng:23.4230, radius:380, type:"residential",      wazeName:"жк Дружба Sofia" },
  { id:"mladost",        name:"жк Младост 1",                       icon:"🏘", lat:42.6542, lng:23.3719, radius:300, type:"residential",      wazeName:"жк Младост 1 София" },
  { id:"mladost4", name:"жк Младост 4", icon:"🏘", lat:42.6285, lng:23.3793, radius:240, type:"residential", wazeName:"жк Младост 4 София" },
  { id:"mladost2", name:"жк Младост 2", icon:"🏘", lat:42.6422, lng:23.3689, radius:300, type:"residential", wazeName:"жк Младост 2 София" },
  { id:"mladost3", name:"жк Младост 3", icon:"🏘", lat:42.6421, lng:23.3808, radius:300, type:"residential", wazeName:"жк Младост 3 София" },

  // Карък зони — невидими в нормален мод
  { id:"k_borovo",       name:"жк Борово",                              icon:"🥉", lat:42.6687, lng:23.2897, radius:300, type:"karyk",            wazeName:"жк Борово Sofia" },
  { id:"k_krasno",       name:"жк Красно село",                         icon:"🥉", lat:42.6890, lng:23.2990, radius:300, type:"karyk",            wazeName:"жк Красно село Sofia" },
  { id:"k_pavlovo",      name:"жк Павлово",                             icon:"🥉", lat:42.6678, lng:23.2658, radius:280, type:"karyk",            wazeName:"жк Павлово Sofia" },
  { id:"k_izgrev",       name:"жк Изгрев",                              icon:"🥉", lat:42.6705, lng:23.3487, radius:260, type:"karyk",            wazeName:"жк Изгрев Sofia" },
  { id:"k_geo_milev",    name:"жк Гео Милев",                           icon:"🥉", lat:42.6860, lng:23.3680, radius:260, type:"karyk",            wazeName:"жк Гео Милев Sofia" },
  { id:"k_iztok",        name:"жк Изток (жилищна зона)",                icon:"🥉", lat:42.6702, lng:23.3649, radius:280, type:"karyk",            wazeName:"жк Изток Sofia" },

  // ── ТЕАТРИ ──
  { id:"youth_theatre",  name:"Младежки театър (бул.Дондуков 8)",       icon:"🎭", lat:42.6978, lng:23.3269, radius:150, type:"theatre",          wazeName:"Младежки театър Николай Бинев София" },
  { id:"satira",         name:"Сатиричен театър Алеко Константинов",                       icon:"🎭", lat:42.6917, lng:23.3263, radius:140, type:"theatre",          wazeName:"Театър Сатирикон София" },
  { id:"theatre_199",    name:"Театър 199 Валентин Стойчев",   icon:"🎭", lat:42.6932, lng:23.3279, radius:140, type:"theatre",          wazeName:"Театър 199 Sofia" },

  // ── КИНА ──
  { id:"cinema_city_ml", name:"Cinema City Mall of Sofia",              icon:"🎬", lat:42.6981, lng:23.3086, radius:160, type:"cinema",           wazeName:"Cinema City Mall of Sofia" },
  { id:"cinema_city_ser",name:"Cinema City Сердика",                    icon:"🎬", lat:42.6918, lng:23.3532, radius:160, type:"cinema",           wazeName:"Cinema City Serdika Center Sofia" },
  { id:"cinema_arena",   name:"Кино Арена (Ring Mall)",                 icon:"🎬", lat:42.6246, lng:23.3519, radius:160, type:"cinema",           wazeName:"Кино Арена Grand Cinema Ring Mall Sofia" },
  { id:"cineland",       name:"Cineland (Paradise Center)",             icon:"🎬", lat:42.6578, lng:23.3144, radius:150, type:"cinema",           wazeName:"Cineland Paradise Center Sofia" },
  { id:"dom_kinoto",     name:"Дом на киното (ул.Екзарх Йосиф 37)",    icon:"🎬", lat:42.7003, lng:23.324, radius:130, type:"cinema",           wazeName:"Дом на киното Sofia" },

  // ── РЕСТОРАНТИ / НОЩЕН ЖИВОТ ──
  { id:"vitosha_bar",    name:"Бул.Витоша – ресторанти/барове",         icon:"🍷", lat:42.6890, lng:23.3220, radius:250, type:"nightlife",        wazeName:"булевард Витоша ресторанти София" },
  { id:"lozenets_rest",  name:"Ресторанти Лозенец",        icon:"🍽", lat:42.6713, lng:23.3382, radius:220, type:"nightlife",        wazeName:"ресторанти Лозенец София" },
  { id:"center_bars",    name:"Барове / клубове Център (ул.Раковски)",  icon:"🍺", lat:42.6960, lng:23.3310, radius:200, type:"nightlife",        wazeName:"улица Раковски Sofia" },

  // ── ДОПЪЛНИТЕЛНИ БОЛНИЦИ ──
  { id:"acibadem_tokuda",name:"Acibadem Токуда (Н.Вапцаров 51Б)",  icon:"🏥", lat:42.665, lng:23.3252, radius:160, type:"hospital",         wazeName:"Acibadem City Clinic Токуда Sofia" },
  { id:"acibadem_cardio",name:"Acibadem Сърдечно-съдов (Окол.път/Драгалевци)",icon:"🏥",lat:42.6387,lng:23.3174,radius:140,type:"hospital",       wazeName:"Acibadem City Clinic Сърдечно-съдов Sofia" },
  { id:"acibadem_mladost",name:"Acibadem Младост (Цариградско шосе)",   icon:"🏥", lat:42.6553, lng:23.3857, radius:160, type:"hospital",         wazeName:"Acibadem City Clinic Младост Sofia" },
  
  { id:"pool_madara", name:"Басейн Мадара (НСА) ☀лято", icon:"🏊", lat:42.6873, lng:23.3114, radius:180, type:"leisure", wazeName:"Плувен басейн Мадара София" },
  { id:"pool_vazrazhdane", name:"Аква парк Възраждане ☀лято", icon:"🏊", lat:42.6953, lng:23.3055, radius:200, type:"leisure", wazeName:"Аква парк Възраждане София" },
  { id:"pool_varadero", name:"Комплекс Варадеро ☀лято", icon:"🏊", lat:42.7124, lng:23.382, radius:220, type:"leisure", wazeName:"Варадеро басейни София" },
  { id:"pool_thebeach", name:"Басейн The Beach (бул.Рожен 25Е) ☀лято", icon:"🏊", lat:42.7361, lng:23.3144, radius:200, type:"leisure", wazeName:"Pool The Beach бул Рожен 25Е София" },
  { id:"pool_silvercity", name:"Басейн Silver City (Хладилника) ☀до 22ч", icon:"🏊", lat:42.6558, lng:23.3131, radius:180, type:"leisure", wazeName:"Silver City басейн София" },
  { id:"pool_sportpalace", name:"Sport Palace Pool (В.Левски 75) 🏠целогодишен", icon:"🏊", lat:42.6903, lng:23.3312, radius:160, type:"leisure", wazeName:"Sport Palace Pool София" },
  { id:"pool_hearts", name:"Hearts in Love Pool Club ☀лято", icon:"🏊", lat:42.6271, lng:23.4238, radius:200, type:"leisure", wazeName:"Hearts in Love Pool Club София" },
  { id:"pool_korali", name:"Басейн Корали (Панчарево) ☀лято", icon:"🏊", lat:42.6027, lng:23.4039, radius:200, type:"leisure", wazeName:"Korali Pool Самоковско шосе 211 Панчарево" },
  { id:"pool_infinity", name:"Infinity SPA (Панчарево)", icon:"🏊", lat:42.6019, lng:23.4035, radius:180, type:"leisure", wazeName:"Infinity SPA Самоковско шосе 211 Панчарево" },
  { id:"pool_spartak",    name:"Басейн Спартак (бул.Арсеналски 4) ☀лято",        icon:"🏊", lat:42.675, lng:23.3132, radius:200, type:"leisure", wazeName:"Спортен комплекс Спартак София" },
  { id:"pool_diana",      name:"Басейни Диана (Дианабад) ☀лято",          icon:"🏊", lat:42.6657, lng:23.3458, radius:220, type:"leisure", wazeName:"Басейн Диана София" },
  { id:"pool_akademika",  name:"Басейн Академика (4-ти км) ☀лято",        icon:"🏊", lat:42.6756, lng:23.366, radius:200, type:"leisure", wazeName:"Спортен център Академика София" },
  { id:"lozenets_h",     name:"УБ Лозенец (към СУ)",                    icon:"🏥", lat:42.6644, lng:23.3113, radius:150, type:"hospital",         wazeName:"Университетска болница Лозенец Sofia" },
  { id:"kardiologia",    name:"Национална кардиологична болница",       icon:"🏥", lat:42.7062, lng:23.2874, radius:150, type:"hospital",         wazeName:"Национална кардиологична болница Sofia" },
  { id:"sv_sofia_h",     name:"МБАЛ Св.София (бул.България 104)",       icon:"🏥", lat:42.6599, lng:23.2849, radius:160, type:"hospital",         wazeName:"МБАЛ Света София Sofia" },

  // ── ЗАДРЪСТВАНИЯ ──
  { id:"jam_orl",        name:"⚠ Задръстване Орлов мост",               icon:"🚦", lat:42.6906, lng:23.3374, radius:150, type:"traffic",          wazeName:"Орлов мост София" },
  { id:"jam_tsar",       name:"⚠ Задръстване Цариградско (при хотел Плиска)",   icon:"🚦", lat:42.6752, lng:23.3587, radius:200, type:"traffic",          wazeName:"Цариградско шосе Армейски Sofia" },
  { id:"jam_ndk",        name:"⚠ Задръстване бул.България (при Мол България)",             icon:"🚦", lat:42.6655, lng:23.2895, radius:160, type:"traffic",          wazeName:"булевард България Sofia" },
  { id:"jam_serdika",    name:"⚠ Задръстване бул.Сливница (при Лъвов мост)",   icon:"🚦", lat:42.7049, lng:23.3239, radius:160, type:"traffic",          wazeName:"Сердика бул Сливница Sofia" },
];
// Открити басейни извън сезона (16.09 – 31.05) са затворени → вън от картата и от топа.
(function(){
  var _m = new Date().getMonth()+1, _d = new Date().getDate();
  if(!(_m < 6 || _m > 9 || (_m === 9 && _d > 15))) return;
  var INDOOR = { pool_sportpalace:1, pool_infinity:1 };
  for(var i = ZONES.length - 1; i >= 0; i--){
    if(/^pool_/.test(ZONES[i].id) && !INDOOR[ZONES[i].id]) ZONES.splice(i, 1);
  }
})();
window.ZONES = ZONES;   // ползва се от бутоните за дестинации

// ═══════════════════════════════════════════════
// BASE DEMAND
// ═══════════════════════════════════════════════
const BASE = {
  airport:1.4,
  bpark:0.5, garitage:0.4, polygraphia:0.4, capital_fort:0.4, megapark:0.4,
  advance_bc:0.4, expo2000:0.4, iec:0.4, office_center:0.6,
  sopharma_bc:0.4, telus:0.5, millennium:0.4, oval:0.4,
  serdika:0.8, paradise:0.7, mall_sofia:0.6, ring_mall:0.6,
  the_mall:0.6, bulgaria_mall:0.6, park_center:0.5,
  hotels_ctr:0.9, hotels_ndk:0.7, hotel_marinela:0.6,
  cjp:0.9, cab_north:0.8, ag_yug:0.7, ag_pod:0.5,
  arena:0.3, ndk:0.7, borisova:0.3,
  nat_theatre:0.3, youth_theatre:0.2, satira:0.2, opera:0.3, theatre_199:0.2,
  cinema_city_ml:0.3, cinema_city_ser:0.3, cinema_arena:0.3, cineland:0.3, dom_kinoto:0.2,
  vitosha_bar:0.6, lozenets_rest:0.5, center_bars:0.5,
  pirogov:1.0, alexand:0.9, vma:0.8, tokuda:0.7, sv_anna:0.7,
  pool_marialuiza:0.5, pool_spartak:0.5, pool_diana:0.5, pool_akademika:0.4,
  acibadem_tokuda:0.8, acibadem_cardio:0.7, acibadem_mladost:0.7, acibadem_ortho:0.6,
  sv_ekaterina:0.7, lozenets_h:0.6, kardiologia:0.6, sv_sofia_h:0.6, isul:0.8,
  unss:0.5, nbu:0.4, tu:0.4, su:0.5, studentski:0.6,
  loven_park:0.7, zoo:0.6, simeonovo:0.4, dragalevtsi:0.4, gradina:0.5, krastova_vada:0.5,
  malinova:0.4, kv_vitosha:0.4, manast:0.5, boyana:0.4, kambanite:0.4,
  lyulin:0.5, nadezhda:0.4, ovcha_kupel:0.4, druzhba:0.4, mladost:0.5,
  k_borovo:0.3, k_krasno:0.3, k_pavlovo:0.3,
  k_izgrev:0.3, k_geo_milev:0.3, k_iztok:0.3,
  ndk_theatre:0.3, nat_theatre:0.3,
  jam_orl:0, jam_tsar:0, jam_ndk:0, jam_serdika:0,
};

// ═══════════════════════════════════════════════
// EVENTS
// ═══════════════════════════════════════════════
const EVENTS = [
  // Airport events injected dynamically from flight-cache.json

  // Офиси — пик 16:30–18:00
  { zone:"polygraphia",   name:"Polygraphia – изход",          endHour:17.5, boost:3.0, repeat:"mon-fri" },
  { zone:"capital_fort",  name:"Capital Fort – изход",          endHour:17.5, boost:2.8, repeat:"mon-fri" },
  { zone:"megapark",      name:"Megapark – изход",              endHour:17.5, boost:2.5, repeat:"mon-fri" },
  { zone:"bpark",         name:"Business Park – изход",         endHour:17.5, boost:3.0, repeat:"mon-fri" },
  { zone:"garitage",      name:"Garitage Park – изход",         endHour:17.0, boost:2.8, repeat:"mon-fri" },
  { zone:"advance_bc",    name:"Advance BC – изход",            endHour:17.5, boost:2.5, repeat:"mon-fri" },
  { zone:"expo2000",      name:"Expo 2000 – изход",             endHour:17.5, boost:2.5, repeat:"mon-fri" },
  { zone:"iec",           name:"IEC – изход / конференции",     endHour:18.0, boost:2.2, repeat:"mon-fri" },
  { zone:"office_center", name:"Офис Център – изход",           endHour:17.0, boost:2.2, repeat:"mon-fri" },

  // Молове — 2 вълни
  { zone:"serdika",      name:"Мол Сердика – следобед",         endHour:17.5, boost:1.6, repeat:"daily" },
  { zone:"paradise",     name:"Paradise – следобед",            endHour:17.0, boost:1.5, repeat:"daily" },
  { zone:"ring_mall",    name:"Ring Mall – следобед",           endHour:17.5, boost:1.5, repeat:"daily" },
  { zone:"the_mall",     name:"The Mall – следобед",            endHour:17.0, boost:1.5, repeat:"daily" },
  { zone:"serdika",      name:"Мол Сердика – затваряне",        endHour:21.0, boost:2.0, repeat:"daily" },
  { zone:"paradise",     name:"Paradise – затваряне",           endHour:21.5, boost:2.2, repeat:"daily" },
  { zone:"ring_mall",    name:"Ring Mall – затваряне",          endHour:21.0, boost:1.8, repeat:"daily" },
  { zone:"the_mall",     name:"The Mall – затваряне",           endHour:21.0, boost:2.0, repeat:"daily" },
  { zone:"mall_sofia",   name:"Mall of Sofia – затваряне",      endHour:21.0, boost:1.8, repeat:"daily" },

  // Хотели
  { zone:"hotels_ctr",   name:"Late checkout / трансфери",      endHour:13.0, boost:1.8, repeat:"daily" },
  { zone:"hotels_ctr",   name:"Check-in wave",                  endHour:16.0, boost:1.5, repeat:"daily" },
  { zone:"hotels_ctr",   name:"Бизнес вечеря",                  endHour:21.5, boost:1.6, repeat:"mon-fri" },
  { zone:"hotels_ctr",   name:"Уикенд бар",                     endHour:23.0, boost:1.8, repeat:"fri-sat" },

  // Концерти
  { zone:"arena",        name:"SCORPIONS – Coming Home 60г.",   endHour:22.5, boost:3.5, date:"2026-06-27" },
  { zone:"ndk",          name:"НДК – концерт",                  endHour:22.0, boost:2.2, repeat:"fri-sat" },
  { zone:"borisova",     name:"Стадион – мач",                  endHour:21.5, boost:2.5, repeat:"fri-sat" },
  { zone:"nat_theatre",  name:"Народен театър – спектакъл",     endHour:21.5, boost:2.5, repeat:"tue-sat" },
  { zone:"opera",        name:"Опера / Балет – край",           endHour:22.0, boost:2.5, repeat:"tue-sun" },

  // Транзит
  { zone:"cjp",          name:"Влак Варна→София",               endHour:18.5, boost:2.2, repeat:"daily" },
  { zone:"cjp",          name:"Влак Пловдив→София",             endHour:20.0, boost:1.8, repeat:"daily" },
  { zone:"cab_north",    name:"Автобуси от Пловдив",            endHour:19.5, boost:2.0, repeat:"daily" },
  { zone:"ag_yug",       name:"Последни курсове Самоков/Боровец", endHour:18.5, boost:1.5, repeat:"daily" },

  // Болници — меки вълни
  { zone:"pirogov",      name:"Пирогов – прегледи",             endHour:9.0,  boost:1.4, repeat:"mon-fri" },
  { zone:"pirogov",      name:"Пирогов – вечерни посещения",    endHour:18.5, boost:1.2, repeat:"daily" },
  { zone:"alexand",      name:"Александровска – прегледи",      endHour:9.0,  boost:1.3, repeat:"mon-fri" },
  { zone:"sv_anna",      name:"Св.Анна – прегледи",             endHour:9.0,  boost:1.1, repeat:"mon-fri" },
  { zone:"isul",         name:"ИСУЛ – прегледи",                endHour:9.0,  boost:1.1, repeat:"mon-fri" },

  // Университети
  { zone:"unss",         name:"УНСС – края на лекции",          endHour:13.5, boost:2.0, repeat:"mon-fri" },
  { zone:"unss",         name:"УНСС – вечерни",                 endHour:18.0, boost:1.8, repeat:"mon-fri" },
  { zone:"studentski",   name:"Студентски – обяд към Центъра",  endHour:13.5, boost:2.2, repeat:"mon-fri" },
  { zone:"studentski",   name:"Студентски – вечер към Гарата",  endHour:19.0, boost:2.5, repeat:"mon-fri" },

  // Луксозни жилища
  { zone:"manast",       name:"Ман.ливади – сутрешно тръгване", endHour:8.5,  boost:2.0, repeat:"mon-fri" },
  { zone:"loven_park",   name:"Ловен парк – след вечеря",        endHour:23.0, boost:2.0, repeat:"daily" },
  { zone:"loven_park",   name:"Ловен парк – късна вечер",        endHour:1.0,  boost:1.7, repeat:"fri-sat" },
  { zone:"loven_park",   name:"Ловен парк – неделен обяд",       endHour:16.0, boost:1.5, repeat:"tue-sun" },
  { zone:"zoo",          name:"Зоопарк – затваряне, семейства",  endHour:19.0, boost:2.2, repeat:"daily" },
  { zone:"zoo",          name:"Зоопарк – следобеден пик",         endHour:16.0, boost:1.6, repeat:"fri-sat" },
  { zone:"zoo",          name:"Зоопарк – неделно излизане",       endHour:18.0, boost:1.9, repeat:"tue-sun" },
  { zone:"simeonovo",    name:"Симеоново – сутрешно тръгване",  endHour:8.0,  boost:1.8, repeat:"mon-fri" },
  { zone:"dragalevtsi",  name:"Драгалевци – сутрешно тръгване", endHour:8.0,  boost:1.7, repeat:"mon-fri" },
  { zone:"kv_vitosha",   name:"кв. Витоша – сутрешно тръгване",  endHour:8.5,  boost:1.6, repeat:"mon-fri" },
  { zone:"boyana",       name:"Бояна – сутрешно тръгване",      endHour:8.5,  boost:1.6, repeat:"mon-fri" },
  { zone:"manast",       name:"Ман.ливади – прибиране",         endHour:22.5, boost:1.6, repeat:"fri-sat" },
  { zone:"simeonovo",    name:"Симеоново – прибиране",          endHour:23.0, boost:1.8, repeat:"fri-sat" },
  { zone:"dragalevtsi",  name:"Драгалевци – прибиране",         endHour:23.0, boost:1.7, repeat:"fri-sat" },

  // Нощен живот
  { zone:"ndk",          name:"НДК / Витоша – след вечеря",     endHour:22.0, boost:1.8, repeat:"daily" },
  { zone:"borisova",     name:"Борисова – летно кино",          endHour:23.0, boost:2.0, repeat:"fri-sat" },

  // Театри
  { zone:"nat_theatre",  name:"Народен театър – спектакъл",     endHour:21.5, boost:2.5, repeat:"tue-sat" },
  { zone:"nat_theatre",  name:"Народен театър – матине",        endHour:13.0, boost:1.5, repeat:"sat" },
  { zone:"opera",        name:"Опера / Балет – край",           endHour:22.0, boost:2.5, repeat:"tue-sun" },
  { zone:"youth_theatre",name:"Младежки театър – край",         endHour:21.5, boost:2.0, repeat:"tue-sat" },
  { zone:"satira",       name:"Театър Сатирикон – край",        endHour:22.0, boost:1.8, repeat:"thu-sat" },
  { zone:"theatre_199",  name:"Театър 199 – край",              endHour:22.0, boost:2.0, repeat:"thu-sat" },

  // Кина — последна прожекция ~22:30
  { zone:"cinema_city_ml",  name:"Cinema City Mall of Sofia – последна прожекция", endHour:22.5, boost:2.0, repeat:"daily" },
  { zone:"cinema_city_ser", name:"Cinema City Сердика – последна прожекция",       endHour:22.5, boost:2.0, repeat:"daily" },
  { zone:"cinema_arena",    name:"Кино Арена Ring Mall – последна прожекция",      endHour:22.5, boost:1.8, repeat:"daily" },
  { zone:"cineland",        name:"Cineland Paradise – последна прожекция",         endHour:22.5, boost:1.8, repeat:"daily" },
  { zone:"dom_kinoto",      name:"Дом на киното – последна прожекция",             endHour:22.0, boost:1.5, repeat:"daily" },
  // Следобедни прожекции
  { zone:"cinema_city_ml",  name:"Cinema City – следобедна прожекция",             endHour:17.5, boost:1.2, repeat:"daily" },
  { zone:"cinema_city_ser", name:"Cinema City Сердика – следобед",                 endHour:17.5, boost:1.2, repeat:"daily" },

  // Ресторанти / нощен живот
  { zone:"vitosha_bar",  name:"Бул.Витоша – след вечеря",       endHour:22.0, boost:2.2, repeat:"daily" },
  { zone:"vitosha_bar",  name:"Бул.Витоша – след клуб",         endHour:24.0, boost:2.5, repeat:"fri-sat" },
  { zone:"lozenets_rest",name:"Лозенец – след вечеря",          endHour:22.0, boost:2.0, repeat:"daily" },
  { zone:"center_bars",  name:"Центъра – барове след вечеря",   endHour:22.0, boost:1.8, repeat:"daily" },
  { zone:"center_bars",  name:"Центъра – след клуб",            endHour:24.0, boost:2.2, repeat:"fri-sat" },

  // Допълнителни болници
  
  { zone:"pool_spartak",    name:"Басейн Спартак – лятно изтичане",    endHour:18.5, boost:1.5, repeat:"daily", season:"summer" },
  { zone:"pool_diana",      name:"Басейни Диана – лятно изтичане",     endHour:19.0, boost:1.5, repeat:"daily", season:"summer" },
  { zone:"pool_akademika",  name:"Басейн Академика – лятно изтичане",  endHour:18.0, boost:1.4, repeat:"daily", season:"summer" },
  { zone:"acibadem_tokuda",  name:"Acibadem Токуда – прегледи",        endHour:9.0,  boost:1.1, repeat:"mon-fri" },
  { zone:"acibadem_cardio",  name:"Acibadem Сърдечно-съдов – прегледи",endHour:9.0,  boost:1.0, repeat:"mon-fri" },
  { zone:"acibadem_mladost", name:"Acibadem Младост – прегледи",       endHour:9.0,  boost:1.1, repeat:"mon-fri" },
  { zone:"sv_ekaterina",     name:"Св.Екатерина – прегледи",           endHour:9.0,  boost:1.1, repeat:"mon-fri" },
  { zone:"lozenets_h",       name:"УБ Лозенец – прегледи",             endHour:9.0,  boost:1.0, repeat:"mon-fri" },
  { zone:"kardiologia",      name:"Кардиологична – прегледи",          endHour:9.0,  boost:1.0, repeat:"mon-fri" },
  { zone:"sv_sofia_h",       name:"МБАЛ Св.София – прегледи",          endHour:9.0,  boost:1.0, repeat:"mon-fri" },
  { zone:"acibadem_tokuda",  name:"Acibadem Токуда – вечерни",         endHour:18.5, boost:1.0, repeat:"daily" },
  { zone:"acibadem_mladost", name:"Acibadem Младост – вечерни",        endHour:18.5, boost:1.0, repeat:"daily" },

  // Задръствания
  { zone:"jam_orl",    name:"🚦 Задръстване СУТРИН – Орлов мост",     endHour:9.0,  boost:1.8, repeat:"mon-fri" },
  { zone:"jam_tsar",   name:"🚦 Задръстване СУТРИН – Цариградско",    endHour:9.0,  boost:2.0, repeat:"mon-fri" },
  { zone:"jam_ndk",    name:"🚦 Задръстване СУТРИН – бул.България",   endHour:9.0,  boost:1.6, repeat:"mon-fri" },
  { zone:"jam_serdika",name:"🚦 Задръстване СУТРИН – Сердика",        endHour:9.0,  boost:1.5, repeat:"mon-fri" },
  { zone:"jam_orl",    name:"🚦 Задръстване СЛЕДОБЕД – Орлов мост",   endHour:19.0, boost:2.2, repeat:"mon-fri" },
  { zone:"jam_tsar",   name:"🚦 Задръстване СЛЕДОБЕД – Цариградско",  endHour:18.5, boost:2.5, repeat:"mon-fri" },
  { zone:"jam_ndk",    name:"🚦 Задръстване СЛЕДОБЕД – бул.България", endHour:18.5, boost:2.0, repeat:"mon-fri" },
  { zone:"jam_serdika",name:"🚦 Задръстване СЛЕДОБЕД – Сердика",      endHour:18.5, boost:1.8, repeat:"mon-fri" },
];

// ═══════════════════════════════════════════════
// HELPERS
// ═══════════════════════════════════════════════
window.demandColor = demandColor;
function demandColor(score, type) {
  if (type === 'hospital')
    return score>=2.0 ? {fill:"#ff2020",fillAlpha:0.75,stroke:"#ff6060",label:"🏥 Активно"}
         : score>=1.3 ? {fill:"#ef4444",fillAlpha:0.60,stroke:"#ff5555",label:"🏥"}
         :              {fill:"#991b1b",fillAlpha:0.40,stroke:"#cc3333",label:"🏥"};
  if (type === 'karyk')
    return {fill:"#f97316",fillAlpha:0.0,stroke:"transparent",label:"🥉"};
  if (score>=3.8) return {fill:"#ef4444",fillAlpha:0.62,stroke:"#ff8f8f",label:"ПИК 🔥"};
  if (score>=3.0) return {fill:"#f97316",fillAlpha:0.56,stroke:"#ffb070",label:"Висок ▲"};
  if (score>=2.4) return {fill:"#f59e0b",fillAlpha:0.52,stroke:"#ffd060",label:"Добър"};
  if (score>=1.8) return {fill:"#a3c23a",fillAlpha:0.48,stroke:"#cbe860",label:"Среден"};
  if (score>=1.2) return {fill:"#4cba52",fillAlpha:0.44,stroke:"#84e88f",label:"Нормален"};
  if (score>=0.7) return {fill:"#2fa88a",fillAlpha:0.40,stroke:"#63dcb8",label:"Слаб шанс"};
  if (score>=0.35) return {fill:"#3d8fb5",fillAlpha:0.34,stroke:"#74c4e2",label:"Минимален"};
  return               {fill:"#33415c",fillAlpha:0.15,stroke:"#4d5f80",label:"Тих"};
}

function karykColor(ks) {
  if (ks>=4.0) return {fill:"#ff6b00",stroke:"#ff9040",label:"🔥 Карък ПИК"};
  if (ks>=3.0) return {fill:"#f97316",stroke:"#ffaa55",label:"▲ Отлично"};
  if (ks>=2.0) return {fill:"#fbbf24",stroke:"#ffd060",label:"Добро"};
  if (ks>=1.0) return {fill:"#a3a300",stroke:"#d4d400",label:"Слабо"};
  return              {fill:"#1a1030",stroke:"#2a2050",label:"Избягвай"};
}

function fmtHour(h) {
  return String(Math.floor(h)).padStart(2,'0') + ':' + (h%1===0.5?'30':'00');
}

const TODAY    = new Date();
const todayStr = TODAY.toISOString().slice(0,10);
const todayDay = TODAY.getDay();

// Еднократните събития с фиксирана дата не бива да оцеляват след нея.
// SCORPIONS от 27 юни продължаваше да пуска известие през юли.
(function purgePastEvents(){
  try{
    var today = new Date().toISOString().slice(0,10);
    for(var i = EVENTS.length - 1; i >= 0; i--){
      var e = EVENTS[i];
      if(e.date && e.date < today) EVENTS.splice(i, 1);
      else if(e.endDate && e.endDate < today) EVENTS.splice(i, 1);
    }
  }catch(err){}
})();

function dayMatches(ev) {
  if (ev.season === 'summer') {
    const _m = new Date().getMonth()+1, _d = new Date().getDate();
    if (_m < 6 || _m > 9 || (_m === 9 && _d > 15)) return false;
  }
  if (ev.date    && ev.date    !== todayStr)  return false;
  if (ev.endDate && todayStr   >  ev.endDate) return false;
  const r = ev.repeat;
  if (!r || r==="daily")    return true;
  if (r==="mon-fri")        return todayDay>=1 && todayDay<=5;
  if (r==="fri-sat")        return [5,6].includes(todayDay);
  if (r==="tue-sat")        return todayDay>=2 && todayDay<=6;
  if (r==="tue-sun")        return todayDay>=2 || todayDay===0;
  if (r==="thu-sat")        return [4,5,6].includes(todayDay);
  if (r==="wed-sat")        return todayDay>=3 && todayDay<=6;
  return true;
}

function deadZoneFactor(h) {
  if (h>=20 && h<=21) {
    const m=20.5;
    return 0.42 + 0.58*Math.pow(Math.abs(h-m)/0.5, 2);
  }
  return 1.0;
}

// ------ ден от седмицата × час: коригира типовете зони ------
// Болниците са амбулаторни в делнична сутрин; в събота/неделя работи само спешното.
// Летището и гарите имат свои пик часове и в уикенда те са водещи.
// Учебна година: 15 септ — 30 юни. Юли и август университетите са празни,
// сесията през януари е с намален поток.
function academicFactor(){
  var d = new Date(), m = d.getMonth() + 1, day = d.getDate();
  if(m === 7 || m === 8) return 0.10;             // ваканция
  if(m === 9 && day < 15) return 0.15;            // преди началото
  if(m === 1 || (m === 6 && day > 20)) return 0.55; // сесия
  return 1.0;
}

function dayTypeFactor(type, hour){
  var dow = new Date().getDay();            // 0=нд, 6=сб
  var wknd = (dow === 0 || dow === 6);
  var fri  = (dow === 5);
  switch(type){
    case 'hospital':
      if(wknd) return 0.35;                            // само спешни случаи
      if(hour >= 7 && hour <= 13) return 1.15;         // амбулаторен пик
      if(hour >= 13 && hour <= 17) return 0.85;
      return 0.5;
    case 'office': case 'business':
      if(wknd) return 0.25;
      return (hour >= 8 && hour <= 19) ? 1.0 : 0.45;
    case 'airport':
      // пикове: сутрешна вълна и вечерни пристигания; в уикенда — по-силни
      var ap = (hour >= 5 && hour <= 9) ? 1.30
             : (hour >= 11 && hour <= 14) ? 1.15
             : (hour >= 17 && hour <= 23) ? 1.35 : 0.9;
      return wknd ? ap * 1.20 : ap;
    case 'transit':
      // гари/автогари: сутрешно тръгване, следобедно пристигане, неделя вечер = връщане
      var tr = (hour >= 6 && hour <= 9) ? 1.25
             : (hour >= 12 && hour <= 15) ? 1.10
             : (hour >= 16 && hour <= 21) ? 1.30 : 0.85;
      if(dow === 0 && hour >= 15) tr *= 1.35;          // неделя вечер — връщащи се
      if(fri && hour >= 14) tr *= 1.20;                // петък следобед — тръгващи
      return wknd ? tr * 1.10 : tr;
    case 'university': case 'school':
      if(wknd) return 0.15;
      return academicFactor() * ((hour >= 8 && hour <= 19) ? 1.0 : 0.3);
    case 'attraction':
      // атракциите живеят от уикенда и от топлите месеци; вечер са мъртви
      if(hour < 9 || hour > 19) return 0.15;
      return wknd ? 1.55 : 0.85;
    case 'mall':
      return wknd ? 1.25 : (hour >= 17 && hour <= 21 ? 1.1 : 0.9);
    case 'nightlife':
      return (wknd || fri) && (hour >= 21 || hour <= 4) ? 1.35 : 1.0;
    default:
      return 1.0;
  }
}
function computeScores(hour) {
  const scores={}, activeEvents={};
  ZONES.forEach(z => { scores[z.id]=BASE[z.id]||0.3; activeEvents[z.id]=[]; });
  const dz = deadZoneFactor(hour);
  for (const ev of EVENTS) {
    if (!dayMatches(ev)) continue;
    const diff = hour - ev.endHour;
    let f = 0;
    if (diff>=-0.75 && diff<=0)   f = (diff+0.75)/0.75;
    else if (diff>0 && diff<=1.5) f = 1 - diff/1.5;
    if (f>0.05) {
      scores[ev.zone] = (scores[ev.zone]||0) + ev.boost*f*dz;
      (activeEvents[ev.zone] = activeEvents[ev.zone] || []).push({name:ev.name, f});
    }
  }
  // Weather boost
  if (weatherBoost>0) {
    ZONES.forEach(z => {
      if (['residential','residential_lux','hospital','karyk'].includes(z.type))
        scores[z.id] += weatherBoost*0.6;
      else if (['mall','hotel'].includes(z.type))
        scores[z.id] += weatherBoost*0.3;
    });
  }
  if (dz<1) ZONES.forEach(z => { if(z.id!=='airport') scores[z.id]*=(0.7+0.3*dz); });
  // ден от седмицата × час
  ZONES.forEach(z => { scores[z.id] *= dayTypeFactor(z.type, hour); });
  // университетските събития не важат във ваканция
  const acad = academicFactor();
  if(acad < 0.5){
    ZONES.forEach(z => { if(z.type === 'university' || z.type === 'school') scores[z.id] *= acad; });
  }
  // работно време: затворен обект не ражда клиенти, каквото и да казва базовата крива
  ZONES.forEach(z => {
    if(!z.hours) return;
    const open = hour >= z.hours[0] && hour <= z.hours[1];
    if(!open) scores[z.id] *= 0.12;                 // почти нула, но остава видима в списъка
    else {
      const shopsClose = z.type === 'mall' ? z.hours[1] - 1 : z.hours[1];  // магазините спират час по-рано
      if(hour >= shopsClose - 1 && hour <= shopsClose + 1) scores[z.id] *= 1.25;  // изпразване
      else if(hour >= z.hours[1] - 1) scores[z.id] *= 1.10;
    }
  });
  // Летищна вълна: излизащи полети вдигат скора на летището (силно — 10 полета≈3.6)
  try{ var _ax = window.__airportExiting|0; if(_ax>0 && scores['airport']!==undefined){ scores['airport'] += Math.min(4.0, _ax*0.36); } }catch(e){}
  return {scores, activeEvents};
}

function totalDemand(hour) {
  const {scores}=computeScores(hour);
  return Object.values(scores).reduce((a,b)=>a+b,0);
}

function computeKarykScore(zid, scores) {
  const z = ZONES.find(x=>x.id===zid);
  if (!z) return 0;
  const demand = scores[zid]||0;
  const typeBonus = {
    karyk:1.8, residential_lux:1.2, residential:1.0,
    hospital:0.8, leisure:0.5,
    university:-0.3, theatre:-0.2, venue:-0.2,
    office:-0.5, mall:-0.8, hotel:-0.8,
    airport:-1.5, transit:-0.6,
  };
  let ks = demand + (typeBonus[z.type]||0);
  if (demand<1.0) ks += 0.8;
  return Math.max(0, Math.min(5, ks));
}

// ═══════════════════════════════════════════════
// TRAFFIC JAM INFO
// ═══════════════════════════════════════════════
const TRAFFIC_INFO = {
  jam_orl:    { jamDir:'← КЪМ ЦЕНТЪРА', freeDir:'→ НАВЪН', freeArrow:'→',
                tip:'Задръстено КЪМ ЦЕНТЪРА. Ти върви → НАВЪН (свободно!)', time:'07:30–09:30 и 17:00–19:00' },
  jam_tsar:   { jamDir:'→ КЪМ ЛЕТИЩЕТО', freeDir:'← КЪМ ЦЕНТЪРА', freeArrow:'←',
                tip:'Задръстено → КЪМ ЛЕТИЩЕТО. Ти върви ← КЪМ ЦЕНТЪРА (свободно!)', time:'07:00–09:00 и 17:00–19:30' },
  jam_ndk:    { jamDir:'↑↓ ДВЕ ПОСОКИ', freeDir:'↔ СТРАНИЧНИ УЛ.', freeArrow:'↔',
                tip:'Задръстено по бул.България. Използвай странични улици!', time:'17:00–19:30 делнични' },
  jam_serdika:{ jamDir:'← КЪМ ЗАПАДА', freeDir:'→ КЪМ ИЗТОКА', freeArrow:'→',
                tip:'Задръстено ← КЪМ ЗАПАДА. Ти върви → КЪМ ИЗТОКА (свободно!)', time:'07:30–09:30 делнични' },
};

const trafficMarkers={};
function makeTrafficIcon(info,active){
  const op=active?'1':'0.35', sz=active?14:10;
  const glow=active?`0 0 8px #a855f7`:'none';
  return L.divIcon({className:'',
    html:`<div style="width:${sz}px;height:${sz}px;border-radius:50%;background:#a855f7;box-shadow:${glow};opacity:${op};${active?'animation:jam-blink 2s ease-in-out infinite':''}"></div>`,
    iconSize:[sz,sz],iconAnchor:[sz/2,sz/2]});
}

// ═══════════════════════════════════════════════
// HOSPITAL CROSS ICON
// ═══════════════════════════════════════════════
function makeHospitalIcon(score){
  const bright=score>=2.0?'#ff2020':score>=1.3?'#ef4444':'#cc2222';
  const sz=score>=2.0?26:score>=1.3?22:18;
  const glow=score>=1.3?`drop-shadow(0 0 5px ${bright})`:'none';
  return L.divIcon({className:'',
    html:`<div style="width:${sz}px;height:${sz}px;position:relative;filter:${glow}">
      <div style="position:absolute;left:50%;top:20%;transform:translateX(-50%);width:30%;height:60%;background:${bright};border-radius:2px"></div>
      <div style="position:absolute;top:50%;left:15%;transform:translateY(-50%);width:70%;height:28%;background:${bright};border-radius:2px"></div>
    </div>`,iconSize:[sz,sz],iconAnchor:[sz/2,sz/2]});
}

// ═══════════════════════════════════════════════
// KARYK SCORE ALGORITHM
// ═══════════════════════════════════════════════
const KARYK_PREFER=['hospital','residential','residential_lux','karyk','leisure'];
const KARYK_AVOID =['airport','mall','hotel','office','university','nightlife','transit','venue','theatre','cinema','traffic'];

function computeKarykScore(zid,scores){
  const z=ZONES.find(x=>x.id===zid); if(!z) return 0;
  const demand=scores[zid]||0;
  const typeBonus={
    karyk:1.8, residential_lux:1.2, residential:1.0,
    hospital:0.8, leisure:0.5,
    university:-0.3, theatre:-0.2, cinema:-0.1, venue:-0.2, nightlife:-0.2,
    office:-0.5, mall:-0.8, hotel:-0.8,
    airport:-1.5, transit:-0.6, traffic:0,
  };
  let ks=demand+(typeBonus[z.type]||0);
  if(demand<1.0) ks+=0.8;
  if(!['airport','serdika','bpark','the_mall','hotels_ctr'].includes(zid)) ks+=0.3;
  return Math.max(0,Math.min(5,ks));
}

// ═══════════════════════════════════════════════
// NOMINATIM GEOCODING (кешира за 7 дни)
// ═══════════════════════════════════════════════
const NOMINATIM_QUERIES={
  airport:'Летище София SOF Bulgaria', bpark:'Business Park Sofia Mladost Bulgaria',
  garitage:'Garitage Park Sofia Bulgaria', polygraphia:'Polygraphia Office Center Tsarigradsko 47 Sofia Bulgaria',
  capital_fort:'Capital Fort Tsarigradsko 90 Sofia Bulgaria', megapark:'Megapark Sofia Bulgaria',
  serdika:'Serdika Center Sitnyakovo Sofia Bulgaria', paradise:'Paradise Center Cherni vrah Sofia Bulgaria',
  ring_mall:'Sofia Ring Mall Okolovrasten Bulgaria', the_mall:'The Mall Sofia Tsarigradsko 115 Bulgaria',
  mall_sofia:'Mall of Sofia Stamboliyski Bulgaria', cjp:'Central Railway Station Sofia Bulgaria',
  cab_north:'Central Bus Station Sofia Bulgaria', ag_yug:'Автогара Юг Sofia Bulgaria',
  arena:'Arena Sofia 8888 Asen Yordanov Bulgaria', ndk:'National Palace Culture Sofia Bulgaria',
  pirogov:'UMBALSM Pirogov Totleben 21 Sofia Bulgaria', alexand:'UMBAL Aleksandrovska Sofia Bulgaria',
  vma:'Voenno-medicinska akademia Sofia Bulgaria', isul:'ISUL Konyovitsa 65 Sofia Bulgaria',
  acibadem_tokuda:'Acibadem Tokuda bul Nikola Vaptsarov 51B Sofia Bulgaria',
  acibadem_ortho:'Acibadem Ortopedia Okolovrasten 127 Sofia Bulgaria',
  sv_anna:'УМБАЛ Света Анна Sofia Bulgaria', nat_theatre:'Naroden teatar Ivan Vazov Sofia Bulgaria',
  opera:'Natsionalna opera i balet Sofia Bulgaria', unss:'UNSS Sofia Bulgaria',
  nbu:'Нов Български Университет Sofia Bulgaria',
  simeonovo:'Симеоново София', dragalevtsi:'Драгалевци София', gradina:'жк Градина София',
  loven_park:'Ловен парк София Bulgaria', zoo:'Зоопарк София Bulgaria', krastova_vada:'Кръстова вада София', malinova:'Малинова долина София', kv_vitosha:'кв Витоша София',
  manast:'Manastirski livadi Sofia Bulgaria', boyana:'Boyana Sofia Bulgaria',
  kambanite:'ЖК Камбаните Sofia Bulgaria',
};

const CACHE_KEY='sofia_taxi_coords_v4', CACHE_TTL=7*24*3600*1000;

async function geocodeZones(){
  let cache={};
  try{
    const raw=localStorage.getItem(CACHE_KEY);
    if(raw){const p=JSON.parse(raw);if(Date.now()-p.ts<CACHE_TTL)cache=p.coords;}
  }catch(e){}
  const zMap={}; ZONES.forEach(z=>{zMap[z.id]=z;});
  const missing=ZONES.filter(z=>!cache[z.id]&&NOMINATIM_QUERIES[z.id]);
  if(!missing.length){applyGeoCache(cache,zMap);return;}
  for(const z of missing){
    try{
      const r=await fetch(`https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(NOMINATIM_QUERIES[z.id])}`,
        {headers:{'User-Agent':'SofiaTaxiDemand/1.0'}});
      const d=await r.json();
      if(d&&d[0]) cache[z.id]={lat:parseFloat(d[0].lat),lng:parseFloat(d[0].lon)};
    }catch(e){}
    await new Promise(r=>setTimeout(r,1100));
  }
  try{localStorage.setItem(CACHE_KEY,JSON.stringify({ts:Date.now(),coords:cache}));}catch(e){}
  applyGeoCache(cache,zMap);
}

function applyGeoCache(cache,zMap){
  let n=0;
  for(const[id,coords]of Object.entries(cache)){
    if(zMap[id]&&coords){zMap[id].lat=coords.lat;zMap[id].lng=coords.lng;n++;}
  }
  if(n>0){
    ZONES.forEach(z=>{circleMap[z.id]?.setLatLng?.([z.lat,z.lng]);});
    Object.values(hospitalMarkers).forEach(({marker,circle},id)=>{
      const z=ZONES.find(x=>x.id===id); if(!z) return;
      marker?.setLatLng([z.lat,z.lng]); circle?.setLatLng([z.lat,z.lng]);
    });
    render(currentHour);
  }
}

// ═══════════════════════════════════════════════
// NEXT 90 MINUTES PANEL
// ═══════════════════════════════════════════════
let next90Open=false;
document.getElementById('next90-btn')?.addEventListener('click',()=>{
  next90Open=!next90Open;
  document.getElementById('next90-btn').classList.toggle('active',next90Open);
  const panel=document.getElementById('next90-panel');
  if(next90Open){buildNext90();panel.style.display='block';}
  else panel.style.display='none';
});
window.closeNext90=function(){
  next90Open=false;
  document.getElementById('next90-btn')?.classList.remove('active');
  document.getElementById('next90-panel').style.display='none';
};

window.buildNext90 = buildNext90;
function buildNext90(){
  const list=document.getElementById('next90-list');
  if(!list) return;
  const now = Date.now();
  const POST_W = 45*60000;
  // Показваме всичко предстоящо, подредено по време. Едно събитие утре
  // не бива да скрива останалите — списъкът е за планиране, не само за днес.
  var sev = (window.__sevEvents || [])
    .filter(function(e){ return (e.e + POST_W) > now; })
    .sort(function(a,b){ return a.s - b.s; })
    .slice(0, 25);
  var liveCount = sev.filter(function(e){ return e.s < now + 24*3600000; }).length;
  var isAhead = liveCount === 0;
  if(!sev.length){
    if(!window.__sevLoaded){
      list.innerHTML='<div style="padding:14px;color:var(--muted);font-size:14px">⏳ Зарежда програмата…</div>';
      return;
    }
    list.innerHTML='<div style="padding:14px;color:var(--muted);font-size:14px;line-height:1.5">'
      + 'Няма предстоящи събития.<br>'
      + '<span style="font-size:12px;opacity:.8">Източници: ' + (window.__sevSrc || 'SEV') + '</span></div>';
    return;
  }
  const hm = d => new Date(d).toLocaleTimeString('bg',{hour:'2-digit',minute:'2-digit'});
  const PRE = 2*3600000, POST = 45*60000;
  let html = '';
  html += '<div style="padding:9px 11px;margin-bottom:8px;border-radius:9px;'
        + 'background:rgba(2,132,199,.10);border:1px solid rgba(2,132,199,.35);'
        + 'font-size:12px;color:var(--cyan);line-height:1.45">'
        + '📅 ' + sev.length + ' предстоящи'
        + (liveCount ? ' · ' + liveCount + ' в следващите 24ч' : '') + '</div>';
  let lastDay = '';
  sev.forEach(function(e, i){
    const d = new Date(e.s);
    const _t = new Date(), _tm = new Date(_t.getTime() + 86400000);
    const day = d.toDateString() === _t.toDateString()  ? 'ДНЕС'
              : d.toDateString() === _tm.toDateString() ? 'УТРЕ'
              : d.toLocaleDateString('bg', { day:'numeric', month:'long' }).toUpperCase();
    if(day !== lastDay){
      lastDay = day;
      html += '<div style="font-size:11px;font-weight:900;letter-spacing:.08em;color:var(--cyan);margin:10px 0 4px">— ' + day + ' —</div>';
    }
    const big = e.cap >= 8000, mid = e.cap >= 2500;
    const col = big ? '#f85149' : (mid ? '#d29922' : '#3fb950');
    const mins = Math.round((e.s - now)/60000);
    const when = mins < 0 ? 'тече' : (mins < 60 ? ('след ' + mins + ' мин') : ('след ' + Math.floor(mins/60) + 'ч ' + (mins%60) + 'м'));
    var isLiveNow = (e.s - 2*3600000) <= now && (e.e + POST_W) > now;
    html += '<div class="n90-item" data-idx="' + i + '"' + (isLiveNow ? ' data-live="1"' : '')
          + ' style="border-left:3px solid ' + (isLiveNow ? '#ef4444' : col)
          + ';padding:6px 9px;margin:3px 0;background:' + (isLiveNow ? 'rgba(239,68,68,.10)' : 'var(--surf)')
          + ';border-radius:7px">'
      + '<div style="font-weight:800;font-size:13.5px;line-height:1.3">🎫 ' + e.n + '</div>'
      + '<div class="n90-zone" style="font-size:11.5px;color:var(--muted);margin:2px 0">' + e.v + ' · ~' + (e.cap||0).toLocaleString('bg') + ' души · ' + when + '</div>'
      + '<div style="font-size:12px;font-weight:800;color:' + col + '">'
      +   '🚕 докарване ' + hm(e.s - PRE) + '–' + hm(e.s) + ' &nbsp;·&nbsp; вземане ' + hm(e.e) + '–' + hm(e.e + POST)
      + '</div></div>';
  });
  html += '<div style="font-size:10.5px;color:var(--muted);margin-top:8px;padding-top:6px;border-top:1px solid var(--border)">Театри, концерти, партита и фестивали'
        + (window.__sevSrc ? ' · ' + window.__sevSrc : '') + '. Транспортните пикове са в горната лента.</div>';
  list.innerHTML = html;
  // клик по ред → картата отива там
  list.querySelectorAll('.n90-item[data-idx]').forEach(function(row){
    row.style.cursor = 'pointer';
    row.addEventListener('click', function(){
      var e = sev[parseInt(row.dataset.idx, 10)];
      if(!e) return;
      try{ window.closeNext90 && window.closeNext90(); }catch(x){}
      document.body.classList.remove('list-view', 'full-list');
      document.body.removeAttribute('data-full');
      document.querySelectorAll('.dest-btn').forEach(function(b){ b.classList.remove('on'); });
      setTimeout(function(){ window.goToNextEvent(e); }, 160);
    });
  });
}

// ═══════════════════════════════════════════════
const map = L.map('map', {center:[42.698,23.322], zoom:13, zoomControl:true, attributionControl:false});
window.map = map;   // достъпна за модулите отдолу
// OSM стандарт: най-подробният свободен слой — еднопосочни стрелки,
// пешеходни зони, всички обекти. Нощем се обръща с филтър САМО върху
// плочките, за да останат маркерите и кръговете с истинските си цветове.
window.__TILE_DAY   = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png';
window.__TILE_NIGHT = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png';
window.__tileLayer = L.tileLayer(window.__TILE_DAY, { maxZoom:19 }).addTo(map);
document.getElementById('map').style.filter='brightness(0.85) saturate(0.6)';
// начален изглед: цяла София заедно с летището
setTimeout(function(){
  try{
    map.invalidateSize();
    var sofia = L.latLngBounds([[42.6300,23.2300],[42.7450,23.4300]]);
    var ap = ZONES.find(function(z){ return z.id==='airport'; });
    if(ap) sofia.extend([ap.lat, ap.lng]);
    map.fitBounds(sofia, { padding:[24,24] });
  }catch(e){}
}, 320);
setTimeout(()=>map.invalidateSize(), 300);
setTimeout(()=>map.invalidateSize(), 800);

const circleMap={}, hospitalMarkers={};

function makeHospitalIcon(score) {
  const bright = score>=2.0?'#ff2020':score>=1.3?'#ef4444':'#cc2222';
  const sz = score>=2.0?26:score>=1.3?22:18;
  const glow = score>=1.3?`drop-shadow(0 0 5px ${bright})`:'none';
  return L.divIcon({
    className:'',
    html:`<div style="width:${sz}px;height:${sz}px;position:relative;filter:${glow}">
      <div style="position:absolute;left:50%;top:20%;transform:translateX(-50%);width:30%;height:60%;background:${bright};border-radius:2px"></div>
      <div style="position:absolute;top:50%;left:15%;transform:translateY(-50%);width:70%;height:28%;background:${bright};border-radius:2px"></div>
    </div>`,
    iconSize:[sz,sz], iconAnchor:[sz/2,sz/2],
  });
}

function buildCircles() {
  ZONES.forEach(z => {
    if (z.type==='traffic') {
      const info=TRAFFIC_INFO[z.id];
      if(info){
        const m=L.marker([z.lat,z.lng],{icon:makeTrafficIcon(info,false),zIndexOffset:600}).addTo(map);
        m.on('click',()=>showZonePopup(z.id));
        trafficMarkers[z.id]=m; circleMap[z.id]=m;
      }
      return;
    }
    if (z.type==='karyk') {
      const c=L.circle([z.lat,z.lng],{radius:z.radius,fillOpacity:0,opacity:0,weight:0});
      c.on('click',()=>z.type==='airport'?showAirportSchedule():z.type==='transit'?showTransitPopup(z.id):showZonePopup(z.id)); c.addTo(map); circleMap[z.id]=c;
      return;
    }
    if (z.type==='hospital') {
      const hm=L.marker([z.lat,z.lng],{icon:makeHospitalIcon(BASE[z.id]||0.5),zIndexOffset:400}).addTo(map);
      hm.on('click',()=>showZonePopup(z.id));
      const hc=L.circle([z.lat,z.lng],{radius:z.radius,color:'#991b1b',fillColor:'#991b1b',fillOpacity:0.12,weight:1}).addTo(map);
      hc.on('click',()=>showZonePopup(z.id));
      hospitalMarkers[z.id]={marker:hm,circle:hc};
      circleMap[z.id]={setStyle:(o)=>hc.setStyle({fillColor:o.fillColor||'#991b1b',fillOpacity:o.fillOpacity||0.12,color:o.color||'#cc2222'}),_hm:hm,_hc:hc};
      return;
    }
    const c=L.circle([z.lat,z.lng],{radius:z.radius,...getScoreStyle(BASE[z.id]||0.3,z.type)});
    c.on('click',()=>z.type==='airport'?showAirportSchedule():z.type==='transit'?showTransitPopup(z.id):showZonePopup(z.id)); c.addTo(map); circleMap[z.id]=c;
  });
}

function getScoreStyle(score, type) {
  const c=demandColor(score,type);
  return {color:c.stroke, fillColor:c.fill, fillOpacity:c.fillAlpha, weight:1.5, opacity:0.85};
}

function updateCircles() {
  const {scores}=computeScores(currentHour); if(window.__applyLive)window.__applyLive(scores);
  ZONES.forEach(z => {
    const s=scores[z.id]||0;
    if (z.type==='traffic') {
      const info=TRAFFIC_INFO[z.id];
      const marker=trafficMarkers[z.id];
      if(marker&&info) marker.setIcon(makeTrafficIcon(info,s>=1.5));
      return;
    }
    if (z.type==='hospital') {
      const cm=circleMap[z.id];
      if(cm?._hm) cm._hm.setIcon(makeHospitalIcon(s));
      cm?.setStyle(getScoreStyle(s,z.type));
      return;
    }
    if (z.type==='karyk') {
      if (karykMode) {
        const ks=computeKarykScore(z.id,scores);
        const kc=karykColor(ks);
        circleMap[z.id]?.setStyle({color:kc.stroke,fillColor:kc.fill,fillOpacity:ks>=1?0.6:0.1,weight:2,opacity:ks>=1?0.9:0.2});
      } else {
        circleMap[z.id]?.setStyle({fillOpacity:0,opacity:0,weight:0});
      }
      return;
    }
    if (karykMode) {
      const ks=computeKarykScore(z.id,scores);
      const kc=karykColor(ks);
      circleMap[z.id]?.setStyle({color:kc.stroke,fillColor:kc.fill,fillOpacity:Math.max(0.08,0.1+ks*0.08),weight:ks>=3?2:1,opacity:ks>=2?0.8:0.3});
      return;
    }
    circleMap[z.id]?.setStyle(getScoreStyle(s,z.type));
  });
}


// (дублираната bus система е премахната — виж BUS SCHEDULE по-долу)
function showTransitPopup(zid){
  const z = ZONES.find(x=>x.id===zid);
  if(!z) return;

  const fmt = (h,m) => String(h).padStart(2,'0')+':'+String(m).padStart(2,'0');

  let html = '<div style="font-size:14px;max-height:60vh;overflow-y:auto">';
  html += `<div style="font-weight:800;font-size:15px;margin-bottom:10px;color:var(--cyan)">${z.icon||'🚌'} ${z.name}</div>`;

  // Plovdiv buses arriving at Central Autogara (cab_north)
  if(zid === 'cab_north'){
    const arrivals = getSofiaArrivals(12);
    if(arrivals.length){
      html += '<div style="font-size:12px;font-weight:800;color:var(--muted);letter-spacing:.6px;margin-bottom:8px">🚌 ПРИСТИГАЩИ НА ЦЕНТРАЛНА АВТОГАРА</div>';
      arrivals.forEach(b=>{
        const untilArr = b.arrMin - b.nowMin; // минути до пристигане
        const isSoon = untilArr>=-5 && untilArr<=40;
        const bg = isSoon?'rgba(239,68,68,.1)':'transparent';
        const col = untilArr<=0?'var(--muted)':untilArr<=40?'#ef4444':untilArr<=90?'var(--amber)':'var(--muted)';
        const label = untilArr<=0?`пристигнал ~${b.arrTime}`:
                      untilArr<=90?`~${b.arrTime} · след ${untilArr} мин`:
                      `~${b.arrTime}`;
        const origin = b.route.name.replace(' → София','');
        html += `<div style="padding:6px 8px;border-radius:7px;background:${bg};margin-bottom:3px;display:flex;justify-content:space-between;gap:8px">
          <span style="font-weight:800;color:var(--text)">${origin} <span style="font-weight:400;color:var(--muted);font-size:11px">(${b.dep}${b.route.approx?' ≈':''})</span></span>
          <span style="font-size:12px;color:${col};text-align:right;white-space:nowrap">${label}</span>
        </div>`;
      });
    } else {
      html += '<div style="color:var(--muted);padding:8px">Няма пристигащи в следващите часове / зареждане…</div>';
    }
    html += '<div style="font-size:11px;color:var(--muted);margin-top:8px;padding-top:6px;border-top:1px solid var(--border)">≈ разписание по модел на превозвача (Пловдив — точно). Сортирано по час на пристигане.</div>';
  }

  // Expo Center bus stop
  if(zid === 'iec' || zid === 'expo2000'){
    // Автобуси по Тракия, минаващи през Expo/Цариградско, по route stops offset
    const data = busSchedule;
    const now = new Date();
    const nowMin = now.getHours()*60 + now.getMinutes();
    const rows = [];
    for(const route of (data?.routes||[])){
      const expo = (route.stops||[]).find(s=>s.name.includes('Expo'));
      if(!expo || !route.to || !route.to.includes('Централна автогара София')) continue;
      for(const dep of route.departures){
        const [h,m] = dep.split(':').map(Number);
        const atExpo = h*60+m+(expo.offset_min||0);
        let delta = atExpo - nowMin;
        if(delta < -10) continue;
        if(delta > 240) continue;
        rows.push({route, dep, atExpo, delta});
      }
    }
    rows.sort((a,b)=>a.atExpo-b.atExpo);
    if(rows.length){
      html += '<div style="font-size:12px;font-weight:800;color:var(--muted);letter-spacing:.6px;margin-bottom:8px">🚌 Минаващи през Expo/Цариградско</div>';
      rows.slice(0,6).forEach(b=>{
        const t = `${String(Math.floor((b.atExpo%1440)/60)).padStart(2,'0')}:${String(b.atExpo%60).padStart(2,'0')}`;
        const origin = (b.route.name||'').replace(' → София','');
        const col = b.delta<40?'#ef4444':'var(--amber)';
        html += `<div style="padding:6px 8px;border-radius:7px;margin-bottom:3px;display:flex;justify-content:space-between">
          <span>${origin} <span style="color:var(--muted);font-size:11px">${b.dep}${b.route.approx?' ≈':''}</span></span>
          <span style="font-weight:800;color:${col}">~${t}</span>
        </div>`;
      });
    }
  }

  // Generic transit info
  if(!['cab_north','iec','expo2000'].includes(zid)){
    html += '<div style="color:var(--muted);padding:8px 0">Транспортен хъб.</div>';
  }

  html += '</div>';

  L.popup({maxWidth:Math.min(340,window.innerWidth-30), className:'transit-popup'})
    .setLatLng([z.lat, z.lng])
    .setContent(html)
    .openOn(map);
}

// ═══ AIRPORT SCHEDULE POPUP ═══
window.showAirportSchedule = showAirportSchedule;   // вика се от inline onclick → трябва да е глобална
// ------ Waze: отваря ПРИЛОЖЕНИЕТО, не уеб страницата ------
/* FT-WAZE-FIX — виж коментара в patch_waze_fix.py */
window.isStandalonePWA = function(){
  try{
    return (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches)
        || window.navigator.standalone === true
        || document.referrer.indexOf('android-app://') === 0;
  }catch(e){ return false; }
};

window.wazeUrl = function(name, lat, lng){
  var hasLL = isFinite(lat) && isFinite(lng);
  return hasLL
    ? 'https://www.waze.com/ul?ll=' + lat + ',' + lng + '&navigate=yes&zoom=17'
    : 'https://www.waze.com/ul?q=' + encodeURIComponent(name || '') + '&navigate=yes';
};

window.openWaze = function(name, lat, lng){
  var hasLL = isFinite(lat) && isFinite(lng);
  var q   = encodeURIComponent(name || '');
  var web = window.wazeUrl(name, lat, lng);
  if (window.isStandalonePWA()) { openExternal(web); return; }
  var app = hasLL ? 'waze://?ll=' + lat + ',' + lng + '&navigate=yes'
                  : 'waze://?q=' + q + '&navigate=yes';
  openApp(app, web);
};

window.openGoogleMaps = function(name, lat, lng){
  var hasLL = isFinite(lat) && isFinite(lng);
  if (window.isStandalonePWA()) {
    openExternal(hasLL
      ? 'https://www.google.com/maps/dir/?api=1&destination=' + lat + ',' + lng + '&travelmode=driving'
      : 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(name || ''));
    return;
  }
  var app = hasLL ? 'geo:' + lat + ',' + lng + '?q=' + lat + ',' + lng
                  : 'geo:0,0?q=' + encodeURIComponent(name || '');
  var web = hasLL
    ? 'https://www.google.com/maps/dir/?api=1&destination=' + lat + ',' + lng + '&travelmode=driving'
    : 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(name || '');
  openApp(app, web);
};

// Пробва схемата на приложението; ако нищо не се отвори за 1.2 сек,
// пада към уеб адреса. Работи и в браузър, и в инсталирано PWA.
function openApp(appUrl, webUrl){
  var t0 = Date.now(), fired = false;
  function fallback(){
    if(fired) return;
    fired = true;
    if(Date.now() - t0 < 1600 && !document.hidden) openExternal(webUrl);
  }
  var timer = setTimeout(fallback, 1200);
  document.addEventListener('visibilitychange', function once(){
    if(document.hidden){ fired = true; clearTimeout(timer); }
    document.removeEventListener('visibilitychange', once);
  });
  try{
    var f = document.createElement('iframe');
    f.style.display = 'none';
    f.src = appUrl;
    document.body.appendChild(f);
    setTimeout(function(){ try{ f.remove(); }catch(e){} }, 1500);
  }catch(e){
    try{ location.href = appUrl; }catch(e2){ fallback(); }
  }
}
window.openApp = openApp;

// В инсталирано приложение (standalone) схемата intent:// се блокира от
// WebView-то с ERR_UNKNOWN_URL_SCHEME. Обикновен https линк в нов таб
// работи навсякъде — Android сам предлага съответното приложение.
function openExternal(url){
  try{
    var w = window.open(url, '_blank', 'noopener');
    if(w) return;
  }catch(e){}
  // резерва: временна връзка с истински клик
  try{
    var a = document.createElement('a');
    a.href = url; a.target = '_blank'; a.rel = 'noopener';
    document.body.appendChild(a); a.click();
    setTimeout(function(){ a.remove(); }, 300);
    return;
  }catch(e){}
  location.href = url;
}
window.openExternal = openExternal;


// Час и отместване за София (лятно/зимно), вместо твърдо UTC+3
function sofH(d){ return +new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Sofia',hour:'2-digit',hourCycle:'h23'}).format(d); }
function sofOffMs(ts){ var d=new Date(ts); return ((sofH(d)-d.getUTCHours()+24)%24)*3600000; }

function showAirportSchedule() {
  const now = new Date();
  const nowMin = sofH(now)*60 + now.getUTCMinutes();

  const fmt = (h,m) => String(h).padStart(2,'0')+':'+String(m).padStart(2,'0');
  const flag = f => f.nonSchengen ? '🛂' : '🇪🇺';
  const SRC = { live:['✈️','живо','#16a34a'], radar:['📡','радар','#0369a1'], 'radar+':['📡','радар','#0369a1'],
                weekly:['📅','разписание','#b45309'], cache:['🗄','кеш','#6b7280'] };
  const srcBadge = f => { const s = SRC[f.src] || SRC.live;
    return `<span style="font-size:8.5px;font-weight:800;color:${s[2]};border:1px solid ${s[2]};border-radius:4px;padding:0 3px;margin-right:3px">${s[0]} ${s[1]}</span>`; };

  // Всички полети по абсолютно време (кешът носи датата — никакви среднощни трикове)
  const nowTs = Date.now();
  const all = [...flightDetails]
    .filter(f=>f.exitFromTs)
    .sort((a,b)=>a.exitFromTs-b.exitFromTs);

  // Крие излезли преди >2ч; класифицира останалите
  const visible = [];
  all.forEach(f=>{
    // ПРИКЛЮЧИЛ: минал е повече от час след края на прозореца → само „???"
    if(f.exitToTs < nowTs - 60*60000) return;
    const graceTs = f.exitToTs + 25*60000;   // пасажерите се точат и след прозореца
    f._state = (nowTs >= f.exitFromTs && nowTs <= graceTs) ? 'now'      // ТОЧНИЯТ диапазон → пулсира
             : (f.exitToTs < nowTs)                        ? 'fading'   // вероятно още има → червено
             :                                               'future';
    visible.push(f);
  });

  let html='<div style="font-size:14px">';
  (function(){
    var az = (window.ZONES||[]).find(function(z){ return z.id==='airport'; });
    if(!az) return;
    var wn = String(az.wazeName||az.name).replace(/'/g, "\\'");
    var nn = String(az.name).replace(/'/g, "\\'");
    html += '<div style="display:flex;gap:6px;margin-bottom:10px">'
      + '<button onclick="openWaze(\''+wn+'\','+az.lat+','+az.lng+')" '
      + 'style="flex:1;padding:9px;border-radius:10px;border:1px solid var(--glass-edge);'
      + 'background:var(--glass);color:var(--text);font:700 12.5px system-ui;cursor:pointer">🚗 Waze</button>'
      + '<button onclick="openGoogleMaps(\''+nn+'\','+az.lat+','+az.lng+')" '
      + 'style="flex:1;padding:9px;border-radius:10px;border:1px solid var(--glass-edge);'
      + 'background:var(--glass);color:var(--text);font:700 12.5px system-ui;cursor:pointer">📍 Google</button>'
      + '</div>';
  })();

  const nowCount = visible.filter(f=>f._state==='now').length;
  if(nowCount){
  } else {
    const next = visible.find(f=>f._state==='future');
    if(next){
      html+=`<div style="background:rgba(2,132,199,.1);border:1px solid var(--cyan);border-radius:8px;padding:6px 10px;margin-bottom:8px;font-size:13px;color:var(--cyan)"><b style="color:inherit">Следващ: ${fmt(next.exitFromH,next.exitFromM)}</b> · ${next.fn} от ${(next.depAirport||'').slice(0,18)} ${flag(next)}</div>`;
    } else if(visible.length===0){
      if(airportStatus==='fallback'){
        html+='<div style="color:#f59e0b;padding:10px 0;text-align:center;font-size:12px">⚠️ Няма живи полетни данни — прогнозен режим</div>';
      } else {
        if(flightDetails.length){
          var newest = Math.max.apply(null, flightDetails.map(function(x){ return x.exitToTs || 0; }));
          var agoMin = Math.round((Date.now() - newest) / 60000);
          html+='<div style="color:#f59e0b;padding:14px 10px;text-align:center;font-size:12.5px;line-height:1.6">'
              + '⚠️ Данните са остарели — последният полет е бил преди '
              + (agoMin > 90 ? Math.round(agoMin/60) + ' часа' : agoMin + ' мин') + '.<br>'
              + '<span style="opacity:.8">Затвори и отвори панела за опресняване.</span></div>';
        } else {
          html+='<div style="color:var(--muted);padding:16px 0;text-align:center">Няма полетни данни</div>';
        }
      }
    }
  }

  // Скролируем списък: терминали → часове → полети
  // ═ Терминал табове (изборът се помни) ═
  let flTerm = 'all';
  try{ flTerm = localStorage.getItem('bak_fl_term') || 'all'; }catch(e){}
  if(flTerm!=='all' && !visible.some(f=>f.term===flTerm)) flTerm='all';
  window.__setFlTerm = t => { try{ localStorage.setItem('bak_fl_term', t); }catch(e){} showAirportSchedule(); };
  const cnt = t => visible.filter(f=>f.term===t).length;
  const tabs = [['all','Всички',visible.length],['2','Т2',cnt('2')],['1','Т1',cnt('1')]];
  html+='<div style="display:flex;gap:6px;margin-bottom:8px">';
  tabs.forEach(([id,label,n])=>{
    const on = flTerm===id;
    html+=`<button onclick="window.__setFlTerm('${id}')" style="flex:1;padding:7px 4px;border-radius:9px;font-weight:900;font-size:13px;cursor:pointer;border:1px solid ${on?'var(--cyan)':'var(--border)'};background:${on?'rgba(2,132,199,.18)':'transparent'};color:${on?'var(--cyan)':'var(--muted)'}">${label} <span style="font-weight:700;font-size:11px">${n}</span></button>`;
  });
  html+='</div>';

  const shownList = flTerm==='all' ? visible : visible.filter(f=>f.term===flTerm);
  const nowCnt = shownList.filter(f=>f._state==='now').length;
  try{ window.__airportExiting = visible.filter(f=>f._state==='now').length; }catch(e){}
  html+='<div style="display:flex;align-items:center;gap:8px;padding:8px 10px;margin-bottom:8px;border-radius:10px;'
    +'background:'+(nowCnt?'rgba(239,68,68,.18)':'rgba(255,255,255,.04)')+';'
    +'border:1px solid '+(nowCnt?'#ef4444':'var(--border)')+'">'
    +'<span style="font-size:20px">🔴</span>'
    +'<span style="font-weight:900;font-size:16px;color:'+(nowCnt?'#ef4444':'var(--muted)')+'">'
    +(nowCnt?('Сега излизат: '+nowCnt+' полет'+(nowCnt===1?'':'а')):'Няма излизащи в момента')
    +'</span></div>';
  html+='<div id="fl-scroll" style="max-height:48vh;overflow-y:auto;-webkit-overflow-scrolling:touch;padding-right:2px">';
  let anchorSet = false;
  {
    const grp = shownList;
    let lastHour = -1, lastDay = null;
    const _today = Math.floor((Date.now()+sofOffMs(Date.now()))/86400000);
    grp.forEach(f=>{
      const _day = Math.floor((f.exitFromTs+sofOffMs(f.exitFromTs))/86400000);
      if(_day !== lastDay){
        if(lastDay !== null || _day !== _today){
          const _lbl = _day===_today ? 'ДНЕС' : _day===_today+1 ? 'УТРЕ' : new Date(f.exitFromTs).toLocaleDateString('bg',{day:'numeric',month:'short'});
          html+=`<div style="font-size:12px;font-weight:900;color:var(--cyan);margin:12px 0 4px;padding:4px 8px;border-top:2px solid var(--cyan);letter-spacing:.5px">${_lbl}</div>`;
        }
        lastDay = _day; lastHour = -1;
      }
      if(f.exitFromH !== lastHour){
        lastHour = f.exitFromH;
        html+=`<div style="font-size:11px;font-weight:800;color:var(--muted);margin:7px 0 3px;padding-left:4px">— ${String(lastHour).padStart(2,'0')}:00 —</div>`;
      }
      const isNow    = f._state==='now';      // точният диапазон — ПУЛСИРА
      const isFading = f._state==='fading';   // вероятно още има пътници — ЧЕРВЕНО
      const bg  = isNow ? 'rgba(239,68,68,.16)' : isFading ? 'rgba(239,68,68,.06)' : 'transparent';
      const brd = isNow ? '1px solid #ef4444' : isFading ? '1px solid rgba(239,68,68,.45)' : '1px solid transparent';
      const col = isNow ? '#ef4444' : isFading ? '#dc2626' : 'var(--amber)';
      const op  = isFading ? 'opacity:.88;' : '';
      const isDone = false;
      const anchor = (!anchorSet && (isNow || f._state==='future')) ? (anchorSet=true, ' id="fl-now-anchor"') : '';
      html+=`<div${anchor}${isNow?' data-now="1"':(isFading?' data-fading="1"':'')} style="display:grid;grid-template-columns:minmax(46px,max-content) minmax(0,1fr) auto;align-items:center;gap:9px;padding:4px 7px;border-radius:7px;background:${bg};border:${brd};margin-bottom:1px;${op}${f.src==='weekly'?'border-left:3px dashed #b45309;':(f.src==='radar'||f.src==='radar+')?'border-left:3px solid #0369a1;':''}">
        <span style="display:flex;flex-direction:column;line-height:1.05">
          <b style="font-size:11.5px;color:var(--text);white-space:nowrap">${f.fn}</b>
          <span style="font-size:9px;font-weight:800;color:var(--cyan);opacity:.85">Т${f.term}${f.termGuess?'?':''}</span>
        </span>
        <span style="min-width:0;overflow:hidden">
          <span class="fl-city" style="display:block;font-size:12.5px;font-weight:700;color:var(--text);white-space:normal;overflow-wrap:anywhere;line-height:1.15">${(f.depAirport||'').slice(0,24)}<span style="font-size:9.5px;opacity:.9">${(f.schedH===f.landH&&f.schedM===f.landM)?'':' '+fmt(f.schedH,f.schedM)}${
            f.delay >= 5  ? `<b style="color:#dc2626">+${f.delay}′</b>` :
            f.delay <= -5 ? `<b style="color:#16a34a">${f.delay}′</b>` : ''
          }</span></span>
          <span style="display:block;font-size:10px;color:var(--muted);opacity:.85;white-space:nowrap;line-height:1.2">${srcBadge(f)}🛬 ${fmt(f.landH,f.landM)}${
            /arriv/i.test(f.statusRaw||'')   ? ' <span style="color:#16a34a">кацна</span>' :
            /approach|en.?route/i.test(f.statusRaw||'') ? ((f.landTs && f.landTs < Date.now()-15*60000) ? ' <span style="color:#16a34a;opacity:.75">~кацна</span>' : ' <span style="color:#0369a1">каца</span>') : ''
          }</span>
        </span>
        <span class="fl-right" style="display:flex;flex-direction:column;align-items:flex-end;gap:1px;white-space:nowrap">
          <span style="font-weight:800;font-size:11.5px;color:${col}">${fmt(f.exitFromH,f.exitFromM)}–${fmt(f.exitToH,f.exitToM)}</span>
          <span style="display:flex;align-items:center;gap:4px">
          <span style="font-size:11px">${flag(f)}</span>
          ${isNow?'<span style="font-size:9.5px;font-weight:900;color:#ef4444">ИЗЛИЗА</span>':''}
          ${isFading?'<span style="font-size:10px;font-weight:800;color:#dc2626" title="Прозорецът мина, но е възможно още да излизат">???</span>':''}
          </span>
        </span>
      </div>`;
    });
    if(!grp.length) html+='<div style="color:var(--muted);text-align:center;padding:14px 0;font-size:13px">Няма полети за този терминал</div>';
  }
  // легендата е ВЪТРЕ в скрола, за да не се наслагва върху редовете
  html+='<div style="font-size:10.5px;color:var(--muted);margin-top:10px;padding-top:7px;border-top:1px solid var(--border);line-height:1.5">🇪🇺 Шенген +5–15 мин · 🛂 Извън +10–30 мин · 🔴 излизат сега · бледите още се точат<br>✈️ живо · 📡 радар · 📅 разписание · 🗄 кеш</div>';
  (function(){
    var late = flightDetails.filter(function(x){ return (x.delay||0) >= 15 && x.exitToTs > Date.now(); });
    if(late.length){
      var worst = late.slice().sort(function(a,b){ return b.delay - a.delay; })[0];
      html = `<div style="background:rgba(220,38,38,.10);border:1px solid rgba(220,38,38,.45);border-radius:10px;padding:7px 10px;margin-bottom:8px;font-size:12.5px;font-weight:700;color:#dc2626">
        ⏱ ${late.length} ${late.length===1?'полет закъснява':'полета закъсняват'} · най-много ${worst.fn} с +${worst.delay} мин</div>` + html;
    }
  })();
  html+=`<div style="font-size:10.5px;color:var(--muted);margin-top:5px;line-height:1.45">Източник: ${window.__flightSource||'AeroDataBox'} · ${flightDetails.length} пристигания · обновено ${new Date().toLocaleTimeString('bg',{hour:'2-digit',minute:'2-digit'})}</div>`;
  html+='</div>';
  html+='</div>';

  // Самостоятелен прозорец, НЕ Leaflet попъп: попъпът се закача за маркера
  // и когато летището е горе на екрана, съдържанието се реже извън картата.
  var modal = document.getElementById('airport-modal');
  if(!modal){
    modal = document.createElement('div');
    modal.id = 'airport-modal';
    modal.innerHTML = '<div id="airport-modal-box">'
      + '<div id="airport-modal-head"><span>✈️ Излизане на пасажери — СОФ</span>'
      + '<button id="airport-modal-x" aria-label="Затвори">✕</button></div>'
      + '<div id="airport-modal-body"></div></div>';
    document.body.appendChild(modal);
    modal.addEventListener('click', function(e){ if(e.target === modal) closeAirportModal(); });
    modal.querySelector('#airport-modal-x').addEventListener('click', closeAirportModal);
  }
  modal.querySelector('#airport-modal-body').innerHTML = html;
  modal.style.display = 'flex';
  setTimeout(function(){
    var box = document.getElementById('fl-scroll'), el = document.getElementById('fl-now-anchor');
    if(box && el) box.scrollTop = Math.max(0, el.offsetTop - box.offsetTop - 34);
  }, 60);
}

function closeAirportModal(){
  var m = document.getElementById('airport-modal');
  if(m) m.style.display = 'none';
}
window.closeAirportModal = closeAirportModal;
document.addEventListener('keydown', function(e){
  if(e.key === 'Escape') closeAirportModal();
});

window.showZonePopup = showZonePopup;
function showZonePopup(zid) {
  const z=ZONES.find(x=>x.id===zid); if(!z) return;
  const {scores,activeEvents}=computeScores(currentHour); if(window.__applyLive)window.__applyLive(scores);
  const s=scores[zid]||0;
  const isTraffic=z.type==='traffic';
  const ti=TRAFFIC_INFO[zid];
  let c, label, evHtml;
  if (karykMode&&!isTraffic) {
    const ks=computeKarykScore(zid,scores);
    c=karykColor(ks); label=`К:${ks.toFixed(1)} ${c.label}`;
  } else {
    c=demandColor(s,z.type); label=c.label;
  }
  if (isTraffic&&ti) {
    const active=s>=1.5;
    const sc=active?'#ef4444':'#22c55e';
    evHtml=`<div style="background:${active?'#1a0808':'#081a0d'};border:1px solid ${sc};border-radius:5px;padding:5px 8px;margin-bottom:5px;color:${sc};font-size:15px;font-weight:600">${active?'🔴 ЗАДРЪСТЕНО СЕГА':'🟢 В МОМЕНТА СВОБОДНО'}</div>
      <div style="font-size:15px;color:#a855f7;margin-bottom:3px">🚦 ${ti.jamDir}</div>
      <div style="font-size:15px;color:#00e5ff;margin-bottom:5px">✅ Свободно: ${ti.freeDir}</div>
      ${active?`<div style="background:#1a0a2e;border:1px solid #a855f7;border-radius:5px;padding:5px 8px;font-size:15px;color:#d08dff;margin-bottom:4px">💡 Карай ${ti.freeArrow} обратно — стигаш по-бързо!</div>`:''}
      <div style="font-size:14px;color:#4a6080">⏰ Пик: ${ti.time}</div>`;
  } else {
    const evs=(activeEvents[zid]||[]).slice(0,3);
    evHtml=evs.length?evs.map(e=>`<div>• ${e.name}</div>`).join(''):'<div style="color:#4a6080">Базово търсене</div>';
  }
  const pct=Math.min(100,(s/4.5)*100);
  L.popup({maxWidth:240}).setLatLng([z.lat,z.lng]).setContent(`
    <div style="font-family:'Share Tech Mono',monospace;font-size:16px;color:#00e5ff;margin-bottom:5px">${z.icon} ${z.name}</div>
    <div style="font-size:18px;font-weight:bold;color:${c.fill};margin-bottom:4px">${s.toFixed(1)} <span style="font-size:15px">${label}</span></div>
    <div style="height:4px;background:#182d47;border-radius:2px;margin:5px 0"><div style="width:${pct}%;height:100%;background:${c.fill};border-radius:2px"></div></div>
    <div style="font-size:15px;color:#c8daf0;margin:6px 0">${evHtml}</div>
    ${!isTraffic?`<button onclick="startNav('${zid}')" style="width:100%;background:#00e5ff;color:#000;border:none;border-radius:4px;padding:5px;font-size:15px;cursor:pointer;margin-top:4px">🧭 Навигирай</button>
    <div style="display:flex;gap:5px;margin-top:5px">
      <a href="#" onclick="event.preventDefault();openWaze('${(z.wazeName||z.name).replace(/'/g,"\\'")}',${z.lat},${z.lng});return false;"
         style="flex:1;text-align:center;font-size:14px;color:#00e5ff;padding:4px;background:#0d1929;border:1px solid #182d47;border-radius:4px;text-decoration:none">🚗 Waze</a>
      <a href="#" onclick="event.preventDefault();openGoogleMaps('${(z.name||'').replace(/'/g,"\\'")}',${z.lat},${z.lng});return false;"
         style="flex:1;text-align:center;font-size:14px;color:#4a6080;padding:4px;background:#0d1929;border:1px solid #182d47;border-radius:4px;text-decoration:none">📍 Google</a>
    </div>`:''}
  `).openOn(map);
}
window.startNav=function(zid){
  const z=ZONES.find(x=>x.id===zid); if(!z) return;
  navTarget=z; map.closePopup();
  openWaze(z.wazeName||z.name, z.lat, z.lng);
};

// ═══════════════════════════════════════════════
// SPARKLINE
// ═══════════════════════════════════════════════
const canvas=document.getElementById('demand-canvas');
const ctx=canvas.getContext('2d');
const MIN_H=0, MAX_H=24, STEPS=96;

function buildCurve() {
  demandCurve=[];
  for(let i=0;i<=STEPS;i++) demandCurve.push(totalDemand(MIN_H+(i/STEPS)*(MAX_H-MIN_H)));
}

function drawSparkline(h) {
  const dpr=window.devicePixelRatio||1;
  const W=Math.max(canvas.offsetWidth,canvas.parentElement?.offsetWidth||300);
  const H=40;
  canvas.width=W*dpr; canvas.height=H*dpr; ctx.scale(dpr,dpr);
  if(!demandCurve.length) return;
  const maxD=Math.max(...demandCurve), minD=Math.min(...demandCurve)*0.85;
  const xOf=i=>(i/STEPS)*W;
  const yOf=v=>H-3-((v-minD)/(maxD-minD))*(H-8);
  // Dead zone shade
  const x20=((20-MIN_H)/(MAX_H-MIN_H))*W;
  const x21=((21-MIN_H)/(MAX_H-MIN_H))*W;
  ctx.fillStyle='rgba(239,68,68,0.08)'; ctx.fillRect(x20,0,x21-x20,H);
  // Полетни ленти за ЦЕЛИЯ ден — интензитет по брой рейсове, неон на пиковете
  if(flightHours && flightHours.length){
    const fmax = Math.max(...flightHours);
    if(fmax > 0){
      const peakCut = fmax * 0.72;
      for(let fh = 0; fh < 24; fh++){
        const live = flightHours[fh];
        const est  = (window.__flightBase && window.__flightBase[fh]) || 0;
        const c    = live || est;
        if(!c) continue;
        const isLive = !!live;
        const x1 = ((fh     - MIN_H)/(MAX_H-MIN_H))*W;
        const x2 = ((fh + 1 - MIN_H)/(MAX_H-MIN_H))*W;
        if(x2 <= 0 || x1 >= W) continue;
        const xa = Math.max(0,x1), xb = Math.min(W,x2);
        const isPeak = isLive && c >= peakCut;
        ctx.save();
        if(!isLive){                       // прогнозен час — бледо, без неон
          ctx.fillStyle = 'rgba(239,68,68,' + (0.05 + 0.07*(c/fmax)).toFixed(3) + ')';
          ctx.fillRect(xa, 0, xb-xa, H);
          ctx.restore();
          continue;
        }
        if(isPeak){
          ctx.shadowColor = 'rgba(255,64,64,0.95)';
          ctx.shadowBlur  = 12;
          ctx.fillStyle   = 'rgba(255,72,72,0.42)';
        } else {
          ctx.fillStyle   = 'rgba(239,68,68,' + (0.10 + 0.22*(c/fmax)).toFixed(3) + ')';
        }
        ctx.fillRect(xa, 0, xb-xa, H);
        if(isPeak){                       // ярък неонов ръб отгоре
          ctx.shadowBlur = 16;
          ctx.fillStyle  = 'rgba(255,110,110,0.95)';
          ctx.fillRect(xa, 0, xb-xa, 2.5);
        }
        ctx.restore();
      }
    }
  }
  // Fill
  const grad=ctx.createLinearGradient(0,0,0,H);
  grad.addColorStop(0,'rgba(239,68,68,0.28)');
  grad.addColorStop(0.5,'rgba(245,158,11,0.14)');
  grad.addColorStop(1,'rgba(34,197,94,0.02)');
  ctx.beginPath(); ctx.moveTo(xOf(0),yOf(demandCurve[0]));
  for(let i=1;i<=STEPS;i++) ctx.lineTo(xOf(i),yOf(demandCurve[i]));
  ctx.lineTo(W,H); ctx.lineTo(0,H); ctx.closePath();
  ctx.fillStyle=grad; ctx.fill();
  ctx.beginPath(); ctx.moveTo(xOf(0),yOf(demandCurve[0]));
  for(let i=1;i<=STEPS;i++) ctx.lineTo(xOf(i),yOf(demandCurve[i]));
  ctx.strokeStyle='#f59e0b99'; ctx.lineWidth=1.5; ctx.stroke();
  // Cursor
  const cx=((h-MIN_H)/(MAX_H-MIN_H))*W;
  ctx.beginPath(); ctx.moveTo(cx,0); ctx.lineTo(cx,H);
  ctx.strokeStyle='#00e5ff'; ctx.lineWidth=1.5; ctx.setLineDash([3,3]); ctx.stroke(); ctx.setLineDash([]);
  const ci=Math.round(((h-MIN_H)/(MAX_H-MIN_H))*STEPS);
  ctx.beginPath(); ctx.arc(cx,yOf(demandCurve[Math.min(ci,STEPS)]),4,0,Math.PI*2);
  ctx.fillStyle='#00e5ff'; ctx.fill();
}

// ═══════════════════════════════════════════════
// RENDER
// ═══════════════════════════════════════════════
function render(hour) {
  const {scores,activeEvents}=computeScores(hour); if(window.__applyLive)window.__applyLive(scores);
  const dead=hour>=19.8&&hour<=21.2;
  document.getElementById('tl-dead').style.display=dead?'inline':'none';
  updateCircles();
  drawSparkline(hour);
  // Sidebar
  const sorted=Object.entries(scores).sort((a,b)=>b[1]-a[1]);
  const top=sorted[0];
  const tz=ZONES.find(z=>z.id===top[0]);
  if(dead){
    document.getElementById('tl-hint').textContent='— мъртва зона, почини';
    window.__topRot = null;
  } else {
    // Топ винаги отразява текущия момент, а не позицията на плъзгача
    var nowH = new Date().getHours() + new Date().getMinutes()/60;
    var liveScores = (Math.abs(nowH - hour) > 0.5)
      ? computeScores(Math.round(nowH*2)/2).scores : scores;
    var sortedLive = Object.entries(liveScores).sort((a,b)=>b[1]-a[1]);
    window.__topRot = sortedLive
      .filter(function(e){
        var zz = ZONES.find(function(x){ return x.id === e[0]; });
        if(!zz) return true;
        // болниците и задръстванията не са източник на клиенти
        return zz.type !== 'hospital' && zz.type !== 'traffic';
      })
      .slice(0,3).map(function(e){
      var zz=ZONES.find(x=>x.id===e[0]);
      var tag = zz && zz.type==='airport' ? ' ✈ пик'
              : zz && zz.type==='transit' ? ' 🚉 пик' : '';
      return 'Топ: '+(zz?.icon||'')+' '+(zz?.name||e[0]).split('(')[0].trim()+' ('+e[1].toFixed(1)+')'+tag;
    });
    var el=document.getElementById('tl-hint');
    el.textContent = window.__topRot[(window.__topIdx||0) % window.__topRot.length];
  }
  const zList=document.getElementById('zone-list');
  if (zList && !karykMode) {
    zList.innerHTML=sorted
      .filter(([zid])=>{ const z=ZONES.find(x=>x.id===zid);
        // задръстванията са пътна обстановка, не източник на клиенти
        return z && z.type!=='karyk' && z.type!=='traffic'; })
      .map(([zid,score])=>{
        const z=ZONES.find(x=>x.id===zid); if(!z) return '';
        const c=demandColor(score,z.type);
        const sub=(activeEvents[zid]||[])[0]?.name||'';
        return `<div class="zone-item" onclick="(function(){document.body.classList.remove('full-list');document.body.removeAttribute('data-full');document.querySelectorAll('.dest-btn').forEach(function(b){b.classList.remove('on')});if(document.body.classList.contains('list-view'))toggleMapView();setTimeout(()=>{window.__focusZone(${z.lat},${z.lng},'${zid}'==='airport'?14:15);'${zid}'==='airport'?showAirportSchedule():showZonePopup('${zid}');},150);})()">
          <div class="zone-dot" style="background:${c.fill}"></div>
          <div style="flex:1;min-width:0">
            <div class="zone-name">${z.icon} ${z.name}</div>
            ${sub?`<div class="zone-sub">${sub}</div>`:''}
          </div>
          <div style="text-align:right">
            <div class="zone-score" style="color:${c.fill};font-size:16px;font-weight:800">${score.toFixed(1)}</div>
            <div style="font-size:11px;color:${c.fill}">${c.label}</div>
          </div>
        </div>`;
      }).join('');
  }
  const kList=document.getElementById('karyk-list');
  if (kList && karykMode) {
    const ranked=ZONES
      .filter(z=>z.type!=='hospital')
      .map(z=>({z,ks:computeKarykScore(z.id,scores),ev:(activeEvents[z.id]||[])[0]?.name||''}))
      .filter(({ks})=>ks>=1.0)
      .sort((a,b)=>b.ks-a.ks).slice(0,20);
    kList.innerHTML=ranked.map(({z,ks,ev},i)=>{
      const c=karykColor(ks);
      const reason=ev||(z.type==='karyk'?'Тих квартал':z.type==='residential_lux'?'Луксозен жк':'');
      return `<div class="karyk-item" onclick="(function(){if(document.body.classList.contains('list-view'))toggleMapView();setTimeout(function(){map.invalidateSize();map.setView([${z.lat},${z.lng}],15);showZonePopup('${z.id}');},200);})()">
        <div class="karyk-rank" style="color:${c.fill}">#${i+1}</div>
        <div class="karyk-dot" style="background:${c.fill}"></div>
        <div style="flex:1;min-width:0">
          <div class="karyk-name">${z.icon} ${z.name.split('(')[0].trim()}</div>
          <div class="karyk-sub">${c.label}${reason?' · '+reason:''}</div>
        </div>
        <div style="text-align:right">
          <div class="karyk-score" style="color:${c.fill}">К:${ks.toFixed(1)}</div>
          <div style="font-size:14px;color:#5a3a10">↑${scores[z.id]?.toFixed(1)||'0.0'}</div>
        </div>
      </div>`;
    }).join('');
  }
}

// ═══════════════════════════════════════════════
// GPS
// ═══════════════════════════════════════════════
function deg2rad(d){return d*Math.PI/180;}
function haversine(lat1,lng1,lat2,lng2){
  const R=6371000,dLat=deg2rad(lat2-lat1),dLng=deg2rad(lng2-lng1);
  const a=Math.sin(dLat/2)**2+Math.cos(deg2rad(lat1))*Math.cos(deg2rad(lat2))*Math.sin(dLng/2)**2;
  return R*2*Math.atan2(Math.sqrt(a),Math.sqrt(1-a));
}
function bearing(lat1,lng1,lat2,lng2){
  const dLng=deg2rad(lng2-lng1);
  const y=Math.sin(dLng)*Math.cos(deg2rad(lat2));
  const x=Math.cos(deg2rad(lat1))*Math.sin(deg2rad(lat2))-Math.sin(deg2rad(lat1))*Math.cos(deg2rad(lat2))*Math.cos(dLng);
  return (Math.atan2(y,x)*180/Math.PI+360)%360;
}
const ARROWS=['⬆️','↗️','➡️','↘️','⬇️','↙️','⬅️','↖️'];
const DIRS  =['С','СИ','И','ЮИ','Ю','ЮЗ','З','СЗ'];

if(window.DeviceOrientationEvent){
  window.addEventListener('deviceorientationabsolute',e=>{deviceHeading=e.alpha;},true);
  window.addEventListener('deviceorientation',e=>{if(e.webkitCompassHeading)deviceHeading=e.webkitCompassHeading;},true);
}

function updateDirectionHint(scores) {
  if(userLat===null||dirHintSuppressed) return;
  let best=null,bestW=Infinity;
  ZONES.forEach(z=>{
    const s=scores[z.id]||0; if(s<1.3) return;
    const d=haversine(userLat,userLng,z.lat,z.lng);
    const w=d/(s*s);
    if(w<bestW){bestW=w;best=z;}
  });
  const panel=document.getElementById('direction-hint');
  if(!best){panel.style.display='none';return;}
  if(best.id===dirHintZid&&panel.style.display!=='none') return;
  dirHintZid=best.id;
  const {scores:sc}=computeScores(currentHour);
  const bs=sc[best.id]||0;
  const dist=haversine(userLat,userLng,best.lat,best.lng);
  const bear=bearing(userLat,userLng,best.lat,best.lng);
  let relBear=bear;
  if(deviceHeading!==null) relBear=(bear-deviceHeading+360)%360;
  const c=demandColor(bs,best.type);
  const distTxt=dist<1000?`${Math.round(dist)} м`:`${(dist/1000).toFixed(1)} км`;
  document.getElementById('dh-arrow').textContent=ARROWS[Math.round(relBear/45)%8];
  document.getElementById('dh-name').textContent=`${best.icon} ${best.name}`;
  document.getElementById('dh-addr').textContent=`\u{1F697} Карай ${DIRS[Math.round(bear/45)%8]} · ${distTxt} · скор ${bs.toFixed(1)}`;
  document.getElementById('dh-score').textContent=bs.toFixed(1);
  document.getElementById('dh-score').style.color=c.fill;
  panel.style.display='block';
  panel.style.borderTopColor=c.fill;
  if(window._dirLine) map.removeLayer(window._dirLine);
  window._dirLine=L.polyline([[userLat,userLng],[best.lat,best.lng]],{color:c.fill,weight:2,dashArray:'6,4',opacity:0.9}).addTo(map);
}

function startGPS(){
  const btn=document.getElementById('gps-btn');
  btn.classList.add('active');
  if(!navigator.geolocation){return;}
  if(watchId) return;
  document.getElementById('direction-hint').style.display='block';
  document.getElementById('dh-name').textContent='🛰 Изчакай GPS…';
  document.getElementById('dh-arrow').textContent='📡';
  watchId=navigator.geolocation.watchPosition(pos=>{
    userLat=pos.coords.latitude; userLng=pos.coords.longitude;
    if(!userMarker){
      const icon=L.divIcon({className:'',
        html:`<div style="position:relative;width:24px;height:24px">
          <div style="position:absolute;inset:0;border-radius:50%;background:rgba(0,229,255,.2);animation:pulse-ring 3s ease-out infinite"></div>
          <div style="position:absolute;inset:5px;border-radius:50%;background:#00e5ff;border:2px solid #fff;box-shadow:0 0 8px #00e5ff"></div>
        </div>`,iconSize:[24,24],iconAnchor:[12,12]});
      userMarker=L.marker([userLat,userLng],{icon,zIndexOffset:1000}).addTo(map);
      map.setView([userLat,userLng],14);
    } else {
      userMarker.setLatLng([userLat,userLng]);
    }
    // Update airport badge to show GPS is active
    document.getElementById('gps-btn').title=`📍 ${userLat.toFixed(4)}, ${userLng.toFixed(4)}`;
    const {scores}=computeScores(currentHour); if(window.__applyLive)window.__applyLive(scores);
    updateDirectionHint(scores);
  },()=>{btn.classList.remove('active');},{enableHighAccuracy:true,maximumAge:5000,timeout:15000});
}

document.getElementById('gps-btn').addEventListener('click',()=>{
  if(watchId){
    navigator.geolocation.clearWatch(watchId); watchId=null;
    document.getElementById('gps-btn').classList.remove('active');
    if(userMarker){map.removeLayer(userMarker);userMarker=null;}
    if(window._dirLine){map.removeLayer(window._dirLine);window._dirLine=null;}
    document.getElementById('direction-hint').style.display='none';
    userLat=null; userLng=null;
  } else { startGPS(); }
});
document.getElementById('direction-hint').querySelector('.dh-close').addEventListener('click',()=>{
  dirHintSuppressed=true;
  document.getElementById('direction-hint').style.display='none';
});

// ═══════════════════════════════════════════════
// FULLSCREEN
// ═══════════════════════════════════════════════
let isFullscreen=false;
document.getElementById('fs-btn').addEventListener('click',()=>{
  isFullscreen=!isFullscreen;
  document.body.classList.toggle('map-fullscreen',isFullscreen);
  document.getElementById('fs-btn').textContent=isFullscreen?'✕':'⛶';
  setTimeout(()=>{map.invalidateSize();drawSparkline(currentHour);},200);
});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&isFullscreen)document.getElementById('fs-btn').click();});

// ═══════════════════════════════════════════════
// КАРЪК MODE
// ═══════════════════════════════════════════════
const karykBtn=document.getElementById('karyk-btn');
karykBtn.addEventListener('click',()=>{
  karykMode=!karykMode;
  karykMode = false;                       // Карък режимът е премахнат
  karykBtn.classList.toggle('active',false);
  document.body.classList.toggle('karyk-active',karykMode);
  document.getElementById('karyk-banner').style.display=karykMode?'block':'none';
  (function(){
    if(!document.getElementById('karyk-corner-tr')){
      ['karyk-corner-tr','karyk-corner-bl'].forEach(function(id){
        var c=document.createElement('div'); c.id=id; document.body.appendChild(c);
      });
    }
    var b=document.getElementById('karyk-badge');
    if(!b){
      b=document.createElement('div'); b.id='karyk-badge';
      b.innerHTML='🥉 КАРЪК РЕЖИМ <span style="opacity:.7;font-weight:600">· тихите зони</span>';
      b.title='Изключи Карък режим';
      b.addEventListener('click',function(){ document.getElementById('karyk-btn').click(); });
      document.body.appendChild(b);
    }
    b.style.display = karykMode ? 'block' : 'none';
  })();
  if(karykMode){
    const {scores}=computeScores(currentHour); if(window.__applyLive)window.__applyLive(scores);
    const gems=ZONES.filter(z=>z.type==='karyk'||z.type==='residential_lux'||z.type==='residential'||(window.__liveDemand&&window.__liveDemand.hub&&window.__liveDemand.hub[z.id]!==undefined))
      .map(z=>({z,ks:(window.__karykLive?window.__karykLive(z,computeKarykScore(z.id,scores),typeof userLat==='number'?userLat:null,typeof userLng==='number'?userLng:null):computeKarykScore(z.id,scores))})).sort((a,b)=>b.ks-a.ks);
    if(gems[0]){
      const c=karykColor(gems[0].ks);
      document.getElementById('karyk-hint').innerHTML=
        `🥉 Иди при <span style="color:${c.fill}">${gems[0].z.icon} ${gems[0].z.name.split('(')[0].trim()}</span> (К:${gems[0].ks.toFixed(1)})`;
    }
  }
  render(currentHour);
});

// ═══════════════════════════════════════════════
// TICKER
// ═══════════════════════════════════════════════
function buildTicker(){
  // Лентата показва МЕСТА, които раждат клиенти: летище, гари, автогари,
  // плюс края на големи събития. Гради се от данни и не остава празна.
  const now = Date.now(), HORIZON = 180*60000;
  const hm = ts => new Date(ts).toLocaleTimeString('bg',{hour:'2-digit',minute:'2-digit'});
  let items = [];

  try{
    (typeof flightDetails !== 'undefined' ? flightDetails : []).forEach(f => {
      const d = f.exitFromTs - now;
      if(d >= -20*60000 && d <= HORIZON)
        items.push({ d, t:`✈️ ${hm(f.exitFromTs)} ${f.fn} от ${(f.depAirport||'').slice(0,16)}${d<=0?' — ИЗЛИЗАТ':''}` });
    });
  }catch(e){}

  try{
    (window.__transitUpcoming||[]).forEach(t => {
      if(t.min >= -20 && t.min <= 180)
        items.push({ d:t.min*60000, t:`${t.icon} ${t.time} ${t.what}` });
    });
  }catch(e){}

  try{
    (window.__sevEvents||[]).forEach(e => {
      const d = e.e - now;                       // краят ражда клиенти
      if(d >= -15*60000 && d <= HORIZON && (e.cap||0) >= 500)
        items.push({ d, t:`🎫 ${hm(e.e)} край · ${String(e.n).slice(0,26)}` });
    });
  }catch(e){}

  items.sort((a,b)=>a.d-b.d);
  let out = items.slice(0,12).map(i=>i.t);

  if(!out.length){                                // никога празна
    try{
      const sc = computeScores(new Date().getHours()).scores;
      out = Object.entries(sc).sort((a,b)=>b[1]-a[1]).slice(0,5).map(p=>{
        const z = ZONES.find(x=>x.id===p[0]);
        return `${z&&z.icon?z.icon+' ':''}${z?z.name.split('(')[0].trim():p[0]} (${p[1].toFixed(1)})`;
      });
    }catch(e){}
  }
  if(!out.length) out = ['📍 Зоните се обновяват…'];

  const el = document.getElementById('ticker');
  if(!el) return;
  const html = out.map(s=>`<span class="tick-item">${s}<span style="opacity:.45"> · </span></span>`).join('');
  el.innerHTML = html + html;
  // постоянна скорост в пиксели/сек — иначе при много редове изглежда, че пълзи
  const SPEED = 115;                                  // px/сек
  const half  = Math.max(400, el.scrollWidth / 2);
  el.style.animation = 'none'; el.offsetHeight;
  el.style.animation = `ticker ${Math.round(half / SPEED)}s linear infinite`;
  var night = document.body.classList.contains('theme-night');
  el.querySelectorAll('.tick-item').forEach(function(x){ x.style.color = night ? '#e8eef7' : '#0f1b2d'; });
}

// ═══════════════════════════════════════════════
// FLIGHT-CACHE.JSON
// ═══════════════════════════════════════════════
function injectAirportEvents(){
  const keep=EVENTS.filter(e=>!e._fromFlight);
  for(let h=0;h<24;h++){
    const c=flightHours[h]; if(!c) continue;
    keep.push({zone:'airport',name:`✈ ${c} рейса ~${String(h).padStart(2,'0')}:00`,
      endHour:h+0.25,boost:Math.min(3.8,c*0.42),repeat:'daily',_fromFlight:true});
  }
  EVENTS.length=0; keep.forEach(e=>EVENTS.push(e));
}

// Типичен дневен профил на СОФ — ползва се за часовете, които кешът не покрива
window.__flightBase = {};
[[6,2],[7,4],[8,5],[9,5],[10,4],[11,4],[12,3],[13,4],[14,3],[15,4],[16,6],
 [17,5],[18,7],[19,8],[20,6],[21,5],[22,5],[23,4]].forEach(function(p){ window.__flightBase[p[0]] = p[1]; });

function applyFallbackAirport(){
  airportStatus='fallback';
  [[6,2],[7,4],[8,5],[9,5],[10,4],[11,4],[12,3],[13,4],[14,3],[15,4],[16,6],
   [17,5],[18,7],[19,8],[20,6],[21,5],[22,5],[23,4]].forEach(([h,c])=>{flightHours[h]=c;});
  injectAirportEvents();
}

function updateAirportBadge(){
  try{
    var _b = document.getElementById('airport-badge');
    if(_b && typeof flightDetails !== 'undefined' && flightDetails.length){
      var cached = !!window.__flightsCached;
      _b.textContent = '✈ ' + flightDetails.length + ' · ' + (cached ? 'кеш' : new Date().toLocaleTimeString('bg',{hour:'2-digit',minute:'2-digit'}).slice(0,5));
      _b.style.color = cached ? '#f59e0b' : '';
      _b.classList.add('ready');
      return;
    }
  }catch(e){}
  const b=document.getElementById('airport-badge');
  if(airportStatus==='live')        {b.textContent='✈ LIVE';     b.style.color='#22c55e';}
  else if(airportStatus==='fallback'){b.textContent='✈ прогноза';b.style.color='#f59e0b';}
  else                              {b.textContent='✈ няма данни';  b.style.color='#ef4444';}
}

window.__fixCity = (function(){
  var M = {'larnarca':'Larnaca','rodes island':'Rhodes'};
  return function(n){ var k = String(n||'').trim().toLowerCase(); return M[k] || n; };
})();
// ═ SOF седмично разписание (резерва при радарни данни) ═
// Източници на всеки полет (f._src):
//   live    — AeroDataBox с разписание и терминал (нормалният случай)
//   radar   — AeroDataBox само по радар: без разписание, номерът е позивна
//   radar+  — радарен полет, разпознат в разписанието → истински номер и терминал
//   weekly  — само от sof-weekly.json (същият ден от предни седмици) = прогноза
//   cache   — от flight-cache.json
function __sofOffset(d){
  try{
    var s = new Intl.DateTimeFormat('en',{timeZone:'Europe/Sofia',timeZoneName:'shortOffset'})
      .formatToParts(d).find(function(p){ return p.type==='timeZoneName'; }).value;
    var m = s.match(/GMT([+-]\d+)/), h = m ? parseInt(m[1],10) : 3;
    return (h<0?'-':'+') + String(Math.abs(h)).padStart(2,'0') + ':00';
  }catch(e){ return '+03:00'; }
}
function __sofYmd(d){
  try{ return new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Sofia'}).format(d); }
  catch(e){ return new Date(d.getTime()+3*3600000).toISOString().slice(0,10); }
}
function __cityKey(s){ return String(s||'').toLowerCase().replace(/[^a-zа-я]/g,'').slice(0,5); }
function mergeWeekly(data){
  data = data || {data:[]}; data.data = data.data || [];
  return fetch('sof-weekly.json?v='+Date.now())
    .then(function(r){ return r.ok ? r.json() : null; })
    .catch(function(){ return null; })
    .then(function(wk){
      var now = Date.now();
      var tsOf = function(f){ return Date.parse(String((f.arrival&&(f.arrival.estimated||f.arrival.scheduled))||'').replace(' ','T')); };
      var ex = data.data.map(function(f){
        if(!f._src) f._src = (f.arrival&&f.arrival.terminal) ? 'live' : 'radar';
        return { f:f, ts:tsOf(f), fn:((f.flight&&f.flight.iata)||'').toUpperCase(), city:__cityKey(f.departure&&f.departure.airport), used:false };
      });
      var nW = 0, nMatch = 0;
      if(wk && wk.days){
        [0,1].forEach(function(off){
          var d = new Date(now + off*86400000), ymd = __sofYmd(d);
          var wd = new Date(ymd+'T12:00:00Z').getUTCDay();
          var tz = __sofOffset(new Date(ymd+'T12:00:00Z'));
          (wk.days[String(wd)] || []).forEach(function(r){
            var iso = ymd + 'T' + r.t + ':00' + tz, ts = Date.parse(iso);
            if(!(ts > now - 3*3600000 && ts < now + 21*3600000)) return;
            var fn = String(r.fn||'').toUpperCase(), ck = __cityKey(r.from);
            // 1) същият номер (днешното разписание вече го има)
            var hit = ex.find(function(e){ return e.fn===fn && Math.abs(e.ts-ts) < 3*3600000; });
            if(hit){
              if(!hit.f.arrival.terminal){ hit.f.arrival.terminal = r.term; }
              if(hit.f._src==='radar'){ hit.f._src = 'radar+'; hit.used = true; nMatch++; }
              return;
            }
            // 2) радарен полет от същия град ±40 мин → това е той
            hit = ex.find(function(e){ return !e.used && e.f._src==='radar' && e.city && e.city===ck && Math.abs(e.ts-ts) <= 40*60000; });
            if(hit){
              hit.used = true; nMatch++;
              hit.f._radarFn = hit.fn; hit.f.flight.iata = fn;
              hit.f.arrival.terminal = r.term; hit.f._src = 'radar+';
              return;
            }
            nW++;
            data.data.push({
              flight:{ iata: fn }, airline:{ name: r.airline||'' },
              arrival:{ scheduled: iso, estimated: iso, terminal: r.term },
              departure:{ airport: r.from||'' },
              flight_status:'scheduled', _delay:0, _statusRaw:'', _src:'weekly'
            });
          });
        });
      }
      // радарни без съвпадение: терминал по превозвач (Wizz → Т1, другите → Т2), с „?“
      ex.forEach(function(e){
        if(e.f._src!=='radar' || e.f.arrival.terminal) return;
        var al = ((e.f.airline&&e.f.airline.name)||'') + ' ' + e.fn;
        e.f.arrival.terminal = /wizz|^W6|\bW6/i.test(al) ? '1' : '2';
        e.f._termGuess = true;
      });
      var c = {live:0, radar:0, cache:0};
      data.data.forEach(function(f){ var s=f._src||'live'; if(s==='radar+') s='radar'; if(c[s]!==undefined) c[s]++; });
      var parts = [];
      if(c.live)  parts.push('✈️ живо ' + c.live);
      if(c.radar) parts.push('📡 радар ' + c.radar + (nMatch ? ' (' + nMatch + ' разпознати)' : ''));
      if(nW)      parts.push('📅 разписание ' + nW);
      if(c.cache) parts.push('🗄 кеш ' + c.cache);
      window.__flightSource = parts.join(' · ') || 'няма данни';
      return data;
    });
}
function loadFlights(){
  // ЖИВО от Worker-а (кеш 15 мин), а качденият файл е само резерва.
  // Разписаните задачи в GitHub се бавят до 2 часа и данните остаряваха.
  var LIVE = 'https://mvr-proxy.mihov-emil.workers.dev/flights/SOF';
  fetch(LIVE, { cache:'no-store', signal: AbortSignal.timeout ? AbortSignal.timeout(12000) : undefined })
    .then(function(r){ if(!r.ok) throw 0; return r.json(); })
    .then(function(live){
      if(!live || !live.arrivals || !live.arrivals.length) throw 0;
      // жив отговор без нито едно скорошно/бъдещо кацане е безполезен → кешът
      if(!live.arrivals.some(function(a){ var ts=new Date(String(a.revised||a.scheduled||'').replace(' ','T')).getTime(); return isFinite(ts) && ts > Date.now()-60*60000; })) throw 0;
      window.__flightsCached = false;
      // привеждаме към формата, който приложението вече разбира
      var data = { data: live.arrivals.map(function(a){
        var sch = (a.scheduled || '').replace(' ', 'T');
        var rev = (a.revised  || '').replace(' ', 'T');
        var t   = rev || sch;
        var dmin = 0;
        if(sch && rev){
          try{ dmin = Math.round((new Date(rev) - new Date(sch)) / 60000); }catch(e){}
        }
        return {
          flight:   { iata: String(a.number || '').replace(/\s+/g,'') },
          airline:  { name: a.airline || '' },
          arrival:  { scheduled: sch || t, estimated: t, terminal: a.terminal || null },
          departure:{ airport: a.from || '' },
          flight_status: (a.status || '').toLowerCase(),
          _delay: dmin,
          _statusRaw: a.status || '',
          _src: a.terminal ? 'live' : 'radar'
        };
      })};
      // Живият отговор понякога носи само единия 12-часов прозорец (утрешния).
      // Допълваме дупките от кеша; ключ = номер + местна дата, защото
      // ежедневните полети имат един и същ номер днес и утре.
      return fetch('flight-cache.json?v='+Date.now())
        .then(function(r){ return r.ok ? r.json() : null; })
        .catch(function(){ return null; })
        .then(function(cache){
          var key = function(f){ return ((f.flight&&f.flight.iata)||'') + '|' + String((f.arrival&&f.arrival.scheduled)||'').slice(0,10); };
          var seen = {}, liveN = data.data.length, added = 0;
          data.data.forEach(function(f){ seen[key(f)] = 1; });
          ((cache && cache.data) || []).forEach(function(f){
            var k = key(f); if(seen[k] || !(f.flight&&f.flight.iata)) return;
            seen[k] = 1; f._src = (f.arrival&&f.arrival.terminal) ? 'cache' : 'radar'; data.data.push(f); added++;
          });
          return mergeWeekly(data).then(processFlights);
        });
    })
    .catch(function(){
      window.__flightsCached = true;
      loadFlightsFromCache();
    });
}

function loadFlightsFromCache(){
  fetch('flight-cache.json?v='+Date.now())
    .then(r=>{if(!r.ok)throw 0;return r.json();})
    .then(function(d){ return mergeWeekly(d).then(processFlights); })
    .catch(e=>{
      window.__flErr = String(e && (e.stack||e.message) || e).slice(0,160);
      applyFallbackAirport(); updateAirportBadge();
      buildCurve(); buildTicker(); render(currentHour);
    });
}

window.computeScores = window.computeScores || (typeof computeScores !== 'undefined' ? computeScores : null);
function processFlights(data){
  return (function(){
      const fl=data.data||[]; if(!fl.length) throw 0;
      flightHours=Array(24).fill(0); flightDetails=[];
      fl.forEach(f=>{
        if(!f.arrival?.scheduled) return;
        // Липсващ терминал НЕ значи частен полет — Sky Express и някои чартъри
        // също идват без него. Отсяваме по превозвач, не по липсваща стойност.
        if(!f.arrival?.terminal){
          const al = ((f.airline && f.airline.name) || '').toLowerCase();
          const num = ((f.flight && f.flight.iata) || '').toUpperCase();
          const PRIVATE = /vistajet|netjets|luxaviation|globeair|jet aviation|hahn air|private|executive|cargo|dhl|fedex|ups|swiftair|asl airlines/;
          if(PRIVATE.test(al)) return;                       // частни и карго — вън
          if(/^(VJT|NJE|LXA|GAC|HLR|RHH)/.test(num)) return;  // техните кодове — вън
          // останалите остават: пътнически полет без обявен терминал
        }
        const t=new Date(f.arrival.estimated||f.arrival.scheduled);
        const dep=(f.departure?.airport||f.departure?.country_name||'').toLowerCase();
        const nonSchengen=dep.match(/turkey|türk|istanbul|sabiha|ankar|antalya|izmir|bodrum|dalaman|israel|tel.aviv|ben.gurion|dubai|abu.dhabi|doha|egypt|cairo|hurghada|sharm|morocco|marrakech|marrakesh|agadir|casablanca|tunis|larnaca|larnarca|paphos|cyprus|dublin|ireland|london|heathrow|gatwick|stansted|luton|manchester|birmingham|edinburgh|glasgow|bristol|liverpool|leeds|newcastle|bournemouth|east.midlands|usa|jfk|lax|china|beijing|shanghai|russia|moscow|georgia|tbilisi|kutaisi|baku|armenia|yerevan|jordan|amman|beirut|serbia|belgrade|ukraine|kyiv|tirana|podgorica|sarajevo|skopje|pristina|chisinau|north.mac/);
        // Exit window (наблюдения): ЕС/Шенген ~10 мин, извън ~15–20 мин след кацане
        // Наблюдение от терена: хората излизат по-бавно от очакваното,
        // затова краят е разтегнат с 5 мин. Ще се калибрира с още данни.
        const exitFirst = nonSchengen ? 10 : 5;
        const exitLast  = nonSchengen ? 35 : 20;
        const tFirst = new Date(t.getTime() + exitFirst*60000);
        const tLast  = new Date(t.getTime() + exitLast*60000);
        const hFirst = sofH(tFirst);
        const hLast  = sofH(tLast);
        const mFirst = tFirst.getUTCMinutes();
        const mLast  = tLast.getUTCMinutes();
        // Spread passengers across exit window (3 slots: start, mid, end)
        const hMid = sofH(new Date(t.getTime()+(exitFirst+exitLast)/2*60000));
        flightHours[hFirst] = (flightHours[hFirst]||0) + 0.3;
        flightHours[hMid]   = (flightHours[hMid]||0)   + 0.5;
        flightHours[hLast]  = (flightHours[hLast]||0)  + 0.2;
        // Store for popup
        const fn = (f.flight?.iata||'??');
        const depAirport = (window.__fixCity||function(x){return x})(f.departure?.airport||dep);
        window.__flightDetailsRef = flightDetails;
      flightDetails.push({
          fn, depAirport, nonSchengen:!!nonSchengen,
          delay: f._delay || 0, statusRaw: f._statusRaw || '',
          src: f._src || 'live', termGuess: !!f._termGuess, radarFn: f._radarFn || '', landTs: t.getTime(),
          schedH: (function(){ try{ var s=new Date(f.arrival.scheduled); return sofH(s); }catch(e){ return 0; } })(),
          schedM: (function(){ try{ return new Date(f.arrival.scheduled).getUTCMinutes(); }catch(e){ return 0; } })(),
          term: (f.arrival && f.arrival.terminal) ? String(f.arrival.terminal) : '?',
          exitFromTs: tFirst.getTime(), exitToTs: tLast.getTime(),
          landH:sofH(t), landM:t.getUTCMinutes(),
          exitFromH:hFirst, exitFromM:mFirst,
          exitToH:hLast,   exitToM:mLast
        });
      });
      console.log('[SOF] flightDetails populated:', flightDetails.length, 'flights');
      airportStatus='live';
      injectAirportEvents(); updateAirportBadge();
      buildCurve(); buildTicker(); render(currentHour);
  })();
}


// ═══════════════════════════════════════════════
// WEATHER
// ═══════════════════════════════════════════════
let OWM_KEY = '';

async function loadConfig(){
  try {
    const r = await fetch('config.json');
    const d = await r.json();
    OWM_KEY = d.owm_key || '';
  } catch(e) {}
}

async function loadWeather(){
  const bar=document.getElementById('weather-bar');
  if(!OWM_KEY){
    bar.style.display='flex';
    document.getElementById('wb-desc').textContent='Добави OWM ключ в config.json';
    return;
  }
  try{
    const r=await fetch(`https://api.openweathermap.org/data/2.5/weather?lat=42.6977&lon=23.3219&units=metric&lang=bg&appid=${OWM_KEY}`);
    const d=await r.json();
    if(d.cod!==200) throw 0;
    const w=d.weather[0], temp=Math.round(d.main.temp), wind=d.wind?.speed||0;
    const icons={'Rain':'🌧','Drizzle':'🌦','Thunderstorm':'⛈','Snow':'❄️','Fog':'🌫','Mist':'🌫'};
    const wIcon=icons[w.main]||'☀️';
    const boost=w.main==='Rain'?2.0:w.main==='Thunderstorm'?2.8:w.main==='Snow'?1.8:w.main==='Drizzle'?1.2:wind>10?0.5:0;
    weatherBoost=boost;
    bar.style.display='flex';
    // иконата се управлява от пейзажа (нощем луна с фаза) — не я пипаме тук
    document.getElementById('wb-temp').textContent=`${temp}°C`;
    document.getElementById('wb-desc').textContent=w.description;
    document.getElementById('wb-boost').textContent=boost>0?`+${boost.toFixed(1)} demand 🌧`:'';
    if(boost>0){bar.style.borderBottomColor='#00e5ff'; buildCurve(); render(currentHour);}
  }catch(e){console.warn('Weather error',e);}
}

// ═══════════════════════════════════════════════
// SLIDER + AUTO TIME
// ═══════════════════════════════════════════════
const slider=document.getElementById('time-slider');
slider.addEventListener('input',()=>{
  autoTime=false; clearTimeout(slider._t);
  slider._t=setTimeout(()=>{autoTime=true;},10*60000);
  currentHour=parseFloat(slider.value);
  const td=document.getElementById('time-display');
  td.textContent=fmtHour(currentHour);
  // Показва дали е реален час или симулация
  const realH=new Date().getHours()+new Date().getMinutes()/60;
  const isSim=Math.abs(currentHour-realH)>0.4;
  td.style.color = isSim ? '#f59e0b' : 'var(--cyan)';
  td.title = isSim ? '⏱ Симулация — не е реалното време' : '';
  render(currentHour);
  // Обновява панелите ако са отворени
  if(bakshishOpen) buildBakshishPanel();
  if(next90Open) buildNext90();
  checkEventAlerts();
});

function syncTime(){
  if(!autoTime) return;
  const h=new Date().getHours()+new Date().getMinutes()/60;
  const sn=Math.round(h*2)/2;
  if(Math.abs(sn-currentHour)>=0.25){
    currentHour=sn; slider.value=sn;
    document.getElementById('time-display').textContent=fmtHour(sn);
    render(sn);
  }
}
setInterval(syncTime,60000);

// ═══════════════════════════════════════════════
// EVENT ALERT — 15-30 мин преди голям event
// ═══════════════════════════════════════════════
function checkEventAlerts(){
  // Event alerts използват реалния час (не slider) - за реални предупреждения
  const realH=new Date().getHours()+new Date().getMinutes()/60;
  // Но ако slider е близо до реалния час (±30мин), показваме и preview
  const h=Math.abs(currentHour-realH)<0.5 ? realH : currentHour;
  let upcoming=EVENTS.filter(ev=>dayMatches(ev)&&!ev._fromFlight).filter(ev=>{
    const diff=ev.endHour-h;
    return diff>=0.25&&diff<=0.5&&ev.boost>=2.0&&!alertedEvents.has(ev.name+ev.endHour);
  }).sort((a,b)=>a.endHour-b.endHour);
  const panel=document.getElementById('event-alert');
  // затворено веднъж — не се връща
  var _off = false;
  try{ _off = sessionStorage.getItem('ea_off') === '1'; }catch(e){}
  if(_off || panel.dataset.dismissed === '1'){ panel.style.display='none'; return; }
  // еднократно събитие с минала дата няма какво да съобщава
  upcoming = upcoming.filter(function(e){
    if(e.date){ try{ if(e.date < new Date().toISOString().slice(0,10)) return false; }catch(x){} }
    return e.name && String(e.name).trim().length >= 3;
  });
  if(!upcoming.length){panel.style.display='none';return;}
  const ev=upcoming[0], z=ZONES.find(x=>x.id===ev.zone);
  if(!z) return;
  // затвореното известие не се отваря наново до края на сесията
  var off = false;
  try{ off = sessionStorage.getItem('ea_off') === '1'; }catch(e){}
  if(panel.dataset.dismissed === '1' || off){ panel.style.display='none'; return; }
  // събитие без име не носи информация
  if(!ev.name || String(ev.name).trim().length < 3){ panel.style.display='none'; return; }
  const min=Math.round((ev.endHour-h)*60);
  document.getElementById('ea-icon').textContent=z.icon;
  document.getElementById('ea-title').textContent=`${ev.name} — след ${min} мин!`;
  document.getElementById('ea-sub').textContent=`${z.name.split('(')[0].trim()} · ${fmtHour(ev.endHour)}`;
  document.getElementById('ea-dist').textContent=userLat?`📏 ${(haversine(userLat,userLng,z.lat,z.lng)/1000).toFixed(1)} км`:'';
  document.getElementById('ea-waze').onclick=()=>openWaze(z.wazeName||z.name, z.lat, z.lng);
  panel.style.display='block';
}
setInterval(checkEventAlerts,60000);
document.getElementById('event-alert').querySelector('.ea-close').addEventListener('click',()=>{
  const p=document.getElementById('event-alert');
  p.style.display='none';
  p.dataset.dismissed='1';           // повече не се отваря в тази сесия
  try{ sessionStorage.setItem('ea_off','1'); }catch(e){}
});

// ═══════════════════════════════════════════════
// 🎩 БАКШИШ РАДАР
// Смени и бакшиш score по тип клиент/зона/час

// ═══════════════════════════════════════════════
// BUS SCHEDULE
// ═══════════════════════════════════════════════
let busSchedule = null;

async function loadBuses(){
  try{
    const r = await fetch('bus-schedule.json');
    if(!r.ok) return;
    busSchedule = await r.json();
    renderBusPanel();
    addBusZones();
  }catch(e){ console.warn('Bus schedule:', e.message); }
}

function getNextBuses(routeId, count=5){
  if(!busSchedule) return [];
  const route = busSchedule.routes.find(r => r.id === routeId);
  if(!route) return [];
  const now = new Date();
  const nowMin = now.getHours()*60 + now.getMinutes();
  const results = [];
  for(const dep of route.departures){
    const [h,m] = dep.split(':').map(Number);
    const depMin = h*60+m;
    const diff = depMin - nowMin;
    if(diff >= -10){ // include buses that left up to 10min ago (may still be picking up)
      const arrMin = depMin + route.duration_min;
      results.push({
        dep, depMin,
        arr: `${Math.floor(arrMin/60).toString().padStart(2,'0')}:${(arrMin%60).toString().padStart(2,'0')}`,
        diffMin: diff,
        route
      });
    }
    if(results.length >= count) break;
  }
  return results;
}

// Всички пристигащи на ЦАС от всички маршрути, сортирани по час на пристигане
let liveArrivals = null;

async function loadLiveArrivals(){
  try{
    const r = await fetch('bus-arrivals.json?v='+Date.now());
    if(!r.ok) return;
    const d = await r.json();
    // валидни само ако са свежи (<100 мин)
    if(d.updated && (Date.now()-new Date(d.updated).getTime()) < 100*60000){
      liveArrivals = d;
    }
  }catch(e){ /* няма live файл — оставаме на разписание */ }
}

function getLiveArrivals(count){
  if(!liveArrivals) return [];
  const now = new Date();
  const nowMin = now.getHours()*60 + now.getMinutes();
  const out = [];
  window.__transitUpcoming = [];
  for(const a of (liveArrivals.arrivals||[])){
    const [h,m] = a.time.split(':').map(Number);
    if(isNaN(h)||isNaN(m)) continue;
    let delta = h*60+m - nowMin;
    if(delta < -20) continue;
    out.push({origin:a.from, operator:a.operator, sector:a.sector||'', intl:isIntlBus(a)||!!a.intl, arrTime:a.time, until:delta, live:true});
    (window.__transitUpcoming = window.__transitUpcoming || []).push({
      min: delta, time: a.time, icon: isIntlBus(a) ? '🌍' : '🚌',
      what: 'автогара · ' + String(a.from).slice(0,18)
    });
  }
  return out.slice(0, count||10);
}

function getSofiaArrivals(count){
  const data = busSchedule;
  if(!data) return [];
  const now = new Date();
  const nowMin = now.getHours()*60 + now.getMinutes();
  const fmt2 = mm => String(Math.floor((mm%1440)/60)).padStart(2,'0')+':'+String(mm%60).padStart(2,'0');
  const out = [];
  for(const route of (data.routes||[])){
    if(!route.to || !route.to.includes('Централна автогара София')) continue;
    const dur = route.duration_min || 120;
    for(const dep of route.departures){
      const [h,m] = dep.split(':').map(Number);
      const depMin = h*60+m;
      const arrAbs = depMin + dur;
      let delta = arrAbs - nowMin;
      if(delta < -15) delta += 1440; // след полунощ / утрешен
      if(delta <= 360){ // от -15 мин до +6 часа
        out.push({dep, depMin, route, nowMin, arrMin: nowMin+delta, arrTime: fmt2(arrAbs)});
      }
    }
  }
  out.sort((a,b)=>a.arrMin-b.arrMin);
  return out.slice(0, count||10);
}

function renderBusPanel(){
  // Find or create bus panel in sidebar
  let panel = document.getElementById('bus-panel');
  if(!panel){
    const sidebar = document.getElementById('sidebar') || document.querySelector('.sidebar') || document.querySelector('.panel-list');
    if(!sidebar) return;
    panel = document.createElement('div');
    panel.id = 'bus-panel';
    panel.style.cssText = 'background:var(--surface);border:1px solid var(--border);border-radius:10px;padding:12px;margin:8px 0;';
    sidebar.appendChild(panel);
  }

  const live = getLiveArrivals(14);
  const arrivals = getSofiaArrivals(live.length ? 4 : 8);

  let html = '<div style="font-size:14px;font-weight:800;color:var(--cyan);margin-bottom:8px">🚌 Пристигащи на ЦАС</div>';

  if(live.length){
    const busRow = b => {
      const urgency = b.until <= 15 ? 'color:#ef4444;font-weight:800' : 'color:var(--text)';
      const sec = b.sector ? `<span style="color:#f5c518;font-size:11px;font-weight:800;white-space:nowrap"> → Сектор ${b.sector}</span>` : '';
      return `<div style="display:flex;justify-content:space-between;gap:8px;padding:4px 0;border-bottom:1px solid var(--border);font-size:13px">
        <span>${isIntlBus(b)?'🌍':'🚌'} ${b.origin}${sec} <span style="color:var(--muted);font-size:11px">${b.operator||''}</span></span>
        <span style="${urgency};white-space:nowrap">${b.arrTime}${b.until>=0?' · след '+b.until+' мин':''}</span>
      </div>`;
    };
    const dom = live.filter(b=>!isIntlBus(b)), intl = live.filter(b=>isIntlBus(b));
    html += '<div style="font-size:11px;font-weight:800;color:#ef4444;margin-bottom:4px">🔴 LIVE — centralnaavtogara.bg</div>';
    html += '<div style="max-height:32vh;overflow-y:auto;-webkit-overflow-scrolling:touch">';
    for(const b of dom) html += busRow(b);
    if(intl.length){
      html += '<div style="font-size:11px;font-weight:800;color:#22c3a6;margin:6px 0 3px">🌍 МЕЖДУНАРОДНИ</div>';
      for(const b of intl) html += busRow(b);
    }
    html += '</div>';
    html += '<div style="font-size:11px;font-weight:800;color:var(--muted);margin:8px 0 4px">📋 По разписание</div>';
  }

  if(arrivals.length){
    for(const b of arrivals){
      const until = b.arrMin - b.nowMin;
      const urgency = until <= 0 ? 'color:#ef4444;font-weight:800' : until < 40 ? 'color:#f59e0b;font-weight:800' : 'color:var(--text)';
      const origin = (b.route.name||'').replace(' → София','');
      const label = until <= 0 ? `пристигнал ~${b.arrTime}` :
                    until < 90 ? `~${b.arrTime} · след ${until} мин` :
                    `~${b.arrTime}`;
      html += `<div style="display:flex;justify-content:space-between;gap:8px;padding:4px 0;border-bottom:1px solid var(--border);font-size:13px">
        <span>${isIntlBus(b.route)?'🌍':'🚌'} ${origin} <span style="color:var(--muted);font-size:11px">${b.dep}${b.route.approx?' ≈':''}</span></span>
        <span style="${urgency};white-space:nowrap">${label}</span>
      </div>`;
    }
  } else {
    html += '<div style="color:var(--muted);font-size:12px">Няма пристигащи в следващите 6 часа</div>';
  }

  html += '<div style="margin-top:8px;font-size:11px;color:var(--muted)">≈ разписание по модел на превозвача · Пловдив е точно</div>';
  panel.innerHTML = html;

  // Update every minute
  setTimeout(renderBusPanel, 60000);
}

function addBusZones(){
  var M = (typeof map!=='undefined' && map && typeof map.addLayer==='function') ? map : null;
  if(!busSchedule || !M) return;
  // Add Expo Center bus stop as zone marker
  const expoStop = {lat:42.6497, lng:23.3940, name:'🚌 Expo Center (спирка при метро Цариградско шосе)'};
  const icon = L.divIcon({
    className:'',
    html:`<div style="background:#0284c7;color:#fff;border-radius:6px;padding:3px 7px;font-size:12px;font-weight:800;white-space:nowrap;box-shadow:0 2px 6px #0004">🚌 Expo</div>`,
    iconAnchor:[25,15]
  });
  L.marker([expoStop.lat, expoStop.lng], {icon})
    .addTo(M)
    .bindPopup(`<b style="color:#0284c7">🚌 Expo Center / метро Цариградско шосе</b><br><small>Слизане от Тракия: Пловдив · Пазарджик · Ст. Загора · Бургас — спирката е при метростанцията</small>`);
  // Коридорни входове — къде влизат междуградските автобуси в София
  const corridors = [
    {lat:42.7208, lng:23.4085, short:'🚌 Хемус', pop:'<b style="color:#0284c7">🚌 Ботевградско шосе</b><br><small>Вход от Хемус: Варна · В. Търново · Плевен · Русе</small>'},
    {lat:42.67274, lng:23.27193, short:'🚌 Овча купел', pop:'<b style="color:#0284c7">🚌 Автогара Овча купел (Запад)</b><br><small>Рейсове от Струма: Благоевград · Перник · Дупница · ЮЗ България<br>Влизат по АМ Струма през възел Люлин</small>'},
  ];
  corridors.forEach(c=>{
    const ci = L.divIcon({className:'',
      html:`<div style="background:#0284c7;color:#fff;border-radius:6px;padding:3px 7px;font-size:12px;font-weight:800;white-space:nowrap;box-shadow:0 2px 6px #0004">${c.short}</div>`,
      iconAnchor:[25,15]});
    L.marker([c.lat, c.lng], {icon:ci}).addTo(M).bindPopup(c.pop);
  });
}

// ═══════════════════════════════════════════════

const SHIFTS = {
  morning:   { name:"🌅 Сутрешна смяна (08–11)",    hours:[8,11],
    tip:"Бизнес пътници, летищни трансфери, хора за прегледи. Луксозните квартали тръгват.",
    clientType:"бизнес / турист / пациент" },
  midday:    { name:"☀️ Обедна смяна (11–16)",       hours:[11,16],
    tip:"Туристи разхождат се, бизнес обяди, след прегледи. Хотелски клиенти с чемодан. Корпоративни карти.",
    clientType:"турист / бизнес обяд" },
  afternoon: { name:"🌆 Следобедна смяна (16–20)",  hours:[16,20],
    tip:"Офисите излизат. Театри и опера след 19ч. В дъжд се удвоява.",
    clientType:"офис работник / театрал" },
  evening:   { name:"🌙 Вечерна смяна (20–02)",     hours:[20,26],
    tip:"След ресторант. След концерт — емоционален пик. Хотели 5* вечер — корпоративни.",
    clientType:"ресторант гост / нощен" },
  night:     { name:"🌃 Нощна смяна (02–08)",       hours:[2,8],
    tip:"Последни гости от клубове. Летище — ранни полети. Хотелски пристигания.",
    clientType:"нощен гост / ранен полет" },
};

function getCurrentShift(h) {
  if (h >= 8  && h < 11) return 'morning';
  if (h >= 11 && h < 16) return 'midday';
  if (h >= 16 && h < 20) return 'afternoon';
  if (h >= 20 || h <  2) return 'evening';
  return 'night';
}

// Бакшиш фактори по тип зона за всяка смяна
const BAKSHISH_WEIGHTS = {
  morning: {
    airport:3.5, hotel:3.0, residential_lux:2.8, hospital:2.2,
    office:1.5, transit:2.0, mall:1.0, university:0.8,
    theatre:0.5, cinema:0.5, nightlife:0.2, karyk:1.8,
  },
  midday: {
    airport:2.8, hotel:3.2, restaurant:2.5, mall:1.8,
    hospital:1.8, office:1.2, transit:1.5, residential_lux:1.5,
    university:1.0, theatre:0.8, nightlife:0.5, karyk:1.2,
  },
  afternoon: {
    office:3.0, theatre:3.5, airport:2.5, hotel:2.0,
    mall:2.0, residential_lux:2.2, transit:1.8,
    hospital:1.5, university:1.5, nightlife:1.0, karyk:2.0,
  },
  evening: {
    theatre:4.0, nightlife:3.5, hotel:3.5, airport:2.8,
    restaurant:3.8, residential_lux:2.5, mall:1.5,
    transit:1.5, hospital:1.0, office:0.5, karyk:2.5,
  },
  night: {
    nightlife:4.5, airport:4.0, hotel:3.5, transit:2.0,
    residential_lux:2.0, theatre:0.5, mall:0.2,
    hospital:1.5, office:0.2, karyk:1.5,
  },
};

// Причини защо дадена зона е добра за бакшиш
const BAKSHISH_REASONS = {
  airport:         "✈️ Чужденци с багаж — летищни трансфери",
  hotel:           "🏨 Бизнес гости — корпоративни карти",
  residential_lux: "💎 Луксозни квартали — висок клас клиенти",
  hospital:        "🏥 Болнични клиенти — редовен поток",
  theatre:         "🎭 След спектакъл — емоционален пик",
  nightlife:       "🍷 Ресторанти и нощен живот",
  office:          "💼 Офис работници след работа",
  mall:            "🛍 Пазаруващи с багаж",
  transit:         "🚌 Пристигащи с багаж — нужда от такси",
  university:      "🎓 Много на брой — компенсира с обем",
  karyk:           "🥉 Тих квартал — без конкуренция",
};

// Дъжд мултипликатор
function rainMultiplier() {
  if (weatherBoost >= 2.0) return 1.6; // дъжд
  if (weatherBoost >= 1.0) return 1.3; // ситен дъжд
  return 1.0;
}

function computeBakshishScore(zid, scores, shiftKey) {
  const z = ZONES.find(x=>x.id===zid); if(!z) return 0;
  const demand  = scores[zid] || 0;
  const weights = BAKSHISH_WEIGHTS[shiftKey] || {};
  const w = weights[z.type] || 0.5;
  const rain = rainMultiplier();
  // Score = demand × тип_тежест × дъжд_бонус
  return Math.min(5, demand * w * rain * 0.6);
}

function bakshishColor(bs) {
  if (bs >= 4.0) return '#ffd700'; // злато
  if (bs >= 3.0) return '#d4af37'; // тъмно злато
  if (bs >= 2.0) return '#c8a000'; // amber
  if (bs >= 1.0) return '#8a7000'; // тъмен amber
  return '#3a3000';
}

let bakshishOpen = false;

document.getElementById('bakshish-btn')?.addEventListener('click', () => {
  bakshishOpen = !bakshishOpen;
  document.getElementById('bakshish-btn').classList.toggle('active', bakshishOpen);
  const panel = document.getElementById('bakshish-panel');
  if (bakshishOpen) { buildBakshishPanel(); panel.style.display = 'block'; }
  else panel.style.display = 'none';
});

window.closeBakshish = function() {
  bakshishOpen = false;
  document.getElementById('bakshish-btn')?.classList.remove('active');
  document.getElementById('bakshish-panel').style.display = 'none';
};

function buildBakshishPanel() {
  const h = currentHour; // следва slider-а, не реалния часовник
  const shiftKey = getCurrentShift(h);
  const shift = SHIFTS[shiftKey];
  const {scores} = computeScores(currentHour);
  const rain = rainMultiplier();

  // Shift banner
  document.getElementById('bp-shift-label').textContent = shift.clientType;
  document.getElementById('bp-shift-name').textContent  = shift.name;
  let tip = shift.tip;
  if (rain > 1.0) tip = `🌧 ДЪЖД БОНУС ×${rain.toFixed(1)}! ` + tip;
  document.getElementById('bp-shift-tip').textContent = tip;

  // Rank all zones by bakshish score
  const ranked = ZONES
    .filter(z => z.type !== 'traffic')
    .map(z => ({
      z,
      bs: computeBakshishScore(z.id, scores, shiftKey),
      demand: scores[z.id] || 0,
    }))
    .filter(({bs}) => bs >= 0.5)
    .sort((a,b) => b.bs - a.bs)
    .slice(0, 15);

  const list = document.getElementById('bakshish-list');
  if (!ranked.length) {
    list.innerHTML = '<div style="padding:14px;color:#6a5000;font-family:Share Tech Mono,monospace">Няма активни бакшиш зони в момента</div>';
    return;
  }

  list.innerHTML = ranked.map(({z, bs, demand}, i) => {
    const color = bakshishColor(bs);
    const reason = BAKSHISH_REASONS[z.type] || '🚖 Потенциален клиент';
    const rainTxt = rain > 1.0 ? ` 🌧×${rain.toFixed(1)}` : '';
    const stars = '⭐'.repeat(Math.min(5, Math.round(bs)));
    return `<div class="bp-item" onclick="(function(){closeBakshish();if(document.body.classList.contains('list-view'))toggleMapView();setTimeout(function(){map.invalidateSize();map.setView([${z.lat},${z.lng}],'${z.id}'==='airport'?14:15);'${z.id}'==='airport'?showAirportSchedule():showZonePopup('${z.id}');},200);})()">
      <div class="bp-rank">#${i+1}</div>
      <div class="bp-dot" style="background:${color};box-shadow:0 0 5px ${color}66"></div>
      <div class="bp-info">
        <div class="bp-name">${z.icon} ${z.name.split('(')[0].trim()}${rainTxt}</div>
      </div>
      <div class="bp-score-wrap">
        <div class="bp-score" style="color:${color}">${bs.toFixed(1)}</div>
      </div>
    </div>`;
  }).join('') + '<div style="padding:12px 12px 16px;text-align:center"><button onclick="closeBakshish()" style="background:#d4af37;color:#0d0e00;border:none;border-radius:8px;padding:10px 32px;font-weight:800;font-size:14px;cursor:pointer">✕ Затвори</button></div>';
}

// Rebuild bakshish panel when time changes (via setInterval, not render override)
setInterval(()=>{ if(bakshishOpen) buildBakshishPanel(); }, 60000);


const nowH=new Date().getHours()+new Date().getMinutes()/60;
currentHour=Math.min(24,Math.max(0,Math.round(nowH*2)/2));
slider.value=currentHour;
document.getElementById('time-display').textContent=fmtHour(currentHour);

applyFallbackAirport(); // зарежда веднага с fallback
buildCurve();
buildCircles();
buildTicker();
render(currentHour);
loadFlights(); loadBuses(); loadLiveArrivals(); setInterval(loadLiveArrivals, 10*60000);
loadConfig().then(()=>{ loadWeather(); setInterval(loadWeather,10*60000); });
checkEventAlerts();
geocodeZones();     // async — прецизира координатите от OSM

setTimeout(()=>{drawSparkline(currentHour); map.invalidateSize();},300);
window.addEventListener('resize',()=>{drawSparkline(currentHour); map.invalidateSize();});

}); // end DOMContentLoaded


window.toggleMapView = toggleMapView;
function toggleMapView(){
  const listView = document.body.classList.toggle('list-view');
  const label = listView ? '🗺️ Карта' : '📋 Списък';
  const btn = document.getElementById('toggle-map-btn');
  if(btn) btn.textContent = label;
  const btnK = document.getElementById('toggle-map-btn-k');
  if(btnK) btnK.textContent = label;
  if(!listView && window.map) setTimeout(()=>map.invalidateSize(), 100);
}


// ------ Дъжд-аларма: Open-Meteo 15-мин прогноза ------
(function(){
  async function checkRain(){
    try{
      const r=await fetch('https://api.open-meteo.com/v1/forecast?latitude=42.6977&longitude=23.3219&minutely_15=precipitation&forecast_hours=4&timezone=Europe%2FSofia');
      const d=await r.json();
      const t=(d.minutely_15&&d.minutely_15.time)||[], p=(d.minutely_15&&d.minutely_15.precipitation)||[];
      const now=Date.now();
      let hit=null, stop=null;
      for(let i=0;i<t.length;i++){
        const ts=new Date(t[i]).getTime();
        if(ts<now-15*60000) continue;
        if(p[i]>=0.1 && !hit) hit={ts:ts};
        else if(hit && p[i]<0.1){ stop=ts; break; }
      }
      let el=document.getElementById('rain-banner');
      if(!hit){ if(el) el.remove(); return; }
      const hhmm=function(x){return new Date(x).toLocaleTimeString('bg',{hour:'2-digit',minute:'2-digit'});};
      const started=hit.ts<=now;
      const txt=started
        ? ('🌧️ Вали сега'+(stop?(' до ~'+hhmm(stop)):'')+' — търсенето расте')
        : ('🌧️ Дъжд около '+hhmm(hit.ts)+(stop?(' до '+hhmm(stop)):''));
      if(!el){
        el=document.createElement('div');
        el.id='rain-banner';
        el.style.cssText='position:fixed;top:8px;left:50%;transform:translateX(-50%);z-index:9999;background:rgba(30,58,138,.92);color:#dbeafe;font-weight:900;font-size:15px;padding:9px 16px;border-radius:12px;border:1px solid #3b82f6;box-shadow:0 4px 14px rgba(0,0,0,.4);pointer-events:none;white-space:nowrap';
        document.body.appendChild(el);
      }
      el.textContent=txt;
    }catch(e){}
  }
  checkRain();
  setInterval(checkRain, 15*60000);
})();


// ------ Театрални събития (events.json): 🎭 маркери + чип "кога свършват" ------
// theatre-events-layer
(function(){
  function ready(cb){
    var t=setInterval(function(){ if(window.map&&window.L){clearInterval(t);cb();} },500);
    setTimeout(function(){clearInterval(t)},30000);
  }
  ready(function(){
    fetch('events.json?v='+Date.now()).then(function(r){return r.json()}).then(function(d){
      var today=new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Sofia'}).format(new Date());
      var list=(d.days&&d.days[today]) || (d.date===today ? d.events : null);
      if(!list || !list.length) return;
      d.events=list;
      var layer=L.layerGroup();
      d.events.forEach(function(e){
        var mk=L.marker([e.lat,e.lng],{icon:L.divIcon({className:'',html:'<div style="font-size:22px;filter:drop-shadow(0 1px 2px rgba(0,0,0,.6))">🎭</div>',iconSize:[24,24],iconAnchor:[12,12]})});
        mk.bindPopup('<div style="font-family:sans-serif;min-width:180px"><b style="font-size:14px">'+e.t+'</b>'+
          '<div style="color:#64748b;font-size:12px;margin:3px 0">'+e.v+'</div>'+
          '<div style="font-size:13px">Начало: '+e.start+' · Край: ~'+e.end+'</div>'+
          '<div style="font-size:14px;font-weight:900;color:#f59e0b;margin-top:4px">🚕 Бъди там: '+e.target+'</div></div>');
        layer.addLayer(mk);
      });
      layer.addTo(window.map);
      var chip=document.createElement('div');
      chip.style.cssText='position:fixed;left:8px;bottom:130px;z-index:1500;background:#1a1029f0;color:#e9d5ff;border:1px solid #a855f7;border-radius:10px;padding:7px 11px;font-family:sans-serif;font-size:13px;font-weight:900;cursor:pointer;box-shadow:0 2px 10px rgba(0,0,0,.5)';
  chip.classList.add('map-chip');
      chip.textContent='🎭 '+d.events.length+' довечера';
      chip.onclick=function(){
        alert(d.events.map(function(e){return e.target+' → '+e.t+' ('+e.v+')'}).join('\n')+'\n\n🚕 Час = кога да си там (12 мин преди края)');
      };
      document.body.appendChild(chip);
    }).catch(function(e){});
  });
})();


// ------ SEV събития (/SEV/events.json): 🎫 маркери + чип с demand прозорци ------
// sev-events-layer
(function(){
  function ready(cb){
    var t=setInterval(function(){ if(window.map&&window.L){clearInterval(t);cb();} },500);
    setTimeout(function(){clearInterval(t)},30000);
  }
  function hm(d){return d.toLocaleTimeString('bg',{hour:'2-digit',minute:'2-digit'});}
  ready(function(){
    fetch('/SEV/events.json?v='+Date.now()).then(function(r){return r.json()}).then(function(d){
      if(!d.events||!d.events.length) return;
      var now=Date.now(), DUR=150*60000, POST=45*60000, PRE=2*3600000;
      var todayEnd=new Date(); todayEnd.setHours(23,59,59,999);
      var evs=d.events.map(function(e){
        var s=new Date(String(e.start).replace(/\+03:00$/,'')).getTime();
        return {n:e.name,v:e.venue,lat:e.lat,lon:e.lon,cap:e.cap||600,s:s,e:s+DUR,src:e.src};
      }).filter(function(e){
        // пазим всичко предстоящо — панелът решава кое да покаже,
        // а маркерите на картата се ограничават отделно
        return e.e + POST > now;
      }).sort(function(a,b){return a.s-b.s});
      window.__sevEvents = evs;          // ползват се и от панела „Събития"
      var soonEnd = todayEnd.getTime() + 36*3600000;
      var evsNear = evs.filter(function(e){ return e.s <= soonEnd; });
      try{ window.__sevSrc = (d.sources_ok || []).join(', '); }catch(e){}
      window.__sevLoaded = true;
      try{ if(typeof next90Open !== 'undefined' && next90Open) buildNext90(); }catch(e){}
      try{ buildTicker(); }catch(e){}
      if(!evs.length) return;
      var layer=L.layerGroup();
      evsNear.forEach(function(e){   // маркери само за близките 36ч
        if(!e.lat) return;
        var big=e.cap>=8000, mid=e.cap>=2500;
        var col=big?'#f85149':(mid?'#d29922':'#3fb950');
        var mk=L.marker([e.lat,e.lon],{icon:L.divIcon({className:'',
          html:'<div style=\"font-size:'+(big?26:20)+'px;filter:drop-shadow(0 1px 3px rgba(0,0,0,.7))\">🎫</div>',
          iconSize:[26,26],iconAnchor:[13,13]})});
        var s=new Date(e.s),en=new Date(e.e);
        mk.bindPopup('<div style=\"font-family:sans-serif;min-width:190px\">'+
          '<b style=\"font-size:14px\">'+e.n+'</b>'+
          '<div style=\"color:#64748b;font-size:12px;margin:3px 0\">'+e.v+' · ~'+e.cap.toLocaleString('bg')+' души</div>'+
          '<div style=\"font-size:13px\">Начало '+hm(s)+' · Край ~'+hm(en)+'</div>'+
          '<div style=\"font-size:13px;color:'+col+';font-weight:900;margin-top:4px\">'+
          '🚕 Dropoff '+hm(new Date(e.s-PRE))+'–'+hm(s)+'<br>🚕 Pickup '+hm(en)+'–'+hm(new Date(e.e+POST))+'</div></div>');
        layer.addLayer(mk);
      });
      layer.addTo(window.map);
      var chip=document.createElement('div');
      chip.style.cssText='position:fixed;left:8px;bottom:154px;z-index:1500;background:#0c1f2ef0;color:#bae6fd;border:1px solid #38bdf8;border-radius:10px;padding:7px 11px;font-family:sans-serif;font-size:13px;font-weight:900;cursor:pointer;box-shadow:0 2px 10px rgba(0,0,0,.5)';
  chip.classList.add('map-chip');
      chip.remove(); return;   // билетът в колоната вече показва това
      chip.onclick=function(){
        alert(evs.map(function(e){
          var en=new Date(e.e);
          return hm(new Date(e.s))+' '+e.n.slice(0,40)+' @ '+(e.v||'?')+'\n   🚕 pickup '+hm(en)+'–'+hm(new Date(e.e+45*60000));
        }).join('\n')+'\n\nИзточник: SEV ('+(d.sources_ok||[]).join('+')+')');
      };
      document.body.appendChild(chip);
    }).catch(function(e){});
  });
})();



// ------ 🛬 Излизат сега: кацане -> изходен прозорец (кацане+15 до +40 мин) ------
// exit-now-panel exit-now-v2
(function(){
  function hm(d){return d.toLocaleTimeString('bg',{hour:'2-digit',minute:'2-digit'});}
  var chip=document.createElement('div');
  chip.style.cssText='position:fixed;left:8px;bottom:70px;z-index:1500;background:#0f2818f0;color:#86efac;border:1px solid #22c55e;border-radius:10px;padding:7px 11px;font-family:sans-serif;font-size:13px;font-weight:900;cursor:pointer;box-shadow:0 2px 10px rgba(0,0,0,.5);display:none';
  chip.classList.add('map-chip');
  document.body.appendChild(chip);
  var panel=document.createElement('div');
  panel.id='exit-now-panel';
  panel.style.cssText='position:fixed;left:8px;right:8px;bottom:80px;max-height:55vh;overflow-y:auto;overscroll-behavior:contain;z-index:2500;background:#0b1220f8;color:#e5e7eb;border:1px solid #334155;border-radius:14px;padding:12px;font-family:sans-serif;font-size:13px;display:none;box-shadow:0 6px 30px rgba(0,0,0,.7)';
  panel.classList.add('map-chip');
  document.body.appendChild(panel);
  chip.onclick=function(){ panel.style.display = panel.style.display==='none'?'block':'none'; };
  function refresh(){
    fetch('flight-cache.json?v='+Date.now()).then(function(r){return r.json()}).then(function(d){
      var now=Date.now(), out=[], soon=[];
      (d.data||[]).forEach(function(f){
        if(f.flight_status==='cancelled') return;
        var a=f.arrival||{}, land=a.estimated||a.scheduled;
        if(!land) return;
        var lt=new Date(land).getTime();
        if(isNaN(lt)) return;
        var NS=/(лондон|london|luton|stansted|manchester|edinburgh|birmingham|bristol|liverpool|glasgow|leeds|дъблин|dublin|истанбул|istanbul|sabiha|анталия|antalya|tel aviv|тел авив|dubai|дубай|abu dhabi|doha|доха|cairo|кайро|hurghada|хургада|sharm|шарм|belgrade|белград|skopje|скопие|chisinau|кишинев|tbilisi|тбилиси|kutaisi|кутаиси|yerevan|ереван|baku|баку|larnaca|ларнака|paphos|пафос|amman|аман|jeddah|riyadh|new york|ню йорк|kuwait|beirut|бейрут|tirana|тирана|podgorica|подгорица|sarajevo|сараево|amman)/i;var nonsch=NS.test((f.departure&&f.departure.airport)||'');var xs=lt+(nonsch?20:10)*60000, xe=lt+(nonsch?50:30)*60000;
        var item={land:lt,xs:xs,xe:xe,from:(f.departure&&f.departure.airport)||'?',
                  num:(f.flight&&f.flight.iata)||'', term:a.terminal||'', st:f.flight_status, ns:nonsch};
        if(now>=xs&&now<=xe) out.push(item);
        else if(xs>now&&xs<=now+60*60000) soon.push(item);
      });
      out.sort(function(a,b){return a.xe-b.xe}); soon.sort(function(a,b){return a.xs-b.xs});
      chip.style.display='block';
      if(!out.length&&!soon.length){
        chip.textContent='🛬 Няма излизащи сега';
        chip.style.background='#111827e0'; chip.style.color='#94a3b8'; chip.style.borderColor='#334155';
      } else {
        chip.style.background='#0f2818f0'; chip.style.color='#86efac'; chip.style.borderColor='#22c55e';
        chip.textContent='✈️ ' + (out.length||0) + ((soon.length||0) ? '+' + soon.length : '');
        chip.title = out.length + ' излизат сега · още ' + soon.length + ' до 1ч';
      }
      var html='<div style=\"position:sticky;top:-12px;z-index:3;background:#0b1220f8;padding:6px 0 6px;margin:-6px 0 6px;font-weight:900;font-size:13px;display:flex;justify-content:space-between;align-items:center;gap:8px\">'+
        '<span>🛬 Изходи Т1/Т2</span>'+
        '<button onclick=\"document.getElementById(\'exit-now-panel\').style.display=\'none\'\" '+
          'style=\"width:30px;height:30px;line-height:28px;padding:0;flex-shrink:0;border-radius:50%;'+
          'background:#0b1220;color:#fff;border:1.5px solid #22c3a6;font-size:17px;font-weight:700;cursor:pointer\">✕</button></div>';
      out.forEach(function(f){
        html+='<div style=\"background:#14532d80;border-left:3px solid #22c55e;border-radius:5px;padding:4px 7px;margin:3px 0;font-size:12px;line-height:1.35\">'+
          '<b style=\"font-size:11px\">СЕГА</b> '+(f.ns?'🛂':'🇪🇺')+' '+f.from+(f.term?(' ·T'+f.term):'')+' <span style=\"color:#9ca3af\">'+f.num+'</span><br>'+
          '<span style=\"color:#9ca3af;font-size:11px\">🛬'+hm(new Date(f.land))+' → </span><b>'+hm(new Date(f.xs))+'–'+hm(new Date(f.xe))+'</b></div>';
      });
      soon.forEach(function(f){
        html+='<div style=\"background:#1e293b80;border-left:3px solid #64748b;border-radius:5px;padding:4px 7px;margin:3px 0;font-size:12px;line-height:1.35\">'+
          f.from+(f.term?(' ·T'+f.term):'')+' <span style=\"color:#9ca3af\">'+f.num+'</span><br>'+
          '<span style=\"color:#9ca3af;font-size:11px\">🛬'+hm(new Date(f.land))+(f.st==='landed'?'✓':'')+' → </span><b>'+hm(new Date(f.xs))+'–'+hm(new Date(f.xe))+'</b></div>';
      });
      html+='<div style=\"color:#64748b;font-size:10px;margin-top:5px;line-height:1.4\">🇪🇺 +10–30 мин · 🛂 +20–50 мин · опресн. 60 сек</div>';
      panel.innerHTML=html;
    }).catch(function(e){});
  }
  refresh(); setInterval(refresh, 60000);
})();


// ------ rain-banner: ✕ бутон + авто-скриване след края на дъжда ------
// ui-fix-v3 rain-toast-x
(function(){
  function tend(txt){
    var m=/до\s+(\d{1,2}):(\d{2})/.exec(txt||'');
    if(!m) return null;
    var d=new Date(); d.setHours(+m[1],+m[2],0,0);
    return d.getTime();
  }
  function tick(){
    var el=document.getElementById('rain-banner');
    if(!el) return;
    var end=tend(el.textContent);
    if(end && Date.now()>end+10*60000){ el.remove(); return; }
    if(!el.dataset.rx){
      el.dataset.rx='1';
      var x=document.createElement('span');
      x.textContent=' ✕';
      x.style.cssText='cursor:pointer;padding:0 4px 0 10px;opacity:.85';
      x.onclick=function(ev){ev.stopPropagation();el.remove();};
      el.appendChild(x);
    }
  }
  tick(); setInterval(tick, 30000);
})();


// ------ bak-v4 ------
// (1) старият rain-banner: премахване (ненадеждни данни, дублира прогнозата)
(function(){
  function kill(){ var el=document.getElementById('rain-banner'); if(el) el.remove(); }
  kill(); setInterval(kill, 5000);
})();

// (2) rain chip v2: сегашно състояние + следващ дъжд от един източник (Open-Meteo)
(function(){
  Array.prototype.slice.call(document.querySelectorAll('div')).forEach(function(el){
    var t=el.textContent||'';
    if((t.indexOf('☔ Дъжд от')===0||t.indexOf('☀️ Без дъжд')===0)&&el.style.position==='fixed') el.remove();
  });
  function hm(d){return d.toLocaleTimeString('bg',{hour:'2-digit',minute:'2-digit'});}
  fetch('https://api.open-meteo.com/v1/forecast?latitude=42.695&longitude=23.406&hourly=precipitation_probability,precipitation&forecast_days=2&timezone=Europe%2FSofia')
  .then(function(r){return r.json()}).then(function(d){
    var t=d.hourly.time,p=d.hourly.precipitation,pp=d.hourly.precipitation_probability;
    var now=Date.now(), idxNow=-1;
    for(var i=0;i<t.length;i++){
      var ts=new Date(t[i]+':00').getTime();
      if(ts<=now&&now<ts+3600000){ idxNow=i; break; }
    }
    var chip=document.createElement('div');
    chip.style.cssText='position:fixed;left:8px;bottom:112px;z-index:1500;border-radius:10px;padding:6px 10px;font-family:sans-serif;font-size:12px;font-weight:900;cursor:pointer;box-shadow:0 2px 10px rgba(0,0,0,.5)';
  chip.classList.add('map-chip');
    var rainingNow = idxNow>=0 && p[idxNow]>=0.15;
    if(rainingNow){
      var j=idxNow; while(j<t.length&&p[j]>=0.15) j++;
      var stop=new Date(new Date(t[Math.min(j,t.length-1)]+':00').getTime());
      chip.textContent='🌧️ Вали · спира ~'+hm(stop);
      chip.style.background='#0f2a3af0'; chip.style.color='#7dd3fc'; chip.style.border='1px solid #0ea5e9';
    } else {
      var hit=null;
      for(var i=Math.max(idxNow,0);i<t.length;i++){
        var ts=new Date(t[i]+':00').getTime();
        if(ts>now+12*3600000) break;
        if(ts>now&&((pp[i]>=50&&p[i]>=0.1)||p[i]>=0.4)){ hit=ts; break; }
      }
      if(hit){
        var mins=Math.round((hit-now)/60000);
        var when=mins<60?('след '+mins+' мин'):('след '+Math.floor(mins/60)+'ч '+(mins%60)+'м');
        chip.textContent='☔ Дъжд от '+hm(new Date(hit))+' ('+when+')';
        var urgent=mins<90;
        chip.style.background=urgent?'#3a2510f0':'#10233af0';
        chip.style.color=urgent?'#fbbf24':'#93c5fd';
        chip.style.border='1px solid '+(urgent?'#f59e0b':'#3b82f6');
      } else {
        chip.remove(); return;   // информацията вече е в лентата за времето
        chip.style.background='#111827d0'; chip.style.color='#9ca3af'; chip.style.border='1px solid #374151';
      }
    }
    chip.onclick=function(){ chip.style.display='none'; };
    document.body.appendChild(chip);
  }).catch(function(e){});
})();

// (3) 🚌 входящи автобуси с ETA на първите спирки по коридор
(function(){
  function hm(d){return d.toLocaleTimeString('bg',{hour:'2-digit',minute:'2-digit'});}
  var HEMUS=/(ВАРНА|ШУМЕН|РУСЕ|РАЗГРАД|ТЪРГОВИЩЕ|ВЕЛИКО ТЪРНОВО|В\. ?ТЪРНОВО|ГАБРОВО|ПЛЕВЕН|ЛОВЕЧ|СЕВЛИЕВО|БЯЛА|ДОБРИЧ|СИЛИСТРА|БОТЕВГРАД|ПРАВЕЦ)/i;
  var TRAKIA=/(ПЛОВДИВ|БУРГАС|СТАРА ЗАГОРА|СЛИВЕН|ЯМБОЛ|ХАСКОВО|КЪРДЖАЛИ|ДИМИТРОВГРАД|ПАЗАРДЖИК|АСЕНОВГРАД|НЕСЕБЪР|СЛЪНЧЕВ|ПОМОРИЕ|СОЗОПОЛ)/i;
  var YUG=/(БЛАГОЕВГРАД|САНДАНСКИ|ПЕТРИЧ|ДУПНИЦА|КЮСТЕНДИЛ|БАНСКО|РАЗЛОГ|ГОЦЕ|СОЛУН|АТИНА|КАВАЛА|ДРАМА|СКОПИЕ|СТРУМИЦА|ОХРИД|БИТОЛЯ)/i;
  function corridor(from){
    var f=(from||'').toUpperCase();
    if(HEMUS.test(f)) return {n:'Хемус',stops:[['Експо/Цариградско',-18],['Ботевградско шосе',-12]]};
    if(TRAKIA.test(f)) return {n:'Тракия',stops:[['Експо Център',-15],['Цариградско шосе',-10]]};
    if(YUG.test(f)) return {n:'Юг',stops:[['бул. България',-14],['Хладилника',-9]]};
    return null;
  }
  var chip=document.createElement('div');
  chip.style.cssText='position:fixed;left:8px;bottom:28px;z-index:1500;border-radius:10px;padding:7px 11px;font-family:sans-serif;font-size:13px;font-weight:900;cursor:pointer;box-shadow:0 2px 10px rgba(0,0,0,.5);display:none';
  chip.classList.add('map-chip');
  document.body.appendChild(chip);
  var panel=document.createElement('div');
  panel.id='exit-now-panel';
  panel.style.cssText='position:fixed;left:8px;right:8px;bottom:80px;max-height:55vh;overflow-y:auto;overscroll-behavior:contain;z-index:2500;background:#0b1220f8;color:#e5e7eb;border:1px solid #334155;border-radius:14px;padding:12px;font-family:sans-serif;font-size:13px;display:none;box-shadow:0 6px 30px rgba(0,0,0,.7)';
  panel.classList.add('map-chip');
  document.body.appendChild(panel);
  chip.onclick=function(){ panel.style.display=panel.style.display==='none'?'block':'none'; };
  function refresh(){
    fetch('bus-arrivals.json?v='+Date.now()).then(function(r){return r.json()}).then(function(d){
      var now=new Date(), list=[];
      (d.arrivals||[]).forEach(function(a){
        var m=/^(\d{2}):(\d{2})$/.exec(a.time); if(!m) return;
        var cas=new Date(); cas.setHours(+m[1],+m[2],0,0);
        var diff=(cas-now)/60000;
        if(diff<-25||diff>120) return;
        list.push({cas:cas,diff:diff,from:a.from,intl:a.intl,cor:corridor(a.from)});
      });
      list.sort(function(a,b){return a.cas-b.cas});
      // без дубликати — един и същ курс идва и от разписание, и от живо табло
      var seenB = {};
      list = list.filter(function(x){
        var k = x.from + '|' + x.cas.getTime();
        if(seenB[k]) return false;
        seenB[k] = 1; return true;
      });
      var hot  = list.filter(function(x){return x.diff>=-20 && x.diff<=20}).length;
      var next = list.length - hot;          // предстоящите СЛЕД активните
      if(!list.length){ chip.style.display='none'; panel.style.display='none'; return; }
      chip.style.display='block';
      chip.textContent='🚌 ' + hot + (next ? '+' + next : '');
      chip.title = hot + ' пристигат сега · още ' + next + ' до 2ч';
      if(hot){ chip.style.background='#3a2510f0'; chip.style.color='#fb923c'; chip.style.border='1px solid #ea580c'; }
      else { chip.style.background='#10233af0'; chip.style.color='#93c5fd'; chip.style.border='1px solid #3b82f6'; }
      var html='<div style=\"font-weight:900;font-size:14px;margin-bottom:8px;display:flex;justify-content:space-between\"><span>🚌 Входящи автобуси</span><span style=\"cursor:pointer;padding:2px 10px;color:#94a3b8\" onclick=\"this.parentElement.parentElement.style.display=&quot;none&quot;\">✕</span></div>';
      list.forEach(function(x){
        var urgent=x.diff>=-20&&x.diff<=20;
        var stops='';
        if(x.cor){
          stops=x.cor.stops.map(function(s){
            return s[0]+' ~<b>'+hm(new Date(x.cas.getTime()+s[1]*60000))+'</b>';
          }).join(' → ')+' → ';
        }
        html+='<div style=\"background:'+(urgent?'#3a251080':'#1e293b80')+';border-left:3px solid '+(urgent?'#ea580c':'#64748b')+';border-radius:6px;padding:6px 8px;margin:5px 0\">'+
          (x.intl?'🌍 ':'')+x.from+(x.cor?' <span style=\"color:#64748b\">('+x.cor.n+')</span>':'')+'<br>'+
          '<span style=\"font-size:12px\">'+stops+'ЦАС <b>'+hm(x.cas)+'</b></span></div>';
      });
      html+='<div style=\"color:#64748b;font-size:11px;margin-top:6px\">ETA на спирките = ЦАС час − типичен пробег · оранжево = в прозорец ±20 мин</div>';
      panel.innerHTML=html;
    }).catch(function(e){});
  }
  refresh(); setInterval(refresh, 120000);
})();


// ------ bak-v5 ------
// (2) Централна автогара: реален деманд от пристигащите автобуси
(function(){
  var busState = {recent:0, soon:0, ts:0};

  function pull(){
    fetch('bus-arrivals.json?v='+Date.now()).then(function(r){return r.json()}).then(function(d){
      var fresh = d.updated && (Date.now()-new Date(d.updated).getTime()) < 100*60000;
      if(!fresh){ busState={recent:0,soon:0,ts:Date.now()}; return; }
      var now=new Date(), nowMin=now.getHours()*60+now.getMinutes();
      var recent=0, soon=0;
      (d.arrivals||[]).forEach(function(a){
        var m=/^(\d{1,2}):(\d{2})$/.exec(a.time||''); if(!m) return;
        var delta=(+m[1])*60+(+m[2])-nowMin;
        if(delta<=0 && delta>=-15) recent++;        // слезли са преди <=15 мин
        else if(delta>0 && delta<=25) soon++;       // идват до 25 мин
      });
      busState={recent:recent, soon:soon, ts:Date.now()};
    }).catch(function(e){});
  }
  pull(); setInterval(pull, 120000);

  if(typeof computeScores === 'function'){
    var _origCompute = computeScores;
    computeScores = function(h){
      var s = _origCompute(h);
      try{
        if(s && typeof s['cab_north'] === 'number'){
          // всеки току-що слязъл автобус тежи най-много (хората са на място СЕГА)
          var boost = Math.min(2.6, busState.recent*0.85 + busState.soon*0.65);
          if(boost>0) s['cab_north'] = s['cab_north'] + boost;
        }
      }catch(e){}
      return s;
    };
  }

  // видим маркер защо е горещо — малък надпис в списъка на автогарата
  setInterval(function(){
    var items=document.querySelectorAll('#zone-list .zone-item');
    Array.prototype.slice.call(items).forEach(function(it){
      var nm=it.querySelector('.zone-name');
      if(!nm || nm.textContent.indexOf('Централна автогара')<0) return;
      var sub=it.querySelector('.zone-sub');
      var txt='';
      if(busState.recent) txt='🚌 '+busState.recent+' слезли <15 мин';
      if(busState.soon) txt+=(txt?' · ':'')+busState.soon+' идват <25 мин';
      if(!txt) return;
      if(!sub){
        sub=document.createElement('div');
        sub.className='zone-sub';
        nm.parentElement.appendChild(sub);
      }
      sub.textContent=txt;
    });
  }, 15000);
})();

// (3) ЖП гара: честен статус, докато няма разписание
(function(){
  if(typeof showTransitPopup !== 'function') return;
  var _origTransit = showTransitPopup;
  showTransitPopup = function(zid){
    var r = _origTransit(zid);
    return r;
  };
})();


// ------ bak-v6: жив мост към вътрешния scope ------
(function(){
  window.__liveDemand = {hub:{}, boost:{}};

  function num(x){ return typeof x==='number' && isFinite(x) ? x : 0; }

  function pullFlights(){
    fetch('flight-cache.json?v='+Date.now()).then(function(r){return r.json()}).then(function(d){
      var now=Date.now(), soon=0;
      (d.data||[]).forEach(function(f){
        if(f.flight_status==='cancelled') return;
        var a=f.arrival||{}, land=a.estimated||a.scheduled;
        if(!land) return;
        var lt=new Date(land).getTime(); if(isNaN(lt)) return;
        var xs=lt+12*60000;                       // начало на изходния прозорец
        if(xs>now-20*60000 && xs<now+75*60000) soon++;
      });
      window.__liveDemand.hub.airport = soon ? Math.min(5, 1.0 + soon*0.6) : 0;
      window.__liveDemand.flights = soon;
    }).catch(function(e){});
  }

  function pullBuses(){
    fetch('bus-arrivals.json?v='+Date.now()).then(function(r){return r.json()}).then(function(d){
      var fresh = d.updated && (Date.now()-new Date(d.updated).getTime()) < 100*60000;
      if(!fresh){ window.__liveDemand.hub.cab_north=0; window.__liveDemand.boost.cab_north=0; return; }
      var now=new Date(), nowMin=now.getHours()*60+now.getMinutes(), recent=0, soon=0;
      (d.arrivals||[]).forEach(function(a){
        var m=/^(\d{1,2}):(\d{2})$/.exec(a.time||''); if(!m) return;
        var delta=(+m[1])*60+(+m[2])-nowMin;
        if(delta<=0 && delta>=-15) recent++;
        else if(delta>0 && delta<=25) soon++;
      });
      window.__liveDemand.boost.cab_north = Math.min(2.6, recent*0.85 + soon*0.65);
      window.__liveDemand.hub.cab_north   = (recent+soon) ? Math.min(4.5, 1.0 + recent*0.9 + soon*0.7) : 0;
      window.__liveDemand.buses = {recent:recent, soon:soon};
    }).catch(function(e){});
  }

  function pullTrains(){
    fetch('train-arrivals.json?v='+Date.now()).then(function(r){return r.json()}).then(function(d){
      var fresh = d.updated && (Date.now()-new Date(d.updated).getTime()) < 120*60000;
      if(!fresh){ window.__liveDemand.hub.cjp=0; window.__liveDemand.boost.cjp=0; return; }
      var now=new Date(), nowMin=now.getHours()*60+now.getMinutes(), w=0, n=0;
      (d.arrivals||[]).forEach(function(a){
        var m=/^(\d{1,2}):(\d{2})$/.exec(a.time||''); if(!m) return;
        var delta=(+m[1])*60+(+m[2])+num(a.delay)-nowMin;
        if(delta>=-15 && delta<=30){ w += num(a.weight)||0.5; n++; }
      });
      window.__liveDemand.boost.cjp = Math.min(2.4, w*1.05);
      window.__liveDemand.hub.cjp   = n ? Math.min(4.5, 1.0 + w*1.15) : 0;
      window.__liveDemand.trains = n;
    }).catch(function(e){});
  }

  function pull(){ pullFlights(); pullBuses(); pullTrains(); }
  pull(); setInterval(pull, 120000);

  // прилага живите boost-ове върху нормалните demand точки
  window.__applyLive = function(scores){
    try{
      var b = window.__liveDemand.boost || {};
      if(typeof scores.cab_north === 'number' && b.cab_north) scores.cab_north += b.cab_north;
      if(typeof scores.cjp === 'number' && b.cjp) scores.cjp += b.cjp;
    }catch(e){}
  };

  // КЪРК: хъбовете се състезават с кварталите + наказание за разстояние
  window.__karykLive = function(z, baseKs, ulat, ulng){
    var ks = num(baseKs);
    try{
      var h = (window.__liveDemand.hub||{})[z.id];
      if(typeof h === 'number' && h > 0) ks = Math.max(ks, h);
      if(typeof ulat === 'number' && typeof ulng === 'number'){
        var dx=(z.lat-ulat)*111, dy=(z.lng-ulng)*82;
        var km=Math.sqrt(dx*dx+dy*dy);
        if(km > 5) ks -= Math.min(1.3, (km-5)*0.11);   // далече = губиш време на празно
      }
    }catch(e){}
    return ks;
  };

  // подсказка защо е горещо — в КЪРК банера
  setInterval(function(){
    var el=document.getElementById('karyk-hint');
    if(!el || !document.body.classList.contains('karyk-active')) return;
    var L=window.__liveDemand||{}, bits=[];
    if(L.flights) bits.push('✈️ '+L.flights+' изхода');
    if(L.buses && (L.buses.recent+L.buses.soon)) bits.push('🚌 '+(L.buses.recent+L.buses.soon));
    if(L.trains) bits.push('🚂 '+L.trains);
    if(!bits.length) return;
    if(el.dataset.live === bits.join()) return;
    el.dataset.live = bits.join();
    var tag=el.querySelector('.live-tag');
    if(!tag){ tag=document.createElement('span'); tag.className='live-tag';
              tag.style.cssText='margin-left:8px;font-size:12px;opacity:.85'; el.appendChild(tag); }
    tag.textContent='· '+bits.join(' · ');
  }, 10000);
})();


// ------ bak-v7: rain-banner окончателно ------
// Предишният опит търсеше само #rain-banner. Ако е клас или без id,
// не го хващаше. Сега: по id, по клас И по текстово съдържание.
(function(){
  var RX = /Дъжд\s+около|Дъжд\s+\d{1,2}:\d{2}\s+до/;
  function kill(){
    var hits = [];
    var byId = document.getElementById('rain-banner');
    if(byId) hits.push(byId);
    Array.prototype.push.apply(hits, document.querySelectorAll('.rain-banner,#rain-banner,[data-rain]'));
    // текстов лов: fixed елемент в горната част на екрана с дъждовен текст
    Array.prototype.slice.call(document.querySelectorAll('div,span,section')).forEach(function(el){
      if(el.children.length > 2) return;
      var t = el.textContent || '';
      if(t.length > 90 || !RX.test(t)) return;
      var cs = window.getComputedStyle(el);
      if(cs.position === 'fixed' || cs.position === 'absolute' ||
         (el.parentElement && window.getComputedStyle(el.parentElement).position === 'fixed')) {
        hits.push(el);
      }
    });
    hits.forEach(function(el){ try{ el.remove(); }catch(e){ el.style.display='none'; } });
  }
  kill();
  setInterval(kill, 3000);
  // и при всяка промяна в DOM-а (ако се пресъздава)
  try{
    new MutationObserver(function(){ kill(); })
      .observe(document.body, {childList:true, subtree:true});
  }catch(e){}
})();


// ------ stop-eta-v12: ЧАСОВЕ на крайпътните спирки ------
// Инжектира ETA направо в popup-а на спирката, вместо в отделен панел.
(function(){
  var BUS = {list:[], ts:0};
  var HEMUS=/(ВАРНА|ШУМЕН|РУСЕ|РАЗГРАД|ТЪРГОВИЩЕ|ТЪРНОВО|ГАБРОВО|ПЛЕВЕН|ЛОВЕЧ|СЕВЛИЕВО|БЯЛА|ДОБРИЧ|СИЛИСТРА|БОТЕВГРАД|ПРАВЕЦ)/i;
  var TRAKIA=/(ПЛОВДИВ|БУРГАС|СТАРА ЗАГОРА|СТ\. ?ЗАГОРА|СЛИВЕН|ЯМБОЛ|ХАСКОВО|КЪРДЖАЛИ|ДИМИТРОВГРАД|ПАЗАРДЖИК|АСЕНОВГРАД|НЕСЕБЪР|СЛЪНЧЕВ|ПОМОРИЕ|СОЗОПОЛ)/i;
  var YUG=/(БЛАГОЕВГРАД|САНДАНСКИ|ПЕТРИЧ|ДУПНИЦА|КЮСТЕНДИЛ|БАНСКО|РАЗЛОГ|ГОЦЕ|СОЛУН|АТИНА|КАВАЛА|ДРАМА|СКОПИЕ|СТРУМИЦА|ОХРИД|БИТОЛЯ)/i;

  function corr(from){
    var f=(from||'').toUpperCase();
    if(HEMUS.test(f)) return 'хемус';
    if(TRAKIA.test(f)) return 'тракия';
    if(YUG.test(f)) return 'юг';
    return null;
  }
  function hm(d){return d.toLocaleTimeString('bg',{hour:'2-digit',minute:'2-digit'});}

  function pull(){
    fetch('bus-arrivals.json?v='+Date.now()).then(function(r){return r.json()}).then(function(d){
      var fresh = d.updated && (Date.now()-new Date(d.updated).getTime()) < 150*60000;
      var out=[];
      if(fresh){
        (d.arrivals||[]).forEach(function(a){
          var m=/^(\d{1,2}):(\d{2})$/.exec(a.time||''); if(!m) return;
          var cas=new Date(); cas.setHours(+m[1],+m[2],0,0);
          // ако часът е минал с повече от 3ч, значи е за утре
          if(cas.getTime() < Date.now()-3*3600000) cas.setDate(cas.getDate()+1);
          out.push({cas:cas, from:a.from, c:corr(a.from), intl:a.intl});
        });
      }
      out.sort(function(a,b){return a.cas-b.cas});
      BUS={list:out, ts:Date.now()};
    }).catch(function(e){});
  }
  pull(); setInterval(pull, 180000);

  // коя спирка е и колко минути ПРЕДИ ЦАС минава автобусът оттам
  function stopInfo(txt){
    var t=(txt||'');
    if(/[Ee]xpo|Експо|метро Цариградско|Цариградско шосе/i.test(t)) return {n:'Експо/Цариградско', off:15};
    if(/Ботевградско/i.test(t)) return {n:'Ботевградско шосе', off:12};
    if(/бул\.? ?България|Хладилника/i.test(t)) return {n:'бул. България', off:14};
    return null;
  }
  // кой коридор се обслужва — от самия текст на popup-а
  function stopCorr(txt){
    var t=(txt||'');
    if(/Тракия/i.test(t)) return 'тракия';
    if(/Хемус/i.test(t)) return 'хемус';
    if(/Юг|Струма/i.test(t)) return 'юг';
    return null;
  }

  function enrich(el){
    try{
      if(!el || el.dataset && el.dataset.eta) return;
      var txt = el.textContent || '';
      if(!/Слизане от|Експо|Ботевградско|бул\.? ?България|Цариградско/i.test(txt)) return;
      var si = stopInfo(txt); if(!si) return;
      var sc = stopCorr(txt);
      var now = Date.now();
      var hits = BUS.list.filter(function(b){
        if(sc && b.c !== sc) return false;
        if(!sc && !b.c) return false;
        var pass = b.cas.getTime() - si.off*60000;   // минава през спирката
        return pass > now-12*60000 && pass < now+150*60000;
      }).slice(0,4);

      var html;
      if(!BUS.list.length){
        html = '<div style="margin-top:7px;padding:6px 8px;border-radius:6px;background:rgba(148,163,184,.12);'
             + 'border-left:3px solid #94a3b8;font-size:12px;color:#64748b">🚌 Няма пресни данни от ЦАС</div>';
      } else if(!hits.length){
        html = '<div style="margin-top:7px;padding:6px 8px;border-radius:6px;background:rgba(148,163,184,.12);'
             + 'border-left:3px solid #94a3b8;font-size:12px;color:#64748b">🚌 Няма автобуси в следващите 2.5ч</div>';
      } else {
        var soon = hits[0].cas.getTime()-si.off*60000;
        var mins = Math.round((soon-now)/60000);
        var urgent = mins <= 20;
        var rows = hits.map(function(b){
          var pass = new Date(b.cas.getTime()-si.off*60000);
          var m = Math.round((pass.getTime()-now)/60000);
          var when = m<=0 ? 'сега' : ('след '+m+'м');
          return '<div style="margin:2px 0"><b>'+hm(pass)+'</b> · '+(b.intl?'🌍 ':'')+b.from
               + ' <span style="opacity:.65">('+when+' · ЦАС '+hm(b.cas)+')</span></div>';
        }).join('');
        html = '<div style="margin-top:7px;padding:7px 9px;border-radius:7px;background:'
             + (urgent?'rgba(234,88,12,.14)':'rgba(56,189,248,.10)')
             + ';border-left:3px solid '+(urgent?'#ea580c':'#38bdf8')+';font-size:12px">'
             + '<b style="font-size:12px">🚌 Слизане на '+si.n+'</b>'+rows+'</div>';
      }
      if(el.dataset) el.dataset.eta='1';
      el.insertAdjacentHTML('beforeend', html);
    }catch(e){}
  }

  function scan(){
    /* v12 изключен от v18 */
    /* v12 изключен от v18 */
  }
  scan();
  setInterval(scan, 4000);
  try{ new MutationObserver(function(){ scan(); })
        .observe(document.body,{childList:true,subtree:true}); }catch(e){}
})();


// ------ pool-weather-v15: работно време + температура + изход при дъжд ------
(function(){
  // [делник_отваря, делник_затваря, уикенд_отваря, уикенд_затваря, закрит?]
  var POOLS = {
    pool_spartak:     [7,   21,   8.5, 18,   0],
    pool_diana:       [9.5, 18.5, 9.5, 18.5, 0],
    pool_akademika:   [7,   21,   8,   20,   0],
    pool_madara:      [7,   21.7, 7,   18,   0],
    pool_vazrazhdane: [9,   19,   9,   19,   0],
    pool_varadero:    [9,   19,   9,   19,   0],
    pool_thebeach:    [9,   22,   9,   23.7, 0],
    pool_silvercity:  [7,   22,   7,   22,   0],
    pool_hearts:      [10,  18,   9,   19,   0],
    pool_korali:      [9,   19,   9,   19,   0],
    pool_infinity:    [9,   20,   9,   20,   1],
    pool_sportpalace: [6.5, 19.5, 8,   17,   1]   // ЗАКРИТ — при дъжд печели
  };

  var W = {t:null, rainNow:0, rainSoon:null, cloud:0, ts:0};

  function pullWeather(){
    fetch('https://api.open-meteo.com/v1/forecast?latitude=42.6977&longitude=23.3219'
        + '&current=temperature_2m,precipitation,cloud_cover'
        + '&hourly=precipitation,precipitation_probability,cloud_cover'
        + '&forecast_days=2&timezone=Europe%2FSofia')
    .then(function(r){return r.json()}).then(function(d){
      var c = d.current || {};
      W.t = c.temperature_2m;
      W.rainNow = c.precipitation || 0;
      W.cloud = c.cloud_cover || 0;
      var t=d.hourly.time, p=d.hourly.precipitation, pp=d.hourly.precipitation_probability;
      var now=Date.now(); W.rainSoon=null;
      for(var i=0;i<t.length;i++){
        var ts=new Date(t[i]+':00').getTime();
        if(ts<=now) continue;
        if(ts>now+3*3600000) break;
        if((pp[i]>=55 && p[i]>=0.1) || p[i]>=0.4){ W.rainSoon=ts; break; }
      }
      W.ts=now;
    }).catch(function(e){});
  }
  pullWeather(); setInterval(pullWeather, 900000);   // на 15 мин

  function poolScore(zid){
    var h = POOLS[zid]; if(!h) return null;
    var now = new Date();
    var wknd = (now.getDay()===0 || now.getDay()===6);
    var open = wknd ? h[2] : h[0], close = wknd ? h[3] : h[1];
    var indoor = !!h[4];
    // открит басейн извън сезона (16.09 – 31.05) е затворен → няма работа
    var _mo = now.getMonth()+1, _dd = now.getDate();
    if(!indoor && (_mo < 6 || _mo > 9 || (_mo === 9 && _dd > 15))) return 0;
    var hh = now.getHours() + now.getMinutes()/60;

    // Sport Palace не работи в неделя
    if(zid==='pool_sportpalace' && now.getDay()===0) return 0;
    // затворено -> мъртва зона (но 30 мин преди затваряне има изход)
    if(hh < open - 0.25) return 0;
    if(hh > close + 0.3) return 0;

    if(W.t === null) return null;   // без данни -> не пипаме

    // --- база по температура ---
    var s;
    if(indoor){
      s = 1.0;                                   // закритият е стабилен целогодишно
    } else {
      if(W.t < 22) s = 0.2;
      else if(W.t < 25) s = 0.7;
      else if(W.t < 28) s = 1.3;
      else if(W.t < 32) s = 2.0;
      else s = 2.5;
    }

    // --- следобеден пик ---
    if(hh >= 12 && hh <= 18) s *= 1.25;

    // --- изход в края на деня (последните 45 мин) ---
    if(hh >= close - 0.75 && hh <= close + 0.3) s += indoor ? 0.6 : 1.4;

    if(indoor){
      // при дъжд закритият печели — хората се прехвърлят
      if(W.rainNow >= 0.15) s += 0.8;
      return s;
    }

    // --- ⛈️ ИЗХОД ПРИ ДЪЖД (ключовото) ---
    if(W.rainNow >= 0.15){
      s += 3.2;                                  // валят навън -> масово бягство СЕГА
    } else if(W.rainSoon){
      var mins = (W.rainSoon - Date.now())/60000;
      if(mins <= 20) s += 2.8;                   // първите капки, всички станаха
      else if(mins <= 45) s += 1.9;              // небето почерня, започват да се прибират
      else if(mins <= 90) s += 0.9;
    } else if(W.cloud >= 75 && W.t < 27){
      s += 0.7;                                  // заоблачи се и застудя -> изтичане
    }
    return s;
  }

  // закачаме се към живия мост от v6
  var prev = window.__applyLive;
  window.__applyLive = function(scores){
    try{ if(prev) prev(scores); }catch(e){}
    try{
      for(var zid in POOLS){
        if(typeof scores[zid] !== 'number') continue;
        var ps = poolScore(zid);
        if(ps === null) continue;
        scores[zid] = (ps === 0) ? 0 : Math.max(scores[zid], ps);
      }
    }catch(e){}
  };

  // --- предупреждение: басейните всеки момент ще се изпразнят ---
  var chip=document.createElement('div');
  chip.style.cssText='position:fixed;left:8px;bottom:196px;z-index:1500;border-radius:10px;'
    +'padding:7px 11px;font-family:sans-serif;font-size:13px;font-weight:900;cursor:pointer;'
    +'box-shadow:0 2px 10px rgba(0,0,0,.5);display:none;background:#3a1a10f0;color:#fdba74;'
    +'border:1px solid #ea580c';
  chip.onclick=function(){ chip.style.display='none'; };
  document.body.appendChild(chip);

  function alertTick(){
    if(W.t === null) return;
    var _m = new Date().getMonth()+1, _d = new Date().getDate();
    if(_m < 6 || _m > 9 || (_m === 9 && _d > 15)){ chip.style.display='none'; return; }
    var now=new Date(), hh=now.getHours()+now.getMinutes()/60;
    var wknd=(now.getDay()===0||now.getDay()===6);
    // има ли изобщо отворени открити басейни сега?
    var openCnt=0;
    for(var zid in POOLS){
      var h=POOLS[zid]; if(h[4]) continue;
      var o=wknd?h[2]:h[0], c=wknd?h[3]:h[1];
      if(hh>=o && hh<=c) openCnt++;
    }
    if(!openCnt || W.t < 23){ chip.style.display='none'; return; }

    if(W.rainNow >= 0.15){
      chip.textContent='⛈️ Вали — басейните се изпразват СЕГА';
      chip.style.display='block';
    } else if(W.rainSoon){
      var m=Math.round((W.rainSoon-Date.now())/60000);
      if(m<=45){
        chip.textContent='🌧️ Дъжд след '+m+'м — '+openCnt+' басейна ще излязат';
        chip.style.display='block';
      } else chip.style.display='none';
    } else chip.style.display='none';
  }
  alertTick(); setInterval(alertTick, 60000);
})();


// ------ stop-eta-v18: часове от РАЗПИСАНИЕ + живи данни като бонус ------
(function(){
  var SCHED = null, BUS = [], TRAINS = null;

  function hm(d){ return d.toLocaleTimeString('bg',{hour:'2-digit',minute:'2-digit'}); }
  function mins(d){ return Math.round((d.getTime()-Date.now())/60000); }
  function whenTxt(m){
    if(m <= 0) return 'сега';
    if(m < 60) return 'след '+m+'м';
    return 'след '+Math.floor(m/60)+'ч '+(m%60)+'м';
  }

  // ── коя спирка е (от текста на popup-а и от името в разписанието) ──
  function keyOf(t){
    t = t || '';
    if(/expo|цариградско/i.test(t)) return 'expo';
    if(/ботевградско/i.test(t)) return 'botev';
    if(/бул\.? ?[Бб]ългария|струма|околовръстен/i.test(t)) return 'bulgaria';
    return null;
  }
  var LABEL = { expo:'Експо / Цариградско', botev:'Ботевградско шосе', bulgaria:'бул. България' };

  fetch('bus-schedule.json?v='+Date.now()).then(function(r){return r.json()})
    .then(function(d){ SCHED = d; }).catch(function(){});

  function pullLive(){
    fetch('bus-arrivals.json?v='+Date.now()).then(function(r){return r.json()}).then(function(d){
      var fresh = d.updated && (Date.now()-new Date(d.updated).getTime()) < 4*3600000;
      BUS = [];
      if(!fresh) return;
      (d.arrivals||[]).forEach(function(a){
        var m=/^(\d{1,2}):(\d{2})$/.exec(a.time||''); if(!m) return;
        var t=new Date(); t.setHours(+m[1],+m[2],0,0);
        if(t.getTime() < Date.now()-3*3600000) t.setDate(t.getDate()+1);
        BUS.push({t:t, from:a.from, intl:a.intl});
      });
    }).catch(function(){});
  }
  function pullTrains(){
    fetch('train-arrivals.json?v='+Date.now()).then(function(r){
        setTimeout(function(){
          document.querySelectorAll('.leaflet-popup-content').forEach(function(p){
            if(p.dataset) delete p.dataset.eta18;   // позволяваме повторно обогатяване
            try{ enrich(p); }catch(e){}
          });
        }, 60);return r.json()})
      .then(function(d){ TRAINS = d; }).catch(function(){});
  }
  pullLive(); pullTrains();
  setInterval(function(){ pullLive(); pullTrains(); }, 180000);

  // ── пристигания на дадена спирка по разписание ──
  function fromSchedule(key){
    if(!SCHED || !SCHED.routes) return [];
    var out = [], now = Date.now();
    SCHED.routes.forEach(function(rt){
      if(!/София/i.test(rt.to || '')) return;           // само входящи
      (rt.stops || []).forEach(function(st){
        if(keyOf(st.name) !== key) return;
        (rt.departures || []).forEach(function(dep){
          var m = /^(\d{1,2}):(\d{2})$/.exec(dep); if(!m) return;
          var t = new Date(); t.setHours(+m[1], +m[2], 0, 0);
          t = new Date(t.getTime() + (st.offset_min||0)*60000);
          if(t.getTime() < now - 10*60000) t = new Date(t.getTime() + 864e5);
          if(t.getTime() > now + 5*3600000) return;
          out.push({ t:t, name:(rt.name||'').replace(/\s*→.*/,''), approx:!!rt.approx });
        });
      });
    });
    out.sort(function(a,b){ return a.t - b.t; });
    return out.slice(0, 5);
  }

  function busHTML(key){
    var list = fromSchedule(key);
    if(!list.length){
      return '<div style="margin-top:7px;padding:6px 8px;border-radius:6px;'
           + 'background:rgba(148,163,184,.12);border-left:3px solid #94a3b8;'
           + 'font-size:12px;color:#64748b">🚌 Няма курсове в следващите 5ч</div>';
    }
    var first = mins(list[0].t), urgent = first <= 20;
    var rows = list.map(function(x){
      var m = mins(x.t);
      // има ли живо потвърждение от ЦАС (пристига ~15-20 мин след спирката)
      var conf = BUS.some(function(b){
        return Math.abs((b.t.getTime() - x.t.getTime())/60000 - 18) < 14;
      });
      return '<div style="margin:2px 0"><b>' + hm(x.t) + '</b> · ' + x.name
           + (x.approx ? ' <span style="opacity:.55">≈</span>' : '')
           + (conf ? ' <span style="color:#22c55e">●</span>' : '')
           + ' <span style="opacity:.65">(' + whenTxt(m) + ')</span></div>';
    }).join('');
    return '<div style="margin-top:7px;padding:7px 9px;border-radius:7px;background:'
         + (urgent ? 'rgba(234,88,12,.14)' : 'rgba(56,189,248,.10)')
         + ';border-left:3px solid ' + (urgent ? '#ea580c' : '#38bdf8') + ';font-size:12px">'
         + '<b>🚌 Слизане на ' + LABEL[key] + '</b>' + rows
         + '<div style="opacity:.55;font-size:11px;margin-top:4px">по разписание · ≈ ориентировъчно'
         + (BUS.length ? ' · <span style="color:#22c55e">●</span> потвърдено от ЦАС' : '') + '</div></div>';
  }

  function trainHTML(){
    if(!TRAINS || !TRAINS.arrivals || !TRAINS.arrivals.length){
      return '<div style="margin-top:7px;padding:6px 8px;border-radius:6px;'
           + 'background:rgba(148,163,184,.12);border-left:3px solid #94a3b8;'
           + 'font-size:12px;color:#64748b">🚂 Няма данни от БДЖ в момента</div>';
    }
    var now = Date.now(), list = [];
    TRAINS.arrivals.forEach(function(a){
      var m = /^(\d{1,2}):(\d{2})$/.exec(a.time||''); if(!m) return;
      var t = new Date(); t.setHours(+m[1], +m[2], 0, 0);
      t = new Date(t.getTime() + (a.delay||0)*60000);
      if(t.getTime() < now - 20*60000) t = new Date(t.getTime() + 864e5);
      if(t.getTime() > now + 5*3600000) return;
      list.push({ t:t, from:a.from, train:a.train, delay:a.delay||0, tier:a.tier });
    });
    list.sort(function(a,b){ return a.t - b.t; });
    list = list.slice(0, 5);
    if(!list.length){
      return '<div style="margin-top:7px;padding:6px 8px;border-radius:6px;'
           + 'background:rgba(148,163,184,.12);border-left:3px solid #94a3b8;'
           + 'font-size:12px;color:#64748b">🚂 Няма влакове в следващите 5ч</div>';
    }
    var far = list.filter(function(x){ return x.tier === 'far'; }).length;
    var urgent = mins(list[0].t) <= 20 && list[0].tier === 'far';
    var rows = list.map(function(x){
      var ic = '·';   // еднакъв знак за всички
      return '<div style="margin:2px 0">' + ic + ' <b>' + hm(x.t) + '</b> · ' + x.from
           + ' <span style="opacity:.6">' + x.train + '</span>'
           + (x.delay ? ' <span style="color:#f59e0b">+' + x.delay + 'м</span>' : '')
           + ' <span style="opacity:.65">(' + whenTxt(mins(x.t)) + ')</span></div>';
    }).join('');
    return '<div style="margin-top:7px;padding:7px 9px;border-radius:7px;background:'
         + (urgent ? 'rgba(234,88,12,.14)' : 'rgba(56,189,248,.10)')
         + ';border-left:3px solid ' + (urgent ? '#ea580c' : '#38bdf8') + ';font-size:12px">'
         + '<b>🚂 Пристигащи влакове</b>' + rows
         + '</div>';
  }

  function enrich(el){
    try{
      if(!el || (el.dataset && el.dataset.eta18)) return;
      var txt = el.textContent || '';
      var html = null;

      // ЖП гара
      if(/[Жж][Пп] гара|Централна ЖП|железопът/i.test(txt) || el.querySelector('.bdz-note')){
        html = trainHTML();
        var old = el.querySelector('.bdz-note');
        if(old) old.remove();
      }
      // крайпътни спирки
      if(!html){
        if(!/Слизане от|Вход от/i.test(txt)) return;
        var k = keyOf(txt);
        if(!k) return;
        html = busHTML(k);
      }
      if(el.dataset) el.dataset.eta18 = '1';
      // махаме стария блок от v12, ако е останал
      var prev = el.querySelector('[data-eta12]');
      if(prev) prev.remove();
      el.insertAdjacentHTML('beforeend', html);
    }catch(e){}
  }

  function scan(){
    try{
      document.querySelectorAll('.leaflet-popup-content').forEach(enrich);
      document.querySelectorAll('[data-stop],.stop-card,.zone-detail').forEach(enrich);
    }catch(e){}
  }
  scan();
  setInterval(scan, 4000);
  try{ new MutationObserver(scan).observe(document.body, {childList:true, subtree:true}); }catch(e){}
})();


// ------ cas-sched-v19: Централна автогара смята деманд от РАЗПИСАНИЕТО ------
(function(){
  var SCHED = null;
  fetch('bus-schedule.json?v='+Date.now()).then(function(r){return r.json()})
    .then(function(d){ SCHED = d; }).catch(function(){});

  // пристигания на ЦАС по разписание в прозорец [-20, +30] мин
  function casNow(){
    if(!SCHED || !SCHED.routes) return {recent:0, soon:0, names:[]};
    var now = Date.now(), recent = 0, soon = 0, names = [];
    SCHED.routes.forEach(function(rt){
      if(!/София/i.test(rt.to || '')) return;
      var dur = rt.duration_min || 0;
      (rt.departures || []).forEach(function(dep){
        var m = /^(\d{1,2}):(\d{2})$/.exec(dep); if(!m) return;
        var t = new Date(); t.setHours(+m[1], +m[2], 0, 0);
        t = new Date(t.getTime() + dur*60000);
        var diff = (t.getTime() - now) / 60000;
        if(diff < -180) diff += 1440;          // за вчерашни нощни курсове
        if(diff <= 0 && diff >= -20){ recent++; names.push((rt.name||'').replace(/\s*→.*/,'')); }
        else if(diff > 0 && diff <= 30){ soon++; names.push((rt.name||'').replace(/\s*→.*/,'')); }
      });
    });
    return {recent:recent, soon:soon, names:names.slice(0,4)};
  }

  var prev = window.__applyLive;
  window.__applyLive = function(scores){
    try{ if(prev) prev(scores); }catch(e){}
    try{
      var c = casNow();
      if(typeof scores.cab_north === 'number' && (c.recent || c.soon)){
        // слезлите преди малко тежат най-много — те са на място СЕГА
        var boost = Math.min(3.0, c.recent*0.9 + c.soon*0.55);
        scores.cab_north = Math.max(scores.cab_north, 1.0 + boost);
        window.__casInfo = c;
      }
    }catch(e){}
  };

  // подсказка в списъка защо гори
  setInterval(function(){
    try{
      var c = window.__casInfo; if(!c) return;
      var items = document.querySelectorAll('#zone-list .zone-item, .zone-item');
      Array.prototype.slice.call(items).forEach(function(it){
        var nm = it.querySelector('.zone-name') || it;
        if((nm.textContent||'').indexOf('Централна автогара') < 0) return;
        if(it.dataset && it.dataset.cas === (c.recent+'/'+c.soon)) return;
        if(it.dataset) it.dataset.cas = c.recent+'/'+c.soon;
        var sub = it.querySelector('.cas-sub');
        if(!sub){
          sub = document.createElement('div');
          sub.className = 'cas-sub';
          sub.style.cssText = 'font-size:11px;opacity:.75;margin-top:2px';
          nm.parentElement.appendChild(sub);
        }
        var bits = [];
        if(c.recent) bits.push('🚌 ' + c.recent + ' слезли <20м');
        if(c.soon) bits.push(c.soon + ' идват <30м');
        sub.textContent = bits.join(' · ') + (c.names.length ? ' (' + c.names.join(', ') + ')' : '');
      });
    }catch(e){}
  }, 12000);
})();


// ------ color-scale-v24: цвят още при малък шанс за клиент ------
(function(){
  return; // изключен от v33 — цветовете са в източника
  var orig = window.demandColor;

  // праг -> цвят. Сиво САМО при реално нула.
  var SCALE = [
    [0.35, '#8b95a5', 0.10],   // мъртво — бледо сиво, да не прави каша
    [0.80, '#4aa3c7', 0.20],   // минимален шанс — студено синьо
    [1.30, '#2fa88a', 0.28],   // има шанс — тюркоаз
    [1.90, '#4cba52', 0.34],   // приличен — зелено
    [2.50, '#a3c23a', 0.40],   // добър — жълто-зелено
    [3.10, '#e0a020', 0.46],   // силен — кехлибар
    [3.80, '#ef7a1a', 0.54],   // много силен — оранж
    [99,   '#e33b2e', 0.62]    // пик — червено
  ];

  function pick(s){
    for(var i = 0; i < SCALE.length; i++){
      if(s < SCALE[i][0]) return SCALE[i];
    }
    return SCALE[SCALE.length - 1];
  }

  window.demandColor = function(s, type){
    var out;
    try{ out = orig.apply(this, arguments); }catch(e){ out = {}; }
    try{
      var num = (typeof s === 'number') ? s : parseFloat(s) || 0;
      var p = pick(num), col = p[1], op = p[2];
      if(!out || typeof out !== 'object') out = {};
      // болниците си пазят собствения червен код
      if(type === 'hospital') return out;
      ['fill','color','stroke','border','fillColor','bg'].forEach(function(k){
        if(k in out) out[k] = col;
      });
      if(!('fill' in out)) out.fill = col;
      ['op','opacity','fillOpacity','alpha'].forEach(function(k){
        if(k in out && typeof out[k] === 'number') out[k] = op;
      });
    }catch(e){}
    return out;
  };
})();


// ------ karyk-shrink-v24: КЪРК бутонът да не закрива картата ------
(function(){
  try{
    var st = document.createElement('style');
    st.textContent = '#karyk-banner,#karyk-btn{transform:scale(.6)!important;transform-origin:left bottom!important;opacity:.85!important}#karyk-list,#karyk-sidebar,.karyk-item,.karyk-name,.karyk-score,.karyk-rank,.karyk-sub,.karyk-dot,#karyk-hint{transform:none!important;opacity:1!important}';
    document.head.appendChild(st);
  }catch(e){}
})();


// ------ cas-intl-v26: пристигащи на Централна автогара, вкл. МЕЖДУНАРОДНИ ------
(function(){
  var SCHED = null, LIVE = [];
  var FLAG = {
    'скопие':'🇲🇰','ниш':'🇷🇸','белград':'🇷🇸','солун':'🇬🇷','атина':'🇬🇷',
    'букурещ':'🇷🇴','истанбул':'🇹🇷','одрин':'🇹🇷','киев':'🇺🇦','кишинев':'🇲🇩',
    'виена':'🇦🇹','мюнхен':'🇩🇪','берлин':'🇩🇪','прага':'🇨🇿','будапеща':'🇭🇺'
  };
  function flagFor(name){
    var n = (name||'').toLowerCase();
    for(var k in FLAG){ if(n.indexOf(k) >= 0) return FLAG[k]; }
    return '🌍';
  }
  function hm(d){ return d.toLocaleTimeString('bg',{hour:'2-digit',minute:'2-digit'}); }
  function whenTxt(m){
    if(m <= 0) return 'сега';
    if(m < 60) return 'след ' + m + 'м';
    return 'след ' + Math.floor(m/60) + 'ч ' + (m%60) + 'м';
  }

  fetch('bus-schedule.json?v='+Date.now()).then(function(r){return r.json()})
    .then(function(d){ SCHED = d; }).catch(function(){});

  function pullLive(){
    fetch('bus-arrivals.json?v='+Date.now()).then(function(r){return r.json()}).then(function(d){
      var fresh = d.updated && (Date.now()-new Date(d.updated).getTime()) < 4*3600000;
      LIVE = [];
      if(!fresh) return;
      (d.arrivals||[]).forEach(function(a){
        var m = /^(\d{1,2}):(\d{2})$/.exec(a.time||''); if(!m) return;
        var t = new Date(); t.setHours(+m[1], +m[2], 0, 0);
        if(t.getTime() < Date.now()-3*3600000) t.setDate(t.getDate()+1);
        LIVE.push({t:t, from:a.from, intl:!!a.intl, sector:a.sector||''});
      });
    }).catch(function(){});
  }
  pullLive(); setInterval(pullLive, 180000);

  function casArrivals(){
    var out = [], now = Date.now();
    // 1) живи данни от ЦАС (най-точни)
    LIVE.forEach(function(b){
      var diff = (b.t.getTime()-now)/60000;
      if(diff < -25 || diff > 180) return;
      out.push({t:b.t, name:b.from, intl:b.intl, sector:b.sector, live:true});
    });
    // 2) разписание (винаги налично)
    if(SCHED && SCHED.routes){
      SCHED.routes.forEach(function(rt){
        if(!/София/i.test(rt.to||'')) return;
        var dur = rt.duration_min || 0;
        (rt.departures||[]).forEach(function(dep){
          var m = /^(\d{1,2}):(\d{2})$/.exec(dep); if(!m) return;
          var t = new Date(); t.setHours(+m[1], +m[2], 0, 0);
          t = new Date(t.getTime() + dur*60000);
          var diff = (t.getTime()-now)/60000;
          if(diff < -180) { t = new Date(t.getTime()+864e5); diff += 1440; }
          if(diff < -20 || diff > 180) return;
          var nm = (rt.name||'').replace(/\s*→.*/,'');
          // без дублиране с живите
          var dup = out.some(function(o){
            return o.live && Math.abs((o.t-t)/60000) < 25
                   && o.name.toUpperCase().indexOf(nm.toUpperCase().slice(0,4)) >= 0;
          });
          if(dup) return;
          out.push({t:t, name:nm, intl:!!rt.intl, approx:!!rt.approx, live:false});
        });
      });
    }
    out.sort(function(a,b){ return a.t - b.t; });
    return out;
  }

  function casHTML(){
    var list = casArrivals();
    if(!list.length){
      return '<div style="margin-top:7px;padding:6px 8px;border-radius:6px;'
           + 'background:rgba(148,163,184,.12);border-left:3px solid #94a3b8;'
           + 'font-size:12px;color:#64748b">🚌 Няма пристигащи в следващите 3ч</div>';
    }
    var intl = list.filter(function(x){ return x.intl; });
    var top = list.slice(0, 6);
    var first = Math.round((top[0].t-Date.now())/60000);
    var urgent = first <= 20;
    var rows = top.map(function(x){
      var m = Math.round((x.t-Date.now())/60000);
      return '<div style="margin:2px 0">' + (x.intl ? flagFor(x.name)+' ' : '🚌 ')
           + '<b>' + hm(x.t) + '</b> · ' + x.name
           + (x.approx ? ' <span style="opacity:.5">≈</span>' : '')
           + (x.live ? ' <span style="color:#22c55e">●</span>' : '')
           + (x.sector ? ' <span style="opacity:.6">сек.' + x.sector + '</span>' : '')
           + ' <span style="opacity:.65">(' + whenTxt(m) + ')</span></div>';
    }).join('');
    var intlNote = '';
    return '<div style="margin-top:7px;padding:7px 9px;border-radius:7px;background:'
         + (urgent ? 'rgba(234,88,12,.14)' : 'rgba(56,189,248,.10)')
         + ';border-left:3px solid ' + (urgent ? '#ea580c' : '#38bdf8') + ';font-size:12px">'
         + '<b>🚌 Пристигащи на ЦАС</b>' + rows + intlNote
         + '<div style="opacity:.5;font-size:11px;margin-top:4px">● живо от ЦАС · ≈ ориентировъчно</div></div>';
  }

  function enrich(el){
    try{
      if(!el || (el.dataset && el.dataset.cas26)) return;
      var txt = el.textContent || '';
      if(!/Централна автогара/i.test(txt)) return;
      // приложението вече си има списък с пристигащи -> не дублираме
      if(/по час на пристигане|модел на превозвача|Пристигащи на ЦАС/i.test(txt)) return;
      if(/Слизане от|Вход от/i.test(txt)) return;   // това е спирка, не автогарата
      if(el.dataset) el.dataset.cas26 = '1';
      el.insertAdjacentHTML('beforeend', casHTML());
    }catch(e){}
  }
  function scan(){
    try{
      document.querySelectorAll('.leaflet-popup-content').forEach(enrich);
      document.querySelectorAll('.zone-detail,[data-stop]').forEach(enrich);
    }catch(e){}
  }
  scan(); setInterval(scan, 4000);
  try{ new MutationObserver(scan).observe(document.body, {childList:true, subtree:true}); }catch(e){}
})();


// ------ popup-scroll-v28: popup-ите да не заемат целия екран ------
(function(){
  try{
    var st = document.createElement('style');
    st.textContent = '/*popup-scroll-v28*/.leaflet-popup-content{max-height:52vh!important;overflow-y:auto!important;overflow-x:hidden!important;-webkit-overflow-scrolling:touch;}.leaflet-popup-content::-webkit-scrollbar{width:5px}.leaflet-popup-content::-webkit-scrollbar-thumb{background:rgba(120,140,170,.55);border-radius:3px}.leaflet-popup-content-wrapper{max-height:56vh!important;}';
    document.head.appendChild(st);
  }catch(e){}
})();


// ------ cas-intl-score-v28: скор на международната зона ------
(function(){
  var SCHED = null, LIVE = [];
  fetch('bus-schedule.json?v='+Date.now()).then(function(r){return r.json()})
    .then(function(d){ SCHED = d; }).catch(function(){});
  function pullLive(){
    fetch('bus-arrivals.json?v='+Date.now()).then(function(r){return r.json()}).then(function(d){
      var fresh = d.updated && (Date.now()-new Date(d.updated).getTime()) < 4*3600000;
      LIVE = fresh ? (d.arrivals||[]).filter(function(a){ return a.intl; }) : [];
    }).catch(function(){});
  }
  pullLive(); setInterval(pullLive, 180000);

  function intlNow(){
    var now = new Date(), nowMin = now.getHours()*60 + now.getMinutes();
    var recent = 0, soon = 0, names = [];
    LIVE.forEach(function(a){
      var m = /^(\d{1,2}):(\d{2})$/.exec(a.time||''); if(!m) return;
      var d = (+m[1])*60 + (+m[2]) - nowMin;
      if(d <= 0 && d >= -25){ recent++; names.push(a.from); }
      else if(d > 0 && d <= 40){ soon++; names.push(a.from); }
    });
    if(SCHED && SCHED.routes){
      SCHED.routes.forEach(function(rt){
        if(!rt.intl && !/СКОПИЕ|НИШ|БЕЛГРАД|СОЛУН|АТИНА|БУКУРЕЩ|ИСТАНБУЛ|ОДРИН|ЧОРЛУ|АНКАРА|БУРСА|КИЕВ|КИШИНЕВ|ВИЕНА|МЮНХЕН|БЕРЛИН|ПРАГА|БУДАПЕЩА|ЗАГРЕБ|ЛЮБЛЯНА|ТИРАНА|ПОДГОРИЦА|САРАЕВО|ОХРИД|БИТОЛЯ|СТРУМИЦА|КАВАЛА|ДРАМА/i.test(rt.name||"")) return;
        var dur = rt.duration_min || 0;
        (rt.departures||[]).forEach(function(dep){
          var m = /^(\d{1,2}):(\d{2})$/.exec(dep); if(!m) return;
          var t = (+m[1])*60 + (+m[2]) + dur;
          var d = t - nowMin;
          if(d < -180) d += 1440;
          var nm = (rt.name||'').replace(/\s*→.*/,'');
          if(d <= 0 && d >= -25){ recent++; names.push(nm); }
          else if(d > 0 && d <= 40){ soon++; names.push(nm); }
        });
      });
    }
    return {recent:recent, soon:soon, names:names.slice(0,3)};
  }

  var prev = window.__applyLive;
  window.__applyLive = function(scores){
    try{ if(prev) prev(scores); }catch(e){}
    try{
      if(typeof scores.cas_intl !== 'number') return;
      var c = intlNow();
      // международните носят багаж и почти винаги взимат такси
      var s = c.recent*1.5 + c.soon*0.9;
      scores.cas_intl = s > 0 ? Math.min(5, 0.6 + s) : 0.3;
      window.__intlInfo = c;
    }catch(e){}
  };
})();


// ------ intl-list-v29: международни автобуси + бележка за Подуяне ------
(function(){
  var SCHED = null, LIVE = [];
  var FLAG = {
    'скопие':'🇲🇰','ниш':'🇷🇸','белград':'🇷🇸','солун':'🇬🇷','атина':'🇬🇷',
    'букурещ':'🇷🇴','истанбул':'🇹🇷','одрин':'🇹🇷','киев':'🇺🇦','кишинев':'🇲🇩',
    'виена':'🇦🇹','мюнхен':'🇩🇪','берлин':'🇩🇪','прага':'🇨🇿','будапеща':'🇭🇺',
    'загреб':'🇭🇷','любляна':'🇸🇮','тирана':'🇦🇱','подгорица':'🇲🇪','сараево':'🇧🇦'
  };
  function flagFor(n){
    n = (n||'').toLowerCase();
    for(var k in FLAG){ if(n.indexOf(k) >= 0) return FLAG[k]; }
    return '🌍';
  }
  function hm(d){ return d.toLocaleTimeString('bg',{hour:'2-digit',minute:'2-digit'}); }
  function whenTxt(m){
    if(m <= 0) return 'сега';
    if(m < 60) return 'след ' + m + 'м';
    return 'след ' + Math.floor(m/60) + 'ч ' + (m%60) + 'м';
  }

  fetch('bus-schedule.json?v='+Date.now()).then(function(r){return r.json()})
    .then(function(d){ SCHED = d; }).catch(function(){});
  function pullLive(){
    fetch('bus-arrivals.json?v='+Date.now()).then(function(r){return r.json()}).then(function(d){
      var fresh = d.updated && (Date.now()-new Date(d.updated).getTime()) < 4*3600000;
      LIVE = fresh ? (d.arrivals||[]).filter(function(a){ return a.intl; }) : [];
    }).catch(function(){});
  }
  pullLive(); setInterval(pullLive, 180000);

  function intlList(){
    var out = [], now = Date.now();
    LIVE.forEach(function(a){
      var m = /^(\d{1,2}):(\d{2})$/.exec(a.time||''); if(!m) return;
      var t = new Date(); t.setHours(+m[1], +m[2], 0, 0);
      if(t.getTime() < now-3*3600000) t.setDate(t.getDate()+1);
      var d = (t-now)/60000;
      if(d < -30 || d > 360) return;
      out.push({t:t, name:a.from, live:true, sector:a.sector||''});
    });
    if(SCHED && SCHED.routes){
      SCHED.routes.forEach(function(rt){
        if(!rt.intl && !/СКОПИЕ|НИШ|БЕЛГРАД|СОЛУН|АТИНА|БУКУРЕЩ|ИСТАНБУЛ|ОДРИН|ЧОРЛУ|АНКАРА|БУРСА|КИЕВ|КИШИНЕВ|ВИЕНА|МЮНХЕН|БЕРЛИН|ПРАГА|БУДАПЕЩА|ЗАГРЕБ|ЛЮБЛЯНА|ТИРАНА|ПОДГОРИЦА|САРАЕВО|ОХРИД|БИТОЛЯ|СТРУМИЦА|КАВАЛА|ДРАМА/i.test(rt.name||"")) return;
        var dur = rt.duration_min || 0;
        (rt.departures||[]).forEach(function(dep){
          var m = /^(\d{1,2}):(\d{2})$/.exec(dep); if(!m) return;
          var t = new Date(); t.setHours(+m[1], +m[2], 0, 0);
          t = new Date(t.getTime() + dur*60000);
          if(t.getTime() < now-3*3600000) t = new Date(t.getTime()+864e5);
          var d = (t-now)/60000;
          if(d < -30 || d > 360) return;
          var nm = (rt.name||'').replace(/\s*→.*/,'');
          var dup = out.some(function(o){
            return o.live && Math.abs((o.t-t)/60000) < 40
                && o.name.toUpperCase().slice(0,4) === nm.toUpperCase().slice(0,4);
          });
          if(!dup) out.push({t:t, name:nm, approx:true});
        });
      });
    }
    out.sort(function(a,b){ return a.t-b.t; });
    return out.slice(0, 7);
  }

  function intlHTML(){
    var list = intlList();
    if(!list.length){
      return '<div style="margin-top:7px;padding:6px 8px;border-radius:6px;'
           + 'background:rgba(148,163,184,.12);border-left:3px solid #94a3b8;'
           + 'font-size:12px;color:#64748b">🌍 Няма международни в следващите 6ч</div>';
    }
    var first = Math.round((list[0].t-Date.now())/60000);
    var urgent = first <= 30;
    var rows = list.map(function(x){
      return '<div style="margin:3px 0">' + flagFor(x.name) + ' <b>' + hm(x.t) + '</b> · ' + x.name
           + (x.approx ? ' <span style="opacity:.5">≈</span>' : '')
           + (x.live ? ' <span style="color:#22c55e">●</span>' : '')
           + (x.sector ? ' <span style="opacity:.6">сек.' + x.sector + '</span>' : '')
           + ' <span style="opacity:.65">(' + whenTxt(Math.round((x.t-Date.now())/60000)) + ')</span></div>';
    }).join('');
    return '<div style="margin-top:7px;padding:7px 9px;border-radius:7px;background:'
         + (urgent ? 'rgba(234,88,12,.14)' : 'rgba(56,189,248,.10)')
         + ';border-left:3px solid ' + (urgent ? '#ea580c' : '#38bdf8') + ';font-size:12px">'
         + '<b>🌍 Международни пристигания</b>' + rows
         + ''
         + '● живо от ЦАС · ≈ по разписание на превозвача</div></div>';
  }

  function enrich(el){
    try{
      if(!el || (el.dataset && el.dataset.intl29)) return;
      var txt = el.textContent || '';
      // само в собствения си панел — не в Централна автогара
      if(/Централна автогара/i.test(txt)) return;
      if(/Автогара Юг|Автогара Подуяне/i.test(txt)) return;
      if(/Междунар|Сердика \/ FlixBus|FlixBus/i.test(txt)){
        if(el.dataset) el.dataset.intl29 = '1';
        el.insertAdjacentHTML('beforeend', intlHTML());
        return;
      }
      if(/Автогара Подуяне/i.test(txt)){
        if(el.dataset) el.dataset.intl29 = '1';
        el.insertAdjacentHTML('beforeend',
          '<div style="margin-top:7px;padding:6px 8px;border-radius:6px;'
          + 'background:rgba(148,163,184,.12);border-left:3px solid #94a3b8;'
          + 'font-size:12px;color:#64748b">🚌 Северно/източно направление.<br>'
          + 'Няма публично разписание.</div>');
      }
    }catch(e){}
  }
  function scan(){
    try{
      document.querySelectorAll('.leaflet-popup-content').forEach(enrich);
      document.querySelectorAll('.zone-detail').forEach(enrich);
    }catch(e){}
  }
  scan(); setInterval(scan, 4000);
  try{ new MutationObserver(scan).observe(document.body, {childList:true, subtree:true}); }catch(e){}
})();




// ------ jam-status-v31: "ЗАДРЪСТЕНО СЕГА" само ако наистина е пиков час ------
(function(){
  function inPeak(txt){
    // чете реда "⏰ Пик: 07:30–09:30 делнични" от самия popup
    var m = txt.match(/Пик:\s*([\d:–\-\s и]+)/);
    if(!m) return null;
    var now = new Date();
    var wknd = (now.getDay() === 0 || now.getDay() === 6);
    if(/делнич/i.test(txt) && wknd) return false;      // само в делник
    var cur = now.getHours()*60 + now.getMinutes();
    var ranges = m[1].match(/(\d{1,2}):(\d{2})\s*[–\-]\s*(\d{1,2}):(\d{2})/g) || [];
    if(!ranges.length) return null;
    for(var i = 0; i < ranges.length; i++){
      var p = ranges[i].match(/(\d{1,2}):(\d{2})\s*[–\-]\s*(\d{1,2}):(\d{2})/);
      var a = (+p[1])*60 + (+p[2]), b = (+p[3])*60 + (+p[4]);
      if(cur >= a && cur <= b) return true;
    }
    return false;
  }

  function fix(el){
    try{
      if(!el || (el.dataset && el.dataset.jam31)) return;
      var txt = el.textContent || '';
      if(txt.indexOf('Пик:') < 0) return;
      if(!/ЗАДРЪСТЕНО СЕГА|В МОМЕНТА СВОБОДНО/.test(txt)) return;
      var peak = inPeak(txt);
      if(peak === null) return;
      if(el.dataset) el.dataset.jam31 = '1';
      var html = el.innerHTML;
      if(!peak){
        // извън пиков час: статусът става зелен, а съветът за обратна посока пада
        html = html.replace(/🔴\s*ЗАДРЪСТЕНО СЕГА/g, '🟢 СВОБОДНО (извън пиков час)');
        html = html.replace(/<div[^>]*>💡[^<]*<\/div>/g, '');
      } else {
        html = html.replace(/🟢\s*В МОМЕНТА СВОБОДНО/g, '🔴 ЗАДРЪСТЕНО СЕГА');
        html = html.replace(/💡\s*Карай\s*([←→↔↑↓])\s*обратно\s*—\s*стигаш по-бързо!/g,
                            '💡 Насрещното платно $1 е свободно');
      }
      // отсечка, не точка
      if(html.indexOf('отсечка') < 0){
        html = html.replace(/(⏰\s*Пик:)/,
          '<div style="font-size:11px;color:#64748b;margin:3px 0">'
          + '📍 Маркерът е ориентир за цялата отсечка, не точно място</div>$1');
      }
      el.innerHTML = html;
    }catch(e){}
  }
  function scan(){
    try{ document.querySelectorAll('.leaflet-popup-content').forEach(fix); }catch(e){}
  }
  scan(); setInterval(scan, 3000);
  try{ new MutationObserver(scan).observe(document.body, {childList:true, subtree:true}); }catch(e){}
})();


// ------ flags-ticker-v32: истински знамена + четим тикер ------
(function(){
  // --- 1) emoji флагчета -> картинки (устройството ги рисува като букви) ---
  var RI_LOW = 0x1F1E6, RI_HIGH = 0x1F1FF;
  function pairToCode(s){
    try{
      var a = s.codePointAt(0), b = s.codePointAt(2);
      if(a < RI_LOW || a > RI_HIGH || b < RI_LOW || b > RI_HIGH) return null;
      return String.fromCharCode(97 + (a - RI_LOW)) + String.fromCharCode(97 + (b - RI_LOW));
    }catch(e){ return null; }
  }
  var FLAG_RX = /[\uD83C][\uDDE6-\uDDFF][\uD83C][\uDDE6-\uDDFF]/g;

  function imgFor(code){
    return '<img src="https://flagcdn.com/20x15/' + code + '.png" '
         + 'width="20" height="15" alt="' + code.toUpperCase() + '" '
         + 'style="vertical-align:-2px;border-radius:2px;box-shadow:0 0 0 1px rgba(0,0,0,.25)" '
         + 'onerror="this.replaceWith(document.createTextNode(this.alt))">';
  }

  function swapFlags(root){
    try{
      var sel = '.leaflet-popup-content, .zone-detail, [data-eta18], [data-intl29], '
              + '[data-cas26], .exit-panel, .bus-panel';
      var nodes = (root || document).querySelectorAll(sel);
      Array.prototype.forEach.call(nodes, function(el){
        if(el.dataset && el.dataset.flagged === '1') return;
        var h = el.innerHTML;
        if(!h || !FLAG_RX.test(h)) return;
        FLAG_RX.lastIndex = 0;
        el.innerHTML = h.replace(FLAG_RX, function(m){
          var c = pairToCode(m);
          return c ? imgFor(c) : m;
        });
        if(el.dataset) el.dataset.flagged = '1';
      });
    }catch(e){}
  }

  // --- 2) тикерът: четим текст ---
  function styleTicker(){
    try{
      if(document.getElementById('ticker-style-v32')) return;
      var st = document.createElement('style');
      st.id = 'ticker-style-v32';
      st.textContent =
        '[data-ticker-raw]{color:#e2ecf8!important;font-weight:600!important;'
        + 'text-shadow:0 1px 2px rgba(0,0,0,.55)!important;opacity:1!important;'
        + 'letter-spacing:.2px!important;}'
        + '[data-ticker-raw] *{color:inherit!important;opacity:1!important;}';
      document.head.appendChild(st);
    }catch(e){}
  }

  function tick(){ styleTicker(); swapFlags(); }
  tick();
  setInterval(tick, 2500);
  try{ new MutationObserver(function(){ tick(); })
        .observe(document.body, {childList:true, subtree:true}); }catch(e){}
})();


// ------ zones-tune-v33 ------
(function(){
  var MALLS = {
    paradise:1.18, ring_mall:1.12, the_mall:1.10, serdika:1.10,
    mall_sofia:1.0, bulgaria_mall:1.0, park_center:0.85
  };

  // моловете имат постоянен поток — под по часове (отваряне 10:00, затваряне 22:00)
  function mallFloor(zid){
    var w = MALLS[zid]; if(!w) return null;
    var d = new Date(), h = d.getHours() + d.getMinutes()/60;
    var wknd = (d.getDay() === 0 || d.getDay() === 6);
    var s;
    if(h < 9.5) s = 0.25;                        // затворен
    else if(h < 12) s = 0.9;                     // отваряне, рядко
    else if(h < 15) s = 1.35;                    // обедна вълна
    else if(h < 17.5) s = 1.5;
    else if(h < 20) s = 2.0;                     // следобеден/вечерен пик
    else if(h < 21.5) s = 2.3;                   // преди затваряне — най-силно
    else if(h < 22.4) s = 2.6;                   // изходната вълна
    else s = 0.3;
    if(wknd && h >= 11 && h <= 21) s *= 1.25;    // уикендът е по-силен
    return s * w;
  }

  // Студентски град: жилищен профил, не сесиен.
  // Живущи без коли (нови и чужденци) — като Кръстова вада.
  function studentskiScore(){
    var d = new Date(), h = d.getHours() + d.getMinutes()/60, day = d.getDay();
    var fri = (day === 5), sat = (day === 6), sun = (day === 0);
    var s;
    if(h < 6) s = (fri || sat) ? 1.9 : 0.8;      // нощем навън само в края на седмицата
    else if(h < 9.5) s = 1.5;                    // сутрин на работа/лекции
    else if(h < 16) s = 0.9;
    else if(h < 19) s = 1.3;                     // прибиране
    else if(h < 22) s = fri ? 2.1 : (sat ? 1.9 : 1.35);
    else s = fri ? 2.4 : (sat ? 2.2 : 1.2);      // излизане навън
    if(sun && h > 16) s += 0.4;                  // връщане в неделя вечер
    return s;
  }

  var prev = window.__applyLive;
  window.__applyLive = function(scores){
    try{ if(prev) prev(scores); }catch(e){}
    try{
      for(var zid in MALLS){
        if(typeof scores[zid] !== 'number') continue;
        var f = mallFloor(zid);
        if(f !== null) scores[zid] = Math.max(scores[zid], f);
      }
      if(typeof scores.studentski === 'number'){
        scores.studentski = studentskiScore();
      }
    }catch(e){}
  };

  // ---- надписи върху големите кръгове ----
  function shortName(z){
    var n = (z.name || '').replace(/\([^)]*\)/g, '').trim();
    n = n.replace(/^(жк|ЖК)\s+/, '').replace(/^Мол\s+/i, '').replace(/^Хотели\s+/i, '');
    n = n.replace(/\s*[–—-]\s*.*$/, '');
    var words = n.split(/\s+/).filter(Boolean);
    var out = words.slice(0, 2).join(' ');
    if(out.length > 15) out = words[0];
    if(out.length > 15) out = out.slice(0, 14) + '…';
    return out;
  }
  var LABEL_TYPES = {airport:1, transit:1, mall:1, residential:1, residential_lux:1,
                     hospital:1, university:1, venue:1};

  function addLabels(){
    try{
      var map = window.__leafletMap, Z = window.__ZONES;
      if(!map || !Z || !window.L) return;
      if(map.getZoom() < 12){ 
        if(window.__labelLayer){ map.removeLayer(window.__labelLayer); window.__labelLayer = null; }
        return;
      }
      if(window.__labelLayer) return;                 // вече са сложени
      var lg = L.layerGroup();
      Z.forEach(function(z){
        if(!z.radius || z.radius < 240) return;       // само големите
        if(!LABEL_TYPES[z.type]) return;
        var txt = shortName(z);
        if(!txt) return;
        lg.addLayer(L.marker([z.lat, z.lng], {
          interactive: false,
          icon: L.divIcon({
            className: '',
            html: '<div style="white-space:nowrap;font:600 11px/1.1 system-ui,sans-serif;'
                + 'color:#f2f6fc;text-shadow:0 1px 3px #000,0 0 6px #000;'
                + 'transform:translate(-50%,-50%);pointer-events:none">'
                + (z.icon || '') + ' ' + txt + '</div>',
            iconSize: [0, 0]
          })
        }));
      });
      lg.addTo(map);
      window.__labelLayer = lg;
    }catch(e){}
  }
  function refreshLabels(){
    try{
      var map = window.__leafletMap;
      if(!map) return;
      if(window.__labelLayer){ map.removeLayer(window.__labelLayer); window.__labelLayer = null; }
      addLabels();
    }catch(e){}
  }
  var t = setInterval(function(){
    if(window.__leafletMap && window.__ZONES){
      clearInterval(t);
      addLabels();
      try{ window.__leafletMap.on('zoomend', refreshLabels); }catch(e){}
    }
  }, 700);

  // ---- десктоп/телефон ----
  try{
    var st = document.createElement('style');
    st.id = 'responsive-v33';
    st.textContent =
      '@media (min-width:1024px){'
      + 'body{max-width:1400px;margin:0 auto;}'
      + '#map{height:62vh!important;min-height:520px!important;}'
      + '.leaflet-popup-content{font-size:14px!important;max-height:60vh!important;}'
      + '}'
      + '@media (max-width:480px){'
      + '.leaflet-popup-content{font-size:12.5px!important;}'
      + '.leaflet-popup-content-wrapper{border-radius:12px!important;}'
      + '}'
      + '@media (min-width:1400px){ #map{height:68vh!important;} }';
    document.head.appendChild(st);
  }catch(e){}
})();


// ------ traffic-live-v34: реален трафик (TomTom през mvr-proxy) ------
(function(){
  var EP = 'https://mvr-proxy.mihov-emil.workers.dev/traffic?pts=';
  // отсечките, които следим (същите точки като зоните)
  var SEG = [
    {id:'jam_orl',     lat:42.6906, lng:23.3374, name:'Орлов мост'},
    {id:'jam_tsar',    lat:42.6752, lng:23.3587, name:'Цариградско (Плиска)'},
    {id:'jam_ndk',     lat:42.6655, lng:23.2895, name:'бул. България'},
    {id:'jam_serdika', lat:42.7049, lng:23.3239, name:'бул. Сливница'},
    {id:'jam_evlogi',  lat:42.6845, lng:23.3245, name:'Евлоги Георгиев'},
    {id:'jam_malinov', lat:42.6469, lng:23.3761, name:'Ал. Малинов (метро)'},
    {id:'jam_malinov_s', lat:42.6369, lng:23.3773, name:'Ал. Малинов (юг)'},
    {id:'jam_evlogi_b', lat:42.687, lng:23.3287, name:'Хр. Георгиев (обратно)'},
    {id:'jam_malinov_n', lat:42.6570, lng:23.3705, name:'Ал. Малинов (към Цариградско)'},
    {id:'jam_luiza', lat:42.7, lng:23.3218, name:'бул. Мария Луиза'},
    {id:'jam_tsankov', lat:42.6703, lng:23.351, name:'бул. Драган Цанков'},
    {id:'jam_botev', lat:42.698, lng:23.3157, name:'бул. Христо Ботев'},
    {id:'jam_bg_north', lat:42.6813, lng:23.3197, name:'бул. България (север)'},
    {id:'jam_tsar_air', lat:42.65, lng:23.3945, name:'Цариградско (към летище)'},
    {id:'jam_cherni', lat:42.658, lng:23.3155, name:'бул. Черни връх'}
  ];
  var LIVE = {};      // id -> {cur, free, ratio, closed}
  var LAST = 0, FAILED = 0;

  function pull(){
    if(FAILED >= 3) return;                       // не дъним при липсващ ключ
    var pts = SEG.map(function(s){ return s.lat + ',' + s.lng; }).join(';');
    fetch(EP + encodeURIComponent(pts))
      .then(function(r){ return r.json(); })
      .then(function(d){
        if(d && d.error){ FAILED++; window.__trafficErr = d.error; return; }
        FAILED = 0;
        var pub = [];
        (d.data || []).forEach(function(x, i){
          if(!x || !SEG[i]) return;
          if(!x.err) LIVE[SEG[i].id] = x;
          pub.push({id:SEG[i].id, name:SEG[i].name, data:x});
        });
        window.__trafficData = pub;
        LAST = Date.now();
        try{ if(window.__redrawTraffic) window.__redrawTraffic(); }catch(e){}
      })
      .catch(function(){ FAILED++; });
  }
  // нощем (23:00–06:00) питаме рядко — пътищата са свободни, пестим квота
  // опресняването следва графика на worker-а
  function waitMs(){
    var h = new Date().getHours();
    if(h >= 23 || h < 6) return 3600000;                 // нощ: 60 мин
    if(h >= 21) return 1800000;                          // късна вечер: 30 мин
    if((h >= 8 && h < 10) || (h >= 17 && h < 19)) return 300000;   // пик: 5 мин
    return 600000;                                       // ден: 10 мин
  }
  pull();
  (function schedule(){
    setTimeout(function(){ pull(); schedule(); }, waitMs());
  })();

  // забавяне -> скор
  function scoreOf(x){
    if(!x) return null;
    if(x.closed) return 4.8;
    var r = x.ratio;
    if(r === null || r === undefined) return null;
    if(r >= 0.85) return 0.4;
    if(r >= 0.65) return 1.2;
    if(r >= 0.45) return 2.2;
    if(r >= 0.30) return 3.2;
    return 4.2;
  }
  function label(x){
    if(x.closed) return {t:'⛔ ЗАТВОРЕН УЧАСТЪК', c:'#ef4444'};
    var r = x.ratio;
    if(r >= 0.85) return {t:'🟢 СВОБОДНО', c:'#22c55e'};
    if(r >= 0.65) return {t:'🟡 ЛЕКО ЗАБАВЯНЕ', c:'#eab308'};
    if(r >= 0.45) return {t:'🟠 БАВНО', c:'#f97316'};
    if(r >= 0.30) return {t:'🔴 ЗАДРЪСТЕНО', c:'#ef4444'};
    return {t:'🔴 ТЕЖКО ЗАДРЪСТВАНЕ', c:'#dc2626'};
  }

  // скоровете на зоните следват реалния трафик
  var prev = window.__applyLive;
  window.__applyLive = function(scores){
    try{ if(prev) prev(scores); }catch(e){}
    try{
      if(Date.now() - LAST > 15*60000) return;     // данните са стари -> оставяме модела
      SEG.forEach(function(s){
        var sc = scoreOf(LIVE[s.id]);
        if(sc !== null && typeof scores[s.id] === 'number') scores[s.id] = sc;
      });
    }catch(e){}
  };

  // popup: истински числа вместо прогноза по час
  function fix(el){
    try{
      if(!el) return;
      var txt = el.textContent || '';
      var hit = null;
      for(var i = 0; i < SEG.length; i++){
        var key = SEG[i].name.split(' ')[0];
        if(txt.indexOf(key) >= 0 && /Задръстване|ЗАДРЪСТЕНО|СВОБОДНО|Пик:/i.test(txt)){ hit = SEG[i]; break; }
      }
      if(!hit) return;
      var x = LIVE[hit.id];
      var stamp = x ? ('live' + Math.round((x.ratio||0)*100)) : 'nolive';
      if(el.dataset && el.dataset.tr34 === stamp) return;
      if(el.dataset) el.dataset.tr34 = stamp;

      var old = el.querySelector('.tr34');
      if(old) old.remove();

      var html;
      if(!x || Date.now() - LAST > 15*60000){
        html = '<div class="tr34" style="margin-top:6px;padding:5px 8px;border-radius:6px;'
             + 'background:rgba(148,163,184,.12);border-left:3px solid #94a3b8;font-size:11px;'
             + 'color:#64748b">📡 Няма живи данни за трафика — показаното е по модел</div>';
      } else {
        var L = label(x);
        var pct = Math.round((x.ratio || 0) * 100);
        html = '<div class="tr34" style="margin-top:6px;padding:7px 9px;border-radius:7px;'
             + 'background:rgba(2,6,23,.35);border-left:3px solid ' + L.c + ';font-size:12px">'
             + '<b style="color:' + L.c + '">' + L.t + '</b><br>'
             + '<span style="opacity:.85">' + (x.cur != null ? x.cur : '?') + ' км/ч '
             + 'при нормални ' + (x.free != null ? x.free : '?') + ' км/ч · <b>' + pct + '%</b></span>'
             + '<div style="opacity:.55;font-size:10px;margin-top:3px">TomTom · живо, обновява се на 3 мин</div></div>';
        // старият статус по разписание вече е излишен
        el.innerHTML = el.innerHTML
          .replace(/🔴\s*ЗАДРЪСТЕНО СЕГА/g, '')
          .replace(/🟢\s*СВОБОДНО \(извън пиков час\)/g, '')
          .replace(/🟢\s*В МОМЕНТА СВОБОДНО/g, '');
      }
      el.insertAdjacentHTML('beforeend', html);
    }catch(e){}
  }
  function scan(){
    try{ document.querySelectorAll('.leaflet-popup-content').forEach(fix); }catch(e){}
  }
  scan(); setInterval(scan, 4000);
  try{ new MutationObserver(scan).observe(document.body, {childList:true, subtree:true}); }catch(e){}
})();


// ------ traffic-lines-v35: отсечките като линии по булеварда ------
(function(){
  var LAYER = null, BASE = null;

  function colOf(x){
    if(x.closed) return '#7f1d1d';
    var r = x.ratio;
    if(r === null || r === undefined) return '#64748b';
    if(r >= 0.85) return '#22c55e';
    if(r >= 0.65) return '#84cc16';
    if(r >= 0.45) return '#eab308';
    if(r >= 0.30) return '#f97316';
    return '#dc2626';
  }
  function txtOf(x){
    if(x.closed) return '⛔ ЗАТВОРЕН';
    var r = x.ratio;
    if(r >= 0.85) return '🟢 СВОБОДНО';
    if(r >= 0.65) return '🟡 ЛЕКО ЗАБАВЯНЕ';
    if(r >= 0.45) return '🟠 БАВНО';
    if(r >= 0.30) return '🔴 ЗАДРЪСТЕНО';
    return '🔴 ТЕЖКО';
  }

  // колко закъснение носи отсечката
  function delayTxt(x){
    if(!x.curT || !x.freeT) return '';
    var d = x.curT - x.freeT;
    if(d < 20) return '';
    return ' · +' + (d >= 60 ? Math.round(d/60) + ' мин' : d + ' сек');
  }

  function draw(){
    try{
      var map = window.__leafletMap;
      if(!map || !window.L) return;
      var D = window.__trafficData;
      if(!D || !D.length) return;

      if(LAYER){ map.removeLayer(LAYER); LAYER = null; }
      if(BASE){ map.removeLayer(BASE); BASE = null; }
      BASE = L.layerGroup();
      LAYER = L.layerGroup();

      D.forEach(function(seg){
        var x = seg.data;
        if(!x || x.err || !x.coords || x.coords.length < 2) return;
        var col = colOf(x);
        // тъмна основа — за контраст върху светла карта
        BASE.addLayer(L.polyline(x.coords, {
          color:'#0f172a', weight:11, opacity:0.55, lineCap:'round', interactive:false
        }));
        var pl = L.polyline(x.coords, {
          color: col, weight: 7, opacity: 0.95, lineCap:'round'
        });
        pl.bindPopup(
          '<div style="font-family:sans-serif;min-width:180px">'
          + '<b style="font-size:14px">🚦 ' + seg.name + '</b><br>'
          + '<span style="color:' + col + ';font-weight:900">' + txtOf(x) + '</span>'
          + delayTxt(x) + '<br>'
          + '<span style="font-size:13px">' + (x.cur != null ? x.cur : '?') + ' км/ч '
          + 'при нормални ' + (x.free != null ? x.free : '?') + ' км/ч</span><br>'
          + '<span style="font-size:12px;opacity:.7">'
          + Math.round((x.ratio || 0) * 100) + '% от нормалната скорост</span>'
          + '<div style="font-size:11px;opacity:.55;margin-top:4px">TomTom · на 3 мин</div></div>'
        );
        LAYER.addLayer(pl);
      });

      BASE.addTo(map);
      LAYER.addTo(map);
      LAYER.bringToFront && LAYER.bringToFront();
    }catch(e){}
  }

  // чакаме данните от v34 и картата
  var t = setInterval(function(){
    if(window.__leafletMap && window.__trafficData){ draw(); }
  }, 5000);

  window.__redrawTraffic = draw;
})();


// ------ ui-tune-v36 ------
(function(){

  // ═══ 1) индикатор за трафика ═══
  var chip = document.createElement('div');
  chip.style.cssText = 'position:fixed;left:8px;bottom:240px;z-index:1500;border-radius:10px;'
    + 'padding:6px 10px;font-family:sans-serif;font-size:12px;font-weight:800;cursor:pointer;'
    + 'box-shadow:0 2px 10px rgba(0,0,0,.5);background:#10233af0;color:#93c5fd;'
    + 'border:1px solid #3b82f6';
  chip.textContent = '🚦 трафик…';
  // v40: не се показва — заемаше мястото на автогарата
  chip.onclick = function(){
    var D = window.__trafficData || [];
    var lines = D.map(function(s){
      var x = s.data || {};
      if(x.err) return s.name + ': грешка ' + x.err;
      var n = (x.coords || []).length;
      return s.name + ': ' + (x.cur != null ? x.cur + '/' + x.free + ' км/ч' : 'няма скорост')
           + ' · ' + n + ' точки';
    });
    alert('🚦 Трафик (TomTom)\n\n'
      + (lines.length ? lines.join('\n') : 'НЯМА ДАННИ')
      + '\n\nкарта: ' + (window.__leafletMap ? 'да' : 'НЕ')
      + '\nслой: ' + (window.__trafficLayerOn ? 'да' : 'НЕ')
      + (window.__trafficErr ? ('\nгрешка: ' + window.__trafficErr) : ''));
  };
  setInterval(function(){
    var D = window.__trafficData || [];
    var ok = D.filter(function(s){ return s.data && !s.data.err; }).length;
    var geo = D.filter(function(s){ return s.data && (s.data.coords||[]).length > 1; }).length;
    if(!D.length){ chip.textContent = '🚦 няма данни'; chip.style.color = '#94a3b8'; return; }
    chip.textContent = '🚦 ' + ok + '/' + D.length + ' отсечки'
                     + (geo ? (' · ' + geo + ' линии') : ' · БЕЗ линии');
    chip.style.color = geo ? '#86efac' : '#fbbf24';
  }, 5000);

  // ═══ 2) закръгляне на дългите десетични числа ═══
  var LONG = /\b(\d+)\.(\d{3,})\b/g;
  function roundText(s){
    return s.replace(LONG, function(all){
      var v = parseFloat(all);
      if(!isFinite(v)) return all;
      return (Math.abs(v - Math.round(v)) < 0.05) ? String(Math.round(v)) : v.toFixed(1);
    });
  }
  function roundIn(root){
    try{
      var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
      var n, todo = [];
      while((n = w.nextNode())){
        if(n.nodeValue && LONG.test(n.nodeValue)){ LONG.lastIndex = 0; todo.push(n); }
        LONG.lastIndex = 0;
      }
      todo.forEach(function(t){ t.nodeValue = roundText(t.nodeValue); });
    }catch(e){}
  }
  function roundPass(){
    ['[data-ticker-raw]', '#zone-list', '.zone-item', '.leaflet-popup-content', '#ticker', '.ticker']
      .forEach(function(sel){
        document.querySelectorAll(sel).forEach(roundIn);
      });
    // и суровият текст на тикера, за да не се върне при преизчисляване
    document.querySelectorAll('[data-ticker-raw]').forEach(function(el){
      if(el.dataset.tickerRaw) el.dataset.tickerRaw = roundText(el.dataset.tickerRaw);
    });
  }
  roundPass();
  setInterval(roundPass, 3000);
  try{ new MutationObserver(roundPass).observe(document.body, {childList:true, subtree:true, characterData:true}); }catch(e){}

  // ═══ 3) надписи и на по-малките зони при зуум ═══
  function minRadiusFor(z){
    if(z >= 15) return 0;      // всичко
    if(z >= 14) return 130;
    if(z >= 13) return 190;
    return 240;
  }
  function shortName(zn){
    var n = (zn.name || '').replace(/\([^)]*\)/g, '').trim();
    n = n.replace(/^(жк|ЖК)\s+/, '').replace(/^Мол\s+/i, '').replace(/^Хотели\s+/i, '');
    n = n.replace(/\s*[–—-]\s*.*$/, '').replace(/[⚠🚦]/g, '').trim();
    var w = n.split(/\s+/).filter(Boolean);
    var out = w.slice(0, 2).join(' ');
    if(out.length > 16) out = w[0];
    if(out.length > 16) out = out.slice(0, 15) + '…';
    return out;
  }
  function rebuild(){
    try{
      var map = window.__leafletMap, Z = window.__ZONES;
      if(!map || !Z || !window.L) return;
      if(window.__labelLayer){ map.removeLayer(window.__labelLayer); window.__labelLayer = null; }
      var zoom = map.getZoom();
      if(zoom < 12) return;
      var minR = minRadiusFor(zoom);
      var sc = (window.__lastScores || {});
      var lg = L.layerGroup();
      Z.forEach(function(zn){
        if((zn.radius || 0) < minR) return;
        var txt = shortName(zn);
        if(!txt) return;
        var s = sc[zn.id];
        var badge = (typeof s === 'number' && zoom >= 13)
          ? ('<span style="opacity:.85;font-weight:800"> ' + s.toFixed(1) + '</span>') : '';
        var size = zoom >= 14 ? 11.5 : 11;
        lg.addLayer(L.marker([zn.lat, zn.lng], {
          interactive: false,
          icon: L.divIcon({ className: '', iconSize: [0, 0],
            html: '<div style="white-space:nowrap;font:600 ' + size + 'px/1.1 system-ui,sans-serif;'
                + 'color:#f4f8ff;text-shadow:0 1px 3px #000,0 0 7px #000,0 0 3px #000;'
                + 'transform:translate(-50%,-50%);pointer-events:none">'
                + (zn.icon || '') + ' ' + txt + badge + '</div>' })
        }));
      });
      lg.addTo(map);
      window.__labelLayer = lg;
    }catch(e){}
  }
  var t = setInterval(function(){
    if(window.__leafletMap && window.__ZONES){
      clearInterval(t);
      rebuild();
      try{ window.__leafletMap.on('zoomend', rebuild); }catch(e){}
      setInterval(rebuild, 60000);
    }
  }, 700);

  // пазим последните скорове, за да ги показваме в надписите
  var prev = window.__applyLive;
  window.__applyLive = function(scores){
    try{ if(prev) prev(scores); }catch(e){}
    try{ window.__lastScores = scores; }catch(e){}
  };
})();


// ------ ag-yug-v37: работно време на Автогара Юг ------
(function(){
  function enrich(el){
    try{
      if(!el || (el.dataset && el.dataset.agyug)) return;
      var t = el.textContent || '';
      if(!/Автогара Юг/i.test(t)) return;
      if(el.dataset) el.dataset.agyug = '1';
      var now = new Date(), h = now.getHours() + now.getMinutes()/60;
      var open = (h >= 7.5 && h <= 18.5);
      el.insertAdjacentHTML('beforeend',
        '<div style="margin-top:7px;padding:6px 8px;border-radius:6px;'
        + 'background:rgba(56,189,248,.10);border-left:3px solid #38bdf8;font-size:12px">'
        + '<b>🚌 Автогара Юг</b><br>'
        + 'Работи <b>07:30–18:30</b> · ' + (open ? '<span style="color:#22c55e">отворена</span>'
                                                 : '<span style="color:#94a3b8">затворена</span>')
        + '<br><span style="opacity:.7">Направление Самоков · Боровец · Рила<br>'
        + 'Няма публично разписание · плащане в брой</span></div>');
    }catch(e){}
  }
  function scan(){ try{ document.querySelectorAll('.leaflet-popup-content').forEach(enrich); }catch(e){} }
  scan(); setInterval(scan, 4000);
  try{ new MutationObserver(scan).observe(document.body, {childList:true, subtree:true}); }catch(e){}
})();


// ------ kill-jam-markers-v38: махаме старите точки, линиите ги заместиха ------
(function(){
  var PTS = [
    [42.6906, 23.3374], [42.6752, 23.3587], [42.6655, 23.2895], [42.7049, 23.3239],
    [42.6867, 23.3293], [42.6469, 23.3761], [42.6369, 23.3773]
  ];
  function near(a, b){
    var dx = (a[0]-b[0])*111000, dy = (a[1]-b[1])*82000;
    return Math.sqrt(dx*dx + dy*dy) < 120;
  }
  function sweep(){
    try{
      var map = window.__leafletMap;
      if(!map) return;
      var kill = [];
      map.eachLayer(function(l){
        if(!l || typeof l.getLatLng !== 'function') return;
        if(typeof l.getRadius === 'function') return;      // кръговете остават
        if(l.__isTrafficLine) return;
        var ll = l.getLatLng();
        if(!ll) return;
        for(var i = 0; i < PTS.length; i++){
          if(near([ll.lat, ll.lng], PTS[i])){
            // пазим надписите (те са с iconSize 0)
            var ic = l.options && l.options.icon;
            var sz = ic && ic.options && ic.options.iconSize;
            if(sz && sz[0] === 0 && sz[1] === 0) return;
            kill.push(l);
            return;
          }
        }
      });
      kill.forEach(function(l){ try{ map.removeLayer(l); }catch(e){} });
    }catch(e){}
  }
  sweep();
  setInterval(sweep, 4000);
})();


// ------ airport-panel-v39: червените най-отгоре + цели имена ------
(function(){
  var CSS = '/*airport-panel-v39*/'
    + '.leaflet-popup-content{font-size:12.5px!important;}'
    + '.leaflet-popup-content *{text-overflow:clip!important;overflow:visible!important;'
    + 'max-width:none!important;}'
    + '.v39-hot{order:-1;}'
    + '.v39-head{font:800 11px/1.3 system-ui,sans-serif;color:#fca5a5;'
    + 'padding:4px 2px 2px;letter-spacing:.3px;}';
  try{
    if(!document.getElementById('v39-style')){
      var st = document.createElement('style');
      st.id = 'v39-style';
      st.textContent = CSS;
      document.head.appendChild(st);
    }
  }catch(e){}

  var HOT = /ИЗЛИЗАТ\s+\d{1,2}:\d{2}/;

  function isRow(el){
    var t = el.textContent || '';
    if(!HOT.test(t)) return false;
    if(t.length > 160) return false;          // това е контейнер, не ред
    // редът съдържа номер на полет
    return /[A-Z]{2}\d{3,4}|W6\d{3,4}|FR\d{3,4}/.test(t);
  }

  function lift(panel){
    try{
      if(!panel || (panel.dataset && panel.dataset.v39 === '1')) return;
      var all = panel.querySelectorAll('div,li,tr,section');
      var rows = [];
      Array.prototype.forEach.call(all, function(el){
        if(isRow(el)){
          // взимаме най-външния ред, не вложените парчета
          var p = el.parentElement;
          var outer = el;
          while(p && p !== panel && isRow(p)){ outer = p; p = p.parentElement; }
          if(rows.indexOf(outer) < 0) rows.push(outer);
        }
      });
      if(!rows.length) return;

      // общият родител на редовете
      var parent = rows[0].parentElement;
      if(!parent) return;
      var same = rows.every(function(r){ return r.parentElement === parent; });
      if(!same){
        parent = rows[0].parentElement;
        rows = rows.filter(function(r){ return r.parentElement === parent; });
      }
      if(rows.length < 1) return;

      // заглавие + преместване най-отгоре, в същия ред помежду им
      if(!parent.querySelector('.v39-head')){
        var h = document.createElement('div');
        h.className = 'v39-head';
        h.textContent = '⬤ ИЗЛИЗАТ СЕГА — ' + rows.length + ' полета';
        parent.insertBefore(h, parent.firstChild);
      }
      var anchor = parent.querySelector('.v39-head');
      rows.slice().reverse().forEach(function(r){
        try{ parent.insertBefore(r, anchor.nextSibling); }catch(e){}
      });

      if(panel.dataset) panel.dataset.v39 = '1';
      // и панелът се връща най-горе
      try{ panel.scrollTop = 0; }catch(e){}
    }catch(e){}
  }

  function scan(){
    try{
      document.querySelectorAll('.leaflet-popup-content').forEach(function(el){
        var t = el.textContent || '';
        if(/Излизане на пасажери|Изходи Терминал/i.test(t)) lift(el);
      });
    }catch(e){}
  }
  scan();
  setInterval(scan, 2000);
  try{ new MutationObserver(scan).observe(document.body, {childList:true, subtree:true}); }catch(e){}
})();


// ------ chips-tidy-v41: маха дублиращия чип и разрежда останалите ------
(function(){
  function tidy(){
    try{
      var chips = [];
      Array.prototype.forEach.call(document.querySelectorAll('div'), function(el){
        if(el.children.length > 2) return;
        var cs = window.getComputedStyle(el);
        if(cs.position !== 'fixed') return;
        var t = (el.textContent || '').trim();
        if(!t || t.length > 46) return;
        if(parseFloat(cs.left) > 220) return;              // само лявата колона
        chips.push({el:el, t:t, bottom:parseFloat(cs.bottom) || 0});
      });

      // 1) махаме "N довечера" — дублира по-описателното "N събития"
      var hasEvents = chips.some(function(c){ return /\d+\s*събити/i.test(c.t); });
      chips = chips.filter(function(c){
        if(hasEvents && /довечера/i.test(c.t)){
          try{ c.el.remove(); }catch(e){ c.el.style.display = 'none'; }
          return false;
        }
        return true;
      });

      // 2) разреждаме — 46px стъпка отдолу нагоре
      chips.sort(function(a, b){ return a.bottom - b.bottom; });
      var y = 26;
      chips.forEach(function(c){
        if(c.el.style.display === 'none') return;
        c.el.style.bottom = y + 'px';
        c.el.style.marginBottom = '0';
        y += 46;
      });
    }catch(e){}
  }
  tidy();
  setInterval(tidy, 3000);
  try{ new MutationObserver(tidy).observe(document.body, {childList:true, subtree:true}); }catch(e){}
})();


// ------ night-note-v42: честна бележка за нощния режим ------
(function(){
  function isNight(){ var h = new Date().getHours(); return (h >= 23 || h < 6); }
  function mark(){
    try{
      if(!isNight()) return;
      document.querySelectorAll('.tr34, .leaflet-popup-content').forEach(function(el){
        var t = el.textContent || '';
        if(!/км\/ч|СВОБОДНО|ЗАДРЪСТЕНО|ЗАБАВЯНЕ|БАВНО/.test(t)) return;
        if(el.dataset && el.dataset.night42) return;
        if(el.dataset) el.dataset.night42 = '1';
        el.insertAdjacentHTML('beforeend',
          '<div style="font-size:10.5px;opacity:.5;margin-top:3px">'
          + '🌙 нощен режим — данните се обновяват на час</div>');
      });
    }catch(e){}
  }
  setInterval(mark, 5000);
})();


// ------ visual-v45 ------
(function(){
  // ═══ надписите се появяват по-късно ═══
  window.__labelMinRadius = function(z){
    if(z >= 16) return 0;        // всичко
    if(z >= 15) return 150;
    if(z >= 14) return 260;
    if(z >= 13) return 380;
    return 520;                  // z12 — само най-големите
  };

  // ═══ КЪРК банерът: под заглавието, над картата ═══
  try{
    var st = document.createElement('style');
    st.id = 'v45-style';
    st.textContent =
      '#karyk-banner{position:relative!important;z-index:5!important;'
      + 'max-width:100%!important;box-sizing:border-box!important;'
      + 'transform:none!important;opacity:1!important;'
      + 'margin:4px 6px!important;padding:6px 9px!important;'
      + 'font-size:11.5px!important;line-height:1.35!important;'
      + 'border-radius:8px!important;}'
      + '#karyk-btn{transform:scale(.75)!important;transform-origin:left bottom!important;'
      + 'z-index:1200!important;}'
      // popup: събитията се отделят по-ясно
      + '.leaflet-popup-content>div{margin-bottom:5px!important;}'
      + '.leaflet-popup-content hr{border:0!important;border-top:1px solid rgba(148,163,184,.28)!important;'
      + 'margin:7px 0!important;}';
    document.head.appendChild(st);
  }catch(e){}

  // ═══ бутон за чиста карта ═══
  var clean = false;
  var btn = document.createElement('div');
  btn.id = 'clean-btn';
  btn.textContent = '👁';
  btn.style.cssText = 'position:fixed;right:8px;top:50%;z-index:1400;background:#0b1220e0;'
    + 'color:#cbd5e1;border:1px solid #475569;border-radius:9px;padding:6px 9px;'
    + 'font:700 11px system-ui,sans-serif;cursor:pointer;box-shadow:0 2px 8px rgba(0,0,0,.5)';
  btn.onclick = function(){
    clean = !clean;
    btn.textContent = clean ? '👁' : '👁';
    btn.title = clean ? 'Показва всичко' : 'Чиста карта';
    document.body.classList.toggle('map-clean', clean);
    btn.style.background = clean ? '#1e3a5fe0' : '#0b1220e0';
    try{
      var map = window.__leafletMap;
      if(!map) return;
      if(clean){
        if(window.__labelLayer){ map.removeLayer(window.__labelLayer); window.__labelLayer = null; }
        window.__labelsOff = true;
      } else {
        window.__labelsOff = false;
      }
    }catch(e){}
  };
  document.body.appendChild(btn);

  // ═══ пренаписване на надписите с новите прагове ═══
  function shortName(zn){
    var n = (zn.name || '').replace(/\([^)]*\)/g, '').trim();
    n = n.replace(/^(жк|ЖК)\s+/, '').replace(/^Мол\s+/i, '').replace(/^Хотели\s+/i, '');
    n = n.replace(/\s*[–—-]\s*.*$/, '').replace(/[⚠🚦]/g, '').trim();
    var w = n.split(/\s+/).filter(Boolean);
    var out = w.slice(0, 2).join(' ');
    if(out.length > 16) out = w[0];
    if(out.length > 16) out = out.slice(0, 15) + '…';
    return out;
  }
  function rebuild(){
    try{
      var map = window.__leafletMap, Z = window.__ZONES;
      if(!map || !Z || !window.L) return;
      if(window.__labelLayer){ map.removeLayer(window.__labelLayer); window.__labelLayer = null; }
      if(window.__labelsOff) return;
      var zoom = map.getZoom();
      if(zoom < 12) return;
      var minR = window.__labelMinRadius(zoom);
      var sc = (window.__lastScores || {});
      var lg = L.layerGroup();
      Z.forEach(function(zn){
        if((zn.radius || 0) < minR) return;
        var txt = shortName(zn);
        if(!txt) return;
        var s = sc[zn.id];
        // скорът се показва само отблизо и само ако си заслужава
        var badge = (typeof s === 'number' && zoom >= 15 && s >= 1.2)
          ? ('<span style="opacity:.9"> ' + s.toFixed(1) + '</span>') : '';
        lg.addLayer(L.marker([zn.lat, zn.lng], {
          interactive: false,
          icon: L.divIcon({ className: '', iconSize: [0, 0],
            html: '<div style="white-space:nowrap;font:600 11px/1.1 system-ui,sans-serif;'
                + 'color:#f4f8ff;text-shadow:0 1px 3px #000,0 0 7px #000;'
                + 'transform:translate(-50%,-50%);pointer-events:none">'
                + (zn.icon || '') + ' ' + txt + badge + '</div>' })
        }));
      });
      lg.addTo(map);
      window.__labelLayer = lg;
    }catch(e){}
  }
  window.__rebuildLabels = rebuild;
  var t = setInterval(function(){
    if(window.__leafletMap && window.__ZONES){
      clearInterval(t);
      rebuild();
      try{ window.__leafletMap.on('zoomend', rebuild); }catch(e){}
      setInterval(rebuild, 60000);
    }
  }, 700);
})();


// ------ karyk-list-v46: собствен списък за КЪРК режим ------
(function(){
  var open = false;

  var btn = document.createElement('div');
  btn.id = 'karyk-list-btn';
  btn.textContent = '🥉 КАРЪК';
  btn.style.cssText = 'position:fixed;right:8px;top:calc(50% + 46px);z-index:1400;'
    + 'background:#2a1a05e8;color:#fbbf24;border:1px solid #b45309;border-radius:9px;'
    + 'padding:6px 9px;font:800 11px system-ui,sans-serif;cursor:pointer;'
    + 'box-shadow:0 2px 8px rgba(0,0,0,.55)';
  document.body.appendChild(btn);

  var panel = document.createElement('div');
  panel.style.cssText = 'position:fixed;left:8px;right:8px;bottom:70px;max-height:58vh;'
    + 'overflow-y:auto;z-index:2600;background:#0b1220f8;color:#e5e7eb;'
    + 'border:1px solid #b45309;border-radius:14px;padding:12px;'
    + 'font-family:system-ui,sans-serif;font-size:13px;display:none;'
    + 'box-shadow:0 6px 30px rgba(0,0,0,.75)';
  document.body.appendChild(panel);

  function dist(lat, lng){
    var la = window.userLat, ln = window.userLng;
    if(typeof la !== 'number' || typeof ln !== 'number') return null;
    var dx = (lat - la) * 111, dy = (lng - ln) * 82;
    return Math.sqrt(dx*dx + dy*dy);
  }

  function build(){
    var Z = window.__ZONES || [], S = window.__lastScores || {};
    var rows = [];
    Z.forEach(function(z){
      var s = S[z.id];
      if(typeof s !== 'number' || s <= 0) return;
      if(/^jam_/.test(z.id)) return;                    // задръстванията не са цел
      var d = dist(z.lat, z.lng);
      rows.push({z:z, s:s, d:d});
    });
    // подредба: скор, намален с наказание за разстояние
    rows.forEach(function(r){
      r.rank = r.s - (r.d !== null && r.d > 5 ? Math.min(1.3, (r.d - 5) * 0.11) : 0);
    });
    rows.sort(function(a, b){ return b.rank - a.rank; });
    return rows.slice(0, 14);
  }

  function colorFor(s){
    if(s >= 3.8) return '#ef4444';
    if(s >= 3.0) return '#f97316';
    if(s >= 2.4) return '#f59e0b';
    if(s >= 1.8) return '#a3c23a';
    if(s >= 1.2) return '#4cba52';
    if(s >= 0.7) return '#2fa88a';
    return '#3d8fb5';
  }

  function render(){
    var rows = build();
    var html = '<div style="display:flex;justify-content:space-between;align-items:center;'
      + 'margin-bottom:8px"><b style="font-size:14px;color:#fbbf24">🥉 КАРЪК — къде да ида</b>'
      + '<span id="karyk46-x" style="cursor:pointer;padding:2px 10px;color:#94a3b8;'
      + 'font-size:16px">✕</span></div>';
    if(!rows.length){
      html += '<div style="opacity:.6">Няма данни за зоните в момента.</div>';
    } else {
      rows.forEach(function(r, i){
        var c = colorFor(r.s);
        var km = r.d !== null ? (r.d < 1 ? Math.round(r.d * 1000) + ' м' : r.d.toFixed(1) + ' км') : '';
        html += '<div class="k46row" data-lat="' + r.z.lat + '" data-lng="' + r.z.lng + '" '
          + 'style="display:flex;align-items:center;gap:8px;padding:6px 4px;cursor:pointer;'
          + 'border-bottom:1px solid rgba(148,163,184,.14)">'
          + '<span style="opacity:.5;width:18px;font-size:11px">#' + (i + 1) + '</span>'
          + '<span style="width:9px;height:9px;border-radius:50%;background:' + c + ';flex:0 0 auto"></span>'
          + '<span style="flex:1;min-width:0">' + (r.z.icon || '') + ' ' + r.z.name + '</span>'
          + (km ? '<span style="opacity:.6;font-size:11px;white-space:nowrap">' + km + '</span>' : '')
          + '<b style="color:' + c + ';white-space:nowrap">' + r.s.toFixed(1) + '</b></div>';
      });
      html += '<div style="opacity:.5;font-size:11px;margin-top:7px">'
        + 'Подредено по скор минус загубата от разстоянието. Цъкни ред за фокус на картата.</div>';
    }
    panel.innerHTML = html;
    var x = document.getElementById('karyk46-x');
    if(x) x.onclick = function(){ open = false; panel.style.display = 'none'; };
    Array.prototype.forEach.call(panel.querySelectorAll('.k46row'), function(el){
      el.onclick = function(){
        var la = parseFloat(el.dataset.lat), ln = parseFloat(el.dataset.lng);
        if(window.__focusZone) window.__focusZone(la, ln, 15);
        open = false; panel.style.display = 'none';
      };
    });
  }

  btn.onclick = function(){
    open = !open;
    panel.style.display = open ? 'block' : 'none';
    if(open) render();
  };
  setInterval(function(){ if(open) render(); }, 20000);
})();

// ═══════════════════════════════════════════════
// РАДИАЛНО МЕНЮ (FAB) v2 — звезда с лъчи
// ═══════════════════════════════════════════════
(function(){
  var R = 155, A0 = 90, A1 = 195;   // радиус и дъга (градуси)
  var LBL_X = -178, LBL_GAP = 30;   // колона с етикети
  // ВЪТРЕШЕН пръстен — местата, които раждат клиенти (най-близо до палеца)
  var DESTS = [
    { zone:'airport',   icon:'✈️', label:'Летище' },
    { zone:'cab_north', icon:'🚌', label:'Централна' },
    { zone:'cas_intl',  icon:'🌐', label:'Международна автогара' },
    { zone:'cjp',       icon:'🚂', label:'ЖП гара' },
    { zone:'__zones',   icon:'📋', label:'Зони' },
    { zone:'__event',   icon:'🎫', label:'Следващо събитие' }
  ];
  // ВЪНШЕН пръстен — инструменти (без надписи, иконите са познати)
  var ITEMS = [];   // инструментите вече не са в ветрилото — стоят като чипове
  var wrap, hub, rays, backdrop, built = false, adopted = {};

  function build(){
    if(built) return;
    built = true;
    return buildColumn();   // ветрилото е премахнато — вертикална колона вдясно
  }

  function buildColumn(){
    DESTS.forEach(function(d){
      if(document.getElementById('dest-' + d.zone)) return;
      var b = document.createElement('button');
      b.id = 'dest-' + d.zone;
      b.className = 'tool-btn dest-btn';
      b.innerHTML = d.icon;
      b.title = d.label;
      b.addEventListener('click', function(e){
        e.stopPropagation();
        openFull(d.zone, b);
      });
      document.body.appendChild(b);
    });
  }

  function buildOld(){

    backdrop = document.createElement('div');
    backdrop.id = 'fab-backdrop';
    backdrop.addEventListener('click', function(){ setOpen(false); });
    document.body.appendChild(backdrop);

    wrap = document.createElement('div');
    wrap.id = 'fab-wrap';

    rays = document.createElementNS('http://www.w3.org/2000/svg','svg');
    rays.id = 'fab-rays';
    wrap.appendChild(rays);

    hub = document.createElement('div');
    hub.id = 'fab-hub';
    hub.textContent = '✚';
    hub.title = 'Инструменти';
    hub.addEventListener('click', function(e){
      e.stopPropagation(); e.preventDefault();
      setOpen(!document.body.classList.contains('fab-open'));
    });
    wrap.appendChild(hub);
    document.body.appendChild(wrap);

    makeDests();
    adopt();
    setInterval(adopt, 1200);
  }

  function makeDests(){
    DESTS.forEach(function(d){
      if(document.getElementById('dest-' + d.zone)) return;
      var b = document.createElement('button');
      b.id = 'dest-' + d.zone;
      b.className = 'fab-sat fab-dest';
      b.innerHTML = d.icon;
      b.title = d.label;
      b.addEventListener('click', function(e){
        e.stopPropagation();
        setOpen(false);
        if(d.zone === '__event'){ openFull('__event', b); return; }
        if(d.zone === '__zones'){
          document.body.classList.add('sheet-zones');
          var s = document.getElementById('zone-sidebar');
          if(s) s.scrollTop = 0;
          return;
        }
        goToZone(d.zone);
      });
      wrap.appendChild(b);

      var lb = document.createElement('div');
      lb.className = 'fab-label fab-dest-label';
      lb.setAttribute('data-for', b.id);
      lb.textContent = d.label;
      lb.addEventListener('click', function(e){ e.stopPropagation(); b.click(); });
      wrap.appendChild(lb);
      adopted[b.id] = { el:b, label:lb, dest:true };
    });
  }

  // Всеки избор заема екрана; втори клик по същия бутон го скрива.
  function openFull(zone, btn){
    var cur = document.body.getAttribute('data-full') || '';
    if(cur === zone){ closeFull(); return; }
    closeFull(true);
    document.body.setAttribute('data-full', zone);
    document.querySelectorAll('.dest-btn').forEach(function(x){ x.classList.remove('on'); });
    if(btn) btn.classList.add('on');

    if(zone === '__zones'){
      document.body.classList.add('full-list');
      var s = document.getElementById('zone-sidebar');
      if(s) s.scrollTop = 0;
      return;
    }
    if(zone === '__event'){
      document.body.classList.remove('list-view');
      var p = document.getElementById('next90-panel');
      if(p) p.style.display = 'flex';
      window.next90Open = true;
      if(typeof window.buildNext90 === 'function'){
        window.buildNext90();
      } else {
        var l = document.getElementById('next90-list');
        if(l) l.innerHTML = '<div style="padding:16px;color:#dc2626;font-size:13px">'
          + 'Списъкът не може да се построи.</div>';
      }
      return;
    }
    if(zone === 'airport'){ goToZone('airport'); return; }
    goToZone(zone);
  }

  // Общ прозорец на цял екран за гари/автогари
  function showFullPanel(title, html){
    var w = document.getElementById('zone-full');
    if(!w){
      w = document.createElement('div');
      w.id = 'zone-full';
      w.innerHTML = '<div id="zone-full-box">'
        + '<div id="zone-full-head"><span id="zone-full-title"></span>'
        + '<button id="zone-full-x" aria-label="Затвори">✕</button></div>'
        + '<div id="zone-full-body"></div></div>';
      document.body.appendChild(w);
      w.addEventListener('click', function(e){ if(e.target === w) closeFull(); });
      w.querySelector('#zone-full-x').addEventListener('click', closeFull);
    }
    w.querySelector('#zone-full-title').textContent = title;
    w.querySelector('#zone-full-body').innerHTML = html || '<div style="padding:16px;color:var(--muted)">Няма данни за тази локация.</div>';
    w.style.display = 'flex';
  }

  function closeFull(silent){
    var zf = document.getElementById('zone-full');
    if(zf) zf.style.display = 'none';
    // старият режим „списък" крие картата — чистим го при всяко затваряне
    document.body.classList.remove('list-view');
    document.body.removeAttribute('data-full');
    document.body.classList.remove('full-list');
    document.querySelectorAll('.dest-btn').forEach(function(x){ x.classList.remove('on'); });
    try{ if(typeof closeAirportModal === 'function') closeAirportModal(); }catch(e){}
    try{ var np = document.getElementById('next90-panel'); if(np) np.style.display = 'none'; window.next90Open = false; }catch(e){}
    try{ if(window.map) map.closePopup(); }catch(e){}
  }
  window.closeFull = closeFull;

  // Зуумва картата към следващото събитие, което ражда клиенти
  window.goToNextEvent = function(ev){
    window.__evErr = null;
    window.__evStep = 'start';
    var evs = window.__sevEvents || [];
    var now = Date.now(), PRE = 2*3600000, POST = 45*60000;

    var target = ev;
    if(!target){
      target = evs.filter(function(e){ return (e.s - PRE) <= now && (e.e + POST) > now; })[0]
            || evs.filter(function(e){ return e.s > now; })
                  .sort(function(a,b){ return a.s - b.s; })[0];
    }
    if(!target){ window.__evErr = 'няма събитие'; return; }
    window.__evStep = 'target:' + (target.n || '?');

    // ── координати ──
    var lat = Number(target.lat), lon = Number(target.lon);
    var vv  = String(target.v || '').toLowerCase();

    if(!isFinite(lat) || !isFinite(lon) || lat === 0){
      var zones = window.ZONES || [];
      for(var i = 0; i < zones.length; i++){
        var z = zones[i];
        if(!z || !z.name) continue;
        var zn = String(z.name).toLowerCase();
        if(vv && (vv.indexOf(zn.slice(0, 8)) >= 0 || zn.indexOf(vv.slice(0, 8)) >= 0)){
          lat = Number(z.lat); lon = Number(z.lng);
          window.__evStep = 'зона:' + z.name;
          break;
        }
      }
    }
    if(!isFinite(lat) || !isFinite(lon) || lat === 0){
      var HINTS = [['ндк',42.6866,23.3190],['арена',42.6711,23.3692],['левски',42.6879,23.3396],
                   ['mixtape',42.6866,23.3190],['joy',42.6700,23.3520],['текила',42.6950,23.3280],
                   ['театр',42.6930,23.3260],['theatro',42.6930,23.3260],['експо',42.6520,23.3760],
                   ['expo',42.6520,23.3760],['парадайс',42.6655,23.2895],['paradise',42.6655,23.2895],
                   ['гурко',42.6930,23.3300],['gurko',42.6930,23.3300],['yalta',42.6930,23.3230],
                   ['ялта',42.6930,23.3230],['tech park',42.6640,23.3760],['тех парк',42.6640,23.3760],
                   ['хижа',42.6100,23.2800],['септември',42.6100,23.2800],['gatto',42.6930,23.3260],
                   ['networking',42.6930,23.3300],['премиум',42.6930,23.3300]];
      for(var h = 0; h < HINTS.length; h++){
        if(vv.indexOf(HINTS[h][0]) >= 0){
          lat = HINTS[h][1]; lon = HINTS[h][2];
          window.__evStep = 'ключова дума:' + HINTS[h][0];
          break;
        }
      }
    }
    if(!isFinite(lat) || !isFinite(lon) || lat === 0){
      // център на София, за да има поне ориентир
      lat = 42.6977; lon = 23.3219;
      window.__evStep = 'по подразбиране: център';
    }

    // ── движим картата ──
    try{
      document.body.classList.remove('full-list', 'list-view');
      document.body.removeAttribute('data-full');
      var M = window.map;
      if(!M){ window.__evErr = 'няма карта'; return; }
      var mapEl = document.getElementById('map');
      if(mapEl) mapEl.style.removeProperty('display');
      M.invalidateSize();
      M.setView([lat, lon], 16);
      window.__evStep += ' | преместена';

      var hm = function(t){ return new Date(t).toLocaleTimeString('bg',{hour:'2-digit',minute:'2-digit'}); };
      var d0 = new Date(target.s);
      var nm = String(target.v || target.n || '').replace(/'/g, "");
      var html = '<div style="font:800 13.5px system-ui;color:var(--text);line-height:1.4">🎫 '
        + (target.n || '') + '</div>'
        + '<div style="font-size:12px;color:var(--muted);margin-top:3px">' + (target.v || '') + '</div>'
        + '<div style="font-size:12px;margin-top:6px">📅 '
        + d0.toLocaleDateString('bg',{day:'numeric',month:'long'}) + ' · ' + hm(target.s) + '</div>'
        + '<div style="font-size:12px;font-weight:700;color:#16a34a;margin-top:4px">🚕 вземане '
        + hm(target.e) + '–' + hm(target.e + POST) + '</div>'
        + '<div style="display:flex;gap:6px;margin-top:9px">'
        + '<button onclick="openWaze(\'' + nm + '\',' + lat + ',' + lon + ')" '
        + 'style="flex:1;padding:8px;border-radius:9px;border:1px solid var(--glass-edge);'
        + 'background:var(--glass);color:var(--text);font:700 12px system-ui;cursor:pointer">🚗 Waze</button>'
        + '<button onclick="openGoogleMaps(\'' + nm + '\',' + lat + ',' + lon + ')" '
        + 'style="flex:1;padding:8px;border-radius:9px;border:1px solid var(--glass-edge);'
        + 'background:var(--glass);color:var(--text);font:700 12px system-ui;cursor:pointer">📍 Google</button>'
        + '</div>';
      L.popup({ maxWidth: 280 }).setLatLng([lat, lon]).setContent(html).openOn(M);
      window.__evStep += ' | попъп';

      setTimeout(function(){
        try{
          var stack = parseInt(getComputedStyle(document.documentElement)
                        .getPropertyValue('--stack-h')) || 238;
          var pop = document.querySelector('.leaflet-popup');
          if(pop){
            var r = pop.getBoundingClientRect(), need = stack + 20;
            if(r.top < need) M.panBy([0, r.top - need], {animate:true});
          }
        }catch(e){}
      }, 240);
    }catch(e){
      window.__evErr = String(e && e.message || e) + ' @ ' + window.__evStep;
    }
  };

  function goToZone(id){
    var z = (window.ZONES||[]).find(function(x){ return x.id === id; });
    if(!z){ window.__destErr = 'няма зона ' + id; return; }
    if(document.body.classList.contains('list-view') && typeof window.toggleMapView === 'function')
      window.toggleMapView();
    setTimeout(function(){
      try{
        var M = window.map || map;
        M.invalidateSize();
        M.setView([z.lat, z.lng], id === 'airport' ? 14 : 15);
        if(id === 'airport'){
          if(typeof window.showAirportSchedule === 'function') window.showAirportSchedule();
          else window.__destErr = 'липсва showAirportSchedule';
        } else if(typeof window.showZonePopup === 'function'){
          document.body.classList.remove('full-list');   // списъкът отстъпва на картата
          window.showZonePopup(id);
          // изместваме картата надолу, за да не потъне попъпът под горните ленти
          setTimeout(function(){
            try{
              var stack = parseInt(getComputedStyle(document.documentElement)
                            .getPropertyValue('--stack-h')) || 238;
              var pop = document.querySelector('.leaflet-popup');
              var need = stack + 24;
              if(pop){
                var r = pop.getBoundingClientRect();
                if(r.top < need) M.panBy([0, r.top - need], {animate:true});
              }
            }catch(e){}
          }, 220);
        } else {
          window.__destErr = 'липсва showZonePopup';
        }
      }catch(e){ window.__destErr = String(e && e.message || e); }
    }, 180);
  }

  function adopt(){
    var changed = false;
    ITEMS.forEach(function(it){
      if(adopted[it.id]) return;
      var el = document.getElementById(it.id);
      if(!el) return;
      if(it.id === 'karyk-btn')      el.innerHTML = '🥉';
      if(it.id === 'karyk-list-btn') el.innerHTML = '📋';
      if(it.id === 'clean-btn')      el.innerHTML = '👁';
      el.classList.add('fab-sat');
      el.style.left = '0px'; el.style.top = '0px';
      wrap.appendChild(el);

      var lb = document.createElement('div');
      lb.className = 'fab-label';
      lb.setAttribute('data-for', it.id);
      lb.textContent = it.label;
      lb.addEventListener('click', function(e){ e.stopPropagation(); el.click(); });
      wrap.appendChild(lb);

      el.addEventListener('click', function(){
        setTimeout(function(){ setOpen(false); }, 140);
      });
      adopted[it.id] = { el: el, label: lb };
      changed = true;
    });
    if(changed) layout();
  }

  function layout(){
    var dests = DESTS.map(function(d){ return { id:'dest-' + d.zone }; })
                     .filter(function(it){ return adopted[it.id]; });
    var live  = ITEMS.filter(function(it){ return adopted[it.id]; });
    var n = live.length;
    if(!n && !dests.length) return;
    var open = document.body.classList.contains('fab-open');
    // Ветрило 90°→205°: минава под хоризонтала, за да има място за
    // ЕДРИ бутони (52px) с реален просвет — за работа в движеща се кола.
    var H  = window.innerHeight;
    var R  = Math.max(158, Math.min(192, H * 0.235));
    var A0 = 90, A1 = 205;
    var step = n > 1 ? (A1 - A0) / (n - 1) : 0;

    var pos = [];
    live.forEach(function(it, i){
      var a = (A0 + step * i) * Math.PI / 180;
      pos.push({ x: Math.round(Math.cos(a) * R), y: Math.round(-Math.sin(a) * R) });
    });
    // ВЪТРЕШЕН пръстен: по-малък радиус, изместен на половин стъпка
    var Ri = Math.round(R * 0.88);
    var stepI = dests.length > 1 ? (A1 - A0) / (dests.length - 1) : 0;
    var posI = dests.map(function(it, i){
      var a = (A0 + 7 + stepI * i) * Math.PI / 180;
      return { x: Math.round(Math.cos(a) * Ri), y: Math.round(-Math.sin(a) * Ri) };
    });
    // надписите застават вляво от своя бутон; разместваме само при сблъсък
    var MINGAP = 34, lab = pos.map(function(p){ return p.y; });
    for(var i = lab.length - 2; i >= 0; i--){
      if(lab[i + 1] - lab[i] < MINGAP) lab[i] = lab[i + 1] - MINGAP;
    }

    var lines = '';
    live.forEach(function(it, i){
      var rec = adopted[it.id];
      var dx = open ? pos[i].x : 0, dy = open ? pos[i].y : 0;
      rec.el.style.left = dx + 'px';
      rec.el.style.top  = dy + 'px';
      var lx = open ? dx - 32 : 0, ly = open ? lab[i] : 0;
      rec.label.style.left = lx + 'px';
      rec.label.style.top  = ly + 'px';
      if(open){
        var d = Math.sqrt(dx*dx + dy*dy), k = d ? (1 - 28/d) : 0;
        lines += '<line x1="0" y1="0" x2="' + Math.round(dx*k) + '" y2="' + Math.round(dy*k) + '"/>';
        if(Math.abs(ly - dy) > 6)
          lines += '<line class="fab-link" x1="' + (lx + 4) + '" y1="' + ly + '" x2="' + (dx - 27) + '" y2="' + dy + '"/>';
      }
    });
    // Надписите застават в изправена колона ВЛЯВО ОТ ЦЯЛАТА дъга,
    // иначе се покриват с бутоните под тях. Свързваме ги с тънка линия.
    var LX = -(Ri + 46);
    var labI = posI.map(function(p){ return p.y; });
    for(var q = labI.length - 2; q >= 0; q--){
      if(labI[q + 1] - labI[q] < 34) labI[q] = labI[q + 1] - 34;
    }
    // вътрешният пръстен
    dests.forEach(function(it, i){
      var rec = adopted[it.id];
      var dx = open ? posI[i].x : 0, dy = open ? posI[i].y : 0;
      rec.el.style.left = dx + 'px';
      rec.el.style.top  = dy + 'px';
      rec.label.style.left = (open ? LX : 0) + 'px';
      rec.label.style.top  = (open ? labI[i] : 0) + 'px';
      if(open){
        var d2 = Math.sqrt(dx*dx + dy*dy), k2 = d2 ? (1 - 30/d2) : 0;
        lines += '<line class="fab-inner" x1="0" y1="0" x2="' + Math.round(dx*k2) + '" y2="' + Math.round(dy*k2) + '"/>';
        lines += '<line class="fab-link" x1="' + (LX + 6) + '" y1="' + labI[i] + '" x2="' + (dx - 30) + '" y2="' + dy + '"/>';
      }
    });
    rays.innerHTML = lines;
    if(open){
      var all = live.concat(dests).map(function(it){ return adopted[it.id].label; });
      // 1) никой надпис да не излиза от екрана
      all.forEach(function(l){
        var r = l.getBoundingClientRect();
        if(r.x < 6){
          var cur = parseFloat(l.style.left) || 0;
          l.style.left = (cur + (6 - r.x)) + 'px';
        }
      });
      // 2) ОБЩО разреждане по вертикала — двата пръстена заедно
      var sorted = all.map(function(l){
        return { el:l, top: l.getBoundingClientRect().top, h: l.getBoundingClientRect().height };
      }).sort(function(a,b){ return a.top - b.top; });
      for(var s = 1; s < sorted.length; s++){
        var need = sorted[s-1].top + sorted[s-1].h + 6;
        if(sorted[s].top < need){
          var shift = need - sorted[s].top;
          var cy = parseFloat(sorted[s].el.style.top) || 0;
          sorted[s].el.style.top = (cy + shift) + 'px';
          sorted[s].top += shift;
        }
      }
    }
  }

  function setOpen(v){
    document.body.classList.toggle('fab-open', !!v);
    layout();
  }

  document.addEventListener('keydown', function(e){
    if(e.key === 'Escape' && document.body.classList.contains('fab-open')) setOpen(false);
  });

  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', build);
  else build();
})();

// „Топ:" се сменя на 6 сек между първите три зони
(function(){
  window.__topIdx = 0;
  setInterval(function(){
    var r = window.__topRot;
    if(!r || !r.length) return;
    window.__topIdx = (window.__topIdx + 1) % r.length;
    var el = document.getElementById('tl-hint');
    if(el){ el.style.opacity='0'; setTimeout(function(){ el.textContent = r[window.__topIdx]; el.style.opacity='1'; }, 180); }
  }, 6000);
  var el0 = document.getElementById('tl-hint');
  if(el0) el0.style.transition = 'opacity .18s';
})();

// ═══════════════════════════════════════════════
// ТЕМИ: дневна (класическа) и нощна (неон)
// Логиката на приложението не се променя — само облеклото.
// ═══════════════════════════════════════════════
(function(){
  var KEY = 'bak_theme';                 // 'day' | 'night' | 'auto'

  function autoTheme(){
    var h = new Date().getHours();
    return (h >= 7 && h < 19) ? 'day' : 'night';
  }
  function resolve(){
    var saved = null;
    try{ saved = localStorage.getItem(KEY); }catch(e){}
    if(saved === 'day' || saved === 'night') return saved;
    return autoTheme();
  }
  function apply(t){
    document.body.classList.toggle('theme-night', t === 'night');
    document.body.classList.toggle('theme-day',   t === 'day');
    var b = document.getElementById('theme-btn');
    if(b){
      b.textContent = t === 'night' ? '◐' : '◑';
      b.title = t === 'night' ? 'Дневна тема' : 'Нощна тема';
    }
    document.body.classList.toggle('tiles-dark', t === 'night');
    try{ var kb = document.getElementById('kat-badge'); if(kb && window.__katReload) window.__katReload(); }catch(e){}
    // лентата: задаваме я директно, за да не зависи от реда на CSS правилата
    var tb = document.querySelector('.ticker-bar');
    if(tb){
      tb.style.background = (t === 'night') ? 'rgba(6,16,28,.72)' : 'rgba(255,255,255,.72)';
      tb.style.color      = (t === 'night') ? '#e8eef7' : '#0f1b2d';
    }
    document.querySelectorAll('.tick-item').forEach(function(x){
      x.style.color = (t === 'night') ? '#e8eef7' : '#0f1b2d';
    });
    var m = document.getElementById('map');
    if(m) m.style.filter = 'none';           // филтърът вече е само върху плочките
    try{ if(typeof drawSparkline === 'function') drawSparkline(currentHour); }catch(e){}
  }

  function mount(){
    if(document.getElementById('theme-btn')) return;
    var b = document.createElement('button');
    b.id = 'theme-btn';
    b.addEventListener('click', function(){
      var next = document.body.classList.contains('theme-night') ? 'day' : 'night';
      try{ localStorage.setItem(KEY, next); }catch(e){}
      apply(next);
    });
    document.body.appendChild(b);
    apply(resolve());
    // ако е на автоматичен режим — сверява се на всеки половин час
    setInterval(function(){
      var saved = null;
      try{ saved = localStorage.getItem(KEY); }catch(e){}
      if(saved !== 'day' && saved !== 'night') apply(autoTheme());
    }, 1800000);
  }

  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount);
  else mount();
  window.__setTheme = function(t){ try{ localStorage.setItem(KEY, t); }catch(e){} apply(t); };
})();

// ═══════════════════════════════════════════════
// OVERLAY: картата се простира под стъклените ленти
// ═══════════════════════════════════════════════
(function(){
  function sync(){
    var st = document.getElementById('topstack');
    if(!st) return;
    var h = st.offsetHeight || 200;
    document.documentElement.style.setProperty('--stack-h', h + 'px');
    try{ if(window.map && map.invalidateSize) map.invalidateSize(); }catch(e){}
  }
  function boot(){
    sync();
    setTimeout(sync, 400); setTimeout(sync, 1200);
    window.addEventListener('resize', sync);
    window.addEventListener('orientationchange', function(){ setTimeout(sync, 300); });
    try{ new ResizeObserver(sync).observe(document.getElementById('topstack')); }catch(e){}
  }
  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();

// ═══════════════════════════════════════════════
// Подреден стек с чиповете долу вляво
// Всеки модул си създава свой fixed чип с различно bottom —
// затова се застъпваха. Тук ги събираме в една колона.
// ═══════════════════════════════════════════════
(function(){
  var stack;
  function ensure(){
    if(stack) return stack;
    stack = document.getElementById('chip-stack');
    if(!stack){
      stack = document.createElement('div');
      stack.id = 'chip-stack';
      document.body.appendChild(stack);
    }
    return stack;
  }
  function adopt(){
    var s = ensure();
    var all = document.querySelectorAll('body > div');
    for(var i = 0; i < all.length; i++){
      var el = all[i];
      if(el === s || el.closest('#chip-stack')) continue;
      if(el.id === 'chip-stack' || el.id === 'fab-wrap' || el.id === 'topstack') continue;
      var st = el.style;
      if(st.position !== 'fixed') continue;
      // чип = закачен вляво долу, тесен, не е панел
      if(st.left !== '8px') continue;
      if(!st.bottom) continue;
      if(el.offsetHeight > 90) continue;               // панелите остават на място
      if(el.id && /panel|modal|sidebar/i.test(el.id)) continue;
      s.appendChild(el);
    }
  }
  function boot(){ adopt(); setInterval(adopt, 1500); }
  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();

// ═══════════════════════════════════════════════
// Сгъваеми листове: зони и карък — отделни бутони, отделен скрол
// ═══════════════════════════════════════════════
(function(){
  function stack(){
    var s = document.getElementById('chip-stack');
    if(!s){
      s = document.createElement('div');
      s.id = 'chip-stack';
      document.body.appendChild(s);
    }
    return s;
  }
  function mk(id, label, cls){
    if(document.getElementById(id)) return document.getElementById(id);
    var b = document.createElement('div');
    b.id = id;
    b.className = 'sheet-btn ' + (cls || '');
    b.innerHTML = label + ' <span class="caret">▲</span>';
    stack().appendChild(b);
    return b;
  }
  function count(sel){
    try{ return document.querySelectorAll(sel).length; }catch(e){ return 0; }
  }
  function refresh(){
    var z = document.getElementById('btn-zones');
    if(z){
      var n = count('#zone-sidebar .zone-row');
      z.firstChild.textContent = '📋 Зони' + (n ? ' (' + n + ')' : '') + ' ';
    }
  }
  function boot(){
    var bz = mk('btn-zones', '📋 Зони');
    bz.addEventListener('click', function(){
      document.body.classList.toggle('sheet-zones');
      setTimeout(function(){ try{ map.invalidateSize(); }catch(e){} }, 400);
    });
    var bk = mk('btn-karyk', '🥉 Карък зони');
    bk.addEventListener('click', function(){
      document.body.classList.toggle('sheet-karyk');
    });
    refresh();
    setInterval(refresh, 3000);
  }
  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();

// ═══════════════════════════════════════════════
// Бутон за списъка със зоните (долу вляво)
// ═══════════════════════════════════════════════
(function(){
  function mount(){
    if(document.getElementById('btn-zones')) return;
    var stack = document.getElementById('chip-stack');
    if(!stack){ setTimeout(mount, 400); return; }
    var b = document.createElement('div');
    b.id = 'btn-zones';
    b.className = 'sheet-btn';
    b.innerHTML = '📋 Зони <span class="caret">▲</span>';
    b.addEventListener('click', function(){
      document.body.classList.toggle('sheet-zones');
      if(document.body.classList.contains('sheet-zones')){
        var s = document.getElementById('zone-sidebar');
        if(s) s.scrollTop = 0;
      }
    });
    stack.appendChild(b);
  }
  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount);
  else mount();
})();

// живите полети се опресняват на всеки 10 минути, докато приложението е отворено
(function(){
  setInterval(function(){ try{ loadFlights(); }catch(e){} }, 10 * 60 * 1000);
  document.addEventListener('visibilitychange', function(){
    if(!document.hidden){ try{ loadFlights(); }catch(e){} }
  });
})();

// ═══════════════════════════════════════════════
// Автоматично обновяване на инсталираното приложение
// Без нужда от преинсталиране: щом излезе нова версия,
// service worker-ът се сменя и страницата се презарежда.
// ═══════════════════════════════════════════════
(function(){
  if(!('serviceWorker' in navigator)) return;
  var reloaded = false;
  navigator.serviceWorker.ready.then(function(reg){
    // проверка при отваряне и на всеки 15 минути
    reg.update();
    setInterval(function(){ reg.update(); }, 15 * 60 * 1000);
    document.addEventListener('visibilitychange', function(){
      if(!document.hidden) reg.update();
    });
  }).catch(function(){});
  navigator.serviceWorker.addEventListener('controllerchange', function(){
    if(reloaded) return;
    reloaded = true;
    location.reload();
  });
})();

// ═══════════════════════════════════════════════
// 🌤 ЖИВА ЛЕНТА ЗА ВРЕМЕТО
// Мъничък анимиран пейзаж в банера: слънце/луна, звезди,
// облаци, дъжд, сняг, вятър, хълмове — и от време на време
// минава таксито. Показва и кога се очаква дъжд.
// ═══════════════════════════════════════════════
(function(){
  var cv, ctx, W = 0, H = 0, t = 0, raf = null;
  var state = { rain:0, snow:0, cloud:0.3, wind:0.2, night:false, rainAt:null };

  function mount(){
    var bar = document.getElementById('weather-bar');
    if(!bar){ setTimeout(mount, 500); return; }
    if(document.getElementById('wx-canvas')) return;
    bar.style.position = 'relative';
    cv = document.createElement('canvas');
    cv.id = 'wx-canvas';
    cv.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:0;opacity:.85';
    bar.insertBefore(cv, bar.firstChild);
    Array.prototype.forEach.call(bar.children, function(c){
      if(c !== cv){ c.style.position = 'relative'; c.style.zIndex = '1'; }
    });
    ctx = cv.getContext('2d');
    resize();
    window.addEventListener('resize', resize);
    pullWeather();
    setInterval(pullWeather, 15 * 60 * 1000);
    loop();
  }

  function resize(){
    if(!cv) return;
    var r = cv.getBoundingClientRect();
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = Math.max(200, r.width); H = Math.max(30, r.height);
    cv.width = W * dpr; cv.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function pullWeather(){
    var url = 'https://api.open-meteo.com/v1/forecast?latitude=42.6977&longitude=23.3219'
            + '&current=temperature_2m,precipitation,cloud_cover,wind_speed_10m,is_day,weather_code'
            + '&hourly=precipitation_probability,precipitation,snowfall&forecast_days=2&timezone=Europe%2FSofia';
    fetch(url).then(function(r){ return r.json(); }).then(function(d){
      var c = d.current || {};
      state.night = c.is_day === 0;
      state.cloud = Math.min(1, (c.cloud_cover || 0) / 100);
      state.wind  = Math.min(1, (c.wind_speed_10m || 0) / 40);
      state.rain  = (c.precipitation || 0) > 0 ? Math.min(1, c.precipitation / 3) : 0;
      var code = c.weather_code || 0;
      state.code  = code;
      // WMO кодове → какво реално рисуваме
      state.fog   = (code === 45 || code === 48) ? 1 : 0;
      state.snow  = ((code >= 71 && code <= 77) || (code >= 85 && code <= 86)) ? 0.8 : 0;
      state.storm = (code >= 95) ? 1 : 0;
      var drizzle = (code >= 51 && code <= 57);
      var rainy   = (code >= 61 && code <= 67) || (code >= 80 && code <= 82);
      if(state.snow > 0) state.rain = 0;
      else if(state.storm) state.rain = 1;
      else if(rainy)   state.rain = Math.max(state.rain, code >= 65 ? 1 : 0.6);
      else if(drizzle) state.rain = Math.max(state.rain, 0.3);
      // облачността от кода надделява, ако сензорът мълчи
      if(code === 0) state.cloud = Math.min(state.cloud, 0.05);
      else if(code === 1) state.cloud = Math.max(state.cloud, 0.25);
      else if(code === 2) state.cloud = Math.max(state.cloud, 0.55);
      else if(code === 3) state.cloud = Math.max(state.cloud, 0.9);
      state.desc = (c.weather_code !== undefined) ? wmoText(code) : '';

      // кога се очаква дъжд
      state.rainAt = null;
      state.rainHorizon = 12;                     // гледаме само смяната напред
      try{
        var times = d.hourly.time, prob = d.hourly.precipitation_probability, mm = d.hourly.precipitation;
        var now = Date.now(), limit = now + state.rainHorizon * 3600000;
        for(var i = 0; i < times.length; i++){
          var ts = new Date(times[i]).getTime();
          if(ts < now) continue;
          if(ts > limit) break;                   // отвъд 12ч не ни засяга
          if((prob[i] >= 50) || (mm[i] > 0.15)){
            var inH = Math.round((ts - now) / 3600000);
            state.rainAt = { time: times[i].slice(11,16), prob: prob[i], inH: inH };
            break;
          }
        }
      }catch(e){}
      updateLabel();
    }).catch(function(){});
  }

  // Фаза на луната спрямо референтно новолуние (6 ян 2000, 18:14 UTC).
  // Алгоритъмът на Conway грешеше с до 3 дни — тази сметка е точна до часове.
  var MOON_REF = Date.UTC(2000, 0, 6, 18, 14);
  var MOON_SYN = 29.530588853 * 86400000;      // синодичен месец
  function moonPhase(d){
    var x = (((d || new Date()).getTime() - MOON_REF) % MOON_SYN) / MOON_SYN;
    return x < 0 ? x + 1 : x;                  // 0 новолуние … .5 пълнолуние … 1
  }
  function moonEmoji(p){
    if(p < .0625 || p >= .9375) return '🌑';
    if(p < .1875) return '🌒';
    if(p < .3125) return '🌓';
    if(p < .4375) return '🌔';
    if(p < .5625) return '🌕';
    if(p < .6875) return '🌖';
    if(p < .8125) return '🌗';
    return '🌘';
  }

  function wmoText(c){
    if(c === 0) return 'ясно небе';
    if(c === 1) return 'предимно ясно';
    if(c === 2) return 'разкъсана облачност';
    if(c === 3) return 'облачно';
    if(c === 45 || c === 48) return 'мъгла';
    if(c >= 51 && c <= 57) return 'ръмеж';
    if(c >= 61 && c <= 65) return 'дъжд';
    if(c === 66 || c === 67) return 'леден дъжд';
    if(c >= 71 && c <= 77) return 'сняг';
    if(c >= 80 && c <= 82) return 'превалявания';
    if(c === 85 || c === 86) return 'снеговалеж';
    if(c >= 95) return 'гръмотевична буря';
    return '';
  }

  function updateLabel(){
    var el = document.getElementById('wb-boost') || document.getElementById('wb-desc');
    if(!el) return;
    var chip = document.getElementById('wx-rain-when');
    if(!chip){
      chip = document.createElement('span');
      chip.id = 'wx-rain-when';
      chip.style.cssText = 'margin-left:auto;font-size:12.5px;font-weight:800;white-space:nowrap;position:relative;z-index:1';
      var bar = document.getElementById('weather-bar');
      if(bar) bar.appendChild(chip);
    }
    if(state.rain > 0){
      chip.textContent = 'вали';
      chip.style.color = '#0284c7';
    } else if(state.rainAt){
      var a = state.rainAt;
      chip.textContent = '🌧 ' + a.time + (a.inH <= 3 ? ' (след ' + a.inH + 'ч)' : '');
      chip.title = 'Очакван дъжд в ' + a.time + ' · ' + a.prob + '% вероятност';
      chip.style.color = a.inH <= 3 ? '#dc2626' : 'var(--amber)';
    } else {
      chip.textContent = '🌂 сухо';
      chip.title = 'Без дъжд в следващите ' + (state.rainHorizon || 12) + ' часа';
      chip.style.color = 'var(--muted)';
    }

    // иконата вляво следва реалното време, а не статична емоджи
    var ic = document.getElementById('wb-icon');
    if(ic){
      // ясно небе → нищо (пейзажът вече рисува слънце/луна)
      ic.textContent = state.storm ? '⛈'
                     : state.fog   ? '🌫'
                     : state.snow > 0 ? '🌨'
                     : state.rain > 0 ? '🌧'
                     : state.cloud > .75 ? '☁️'
                     : state.cloud > .35 ? '⛅'
                     : '';
      ic.title = state.night ? ('Лунна фаза ' + Math.round(moonPhase()*100) + '%') : '';
    }
  }

  // ── частици ──
  var drops = [], flakes = [], stars = [], clouds = [];
  function seed(){
    drops = []; flakes = []; stars = []; clouds = [];
    for(var i=0;i<70;i++) drops.push({x:Math.random()*W, y:Math.random()*H, v:2+Math.random()*2.5});
    for(var j=0;j<40;j++) flakes.push({x:Math.random()*W, y:Math.random()*H, v:.3+Math.random()*.6, r:1+Math.random()*1.5, p:Math.random()*6});
    for(var k=0;k<40;k++) stars.push({x:Math.random()*W, y:Math.random()*H*.6, r:Math.random()*1.1, tw:Math.random()*6});
    for(var m=0;m<5;m++) clouds.push({x:Math.random()*W, y:3+Math.random()*(H*.4), s:.5+Math.random()*.8, v:.08+Math.random()*.12});
  }

  var taxi = { x: -80, active:false, next: 120, dir: -1 };   // редува посоката
  var plane = { x: -40, y: 8, active:false, next: 400 };

  function loop(){
    if(!ctx){ return; }
    if(!drops.length || drops[0].x > W) seed();
    t++;
    ctx.clearRect(0,0,W,H);

    // небе
    var g = ctx.createLinearGradient(0,0,0,H);
    if(state.night){ g.addColorStop(0,'rgba(8,16,34,.55)'); g.addColorStop(1,'rgba(14,26,48,.30)'); }
    else { g.addColorStop(0,'rgba(150,205,255,.30)'); g.addColorStop(1,'rgba(220,240,255,.12)'); }
    ctx.fillStyle = g; ctx.fillRect(0,0,W,H);

    // звезди нощем — колкото по-малко облаци, толкова по-ярки;
    // при разкъсана облачност надничат между тях
    if(state.night && state.cloud < 0.92){
      var starVis = 1 - state.cloud * 0.85;
      stars.forEach(function(s){
        var a = (.55 + .4*Math.sin((t + s.tw*30)/40)) * starVis;
        if(a <= 0.06) return;
        ctx.fillStyle = 'rgba(255,255,255,' + a.toFixed(2) + ')';
        ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, 6.28); ctx.fill();
        if(s.r > .9 && a > .5){          // лек блясък на по-едрите
          ctx.strokeStyle = 'rgba(255,255,255,' + (a*.4).toFixed(2) + ')';
          ctx.lineWidth = .6;
          ctx.beginPath();
          ctx.moveTo(s.x - s.r*2.4, s.y); ctx.lineTo(s.x + s.r*2.4, s.y);
          ctx.moveTo(s.x, s.y - s.r*2.4); ctx.lineTo(s.x, s.y + s.r*2.4);
          ctx.stroke();
        }
      });
    }

    // слънце / луна
    var cx = W*.045, cy = H*.26, R = Math.min(8, H*.20);
    if(state.night){
      var ph = moonPhase();
      var illum  = (1 - Math.cos(2 * Math.PI * ph)) / 2;   // 0 нова … 1 пълна
      var waxing = ph < 0.5;
      var sgn    = waxing ? 1 : -1;                        // осветената страна
      var f      = 2 * illum - 1;                          // -1 сърп … +1 пълна

      // тъмният диск
      ctx.fillStyle = 'rgba(26,34,54,.6)';
      ctx.beginPath(); ctx.arc(cx, cy, R, 0, 6.28); ctx.fill();

      // Осветената част: външен ръб + терминатор.
      // Терминаторът е елипса с полуос f·R — точно, за всяка фаза.
      ctx.fillStyle = 'rgba(238,243,252,.96)';
      ctx.beginPath();
      var ma, mx, my, mfirst = true;
      for(ma = -Math.PI/2; ma <= Math.PI/2 + 0.01; ma += 0.12){
        mx = sgn * R * Math.cos(ma); my = R * Math.sin(ma);
        if(mfirst){ ctx.moveTo(cx + mx, cy + my); mfirst = false; }
        else ctx.lineTo(cx + mx, cy + my);
      }
      for(ma = Math.PI/2; ma >= -Math.PI/2 - 0.01; ma -= 0.12){
        mx = sgn * f * R * Math.cos(ma); my = R * Math.sin(ma);
        ctx.lineTo(cx + mx, cy + my);
      }
      ctx.closePath();
      ctx.fill();

      // мек ореол
      ctx.strokeStyle = 'rgba(226,232,240,.20)'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.arc(cx, cy, R + 2.5, 0, 6.28); ctx.stroke();
    } else {
      var pulse = 1 + .06*Math.sin(t/28);
      ctx.fillStyle = 'rgba(253,196,60,.95)';
      ctx.beginPath(); ctx.arc(cx, cy, R*pulse, 0, 6.28); ctx.fill();
      ctx.strokeStyle = 'rgba(253,196,60,.35)'; ctx.lineWidth = 1.2;
      for(var i=0;i<8;i++){
        var a = t/90 + i*.785;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(a)*(R+3), cy + Math.sin(a)*(R+3));
        ctx.lineTo(cx + Math.cos(a)*(R+6), cy + Math.sin(a)*(R+6));
        ctx.stroke();
      }
    }

    // хълмове
    ctx.fillStyle = state.night ? 'rgba(18,42,32,.55)' : 'rgba(74,140,90,.35)';
    ctx.beginPath(); ctx.moveTo(0,H);
    for(var x=0;x<=W;x+=8) ctx.lineTo(x, H - 6 - 5*Math.sin(x/60) - 3*Math.sin(x/23));
    ctx.lineTo(W,H); ctx.closePath(); ctx.fill();
    if(state.snow > 0){
      ctx.fillStyle = 'rgba(255,255,255,.5)';
      ctx.beginPath(); ctx.moveTo(0,H);
      for(var x2=0;x2<=W;x2+=8) ctx.lineTo(x2, H - 8 - 5*Math.sin(x2/60) - 3*Math.sin(x2/23));
      ctx.lineTo(W,H); ctx.closePath(); ctx.fill();
    }

    // облаци
    if(state.cloud > .12){
      clouds.forEach(function(c){
        c.x += c.v * (1 + state.wind*3);
        if(c.x > W + 40) c.x = -40;
        var a = .18 + state.cloud * .5;
        ctx.fillStyle = state.night ? 'rgba(148,163,184,' + (a*.7).toFixed(2) + ')'
                                    : 'rgba(255,255,255,' + a.toFixed(2) + ')';
        var s = c.s * Math.min(1, H/34);
        ctx.beginPath();
        ctx.arc(c.x, c.y, 6*s, 0, 6.28);
        ctx.arc(c.x + 7*s, c.y + 1*s, 8*s, 0, 6.28);
        ctx.arc(c.x + 15*s, c.y, 5.5*s, 0, 6.28);
        ctx.fill();
      });
    }

    // вятър
    if(state.wind > .35){
      ctx.strokeStyle = state.night ? 'rgba(203,213,225,.22)' : 'rgba(255,255,255,.45)';
      ctx.lineWidth = 1;
      for(var w=0;w<3;w++){
        var wy = H*.3 + w*6, off = (t*(1.5+state.wind*3) + w*70) % (W+90) - 45;
        ctx.beginPath(); ctx.moveTo(off, wy); ctx.lineTo(off+18, wy); ctx.stroke();
      }
    }

    // дъжд
    if(state.rain > 0){
      ctx.strokeStyle = 'rgba(120,190,255,.65)'; ctx.lineWidth = 1;
      drops.forEach(function(d){
        d.y += d.v * (1 + state.rain);
        d.x += state.wind * 1.6;
        if(d.y > H){ d.y = -4; d.x = Math.random()*W; }
        ctx.beginPath(); ctx.moveTo(d.x, d.y); ctx.lineTo(d.x - state.wind*2, d.y + 4); ctx.stroke();
      });
    }

    // сняг
    if(state.snow > 0){
      ctx.fillStyle = 'rgba(255,255,255,.85)';
      flakes.forEach(function(f){
        f.y += f.v; f.x += Math.sin((t + f.p*30)/40) * .5 + state.wind;
        if(f.y > H){ f.y = -3; f.x = Math.random()*W; }
        ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, 6.28); ctx.fill();
      });
    }

    // ── птици денем ──
    if(!state.night && state.rain === 0 && state.snow === 0){
      ctx.strokeStyle = state.cloud > .6 ? 'rgba(70,80,95,.5)' : 'rgba(50,60,75,.55)';
      ctx.lineWidth = 1.1;
      for(var bi = 0; bi < 3; bi++){
        var bx = ((t * 0.35) + bi * 130) % (W + 120) - 60;
        var byv = H * 0.22 + Math.sin((t + bi * 60) / 55) * 3 + bi * 5;
        var wing = 2.6 + Math.sin((t + bi * 40) / 9) * 1.8;   // махане с крила
        ctx.beginPath();
        ctx.moveTo(bx - 4, byv);
        ctx.quadraticCurveTo(bx - 2, byv - wing, bx, byv);
        ctx.quadraticCurveTo(bx + 2, byv - wing, bx + 4, byv);
        ctx.stroke();
      }
    }

    // ── самолет от време на време ──
    if(!plane.active && t > plane.next){ plane.active = true; plane.x = -30; plane.y = H*0.16 + Math.random()*H*0.1; }
    if(plane.active){
      plane.x += 0.55;
      ctx.save();
      ctx.globalAlpha = state.night ? .85 : .7;
      // следа
      var tg = ctx.createLinearGradient(plane.x - 34, 0, plane.x, 0);
      tg.addColorStop(0, 'rgba(255,255,255,0)');
      tg.addColorStop(1, state.night ? 'rgba(200,220,255,.5)' : 'rgba(255,255,255,.75)');
      ctx.strokeStyle = tg; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.moveTo(plane.x - 34, plane.y); ctx.lineTo(plane.x, plane.y); ctx.stroke();
      // корпус
      ctx.fillStyle = state.night ? 'rgba(226,232,240,.95)' : 'rgba(70,84,105,.9)';
      ctx.beginPath();
      ctx.moveTo(plane.x + 5, plane.y);
      ctx.lineTo(plane.x - 3, plane.y - 1.6);
      ctx.lineTo(plane.x - 3, plane.y + 1.6);
      ctx.closePath(); ctx.fill();
      ctx.fillRect(plane.x - 1.5, plane.y - 3.2, 1.4, 6.4);   // крила
      // мигаща светлина нощем
      if(state.night && (t % 40) < 8){
        ctx.fillStyle = 'rgba(255,80,70,.95)';
        ctx.beginPath(); ctx.arc(plane.x - 3, plane.y, 1.1, 0, 6.28); ctx.fill();
      }
      ctx.restore();
      if(plane.x > W + 40){ plane.active = false; plane.next = t + 1400 + Math.random()*1600; }
    }

    // мъгла
    if(state.fog > 0){
      for(var fg=0; fg<3; fg++){
        var fy = H*0.45 + fg*7;
        var fo = (t*0.25 + fg*90) % (W+160) - 80;
        var fgrad = ctx.createLinearGradient(fo, 0, fo+160, 0);
        fgrad.addColorStop(0,'rgba(226,232,240,0)');
        fgrad.addColorStop(.5,'rgba(226,232,240,' + (state.night?.22:.42) + ')');
        fgrad.addColorStop(1,'rgba(226,232,240,0)');
        ctx.fillStyle = fgrad;
        ctx.fillRect(fo, fy, 160, 5);
      }
    }

    // светкавица при буря
    if(state.storm && Math.random() < 0.012){
      ctx.fillStyle = 'rgba(255,255,255,.55)';
      ctx.fillRect(0,0,W,H);
      var lx = W*0.35 + Math.random()*W*0.3;
      ctx.strokeStyle = 'rgba(255,255,210,.95)'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(lx, 2);
      ctx.lineTo(lx-4, H*.45); ctx.lineTo(lx+3, H*.5); ctx.lineTo(lx-2, H-8);
      ctx.stroke();
    }

    // ═══ 🚕 ТАКСИТО: път, светеща табела, фарове и стопове ═══
    var roadY = H - 4;
    // асфалт
    ctx.fillStyle = state.night ? 'rgba(16,22,34,.95)' : 'rgba(78,84,98,.75)';
    ctx.fillRect(0, roadY - 2, W, 7);
    // прекъсната осева линия
    ctx.strokeStyle = state.night ? 'rgba(255,214,110,.45)' : 'rgba(255,255,255,.7)';
    ctx.lineWidth = 1; ctx.setLineDash([7, 7]);
    ctx.beginPath(); ctx.moveTo(0, roadY + 1.5); ctx.lineTo(W, roadY + 1.5); ctx.stroke();
    ctx.setLineDash([]);

    if(!taxi.active && t > taxi.next){
      taxi.active = true;
      taxi.dir = (taxi.dir === 1 ? -1 : 1);
      taxi.x = taxi.dir === -1 ? W + 40 : -40;
    }
    if(taxi.active){
      taxi.x += 0.75 * taxi.dir;
      var cw = Math.min(34, H * 0.68);          // ширина на колата
      var ch = cw * 0.42;
      var by2 = roadY - 2;                       // колелата стъпват на пътя
      var d = taxi.dir;

      ctx.save();
      ctx.globalAlpha = 1;                       // плътна, без прозрачност

      // ── табелата: в едната посока условията, в другата прогнозата за дъжд ──
      var label;
      if(d === -1){
        label = state.desc || '';
      } else {
        var a = state.rainAt;
        if(state.rain > 0)      label = 'вали сега';
        else if(a && a.inH <= 1) label = 'дъжд до час';
        else if(a)               label = 'дъжд към ' + a.time;
        else                     label = (state.rainHorizon || 12) + 'ч без дъжд';
      }
      if(label){
        var fsz = Math.max(8, Math.round(Math.min(11, H * 0.24)));
        ctx.font = '700 ' + fsz + 'px system-ui,-apple-system,sans-serif';
        var tw = ctx.measureText(label).width;
        var padX = 7, boxW = tw + padX * 2, boxH = fsz + 8;
        var boxX = d === -1 ? (taxi.x + cw + 10) : (taxi.x - cw - 10 - boxW);
        var boxY = by2 - ch - boxH - 3;
        // теглич
        ctx.strokeStyle = state.night ? 'rgba(200,210,225,.8)' : 'rgba(70,80,95,.8)';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(d === -1 ? taxi.x + cw : taxi.x - cw, by2 - ch * 0.55);
        ctx.lineTo(d === -1 ? boxX : boxX + boxW, boxY + boxH * 0.75);
        ctx.stroke();
        // самата табела — свети нощем
        if(state.night){
          ctx.shadowColor = 'rgba(255,214,90,.85)'; ctx.shadowBlur = 9;
          ctx.fillStyle = 'rgba(58,46,12,.96)';
        } else {
          ctx.shadowColor = 'rgba(0,0,0,.25)'; ctx.shadowBlur = 4;
          ctx.fillStyle = 'rgba(255,255,255,.97)';
        }
        ctx.beginPath();
        if(ctx.roundRect) ctx.roundRect(boxX, boxY, boxW, boxH, 4);
        else ctx.rect(boxX, boxY, boxW, boxH);
        ctx.fill();
        ctx.shadowBlur = 0;
        ctx.strokeStyle = state.night ? 'rgba(255,206,80,.9)' : 'rgba(60,70,90,.35)';
        ctx.lineWidth = 1; ctx.stroke();
        ctx.fillStyle = state.night ? 'rgba(255,224,140,.98)' : 'rgba(20,28,44,.95)';
        ctx.textBaseline = 'middle';
        ctx.fillText(label, boxX + padX, boxY + boxH / 2);
        ctx.textBaseline = 'alphabetic';
      }

      // ── ФАРОВЕ И СТОПОВЕ (първо сиянията, после колата отгоре) ──
      var frontX = taxi.x + d * (cw * 0.5);
      var backX  = taxi.x - d * (cw * 0.5);
      var lampY  = by2 - ch * 0.42;
      var nightGlow = state.night ? 1 : 0.42;      // денем по-меко, но видимо
      {
        // конус светлина напред
        ctx.globalCompositeOperation = 'lighter';
        var lg = ctx.createLinearGradient(frontX, lampY, frontX + d * 44, lampY);
        lg.addColorStop(0,   'rgba(255,240,150,' + (0.9*nightGlow).toFixed(2) + ')');
        lg.addColorStop(.45, 'rgba(255,236,140,' + (0.4*nightGlow).toFixed(2) + ')');
        lg.addColorStop(1,   'rgba(255,240,170,0)');
        ctx.fillStyle = lg;
        ctx.beginPath();
        ctx.moveTo(frontX, lampY - ch*0.12);
        ctx.lineTo(frontX + d*44, lampY - ch*1.05);
        ctx.lineTo(frontX + d*44, by2 + 2);
        ctx.lineTo(frontX, lampY + ch*0.2);
        ctx.closePath(); ctx.fill();
        // отблясък по асфалта
        var rg = ctx.createRadialGradient(frontX + d*16, by2, 0, frontX + d*16, by2, 22);
        rg.addColorStop(0, 'rgba(255,235,150,' + (0.45*nightGlow).toFixed(2) + ')');
        rg.addColorStop(1, 'rgba(255,240,180,0)');
        ctx.fillStyle = rg;
        ctx.fillRect(frontX + d*16 - 22, by2 - 6, 44, 10);
        // червено зарево отзад
        var rr = ctx.createRadialGradient(backX, lampY, 0, backX, lampY, 16);
        rr.addColorStop(0, 'rgba(255,45,35,' + (0.8*nightGlow).toFixed(2) + ')');
        rr.addColorStop(1, 'rgba(255,60,50,0)');
        ctx.fillStyle = rr;
        ctx.fillRect(backX - 16, lampY - 16, 32, 32);
        ctx.globalCompositeOperation = 'source-over';
      }

      // ── КАРОСЕРИЯ: заоблена форма с преден и заден капак ──
      var bodyY = by2 - ch;
      var grad = ctx.createLinearGradient(0, bodyY - ch*0.5, 0, by2);
      grad.addColorStop(0, '#ffd94a');
      grad.addColorStop(.55, '#f5c518');
      grad.addColorStop(1, '#d9a800');
      ctx.fillStyle = grad;
      ctx.beginPath();
      var x0 = taxi.x - cw/2, x1 = taxi.x + cw/2;
      ctx.moveTo(x0, by2);
      ctx.lineTo(x0, bodyY + ch*0.35);
      ctx.quadraticCurveTo(x0 + cw*0.06, bodyY + ch*0.1, x0 + cw*0.2, bodyY + ch*0.06);
      ctx.lineTo(x1 - cw*0.2, bodyY + ch*0.06);
      ctx.quadraticCurveTo(x1 - cw*0.06, bodyY + ch*0.1, x1, bodyY + ch*0.35);
      ctx.lineTo(x1, by2);
      ctx.closePath(); ctx.fill();

      // кабина
      ctx.beginPath();
      ctx.moveTo(taxi.x - cw*0.30, bodyY + ch*0.08);
      ctx.lineTo(taxi.x - cw*0.20, bodyY - ch*0.48);
      ctx.lineTo(taxi.x + cw*0.20, bodyY - ch*0.48);
      ctx.lineTo(taxi.x + cw*0.30, bodyY + ch*0.08);
      ctx.closePath(); ctx.fill();

      // стъкла
      ctx.fillStyle = state.night ? 'rgba(90,140,190,.75)' : 'rgba(160,210,245,.9)';
      ctx.beginPath();
      ctx.moveTo(taxi.x - cw*0.25, bodyY + ch*0.02);
      ctx.lineTo(taxi.x - cw*0.17, bodyY - ch*0.40);
      ctx.lineTo(taxi.x - cw*0.02, bodyY - ch*0.40);
      ctx.lineTo(taxi.x - cw*0.02, bodyY + ch*0.02);
      ctx.closePath(); ctx.fill();
      ctx.beginPath();
      ctx.moveTo(taxi.x + cw*0.02, bodyY + ch*0.02);
      ctx.lineTo(taxi.x + cw*0.02, bodyY - ch*0.40);
      ctx.lineTo(taxi.x + cw*0.17, bodyY - ch*0.40);
      ctx.lineTo(taxi.x + cw*0.25, bodyY + ch*0.02);
      ctx.closePath(); ctx.fill();

      // шахматна лента отстрани
      ctx.fillStyle = 'rgba(30,36,50,.85)';
      for(var sq = 0; sq < 5; sq++){
        if(sq % 2) continue;
        ctx.fillRect(taxi.x - cw*0.34 + sq*cw*0.14, bodyY + ch*0.42, cw*0.14, ch*0.16);
      }

      // ── ПОКРИВНА ТАБЕЛА със сияние ──
      var sgW = cw*0.30, sgH = ch*0.26, sgX = taxi.x - sgW/2, sgY = bodyY - ch*0.48 - sgH;
      {
        ctx.globalCompositeOperation = 'lighter';
        var sg = ctx.createRadialGradient(taxi.x, sgY + sgH/2, 0, taxi.x, sgY + sgH/2, sgW*1.6);
        sg.addColorStop(0, 'rgba(255,215,90,' + (0.85*nightGlow).toFixed(2) + ')');
        sg.addColorStop(1, 'rgba(255,220,110,0)');
        ctx.fillStyle = sg;
        ctx.fillRect(taxi.x - sgW*1.6, sgY - sgW*0.9, sgW*3.2, sgH + sgW*1.8);
        ctx.globalCompositeOperation = 'source-over';
      }
      ctx.fillStyle = state.night ? '#fff0a8' : '#fffbe0';
      ctx.beginPath();
      if(ctx.roundRect) ctx.roundRect(sgX, sgY, sgW, sgH, 1.5); else ctx.rect(sgX, sgY, sgW, sgH);
      ctx.fill();
      ctx.strokeStyle = 'rgba(60,50,10,.5)'; ctx.lineWidth = .6; ctx.stroke();

      // ── КОЛЕЛА с джанти ──
      var wr = Math.max(2, ch*0.24);
      [-cw*0.27, cw*0.27].forEach(function(wx){
        ctx.fillStyle = '#12161f';
        ctx.beginPath(); ctx.arc(taxi.x + wx, by2 - wr*0.15, wr, 0, 6.28); ctx.fill();
        ctx.fillStyle = state.night ? '#5b6577' : '#c3cbd8';
        ctx.beginPath(); ctx.arc(taxi.x + wx, by2 - wr*0.15, wr*0.42, 0, 6.28); ctx.fill();
      });

      // ── самите лампи: плътни, с ореол чрез сянка (работи и върху прозрачно) ──
      ctx.save();
      ctx.shadowColor = 'rgba(255,238,150,' + (state.night ? .95 : .6) + ')';
      ctx.shadowBlur  = state.night ? 12 : 6;
      ctx.fillStyle   = '#fffdf0';
      ctx.beginPath();
      ctx.ellipse(frontX - d*1.5, lampY, 2.6, ch*0.17, 0, 0, 6.28); ctx.fill();
      ctx.fill();                                   // втори проход = по-плътен ореол
      ctx.shadowColor = 'rgba(255,70,55,' + (state.night ? .95 : .6) + ')';
      ctx.shadowBlur  = state.night ? 10 : 5;
      ctx.fillStyle   = '#ff3b2d';
      ctx.beginPath();
      ctx.ellipse(backX + d*1.5, lampY, 2.1, ch*0.15, 0, 0, 6.28); ctx.fill();
      ctx.fill();
      ctx.restore();

      window.__taxiDebug = { x: Math.round(taxi.x), dir: d, night: state.night, W: Math.round(W) };
      ctx.restore();
      if((d === -1 && taxi.x < -260) || (d === 1 && taxi.x > W + 260)){
        taxi.active = false; taxi.next = t + 600;
      }
    }

    // 30 кадъра стигат за този пейзаж и спестяват половината работа
    raf = requestAnimationFrame(function(){
      setTimeout(loop, 33);
    });
  }

  document.addEventListener('visibilitychange', function(){
    if(document.hidden){ if(raf) cancelAnimationFrame(raf); raf = null; }
    else if(!raf) loop();
  });

  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount);
  else mount();
})();

// ═══════════════════════════════════════════════
// ⚠️ КАТ индекс в лентата за времето
// Показва риска за деня до температурата — същият модел
// като KAT приложението (Kp, налягане, луна, ден, час).
// ═══════════════════════════════════════════════
(function(){
  var WORKER = 'https://mvr-proxy.mihov-emil.workers.dev';

  function advice(score){
    if(score >= 8) return 'опасно';
    if(score >= 6) return 'напрегнато';
    if(score >= 4) return 'умерено';
    return 'спокойно';
  }
  function colorFor(score){
    var night = document.body.classList.contains('theme-night');
    if(score >= 8) return night ? '#ff6b5e' : '#dc2626';
    if(score >= 6) return night ? '#ffa04d' : '#ea580c';
    if(score >= 4) return night ? '#ffc94a' : '#d97706';
    return night ? '#4ade80' : '#16a34a';
  }

  function mount(){
    var bar = document.getElementById('weather-bar');
    if(!bar){ setTimeout(mount, 600); return; }
    var el = document.getElementById('kat-badge');
    if(!el){
      el = document.createElement('span');
      el.id = 'kat-badge';
      el.style.cssText = 'position:relative;z-index:1;margin-left:10px;font-size:12.5px;'
        + 'font-weight:800;white-space:nowrap;cursor:pointer;display:none;align-items:center;gap:4px';
      el.title = 'Пътен риск за деня — докосни за пълния анализ';
      el.addEventListener('click', function(){ showKatPopup(); });
      // вмъкваме преди чипа за дъжда, за да е веднага след температурата
      var rain = document.getElementById('wx-rain-when');
      if(rain) bar.insertBefore(el, rain); else bar.appendChild(el);
    }
    load(el);
    window.__katReload = function(){ load(el); };
    setInterval(function(){ load(el); }, 30 * 60 * 1000);
  }

  function load(el){
    fetch(WORKER + '/risk')
      .then(function(r){ return r.json(); })
      .then(function(d){
        if(!d || !d.ok) return;
        var s = d.score || 0;
        el.style.display = 'inline-flex';
        el.style.color = colorFor(s);
        var col = colorFor(s);
        el.innerHTML =
            '<span style="font-size:.95em;line-height:1">⚠️</span>'
          + '<b style="font-size:1.1em;font-weight:800;color:' + col + '">' + s + '</b>'
          + '<span style="opacity:.5;font-weight:600;font-size:.82em;color:' + col + '">/10</span>';
        el.style.display = 'inline-flex';
        el.style.alignItems = 'center';
        el.style.gap = '3px';
        el.title = 'Пътно напрежение ' + s + '/10 — ' + advice(s)
                 + ' · Kp ' + (d.factors && d.factors.kp)
                 + ' · Δналягане ' + (d.factors && d.factors.pressure_delta)
                 + ' hPa. Докосни за пълния анализ.';
        el.classList.toggle('kat-high', s >= 7);
        el.style.setProperty('--kat-col', colorFor(s));
        window.__katData = d;
      })
      .catch(function(){});
  }

  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount);
  else mount();
})();

// ═══════════════════════════════════════════════
// Брояч на отварянията (анонимен, без бисквитки)
// ═══════════════════════════════════════════════
(function(){
  var W = 'https://mvr-proxy.mihov-emil.workers.dev';
  var app = location.pathname.indexOf('TAXISOFIA') >= 0 ? 'taxisofia' : 'bak';
  try{
    if(!sessionStorage.getItem('open_sent')){
      sessionStorage.setItem('open_sent','1');
      var body = JSON.stringify({ event: 'open_' + app });
      if(navigator.sendBeacon) navigator.sendBeacon(W + '/track', new Blob([body], {type:'application/json'}));
      else fetch(W + '/track', {method:'POST', headers:{'Content-Type':'application/json'}, body: body, keepalive:true});
    }
  }catch(e){}
})();


// ═══════════════════════════════════════════════
// Затваряне на известието — истинска реализация.
// Досега беше защитна заглушка, която криеше грешен елемент,
// затова Х-ът не вършеше нищо.
// ═══════════════════════════════════════════════
window.closeEventAlert = function(){
  var el = document.getElementById('event-alert');
  if(el){
    el.style.display = 'none';
    el.dataset.dismissed = '1';
    try{ sessionStorage.setItem('ea_dismissed', String(Date.now())); }catch(e){}
  }
};

// Известие без смислен текст не се показва изобщо
(function(){
  function guard(){
    var el = document.getElementById('event-alert');
    if(!el) return;
    if(el.dataset.dismissed === '1'){ el.style.display = 'none'; return; }
    var title = (document.getElementById('ea-title') || {}).textContent || '';
    var sub   = (document.getElementById('ea-sub')   || {}).textContent || '';
    var text  = (title + ' ' + sub).replace(/[\s\u2013\u2014·—-]/g, '').trim();
    if(text.length < 3) el.style.display = 'none';
  }
  setInterval(guard, 1200);
  document.addEventListener('DOMContentLoaded', guard);
})();


// ═══════════════════════════════════════════════
// Кратко обяснение на пътното напрежение
// ═══════════════════════════════════════════════
window.showKatPopup = function(){
  var d = window.__katData;
  var w = document.getElementById('kat-pop');
  if(!w){
    w = document.createElement('div');
    w.id = 'kat-pop';
    document.body.appendChild(w);
    w.addEventListener('click', function(e){ if(e.target === w) w.style.display='none'; });
  }
  if(!d){ return; }
  var s = d.score || 0;
  var word = s >= 8 ? 'опасно' : s >= 6 ? 'напрегнато' : s >= 4 ? 'умерено' : 'спокойно';
  var col  = s >= 8 ? '#dc2626' : s >= 6 ? '#ea580c' : s >= 4 ? '#d97706' : '#16a34a';
  var why  = [];
  var f = d.factors || {};
  if(f.kp >= 5)            why.push('силна геомагнитна активност (Kp ' + f.kp + ')');
  else if(f.kp >= 3)       why.push('повишена геомагнитна активност (Kp ' + f.kp + ')');
  if(Math.abs(f.pressure_delta || 0) >= 4) why.push('рязка промяна в налягането (' + f.pressure_delta + ' hPa)');
  if(f.rush)               why.push('час пик');
  if(!why.length)          why.push('спокойни условия');

  w.innerHTML = '<div id="kat-pop-box">'
    + '<button id="kat-pop-x" aria-label="Затвори">✕</button>'
    + '<div id="kat-pop-score" style="color:' + col + '">' + s + '<span>/10</span></div>'
    + '<div id="kat-pop-word" style="color:' + col + '">' + word + '</div>'
    + '<div id="kat-pop-why">' + why.join(' · ') + '</div>'
    + '<a id="kat-pop-link" href="https://emillion-lab.github.io/KAT/" target="_blank" rel="noopener">Пълен анализ →</a>'
    + '</div>';
  w.querySelector('#kat-pop-x').addEventListener('click', function(){ w.style.display='none'; });
  w.style.display = 'flex';
};


// ═══════════════════════════════════════════════
// Значка на бутона за събития: удивителен, когато
// в момента има събитие, което ражда клиенти.
// ═══════════════════════════════════════════════
(function(){
  function tick(){
    var b = document.getElementById('dest-__event') || document.getElementById('next90-btn');
    if(!b) return;
    var evs = window.__sevEvents || [];
    var now = Date.now(), PRE = 2*3600000, POST = 45*60000;
    var active = evs.filter(function(e){ return (e.s - PRE) <= now && (e.e + POST) > now; });
    var soon   = evs.filter(function(e){ var d = e.s - now; return d > 0 && d < 3*3600000; });
    if(b.id === 'next90-btn') b.textContent = '🎫';
    b.classList.toggle('has-live', active.length > 0);
    b.classList.toggle('has-soon', !active.length && soon.length > 0);
    b.title = active.length ? (active.length + ' събитие/я тече сега')
            : soon.length   ? (soon.length + ' предстоят в следващите 3ч')
            : 'Предстоящи събития';
    var dot = b.querySelector('.ev-dot');
    if(active.length || soon.length){
      if(!dot){
        dot = document.createElement('span');
        dot.className = 'ev-dot';
        b.appendChild(dot);
      }
      dot.textContent = '!';
    } else if(dot){ dot.remove(); }
  }
  setInterval(tick, 20000);
  setTimeout(tick, 2500);
})();

// ═══════════════════════════════════════════════
// Колоната вдясно се подрежда според реалната
// височина на екрана — фиксираните стойности
// изхвърляха последния бутон в PWA.
// ═══════════════════════════════════════════════
(function(){
  var ORDER = ['dest-__zones','dest-__event','dest-cas_intl','dest-cab_north',
               'dest-cjp','dest-airport','fs-btn','gps-btn','clean-btn'];

  function layout(){
    var els = ORDER.map(function(id){ return document.getElementById(id); }).filter(Boolean);
    if(!els.length) return;

    var stack = document.getElementById('topstack');
    var topH  = stack ? stack.getBoundingClientRect().height : 200;
    var vh    = window.innerHeight;
    var avail = vh - topH - 24;                    // свободна височина под лентите
    var n     = els.length;

    // размер и стъпка се свиват, докато всичко се побере
    var size  = Math.max(30, Math.min(44, Math.floor((avail / n) - 6)));
    var pitch = Math.max(size + 3, Math.floor(avail / n));
    var bottom0 = 12;

    // ако пак не стига, вдигаме началото по-нагоре
    var total = bottom0 + (n - 1) * pitch + size;
    if(total > avail) pitch = Math.max(size + 2, Math.floor((avail - bottom0 - size) / (n - 1)));

    els.forEach(function(el, i){
      el.style.setProperty('width',  size + 'px', 'important');
      el.style.setProperty('height', size + 'px', 'important');
      el.style.setProperty('min-width',  size + 'px', 'important');
      el.style.setProperty('max-width',  size + 'px', 'important');
      el.style.setProperty('font-size', Math.round(size * 0.46) + 'px', 'important');
      el.style.setProperty('bottom', (bottom0 + i * pitch) + 'px', 'important');
      el.style.setProperty('top', 'auto', 'important');
      el.style.setProperty('right', '10px', 'important');
    });
  }

  function boot(){
    layout();
    setTimeout(layout, 600);
    setTimeout(layout, 1800);
    setInterval(layout, 4000);
    window.addEventListener('resize', layout);
    window.addEventListener('orientationchange', function(){ setTimeout(layout, 300); });
  }
  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();

// ═══════════════════════════════════════════════
// Предпазител: картата никога не остава скрита.
// Режимът „списък" е от стария дизайн и понякога
// оставаше залепнал, което сивееше целия екран.
// ═══════════════════════════════════════════════
(function(){
  setInterval(function(){
    try{
      var anyPanelOpen = document.body.classList.contains('full-list')
                      || document.body.hasAttribute('data-full');
      if(!anyPanelOpen && document.body.classList.contains('list-view')){
        document.body.classList.remove('list-view');
        if(window.map) setTimeout(function(){ map.invalidateSize(); }, 120);
      }
      var m = document.getElementById('map');
      if(m && !anyPanelOpen && getComputedStyle(m).display === 'none'){
        m.style.removeProperty('display');
        if(window.map) setTimeout(function(){ map.invalidateSize(); }, 120);
      }
    }catch(e){}
  }, 2500);
})();

// ------ toilet-layer-v1: 🚻 бързи тоалетни (toilets.json) ------
// Моловете не влизат нарочно — паркиране + влизане/излизане отнема много.
// Нови места се добавят само в toilets.json, кодът не се пипа.
(function(){
  var KIND = { kaufland:['#e10915','K','#fff'], praktiker:['#f7c600','P','#111'], decathlon:['#0082c3','D','#fff'],
               office:['#64748b','10','#fff'], other:['#16a34a','•','#fff'] };
  var DAYS = {Mo:1,Tu:2,We:3,Th:4,Fr:5,Sa:6,Su:0};
  var esc = function(s){ return String(s||'').replace(/[&<>"]/g,function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]; }); };

  // Отворено ли е сега по OSM часове ("Mo-Su 07:00-22:00; Fr 07:00-21:00").
  // null = часовете не са известни. По-късно правило за същия ден печели (както в OSM).
  function openNow(h){
    if(!h) return null;
    var now = new Date(), d = now.getDay(), m = now.getHours()*60 + now.getMinutes(), res = null;
    h.split(';').forEach(function(rule){
      var r = rule.trim().match(/^([A-Za-z,\-]+)\s+(\d\d):(\d\d)-(\d\d):(\d\d)$/); if(!r) return;
      var today = false;
      r[1].split(',').forEach(function(part){
        var ab = part.split('-'), a = DAYS[ab[0]], b = ab.length > 1 ? DAYS[ab[1]] : a;
        if(a === undefined || b === undefined) return;
        for(var i = a, k = 0; k < 7; k++, i = (i+1)%7){ if(i === d){ today = true; break; } if(i === b) break; }
      });
      if(today) res = (m >= (+r[2])*60 + (+r[3]) && m < (+r[4])*60 + (+r[5]));
    });
    return res === null ? false : res;
  }

  function icon(p, open){
    var k = KIND[p.kind] || KIND.other;
    return L.divIcon({ className:'', iconSize:[26,26], iconAnchor:[13,13], popupAnchor:[0,-12],
      html: '<div style="position:relative;width:26px;height:26px;border-radius:50%;background:#fff;border:2px solid '+k[0]
          + ';display:flex;align-items:center;justify-content:center;font-size:14px;box-shadow:0 1px 4px rgba(0,0,0,.45);'
          + (open === false ? 'opacity:.45;filter:grayscale(1);' : '') + '">🚻'
          + '<span style="position:absolute;right:-6px;bottom:-4px;background:'+k[0]+';color:'+k[2]
          + ';font:900 8px/1 system-ui;border-radius:6px;padding:2px 3px">'+k[1]+'</span></div>' });
  }

  function popup(p, open, km){
    var nm = esc(p.name).replace(/'/g, "\\'");
    var st = open === null ? '<span style="color:#64748b">часове неизвестни</span>'
           : open ? '<b style="color:#16a34a">отворено сега</b>' : '<b style="color:#dc2626">затворено сега</b>';
    var b = 'flex:1;padding:6px;border-radius:8px;border:1px solid #cbd5e1;background:#f8fafc;color:#0f172a;font:700 12px system-ui;cursor:pointer';
    return '<div style="font-family:system-ui;min-width:190px"><b style="font-size:14px">🚻 '+esc(p.name)+'</b>'
      + (p.addr ? '<div style="color:#64748b;font-size:12px">'+esc(p.addr)+'</div>' : '')
      + '<div style="font-size:12px;margin:4px 0">'+st+(p.hours ? ' · <span style="color:#64748b">'+esc(p.hours)+'</span>' : '')
      + (km != null ? ' · ≈'+km.toFixed(1)+' км' : '') + '</div>'
      + (p.note ? '<div style="font-size:11.5px;color:#b45309">'+esc(p.note)+'</div>' : '')
      + '<div style="display:flex;gap:6px;margin-top:6px">'
      + '<button onclick="openWaze(\''+nm+'\','+p.lat+','+p.lng+')" style="'+b+'">🚗 Waze</button>'
      + '<button onclick="openGoogleMaps(\''+nm+'\','+p.lat+','+p.lng+')" style="'+b+'">📍 Google</button></div></div>';
  }

  function ready(cb){
    var t = setInterval(function(){ if(window.map && window.L){ clearInterval(t); cb(); } }, 500);
    setTimeout(function(){ clearInterval(t); }, 30000);
  }

  ready(function(){
    fetch('toilets.json?v='+Date.now()).then(function(r){ return r.json(); }).then(function(d){
      var P = (d && d.places) || []; if(!P.length) return;
      var M = window.map, layer = L.layerGroup(), marks = [], on = true, btn = null;
      try{ on = localStorage.getItem('bak_wc') !== '0'; }catch(e){}

      P.forEach(function(p){
        var o = openNow(p.hours);
        var mk = L.marker([p.lat, p.lng], { icon: icon(p, o), zIndexOffset: 300 }).bindPopup(popup(p, o));
        marks.push({ p:p, mk:mk }); layer.addLayer(mk);
      });

      function refresh(){
        marks.forEach(function(x){ var o = openNow(x.p.hours); x.mk.setIcon(icon(x.p, o)); x.mk.setPopupContent(popup(x.p, o)); });
      }
      setInterval(refresh, 5*60000);

      function setOn(v){
        on = v;
        if(on) layer.addTo(M); else M.removeLayer(layer);
        if(btn){ btn.style.background = on ? '#dcfce7' : '#fff'; btn.style.opacity = on ? '1' : '.6'; }
        try{ localStorage.setItem('bak_wc', on ? '1' : '0'); }catch(e){}
      }

      // най-близката отворена (или с неизвестни часове) спрямо GPS-а, иначе центъра на картата
      function nearest(){
        var me = (typeof userLat !== 'undefined' && userLat !== null) ? [userLat, userLng] : [M.getCenter().lat, M.getCenter().lng];
        var cosLat = Math.cos(me[0]*Math.PI/180), best = null;
        marks.forEach(function(x){
          if(openNow(x.p.hours) === false) return;
          var dy = (x.p.lat - me[0])*111.2, dx = (x.p.lng - me[1])*111.2*cosLat, km = Math.sqrt(dx*dx + dy*dy);
          if(!best || km < best.km) best = { x:x, km:km };
        });
        if(!best){ alert('🚻 Няма отворена тоалетна от списъка в момента'); return; }
        setOn(true);
        M.setView([best.x.p.lat, best.x.p.lng], Math.max(M.getZoom(), 15));
        best.x.mk.setPopupContent(popup(best.x.p, openNow(best.x.p.hours), best.km)).openPopup();
      }

      var Ctl = L.Control.extend({ options:{ position:'topleft' }, onAdd:function(){
        var c = L.DomUtil.create('div', 'leaflet-bar');
        var a = 'display:block;width:34px;height:32px;line-height:32px;text-align:center;background:#fff;color:#111;text-decoration:none;';
        c.innerHTML = '<a href="#" title="Тоалетни: вкл./изкл." style="'+a+'font-size:17px">🚻</a>'
                    + '<a href="#" title="Най-близката отворена тоалетна" style="'+a+'font:900 10.5px/32px system-ui">📍WC</a>';
        L.DomEvent.disableClickPropagation(c);
        var l = c.querySelectorAll('a'); btn = l[0];
        l[0].onclick = function(e){ e.preventDefault(); setOn(!on); };
        l[1].onclick = function(e){ e.preventDefault(); nearest(); };
        return c;
      }});
      M.addControl(new Ctl());
      setOn(on);
    }).catch(function(e){ console.warn('[WC] toilets.json', e); });
  });
})();
