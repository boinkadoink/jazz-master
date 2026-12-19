/* Jazz Master offline cache. Everything the app needs is saved on the phone the first time it opens,
   then the app runs from that copy, with or without internet. VERSION changes whenever any file changes. */
const VERSION='jm-31413d88a3';
const FILES=['./','./apple-touch-icon.png',
  './css/0-fonts.css',
  './css/1-main.css',
  './css/2-screen.css',
  './css/3-colours.css',
  './fonts/OFL.txt',
  './fonts/noto-music-latin-400-normal.woff2',
  './fonts/noto-music-music-400-normal.woff2',
  './fonts/source-serif-4-latin-400-normal.woff2',
  './fonts/source-serif-4-latin-600-normal.woff2',
  './fonts/source-serif-4-latin-ext-400-normal.woff2',
  './fonts/source-serif-4-latin-ext-600-normal.woff2',
  './icons/icon-180.png',
  './icons/icon-192.png',
  './icons/icon-32.png',
  './icons/icon-512.png',
  './img/paper.png',
  './index.html',
  './js/1-staff.js',
  './js/2-engine.js',
  './js/3-settings.js',
  './js/4-drums-bass.js',
  './js/5-progressions.js',
  './js/6-main-ui.js',
  './manifest.webmanifest',
  './s/33.mp3',
  './s/36.mp3',
  './s/39.mp3',
  './s/42.mp3',
  './s/45.mp3',
  './s/48.mp3',
  './s/51.mp3',
  './s/54.mp3',
  './s/57.mp3',
  './s/60.mp3',
  './s/63.mp3',
  './s/66.mp3',
  './s/69.mp3',
  './s/72.mp3',
  './s/75.mp3',
  './s/78.mp3',
  './s/81.mp3',
  './s/84.mp3',
  './s/87.mp3',
  './s/90.mp3',
  './s/93.mp3',
  './s/96.mp3',
  './snd/bass_24.mp3',
  './snd/bass_27.mp3',
  './snd/bass_31.mp3',
  './snd/bass_34.mp3',
  './snd/bass_38.mp3',
  './snd/bass_41.mp3',
  './snd/bass_45.mp3',
  './snd/bass_48.mp3',
  './snd/bass_52.mp3',
  './snd/bass_55.mp3',
  './snd/bass_57.mp3'
];
self.addEventListener('install',e=>{e.waitUntil(caches.open(VERSION).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==VERSION).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET')return;
  const u=new URL(r.url);
  /* the page itself: always try the internet first so updates show at once; use the saved copy when offline */
  if(r.mode==='navigate'||(u.origin===location.origin&&/\/(index\.html)?$/.test(u.pathname))){
    e.respondWith(fetch(r,{cache:'no-store'}).then(res=>{if(res.ok){const cp=res.clone();caches.open(VERSION).then(c=>c.put('./index.html',cp))}return res}).catch(()=>caches.match('./index.html')));return}
  /* everything else (sounds, fonts, styles, code): saved copy first, it is instant */
  e.respondWith(caches.match(r,{ignoreSearch:true}).then(hit=>hit||fetch(r).then(res=>{
    if(res.ok&&u.origin===location.origin){const cp=res.clone();caches.open(VERSION).then(c=>c.put(r,cp))}return res}).catch(()=>Response.error())))
});
