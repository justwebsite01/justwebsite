if ('serviceWorker' in navigator) {
  const registerServiceWorker = () => {
    navigator.serviceWorker.register('./service-worker.js')
      .catch((error) => {
        console.error('[Service Worker] Registration failed:', error);
      });
  };

  if (document.readyState === 'complete') {
    registerServiceWorker();
  } else {
    window.addEventListener('load', registerServiceWorker, { once: true });
  }

  window.addEventListener('online', registerServiceWorker);
}
