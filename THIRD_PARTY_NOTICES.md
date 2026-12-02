# Third-party notices and approved frontend provenance

The website uses the user-supplied **SupaTudo-Light-Workspace.zip** as its frontend foundation. ZIP SHA-256: `9954B3561FE58F66BC95450F1EC62B69DE0065F9F9E0DE75935AF4D759833795`.

The approved HTML is retained as a test fixture at `tests/fixtures/approved-workspace.html`. Its CSS is copied verbatim into `src/index.css`, and its exact SVG paths are retained in `src/components/Icon.jsx`. The supplied README describes the layout and icons as original prototype styling with native controls, without third-party fonts or image assets. No proprietary product source was imported. The user's supplied implementation is used under their instruction; its authorship/provenance has not been independently audited beyond the supplied files.

The app uses Arial/Helvetica/system sans-serif fonts supplied by the browser/OS. No font files are redistributed. The workspace uses no external images, AI artwork, icon packages or Daybook components. The new landing page adds only two licensed human-made Pexels photographs and genuine product screenshots; see docs/landing-assets.md and public/licenses/photography.txt. No Daybook source code is distributed.

Runtime dependencies:

- React and React DOM: MIT, Copyright Meta Platforms, Inc. and affiliates. Full notices: `public/licenses/react-MIT.txt` and `react-dom-MIT.txt`.
- Supabase JavaScript SDK: MIT, Copyright Supabase. Full notice: `public/licenses/supabase-js-MIT.txt`. Source: https://github.com/supabase/supabase-js/blob/master/LICENSE

Vite and the development/test dependencies are used as build/test tools. Their upstream licence files and the lockfile must be retained when distributing their packages. Keep production dependency notices with distributed builds; Vite's bundled dependency licence comments are retained by its build process.

The runtime transitive-dependency audit also found:

- `@supabase/auth-js`, `functions-js`, `postgrest-js`, `realtime-js`, and `storage-js` 2.99.2: MIT, from the Supabase JS monorepo, covered by the retained Supabase notice. The installed Auth package's notice was checked against it.
- `iceberg-js` 0.8.1: MIT, Copyright 2025 Supabase; `public/licenses/iceberg-js-MIT.txt`.
- `scheduler` 0.27.0: MIT, Meta Platforms; `public/licenses/scheduler-MIT.txt`.
- `tslib` 2.8.1: 0BSD, Microsoft Corporation; `public/licenses/tslib-0BSD.txt` and `tslib-CopyrightNotice.txt`.
- `ws` 8.23.1: MIT, its named contributors; `public/licenses/ws-MIT.txt` (included conservatively for the SDK's Node dependency).

Type-only transitive packages do not execute in the browser. Their installed upstream notices remain with the packages. Photography notices are listed below.

Final release review (2026-12-02): distributed notices were compared with installed packages and the official Supabase SDK v2.99.2 licence. Public /licenses/ lists the retained texts. Two unreferenced template graphics formerly in public/favicon.svg and public/icons.svg had no recorded visual-asset provenance and were removed from the build's public files; approved inline SVG paths are unchanged. Unused legacy artwork and template assets were removed from the release repository.

The installed Vite LICENSE.md is also retained verbatim as public/licenses/vite-LICENSE.txt, conservatively covering its emitted browser build helper and upstream bundled notices. Vite remains the existing build tool.

Landing-page identity uses the existing user-supplied double-chevron paths with system typography. New favicon and PNG application icons are raster/vector variants of that symbol. Photography: Yusuf Çelik (Pexels 18677608) and Karolis Samuolis (Pexels 12020986), under the Pexels Licence; source links, processing and original/derived hashes are documented in docs/landing-assets.md and landing-assets.json. No AI-generated artwork was introduced. Screenshot capture/optimization uses isolated optional tools, never runtime dependencies.
