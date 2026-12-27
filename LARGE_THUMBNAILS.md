> This document describes the earlier thumbnail-only release. See [CUTOUTS.md](CUTOUTS.md) for the current Android editor, storage, build and testing details.

# ClosetArchive — larger thumbnails fork

Based on the upstream MIT-licensed v1.2.0 release (commit
`f9b23619a0951aba09b387e239e32af9d54beafb`).

## Changes

- Two large square tiles per row on typical phone screens, replacing fixed
  64×64 dp thumbnails and four-column grids.
- The tile width is responsive to the available space; cells are capped at 240 dp
  on wide displays to allow more columns.
- The main closet, collections, laundry reminders, outfit history, item selector
  and most-worn statistics use the same grid.
- Full clothing photos are displayed without square-cropping. Names are placed
  in a readable bottom overlay, while the original clothing overlays,
  heatmap indicators, selection behavior and navigation are retained.
- No data schema changes and no additional application permissions or dependencies.

## Build from source

Use Node.js 20+ and the Android development environment required by React Native
0.82.1. Install Android SDK 36, build tools 35.0.0, NDK 27.1.12297006 and a
compatible JDK (17 is recommended).

```sh
npm ci
npm test -- --config jest.config.js --runInBand
cd android
./gradlew assembleRelease
```

On Windows, use `gradlew.bat assembleRelease` instead. The APK should appear in
`android/app/build/outputs/apk/release/`.

The upstream notification dependency is hosted on GitHub. If npm cannot access its
SSH URL, configure Git to use HTTPS for public GitHub repositories before
running npm ci.

The upstream project uses its debug keystore for release signing. Treat such
builds as development/test releases, not production-signed store uploads.
Always export your closet data from the original app before installing a
modified APK; an APK signed with a different certificate cannot update an
existing installation in place.

## Verification

The layout regression tests run with the explicit Jest configuration and check
two-column wrapping, enlarged narrow-phone tiles, wide-screen limits and
uncropped photos. The Android JavaScript bundle was compiled with Metro. The
upstream TypeScript project has pre-existing type errors; the modified files
introduce no additional errors in a baseline comparison.

The provided APK was packaged using the official v1.2.0 APK as the native
base, with the changed source bundled by Metro and compiled to Hermes bytecode
version 96. This is possible because this fork has JavaScript-only changes.
The new APK was zip-aligned and signed with the upstream repository's matching
debug keystore; the package ID, version code, manifest, native libraries and
resource files are unchanged. Verification compared every non-signature ZIP
entry against the original and confirmed that only
`assets/index.android.bundle` changed. A full native Gradle build could not
complete in the workspace, and runtime testing on an Android phone was not
available.
