'use strict';
// Generated manifest of exact app-shell bytes. No novel/backup/unknown caching.
const VERSION='v1.0.1';
const ASSETS={"icon-192.png": "9dad3e466f31d21e575d3f22ff8119dc5b8b4b6a7b98c59e2624945a5da549e4", "icon-512.png": "c52962980c0431eb9054ff24b95b09171f9ae407955f529ff99a9c8d74a1908a", "icon-maskable-512.png": "2745ad54fc6d53c3ea3614b64def80c92e7c0915b7a1a044469e699793e7df82", "index.html": "84c6c5716b186ae43d56849ef47c678f933cbbcfed7e5c3f938b6cbbf2f27ea8", "manifest-index.webmanifest": "6defd0b41d9543d71f1790914d7042afe996abccfeb71e69beb7e35271c6e009", "manifest.webmanifest": "19a27878cfaef19ebb6e4002a9cdf6461062aa80da3371afca882f4f71a93774"};
const RELEASE='e3c7639014d66ec3ed2d18f132695cd87575708f34de255b66f50d68a7d48701';
const SCOPE=self.registration.scope;
const PREFIX='yohaku-shell:'+encodeURIComponent(SCOPE)+':';
const CACHE=PREFIX+VERSION+':'+RELEASE;
const absolute=n=>new URL(n,SCOPE).href;
const assetURLs=new Map(Object.keys(ASSETS).map(n=>[absolute(n),n]));
async function valid(response,name){if(!response||!response.ok||response.type==='opaque'||response.redirected)return false;const b=await response.clone().arrayBuffer();const hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',b)),v=>v.toString(16).padStart(2,'0')).join('');return hash===ASSETS[name]}
async function installShell(){
 // Download and verify all files before touching any cache. No forced activation.
 const staged=await Promise.all(Object.keys(ASSETS).map(async name=>{const r=await fetch(absolute(name),{cache:'no-store',redirect:'error',credentials:'same-origin'});if(!(await valid(r,name)))throw Error('App shell integrity: '+name);return [name,r]}));
 const existed=(await caches.keys()).includes(CACHE);const c=await caches.open(CACHE);
 try{for(const [name,r] of staged)await c.put(absolute(name),r);for(const name of Object.keys(ASSETS))if(!(await valid(await c.match(absolute(name)),name)))throw Error('Incomplete cache: '+name)}catch(e){if(!existed)await caches.delete(CACHE);throw e}
}
self.addEventListener('install',e=>e.waitUntil(installShell()));
// No skipWaiting, clients.claim, forced reload, IndexedDB or other storage access.
self.addEventListener('activate',e=>e.waitUntil((async()=>{const c=await caches.open(CACHE);for(const name of Object.keys(ASSETS))if(!(await valid(await c.match(absolute(name)),name)))return;for(const key of await caches.keys())if(key.startsWith(PREFIX)&&key!==CACHE)await caches.delete(key)})()));
self.addEventListener('fetch',e=>{
 const r=e.request;if(r.method!=='GET')return;
 let name=assetURLs.get(r.url);if(r.mode==='navigate'&&r.url===SCOPE)name='index.html';
 if(!name)return; // never put unknown requests, queries, originals, blob/data URLs, etc.
 e.respondWith((async()=>{const c=await caches.open(CACHE),cached=await c.match(absolute(name));if(await valid(cached,name))return cached;
 // Repair only the exact same release, never accept mixed-version bytes.
 try{const fresh=await fetch(absolute(name),{cache:'no-store',redirect:'error',credentials:'same-origin'});if(await valid(fresh,name)){await c.put(absolute(name),fresh.clone());return fresh}}catch(_){}
 return new Response('梟月文庫：アプリ資産の確認に失敗しました。オンラインで同じ版を再取得してください。サイトデータは削除しないでください。',{status:503,headers:{'Content-Type':'text/plain; charset=utf-8','Cache-Control':'no-store'}})})());
});

// Read-only app-shell health check. No book data or filesystem access.
self.addEventListener('message',e=>{if(e.data?.kind!=='YOH_STATUS'||!e.ports[0]||!e.source?.url||!e.source.url.startsWith(SCOPE))return;e.waitUntil((async()=>{let count=0;const c=await caches.open(CACHE);for(const name of Object.keys(ASSETS))if(await valid(await c.match(absolute(name)),name))count++;const windows=await self.clients.matchAll({type:'window',includeUncontrolled:true});e.ports[0].postMessage({kind:'YOH_STATUS',version:VERSION,valid:count,total:Object.keys(ASSETS).length,clients:windows.filter(x=>x.url.startsWith(SCOPE)).length})})())});
