# To be removed

Nothing in this folder is imported or bundled by the app. It is kept here for reference and can be deleted when you are sure you no longer need it.

- `Chrome.tsx` — the old header/navigation, replaced by `src/components/Header.tsx`.
- `MenuArch.tsx` — only used by the old header, no longer used.
- `Business.tsx` — the older business page, replaced by `src/components/Rent.tsx`.
- `AtelierRent.jsx` — unused business wrapper. It imported `AtelierShell.jsx`, which does not exist in this project.
- `woordmerk.ts` — vector wordmark path data. It was only used by the unused `WordmarkVector` component, which has been removed.
- `Header.origineel.jsx` / `Layout.origineel.jsx` — the copied BankofTomorrow versions. They imported `react-router-dom`, `framer-motion` and several files that do not exist in this project. The working ports are `src/components/Header.tsx` and `src/components/Layout.tsx`.

Restoring a file: move it back to the folder it came from (usually `src/components/`) and update the imports.
