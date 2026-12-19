# Mode-Assistent

Prototype of a personal AI stylist (German/English UI). `index.html` is the whole app: body scan with the phone camera, a 3D hologram avatar built from your measurements, and a photoreal result figure.

Open it over HTTPS (GitHub Pages) so the phone camera works. The camera frames are processed on the device.

Team only: the web app opens only after a code is entered on the device. Each device gets its own code (Worker variable `TEAM_CODES`, `name=code` pairs, comma separated); the Worker's `TEST_CODE` is the admin code. The Worker checks every request (5 wrong tries lock that IP for 15 minutes), stores the code's name with each upload, and lets a device code see only its own records while the admin code sees all.
