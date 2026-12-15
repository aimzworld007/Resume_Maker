# BuildCV Android App (TWA)

Trusted Web Activity: the live https://buildcv.online inside a real Android app.
Website updates appear in the app automatically. No video/file is stored in the app.

## Easiest: PWABuilder (no coding)
1. Go to https://www.pwabuilder.com
2. Enter `https://buildcv.online` and start.
3. Package for Android -> Google Play -> download the `.aab` + signing key.
4. Save the signing key safely (needed for every update).
5. PWABuilder gives `assetlinks.json`: put it in this repo at
   `public/.well-known/assetlinks.json`, deploy, then verify it opens at
   `https://buildcv.online/.well-known/assetlinks.json`.
6. Create a Google Play Console account (one-time $25), create the app
   `online.buildcv.twa`, upload the `.aab`, add screenshots/description, submit.

## Alternative: Bubblewrap CLI
```bash
npm i -g @bubblewrap/cli
cd android-twa
bubblewrap init --manifest=https://buildcv.online/manifest.webmanifest
bubblewrap build
```
This creates `app-release-signed.aab` and prints the SHA-256 fingerprint for
`assetlinks.json` (step 5 above).

## Notes
- Package ID: `online.buildcv.twa` (cannot change after Play Store publish).
- Keep the keystore + passwords backed up. Losing them blocks app updates.
- Every Play Store update needs a higher version code.
