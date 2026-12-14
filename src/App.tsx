import { lazy, Suspense } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import { TooltipProvider } from "@/components/ui";
import { LoginPage } from "@/routes/login-page";
import { FullPageSkeleton, ProtectedRoute } from "@/routes/protected-route";
import { CustomerLayout } from "@/routes/customer/layout";
import { TechnicianLayout } from "@/routes/technician/layout";
import { UserRole } from "@/types/enums";

/**
 * Pages are code-split per route.
 *
 * The login and signup screens are eager because they are the first thing an
 * anonymous visitor loads; everything behind a portal guard is loaded on demand,
 * which keeps the initial bundle small and stops the technician/customer/admin
 * code from landing in one shared chunk.
 */
const SignupPage = lazy(() =>
  import("@/routes/signup-page").then((m) => ({ default: m.SignupPage })),
);
const ForgotPasswordPage = lazy(() => import("@/routes/forgot-password-page").then((m) => ({ default: m.ForgotPasswordPage })));
const ForceChangePasswordPage = lazy(() => import("@/routes/force-change-password-page").then((m) => ({ default: m.ForceChangePasswordPage })));
const AccountAccessPage = lazy(() => import("@/routes/account-access-page").then((m) => ({ default: m.AccountAccessPage })));

const PortfolioPage = lazy(() =>
  import("@/pages/portfolio/PortfolioPage").then((m) => ({
    default: m.PortfolioPage,
  })),
);

const PublicHomePage = lazy(() =>
  import("@/routes/public-home-page").then((m) => ({
    default: m.PublicHomePage,
  })),
);

const TechnicianDashboardPage = lazy(() =>
  import("@/routes/technician/dashboard-page").then((m) => ({
    default: m.TechnicianDashboardPage,
  })),
);
const TechnicianRequestsPage = lazy(() =>
  import("@/routes/technician/requests-page").then((m) => ({
    default: m.TechnicianRequestsPage,
  })),
);
const TechnicianJobsPage = lazy(() =>
  import("@/routes/technician/jobs-page").then((m) => ({
    default: m.TechnicianJobsPage,
  })),
);
const TechnicianJobDetailPage = lazy(() =>
  import("@/routes/technician/job-detail-page").then((m) => ({
    default: m.TechnicianJobDetailPage,
  })),
);
const TechnicianSchedulePage = lazy(() =>
  import("@/routes/technician/schedule-page").then((m) => ({
    default: m.TechnicianSchedulePage,
  })),
);
const TechnicianEarningsPage = lazy(() =>
  import("@/routes/technician/earnings-page").then((m) => ({
    default: m.TechnicianEarningsPage,
  })),
);
const TechnicianProfilePage = lazy(() =>
  import("@/routes/technician/profile-page").then((m) => ({
    default: m.TechnicianProfilePage,
  })),
);

const CustomerHomePage = lazy(() =>
  import("@/routes/customer/home-page").then((m) => ({
    default: m.CustomerHomePage,
  })),
);
const BookServicePage = lazy(() =>
  import("@/routes/customer/book-service-page").then((m) => ({
    default: m.BookServicePage,
  })),
);
const CustomerBookingsPage = lazy(() =>
  import("@/routes/customer/bookings-page").then((m) => ({
    default: m.CustomerBookingsPage,
  })),
);
const CustomerBookingDetailPage = lazy(() =>
  import("@/routes/customer/booking-detail-page").then((m) => ({
    default: m.CustomerBookingDetailPage,
  })),
);
const CustomerPaymentReturnPage = lazy(() =>
  import("@/routes/customer/payment-return-page").then((m) => ({
    default: m.CustomerPaymentReturnPage,
  })),
);
const CustomerProfilePage = lazy(() =>
  import("@/routes/customer/profile-page").then((m) => ({
    default: m.CustomerProfilePage,
  })),
);

const AdminLayout = lazy(() =>
  import("@/routes/admin/layout").then((m) => ({ default: m.AdminLayout })),
);

const AdminDashboardPage = lazy(() =>
  import("@/routes/admin/dashboard-page").then((m) => ({
    default: m.AdminDashboardPage,
  })),
);

