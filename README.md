# LookLoom

A personal wardrobe catalog and outfit planner built with **React 19**, **Vite 7**, **Tailwind CSS v4**, **Redux Toolkit**, **Express 5**, **PostgreSQL**, and **Cloudinary**.

LookLoom keeps garments, curated collections, laundry readiness, and scheduled looks in one warm, distraction-free archive.

---

## Key Features

### Wardrobe Catalog & Readiness Tracking
- **Client-Side Image Optimization & Cloud Storage**: Compresses large photos client-side (`createImageBitmap` + `<canvas>`) before uploading to Cloudinary (10 MB limit, raster formats only).
- **Clean / Laundry Status**: Toggle each garment between `Clean` and `Laundry` with clear status dots.
- **Instant Debounced Search**: Search outfits by description (`350ms` debounce) or press `/` to jump straight to search.
- **Full-Bleed Lightbox & Sharing**: Zoom into outfit photos and share outfits or public profiles via Web Share / clipboard.

### Curated Collections
- **Multi-Outfit Grouping**: Combine individual garments into named collections with transactional batch inserts.
- **Favorites & Inline Rename**: Bookmark go-to collections and rename them inline with `Enter` / `Esc` keyboard support.

### Daily Rotation & Event Schedule
- **Today's Rotation**: Assign or switch your active collection for today from the Studio or collection view.
- **Event Calendar**: Schedule collections for specific dates (`Today`, `Upcoming`, `Archive`) with month/day date tiles and rescheduling.

### Community & Privacy
- **Public & Private Profiles**: Switch wardrobe visibility between Public and Private.
- **Connections**: Search members by username, send connection requests, and accept or decline incoming requests.

### Interface & 2026 Web Standards
- **Warm Editorial Palette**: Unbleached linen (`#f7f4ee` / `#fdfbf7`) in light mode and warm charcoal (`#161513` / `#1c1a18`) in dark mode, paired with terracotta (`#b54720` / `#d97745`) accents.
- **Flood-Fill Theme Transition**: Radial `clip-path` theme switch via the View Transitions API originating from the theme toggle button.
- **Typography**: `Instrument Sans` for interface text, `Instrument Serif` for the landing headline, and `JetBrains Mono` (`tabular-nums`) for counts and dates.
- **Keyboard & Accessibility**: `⌘K` / `Ctrl+K` command palette, `/` search focus, skip-to-content link, focus restoration on dialogs, and `prefers-reduced-motion` support.
- **Performance & PWA**: Route-based `React.lazy` code splitting, zero-CLS skeleton grids, `content-visibility: auto` on outfit cards, and `manifest.webmanifest` with synced `theme-color`.

---

## Architecture & Tech Stack

```
LookLoom/
├── CLIENT/                         # React 19 Frontend (Vite 7 + Tailwind CSS v4)
│   ├── public/
│   │   ├── images/                 # Local avatars & auth visual
│   │   └── manifest.webmanifest    # PWA manifest
│   └── src/
│       ├── components/             # Navbar, Footer, CommandPalette, ConfirmDialog,
│       │                           # EmptyState, ErrorBoundary, OutfitImage,
│       │                           # SegmentedControl, ShareButton, SkeletonGrid,
│       │                           # Snackbar, Spinner, motion/
│       ├── context/                # ThemeContext (View Transitions flood-fill)
│       ├── hooks/                  # useDebounce, useScrollAnimations
│       ├── pages/                  # Landing, Auth, Studio, Outfits, Outfit Detail,
│       │                           # Collections, Collection Detail, Schedule,
│       │                           # Connections, My Profile, Public Profile
│       ├── redux/                  # Redux Toolkit store, actions & reducers
│       └── utils/                  # auth_guard, imageCompression, loading_cursor, security
└── BACKEND_SERVER/                 # Node.js REST API (Express 5 + PostgreSQL)
    ├── config/                     # Cloudinary & PostgreSQL pool config
    ├── controllers/                # Auth, Outfits, Categories, History, Planner,
    │                               # Profile, Connections
    ├── Middlewares/                # JWT cookie auth & category ownership checks
    ├── routes/                     # Express route definitions + Multer upload limits
    ├── utils/                      # Async route wrapper
    ├── postgres_schema.sql         # Relational database schema
    └── server.js                   # Express app, security headers, global error handler
```

