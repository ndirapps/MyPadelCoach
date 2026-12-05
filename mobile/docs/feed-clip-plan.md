# Feed clips cut on the phone

Decided 6 Dec 2026. Today a feed post uploads the whole original video; the server then hands it to the media
service (a developer laptop) to cut the chosen part. That is slow, heavy on mobile data, and sends members'
videos through a personal computer. The phone will cut and shrink the clip itself and upload only that.

## Decisions

- Clips are 2 to 60 seconds, 720p H.264 + AAC, about 20 MB per minute, with a poster image.
- The cutting is our own small native module (`mobile/modules/clip-export`): Media3 Transformer on Android,
  AVFoundation on iPhone. No FFmpeg. Research and alternatives: see the session notes of 5 Dec 2026.
- The app runs as a development build from now on, not in Expo Go (Expo Go cannot load our native module).
  Android is built on the development PC; iPhone through EAS (15 free builds a month), under the
  `nakama-software` Expo organisation.
- The app identifier is temporary (`com.nakamasoftware.dev`) until the product name is final. It must be
  decided before the first store upload.
- The server change goes onto the current Cloudflare backend; the AWS port carries it over later.

## Stages

1. The current app as a development build on Android and iPhone, no feature change. Smoke test on both.
2. The `clip-export` module: clip + poster, progress, cancel. Android first, then iPhone.
3. The trim screen: thumbnail strip, two drag handles, looping preview; export, then upload in the background
   while the caption is written. The feed screens get their data hooks here.
4. The server accepts a finished clip and poster and publishes without the media service. The old flow keeps
   working during the transition.
5. Switch-over: deploy, new builds on the phones, the laptop media service is switched off.
6. Device checks: iPhone HEVC/HDR, portrait and landscape, no sound, 5-minute 4K, Android phone, leaving the
   app mid-export. Upload size and time measured before and after.

## Later: the browser version (story F15)

The browser has neither platform encoder, so it needs its own engine behind the same interface as the native
module: WebCodecs plus an MP4 writer, with ffmpeg in the browser as fallback. Verify browser support first
(sound encoding on Safari and Firefox). Until then the web build accepts videos up to 60 seconds and uploads
them uncut. Keep the module boundary such that the browser engine plugs into the same place.
