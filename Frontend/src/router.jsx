import { useEffect, useRef } from "react";
import {
  createBrowserRouter,
  RouterProvider,
  Navigate,
  useLocation,
  Outlet,
  useNavigate,
} from "react-router-dom";

import { HeaderHome } from "@components";

import PublicLayout from "./layouts/PublicLayout";
import AgencyLayout from "./layouts/AgencyLayout";
import DriverLayout from "./components/driver/DriverLayout";

import { UserProvider, useUser } from "./context/UserContext";
import { NotificationProvider } from "./context/NotificationContext";
import { NavigationProvider } from "./context/NavigationContext";

import LanguageSelector from "./components/LanguageSelector";

import TestRideRequest from "./components/TestRideRequest";

import Home from "./pages/Home";
import About from "./pages/About";
import Contact from "./pages/Contact";
import Blog from "./pages/Blog";
import Register from "./pages/Register";
import NotFound from "./pages/NotFound";
import SiteMap from "./pages/SiteMap";
import PdfHome from "./pages/PdfHome";
import NotAuthorized from "./pages/NotAuthorized";
import LocalTransferPage from "./pages/LocalTransferPage";
import BookingStatus from "./pages/BookingStatus";
import BookingPage from "./pages/BookingPage";

import Admin from "./admin/Admin";
import AEditPacakge from "./admin/AEditPacakge";
import ANewPacakge from "./admin/ANewPacakge";
import AdminHolidayHome from "./admin/AdminHolidayHome";
import AdminHolidayPackages from "./admin/AdminHolidayPackages";
import ALogin from "./admin/ALogin";
import AHolidayData from "./admin/AHolidayData";
import ANavBar from "./admin/components/ANavBar";

import FindDriverPage from "./pages/FindDriverPage";
import AirportTransferRequests from "./pages/driver/AirportTransferRequests";

import PaymentPage from "./pages/PaymentPage.jsx";
import TrackRidepage from "./pages/TrackRidepage.jsx";

import LocalPickupPage from "./modules/localPickup";
import OutstationBooking from "./components/OutstationBooking";

import DriverDashboard from "./pages/driver/DriverDashboard.jsx";
import InterestedRoutes from "./pages/driver/InterestedRoutes";
import HolidayRoutesPage from "./pages/driver/HolidayRoutesPage";
import DriverProfile from "./pages/driver/DriverProfile";

import NewLogin from "./pages/NewLogin";

import {
  LocationDetails,
  LocationInfo,
  BookNow,
  BookingCompleted,
  HolidayForm,
  FileUpload,
} from "@holiday";

import VehiclePage from "./components/VehiclePage";
import FirestoreTestPage from "./components/FirestoreTestPage";
import OutstationPage from "./components/OutstationPage";
import Packages from "./components/Packages";
import BookingForm from "./components/BookingForm";
import CarForHolidayPage from "./components/CarForHolidayPage";
import SearchHolidaysPage from "./components/SearchHolidaysPage";

import DriverSignup from "./pages/DriverSignup";
import TermsAndConditions from "./pages/driver/TermsAndConditions";

import Holidaybookpage from "./components/Holidaybookpage";
import BookingTester from "./components/BookingTester";
import VehicleRateAdmin from "./components/VehicleRateAdmin";
import Payment from "./components/Payment";

import UserDashboard from "./pages/UserDashboard";
import BookingDetails from "./pages/BookingDetails";
import DebugFirestore from "./pages/DebugFirestore.js";
import OutstationTrackingPage from "./pages/driver/Outstationtrackingpage.jsx";

import ScheduledRideConfirmation from "./components/ScheduledRideConfirmation.js";

import AgencyRegister from "./pages/AgencyRegister";
import AgencyLogin from "./pages/AgencyLogin";
import AgencyVerifyEmail from "./pages/AgencyVerifyEmail";
import AgencyVerifyPhone from "./pages/AgencyVerifyPhone";

import AgencyDashboard from "./components/agency/AgencyDashboard.jsx";
import AgencyHolidayPackages from "./components/agency/AgencyHolidayPackages.jsx";
import AgencyPackageDetails from "./components/agency/package/AgencyPackageDetails.jsx";

const getAuthenticatedRedirectPath = (userRole) => {
  const normalizedRole = (userRole || '').toLowerCase().trim();

  if (normalizedRole === 'driver') {
    return '/driver/dashboard';
  }

  if (normalizedRole === 'admin') {
    return '/admin';
  }

  if (['agency', 'travelagency', 'travel_agency'].includes(normalizedRole)) {
    return '/agency/dashboard';
  }

  return '/';
};


// ---- Custom hook for authentication ----
function useAuthState() {
  const { user, userData, loading, error } = useUser();
  return { user, userData, loading, error };
}

