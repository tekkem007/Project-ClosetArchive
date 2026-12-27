# Changelog

The fork uses semantic versioning with a `fork-v` tag prefix to distinguish its releases from upstream tags. Historical milestone tags reference the original fork commits; early test APKs retained upstream Android version name 1.2.0 and code 10.

## [fork-v1.4.1] — 2026-12-27

### Fixed
- Explicitly initialize the navigation stack on the closet home screen, including when no garments exist.
- Handle a missing or invalid item by offering a return to the closet rather than rendering an empty detail screen.
- Display restoration/loading feedback and initialize safe-area metrics.
- Add startup simulations covering empty and populated wardrobes, with and without initial insets.

### Changed
- Set the Android version name to 1.4.1 and version code to 14; synchronize package metadata.
- Add upstream attribution, release documentation and a versioned changelog.
- Maintain the previous package ID, test signing certificate and storage format.

### Validation
- 18 Jest tests and four Metro startup simulations passed for the startup-fixed code.
- APK version, ZIP integrity, alignment, signature and unchanged application payload checked.
- Physical Android device acceptance testing remains pending.

## [fork-v1.4.0] — 2026-12-27

### Added
- New closet layout, search/category filters and single/dual column views.
- Garment detail views with edit and outfit logging actions.
- Outfit timeline and calendar, quick-add actions, laundry view and wear statistics.
- Redesigned photo forms retaining the offline cutout workflow.

### Known issue
- The initial route could show a blank screen on a new installation. Corrected in fork-v1.4.1.

## [fork-v1.3.0] — 2026-12-27

### Added
- Offline automatic background removal using U²-Net small and ONNX Runtime Android.
- Interactive erase/restore brushes, pinch zoom, panning, brush size and background preview.
- Undo/redo, reset to automatic cutout, restore original and cancel/apply.
- Optional resized original image retained with the transparent preview for later correction.
- Single-photo review and bulk-import background processing, with original-image fallback.

### Notes
- Android-only native cutout editor; model may miss edges or retain nearby subjects.
- Backups include original images where present and may be larger.

## [fork-v1.2.1] — 2026-12-27

### Changed
- Replaced small fixed thumbnails with responsive larger squares, typically two across.
- Applied the grid throughout clothing galleries, collections, outfit picking and statistics.
- Retained aspect ratio, garment overlays, selection and navigation.
- No new permissions or storage migration.

## [v1.2.0] — Upstream base

Original [Project-ClosetArchive v1.2.0](https://github.com/bahaaTuffaha/Project-ClosetArchive/releases/tag/v1.2.0), commit `f9b23619a0951aba09b387e239e32af9d54beafb`. See the upstream repository for original release history and attribution.
