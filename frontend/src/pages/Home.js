import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { productAPI } from '../services/api';
import ProductCard from '../components/ProductCard';

const Home = () => {
  const [featured, setFeatured] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchFeatured = async () => {
      try {
        const res = await productAPI.getFeatured();
        setFeatured(res.data);
      } catch (err) {
        console.error('Failed to fetch featured products:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchFeatured();
  }, []);

  return (
    <div>
      {/* Hero Section */}
      <div style={styles.hero}>
        <div style={styles.heroContent}>
          <h1 style={styles.heroTitle}>🎉 Festival Rush Sale</h1>
          <p style={styles.heroSubtitle}>
            Unbeatable deals on Electronics, Fashion, and more. Built to handle millions of shoppers!
          </p>
          <Link to="/products" style={styles.heroBtn}>
            Shop Now →
          </Link>
        </div>
      </div>

      {/* Categories */}
      <section style={styles.section}>
        <h2 style={styles.sectionTitle}>Browse Categories</h2>
        <div style={styles.categories}>
          {['Electronics', 'Clothing', 'Footwear', 'Home & Kitchen', 'Books', 'Sports'].map((cat) => (
            <Link key={cat} to={`/products?category=${cat}`} style={styles.categoryCard}>
              <span style={styles.categoryIcon}>
                {cat === 'Electronics' ? '📱' :
                 cat === 'Clothing' ? '👕' :
                 cat === 'Footwear' ? '👟' :
                 cat === 'Home & Kitchen' ? '🏠' :
                 cat === 'Books' ? '📚' : '⚽'}
              </span>
              <span>{cat}</span>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured Products */}
      <section style={styles.section}>
        <h2 style={styles.sectionTitle}>Featured Products</h2>
        {loading ? (
          <div className="loading">Loading products...</div>
        ) : featured.length > 0 ? (
          <div className="products-grid">
            {featured.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        ) : (
          <div style={styles.empty}>
            <p>No featured products yet. <Link to="/products">Browse all products →</Link></p>
          </div>
        )}
      </section>

      {/* Features Banner */}
      <section style={styles.features}>
        {[
          { icon: '🚚', title: 'Fast Delivery', desc: 'Same day delivery in select cities' },
          { icon: '🔒', title: 'Secure Payment', desc: 'Stripe-powered secure checkout' },
          { icon: '↩️', title: 'Easy Returns', desc: '30-day hassle-free returns' },
          { icon: '🎧', title: '24/7 Support', desc: 'Round the clock customer care' },
        ].map((f) => (
          <div key={f.title} style={styles.featureCard}>
            <span style={styles.featureIcon}>{f.icon}</span>
            <strong>{f.title}</strong>
            <p style={styles.featureDesc}>{f.desc}</p>
          </div>
        ))}
      </section>
    </div>
  );
};

const styles = {
  hero: {
    background: 'linear-gradient(135deg, #2c3e50 0%, #e44d26 100%)',
    borderRadius: '12px',
    padding: '60px 40px',
    marginBottom: '40px',
    textAlign: 'center',
  },
  heroContent: {},
  heroTitle: { fontSize: '2.5rem', color: '#fff', marginBottom: '12px', fontWeight: '800' },
  heroSubtitle: { fontSize: '1.1rem', color: '#f0f0f0', marginBottom: '24px', maxWidth: '600px', margin: '0 auto 24px' },
  heroBtn: {
    display: 'inline-block',
    backgroundColor: '#fff',
    color: '#e44d26',
    padding: '14px 32px',
    borderRadius: '8px',
    fontWeight: '700',
    fontSize: '1rem',
    textDecoration: 'none',
  },
  section: { marginBottom: '48px' },
  sectionTitle: { fontSize: '1.5rem', fontWeight: '700', color: '#2c3e50', marginBottom: '20px' },
  categories: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))',
    gap: '16px',
  },
  categoryCard: {
    backgroundColor: '#fff',
    borderRadius: '8px',
    padding: '20px',
    textAlign: 'center',
    boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
    cursor: 'pointer',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '8px',
    color: '#2c3e50',
    fontWeight: '600',
    transition: 'transform 0.2s',
    textDecoration: 'none',
  },
  categoryIcon: { fontSize: '2rem' },
  empty: { padding: '40px', textAlign: 'center', backgroundColor: '#fff', borderRadius: '8px' },
  features: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
    gap: '20px',
    backgroundColor: '#fff',
    borderRadius: '12px',
    padding: '30px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
  },
  featureCard: { textAlign: 'center', padding: '16px' },
  featureIcon: { fontSize: '2rem', display: 'block', marginBottom: '8px' },
  featureDesc: { color: '#888', fontSize: '0.9rem', marginTop: '4px' },
};

export default Home;