// ---- Protected Route ----
const ProtectedRoute = ({ children, requiredRole = null }) => {
  const { user: currentUser, userData, loading } = useAuthState();
  const location = useLocation();
  const navigate = useNavigate();
  const hasNavigated = useRef(false);

  const userRole = userData ? (userData.role || 'user').toLowerCase().trim() : 'guest';
  const requiredRoleLower = requiredRole ? requiredRole.toLowerCase().trim() : null;
  const isDriverRoute = location.pathname.startsWith('/driver-dashboard');

  useEffect(() => {
    if (loading) return;

    if (!currentUser) {
      if (!hasNavigated.current) {
        hasNavigated.current = true;
        navigate('/login', { state: { from: location.pathname }, replace: true });
      }
      return;
    }

    if (isDriverRoute && userRole !== 'driver') {
      if (!hasNavigated.current) {
        hasNavigated.current = true;
        navigate('/', { replace: true });
      }
      return;
    }
    
    if (requiredRoleLower && userRole !== requiredRoleLower) {
      if (!hasNavigated.current) {
        hasNavigated.current = true;
        navigate('/', { replace: true });
      }
    }
  }, [currentUser, userRole, requiredRoleLower, location.pathname, loading, isDriverRoute, navigate]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin h-12 w-12 border-t-2 border-b-2 border-blue-500 rounded-full"></div>
      </div>
    );
  }

  return children;
};

const GuestRoute = ({ children }) => {
  const { user: currentUser, userData, loading } = useAuthState();
  const navigate = useNavigate();
  const hasNavigated = useRef(false);

  const redirectPath = getAuthenticatedRedirectPath(userData?.role || userData?.type);

  useEffect(() => {
    if (loading) return;

    if (currentUser && !hasNavigated.current) {
      hasNavigated.current = true;
      navigate(redirectPath, { replace: true });
    }
  }, [currentUser, loading, navigate, redirectPath]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin h-12 w-12 border-t-2 border-b-2 border-blue-500 rounded-full"></div>
      </div>
    );
  }

  if (currentUser) {
    return null;
  }

  return children;
};

// ---- Layout ----
const AppLayout = () => (
    <UserProvider>
        <NotificationProvider>
            <NavigationProvider>
                <LanguageSelector />
                <Outlet />
            </NavigationProvider>
        </NotificationProvider>
    </UserProvider>
);

