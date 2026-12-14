const IMAGE_CACHE = 'kioskking-images-v1'

self.addEventListener('install', event => {

  console.log('SW Installed')

  self.skipWaiting()

})

self.addEventListener('activate', event => {

  console.log('SW Activated')

  event.waitUntil(
    self.clients.claim()
  )

})

self.addEventListener('fetch', event => {

  const request = event.request

  if (
    request.destination !== 'image'
  ) {
    return
  }

  event.respondWith(

    caches.open(IMAGE_CACHE)
      .then(async cache => {

        const cached =
          await cache.match(request)

        if (cached) {

          return cached

        }

        const response =
          await fetch(request)

        cache.put(
          request,
          response.clone()
        )

        return response

      })

  )

})