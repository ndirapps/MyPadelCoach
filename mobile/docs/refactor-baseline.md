# Refactor baseline

The state of the app before the restructure into `core/` and `features/` began. Every later phase
must still pass these checks.

- Branch: `refactor/mobile-standalone`, created from `feat/vibora-analysis` at `be57220` on 5 Dec 2026.
- Device: the app at `be57220` ran correctly on a phone in Expo Go (SDK 58), checked by Itamar.

## Checks

Run from `mobile/`.

| Check | Command | Baseline |
|---|---|---|
| Type check | `npm run typecheck` (app, then the 360° viewer) | passes |
| Tests | `npm test` | 60 pass, 0 fail (19 at phase 0; 13 viewer tests moved in phase 1; 23 core tests in phase 2; 5 in phase 3, including the 117-call server contract) |
| Lint | `npm run lint` | 0 errors, 42 warnings (listed below) |
| Self-contained | nothing in `mobile/` imports from outside it; CI installs and builds `mobile/` alone | passes (since phase 1) |
| iOS bundle | `npx expo export -p ios --output-dir <folder outside the repo>` | builds |
| Android bundle | `npx expo export -p android --output-dir <folder outside the repo>` | builds |
| Web bundle | `npx expo export -p web --output-dir <folder outside the repo>` | builds |
| Phone | `docs/smoke-test.md` | passes |

## Known lint debt

Lint was introduced in phase 0 with Expo's standard rules. Existing code breaks five React rules.
Fixing them changes behaviour, so they are warnings for now (see `eslint.config.js`). A rule goes
back to `error` once its count reaches zero. Do not add new cases.

| Rule | Count | What it means | Where |
|---|---|---|---|
| `react-hooks/refs` | 17 | A ref is read or written while rendering | `features/coach/components/coachReport`, `features/coach/screens/AnalysesScreen`, `features/coach/screens/AnalysisScreen`, `features/feed/screens/PostScreen`, `features/reels/components/reel` (4), `features/reels/screens/ReelEditorScreen`, `shell/CreateSheet` (6), `viewer/src/Viewer` (2) |
| `react-hooks/set-state-in-effect` | 12 | State is set directly at the start of an effect, causing an extra render | `features/auth/screens/SignInScreen`, `features/auth/session`, `features/chat/screens/ConversationScreen`, `features/coach/screens/JoinAnalysisScreen`, `features/feed/components/feedPost`, `features/feed/screens/ComposeScreen`, `features/feed/screens/FeedScreen`, `features/feed/screens/PostScreen`, `features/market/components/Gallery`, `features/market/components/viewerInit`, `features/reels/screens/ReelEditorScreen`, `viewer/src/Viewer` |
| `react-hooks/exhaustive-deps` | 7 | An effect does not list everything it uses, so it can run with stale values | `features/auth/screens/SignInScreen`, `features/coach/screens/JoinAnalysisScreen`, `features/market/components/Gallery`, `features/market/components/viewerInit`, `features/market/screens/ListingEditScreen`, `features/market/screens/MarketScreen`, `viewer/src/Viewer` |
| `react-hooks/immutability` | 4 | A value is changed after React received it | `features/coach/components/coachReport` (2), `features/feed/screens/ComposeScreen` (2) |
| `react-hooks/purity` | 2 | Rendering calls something impure, such as the current time | `features/chat/screens/ConversationScreen`, `features/chat/screens/GameFormScreen` |

Paths are under `src/` unless they start with `viewer/`. They moved with their files in phase 4a; the
cases themselves are unchanged since phase 0 (the four `viewer/src/Viewer` ones arrived with the viewer in phase 1).
Several are bugs found in the code review (stale polling in the coach report, the market search effect).
They are fixed in phase 4b, where each feature's screens get their data hooks.

Fixed in phase 0, with no change in behaviour: an unused import in `chat/game.tsx`, and an explicit
`Buffer` import in `brand/generate.mjs`.
