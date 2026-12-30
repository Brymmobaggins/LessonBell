/** @format */
const CACHE_NAME = "lessonBell-cache-v2";

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") {
    return;
  }

  const requestURL = new URL(event.request.url);
  if (requestURL.origin !== self.location.origin) {
    return;
  }

  event.respondWith(
    caches.open(CACHE_NAME).then(async (cache) => {
      // Check whether the requested resource exists in cache.
      const cachedResponse = await cache.match(event.request);
      if (cachedResponse) {
        return cachedResponse;
      }

      //  Attempt to retrieve uncached resources from the network.
      try {
        return await fetch(event.request);
      } catch (error) {
        //  If navigation fails, serve the cached homepage.
        if (event.request.mode === "navigate") {
          const offlinePage = await cache.match("/index.html");

          if (offlinePage) {
            return offlinePage;
          }
        }

        // Return a meaningful response for other failed requests.
        return new Response("LessonBell: Resource unavailable offline.", {
          status: 503,
          statusText: "Service Unavailable",
          headers: {
            "Content-Type": "text/plain",
          },
        });
      }
    }),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((cacheNamesArr) => {
      return Promise.all(
        cacheNamesArr
          // Keep only the old caches that do NOT match your current CACHE_NAME
          .filter(
            (cacheName) =>
              cacheName !== CACHE_NAME && cacheName.startsWith("lessonBell-"),
          )

          // Delete each old cache (returns an array of Promises)
          .map((oldCache) => caches.delete(oldCache)),
      );
    }),
  );
});

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll([
        "/",
        "/index.html",
        "/manifest.json",
        "/dist/output.css",
        "/dist/fontawesome/all.min.css",
        "/dist/webfonts/fa-brands-400.woff2",
        "/dist/webfonts/fa-regular-400.woff2",
        "/dist/webfonts/fa-solid-900.woff2",
        "/dist/webfonts/fa-v4compatibility.woff2",
        "/assests/favicon.png",
        "/assests/logo.jpg",
        "/assests/emtytState-img.png",
        "/assests/mail_empty_search_results_illustration_light_uIfgOugdVxyzwlX14EmfuqOOBRsWmJ1bSi7IHxac6Uo_v1.svg",
        "/icons/icon-192.jpg",
        "/icons/icon-512.jpg",
        "/js/app.js",
        "/js/confg/appConfig.js",
        "/js/utils.js",
        "/js/services/storage.js",
        "/js/modules/classMangement.js",
        "/js/modules/dashboard.js",
        "/js/modules/lessonForm.js",
        "/js/modules/lessonModal.js",
        "/js/modules/lessonReminder.js",
        "/js/modules/mobileTimetable.js",
        "/js/modules/navigation.js",
        "/js/modules/onboarding.js",
        "/js/modules/schoolPeriods.js",
        "/js/modules/splash.js",
        "/js/modules/teacherProfile.js",
        "/js/modules/timeTable.js",
        "/js/modules/timetableConfig.js",
        "/js/modules/timeTableRenderer.js",
      ]);
    }),
  );
});
