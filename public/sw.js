self.addEventListener("push", (e) => {
  let data = { title: "Notification from SWASTIK" };
  try {
    if (e.data) {
      data = e.data.json();
    }
  } catch (err) {
    if (e.data) {
      data = { title: e.data.text() };
    }
  }

  self.registration.showNotification("SWASTIK", {
    body: data.title || data.body || "Notification from SWASTIK",
    icon: "/icon.png",
    vibrate: [200, 100, 200]
  });
});

async function sha256(message) {
  const msgBuffer = new TextEncoder().encode(message);
  const hashBuffer = await crypto.subtle.digest('SHA-256', msgBuffer);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  const hashHex = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
  return hashHex;
}

async function handleTTSRequest(request) {
  try {
    const cache = await caches.open('tts-responses');
    const clonedRequest = request.clone();
    const bodyText = await clonedRequest.text();
    const hash = await sha256(bodyText);
    const mockUrl = new URL(`/api/tts?hash=${hash}`, self.location.origin).toString();

    const cachedResponse = await cache.match(mockUrl);
    if (cachedResponse) {
      return cachedResponse;
    }

    const networkResponse = await fetch(request);
    if (networkResponse.status === 200) {
      const responseToCache = networkResponse.clone();
      await cache.put(mockUrl, responseToCache);
    }
    return networkResponse;
  } catch (error) {
    console.warn('[SW] TTS Cache/Fetch error:', error);
    // Let the error propagate so the client falls back to SpeechSynthesis
    throw error;
  }
}

self.addEventListener("fetch", (event) => {
  const url = event.request.url;
  
  if (url.includes("/api/tts") && event.request.method === "POST") {
    event.respondWith(handleTTSRequest(event.request));
  } else if (url.includes("/api/stt") && event.request.method === "POST") {
    event.respondWith(
      fetch(event.request).catch(() => {
        return new Response(JSON.stringify({ transcript: "" }), {
          headers: { "Content-Type": "application/json" }
        });
      })
    );
  }
});
