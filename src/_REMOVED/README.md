# To be removed

Nothing in this folder is imported by the app. It is kept here for reference and can be deleted once the new header has been checked.

- `Chrome.tsx` — the old header/navigation, replaced by `src/components/Header.tsx`.
- `MenuArch.tsx` — only used by the old header, no longer used.
- `Header.origineel.jsx` / `Layout.origineel.jsx` — the copied BankofTomorrow versions. They imported `react-router-dom`, `framer-motion` and several files that do not exist in this project. The working ports are `src/components/Header.tsx` and `src/components/Layout.tsx`.

Restoring a file: move it back to `src/components/` and update the imports.
