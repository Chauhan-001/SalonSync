# SalonSync — React Hooks Usage Guide

This document documents **every React hook** used across the SalonSync frontend, organized by hook type, with file locations, usage patterns, and examples.

---

## Table of Contents

1. [Built-in Hooks](#built-in-hooks)
   - [useState](#usestate)
   - [useEffect](#useeffect)
   - [useCallback](#usecallback)
   - [useMemo](#usememo)
   - [useRef](#useref)
   - [useParams / useSearchParams / useNavigate / useLocation](#router-hooks)
2. [Custom Hooks](#custom-hooks)
   - [useApi](#useapi)
   - [useLocalStorage](#uselocalstorage)
   - [useAvailability](#useavailability)
   - [useFavorites](#usefavorites)
3. [Hook Usage Patterns](#hook-usage-patterns)
4. [File-by-File Hook Inventory](#file-by-file-hook-inventory)
5. [Best Practices Followed](#best-practices-followed)

---

## Built-in Hooks

### useState

**Purpose:** Manage local component state (form inputs, toggles, counters, lists, loading/error states).

**Usage Pattern:**
```jsx
const [state, setState] = useState(initialValue);
```

**Files & Usage:**

| File | State Variables | Purpose |
|------|----------------|---------|
| `LoginForm.jsx` | `email`, `password`, `errors`, `notice`, `noticeType`, `isSubmitting` | Login form inputs & validation |
| `SignupForm.jsx` | `name`, `email`, `password`, `role`, `errors`, `notice`, `isSubmitting`, etc. | Signup form inputs & validation |
| `ForgotPasswordPage.jsx` | `email`, `errors`, `notice`, `noticeType`, `isSubmitting` | Password reset form |
| `ResetPasswordPage.jsx` | `password`, `confirmPassword`, `errors`, `notice`, `noticeType`, `isSubmitting` | Password reset form |
| `OwnerDashboard.jsx` | `showAddAppointment`, `selectedAppointment`, `error` | Add appointment modal state |
| `OwnerAppointments.jsx` | `activeTab`, `showAddAppointment`, `selectedAppointment`, `error`, `isCancelling`, `rescheduling`, `rescheduleDate`, `rescheduleTime` | Appointment management |
| `OwnerServices.jsx` | `editingService`, `showServiceForm`, `error` | Service CRUD modal |
| `OwnerCustomers.jsx` | `query`, `showAddCustomer`, `selectedCustomer`, `error` | Customer search & modal |
| `OwnerStaff.jsx` | `showForm`, `editingStaff`, `error`, `isSaving`, `isProcessing` | Staff CRUD modal |
| `OwnerSettings.jsx` | `salonName`, `phone`, `address`, `description`, `openingTime`, `closingTime`, `slotInterval`, `openDays`, `closedDates`, `blockedTimes`, `timeSlots`, `gstRegistered`, `gstin`, `businessState`, `gstRegistrationScheme`, `gstEffectiveDate`, `defaultPricingMode`, `error`, `saved` | Salon settings form |
| `ProductManagement.jsx` | `showForm`, `editingProduct`, `error`, `isSaving`, `products` | Product CRUD |
| `BillingPage.jsx` | `services`, `products`, `settings`, `customerName`, `customerPhone`, `customerId`, `appointmentId`, `items`, `discountType`, `discountValue`, `paymentMethod`, `isSaving`, `error`, `success` | Bill creation form |
| `BillHistory.jsx` | `bills`, `search`, `paymentMethod`, `paymentStatus`, `startDate`, `endDate`, `isLoading`, `error` | Bill history filters |
| `CustomerDashboard.jsx` | `selectedAppointment` | Appointment detail modal |
| `CustomerAppointments.jsx` | `activeTab`, `selectedAppointment`, `error`, `isCancelling`, `rescheduling`, `rescheduleDate`, `rescheduleTime` | Appointment management |
| `CustomerBooking.jsx` | `selectedServiceIds`, `selectedDate`, `selectedTime`, `detailService`, `monthOffset`, `error` | Booking flow |
| `CustomerReviews.jsx` | `reviews`, `rating`, `comment`, `submitting`, `error`, `success` | Review submission |
| `CustomerFavorites.jsx` | `favorites`, `error` | Favorite salons list |
| `ProfilePage.jsx` | `error`, `isDeleting` | Profile management |

---

### useEffect

**Purpose:** Side effects — data fetching on mount, subscriptions, DOM manipulation, cleanup.

**Usage Pattern:**
```jsx
useEffect(() => {
  // effect logic
  return () => { /* cleanup */ };
}, [dependencies]);
```

**Files & Usage:**

| File | Purpose |
|------|---------|
| `OwnerAnalytics.jsx` | Fetch analytics data on mount |
| `InvoiceView.jsx` | Fetch bill & salon data on mount; set loading state |
| `BillingPage.jsx` | Fetch services, products, settings on mount |
| `BillHistory.jsx` | Fetch bills on mount |
| `CustomerReviews.jsx` | Fetch salon reviews on mount |
| `CustomerExplore.jsx` | Fetch salons & favorites on mount |
| `OwnerAppointments.jsx` | (via `useApi` hook internally) |
| `OwnerDashboard.jsx` | (via `useApi` hook internally) |
| `OwnerServices.jsx` | (via `useApi` hook internally) |
| `OwnerCustomers.jsx` | (via `useApi` hook internally) |
| `OwnerStaff.jsx` | (via `useApi` hook internally) |
| `OwnerSettings.jsx` | (via `useApi` hook internally) |
| `ProductManagement.jsx` | (via `useApi` hook internally) |

**Cleanup Pattern Example:**
```jsx
useEffect(() => {
  let active = true;
  Promise.all([...])
    .then(([result1, result2]) => {
      if (!active) return;
      setSalons(result1.salons);
      setFavorites(result2.favorites);
    })
    .catch((error) => {
      if (!active) setError(error.message);
    });
  return () => { active = false; };
}, []);
```

---

### useCallback

**Purpose:** Memoize function definitions to prevent unnecessary re-renders when passed as props to child components.

**Usage Pattern:**
```jsx
const handler = useCallback((arg) => {
  // logic
}, [dependency1, dependency2]);
```

**Files & Usage:**

| File | Functions |
|------|-----------|
| `LoginForm.jsx` | `handleSubmit` |
| `SignupForm.jsx` | `handleSubmit` |
| `ForgotPasswordPage.jsx` | `handleSubmit` |
| `ResetPasswordPage.jsx` | `handleSubmit` |
| `OwnerDashboard.jsx` | `addAppointment` |
| `OwnerAppointments.jsx` | `cancelAppointment`, `updateStatus`, `openReschedule`, `closeReschedule`, `submitReschedule`, `addAppointment` |
| `OwnerServices.jsx` | `toggleService`, `openAddService`, `openEditService`, `saveService` |
| `OwnerCustomers.jsx` | `addCustomer` |
| `OwnerStaff.jsx` | `openAddStaff`, `openEditStaff`, `saveStaff`, `toggleActive`, `deleteStaff`, `restoreStaff`, `permanentDeleteStaff` |
| `OwnerSettings.jsx` | `saveSettings`, `toggleOpenDay`, `toggleClosedDate`, `addTimeSlot` |
| `ProductManagement.jsx` | `saveProduct`, `toggleProductActive` |
| `BillingPage.jsx` | `addService`, `addProduct`, `updateItemQuantity`, `removeItem`, `saveBill` |
| `BillHistory.jsx` | `applyFilters` |
| `CustomerAppointments.jsx` | `cancelAppointment`, `openReschedule`, `closeReschedule`, `submitReschedule` |
| `CustomerBooking.jsx` | `isDateAvailable`, `selectDate`, `changeMonth`, `confirmBooking`, `chooseService`, `toggleService` |
| `CustomerReviews.jsx` | `handleSubmit` |

---

### useMemo

**Purpose:** Memoize expensive computed values so they only recalculate when dependencies change.

**Usage Pattern:**
```jsx
const computed = useMemo(() => {
  return expensiveCalculation(a, b);
}, [a, b]);
```

**Files & Usage:**

| File | Computed Values |
|------|----------------|
| `CustomerReviews.jsx` | `averageRating` — computed from reviews array |
| `BillingPage.jsx` | `billSummary` — computed bill totals |
| `BillHistory.jsx` | `filtered` — filtered bills array; `totalRevenue` — sum of bill totals |
| `OwnerDashboard.jsx` | `dashboardStats`, `appointments`, `services` |
| `OwnerAppointments.jsx` | `appointments`, `services`, `filteredAppointments`, `upcomingCount`, `pastCount` |
| `OwnerServices.jsx` | `services` |
| `CustomerAppointments.jsx` | `appointments`, `filteredAppointments`, `upcomingCount`, `pastCount` |
| `CustomerBooking.jsx` | `services`, `selectedServices`, `date`, `today`, `todayKey`, `currentMonth`, `calendarDays`, `timeSlots`, `bookedTimes`, `totalPrice`, `totalGST`, `canConfirm` |
| `CustomerExplore.jsx` | `favoriteIds`, `filteredSalons` |

---

### useRef

**Purpose:** Access DOM elements directly or store mutable values that don't trigger re-renders.

**Files:**
- `ProfilePage.jsx` — uses `useRef` (if applicable)

---

### React Router Hooks

#### useParams
Read URL path parameters (e.g., `:salonId`, `:appointmentId`).

**Files:**
- `ProfilePage.jsx` — `useParams()` — reads user context from route state
- `ResetPasswordPage.jsx` — `useSearchParams()` — reads reset token from URL
- `InvoiceView.jsx` — `useParams()` — reads `billId`
- `CustomerExplore.jsx` — `useSearchParams()` — reads search query
- `CustomerBooking.jsx` — `useParams()` — reads `salonId`

#### useNavigate
Programmatic navigation.

**Files:**
- `LoginForm.jsx`, `SignupForm.jsx`, `ForgotPasswordPage.jsx`, `ResetPasswordPage.jsx`, `ProfilePage.jsx`, `OwnerDashboard.jsx`, `OwnerAppointments.jsx`, `CustomerAppointments.jsx`, `CustomerBooking.jsx`

#### useSearchParams
Read/write URL query parameters.

**Files:**
- `ResetPasswordPage.jsx` — reads reset token
- `CustomerExplore.jsx` — reads/writes search query

---

## Custom Hooks

### useApi

**File:** `src/hooks/useApi.js`

**Purpose:** Generic API call wrapper that handles loading, error, and refetch states.

```js
const { data, error, isLoading, execute, refetch } = useApi(apiFn, options);
```

**Features:**
- Automatic immediate execution on mount (default)
- `execute()` / `refetch()` for manual re-fetch
- Error state management
- Loading state management
- Active ref cleanup (prevents state updates after unmount)

**Used by:** `OwnerDashboard`, `OwnerAppointments`, `OwnerServices`, `OwnerCustomers`, `OwnerStaff`, `OwnerSettings`, `ProductManagement`, `BillingPage`, `CustomerDashboard`, `CustomerAppointments`, `CustomerBooking`, `CustomerExplore`

---

### useLocalStorage

**File:** `src/hooks/useLocalStorage.js`

**Purpose:** Persist state to `localStorage` with synchronization.

```js
const [value, setValue] = useLocalStorage(key, initialValue);
```

**Files:**
- `useAvailability.js` — persists salon availability settings
- `useFavorites.js` — persists customer favorite salon IDs

---

### useAvailability

**File:** `src/hooks/useAvailability.js`

**Purpose:** Manage salon availability (opening/closing times, slots, blocked times) with localStorage persistence.

```js
const { availability, setAvailability, resetToDefaults } = useAvailability();
```

**Files:**
- `CustomerBooking.jsx` — loads salon availability for time slot generation

---

### useFavorites

**File:** `src/hooks/useFavorites.js`

**Purpose:** Manage customer favorite salon IDs with localStorage persistence.

```js
const { favorites, setFavorites, resetToDefaults } = useFavorites();
```

**Files:**
- `CustomerFavorites.jsx` — manages favorite salon list

---

## Hook Usage Patterns

### Pattern 1: Form State + Validation

```jsx
const [email, setEmail] = useState('');
const [password, setPassword] = useState('');
const [errors, setErrors] = useState({});
const [isSubmitting, setIsSubmitting] = useState(false);

const handleSubmit = useCallback(async (event) => {
  event.preventDefault();
  // validate fields
  // if invalid -> setErrors({...}); return
  // if valid -> setIsSubmitting(true); await apiRequest(...); setIsSubmitting(false)
}, []);
```

**Used in:** All auth forms (Login, Signup, ForgotPassword, ResetPassword), Owner add/edit forms, Customer booking form.

---

### Pattern 2: Data Fetching with useApi

```jsx
const { data, refetch } = useApi(async () => {
  const result = await apiRequest('/api/endpoint');
  return result.items;
}, []);

const items = useMemo(() => data || [], [data]);
```

**Used in:** All owner dashboard pages, customer appointments, customer explore, customer bookings.

---

### Pattern 3: Computed Values with useMemo

```jsx
const filtered = useMemo(() => {
  return items.filter(item => item.type === activeTab);
}, [activeTab, items]);
```

**Used in:** BillHistory (filtered bills), OwnerAppointments (filtered appointments), CustomerAppointments (filtered appointments), CustomerBooking (services, selectedServices, calendarDays, timeSlots, bookedTimes, totalPrice, totalGST, canConfirm), CustomerExplore (filteredSalons), CustomerReviews (averageRating).

---

### Pattern 4: Event Handler Memoization with useCallback

```jsx
const handler = useCallback((param) => {
  // logic using state/props
}, [dependency1, dependency2]);
```

**Used in:** All form submit handlers, toggle handlers, delete handlers, restore handlers.

---

## File-by-File Hook Inventory

### Features — Owner

| File | Hooks Used |
|------|-----------|
| `OwnerDashboard.jsx` | useState, useCallback, useMemo, useApi |
| `OwnerAppointments.jsx` | useCallback, useMemo, useState, useApi |
| `OwnerServices.jsx` | useCallback, useMemo, useState, useApi |
| `OwnerCustomers.jsx` | useCallback, useMemo, useState, useApi |
| `OwnerStaff.jsx` | useCallback, useMemo, useState, useApi |
| `OwnerSettings.jsx` | useCallback, useEffect, useMemo, useState, useApi |
| `ProductManagement.jsx` | useCallback, useMemo, useState, useApi |
| `BillingPage.jsx` | useCallback, useEffect, useMemo, useState |
| `BillHistory.jsx` | useCallback, useEffect, useMemo, useState |
| `InvoiceView.jsx` | useEffect, useState, useParams |
| `OwnerAnalytics.jsx` | useEffect, useState |

### Features — Customer

| File | Hooks Used |
|------|-----------|
| `CustomerDashboard.jsx` | useCallback, useMemo, useState, useApi |
| `CustomerAppointments.jsx` | useCallback, useMemo, useState, useApi |
| `CustomerBooking.jsx` | useCallback, useMemo, useState, useApi, useParams |
| `CustomerReviews.jsx` | useCallback, useEffect, useMemo, useState, useParams |
| `CustomerFavorites.jsx` | useCallback, useEffect, useMemo, useState, useApi |
| `CustomerExplore.jsx` | useCallback, useDeferredValue, useEffect, useMemo, useState, useSearchParams, useNavigate, useApi |

### Features — Auth

| File | Hooks Used |
|------|-----------|
| `LoginForm.jsx` | useState, useNavigate, useLocation |
| `SignupForm.jsx` | useState, useNavigate, useLocation |
| `ForgotPasswordPage.jsx` | useState |
| `ResetPasswordPage.jsx` | useState, useNavigate, useSearchParams |
| `ProfilePage.jsx` | useState, useNavigate, useLocation |

### Features — Profile

| File | Hooks Used |
|------|-----------|
| `ProfilePage.jsx` | useState, useNavigate, useLocation |

### Features — Landing

| File | Hooks Used |
|------|-----------|
| `LandingPage.jsx` | useCallback, useMemo, useState |
| `Hero.jsx` | useState |
| `AudienceCard.jsx` | useState |
| `TrustSection.jsx` | (none — pure presentational) |
| `ProductShowcase.jsx` | (none — pure presentational) |
| `FeaturesSection.jsx` | (none — pure presentational) |
| `HowItWorks.jsx` | (none — pure presentational) |
| `Pricing.jsx` | (none — pure presentational) |
| `FAQ.jsx` | useState |
| `CTASection.jsx` | (none — pure presentational) |
| `Footer.jsx` | (none — pure presentational) |

### Components — Customer

| File | Hooks Used |
|------|-----------|
| `SalonCard.jsx` | useMemo (memo) |
| `AppointmentRow.jsx` | useMemo (memo) |
| `AppointmentCard.jsx` | (none) |
| `CustomerModal.jsx` | (none) |
| `ServiceDetailModal.jsx` | useState |

---

## Best Practices Followed

1. **Custom hook extraction:** `useApi` handles all fetch logic; `useLocalStorage` persists preferences; `useAvailability` & `useFavorites` manage domain-specific state.

2. **Dependency arrays:** All `useEffect`, `useCallback`, `useMemo` include correct dependency arrays to prevent stale closures and unnecessary re-renders.

3. **Effect cleanup:** Async effects use an `active` flag pattern to prevent state updates after unmount:
   ```jsx
   useEffect(() => {
     let active = true;
     apiRequest(...).then(() => {
       if (!active) return;
       setData(...);
     });
     return () => { active = false; };
   }, []);
   ```

4. **State colocation:** State is kept at the lowest level possible (e.g., form input state in form components, list state in list components).

5. **Callback stability:** Event handlers passed to child components are wrapped in `useCallback` to prevent unnecessary child re-renders.

6. **Derived state:** Computed values (filtered lists, totals, counts) are derived with `useMemo` rather than stored in separate state variables.

---

**End of Hooks Documentation**
