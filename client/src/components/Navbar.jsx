import React, { useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import './Navbar.css';

const Navbar = () => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const getInitials = (name) => {
    if (!name) return 'U';
    return name.charAt(0).toUpperCase();
  };

  return (
    <nav className="navbar fade-in">
      <div className="navbar-container">
        <Link to="/" className="navbar-logo">🎟️ TicketHub</Link>
        <div className="navbar-menu">
          <Link to="/" className="nav-link">Events</Link>
          {user ? (
            <>
              <Link to="/my-bookings" className="nav-link">My Bookings</Link>
              {(user.role === 'admin' || user.role === 'faculty') && (
                <Link to="/admin" className="nav-link">Admin / Manage Events</Link>
              )}
              <div className="user-chip">
                <span className="avatar-initial">{getInitials(user.name)}</span>
                <span className="user-name">{user.name}</span>
              </div>
              <button className="btn-ghost" onClick={handleLogout}>Logout</button>
            </>
          ) : (
            <>
              <Link to="/login" className="nav-link">Login</Link>
              <Link to="/register" className="btn-primary" style={{ width: 'auto', padding: '8px 16px' }}>Register</Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
