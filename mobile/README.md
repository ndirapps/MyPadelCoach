# VolleyAlley (native app)

Expo SDK 58 / React Native app for iPhone and Android. It talks to the existing Cloudflare Worker
(`my-padel-coach`); nothing in the Worker or the website changes for it.

## Layout

Nothing in `mobile/` imports from outside it. App code imports through the `@/` alias, which means `src/`.

- `src/app` – routes only (Expo Router). Each screen route is one line that re-exports a screen from a feature;
  the `_layout` files declare the navigators. The bottom bar shows four items: second hand, add (+), feed, chat.
  `me` is the profile, opened from the avatar at the top right.
- `src/features/<name>` – one folder per part of the app: `auth`, `profile`, `feed`, `chat`, `market`,
  `venues`, `safety` (reports and blocks), and the switched-off `coach` (video analysis) and `reels`. Each has:
  - `<Name>Api.ts` (its server calls), `types.ts`, and `index.ts` (its public surface and its one API instance);
  - `screens/`, `components/` and `logic/` (pure rules, tested in Node).
  - `features/auth/session.tsx` holds who is signed in (`useSession`, `useMe`).
  `test/api-contract.json` records every server call; `npm test` checks the APIs still send exactly that.
- Switched-off parts: `config.features.coach` and `config.features.reels` (off by default;
  `EXPO_PUBLIC_FEATURE_COACH=on` or `EXPO_PUBLIC_FEATURE_REELS=on` switches one on). Their code stays; a link
  into one shows `ui/Unavailable`.
- `src/shell` – what holds the app together: `AppProvider` (language and session around every screen), the
  bottom bar (`TabBar`, `tabs`) and the creation sheet behind the plus (`CreateSheet`).
- `src/core` – the plumbing every feature uses, created once in `src/core/services.ts`:
  - `config` – server and website address, environment and feature switches, from `EXPO_PUBLIC_*` build settings (`.env.example`, `eas.json`). Default: the beta server.
  - `http` – `HttpClient` and `ApiError`. The Worker sets an HttpOnly `mpc_session` cookie; on the phone the app reads it from the sign-in response, keeps it in the keychain and sends it in a `Cookie` header; in the browser the browser keeps it.
  - `session`, `storage` – where the session token and small values are kept (keychain on the phone, localStorage in the browser).
  - `upload` – `UploadService`, the one uploader for videos, clips and photos (parts, resuming, retries, cancelling).
  - `media` – choosing photos and videos on the device, protected image and video sources, protected downloads.
  - `i18n` – language (Hebrew by default, English switch), dictionaries, `fill`, `errorText`, Israel time, app-only strings.
  - Phone and browser differ only inside `core`, by file name: `x.ts` for the phone, `x.web.ts` for the browser.
- `src/ui` – the shared design system: `kit` (text, buttons, fields, screens), `icons`, `brand`, `TopBar`,
  `confirm`, `Unavailable`. Nothing feature-specific.
- `src/legacy` – only the text dictionaries copied from the website, until they are split per feature (phase 5).
- `viewer/` – the 360° racket page, shown by `features/market/components/Viewer360` in a web view.
  `npm run build:viewer` rebuilds `src/generated/viewerHtml.ts` after a change there.
- `brand/` – the icon drawn as code. `npm run build:icons` rewrites the SVGs and the PNGs in `assets/`.

## Commands

    npm install
    npm run typecheck
    npm test                      # core, viewer and rules tests (Node)
    npm run lint
    npx expo start                # the app opens in our development build (not Expo Go)
    npx expo export -p web && node scripts/preview.mjs   # browser preview on http://127.0.0.1:5210, proxied to production

The browser preview is a functional check only. It is not a phone test.

## Development build

The app runs as a development build: our own app with the development client inside, which loads the code from
`npx expo start`. A new build is needed only when native code or `app.json` changes; everyday changes reload at once.
The identifier is temporary (`com.nakamasoftware.dev`) until the product name is final. The Expo project is
`@nakama-software/vibora`.

### Android, on a Windows PC

Needs a JDK (17 or newer) and the Android SDK with its licences accepted; Gradle downloads the rest.

    set ANDROID_HOME=C:\Android\sdk
    npx expo run:android          # builds, installs on the connected phone or emulator, starts the dev server

`android/` is generated (`npx expo prebuild -p android`) and not committed.

Windows path length: one native library fails to compile with "ninja: error: mkdir(...): No such file or directory"
when the project path is long, because the SDK's CMake 3.22.1 ships ninja 1.10, which cannot use paths over 260
characters. Fix once per PC: enable long paths in Windows, install a newer CMake with the SDK manager
(`sdkmanager "cmake;4.1.2"`) and copy its `bin\ninja.exe` over `cmake\3.22.1\bin\ninja.exe` (keep the old one).
A drive letter made with `subst` does not help. A short project path (for example `C:\dev\app`) avoids it too.

### iPhone

iPhone builds need a Mac, so they run on EAS (`eas.json`): `development` (development build for registered iPhones),
`simulator`, `preview` (internal distribution) and `production` (TestFlight). The free plan allows 15 iOS builds a month.

    npx eas-cli device:create                        # once per iPhone: registers it for internal builds
    npx eas-cli build -p ios --profile development   # asks for the Apple Developer sign-in the first time

Install the build from the link EAS prints, then `npx expo start` and open the app.
