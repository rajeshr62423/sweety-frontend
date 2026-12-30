# Sweety — Blood Glucose Tracker (React.js Frontend)

A complete React.js (JSX) frontend for **Sweety — Blood Glucose Tracker**, featuring a centralized Light / Dark / System theme system, collapsible Lucide sidebar with `Ctrl + K` quick search, redesigned reusable UI components, modern header & profile menu, custom 404 page, and CSV / PDF export.

## Tech Stack

- React.js 18 (JSX only — no TypeScript)
- React Router DOM 6
- Redux 5 (classic `actionType` / `action` / `reducer` / `api` architecture) + React Redux + Redux Thunk
- Formik (`useFormik`) + Yup validation
- Axios (centralized instance with request/response interceptors)
- `lucide-react` icons (exclusively across the UI)
- `jspdf` + `jspdf-autotable` for multi-page PDF export
- CSS3 semantic custom properties + HTML5 (no Tailwind)
- Vite 6

## Key Features

- **Theme System (Light / Dark / System):** Centralized semantic tokens in `src/theme/tokens.js`, FOUC-free initialization in `index.html`, persistent preference, and live OS `prefers-color-scheme` sync.
- **Collapsible Sidebar & Quick Search:** Expanded (`260px`) / icon-only collapsed (`76px`) sidebar, mobile slide-in drawer, accordion dropdowns with Lucide chevrons, viewport-clamped popovers, and inline + command-dialog navigation search (`Ctrl + K` / `⌘ + K`, `Esc`, `↑`/`↓`, `Enter`).
- **Header & Profile Menu:** Single brand logo (sidebar on authenticated routes; header on auth/404 pages), dynamic breadcrumbs, quick search trigger, live backend-backed today's reading notifications, theme switcher, and SaaS profile dropdown with `Dark Mode` switch, modals (`My Profile`, `Account Settings`, `Help & Support`, `Documentation`), and `Sign Out` confirmation.
- **Readings CRUD & Controls:** Add/edit/delete readings with Formik + Yup and backend field-error mapping, fixed-header/fixed-footer modals (`BaseModal`), `FilterPanel` + `SortDropdown` with removable filter chips, custom portaled `DatePicker`, `DateRangePicker` presets, `CustomSelect` / `MultiSelect`, server-side search/sort/pagination, and `TableActionMenu`.
- **Reports Dashboard:** Daily, Month-to-date, and Previous month summary cards (Highest, Lowest, Average rounded to 1 decimal, Count) plus Daily Details table.
- **CSV & PDF Export:** Unified `ExportDropdown` with viewport-aware mobile alignment, `Filtered` vs `All records` backend scope on Readings, RFC 4180 UTF-8 CSV (with formula-injection protection), and multi-page PDF with repeating headers and page numbers.
- **Custom 404 Page:** Theme-matched `NotFoundPage` wired to wildcard `*` routes with `Back to Dashboard` and safe `Go Back`.

## Getting Started

1. Install dependencies:
   ```bash
   npm install
   ```

2. Configure the backend API URL in `.env` (copy from `.env.example`):
   ```env
   VITE_API_BASE_URL=http://localhost:5000/api
   VITE_WITH_CREDENTIALS=false
   ```
   Set `VITE_WITH_CREDENTIALS=true` if your backend authenticates with HttpOnly cookies instead of Bearer tokens.

3. Start the dev server:
   ```bash
   npm run dev
   ```

4. Build for production:
   ```bash
   npm run build
   ```

## Expected Backend API Endpoints

### Authentication
- `POST /auth/signup` — `{ name, email, password }`
- `POST /auth/login` — `{ email, password }`
- `POST /auth/logout`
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

### Login Screen (Desktop)
![Sweety Login Screen](./screenshots/login-logout-verified.png)

### Readings Dashboard (Narrow / Mobile Layout)
![Sweety Readings Dashboard](./screenshots/readings-crud-verified.png)

## Project Structure

```text
src/
├── components/
│   ├── common/          # BaseModal, Modal*, Input, Select, CustomSelect, MultiSelect, DatePicker, DateRangePicker, Filter*, SortDropdown, Table*, ExportDropdown, ThemeToggle, Button, FormError, Pagination, EmptyState, Loader
│   ├── forms/           # FormikForm
│   └── layout/
│       ├── header/      # AppHeader, HeaderBreadcrumb, HeaderSearch, NotificationDropdown, ProfileAvatar, ProfileDropdown, ThemeSwitcher
│       ├── sidebar/     # AppSidebar, Sidebar*, MobileSidebarDrawer, CommandSearchDialog, navigationConfig, searchUtils
│       ├── Header.jsx
│       ├── Sidebar.jsx
│       └── MainLayout.jsx
├── pages/
│   ├── auth/            # Login, Signup, AuthHero
│   ├── errors/          # NotFoundPage
│   ├── readings/        # Readings, ReadingForm, components/DeleteReadingModal
│   └── reports/         # Reports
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
│   └── storage.js
├── validations/         # authSchema.js, readingSchema.js
├── App.jsx
├── components.css
├── index.css
└── main.jsx
```
