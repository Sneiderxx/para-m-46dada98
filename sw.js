const V='maddy-v5';const A=['./','index.html','rosa.js','img/rosa.webp','img/rosa-depth.png','manifest.webmanifest','fonts/fonts.css','vendor/three.module.min.js',
'fonts/f0.woff2',
'fonts/f1.woff2',
'fonts/f10.woff2',
'fonts/f11.woff2',
'fonts/f12.woff2',
'fonts/f2.woff2',
'fonts/f3.woff2',
'fonts/f4.woff2',
'fonts/f5.woff2',
'fonts/f6.woff2',
'fonts/f7.woff2',
'fonts/f8.woff2',
'fonts/f9.woff2',
'icons/apple-180.png',
'icons/icon-192.png',
'icons/icon-512.png',
'icons/maskable-512.png',
'vendor/addons/postprocessing/EffectComposer.js',
'vendor/addons/postprocessing/MaskPass.js',
'vendor/addons/postprocessing/Pass.js',
'vendor/addons/postprocessing/RenderPass.js',
'vendor/addons/postprocessing/ShaderPass.js',
'vendor/addons/postprocessing/UnrealBloomPass.js',
'vendor/addons/shaders/CopyShader.js',
'vendor/addons/shaders/LuminosityHighPassShader.js',
];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(A)));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V).map(x=>caches.delete(x)))));self.clients.claim()});
self.addEventListener('fetch',e=>{const q=e.request;if(q.method!=='GET')return;
 const html=q.mode==='navigate'||q.url.endsWith('.html')||q.url.endsWith('/');
 if(html){e.respondWith(fetch(q).then(r=>{const c=r.clone();caches.open(V).then(x=>x.put(q,c));return r}).catch(()=>caches.match(q,{ignoreSearch:true}).then(r=>r||caches.match('index.html'))));return}
 e.respondWith(caches.match(q,{ignoreSearch:true}).then(r=>r||fetch(q).then(res=>{const c=res.clone();caches.open(V).then(x=>x.put(q,c));return res})));});
