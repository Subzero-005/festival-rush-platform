import React from 'react';
import { Link } from 'react-router-dom';

const Footer = () => {
  return (
    <footer style={styles.footer}>
      <div style={styles.container}>
        <div style={styles.section}>
          <h3 style={styles.brand}>🛍️ Festival Rush</h3>
          <p style={styles.tagline}>Your one-stop shop for festival season deals.</p>
        </div>
        <div style={styles.section}>
          <h4 style={styles.heading}>Quick Links</h4>
          <ul style={styles.list}>
            <li><Link to="/" style={styles.link}>Home</Link></li>
            <li><Link to="/products" style={styles.link}>Products</Link></li>
            <li><Link to="/cart" style={styles.link}>Cart</Link></li>
          </ul>
        </div>
        <div style={styles.section}>
          <h4 style={styles.heading}>Categories</h4>
          <ul style={styles.list}>
            <li><Link to="/products?category=Electronics" style={styles.link}>Electronics</Link></li>
            <li><Link to="/products?category=Clothing" style={styles.link}>Clothing</Link></li>
            <li><Link to="/products?category=Home & Kitchen" style={styles.link}>Home & Kitchen</Link></li>
          </ul>
        </div>
        <div style={styles.section}>
          <h4 style={styles.heading}>Support</h4>
          <ul style={styles.list}>
            <li style={styles.info}>📧 support@festivalrush.com</li>
            <li style={styles.info}>📞 1-800-FESTIVAL</li>
          </ul>
        </div>
      </div>
      <div style={styles.bottom}>
        <p>© 2024 Festival Rush. Built for scale with ❤️ | Node.js + React + Docker + K8s</p>
      </div>
    </footer>
  );
};

const styles = {
  footer: {
    backgroundColor: '#2c3e50',
    color: '#ccc',
    marginTop: 'auto',
  },
  container: {
    maxWidth: '1200px',
    margin: '0 auto',
    padding: '40px 20px 20px',
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
    gap: '24px',
  },
  section: {},
  brand: {
    color: '#e44d26',
    fontSize: '1.3rem',
    marginBottom: '8px',
  },
  tagline: {
    fontSize: '0.9rem',
    color: '#aaa',
  },
  heading: {
    color: '#fff',
    marginBottom: '12px',
    fontSize: '1rem',
  },
  list: {
    listStyle: 'none',
    display: 'flex',
    flexDirection: 'column',
    gap: '6px',
  },
  link: {
    color: '#aaa',
    textDecoration: 'none',
    fontSize: '0.9rem',
    transition: 'color 0.2s',
  },
  info: {
    fontSize: '0.9rem',
    color: '#aaa',
  },
  bottom: {
    textAlign: 'center',
    padding: '16px',
    borderTop: '1px solid #3d5166',
    fontSize: '0.85rem',
    color: '#888',
  },
};

export default Footer;
