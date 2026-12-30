# Sweety — Blood Glucose Tracker (React.js Frontend)

A complete React.js (JSX) frontend for **Sweety — Blood Glucose Tracker**, featuring a centralized Light / Dark / System theme system, Quicksand typography, custom vector logo & cinematic splash reveal, dedicated header-free authentication screens with secure Remember Me session rotation, collapsible Lucide sidebar, header `Ctrl + K` quick search, responsive RTL filter drawer / mobile bottom sheet, interactive Recharts **Reports & Analytics** dashboard, theme-synced Lottie 404 page, and CSV / PDF export.

## Tech Stack

- React.js 18 (JSX only — no TypeScript)
- React Router DOM 7
- Redux 5 (classic `actionType` / `action` / `reducer` / `api` architecture) + React Redux + Redux Thunk
- Formik (`useFormik`) + Yup validation
- Axios (centralized instance with `withCredentials`, single-flight `401` refresh queue, and in-memory access token)
- Recharts 3 (interactive line/area, bar, donut, and grouped comparison charts)
- `lucide-react` icons (exclusively across the UI)
- `lottie-react` 3 (dynamic Light/Dark themed 404 animation)
- `jspdf` + `jspdf-autotable` (multi-page PDF export)
- CSS3 semantic custom properties + **Quicksand** Google Font (`400` / `500` / `600` / `700`) + HTML5 (no Tailwind)
- Vite 6

## Key Features

- **Theme System (Light / Dark / System):** Centralized semantic tokens in `src/theme/tokens.js`, FOUC-free initialization in `index.html`, persistent preference, and live OS `prefers-color-scheme` sync.
- **Brand Identity & Cinematic Splash Screen:** Flat vector SVG logo (`SweetyLogo.jsx`, `sweety-logo.svg`, `sweety-mark.svg`) plus a GPU-friendly animated splash reveal (`BrandSplash.jsx`) supporting click/keyboard skip and `prefers-reduced-motion`.
- **Header-Free Authentication & Remember Me:** Dedicated `AuthLayout` with floating top-left `SWEETY` logo card and top-right theme toggle across `Login`, `Signup`, `ForgotPassword`, and `ResetPassword` (zero unwanted desktop vertical scrollbars). Short-lived access JWT lives strictly in memory; persistent vs session-only `HttpOnly` refresh cookies are rotated silently via `POST /auth/refresh`, with cross-tab logout broadcasting.
- **Collapsible Sidebar & Header Quick Search:** Expanded (`260px`) / icon-only collapsed (`76px`) sidebar with accordion dropdowns, Lucide chevrons, viewport-clamped popovers, and mobile drawer; global Quick Search lives in the header (`Ctrl + K` / `⌘ + K`, `Esc`, `↑`/`↓`, `Enter`) searching pages, reports, settings, and live backend readings.
- **Readings CRUD & Responsive Filter Drawer:** Add/edit/delete readings with Formik + Yup and backend field-error mapping, fixed-header/fixed-footer modals (`BaseModal`), sticky table scroll layout, responsive `FilterPanel` (right-to-left slide-in drawer on desktop, bottom sheet on mobile with `Escape` and scroll lock), `SortDropdown`, custom portaled `DatePicker` & `DateRangePicker`, `CustomSelect` / `MultiSelect`, server-side search/sort/pagination, and URL query syncing (`?range=`, `?date=`, `?slot=`).
- **Reports & Analytics Dashboard:** 4 KPI summary cards (Daily Average vs MTD, Month-to-Date vs Previous Month, Previous Month, Time in Range `70–140 mg/dl`) with delta pills and shimmer skeletons, segmented timeframe switcher (`7D`, `30D`, `90D`, `MTD`, `All`), interactive `GlucoseTrendChart` (series toggles + click-to-inspect date), `SlotAverageChart` (click bar → `/readings?slot=<SLOT>`), `RangeDistributionChart` (donut), `PeriodComparisonChart`, and sticky `Daily details` table.
- **CSV & PDF Export:** Unified `ExportDropdown` with RFC 4180 UTF-8 CSV (BOM + formula-injection protection) and multi-page PDF with repeating headers, summary cards, and page numbers.
- **Custom 404 Page:** `NotFoundPage` wired to `*` routes featuring a dynamically recolored Lottie animation synchronized with Light / Dark / System themes.

## Getting Started

1. Install dependencies:
   ```bash
   npm install
   ```

2. Configure the backend API URL in `.env` (copy from `.env.example`):
   ```env
   VITE_API_BASE_URL=http://localhost:5000/api
   VITE_WITH_CREDENTIALS=true
   ```
   Keep `VITE_WITH_CREDENTIALS=true` so the browser sends and receives the backend's `HttpOnly` refresh-token cookie for Remember Me and silent token rotation.

3. Start the dev server:
   ```bash
   npm run dev
   ```

4. Build for production:
   ```bash
   npm run build
   ```

## Demo Account

Seeded by the backend (`npm run seed`):
- **Email:** `demo@sweety.test`
- **Password:** `Sweety123`

## Expected Backend API Endpoints

### Authentication
- `POST /auth/signup` — `{ name, email, password, rememberMe }`
- `POST /auth/login` — `{ email, password, rememberMe }`
- `POST /auth/refresh` — rotates the `HttpOnly` refresh cookie and returns a new short-lived access JWT
- `POST /auth/logout` — revokes refresh token hash and clears cookie (works with or without Bearer token)
- `GET /auth/me`

