/* CEKA dijital maket: şifreli dosyaları bağlantıdaki kodla açar */
const V='d40922ac57',C='maket-tas-duvarli-ev',K=new URL('./',self.location).pathname,D=new URL('./',self.location).href;let A=null;
const DB=()=>new Promise((o,e)=>{const r=indexedDB.open(C,1);r.onupgradeneeded=()=>r.result.createObjectStore('s');r.onsuccess=()=>o(r.result);r.onerror=()=>e(r.error)});
const is_=async(m,f)=>{const d=await DB();return new Promise((o,e)=>{const r=f(d.transaction('s',m).objectStore('s'));r.onsuccess=()=>o(r.result);r.onerror=()=>e(r.error)})};
const coz=(k,b)=>crypto.subtle.decrypt({name:'AES-GCM',iv:new Uint8Array(b,0,12)},k,new Uint8Array(b,12));
async function ac(kod){const k=await crypto.subtle.importKey('raw',await crypto.subtle.digest('SHA-256',new TextEncoder().encode('ceka-maket:'+kod)),'AES-GCM',false,['decrypt']),c=await caches.open(C);
 let r=await fetch(D+'l.bin?v='+V,{cache:'no-cache'}).catch(()=>null);if(r&&r.ok)await c.put(D+'l.bin',r.clone());else r=await c.match(D+'l.bin');
 const l=JSON.parse(new TextDecoder().decode(await coz(k,await r.arrayBuffer())));
 /* eski sürümün dosyaları gider */const g=new Set(Object.values(l).map(x=>D+'d/'+x[0]));for(const q of await c.keys())if(q.url.includes('/d/')&&!g.has(q.url))c.delete(q);
 return A={k,l}}
let bek=null;const hazir=()=>A?Promise.resolve(A):bek||(bek=is_('readonly',s=>s.get('kod')).then(k=>k?ac(k):null).catch(()=>null).finally(()=>{bek=null}));
async function ver(y,q){const a=await hazir(),f=a&&a.l[y];if(!f)return y=='index.html'?fetch(q):new Response('',{status:404});
 const u=D+'d/'+f[0],c=await caches.open(C);let r=await c.match(u);if(!r){r=await fetch(u);if(!r.ok)return new Response('',{status:r.status});c.put(u,r.clone()).catch(()=>{})}
 return new Response(await coz(a.k,await r.arrayBuffer()),{headers:{'Content-Type':f[1],'Cache-Control':'no-store'}})}
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('message',e=>{const p=e.ports[0];e.waitUntil(ac(e.data.kod).then(()=>is_('readwrite',s=>s.put(e.data.kod,'kod'))).then(()=>self.clients.claim()).then(()=>p.postMessage(1),()=>{A=null;p.postMessage(0)}))});
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!='GET'||u.origin!=location.origin||!u.pathname.startsWith(K))return;const y=decodeURIComponent(u.pathname.slice(K.length))||'index.html';
 if(/^(sw\.js|l\.bin|d\/|simge)/.test(y)||u.searchParams.has('kapi'))return;e.respondWith(ver(y,e.request))});
