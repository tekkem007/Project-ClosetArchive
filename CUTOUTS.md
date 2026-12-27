# ClosetArchive for Android · Offline photo cutouts

This branch adds a native editor to the larger-thumbnail fork of ClosetArchive v1.2.0. The current layout remains in place. No network request, new permission, account or model download is needed for cutouts.

## Use

1. Before updating, export your wardrobe in Settings. Keep the export private because it contains your photos.
2. On the add or edit item form, tap the photo. Leave **Remove background** on, then select the camera or gallery. For a new single photo, review the automatic result. Turn the switch off to import the whole photo directly.
3. Use **Erase** to remove leftover pixels and **Restore** to paint missing clothing back from the faint guide. Pinch to zoom up to 8×, drag two fingers to pan and use **Fit** to return to the full image. Adjust the brush with the slider. **Backdrop** cycles through checks, dark and light backgrounds for inspection. The guide and backdrops are never saved.
4. **Undo** and **Redo** cover the last 20 edits in this session. **Auto cutout** resets to the model result. **Original** restores the complete imported image. **Apply** returns your choice to the form. **Cancel** discards this editor session. Tap **Save** in the form to persist the item.
5. To fix a saved image, open the item and tap **Edit cutout** next to the photo. Existing unprocessed photos stay unchanged until edited and saved. Bulk mode processes one photo at a time and skips individual previews. Touch up each item afterward as needed.

## Photo handling

The model isolates the visually prominent subject. It can include a person or hanger, merge touching clothes or miss low-contrast edges. Photograph one garment at a time against a contrasting surface. If the model cannot find a plausible mask, the editor opens with the original and the manual tools available. Bulk mode keeps the original in that case.

Each picked photo is resized to fit within 640 × 640 pixels, converted to JPEG and processed locally. The camera roll file remains unchanged. An edited item stores a transparent WebP preview in the existing image field and a resized JPEG in the optional originalImage field. Earlier items use their existing image as the starting point. The JSON backup includes both images, so it can be larger. Do not use background removal to conceal sensitive information in an exported wardrobe.

## Development

Run npm ci, then npm test -- --config jest.config.js --runInBand. With Android SDK 36, build tools 35, JDK 17 and the project's NDK installed, build inside android with ./gradlew assembleRelease -PreactNativeArchitectures=arm64-v8a. On Windows use gradlew.bat. The repository uses a public debug keystore. For private development only, never use that key for a production store release.

The test APK provided with this source uses the same package and version as the larger-thumbnail build. It was assembled from that native base, with the React package registration, freshly compiled Java and Hermes code, ONNX Runtime libraries and model added. It contains only arm64-v8a libraries. The source also includes the equivalent Gradle dependency and Kotlin registration for rebuilding. Native cutouts are Android-only.

The U²-Net small model, notices and licences are in android/app/src/main/assets/cutout. The model SHA-256 is 309c8469258dda742793dce0ebea8e6dd393174f89934733ecc8b14c76f4ddd8. ONNX Runtime Android is pinned to 1.22.0.

For the host test, obtain the desktop com.microsoft.onnxruntime:onnxruntime:1.22.0 JAR, then run from the project root using a JDK on Linux or macOS.

```bash
JAR=/path/to/onnxruntime-1.22.0.jar
SRC=android/app/src/main/java/com/myclosetx/cutout
mkdir -p build/check
javac -cp "$JAR" -d build/check "$SRC/Segmenter.java" "$SRC/CutoutMask.java" tools/cutout/Check.java
java -ea -cp "$JAR:build/check" com.myclosetx.cutout.Check android/app/src/main/assets/cutout/u2netp.onnx /path/to/photo.jpg
```

The test writes numbered PNG previews in the working directory. The separate AndroidCheck harness exercises native Android bitmap decoding, inference and transparent WebP encoding and needs an Android runtime with the ONNX Android libraries. The original project still has unrelated TypeScript diagnostics in filters and screens.
