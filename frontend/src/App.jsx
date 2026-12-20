import { useEffect, useState } from 'react';
import { Navigate, Route, Routes, useNavigate } from 'react-router-dom';
import AdminLayout from './components/AdminLayout.jsx';
import AuthLayout from './components/AuthLayout.jsx';
import MainLayout from './components/MainLayout.jsx';
import Home from './pages/Home.jsx';
import Login from './pages/Login.jsx';
import PlaceholderPage from './pages/PlaceholderPage.jsx';
import Register from './pages/Register.jsx';
import VerifyAccount from './pages/VerifyAccount.jsx';
import EventDetail from './pages/EventDetail.jsx';
import Checkout from './pages/Checkout.jsx';
import VerifyBooking from './pages/VerifyBooking.jsx';
import MyBookings from './pages/MyBookings.jsx';
import AdminDashboard from './pages/AdminDashboard.jsx';
import AdminBookings from './pages/AdminBookings.jsx';
import AdminEvents from './pages/AdminEvents.jsx';
import AdminEventForm from './pages/AdminEventForm.jsx';
import { Toast } from './components/Feedback.jsx';
import { notify } from './utils/axios.js';

const USER_STORAGE_KEY = 'eventiq-user';

function getStoredUser() {
  try {
    const savedUser = JSON.parse(localStorage.getItem(USER_STORAGE_KEY) || 'null');
    if (!savedUser || !savedUser.id || !savedUser.username || !savedUser.email) return null;
    if (savedUser.role !== 'user' && savedUser.role !== 'admin') return null;
    return {
      id: savedUser.id,
      username: savedUser.username,
      email: savedUser.email,
      role: savedUser.role,
    };
  } catch {
    return null;
  }
}

function RolePlaceholder({ role, user, children }) {
  if (!user || user.role !== role) {
    return <Navigate to="/403" replace />;
  }
  return children;
}

function App() {
  const [user, setUser] = useState(getStoredUser);
  const [signupCredentials, setSignupCredentials] = useState(null);
  const [verificationEmail, setVerificationEmail] = useState('');
  const [toast, setToast] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    let toastTimer;
    function handleToast(event) {
      setToast(event.detail);
      window.clearTimeout(toastTimer);
      toastTimer = window.setTimeout(() => setToast(null), 5000);
    }

    function handleUnauthorized() {
      setUser(null);
      setSignupCredentials(null);
      localStorage.removeItem(USER_STORAGE_KEY);
      navigate('/login', { replace: true });
    }

    window.addEventListener('eventiq:toast', handleToast);
    window.addEventListener('eventiq:unauthorized', handleUnauthorized);
    return () => {
      window.removeEventListener('eventiq:toast', handleToast);
      window.removeEventListener('eventiq:unauthorized', handleUnauthorized);
      window.clearTimeout(toastTimer);
    };
  }, [navigate]);

  function saveUser(apiUser) {
    const safeUser = {
      id: apiUser.id || apiUser._id,
      username: apiUser.username,
      email: apiUser.email,
      role: apiUser.role,
    };
    setUser(safeUser);
    localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(safeUser));
    return safeUser;
  }

  function logout() {
    setUser(null);
    setSignupCredentials(null);
    localStorage.removeItem(USER_STORAGE_KEY);
    notify('Logged out');
    navigate('/login');
  }

  function startVerification(credentials) {
    setSignupCredentials(credentials);
    setVerificationEmail(credentials.email);
    navigate('/verify-account');
  }

  return (
    <>
    <Routes>
      <Route element={<AuthLayout />}>
        <Route path="/signup" element={<Register onSignup={startVerification} />} />
        <Route
          path="/verify-account"
          element={(
            <VerifyAccount
              email={verificationEmail || signupCredentials?.email || ''}
              credentials={signupCredentials}
              onVerified={saveUser}
              onClearCredentials={() => setSignupCredentials(null)}
            />
          )}
        />
        <Route
          path="/login"
          element={<Login onLoginSuccess={saveUser} onUnverified={startVerification} />}
        />
      </Route>
      <Route element={<MainLayout user={user} onLogout={logout} />}>
        <Route path="/" element={<Home />} />
        <Route path="/events/:id" element={<EventDetail user={user} />} />
        <Route
          path="/checkout/:id"
          element={<RolePlaceholder role="user" user={user}><Checkout /></RolePlaceholder>}
        />
        <Route
          path="/verify-booking"
          element={<RolePlaceholder role="user" user={user}><VerifyBooking /></RolePlaceholder>}
        />
        <Route
          path="/my-bookings"
          element={<RolePlaceholder role="user" user={user}><MyBookings /></RolePlaceholder>}
        />
        <Route path="/403" element={<PlaceholderPage title="Access restricted" message="You do not have permission to view this page." />} />
        <Route path="*" element={<PlaceholderPage title="Page not found" message="The page you are looking for could not be found." />} />
      </Route>

      <Route
        element={(
          <RolePlaceholder role="admin" user={user}>
            <AdminLayout user={user} onLogout={logout} />
          </RolePlaceholder>
        )}
      >
        <Route path="/admin" element={<AdminDashboard />} />
        <Route path="/admin/bookings" element={<AdminBookings />} />
        <Route path="/admin/events" element={<AdminEvents />} />
        <Route path="/admin/events/new" element={<AdminEventForm />} />
        <Route path="/admin/events/:id/edit" element={<AdminEventForm />} />
      </Route>
    </Routes>
    <Toast message={toast?.message} type={toast?.type} onClose={() => setToast(null)} />
    </>
  );
}

export default App;