const AdminApplicationsPage = lazy(() =>
  import("@/routes/admin/applications-page").then((m) => ({
    default: m.TechnicianApplicationsPage,
  })),
);

const AdminTechniciansPage = lazy(() =>
  import("@/routes/admin/technicians-page").then((m) => ({
    default: m.AdminTechniciansPage,
  })),
);

const AdminBookingsPage = lazy(() =>
  import("@/routes/admin/bookings-page").then((m) => ({
    default: m.AdminBookingsPage,
  })),
);

const AdminCustomersPage = lazy(() =>
  import("@/routes/admin/customers-page").then((m) => ({
    default: m.AdminCustomersPage,
  })),
);

const AdminServicesPage = lazy(() =>
  import("@/routes/admin/services-page").then((m) => ({
    default: m.AdminServicesPage,
  })),
);

const AdminPaymentsPage = lazy(() =>
  import("@/routes/admin/payments-page").then((m) => ({
    default: m.AdminPaymentsPage,
  })),
);
const ManagerLayout = lazy(() => import("@/routes/manager/layout").then((m) => ({ default: m.ManagerLayout })));
const ManagerBookingsPage = lazy(() => import("@/routes/manager/bookings-page").then((m) => ({ default: m.ManagerBookingsPage })));
const AdminManagersPage = lazy(() => import("@/routes/admin/managers-page").then((m) => ({ default: m.AdminManagersPage })));

/**
 * Route table. The public service home is the default route; portal pages remain
 * protected and sign-in routes users according to the role returned by the API.
 */
export function App() {
  return (
    <TooltipProvider delayDuration={200}>
      <Suspense fallback={<FullPageSkeleton />}>
        <Routes>
          <Route path="/portfolio" element={<PortfolioPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
          <Route path="/force-change-password" element={<ForceChangePasswordPage />} />
          <Route path="/signup" element={<SignupPage />} />

          <Route
            path="/technician"
            element={
              <ProtectedRoute allowedRoles={[UserRole.Technician]}>
                <TechnicianLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<TechnicianDashboardPage />} />
            <Route path="requests" element={<TechnicianRequestsPage />} />
            <Route path="jobs" element={<TechnicianJobsPage />} />
            <Route path="jobs/:id" element={<TechnicianJobDetailPage />} />
            <Route path="schedule" element={<TechnicianSchedulePage />} />
            <Route path="earnings" element={<TechnicianEarningsPage />} />
            <Route path="profile" element={<TechnicianProfilePage />} />
          </Route>

          <Route
            path="/customer"
            element={
              <ProtectedRoute allowedRoles={[UserRole.Customer]}>
                <CustomerLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<CustomerHomePage />} />
            <Route path="book" element={<BookServicePage />} />
            <Route path="bookings" element={<CustomerBookingsPage />} />
            <Route path="bookings/:id" element={<CustomerBookingDetailPage />} />
            <Route path="payment/return" element={<CustomerPaymentReturnPage />} />
            <Route path="profile" element={<CustomerProfilePage />} />
          </Route>

          <Route
            path="/admin/*"
            element={
              <ProtectedRoute allowedRoles={[UserRole.Admin]}>
                <AdminLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<AdminDashboardPage />} />
            <Route path="applications" element={<AdminApplicationsPage />} />
            <Route path="technicians" element={<AdminTechniciansPage />} />
            <Route path="bookings" element={<AdminBookingsPage />} />
            <Route path="customers" element={<AdminCustomersPage />} />
            <Route path="services" element={<AdminServicesPage />} />
            <Route path="payments" element={<AdminPaymentsPage />} />
            <Route path="managers" element={<AdminManagersPage />} />
            <Route path="accounts" element={<AccountAccessPage />} />
          </Route>

          <Route path="/manager" element={<ProtectedRoute allowedRoles={[UserRole.Manager]}><ManagerLayout /></ProtectedRoute>}>
            <Route index element={<ManagerBookingsPage />} />
            <Route path="accounts" element={<AccountAccessPage />} />
          </Route>

          <Route path="/" element={<PublicHomePage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
    </TooltipProvider>
  );
}

