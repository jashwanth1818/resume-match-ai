import "./App.css";

import Profile from "./Profile";
import Dashboard from "./pages/Dashboard";
import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword from "./pages/ResetPassword";
import VerifyEmail from "./pages/VerifyEmail";
import SavedJobs from "./pages/SavedJobs";
import Settings from "./Settings";
import Navbar from "./components/Navbar";
import Analyze from "./pages/Analyze";

import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  useLocation,
} from "react-router-dom";

import History from "./History";
import HistoryDetails from "./HistoryDetails";

import Login from "./pages/Login";
import Register from "./pages/Register";


// =====================================================
// PROTECTED ROUTE
// =====================================================

function ProtectedRoute({ children }) {
  const token = localStorage.getItem("access_token");

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  return children;
}


// =====================================================
// PROTECTED APPLICATION LAYOUT
// =====================================================

function ProtectedLayout({ children }) {
  return (
    <ProtectedRoute>

      <div className="application-shell">

        <Navbar />

        {children}

      </div>

    </ProtectedRoute>
  );
}


// =====================================================
// PAGE TRANSITION
// =====================================================

function PageTransition({ children }) {

  const location = useLocation();

  return (
    <div
      key={location.pathname}
      className="page-transition"
    >
      {children}
    </div>
  );
}


// =====================================================
// APP
// =====================================================

function App() {

  return (

    <BrowserRouter>

      <PageTransition>

        <Routes>


          {/* =================================================
              PUBLIC AUTH ROUTES
              ================================================= */}

          <Route
            path="/login"
            element={<Login />}
          />

          <Route
            path="/register"
            element={<Register />}
          />

          <Route
            path="/forgot-password"
            element={<ForgotPassword />}
          />

          <Route
            path="/reset-password/:uid/:token"
            element={<ResetPassword />}
          />

          <Route
            path="/verify-email/:uid/:token"
            element={<VerifyEmail />}
          />


          {/* =================================================
              DASHBOARD
              ================================================= */}

          <Route
            path="/dashboard"
            element={
              <ProtectedLayout>
                <Dashboard />
              </ProtectedLayout>
            }
          />


          {/* =================================================
              ANALYZE RESUME
              ================================================= */}

          <Route
            path="/"
            element={
              <ProtectedLayout>
                <Analyze />
              </ProtectedLayout>
            }
          />


          {/* =================================================
              HISTORY
              ================================================= */}

          <Route
            path="/history"
            element={
              <ProtectedLayout>
                <History />
              </ProtectedLayout>
            }
          />


          {/* =================================================
              HISTORY DETAILS
              ================================================= */}

          <Route
            path="/history/:id"
            element={
              <ProtectedLayout>
                <HistoryDetails />
              </ProtectedLayout>
            }
          />


          {/* =================================================
              SAVED JOBS
              ================================================= */}

          <Route
            path="/saved-jobs"
            element={
              <ProtectedLayout>
                <SavedJobs />
              </ProtectedLayout>
            }
          />


          {/* =================================================
              PROFILE
              ================================================= */}

          <Route
            path="/profile"
            element={
              <ProtectedRoute>
                <Profile />
              </ProtectedRoute>
            }
          />


          {/* =================================================
              SETTINGS
              ================================================= */}

          <Route
            path="/settings"
            element={
              <ProtectedLayout>
                <Settings />
              </ProtectedLayout>
            }
          />


          {/* =================================================
              UNKNOWN URL
              ================================================= */}

          <Route
            path="*"
            element={
              <Navigate
                to="/dashboard"
                replace
              />
            }
          />


        </Routes>

      </PageTransition>

    </BrowserRouter>
  );
}


export default App;