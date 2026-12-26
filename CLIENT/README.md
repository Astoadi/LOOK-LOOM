# LookLoom Client

Frontend application for **LookLoom** built with **React 19**, **Vite 7**, **Tailwind CSS v4**, **Redux Toolkit**, **React Router v7**, and **Motion**.

## Scripts

- `npm run dev` — Start Vite dev server (`http://localhost:5173`)
- `npm run lint` — Run ESLint
- `npm run build` — Build production bundle to `dist/`
- `npm run preview` — Preview production build locally

## Structure

- `src/pages/` — Route-split pages (`landing_page`, `auth`, `home_page`, `outfits`, `[outfit_id]`, `dresses`, `[outfit_category_id]`, `future_plans`, `connections`, `myProfile`, `[profile_id]`)
- `src/components/` — Shared UI (`Navbar`, `Footer`, `CommandPalette`, `ConfirmDialog`, `EmptyState`, `ErrorBoundary`, `OutfitImage`, `SegmentedControl`, `ShareButton`, `SkeletonGrid`, `Snackbar`, `Spinner`, `motion/`)
- `src/context/ThemeContext.jsx` — Light/dark theme state with View Transitions API radial flood-fill
- `src/utils/` — `auth_guard.jsx`, `imageCompression.js`, `loading_cursor.jsx`, `security.js`
- `src/redux/` — Store, actions, and reducers
