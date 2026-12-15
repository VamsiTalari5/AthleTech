# AthleTech | Placement notes

## Resume entry

**AthleTech — Android sports assessment prototype** · React Native, Expo, Kotlin, TensorFlow Lite, FastAPI, PostgreSQL

- Integrated MoveNet Lightning with an Android video pipeline to estimate jump height, count exercise repetitions and time shuttle runs without uploading recordings.
- Built athlete-specific result history, GPS distance tracking and a nearest-neighbor trend coach. Added 14 synthetic tests for movement calculations and progress summaries.

Use these bullets only for work you can demonstrate and explain. Credit the earlier team prototype and describe your contribution and AI-assisted development accurately. Avoid accuracy or user-count claims without evidence.

## Interview introduction

“Our fitness prototype already had activity screens and an Android push-up experiment. I wanted a way to compare repeat attempts without sending videos to a server. In AthleTech, Kotlin runs a pretrained pose model, JavaScript turns landmarks into estimates, and athletes decide which scores to save. FastAPI uses the signed-in athlete’s identity for each database query. The main open question is how well the estimates hold up across devices and camera positions.”

## Questions to practise

**Why use two thresholds?** A single noisy angle near a boundary can create multiple counts. A repetition requires the extended, flexed and extended positions in order. Four missing samples reset the state.

**Did you train the model?** Google trained MoveNet. The work here is integration, frame sampling, movement rules and trend estimation.

**Why divide by eight?** For symmetric flight the ascent lasts half the total time. Substituting that interval into h = g t² / 2 gives g T² / 8. Different takeoff and landing posture breaks the assumption.

**Why local inference?** It avoids video transfer and allows on-device measurement. It costs decoding time, battery and native build complexity. Authentication and saving still require connectivity.

**How would you improve this?** Compare estimates to annotated recordings, measure error by device, and replace the shuttle threshold with user-calibrated lines. Compare trend estimates with a simple last-result baseline.

## Demo

Open the offline demo and point out the sample labels. For the cloud build, create a test account. Record a side-view push-up, inspect the count and save it. Repeat to show the change. Sign in as a second account and show that its journal is empty. Run the tests and explain one deliberately rejected trial.
