# Mode-Assistent

Prototype of a personal AI stylist (German/English UI). `index.html` is the whole app: body scan with the phone camera, a 3D hologram avatar built from your measurements, and a photoreal result figure.

Open it over HTTPS (GitHub Pages) so the phone camera works. The camera frames are processed on the device.

Team only: the web app opens only with a code. There is one admin code (the Worker's `TEST_CODE`). A new device is set up by entering the admin code once and giving the device a name and its own code; the Worker keeps it in R2 under `_codes/`. From then on the device opens the app with its own code, its uploads carry its name, and the test report shows it. The media folder opens with the admin code, as before. The Worker checks every request (5 wrong tries lock that IP for 15 minutes).
