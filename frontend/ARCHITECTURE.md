# SalonSync — Frontend Architecture Map

## 1. Project Structure

```
frontend/src/
├── main.jsx                      # App entry point (React DOM root)
├── App.jsx                       # Top-level router
├── index.html                    # HTML entry + favicon
├── services/
│   ├── api.js                    # Base fetch wrapper (apiRequest)
│   └── useApi.js                 # Custom hook wrapping apiRequest
├── hooks/
│   ├── useApi.js
│   ├── useLocalStorage.js
│   ├── useAvailability.js
│   └── useFavorites.js
├── availabilityData.js           # Date/time helpers
├── components/                   # GLOBAL SHARED COMPONENTS
│   ├── ui/
│   │   ├── Button.jsx
│   │   ├── PasswordField.jsx
│   │   └── TextField.jsx
│   ├── layout/
│   │   ├── AppLayout.jsx         # Owner dashboard shell
│   │   ├── Header.jsx            # Owner header
│   │   └── Sidebar.jsx           # Owner sidebar
│   └── customer/
│       ├── AppointmentCard.jsx   # Customer appointment card
│       ├── AppointmentRow.jsx    # Customer appointment row
│       ├── CustomerModal.jsx     # Generic modal wrapper
│       ├── SalonCard.jsx         # Salon card (explore/dashboard)
│       └── ServiceDetailModal.jsx# Service detail popup
├── features/
│   ├── auth/                     # Authentication
│   │   ├── LoginPage.jsx
│   │   ├── SignupPage.jsx
│   │   ├── LoginForm.jsx
│   │   ├── SignupForm.jsx
│   │   ├── ForgotPasswordPage.jsx
│   │   ├── ResetPasswordPage.jsx
│   │   ├── AuthLayout.jsx
│   │   └── Auth.css
│   ├── owner/                    # Owner salon management
│   │   ├── dashboard/
│   │   │   ├── OwnerPage.jsx
│   │   │   ├── OwnerDashboard.jsx
│   │   │   └── OwnerDashboard.css
│   │   ├── appointments/
│   │   │   ├── OwnerAppointments.jsx
│   │   │   ├── OwnerAppointmentsPage.jsx
│   │   │   ├── OwnerAppointments.css
│   │   │   └── components/
│   │   │       ├── AppointmentTabs.jsx
│   │   │       ├── AppointmentList.jsx
│   │   │       ├── AddAppointmentModal.jsx
│   │   │       ├── AppointmentDetailModal.jsx
│   │   │       └── RescheduleModal.jsx
│   │   ├── services/
│   │   │   ├── OwnerServices.jsx
│   │   │   └── OwnerServices.css
│   │   ├── customers/
│   │   │   ├── OwnerCustomers.jsx
│   │   │   └── OwnerCustomers.css
│   │   ├── staff/
│   │   │   ├── OwnerStaff.jsx
│   │   │   └── OwnerStaff.css
│   │   ├── settings/
│   │   │   ├── OwnerSettings.jsx
│   │   │   └── OwnerSettings.css
│   │   ├── products/
│   │   │   ├── ProductManagement.jsx
│   │   │   └── Products.css
│   │   ├── billing/
│   │   │   ├── BillingPage.jsx
│   │   │   ├── InvoiceView.jsx
│   │   │   ├── BillHistory.jsx
│   │   │   ├── InvoiceViewPage.jsx
│   │   │   └── *.css
│   │   └── components/
│   │       ├── OwnerPageHeading.jsx
│   │       ├── OwnerModal.jsx
│   │       └── ...
│   └── customer/                 # Customer-facing features
│       ├── explore/
│       │   ├── CustomerExplorePage.jsx
│         │   ├── CustomerExplore.jsx
│         │   └── components/
│         │       ├── SearchBar.jsx
│         │       ├── SalonGrid.jsx
│         │       └── CategoryFilters.jsx
│       ├── booking/
│       │   ├── CustomerBookingPage.jsx
│         │   ├── CustomerBooking.jsx
│         │   └── components/
│         │       ├── BookingHeader.jsx
│         │       ├── ServiceSelection.jsx
│         │       ├── CalendarSection.jsx
│         │       ├── TimeSelection.jsx
│         │       └── BookingSummary.jsx
│       ├── appointments/
│       │   ├── CustomerAppointmentsPage.jsx
│         │   ├── CustomerAppointments.jsx
│         │   └── components/
│         │       ├── AppointmentTabs.jsx
│   │       │       ├── AppointmentList.jsx
│         │       ├── AppointmentDetailModal.jsx
│         │       └── RescheduleModal.jsx
│       ├── reviews/
│       │   ├── CustomerReviewsPage.jsx
│       │   └── CustomerReviews.jsx
│       ├── favorites/
│       │   ├── CustomerFavoritesPage.jsx
│         │   └── CustomerFavorites.jsx
│       ├── dashboard/
│       │   ├── CustomerPage.jsx
│         │   └── CustomerDashboard.jsx
│       └── components/
│           ├── SalonCard.jsx
│           ├── CustomerModal.jsx
│           ├── ServiceDetailModal.jsx
│           ├── AppointmentRow.jsx
│           └── AppointmentCard.jsx
├── landing/                      # Landing page
│   ├── LandingPage.jsx
│   ├── LandingPage.css
│   └── components/
│       ├── Navbar.jsx
│       ├── Hero.jsx
│       ├── TrustSection.jsx
│       ├── ProductShowcase.jsx
│       ├── FeaturesSection.jsx
│       ├── HowItWorks.jsx
│       ├── Pricing.jsx
│       ├── FAQ.jsx
│       ├── CTASection.jsx
│       └── Footer.jsx
└── profile/
    └── ProfilePage.jsx
```

