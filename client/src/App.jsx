import React, { useContext } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthContext } from './context/AuthContext';

// Pages
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import ForgotPasswordPage from './pages/ForgotPasswordPage';
import EventsPage from './pages/EventsPage';
import EventDetailPage from './pages/EventDetailPage';
import MyBookingsPage from './pages/MyBookingsPage';
import AdminPanel from './pages/AdminPanel';
import QRScannerPage from './pages/QRScannerPage';

// Components
import Navbar from './components/Navbar';

// Protected Route Component
const ProtectedRoute = ({ children }) => {
  const { user, loading } = useContext(AuthContext);
  if (loading) return <div>Loading...</div>;
  if (!user) return <Navigate to="/login" replace />;
  return children;
};

// Admin Route Component
const AdminRoute = ({ children }) => {
  const { user, loading } = useContext(AuthContext);
  if (loading) return <div>Loading...</div>;
  if (!user || (user.role !== 'admin' && user.role !== 'faculty')) return <Navigate to="/" replace />;
  return children;
};

function App() {
  /* SETUP INSTRUCTIONS 
  # 1. Run the SQL CREATE TABLE statements in MySQL (handled automatically by setup_db.js)
  # 2. cd server → npm install → create .env → npm run dev
  # 3. cd client → npm install → npm start
  # Default admin: email = admin@college.com, password = Admin@123 (seeded on first run)
  */
  return (
    <Router>
      <Navbar />
      <div className="container" style={{ padding: '24px', maxWidth: '1200px', margin: '0 auto' }}>
        <Routes>
          <Route path="/" element={<EventsPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
          <Route path="/events/:id" element={<EventDetailPage />} />
          <Route path="/my-bookings" element={
            <ProtectedRoute>
              <MyBookingsPage />
            </ProtectedRoute>
          } />
          <Route path="/admin" element={
            <AdminRoute>
              <AdminPanel />
            </AdminRoute>
          } />
          <Route path="/admin/scanner" element={
            <AdminRoute>
              <QRScannerPage />
            </AdminRoute>
          } />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
