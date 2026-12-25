# SalonSync

**Live Demo:** https://salon-sync-mu.vercel.app/

**Login as Customer:** customer@salonsync.com / Customer123!
**Login as Owner:**	owner@salonsync.com /	Owner123!

SalonSync is an all-in-one salon management platform that helps salon owners manage their business digitally. From appointment booking and staff management to service catalog, billing, and analytics — everything in one place.

## 🚀 Features

### For Salon Owners
- **Dashboard:** Overview of today's bookings, monthly revenue, active services, and new customers
- **Appointments:** Create, cancel, reschedule, and manage appointments; mark as completed
- **Staff Management:** Add stylists, set roles and commissions, track availability, move to history/restore
- **Services:** Create and manage service menu with pricing, duration, GST rates, and availability
- **Products:** Manage salon retail products for billing
- **Billing:** Generate GST-compliant invoices, track payments, view bill history
- **Analytics:** View business analytics — today's bookings, monthly revenue, total customers, reviews, average rating
- **Settings:** Configure salon profile, hours, GST registration, and pricing modes

### For Customers
- **Explore:** Browse salons, filter by category, view services and ratings
- **Book Appointments:** Select services, choose date and time, confirm booking
- **My Appointments:** View upcoming and past appointments, cancel or reschedule
- **Favorites:** Save favorite salons for quick access
- **Reviews:** Leave reviews for salons you've visited
- **Profile:** Manage your profile and account settings

## 🛠 Tech Stack

**Frontend:**
- React 19 + React Router DOM
- Vite (build tool)
- Lucide React (icons)
- ESLint (code quality)

**Backend:**
- Node.js + Express
- MongoDB (Atlas)
- JSON Web Token (JWT) authentication
- bcryptjs (password hashing)
- Cookie-parser (session cookies)

**API:** `https://salon-sync-mu.vercel.app/api` (proxied to the Render backend via `vercel.json`)

---

## 📂 Project Structure

```
frontend/
├── src/
│   ├── main.jsx                  # React entry point
│   ├── App.jsx                   # Top-level router
│   ├── index.html                # HTML entry
│   ├── services/
│   │   ├── api.js                # API request wrapper
│   │   └── useApi.js             # Custom hook for API calls
│   ├── hooks/
│   │   ├── useApi.js
│   │   ├── useLocalStorage.js
│   │   ├── useAvailability.js
│   │   └── useFavorites.js
│   ├── availabilityData.js       # Date/time helpers
│   ├── components/
│   │   ├── ui/                   # UI primitives (Button, TextField, PasswordField)
│   │   ├── layout/               # AppLayout, Header, Sidebar
│   │   └── customer/             # Shared customer components (SalonCard, CustomerModal, AppointmentRow, etc.)
│   ├── features/
│   │   ├── auth/                 # Authentication (login, signup, forgot/reset password)
│   │   ├── owner/                # Owner salon management
│   │   │   ├── dashboard/
│   │   │   ├── appointments/
│   │   │   ├── services/
│   │   │   ├── customers/
│   │   │   ├── staff/
│   │   │   ├── settings/
│   │   │   ├── products/
│   │   │   ├── billing/
│   │   │   └── analytics/
│   │   ├── customer/             # Customer-facing features
│   │   │   ├── explore/
│   │   │   ├── booking/
│   │   │   ├── appointments/
│   │   │   ├── reviews/
│   │   │   ├── favorites/
│   │   │   └── dashboard/
│   │   ├── landing/              # Landing page
│   │   └── profile/              # Profile page
│   └── landing/                  # Landing page components
└── package.json

backend/
├── app.js                        # Express app entry point
├── db.js                         # MongoDB connection
├── config/
│   └── auth.js                   # JWT secret configuration
├── middleware/
│   └── auth.js                   # Authentication middleware
├── controllers/
│   ├── authController.js
│   ├── customerController.js
│   ├── ownerController.js
│   ├── billingController.js
│   └── gstController.js
├── models/
│   ├── User.js
│   ├── Appointment.js
│   ├── Service.js
│   ├── Staff.js
│   ├── CustomerProfile.js
│   ├── Product.js
│   ├── Bill.js
│   ├── Review.js
│   └── SalonSettings.js
├── routes/
│   ├── auth.js
│   ├── customer.js
│   ├── owner.js
│   ├── billing.js
│   └── gst.js
├── services/
│   ├── gstCalculator.js          # GST calculation engine
│   └── notification.js           # Notification service (placeholder)
├── package.json
└── .env                          # Environment variables (JWT_SECRET, MONGODB_URI, PORT, FRONTEND_ORIGIN)
```

---

## 🚀 Getting Started

### Prerequisites
- Node.js (v18 or higher)
- MongoDB (local or MongoDB Atlas)
- npm or yarn

### Backend Setup

```bash
# Clone the repository
git clone <repository-url>
cd SalonSync/backend

# Install dependencies
npm install

# Create .env file
cp .env.example .env
# Edit .env with your values:
# PORT=3000
# MONGODB_URI=mongodb+srv://<user>:<pass>@cluster.mongodb.net/SalonSync
# JWT_SECRET=<random-secret>
# FRONTEND_ORIGIN=http://localhost:5173

# Start the server
npm run dev
```

Backend runs on `http://localhost:3000`

### Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Create .env file
cp .env.example .env
# Edit .env with your values:
# VITE_API_URL=http://localhost:3000

