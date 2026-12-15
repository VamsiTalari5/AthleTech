# AthleTech

Android field tests for athletes. A React Native client processes video locally with MoveNet and records measurements in a per-athlete journal. See docs/guide.md for setup, architecture, validation and limitations.

Based on the Expo fitness-app prototype and the local AthleTech Android pose module. This project uses a separate application ID and database. No legacy accounts or recordings are imported.

## Interview demo

Choose **Try offline demo** to explore a sample journal. Start a test, review the estimate and save a temporary result. Exit clears attempts. No API or login is required for this path. The cloud profile controls appear only in builds configured with an HTTPS API origin.

[ARM64 APK builds](https://github.com/VamsiTalari5/AthleTech/actions/workflows/apk.yml) · [Presentation assets](https://github.com/VamsiTalari5/AthleTech/tree/main/docs)

<img src="docs/welcome.png" width="260" alt="Offline demo entry"> <img src="docs/journal.png" width="260" alt="Sample test results and trends">

[Watch the offline journal walkthrough](docs/walkthrough.webm) · Expo web preview with synthetic data. The camera requires the Android build.

## Start here

- [Installation, architecture diagram and field validation](docs/guide.md)
- [Résumé entry, interview questions and demo](docs/interview.md)
- [Automated checks](../../actions)

| Assessment | Output |
| --- | --- |
| Vertical jump | Estimated height in cm |
| Sit-ups and push-ups | Complete repetitions |
| Shuttle | Out-and-back time in seconds |
| 12-minute run | Foreground GPS distance in meters |

Run `node --test tests/*.test.mjs` with Node 22 for the synthetic tests. For the app, configure the API and build the Android client as described in the guide. This is a development prototype. Device validation is outstanding.

MoveNet Lightning is distributed with its [notice](modules/athletech-pose/android/src/main/assets/movenet-NOTICE.txt) and [Apache 2.0 license](modules/athletech-pose/android/src/main/assets/movenet-LICENSE.txt).
