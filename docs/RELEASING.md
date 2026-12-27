# Fork release process

This repository is an independent fork of bahaaTuffaha/Project-ClosetArchive. Keep the upstream remote and MIT license intact.

1. Branch from the current fork default branch.
2. Add features or fixes and test them. Update CHANGELOG.md with Added, Changed and Fixed sections as appropriate.
3. For every published APK increment android/app/build.gradle versionCode and set versionName to the new semantic version. Match package.json and the root entries in package-lock.json.
4. Rebuild and check the Android install/update path, startup on an empty wardrobe, existing data, photos and cutout editing. Verify APK ABI coverage, alignment, signature and SHA-256. Do not distribute any test key as production signing material.
5. Commit, tag as fork-vMAJOR.MINOR.PATCH, and publish release notes and the versioned APK. Preserve previous tags. Mark debug-signed or device-unverified builds as pre-releases.
6. Provide the download link with each update.

Historical tags fork-v1.2.1, fork-v1.3.0 and fork-v1.4.0 are source milestones. Their test APKs kept upstream version name 1.2.0 and code 10. The startup-fixed source was originally also built with those values; the fork-v1.4.1 package changes only its Android version metadata and signatures, preserving the checked runtime payload. The source Gradle configuration matches that version.

A full native Gradle build and device acceptance test should be completed before any production release. Development APKs use the inherited public debug signing key. A future production signing key will require a separate installation or a backed-up migration when certificates differ.