---

## 2. Routing Map (App.jsx)

```
/ (LandingPage)
  └── Navbar (Login / Get Started)

/login                          → LoginPage (AuthLayout)
/signup                         → SignupPage (AuthLayout)
/forgot-password                → ForgotPasswordPage
/reset-password                 → ResetPasswordPage

/owner/*                        → OwnerLayout (sidebar + header)
  /owner                        → OwnerPage (dashboard)
  /owner/appointments           → OwnerAppointments
  /owner/services               → OwnerServices
  /owner/customers              → OwnerCustomers
  /owner/staff                  → OwnerStaff
  /owner/products               → ProductsPage
  /owner/analytics              → OwnerAnalytics
  /owner/settings               → OwnerSettings
  /owner/billing/*              → BillingPage, InvoiceView, BillHistory

/customer/*                     → AppLayout (header + sidebar)
  /customer/explore             → CustomerExplore
  /customer/book/:salonId       → CustomerBooking
  /customer/appointments        → CustomerAppointments
  /customer/favorites           → CustomerFavorites
  /customer/salons/:id/reviews  → CustomerReviews
  /customer/profile             → ProfilePage (customer)
  /customer/dashboard           → CustomerDashboard

/owner/profile                  → ProfilePage (owner)
* (404)                         → /login
```

---

## 3. Component Hierarchy (Props Flow)

