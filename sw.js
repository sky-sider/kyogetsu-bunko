'use strict';
// Generated manifest of exact app-shell bytes. No novel/backup/unknown caching.
const VERSION='v0.7.0';
const ASSETS={"icon-192.png": "ce127290c048ce19197b0a22074944bae474a51cb61b997d4cf37348f561fc2b", "icon-512.png": "c0c5188ac89f505c0cf4e47127240b7d25a90c4b6ebfe80111453a481cc080c2", "icon-maskable-512.png": "c0c5188ac89f505c0cf4e47127240b7d25a90c4b6ebfe80111453a481cc080c2", "index.html": "31f43597ada67d922d44935548e3cb584b129cf01f420e44bd7bbd2d1e5f5767", "manifest-index.webmanifest": "12002958561cfc09958b795a30b3bebb452cee95fe764035d080c1c56a504359", "manifest.webmanifest": "5e734cacc6d494809ca0e12ffac958d49344618a0f8c94810bbdd9bd7b422d15"};
const RELEASE='ee5d0dac21555b4c03b136a36a9905e8936f0e2ac196c7fcdaf19a8458f116f9';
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
 return new Response('余白文庫：アプリ資産の確認に失敗しました。オンラインで同じ版を再取得してください。サイトデータは削除しないでください。',{status:503,headers:{'Content-Type':'text/plain; charset=utf-8','Cache-Control':'no-store'}})})());
});

// Read-only app-shell health check. No book data or filesystem access.
self.addEventListener('message',e=>{if(e.data?.kind!=='YOH_STATUS'||!e.ports[0]||!e.source?.url||!e.source.url.startsWith(SCOPE))return;e.waitUntil((async()=>{let count=0;const c=await caches.open(CACHE);for(const name of Object.keys(ASSETS))if(await valid(await c.match(absolute(name)),name))count++;const windows=await self.clients.matchAll({type:'window',includeUncontrolled:true});e.ports[0].postMessage({kind:'YOH_STATUS',version:VERSION,valid:count,total:Object.keys(ASSETS).length,clients:windows.filter(x=>x.url.startsWith(SCOPE)).length})})())});
