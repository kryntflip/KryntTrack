/* KRYNTTRACK - OFFLINE CACHE FOR OFFICIAL GOOGLE PLAY APP ICONS */
'use strict';

const ICON_CACHE = 'krynttrack-playstore-icons-v2';
const PLAY_STORE_ICONS = [
  "https://play-lh.googleusercontent.com/ckdU95ZSFk569Al2dICUj024-NR6RFdqNs0PDL7f-lHOjqRKijEMAemdHUAOwMT7VL2ptWz2wEOvxeKqHdye=w240-h480",
  "https://play-lh.googleusercontent.com/VCeHbXfiD4lKVa-zFm2QEpX-ldJDvhCMAZS16JNXTxHpbF_BFNeVB-g5NKzArYeYs8KU3ASlL2ZBN44-fGg0zA=w240-h480",
  "https://play-lh.googleusercontent.com/U07AzIaLq2iMqMCMtnM5iiSrzy7__SmOkD5qeH1vWy745-0rCv6LbSRuyjlDN-4s8EDW1UkHJPrrpd5jYNNkgA=w240-h480",
  "https://play-lh.googleusercontent.com/zHWdvutw3clyMpCuvOBcxg_CwKtA0ANzk3a51nbsI715Ucj9cyj7ifI_35LAPr8JY-zo1QerhSe0QzeBADdvXYc=w240-h480",
  "https://play-lh.googleusercontent.com/pcsb/AEecphay4oCERH2S9fLNnLGrZbNQWxW7P9cf8m--NNii0aIKi3dg2i51VhpWrTJyI2qThez-wbx3lOpIPagy8vfADLoNolA7bF0=w240-h480",
  "https://play-lh.googleusercontent.com/3mdCz6nV-lcuaaU4HQabMdm8gX3lhLSiAnhgXCx3OoUH49YxHC_JKfiwkJnz8jDdNwrFXkr5m9LiQ2WedRGlpA=w240-h480",
  "https://play-lh.googleusercontent.com/j4jnrjgI9gDUSJ498tpnqeFnk3N25SKTi2zBZOLcnjy0WdFI3qQcI61qpweIKv7ge5w7YREUDPwjLND0yXUJwIM=w240-h480",
  "https://play-lh.googleusercontent.com/9SeHb3IaNFm7sXRQmWZaL5MHqVn4qcBGz12sPgjBisZCFMyZPOCXUFOZIttUu-CiTqQz3alXL7jxxGW1Y4fn=w240-h480",
  "https://play-lh.googleusercontent.com/pcsb/AEecphYFMjtagVOwv6J0T37pe66zBgWr9zbJaYgoPgWJfMP4Ycejf2A19T-vDpWCu5tb3mGFXkDYFeaOhsvkUPYQlpiXfhdJOVI=w240-h480"
];

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(ICON_CACHE);

    await Promise.all(PLAY_STORE_ICONS.map(async url => {
      try {
        const request = new Request(url, { mode: 'no-cors', cache: 'reload' });
        const response = await fetch(request);
        if (response && (response.ok || response.type === 'opaque')) {
          await cache.put(request, response);
        }
      } catch (error) {
        console.warn('Could not cache official Play Store icon:', url, error);
      }
    }));

    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys
      .filter(key => key.startsWith('krynttrack-playstore-icons-') && key !== ICON_CACHE)
      .map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  if (!PLAY_STORE_ICONS.includes(event.request.url)) return;

  event.respondWith((async () => {
    const cache = await caches.open(ICON_CACHE);
    const cached = await cache.match(event.request);
    if (cached) return cached;

    try {
      const response = await fetch(event.request);
      if (response && (response.ok || response.type === 'opaque')) {
        await cache.put(event.request, response.clone());
      }
      return response;
    } catch (error) {
      const offlineCopy = await cache.match(event.request);
      if (offlineCopy) return offlineCopy;
      throw error;
    }
  })());
});
