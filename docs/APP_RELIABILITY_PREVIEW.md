# Companion app reliability preview

This development branch builds separately installed Windows and Android previews.
It does not replace the published v1.2.0 downloads or deploy the website or map.
The applications remain internet-dependent companions for the Project: Extinction
website; they are not Unreal Engine game builds.

## What changes

- A failed Android main-page request shows Retry and Home controls. Failed images
  and frames do not replace the page. Retry keeps the full requested map URL.
- Windows offers Retry, Home, or Stay here after a main-page network error, HTTP
  error, or renderer crash. Cancelled loads and subresource failures are ignored.
  An answer to an old dialog cannot override a newer navigation.
- Preview application IDs, labels, Windows storage, and filenames are separate
  from stable. Android's preview remains debug-signed; Windows remains unsigned.
- Android retains fullscreen, video, popup routing, downloads, navigation, and
  graphics diagnostics. Video exit no longer requires an API-26-only getter on
  the supported Android 7 devices. WebView resources are released on destruction.

## Validation

The `Companion app reliability preview` workflow runs Node recovery-policy tests,
real Electron navigation/HTTP/crash recovery checks, Android unit tests, and both
native builds. It uploads the EXE, APK, Android test report, and SHA256 checksums
as Actions artifacts. It has no release-publication or Pages-deployment job.

Device review still needs to cover initial offline startup, Retry after restoring
connectivity, opening the stable map, fullscreen and video exit, Back/Home, and
installing the preview alongside v1.2.0. CI compilation or headless checks do not
establish Android device graphics performance or a working V2 map renderer.
