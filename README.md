# LeadGen Pro — Frontend

Modern SaaS web application for **LeadGen Pro**, built with **Next.js 16 (App Router)**, **React 19**, **Tailwind CSS v4**, **Radix UI**, and **Recharts**.

Discover verified local businesses, filter outreach opportunities (*No Website*, *Unclaimed*, *Has Phone*, *4★+ Rating*), manage saved prospects inside color-coded CRM lists, track API credit usage, and export clean CSV campaigns.

---

## Key Features

- **Public Landing Page & Smart Root Routing (`/`)**
  - Logged-out visitors see a product landing page with live workspace preview, feature highlights, and onboarding CTAs.
  - Authenticated users load straight into the **Lead Search** dashboard.
- **Interactive Lead Discovery Dashboard**
  - Searchable Country & State/Region dropdowns, quick-niche chips, server-synced opportunity filter pills, and configurable batch limits (`5–100` leads) via custom styled popover menus.
  - **KPI Summary Cards** with live rating distribution chart (`Recharts`), average rating, and outreach coverage metrics.
  - **Results Table & Pagination**: Stable API ordering on **Load More** (so older rows never shuffle), bulk selection, CSV export, and an anchored **Create New List** popover dialog.
- **Saved Lists & Outreach CRM (`/saved-lists`)**
  - Color-coded list filter tabs with live counts, instant text search, status filter dropdown, inline pipeline status updater (`8` CRM stages), per-row & bulk list assignment, and CSV export.
- **Business Detail Slide-Over Drawer**
  - Displays cover photos, business logos (`referrerPolicy="no-referrer"` + automatic `mainImage` & initials fallback), opening hours, attributes, review distribution bars, and Google Maps links.
- **API Usage & Account Settings**
  - `/api-usage`: Live credit balance progress bar, monthly API search & cost charts (`Recharts`), and recent search history table.
  - `/settings`: Profile overview, email verification status badge, credit quota bar, and password reset shortcut.
- **Complete Auth Flows & Custom 404**
  - `/login`, `/signup`, `/verify-otp` (6-digit OTP input with paste & cooldown resend), `/forgot-password`, `/reset-password`, and custom `not-found.js` (`404`).

---

## Tech Stack

- **Framework**: Next.js 16.3 (`App Router`), React 19
- **Styling & UI**: Tailwind CSS v4, Radix UI (`@radix-ui/themes`, Checkbox, DropdownMenu, Tooltip), Lucide React
- **Charts & Feedback**: Recharts 3, Sonner toast notifications
- **HTTP & Auth**: Axios client (`services/apiClient.js`) with JWT Bearer interceptor + `AuthContext`

---

## Project Structure

```text
frontend/
├── app/
│   ├── components/
│   │   ├── AuthShell.jsx          # Shared layout for auth screens
│   │   ├── BusinessAvatar.jsx     # Listing avatar with no-referrer & initials fallback
│   │   ├── CreateListDialog.jsx   # Reusable Create/Edit list popover & modal card
│   │   ├── Header.jsx             # Dynamic route title, credits pill & profile menu
│   │   ├── LandingPage.jsx        # Public SaaS landing page
│   │   ├── LeadDetailDrawer.jsx   # Slide-over business profile & CRM inspector
│   │   ├── LeadsTable.jsx         # Results table, custom list picker & Load More
│   │   ├── SearchBar.jsx          # Keyword, Country/State, filters & limit picker
│   │   ├── Sidebar.jsx            # Navigation & plan credit progress card
│   │   └── SummaryCards.jsx       # 4-card live KPI & rating distribution grid
│   ├── context/AuthContext.jsx    # Session verification & localStorage token sync
│   ├── api-usage/page.js          # Credits & DataForSEO cost analytics
│   ├── saved-lists/page.js        # Custom lists & saved leads CRM table
│   ├── settings/page.js           # Account & verification settings
│   ├── login/ signup/ forgot-password/ reset-password/ verify-otp/
│   ├── not-found.js               # Custom 404 page
│   └── page.js                    # Landing Page (guest) / Lead Search (authenticated)
└── services/
    ├── apiClient.js               # Axios instance + Bearer token & 401 handler
    ├── leadApi.js                 # Search, saved leads, lists & locations APIs
    └── userApi.js                 # Signup, login, OTP & password reset APIs
```

---

## Getting Started

### Prerequisites
- **Node.js** 18+
- Running instance of the **LeadGen Pro Backend API** (default `http://localhost:8080/api`)

### Installation & Setup

```bash
npm install
```

Optionally create `.env.local` in `frontend/` to point to your backend URL (defaults to `http://localhost:8080/api`):

```env
NEXT_PUBLIC_API_URL=http://localhost:8080/api
```

### Scripts

```bash
npm run dev     # Start development server at http://localhost:3000
npm run build   # Create production build
npm run start   # Start production server
npm run lint    # Run ESLint
```
