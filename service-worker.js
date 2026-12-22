const CACHE_NAME = 'calculadora-cache-v3';

const urlsToCache = [
  './',
  './index.html',
  './styles.css',
  './script.js',
  './manifest.json',
  './assets/mercado_pago_calculadora_icon.png'
];

const arquivosPrincipais = [
  './',
  './index.html',
  './styles.css',
  './script.js',
  './manifest.json'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(urlsToCache))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys
          .filter((key) => key.startsWith('calculadora-cache-') && key !== CACHE_NAME)
          .map((key) => caches.delete(key))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const request = event.request;

  if (request.method !== 'GET') return;

  const url = new URL(request.url);

  // Não intercepta requisições de outros domínios.
  if (url.origin !== self.location.origin) return;

  const caminho = url.pathname;
  const ehArquivoPrincipal = arquivosPrincipais.some((arquivo) => {
    const caminhoArquivo = new URL(arquivo, self.location.origin).pathname;
    return caminho === caminhoArquivo;
  });

  // HTML, CSS, JavaScript e manifest: prioriza sempre a versão do servidor.
  if (ehArquivoPrincipal) {
    event.respondWith(
      fetch(request, { cache: 'no-store' })
        .then((response) => {
          if (response && response.ok) {
            const copia = response.clone();
            event.waitUntil(
              caches.open(CACHE_NAME).then((cache) => cache.put(request, copia))
            );
          }
          return response;
        })
        .catch(async () => {
          const cache = await caches.open(CACHE_NAME);
          return await cache.match(request) || await cache.match('./index.html');
        })
    );
    return;
  }

  // Imagens e demais recursos: utiliza cache e busca no servidor quando necessário.
  event.respondWith(
    caches.match(request).then(async (cached) => {
      if (cached) return cached;

      try {
        const response = await fetch(request);

        if (response && response.ok) {
          const copia = response.clone();
          event.waitUntil(
            caches.open(CACHE_NAME).then((cache) => cache.put(request, copia))
          );
        }

        return response;
      } catch (erro) {
        return new Response('Recurso indisponível offline.', {
          status: 503,
          statusText: 'Service Unavailable',
          headers: { 'Content-Type': 'text/plain; charset=utf-8' }
        });
      }
    })
  );
});