### Readings
- `GET /readings?page=1&limit=10&sort=date&order=DESC&count=all&search=...&date=YYYY-MM-DD&startDate=YYYY-MM-DD&endDate=YYYY-MM-DD&slot=MORNING`
- `POST /readings` — `{ date, slot, value }`
- `GET /readings/:id`
- `PUT /readings/:id` — `{ date, slot, value }`
- `DELETE /readings/:id`

### Reports
- `GET /reports/daily?date=YYYY-MM-DD`
- `GET /reports/month-to-date?date=YYYY-MM-DD`
- `GET /reports/monthly?date=YYYY-MM-DD`

### Slots
Send the enum value in API payloads; the UI displays the friendly label:
- `MORNING` → Morning (fasting)
- `AFTER_BREAKFAST` → After breakfast
- `AFTER_LUNCH` → After lunch
- `AFTER_DINNER` → After dinner

## Screenshots

### Authentication (Header-Free `AuthLayout`)

#### Login — Light Mode (Desktop)
![Sweety Login Light Mode](./screenshots/login-light.png)

#### Login — Dark Mode (Desktop)
![Sweety Login Dark Mode](./screenshots/login-dark.png)

#### Sign Up — Light Mode (Desktop)
![Sweety Sign Up Light Mode](./screenshots/signup-light.png)

#### Forgot Password — Light Mode (Desktop)
![Sweety Forgot Password Light Mode](./screenshots/forgot-password-light.png)

### Readings Dashboard & Navigation

#### Readings — Light Mode (Desktop)
![Sweety Readings Light Mode](./screenshots/readings-light.png)

#### Readings — Dark Mode (Desktop)
![Sweety Readings Dark Mode](./screenshots/readings-dark.png)

#### Responsive RTL Filter Drawer (Desktop)
![Sweety Filter Drawer](./screenshots/readings-filter-drawer.png)

#### Global Header Quick Search Dialog (`Ctrl + K`)
![Sweety Quick Search Dialog](./screenshots/quick-search-dialog.png)

### Reports & Analytics Dashboard

#### Reports Overview — Light Mode (KPIs & Glucose Trend)
![Sweety Reports Light Mode](./screenshots/reports-light.png)

#### Reports Charts — Light Mode (Meal Slot, Range Donut & Period Comparison)
![Sweety Reports Charts Light Mode](./screenshots/reports-charts-light.png)

#### Reports Overview — Dark Mode (KPIs & Glucose Trend)
![Sweety Reports Dark Mode](./screenshots/reports-dark.png)

#### Reports Charts & Daily Details — Dark Mode
![Sweety Reports Charts Dark Mode](./screenshots/reports-charts-dark.png)

#### Reports — Mobile Layout (`390×844`, Dark Mode)
![Sweety Reports Mobile Dark Mode](./screenshots/reports-mobile-dark.png)

### Custom 404 Page (Theme-Synced Lottie)

#### 404 Not Found — Light Mode
![Sweety 404 Light Mode](./screenshots/not-found-light.png)

#### 404 Not Found — Dark Mode
![Sweety 404 Dark Mode](./screenshots/not-found-dark.png)

## Project Structure

```text
public/
├── sweety-logo.svg
└── sweety-mark.svg
screenshots/             # Verified Light/Dark desktop & mobile UI screenshots
src/
├── assets/              # bot-error-404.json, sweety-logo.svg, sweety-mark.svg
├── components/
│   ├── common/          # BaseModal, Modal*, BrandSplash*, SweetyLogo, Input, Select, CustomSelect, MultiSelect, DatePicker, DateRangePicker, Filter*, SortDropdown, Table*, ExportDropdown, ThemeToggle, Button, FormError, Pagination, EmptyState, Loader
│   ├── forms/           # FormikForm
│   └── layout/
│       ├── auth/        # AuthBrandCard, AuthThemeToggle
│       ├── header/      # AppHeader, HeaderBreadcrumb, NotificationDropdown, ProfileAvatar, ProfileDropdown, ThemeSwitcher
│       │   └── search/  # HeaderQuickSearch, QuickSearchDialog, QuickSearchInput, QuickSearchResults, QuickSearchResultItem, quickSearchUtils
│       ├── sidebar/     # AppSidebar, Sidebar*, MobileSidebarDrawer, navigationConfig
│       ├── AuthLayout.jsx
│       ├── Header.jsx
│       ├── Sidebar.jsx
│       └── MainLayout.jsx
├── pages/
│   ├── auth/            # Login, Signup, ForgotPassword, ResetPassword, AuthHero
│   ├── errors/          # NotFoundPage
│   ├── readings/        # Readings, ReadingForm, components/DeleteReadingModal
│   └── reports/         # Reports, reportAnalytics.js
│       └── components/  # ChartTooltip, ReportKpiCard, GlucoseTrendChart, SlotAverageChart, RangeDistributionChart, PeriodComparisonChart
├── redux/
│   ├── auth/            # actionType, action, reducer, api
│   ├── readings/        # actionType, action, reducer, api
│   ├── reports/         # actionType, action, reducer, api
│   ├── rootReducer.js
│   └── store.js
├── routes/              # ProtectedRoute
├── services/            # axios.js
├── theme/               # tokens.js, themeUtils.js, ThemeContext.jsx
├── utils/
│   ├── exporters/       # CSVExporter.js, PDFExporter.js
│   ├── constants.js
│   ├── dateUtils.js
│   ├── errorUtils.js
│   ├── lottieTheme.js
│   └── storage.js
├── validations/         # authSchema.js, readingSchema.js
├── App.jsx
├── components.css
├── index.css
└── main.jsx
```
