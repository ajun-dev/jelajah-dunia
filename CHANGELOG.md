# Changelog

All notable changes to **JelajahDunia** will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.0.0] - 2026-12-19

### Added

- **Architecture & Tooling:** React 19, Vite, TypeScript 5.x strict mode (`strict`, `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`), Tailwind CSS v4 warm storybook WCAG 2.2 AA palette, ESLint 9 (`strictTypeChecked`, `stylisticTypeChecked`, Airbnb-aligned rules, `jsx-a11y` strict, `react-hooks`), Prettier, and Vitest + React Testing Library.
- **Security & Child Privacy (OWASP Top 10 & ISO/IEC 29100):** Strict Content-Security-Policy in `index.html`, `referrer="no-referrer"`, zero PII collection, strict HTTPS flag origin allowlist (`flagcdn.com`, `upload.wikimedia.org`) with CSP-safe offline SVG data URI fallback, and strict Zod boundary validation for API, `localStorage`, and JSON imports.
- **OpenAPI 3.1 & RFC 9457 Integration:** Consumer contract in `docs/openapi/rest-countries.openapi.yaml`, REST Countries v3.1 client with RFC 9110 semantics, timestamped local caching, RFC 9457 Problem Details normalization, and a curated 20-country offline fallback dataset with Bahasa Indonesia fun facts.
- **Jelajah Negara (Interactive Country Explorer):** Continent filtering, debounced search, tactile ≥ 48×48px country cards, ISO 3166-1 `id-ID` localization (`Intl.DisplayNames`), rounded kid-friendly population (`Intl.NumberFormat('id-ID')`), Country Detail Dialog with automatic passport stamping, and Web Speech `id-ID` read-aloud narration.
- **Kuis Penjelajah (Flag & Capital Quiz):** _Tebak Bendera_ and _Tebak Ibu Kota_ modes, 5- or 10-question rounds, 4 large accessible choices with keyboard `1–4` and Arrow key navigation, immediate encouraging `aria-live="polite"` feedback, streak tracking, mutable Web Audio chimes, and star rewards.
- **Paspor Penjelajah & Buku Stiker:** Visual stamp collection by ISO 3166-1 `cca2`, quiz statistics, 4 extensible milestone badges (_Penjelajah Pemula_, _Sahabat Asia_, _Ahli Bendera_, _Kapten Dunia_), and 6 anonymous preset SVG explorer avatars.
- **Sudut Orang Tua (Parental Gate & Controls):** Randomized multiplication Parental Gate protecting audio/speech preferences, Zod-validated JSON backup export/import, and two-step safe progress reset.
