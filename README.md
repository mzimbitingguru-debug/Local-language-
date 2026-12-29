# LughaLink Kenya

LughaLink Kenya is a mobile-first Progressive Web App (PWA) for language detection and translation focused specifically on languages spoken in Kenya, with **Kiswahili** and **English** available as bridge languages.

> **Name note:** "LughaLink Kenya" is a temporary working name. To rename the app across the interface, update `APP_CONFIG.name` and `APP_CONFIG.shortName` in `src/config/app.ts` (and the manifest/HTML titles in `vite.config.ts`, `index.html`, and `metadata.json`).

---

## 1. Running and Previewing on an Android Phone (Replit & Local)

1. Install dependencies and start the server:
   ```bash
   npm install
   npm run dev
   ```
   The Express server serves both the `/api/*` endpoints and the Vite frontend on port `3000` (`0.0.0.0:3000`).
2. In **Replit**, open the **Preview** pane and copy or scan the HTTPS preview URL on your Android phone in Chrome.
3. On Android Chrome, tap the menu button (**three dots**) and choose **Install app** or **Add to Home screen** — or open the **About** tab inside the app and tap the **Install LughaLink** button when prompted by your browser.
4. For production builds:
   ```bash
   npm run build
   npm start
   ```
5. To run automated tests:
   ```bash
   npm test
   ```

---

## 2. Configuring Translation & Detection Providers

All provider calls run strictly **server-side** behind `/api/detect` and `/api/translate`. API credentials are never sent to browser code.

Configure environment variables (see `.env.example`):