// ---- Router ----
const router = createBrowserRouter(
[
{
path: "/",
element: <AppLayout />,
children: [

{
element: <PublicLayout />,
children: [

{ index: true, element: <Home /> },

{ path: "about", element: <About /> },

{ path: "contact", element: <Contact /> },

{ path: "blog", element: <Blog /> },

{ path: "register", element: <GuestRoute><Register /></GuestRoute> },

{ path: "sitemap", element: <SiteMap /> },

{ path: "pdf", element: <PdfHome /> },

{ path: "not-authorized", element: <NotAuthorized /> },

{ path: "local-transfer", element: <LocalTransferPage /> },

{ path: "booking-status", element: <BookingStatus /> },

{ path: "search-holidays", element: <SearchHolidaysPage /> },

{ path: "carforholidays", element: <CarForHolidayPage /> },

{ path: "booking/:bookingId", element: <BookingPage /> },

{ path: "outstation-booking", element: <OutstationBooking /> },

{ path: "booking-form/:bookingId?", element: <BookingForm /> },
{
  path: "booking-form",
  element: <BookingForm />,
},

{
path: "vehicles",
element: (
<>
<HeaderHome />
<VehiclePage />
</>
),
},

{ path: "vehicleadmin", element: <VehicleRateAdmin /> },

{ path: "book", element: <Holidaybookpage /> },

{ path: "packages", element: <Packages /> },

{ path: "/debug-firestore", element: <DebugFirestore /> },

{ path: "find-driver", element: <FindDriverPage /> },

{ path: "payment", element: <PaymentPage /> },

{ path: "track-ride", element: <TrackRidepage /> },

{ path: "pickup", element: <LocalPickupPage /> },

{ path: "local-pickup", element: <LocalTransferPage /> },

{ path: "user-dashboard", element: <UserDashboard /> },

{ path: "booking-details", element: <BookingDetails /> },

{ path: "firestore-test", element: <FirestoreTestPage /> },

{ path: "booking-page", element: <BookingPage /> },

{
path: "track-outstation/:bookingId",
element: <OutstationTrackingPage />,
},

{
path: "scheduled-confirmation/:bookingId",
element: <ScheduledRideConfirmation />,
},

{ path: "agency-register", element: <GuestRoute><AgencyRegister /></GuestRoute> },

{ path: "agency-login", element: <GuestRoute><AgencyLogin /></GuestRoute> },

{ path: "agency-verify-email", element: <GuestRoute><AgencyVerifyEmail /></GuestRoute> },

{ path: "agency-verify-phone", element: <GuestRoute><AgencyVerifyPhone /></GuestRoute> },

],
},

// Driver routes continue below...
      // ==========================
      // Driver Routes
      // ==========================
      {
        path: "driver",
        children: [
          { index: true, element: <Navigate to="dashboard" replace /> },

          {
            path: "dashboard",
            element: (
              <DriverLayout>
                <DriverDashboard />
              </DriverLayout>
            ),
          },

          {
            path: "profile",
            element: (
              <DriverLayout>
                <DriverProfile />
              </DriverLayout>
            ),
          },

          {
            path: "routes",
            element: (
              <DriverLayout>
                <InterestedRoutes />
              </DriverLayout>
            ),
          },

          {
            path: "holiday-routes",
            element: (
              <DriverLayout>
                <HolidayRoutesPage />
              </DriverLayout>
            ),
          },

          {
            path: "test-request",
            element: (
              <DriverLayout>
                <TestRideRequest />
              </DriverLayout>
            ),
          },

          {
            path: "airport-transfers",
            element: (
              <DriverLayout>
                <ProtectedRoute requiredRole="driver">
                  <AirportTransferRequests />
                </ProtectedRoute>
              </DriverLayout>
            ),
          },
        ],
      },

      {
        path: "driver-dashboard",
        element: <Navigate to="/driver/dashboard" replace />,
      },

      {
        path: "/driver/airport-transfers",
        element: (
          <ProtectedRoute requiredRole="driver">
            <AirportTransferRequests />
          </ProtectedRoute>
        ),
      },

      {
        path: "driver-signup",
        element: (
          <GuestRoute>
            <DriverSignup />
          </GuestRoute>
        ),
      },

      {
        path: "driver/terms",
        element: <TermsAndConditions />,
      },

      // ==========================
      // Login
      // ==========================

      {
        path: "login",
        element: (
          <GuestRoute>
            <NewLogin />
          </GuestRoute>
        ),
      },

      {
        path: "booking-tester",
        element: <BookingTester />,
      },

      // ==========================
      // Agency Routes
      // ==========================

      {
        path: "agency",
        element: (
          <ProtectedRoute requiredRole="agency">
            <AgencyLayout />
          </ProtectedRoute>
        ),
        children: [
          {
            index: true,
            element: <Navigate to="dashboard" replace />,
          },

          {
            path: "dashboard",
            element: <AgencyDashboard />,
          },

          {
            path: "packages",
            element: <AgencyHolidayPackages />,
          },
          {
            path: "packages/:state",
            element: <AgencyHolidayPackages />,
          },
          {
            path: "packages/:state/:packageId",
            element: <AgencyPackageDetails />
          },
          {
            path: "profile",
            element: <div>Agency Profile</div>,
          },

          {
            path: "settings",
            element: <div>Settings</div>,
          },
        ],
      },

      // ==========================
      // Admin Routes
      // ==========================

      {
        path: "admin",
        element: (
          <ProtectedRoute requiredRole="admin">
            <Admin />
          </ProtectedRoute>
        ),
        children: [
          {
            index: true,
            element: <AdminHolidayHome />,
          },

          {
            path: "holiday-packages",
            element: <AdminHolidayPackages />,
          },

          {
            path: "holiday-packages/new",
            element: <ANewPacakge />,
          },

          {
            path: "holiday-packages/edit/:id",
            element: <AEditPacakge />,
          },

          {
            path: "login",
            element: (
              <GuestRoute>
                <ALogin />
              </GuestRoute>
            ),
          },

          {
            path: "holiday-data",
            element: <AHolidayData />,
          },

          {
            path: "navbar",
            element: <ANavBar />,
          },

          {
            path: "vehicles",
            element: <VehiclePage />,
          },

          {
            path: "vehicle-rates",
            element: <VehicleRateAdmin />,
          },

          {
            path: "bookings",
            element: <BookingPage />,
          },

          {
            path: "booking-tester",
            element: <BookingTester />,
          },

          {
            path: "firestore-test",
            element: <FirestoreTestPage />,
          },
        ],
      },
            // ==========================
      // Holiday Routes
      // ==========================

      {
        path: "holiday",
        children: [
          {
            index: true,
            element: <Navigate to="/holiday/location/all" replace />,
          },
          {
            path: "location/:locate",
            element: <LocationInfo />,
          },
          {
            path: "location/:locate/details",
            element: <LocationDetails />,
          },
          {
            path: "book-now",
            element: <BookNow />,
          },
          {
            path: "booking-completed",
            element: <BookingCompleted />,
          },
          {
            path: "form",
            element: <HolidayForm />,
          },
          {
            path: "file-upload",
            element: <FileUpload />,
          },
        ],
      },

      // ==========================
      // Remaining Public Routes
      // ==========================

      {
        path: "outstation",
        element: <OutstationPage />,
      },

      {
        path: "payment",
        element: <Payment />,
        errorElement: <Navigate to="/" replace />,
      },

      {
        path: "*",
        element: <NotFound />,
      },
    ],
  },
],
{
  future: {
    v7_startTransition: true,
    v7_relativeSplatPath: true,
  },
}
);

const AppRouter = () => (
  <RouterProvider
    router={router}
    fallbackElement={<div>Loading...</div>}
  />
);

export { useAuthState };
export default AppRouter;
