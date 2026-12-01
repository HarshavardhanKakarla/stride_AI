# StrideAI

**AI-Powered Running Biomechanics & Gait Analysis Platform**

StrideAI is a production-grade React Native / Expo mobile application that uses on-device 33-point pose estimation, deterministic biomechanics signal processing, and explainable coaching rules to help runners analyze form, prevent injuries, and track progress over time.

---

## Key Features

- **Multi-Angle Video Capture:** Guided Side, Front, and Rear view recording (`720p+`, `30 FPS`, up to 60s) with setup validation, full-body detection overlay, and live recording timer.
- **On-Device Pose Processing:** 33-point MediaPipe-compatible landmark validation, hip-centered normalization, confidence filtering/interpolation, and One Euro adaptive temporal smoothing.
- **Biomechanics Analysis Engine (Pure JS):**
  - **Side View:** Head alignment, torso lean, knee flexion/drive, hip extension, foot strike classification (heel/midfoot/forefoot), overstriding detection, cadence, stride length, vertical oscillation, and ground contact time (GCT).
  - **Front View:** Shoulder/head tilt, arm swing symmetry & midline crossover, pelvic drop, foot placement symmetry, and dynamic knee valgus estimation.
  - **Rear View:** Spine alignment, pelvic rotation, hip stability, and left-right balance.
- **Scoring & Explainable Coaching:** Overall & category subscores (Posture, Stability, Symmetry, Foot Strike, Efficiency) paired with evidence-linked coaching feedback and corrective drill recommendations.
- **Interactive Run Replay:** Frame-by-frame scrubbing (`±1`, `±5`, slow motion `0.25x`/`0.5x`), skeleton overlay, joint angle inspector, Center of Mass & stride path visualization, and clickable gait event markers.
- **Run Comparison & Trends:** Synchronized side-by-side Run A vs. Run B comparison plus local SQLite history and Victory Native trend charts.
- **PDF Report Generation:** Exportable, shareable biomechanical analysis reports via `expo-print` and `expo-sharing`.

---

## Architecture

StrideAI is organized around **business domain ownership boundaries** with a **pure-JavaScript engine layer** (zero React or native dependencies):

```
StrideAI/
├── contracts/          # Immutable data schemas (Run, Landmark, Analysis, Score, Feedback, GaitEvent, Report)
├── engine/             # Pure JS computation (pose, biomechanics, scoring, coaching, frame)
├── domains/            # 9 isolated feature domains (capture, pose, biomechanics, scoring, coaching, replay, reporting, history, comparison)
├── platform/           # Infrastructure (SQLite repositories, filesystem, permissions, preferences, design system, navigation)
├── providers/          # App-level React providers (Database, QueryClient, Theme)
├── __mocks__/          # Jest native module mocks
└── scripts/            # Deterministic synthetic gait dataset generator
```

---

## Tech Stack

- **Mobile:** React Native `0.83` (`newArchEnabled`), Expo SDK `55`, React `19.2` (JavaScript ES6+ with JSDoc)
- **State & Data:** Zustand `5.x`, TanStack Query `5.x`, `expo-sqlite`, `expo-file-system`, `AsyncStorage`
- **Navigation & UI:** React Navigation `7.x`, `react-native-reanimated` `4.x`, `react-native-gesture-handler` `2.x`, `react-native-svg`, `victory-native`
- **Camera & Media:** `react-native-vision-camera` `4.x`, `expo-camera`, `expo-av`, `expo-video-thumbnails`
- **Reports:** `expo-print`, `expo-sharing`
- **Testing:** Jest + `jest-expo` + React Native Testing Library

---

## Getting Started

### Prerequisites
- Node.js `>= 20`
- Expo CLI / EAS CLI (`npx eas-cli`)
- Android Studio / Xcode (for native dev-client builds)

### Installation

```bash
npm install --legacy-peer-deps
```

### Running Tests

```bash
npm test
```

### Running in Development (Dev Client)

```bash
npx expo start --dev-client
```

### Building an Installable Android APK (EAS)

```bash
npx eas build --platform android --profile preview
```

---

## License

This project is licensed under the [MIT License](./LICENSE).