### Frontend Stack
- **React 19** + **Vite 7** + **Tailwind CSS v4**
- **Redux Toolkit** + **React Router v7** + **Axios**
- **Motion** (`motion/react`) + **Lucide React** (`16px`, `1.5` stroke)

### Backend Stack
- **Node.js** + **Express 5** + **PostgreSQL** (`pg` pool)
- **Cloudinary** + **Multer** (`10 MB` limit, raster MIME filter)
- **JWT** (`httpOnly` cookie-only authentication) + **Bcrypt**

---

## Database Schema (PostgreSQL)

```mermaid
erDiagram
    users ||--o{ outfits : owns
    users ||--o{ outfit_categories : creates
    users ||--o{ connections : connects
    users ||--o{ outfit_category_history : logs
    users ||--o{ outfit_category_planner : schedules
    outfit_categories ||--|{ outfit_category_combo : contains
    outfits ||--|{ outfit_category_combo : joins
    outfit_categories ||--o{ outfit_category_history : tracks
    outfit_categories ||--o{ outfit_category_planner : plans
```

---

## API Endpoint Reference

All endpoints are served under `/user`.

### Authentication (`/user/auth`)
| Method | Endpoint | Description | Auth |
| :--- | :--- | :--- | :---: |
| `GET` | `/user/auth/` | Verify active session & retrieve user | Yes |
| `POST` | `/user/auth/register` | Register a new account | No |
| `POST` | `/user/auth/login` | Authenticate & set `httpOnly` JWT cookie | No |
| `POST` | `/user/auth/logout` | Clear auth cookie & end session | Yes |

### Outfits (`/user/outfits`)
| Method | Endpoint | Description | Auth |
| :--- | :--- | :--- | :---: |
| `GET` | `/user/outfits/get_outfits` | List user outfits | Yes |
| `GET` | `/user/outfits/get_favorite_outfits` | List favorited outfits | Yes |
| `GET` | `/user/outfits/get_outfit/:outfit_id` | Get single outfit details | Yes |
| `GET` | `/user/outfits/get_outfit_by_body_name` | Search outfits by description (`?body=`) | Yes |
| `POST` | `/user/outfits/create_outfit` | Upload image & create outfit | Yes |
| `PUT` | `/user/outfits/update_outfit_body` | Update outfit description | Yes |
| `PUT` | `/user/outfits/update_outfit_image` | Replace outfit image | Yes |
| `PUT` | `/user/outfits/change_favorite_status` | Toggle outfit favorite status | Yes |
| `PUT` | `/user/outfits/change_is_active_status` | Toggle Clean / Laundry status | Yes |
| `DELETE` | `/user/outfits/delete_outfit/:outfit_id` | Delete outfit & Cloudinary asset | Yes |

### Collections (`/user/category`)
| Method | Endpoint | Description | Auth |
| :--- | :--- | :--- | :---: |
| `GET` | `/user/category/get_user_categories` | List user collections | Yes |
| `GET` | `/user/category/get_favorite_user_categories` | List favorited collections | Yes |
| `GET` | `/user/category/get_outfits_for_particular_category/:outfit_category_id` | List outfits in a collection | Yes |
| `POST` | `/user/category/create_category` | Create collection with outfit IDs (transactional) | Yes |
| `PUT` | `/user/category/edit_outfit_category_name` | Rename collection | Yes |
| `PUT` | `/user/category/change_favorite_status` | Toggle collection favorite status | Yes |
| `DELETE` | `/user/category/delete_outfit_category/:outfit_category_id` | Delete collection | Yes |