# Start development server
npm run dev
```

Frontend runs on `http://localhost:5173`

### Production Build

```bash
cd frontend
npm run build
```

This generates the `dist/` folder which can be deployed to any static hosting service (Vercel, Netlify, etc.).

### Vercel deployment

`vercel.json` (in `frontend/`, or at the repo root if Root Directory is `.`) provides:
- `/api/(.*)` → `https://salonsync-lsir.onrender.com/api/$1` proxy so the same domain serves both frontend and API.
- `/(.*)` → `/index.html` SPA fallback so deep links and refreshes (e.g. `/customer/book/:salonSlug`) work instead of returning `404 NOT_FOUND`.

Set `VITE_API_URL` to an **empty value** in the Vercel project environment so requests use the same-origin `/api` proxy. For local development, keep `VITE_API_URL=http://localhost:3000`.

---

## 🔐 Authentication

- **Register:** `POST /api/auth/register` — Create customer or owner account
- **Login:** `POST /api/auth/login` — Set JWT cookie (`salonsync_token`)
- **Logout:** `POST /api/auth/logout` — Clear cookie
- **Get Current User:** `GET /api/auth/me` — Requires authentication
- **Delete Account:** `DELETE /api/auth/me` — Requires authentication

Protected routes require a valid JWT cookie. The middleware checks the cookie and sets `req.user` for authorized routes.

---

## 📊 API Endpoints

### Auth
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register new account |
| POST | `/api/auth/login` | Login & set cookie |
| GET | `/api/auth/me` | Get current user |
| POST | `/api/auth/logout` | Logout |
| POST | `/api/auth/forgot-password` | Request password reset |
| POST | `/api/auth/reset-password` | Reset password |
| DELETE | `/api/auth/me` | Delete account |

### Customer
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/customer/salons` | List all salons |
| GET | `/api/customer/salons/:salonSlug` | Get salon details |
| GET | `/api/customer/salons/:salonId/reviews` | Get salon reviews |
| POST | `/api/customer/salons/:salonId/reviews` | Create review |
| GET | `/api/customer/appointments` | List customer appointments |
| POST | `/api/customer/appointments` | Create appointment |
| PATCH | `/api/customer/appointments/:id/cancel` | Cancel appointment |
| PATCH | `/api/customer/appointments/:id/reschedule` | Reschedule appointment |
| GET | `/api/customer/favorites` | List favorites |
| PUT | `/api/customer/favorites` | Update favorites |

### Owner
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/owner/dashboard` | Dashboard stats |
| GET | `/api/owner/analytics` | Business analytics |
| GET | `/api/owner/services` | List services |
| POST | `/api/owner/services` | Create service |
| PATCH | `/api/owner/services/:id` | Update service |
| GET | `/api/owner/appointments` | List appointments |
| POST | `/api/owner/appointments` | Create appointment |
| PATCH | `/api/owner/appointments/:id/cancel` | Cancel appointment |
| PATCH | `/api/owner/appointments/:id/reschedule` | Reschedule appointment |
| PATCH | `/api/owner/appointments/:id/status` | Update status |
| GET | `/api/owner/customers` | List customers |
| POST | `/api/owner/customers` | Create customer |
| GET | `/api/owner/staff` | List staff |
| POST | `/api/owner/staff` | Create staff |
| PATCH | `/api/owner/staff/:id` | Update staff |
| PATCH | `/api/owner/staff/:id/restore` | Restore staff |
| DELETE | `/api/owner/staff/:id` | Move to history |
| DELETE | `/api/owner/staff/:id/permanent` | Permanent delete |
| GET | `/api/owner/reviews` | List reviews |
| GET | `/api/owner/settings` | Get settings |
| PUT | `/api/owner/settings` | Update settings |
| GET | `/api/owner/gst/settings` | Get GST settings |
| PUT | `/api/owner/gst/settings` | Update GST settings |
| GET | `/api/owner/billing/products` | List products |
| POST | `/api/owner/billing/products` | Create product |
| PATCH | `/api/owner/billing/products/:id` | Update product |
| DELETE | `/api/owner/billing/products/:id` | Delete product |
| GET | `/api/owner/billing/bills` | List bills |
| POST | `/api/owner/billing/bills` | Create bill |
| GET | `/api/owner/billing/bills/:id` | Get bill |
| GET | `/api/owner/billing/bills/:id/invoice` | Get invoice |
| PATCH | `/api/owner/billing/bills/:id/payment-status` | Update payment status |

---

## 🎨 Design System

### Colors
- **Primary:** Deep Plum `#351B2D`
- **Secondary:** Aubergine `#4B3045`
- **Background:** Warm Ivory `#FAF6F1`
- **Accent:** Rose Gold `#B98280`, Soft Rose `#E8D3D8`, Champagne `#D9B88F`
- **Text:** Primary `#28212A`, Secondary `#817780`

### Typography
- **Headings:** Playfair Display (serif)
- **Body:** DM Sans (sans-serif)

---

## 🧪 Testing

Manual testing checklist:
- [ ] Register as customer and owner
- [ ] Login/logout flow
- **Owner:** Create appointment, manage staff, edit services, create bill
- **Customer:** Explore salons, book appointment, leave review, add favorite
- **Responsive:** Mobile, tablet, desktop layouts

---

## 📄 License

MIT License

---

## 📞 Contact

For support or questions, please contact the SalonSync team.

---

**Live Demo:** https://salon-sync-mu.vercel.app/
