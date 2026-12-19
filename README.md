# Mode-Assistent

Prototype of a personal AI stylist (German/English UI). `index.html` is the whole app: body scan with the phone camera, a 3D hologram avatar built from your measurements, and a photoreal result figure.

Open it over HTTPS (GitHub Pages) so the phone camera works. The camera frames are processed on the device.

Team only: the web app opens only after the team code is entered once per device. The code is the Worker's `TEST_CODE`; the Worker checks it (5 wrong tries lock that IP for 15 minutes) and, from `worker/worker.js` on, also requires it for AI, try-on and shop search.
