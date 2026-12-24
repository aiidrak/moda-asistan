# Mode-Assistent

Prototype of a personal AI stylist (German/English UI). `index.html` is the whole app: body scan with the phone camera, a 3D hologram avatar built from your measurements, and a photoreal result figure.

Open it over HTTPS (GitHub Pages) so the phone camera works. The camera frames are processed on the device.

Team only: the link is used by the team only. A new device sets itself up on first open with a name and its own code; the Worker keeps it in R2 under `_codes/`. From then on the device opens the app with its own code, its uploads carry its name, and the test report shows it. The media folder opens with the admin code (the Worker's `TEST_CODE`) and shows every device's records. The Worker checks every request (5 wrong tries lock that IP for 15 minutes).

`hologram.html` is a trial copy of the app for the hologram scan: the same app and the same scan rules, but on the front and back scan steps the card shows a blue hologram built from the live pose landmarks (never the camera image) instead of the avatar. During each shot the hologram is scanned in from the feet up, then the standard base suit (socks, leggings, long-sleeved top) is woven on from the feet up. `index.html` is unchanged.

Usage log: the app notes each opening, each capture, each unfinished body scan with its step and reason, try-on photos and scanned garments (time, kind, device name; no pictures) as empty `use-*.json` records in the archive, on every device with a code, also when the upload of captures is off. Settings > Test > Nutzung lists them by day.
