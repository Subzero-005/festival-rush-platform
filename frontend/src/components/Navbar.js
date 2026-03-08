import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../App';

const Navbar = () => {
  const { user, logout, cartCount } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav style={styles.nav}>
      <div style={styles.container}>
        <Link to="/" style={styles.logo}>
          🛍️ Festival Rush
        </Link>

        {/* Desktop Links */}
        <div style={styles.links}>
          <Link to="/products" style={styles.link}>Products</Link>
          {user ? (
            <>
              <Link to="/cart" style={styles.link}>
                🛒 Cart {cartCount > 0 && <span style={styles.badge}>{cartCount}</span>}
              </Link>
              {user.role === 'admin' && (
                <Link to="/admin" style={styles.link}>Admin</Link>
              )}
              <span style={styles.userName}>Hi, {user.name}</span>
              <button onClick={handleLogout} style={styles.logoutBtn}>Logout</button>
            </>
          ) : (
            <>
              <Link to="/login" style={styles.link}>Login</Link>
              <Link to="/register" style={{ ...styles.link, ...styles.registerBtn }}>Register</Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
};

const styles = {
  nav: {
    backgroundColor: '#2c3e50',
    padding: '12px 0',
    position: 'sticky',
    top: 0,
    zIndex: 1000,
    boxShadow: '0 2px 8px rgba(0,0,0,0.3)',
  },
  container: {
    maxWidth: '1200px',
    margin: '0 auto',
    padding: '0 20px',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  logo: {
    color: '#e44d26',
    fontSize: '1.4rem',
    fontWeight: '800',
    textDecoration: 'none',
  },
  links: {
    display: 'flex',
    alignItems: 'center',
    gap: '20px',
  },
  link: {
    color: '#ffffff',
    textDecoration: 'none',
    fontSize: '0.95rem',
    fontWeight: '500',
    position: 'relative',
  },
  badge: {
    backgroundColor: '#e44d26',
    color: '#fff',
    borderRadius: '50%',
    padding: '1px 6px',
    fontSize: '0.7rem',
    marginLeft: '4px',
  },
  userName: {
    color: '#f39c12',
    fontWeight: '600',
    fontSize: '0.9rem',
  },
  logoutBtn: {
    backgroundColor: '#e44d26',
    color: '#fff',
    border: 'none',
    padding: '6px 14px',
    borderRadius: '6px',
    cursor: 'pointer',
    fontWeight: '600',
  },
  registerBtn: {
    backgroundColor: '#e44d26',
    color: '#fff',
    padding: '6px 14px',
    borderRadius: '6px',
  },
};

export default Navbar;
