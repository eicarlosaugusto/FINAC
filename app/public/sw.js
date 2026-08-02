self.addEventListener('install', (event) => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener('fetch', (event) => {
  if (event.request.method === 'POST' && event.request.url.endsWith('/')) {
    event.respondWith((async () => {
      const formData = await event.request.formData();
      const file = formData.get('file');
      const text = formData.get('text');
      
      // Store the shared file in IndexedDB or Cache so the main app can pick it up
      // For simplicity, we can redirect to /?shared=true and store in IDB
      // But we can also just use a BroadcastChannel or Cache
      // Let's use IndexedDB
      
      return new Promise((resolve) => {
        const request = indexedDB.open('FinanceAppShare', 1);
        request.onupgradeneeded = (e) => {
          const db = e.target.result;
          if (!db.objectStoreNames.contains('sharedFiles')) {
            db.createObjectStore('sharedFiles');
          }
        };
        request.onsuccess = (e) => {
          const db = e.target.result;
          const tx = db.transaction('sharedFiles', 'readwrite');
          const store = tx.objectStore('sharedFiles');
          store.put({ file, text, timestamp: Date.now() }, 'latestShare');
          
          tx.oncomplete = () => {
            resolve(Response.redirect('/?shared=true', 303));
          };
        };
      });
    })());
  }
});
