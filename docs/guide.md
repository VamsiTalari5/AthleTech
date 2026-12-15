# Run AthleTech

Use Node 22, Python 3.12, JDK 17 and an Android SDK with API 36. Run commands at the repository root. The Android native module requires a development build. Expo Go cannot load it.

## Interview APK

In GitHub Actions open Interview APK, choose a successful run and download the AthleTech-Android-arm64 artifact. Extract it and compare the SHA256SUMS entry with the output of Get-FileHash AthleTech.apk on Windows. The workflow retains artifacts for 14 days. To rebuild, run Interview APK manually. It is a demonstration build signed with the generated development key. It is unsuitable for Play distribution. An upgrade signed by another key will require uninstalling the prior demo build.

## Railway and Neon

Create a free Neon PostgreSQL database. In Railway connect only the AthleTech GitHub repository and select main. Leave the root directory at the repository root. Under Builder choose Dockerfile and set the path to /api/Dockerfile. Set Healthcheck Path to /health and enable Serverless for light demo traffic. Store the pooled TLS connection string as the private DATABASE_URL service variable. Use the dashboard settings because new services cannot opt into legacy Config as Code. Keep secrets out of source and mobile environment variables. Generate the service HTTPS domain and verify /health returns ok. Save just the public HTTPS origin as GitHub Actions repository variable EXPO_PUBLIC_API_URL, then dispatch Interview APK again. Test a throwaway login and confirm history survives a restart. The API creates new tables on first startup. No legacy SQLite accounts are imported.

## Local API

Set DATABASE_URL to a development PostgreSQL URL and TEST_DATABASE_URL to a separate empty disposable PostgreSQL database. Tests insert accounts. Recreate the test database for each run.

```sh
python -m venv .venv
# Activate the environment using .venv/Scripts/Activate.ps1 on Windows or source .venv/bin/activate on Unix
python -m pip install -r api/requirements.txt
python -m unittest api.test_api
python -m uvicorn api.main:app --host 127.0.0.1 --port 8000
```

Alternatively run the container.

```sh
docker build -f api/Dockerfile -t athletech-api .
docker run --rm -p 127.0.0.1:8000:8000 -e DATABASE_URL athletech-api
```

Put a trusted HTTPS reverse proxy in front of port 8000. For development, a temporary HTTPS tunnel can forward to the local API. Use test accounts only. Visit /docs on the API host to inspect the schema. Set EXPO_PUBLIC_API_URL in a local .env file to the complete HTTPS origin without /docs. Never put credentials in EXPO_PUBLIC variables.

## Android

```sh
npm install
npm test
npx expo run:android
```

Enable USB debugging on a connected test device and authorize the build computer. Use the rear camera with a second person starting and stopping each recording. The video is muted and stays in the app cache. No video or GPS coordinates are sent to the API. A score is posted only on Save. Tokens live in memory for the session and expire on the server after 24 hours. Sign in again after restarting the app.

## Architecture

```mermaid
flowchart TD
  A[Expo journal] --> B[Camera]
  B --> C[Android video decoder]
  C --> D[MoveNet Lightning]
  D --> E[Movement calculations]
  A --> F[Foreground GPS]
  F --> G[Distance filter]
  E --> H[Review score]
  G --> H
  H --> I[FastAPI over HTTPS]
  I --> J[(PostgreSQL)]
  J --> K[Authorized result history]
  K --> L[Local trend coach]
```

The app requests one pose per frame sample. Kotlin letterboxes the image to 192 × 192 and returns 17 landmark triples. The JavaScript layer applies a confidence threshold of 0.35. Each athlete can read the latest 200 results for their own profile. The client computes best and latest values within that window. A smaller shuttle time is better.

| Test | Method | Verification |
| --- | --- | --- |
| Vertical jump | Sample near 30 Hz. Estimate cm as 100 × 9.80665 × flight seconds squared / 8. | Compare with manually marked takeoff and landing frames. Keep the camera fixed. Knee tuck, foot threshold and frame rounding bias the result. |
| Sit-ups | Hip angle crosses 110°, 65°, then 110°. | Compare ten complete cycles and three partial cycles against human counts. |
| Push-ups | Elbow angle crosses 150°, 100°, then 150°. | Repeat from both sides. Check that a lost pose resets the counter. |
| Shuttle | Sample at 8 Hz. Start after the initial hold and require a horizontal excursion of 36% of the model square before return. | Place A and B well apart across the visible width. Compare against stopwatch timing. This does not verify distance or line contact. |
| Endurance | Accumulate foreground GPS fixes over 12 minutes. Reject poor accuracy, small movements and implausible speed. | Use a marked track. Check signal loss and compare against known lap distance. Keep the display active. |

For each device record lighting, camera distance, reference measurement, estimate and rejected trials. Compute mean absolute error on measured trials and report rejection rate separately. Synthetic test results cannot establish field accuracy.

The trend coach uses three historical neighbors with the most similar relative change after six observations. The mean subsequent change determines a short feedback message. This small-sample heuristic has no validated predictive accuracy and does not predict injuries.

## Release checklist

Test denied permissions, interrupted recordings, network failures, empty history, two accounts, sign-out and expired tokens. Test an Android release build on representative hardware. Add rate limiting, recovery and deletion flows, data retention controls and independent calibration before a public deployment. Scores are client-reported and unsuitable for verified competition rankings. Use a dedicated PostgreSQL role for the demo and avoid collecting real athlete information.
