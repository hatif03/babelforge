---
name: babelforge-mobile-preview
description: Orchestrate Expo's tunnel + web dev-server modes to give Babelforge's web UI both a scannable QR real-device preview and a no-phone-needed in-browser preview.
---

# Mobile preview + QR

Two preview paths, run together, both built into Expo SDK 50+ — no custom mobile-rendering engine needed. See `docs/trueforge-integration.md` for the research behind this.

## Real device: tunnel + QR

1. In the sandbox, run `expo start --tunnel`. This exposes the Metro bundler over a public URL (`exp://...`) instead of only localhost.
2. Capture that URL from the process output.
3. QR-encode it and render the image next to the chat — this is what a phone with Expo Go scans. Regenerate the code whenever the tunnel URL changes (a sandbox restart gets a new URL).

## No phone: web preview

1. In the same sandbox, also run `expo start --web`. `react-native-web` ships with Expo by default as of SDK 50 — this needs no extra install or config.
2. Iframe the web dev-server URL into a phone-shaped frame in Babelforge's own UI, so it reads as a mobile preview even though it's rendering in a browser tab.
3. Both dev servers can run from the same Metro process/config — don't scaffold two separate projects for this.

## Which to show when

Show both by default once the scaffold step completes. The QR path is the ground truth (real device, real gestures); the web path is the fast fallback for anyone without a phone in hand, including a judge watching a demo. Neither replaces the other.

## P1: cloud simulator fallback

If neither preview path is good enough (e.g. testing actual touch/gesture behavior without a physical device), the `eas-simulator` Expo skill runs the app on a remote cloud-hosted simulator — wire it in as a third tab, not a replacement for the two above.