```
App.jsx
│
├── BrowserRouter / Routes
│
├── LandingPage (path: /)
│   ├── Navbar (Logo, Login, Get Started)
│   ├── Hero (CTA buttons → /signup, /login)
│   ├── AudienceSection (Customer + Owner cards)
│   ├── FeaturesSection (6 feature cards)
│   ├── HowItWorks (3 steps)
│   ├── Pricing (3 cards)
│   ├── FAQ (accordion)
│   ├── CTASection (Get Started Today → /signup)
│   └── Footer
│
├── AuthLayout (path: /login, /signup)
│   ├── Auth-brand (logo, intro text)
│   ├── LoginForm / SignupForm
│   │   └── form fields + validation errors
│
├── AppLayout (path: /customer/*)   ← Customer dashboard shell
│   ├── Header (salon search, bell notification, profile)
│   ├── Sidebar (navigation links)
│   └── main > Outlet
│       ├── CustomerDashboard
│       │   ├── StatCard ×4
│       │   ├── OwnerAppointmentRow ×N
│       │   └── OwnerModal (add appointment)
│       ├── CustomerExplore
│       │   ├── SearchBar
│       │   ├── CategoryFilters
│       │   └── SalonGrid → SalonCard ×N
│       ├── CustomerAppointments
│       │   ├── AppointmentTabs
│       │   ├── AppointmentList → AppointmentRow ×N
│       │   ├── AddAppointmentModal
│       │   ├── AppointmentDetailModal
│       │   └── RescheduleModal
│       ├── CustomerBooking
│       │   ├── BookingHeader
│       │   ├── ServiceSelection (checkbox list)
│       │   ├── CalendarSection (calendar grid)
│       │   ├── TimeSelection (time buttons)
│       │   └── BookingSummary
│       ├── CustomerFavorites → SalonCard ×N
│       └── CustomerReviews → Review list + form
│
├── OwnerLayout (path: /owner/*)   ← Owner dashboard shell
│   ├── Header (search, bell, profile)
│   ├── Sidebar (navigation)
│   └── main > Outlet
│       ├── OwnerDashboard
│       │   ├── StatCard ×4
│       │   └── OwnerAppointmentRow ×N
│       ├── OwnerAppointments
│       │   ├── AppointmentTabs
│       │   ├── AppointmentList → AppointmentRow (owner) ×N
│       │   ├── AddAppointmentModal
│       │   ├── AppointmentDetailModal
│       │   └── RescheduleModal
│       ├── OwnerServices (+ OwnerModal add/edit)
│       ├── OwnerCustomers (+ OwnerModal add)
│       ├── OwnerStaff (+ OwnerModal add/edit)
│       ├── OwnerServices
│       ├── OwnerProducts (+ OwnerModal add/edit)
│       ├── OwnerSettings (+ OwnerModal form)
│       └── OwnerBilling (+ BillingPage, InvoiceView, BillHistory)
│
└── OwnerLayout (path: /owner/*)
    ...
```

---

## 4. Props Drilling Map

### OwnerAppointments → Sub-components
```
OwnerAppointments (holds all state)
├── AppointmentTabs
│   ├── activeTab
│   ├── setActiveTab
│   ├── upcomingCount
│   └── pastCount
├── AppointmentList
│   ├── filteredAppointments
│   └── onView → setSelectedAppointment
├── AddAppointmentModal
│   ├── showAddAppointment
│   ├── setShowAddAppointment
│   ├── services
│   ├── error
│   └── addAppointment
├── AppointmentDetailModal
│   ├── selectedAppointment
│   ├── isCancelling
│   ├── onClose → setSelectedAppointment(null)
│   + onCancel → cancelAppointment
│   + onOpenReschedule → openReschedule
│   + onMarkCompleted → updateStatus('Completed')
└── RescheduleModal
    ├── rescheduling
    ├── rescheduleDate
    ├── rescheduleTime
    ├── onClose → closeReschedule
    + onSubmit → submitReschedule
    + onDateChange → setRescheduleDate
    + onTimeChange → setRescheduleTime
```

### CustomerAppointments → Sub-components
```
CustomerAppointments
├── AppointmentTabs
│   ├── activeTab / setActiveTab
│   ├── upcomingCount / pastCount
├── AppointmentList
│   ├── filteredAppointments
│   └── onView → setSelectedAppointment
├── AppointmentDetailModal
│   ├── selectedAppointment / isCancelling
│   ├── onClose / onCancel (cancelAppointment)
│   + onOpenReschedule → openReschedule
└── RescheduleModal
    ├── rescheduling / rescheduleDate / rescheduleTime
    ├── onClose → closeReschedule
    + onSubmit → submitReschedule
    + onDateChange → setRescheduleDate
    + onTimeChange → setRescheduleTime
```

### CustomerBooking → Sub-components
```
CustomerBooking
├── BookingHeader
│   └── salonData
├── ServiceSelection
│   ├── services
│   ├── selectedServiceIds
│   ├── toggleService
│   └── setDetailService
├── CalendarSection
│   ├── currentMonth / calendarDays
│   ├── selectedDate / changeMonth / selectDate
│   ├── isDateAvailable
│   └── monthFormatter
├── TimeSelection
│   ├── timeSlots / selectedTime / bookedTimes
│   └── onSelectTime → setSelectedTime
└── BookingSummary
    ├── salonName / selectedServices
    ├── date / dateFormatter
    ├── selectedTime / formatTime
    ├── totalPrice / totalGST
    ├── canConfirm
    └── onConfirm → confirmBooking
```

