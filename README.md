# ClosetArchive — wardrobe fork

A community fork of [Project-ClosetArchive by Bahaa Tuffaha](https://github.com/bahaaTuffaha/Project-ClosetArchive), based on upstream [v1.2.0](https://github.com/bahaaTuffaha/Project-ClosetArchive/tree/v1.2.0). An offline wardrobe organizer with larger clothing previews, local photo cutouts and a redesigned Android interface.

## What's new

- **Larger thumbnails:** responsive two-column grids with uncropped clothing images across the closet, outfit history, collections, laundry and statistics.
- **Automatic background removal:** on-device U²-Net small segmentation with ONNX Runtime. No account, external API or model download is required.
- **Manual cutout editor:** erase and restore brushes, zoom and pan, brush sizing, backdrop preview, undo/redo and original-photo restoration.
- **Wardrobe redesign:** closet search and filters, one/two-column viewing, garment details and wear history, outfit timeline/calendar, quick add, laundry and statistics.
- **Startup recovery:** an explicit home route, loading feedback and a recovery action for invalid item details.

## Download and installation

The current fork release is **1.4.1 (Android build 14)**. Obtain the ARM64 test APK from this fork's Releases section when published. It supports Android devices with arm64-v8a processors. Export a wardrobe backup in Settings before installing or updating. The package ID remains `com.myclosetx`; Android requires the same signing certificate for an in-place update. Never uninstall an existing installation before backing up its data.

The supplied APK is a development-signed test build assembled from the upstream Android base and the fork's native and JavaScript changes. It is not a production-signed store release. Automated launch simulations, unit tests and APK integrity checks were performed. Physical-device launch, camera and end-to-end editor tests remain outstanding. The fork's new native editor is Android-only; iOS parity is not claimed.

## Versions

| Fork release | Changes |
| --- | --- |
| fork-v1.4.1 | Startup fix and versioned Android packaging |
| fork-v1.4.0 | Wardrobe interface and navigation |
| fork-v1.3.0 | Offline automatic and manual photo cutouts |
| fork-v1.2.1 | Larger responsive thumbnails |
| v1.2.0 (upstream) | Original release, used as the base |

See [CHANGELOG.md](CHANGELOG.md) for detailed release history and [docs/RELEASING.md](docs/RELEASING.md) for packaging details.

## Usage and development

- [Wardrobe interface and startup testing](WARDROBE.md)
- [Cutout workflow, storage and model testing](CUTOUTS.md)
- [Thumbnail layout and original build notes](LARGE_THUMBNAILS.md)

Use Node.js 20+, JDK 17, Android SDK 36, build tools 35.0.0 and NDK 27.1.12297006.

```sh
npm ci
npm test -- --config jest.config.js --runInBand
cd android
./gradlew assembleRelease -PreactNativeArchitectures=arm64-v8a
```

On Windows, use `gradlew.bat`. The Gradle APK is generated in `android/app/build/outputs/apk/release/`. The upstream debug signing configuration is for testing only; use a private release key for production distribution. The upstream notification dependency uses a GitHub SSH URL, which may require a Git HTTPS rewrite for public repositories. Full Gradle packaging has not been completed in this workspace, and upstream TypeScript diagnostics remain.

## Credits and license

- **Original app:** [Bahaa Tuffaha](https://github.com/bahaaTuffaha) and [upstream contributors](https://github.com/bahaaTuffaha/Project-ClosetArchive/graphs/contributors). All original code, design, history and contributions are credited to their respective authors.
- **Fork modifications:** developed for the fork maintainer with AI assistance. This fork is independent and is not an official upstream release.
- **Segmentation:** U²-Net by Xuebin Qin and collaborators, with U²-Net small weights distributed through [rembg](https://github.com/danielgatis/rembg). Inference uses [ONNX Runtime](https://github.com/microsoft/onnxruntime). Model and runtime notices are retained in the [cutout assets](android/app/src/main/assets/cutout).
- **License:** the original [MIT license](License), copyright © 2023 Bahaa Tuffaha, is preserved verbatim. Third-party notices and licenses remain applicable to their respective components.
- [Original upstream README](docs/UPSTREAM-README.md) is archived here for reference.
