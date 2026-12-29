# Sweety — Blood Glucose Tracker (React.js Frontend)

A complete React.js (JSX) frontend for **Sweety — Blood Glucose Tracker**, built from `revised-sweety-ui.html` using the Chozhix HRMS visual design language.

## Tech Stack

- React.js 18 (JSX only)
- React Router DOM 6
- Redux 5 (classic `actionType` / `action` / `reducer` / `api` architecture) + React Redux + Redux Thunk
- Formik (`useFormik`) + Yup validation
- Axios (centralized instance with request/response interceptors)
- CSS3 + HTML5 (no Tailwind, no UI component libraries)
- Vite 6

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
- `GET /readings?page=1&limit=10&startDate=YYYY-MM-DD&endDate=YYYY-MM-DD&date=YYYY-MM-DD`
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
│   ├── common/      # Input, Select, Button, FormError, Modal, Table, Pagination, EmptyState, Loader
│   ├── forms/       # FormikForm
│   └── layout/      # Header, Sidebar, MainLayout
├── pages/
│   ├── auth/        # Login, Signup, AuthHero
│   ├── readings/    # Readings, ReadingForm, components/DeleteReadingModal
│   └── reports/     # Reports
├── redux/
│   ├── auth/        # actionType, action, reducer, api
│   ├── readings/    # actionType, action, reducer, api
│   ├── reports/     # actionType, action, reducer, api
│   ├── rootReducer.js
│   └── store.js
├── routes/          # ProtectedRoute
├── services/        # axios.js
├── utils/           # constants, dateUtils, errorUtils, storage
├── validations/     # authSchema, readingSchema
├── App.jsx
├── index.css
└── main.jsx
```