### CustomerExplore → Sub-components
```
CustomerExplore
├── SearchBar (query / onSearchChange)
└── CategoryFilters
    ├── categories / category / setCategory
├── SalonGrid
    ├── filteredSalons / favoriteIds
    ├── onSalonAction → navigate to /customer/book/:id
    └── onFavorite → toggleFavorite
```

---

## 4. Data Flow (API → Component)

```
apiRequest(path, options)
    │
    ├── fetch(`${apiBaseUrl}${path}`, credentials: 'include')
    │   ├── success → response.json() → return result
    │   └── fail → throw Error(result.message)
    │
    └── useApi(apiFn, options)
        ├── Returns: { data, error, isLoading, execute, refetch }
        └── Auto-fetches on mount (immediate: true)
```

### API → Component Chain (Example: OwnerAppointments)
```
Backend GET /api/owner/appointments
    ↓
useApi hook (OwnerAppointments.jsx)
    ↓
appointmentsData → appointments → filteredAppointments
    ↓
AppointmentList component
    ↓
AppointmentRow component (renders individual row)
    ↓
onView → setSelectedAppointment → opens AppointmentDetailModal
```

### Mutation Flow (Example: Cancel Appointment)
```
User clicks "Cancel appointment"
    ↓
cancelAppointment callback (OwnerAppointments.jsx)
    ↓
PATCH /api/owner/appointments/{id}/cancel
    ↓
refetchAppointments() (refetch from API)
    ↓
appointments state updates → re-render AppointmentList
    ↓
setSelectedAppointment(null) → close modal
```

---

## 5. Authentication Flow

```
User lands on /
    ↓
LandingPage → "Get Started" → /signup OR "Login" → /login
    ↓
AuthLayout wraps LoginPage / SignupPage
    │
    ├─ LoginForm → POST /api/auth/login
    │       → sets cookie: salonsync_token (httpOnly)
    │       → redirects to /owner or /customer based on role
    │
    └─ SignupForm → POST /api/auth/register
            → redirects to /login

Protected routes (/owner/*, /customer/*)
    │
    └─ requireAuth middleware checks cookie
        ├─ valid token → req.user populated → next()
        └─ invalid/missing → 401 redirect to /login

Logout: POST /api/auth/logout → clears cookie → redirect /login
```

---

## 6. State Management Summary

| State | Lives In | Passed To |
|-------|----------|-----------|
| `appointments` | OwnerAppointments, CustomerAppointments | AppointmentList, AppointmentDetailModal |
| `services` | OwnerAppointments | AddAppointmentModal |
| `selectedAppointment` | OwnerAppointments, CustomerAppointments | AppointmentDetailModal, AppointmentRow (onView) |
| `rescheduling` / date / time | OwnerAppointments, CustomerAppointments | RescheduleModal |
| `showAddAppointment` | OwnerAppointments | AddAppointmentModal |
| `selectedServiceIds` | CustomerBooking | ServiceSelection, BookingSummary |
| `selectedDate` / `selectedTime` | CustomerBooking | CalendarSection, TimeSelection, BookingSummary |
| `salonData` | CustomerBooking | BookingHeader, BookingSummary |
| `error` | All owner forms | Displayed as `<p className="...error">{error}</p>` |
| `isCancelling` / `isSaving` | OwnerAppointments | Button disabled state |

---

## 7. Key Conventions

- **State lifting**: All form state lives in the parent page component; child components receive props + callbacks.
- **Error handling**: `setError(message)` displayed as `<p className="...error">{error}</p>`; field-level errors use `owner-modal__field-error`.
- **API calls**: All go through `apiRequest` (with `credentials: 'include'`) wrapped in `useApi` for auto-refetch.
- **Form validation**: Client-side validation runs before API call; field errors shown inline below each input.
- **Modal pattern**: Owner pages use shared `OwnerModal` component; customer pages use `CustomerModal`.

---

## 8. Build & Deploy

```
Frontend:  npm run build   → dist/ (Vite)
Backend:   node app.js     → port 3000 (Express)
DB:        MongoDB Atlas (M0 sandbox)
Env vars:
  frontend/.env  → VITE_API_URL=http://localhost:3000
  backend/.env   → PORT=3000, MONGODB_URI, JWT_SECRET
```

---

**End of Map** — This document reflects the current state of the SalonSync frontend architecture as implemented.