| Variable | Description |
| :--- | :--- |
| `TRANSLATION_PROVIDER` | Optional. `"gemini"` uses the server-side Gemini provider; `"demo"` forces clearly labelled demo mode. If unset, the server uses Gemini when `GEMINI_API_KEY` is present and demo mode otherwise. |
| `GEMINI_API_KEY` | Secret API key for the Gemini server-side provider (set via your host's Secrets panel or local `.env`). |
| `GEMINI_MODEL` | Optional model override (defaults to `gemini-helium`). |
| `APP_URL` | Public HTTPS URL where the app is hosted. |

### Swapping Providers Later

Translation and detection are isolated behind the `TranslationProvider` interface in `server/providers/types.ts`:

1. Create a new adapter file in `server/providers/` implementing `isConfigured`, `getCapabilities`, `detectLanguage`, and `translateText`.
2. Register the adapter in `server/providers/index.ts` and select it with `TRANSLATION_PROVIDER`.

---

## 3. Current Language Support (Honest Status)

> **Important limitation:** Kenya has dozens of distinct living languages. LughaLink Kenya does **not** claim to detect or translate all of them accurately. The default live provider (`gemini-helium`) is a general multilingual model—not a Kenya-specific translation model trained with calibrated linguistic benchmarks—so fluent speaker review is recommended for important messages, especially for entries marked **Limited support**.

| Status | Languages | Routing & Notes |
| :--- | :--- | :--- |
| **Bridge languages (Supported)** | Kiswahili (`sw`), English (`en`) | Direct pairs with enabled local languages and bridge routing between local pairs. |
| **Supported** | Gĩkũyũ (`ki`), Dholuo (`luo`), Kĩkamba (`kam`), Somali (`so`) | Direct to/from Kiswahili or English; local-to-local pairs route transparently via Kiswahili or English. |
| **Limited support** | Ekegusii (`guz`), Kalenjin (`kln`), Luhya (`luy`), Kĩmĩĩrũ (`mer`), Maa (`mas`), Borana (`gax`), Kĩembu (`ebu`), Kĩgĩriama (`nyf`), Kidawida (`dav`), Sheng (no official ISO code) | Enabled in live mode, but output may miss idioms or blend closely related varieties. Verify accuracy with a fluent speaker. |
| **Coming soon** | Lubukusu (`bxk`), Lulogooli (`rag`), Ng’aturkana (`tuv`), Pokot (`pko`), Ateso (`teo`), Igikuria (`kuj`), Kipsigis (`sgc`), Nandi (`niq`), Tugen (`tuy`), Rendille (`rel`), Suba (`sxb`), Kitaveta (`tvs`) | Listed respectfully for visibility; disabled in the translator until verified with a provider and community reviewers. |
| **Not yet supported** | Kenyan Sign Language (`xki`) | Visual, signed language requiring video technology rather than text translation. |

---

## 4. Adding or Updating Language Metadata

All Kenyan language entries live in a **single configurable file**:

```
src/data/kenyanLanguages.ts
```

When adding or editing an entry:

- Use a stable `id` (lowercase slug) and respectful preferred `displayName` / `endonym`.
- Add verified ISO 639-1 or 639-3 codes only—use `null` when no official code exists (do not invent codes).
- Keep `detectionSupported` and `translationSupported` set to `false` until you have tested the language with your active provider.
- Do not scatter hardcoded language lists in components; both the client UI and server validation read from `src/data/kenyanLanguages.ts`.

---

## 5. Reporting a Missing Language or Correction

Users can open the **Suggest** tab in the app to report:

- A missing Kenyan language
- A preferred community spelling or self-name
- An incorrect translation or misidentified language

No account, name, email, or phone number is collected, and submitted translation text is never automatically attached. Suggestions are accepted by `POST /api/suggestions` (stored in memory for the current server session only) and can also be **copied or downloaded as a JSON file** for sharing with maintainers via an issue tracker.

---

## 6. Demo-Only & Not Yet Implemented Features

- **Demo mode:** Active only when `GEMINI_API_KEY` is unset (or `TRANSLATION_PROVIDER=demo`). Only a small set of verified everyday greetings can be previewed; arbitrary custom text returns an honest "not available in demo mode" message instead of fabricated translations.
- **Persistent suggestion database:** `/api/suggestions` currently holds anonymized submissions in memory only. Connect a persistent store if you deploy publicly and want submissions saved across restarts.
- **Direct local-to-local translation models:** Local-to-local translation currently uses a two-step bridge route (via Kiswahili or English) with the intermediate text shown openly.
- **Voice, camera, and sign language translation:** Not yet implemented (KSL requires video support).
- **Offline phrasebook & cultural glossary:** Curated everyday greetings, polite phrases, replies, and respectful community context notes are bundled in `src/data/phrasebook.ts` and work 100% offline. Each entry is labelled as either **Widely verified** or **Community review recommended**. Gaps are left open rather than invented.
- **Offline translation:** The app shell, manifest, phrasebook, cultural glossary, and Kenyan language directory work offline via the service worker; live detection and translation require internet connectivity.
- **Privacy defaults:** Translation history is not saved by default, user text is sent with `store: false` to Gemini, and submitted text/credentials are never logged on the server.

---

## 7. Packaging the PWA for Android & iPhone App Stores

Because LughaLink Kenya ships with a complete Web App Manifest, separate `any` and `maskable` PNG icons (`192x192`, `512x512`, and `180x180` Apple touch icon), and a service worker:

- **Android (Google Play):** Use **Trusted Web Activity (TWA)** via **Bubblewrap** (`@bubblewrap/cli`) or **PWABuilder** to wrap your deployed HTTPS URL into a signed Android App Bundle (`.aab`). Verify Digital Asset Links (`/.well-known/assetlinks.json`) for full-screen launch without a browser bar.
- **iPhone & Android (Shared Native Wrapper):** Use **Capacitor** (`@capacitor/core`, `@capacitor/android`, `@capacitor/ios`) pointing to the Vite build output (`dist/`) when you later need native capabilities such as speech input, camera OCR, or App Store / Play Store distribution. Keep the translation API hosted over HTTPS so API keys remain strictly on the server.
