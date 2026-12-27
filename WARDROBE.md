# ClosetArchive for Android

## Using the new interface

- **Closet** opens with two columns. The square icon switches to a single column. Use category chips, the search field and sliders to filter the same items. The gear opens Settings.
- Tap a garment for its wear history. Tap **Edit** or long-press the closet card to enter the form. **Edit cutout** appears below imported photos. The offline editor is described in [CUTOUTS.md](CUTOUTS.md).
- **Log outfit** starts with the current garment selected. Pick other pieces and tap **Next**. A garment that belongs to two collections counts once.
- **Outfits** has a timeline and a monthly calendar. A dot marks days with entries. Select a day to browse it, or log an outfit from an empty day. Tap a title or its three dots for notes and deletion controls.
- The center **+** opens clothing, outfit and collection actions. Choose a category for single or bulk imports.
- **Laundry** lists items due under the current reminder settings. Mark washed resets that item's counter. **Stats** shows totals and ranks items by this calendar month and across all recorded wear dates.

## Build and checks

The ARM64 test APK uses the previous cutout build's Android resources, native libraries, package ID, version and debug signing key. Its Metro and Hermes bundle was rebuilt from this source. No data migration is required. Export a backup from Settings before updating. Keep the existing installation if Android declines the update. Use a separate private signing key and an appropriate version for any production distribution.

Run these checks from the repository root after installing the dependencies.

```sh
npx tsc --noEmit
npx jest --config jest.config.js --runInBand
```

The screen tests use React test renderer with mocked navigation and native dependencies. They cover interactions and data binding. The APK was checked for alignment, signature, archive integrity and retained native assets. Installation, screen rendering on hardware and end-to-end camera use still require device testing.

## Startup fix

The stack explicitly opens StackNavHome. Previously the first declared route was ItemDetail, which required a selected garment. Opening the app on an empty closet therefore produced a blank screen. An invalid detail route now offers a return to the closet. The root supplies initial safe-area metrics and displays a loading indicator during storage restoration.

To test a locally built, trusted Metro bundle, run the following commands from the project root. These checks run the entry point, persistence and routing with simulated Android modules. They inspect the rendered tree for the home route, wardrobe and primary controls.

```sh
npx react-native bundle --platform android --dev false --minify false --entry-file index.js --bundle-output /tmp/closet.jsbundle
node tools/check-launch.cjs /tmp/closet.jsbundle
node tools/check-launch.cjs /tmp/closet.jsbundle --populated
node tools/check-launch.cjs /tmp/closet.jsbundle --no-insets
node tools/check-launch.cjs /tmp/closet.jsbundle --populated --no-insets
```