### Daily Rotation (`/user/outfit_category_history`)
| Method | Endpoint | Description | Auth |
| :--- | :--- | :--- | :---: |
| `GET` | `/user/outfit_category_history/get_today_dress` | Get today's active collection | Yes |
| `GET` | `/user/outfit_category_history/is_today_dress_chosen` | Check if today's look is set | Yes |
| `GET` | `/user/outfit_category_history/is_this_today_outfit/:outfit_category_id` | Check if a collection is today's look | Yes |
| `GET` | `/user/outfit_category_history/show_history` | List past worn collections | Yes |
| `POST` | `/user/outfit_category_history/set_today_outfits_category/:outfit_category_id` | Set today's active collection | Yes |
| `PUT` | `/user/outfit_category_history/update_today_outfits_category/:outfit_category_id` | Switch today's active collection | Yes |
| `DELETE` | `/user/outfit_category_history/remove_today_outfit_category` | Clear today's active collection | Yes |

### Event Schedule (`/user/outfit_category_history_planner`)
| Method | Endpoint | Description | Auth |
| :--- | :--- | :--- | :---: |
| `GET` | `/user/outfit_category_history_planner/get_today_plans` | List today's scheduled events | Yes |
| `GET` | `/user/outfit_category_history_planner/get_future_plans` | List upcoming scheduled events | Yes |
| `GET` | `/user/outfit_category_history_planner/get_history` | List past scheduled events | Yes |
| `POST` | `/user/outfit_category_history_planner/plan_outfit_category/:outfit_category_id` | Schedule collection for a date | Yes |
| `PUT` | `/user/outfit_category_history_planner/update_plan_date` | Reschedule event date | Yes |
| `DELETE` | `/user/outfit_category_history_planner/delete_plan/:outfit_category_planner_id` | Delete scheduled event | Yes |

### Profile & Connections (`/user`, `/user/connection`)
| Method | Endpoint | Description | Auth |
| :--- | :--- | :--- | :---: |
| `GET` | `/user/profile` | Get own profile & outfit/collection counts | Yes |
| `PUT` | `/user/profile/visi_pu` | Set profile visibility to Public | Yes |
| `PUT` | `/user/profile/visi_pr` | Set profile visibility to Private | Yes |
| `GET` | `/user/connection/get_folong` | List following members | Yes |
| `GET` | `/user/connection/get_folwr` | List followers | Yes |
| `GET` | `/user/connection/get_pr` | List incoming pending requests | Yes |
| `GET` | `/user/connection/get_sent_pr` | List outgoing sent pending requests | Yes |
| `GET` | `/user/connection/get_frnd` | Search users by username (`?p_u_n=`) | Yes |
| `GET` | `/user/connection/get_profile/:pId` | View another user's profile | Yes |
| `GET` | `/user/connection/checkPendingStatusOfOtherProfile/:pId` | Check pending request status | Yes |
| `POST` | `/user/connection/` | Send connection request | Yes |
| `PUT` | `/user/connection/acc_fr` | Accept connection request | Yes |
| `DELETE` | `/user/connection/rm_fr/:connection_id` | Decline incoming request | Yes |
| `DELETE` | `/user/connection/cancel_req/:connection_id` | Cancel outgoing sent request | Yes |

---

## Getting Started

### Prerequisites
- Node.js v20+
- PostgreSQL v14+
- Cloudinary account

### 1. Backend Setup
```bash
cd BACKEND_SERVER
npm install
psql -d look_loom -f postgres_schema.sql
```

Create `BACKEND_SERVER/.env`:
```env
DATABASE_URL=postgresql://<db_user>:<db_password>@localhost:5432/look_loom
JWT_SECRET=your_super_secret_jwt_key
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_api_secret
LOCAL_ORIGIN=http://localhost:5173
PROD_ORIGIN=https://your-production-domain.com
IN_PROD=0
```

Run the server:
```bash
npm run dev   # or npm start
```

### 2. Frontend Setup
```bash
cd CLIENT
npm install
```

Create `CLIENT/.env`:
```env
VITE_LOCAL_SERVER=http://localhost:9080
VITE_PROD_SERVER=https://api.yourdomain.com
VITE_IN_PROD=0
```

Run the client:
```bash
npm run dev
```

---

## Commands

In `CLIENT/`:
- `npm run dev` — Start Vite dev server at `http://localhost:5173`
- `npm run lint` — Run ESLint across `src/`
- `npm run build` — Build production bundle to `dist/`
- `npm run preview` — Preview production build

---

## License

ISC
