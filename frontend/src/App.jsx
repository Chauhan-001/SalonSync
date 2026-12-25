import { BrowserRouter, Route, Routes } from 'react-router-dom'
import LoginPage from './features/auth/LoginPage.jsx'
import SignupPage from './features/auth/SignupPage.jsx'
import ForgotPasswordPage from './features/auth/ForgotPasswordPage.jsx'
import ResetPasswordPage from './features/auth/ResetPasswordPage.jsx'
import CustomerPage from './features/customer/dashboard/CustomerPage.jsx'
import CustomerExplorePage from './features/customer/explore/CustomerExplorePage.jsx'
import CustomerAppointmentsPage from './features/customer/appointments/CustomerAppointmentsPage.jsx'
import CustomerFavoritesPage from './features/customer/favorites/CustomerFavoritesPage.jsx'
import CustomerBookingPage from './features/customer/booking/CustomerBookingPage.jsx'
import CustomerReviewsPage from './features/customer/reviews/CustomerReviewsPage.jsx'
import LandingPage from './features/landing/LandingPage.jsx'
import OwnerPage from './features/owner/dashboard/OwnerPage.jsx'
import OwnerSchedulePage from './features/owner/schedule/OwnerSchedulePage.jsx'
import OwnerAppointmentsPage from './features/owner/appointments/OwnerAppointmentsPage.jsx'
import OwnerServicesPage from './features/owner/services/OwnerServicesPage.jsx'
import OwnerCustomersPage from './features/owner/customers/OwnerCustomersPage.jsx'
import OwnerStaffPage from './features/owner/staff/OwnerStaffPage.jsx'
import OwnerSettingsPage from './features/owner/settings/OwnerSettingsPage.jsx'
import OwnerAnalyticsPage from './features/owner/analytics/OwnerAnalyticsPage.jsx'
import ProductsPage from './features/owner/products/ProductsPage.jsx'
import BillingPage from './features/owner/billing/BillingPage.jsx'
import BillHistoryPage from './features/owner/billing/BillHistoryPage.jsx'
import InvoiceViewPage from './features/owner/billing/InvoiceViewPage.jsx'
import ProfilePage from './features/profile/ProfilePage.jsx'
import NotFoundPage from './features/NotFoundPage.jsx'
import AppLayout from './components/layout/AppLayout.jsx'
import OwnerLayout from './features/owner/components/OwnerLayout.jsx'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/signup" element={<SignupPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/reset-password" element={<ResetPasswordPage />} />

        <Route element={<AppLayout />}>
          <Route path="/customer" element={<CustomerPage />} />
          <Route path="/customer/explore" element={<CustomerExplorePage />} />
          <Route path="/customer/appointments" element={<CustomerAppointmentsPage />} />
          <Route path="/customer/favorites" element={<CustomerFavoritesPage />} />
          <Route path="/customer/book/:salonId" element={<CustomerBookingPage />} />
          <Route path="/customer/salons/:salonId/reviews" element={<CustomerReviewsPage />} />
        </Route>

        <Route path="/customer/profile" element={<ProfilePage role="customer" />} />

        <Route element={<OwnerLayout />}>
          <Route path="/owner" element={<OwnerPage />} />
          <Route path="/owner/schedule" element={<OwnerSchedulePage />} />
          <Route path="/owner/appointments" element={<OwnerAppointmentsPage />} />
          <Route path="/owner/services" element={<OwnerServicesPage />} />
          <Route path="/owner/customers" element={<OwnerCustomersPage />} />
          <Route path="/owner/staff" element={<OwnerStaffPage />} />
          <Route path="/owner/products" element={<ProductsPage />} />
          <Route path="/owner/analytics" element={<OwnerAnalyticsPage />} />
          <Route path="/owner/settings" element={<OwnerSettingsPage />} />
          <Route path="/owner/billing/new" element={<BillingPage />} />
          <Route path="/owner/billing/history" element={<BillHistoryPage />} />
          <Route path="/owner/billing/:billId/invoice" element={<InvoiceViewPage />} />
        </Route>

        <Route path="/owner/profile" element={<ProfilePage role="owner" />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
