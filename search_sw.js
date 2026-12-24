/* Card Search 入口頁的 service worker：只處理入口頁自己的檔案（網路優先、離線用快取）。
 * 各遊戲的搜尋頁有自己的 service worker，這裡不碰。 */
var CACHE = 'cardsearch-portal-v12';
var FILES = ['./search_index.html', './search_manifest.webmanifest', './search_icons/icon-192.png', './search_icons/icon-512.png', './img/nivel_arena_logo.webp'];
self.addEventListener('install', function(e){
  e.waitUntil(caches.open(CACHE).then(function(c){ return c.addAll(FILES); }).then(function(){ return self.skipWaiting(); }));
});
self.addEventListener('activate', function(e){
  e.waitUntil(caches.keys().then(function(keys){
    return Promise.all(keys.filter(function(k){ return k.indexOf('cardsearch-portal-') == 0 && k != CACHE; }).map(function(k){ return caches.delete(k); }));
  }).then(function(){ return self.clients.claim(); }));
});
self.addEventListener('fetch', function(e){
  var req = e.request, url = new URL(req.url);
  if(req.method != 'GET' || url.origin != self.location.origin) return;
  var path = url.pathname.split('/').pop();
  if(FILES.indexOf('./' + path) < 0 && FILES.indexOf('./search_icons/' + path) < 0 && FILES.indexOf('./img/' + path) < 0) return;
  e.respondWith(
    fetch(req, {cache: 'no-cache'}).then(function(res){
      if(res && res.ok){ var copy = res.clone(); caches.open(CACHE).then(function(c){ c.put(req, copy); }); }
      return res;
    }).catch(function(){ return caches.match(req, {ignoreSearch: true}); })
  );
});
