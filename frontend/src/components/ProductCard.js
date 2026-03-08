import React from 'react';
import { Link } from 'react-router-dom';

const ProductCard = ({ product }) => {
  const price = product.discountPrice || product.price;
  const hasDiscount = product.discountPrice && product.discountPrice < product.price;

  return (
    <div style={styles.card}>
      <Link to={`/products/${product._id}`}>
        <div style={styles.imageContainer}>
          {product.images && product.images.length > 0 ? (
            <img src={product.images[0].url} alt={product.name} style={styles.image} />
          ) : (
            <div style={styles.placeholder}>🛍️</div>
          )}
          {hasDiscount && (
            <span style={styles.discountBadge}>
              -{Math.round(((product.price - product.discountPrice) / product.price) * 100)}%
            </span>
          )}
          {product.stock === 0 && (
            <div style={styles.outOfStock}>Out of Stock</div>
          )}
        </div>
        <div style={styles.content}>
          <p style={styles.category}>{product.category}</p>
          <h3 style={styles.name}>{product.name}</h3>
          <div style={styles.rating}>
            {'⭐'.repeat(Math.round(product.ratings?.average || 0))}
            <span style={styles.ratingCount}>({product.ratings?.count || 0})</span>
          </div>
          <div style={styles.priceRow}>
            <span style={styles.price}>${price.toFixed(2)}</span>
            {hasDiscount && (
              <span style={styles.originalPrice}>${product.price.toFixed(2)}</span>
            )}
          </div>
        </div>
      </Link>
    </div>
  );
};

const styles = {
  card: {
    backgroundColor: '#fff',
    borderRadius: '8px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
    overflow: 'hidden',
    transition: 'transform 0.2s, box-shadow 0.2s',
    cursor: 'pointer',
  },
  imageContainer: {
    position: 'relative',
    height: '200px',
    backgroundColor: '#f5f5f5',
  },
  image: {
    width: '100%',
    height: '100%',
    objectFit: 'cover',
  },
  placeholder: {
    fontSize: '4rem',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    height: '100%',
  },
  discountBadge: {
    position: 'absolute',
    top: '10px',
    left: '10px',
    backgroundColor: '#e44d26',
    color: '#fff',
    padding: '3px 8px',
    borderRadius: '4px',
    fontSize: '0.75rem',
    fontWeight: '700',
  },
  outOfStock: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.5)',
    color: '#fff',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontWeight: '700',
    fontSize: '1rem',
  },
  content: {
    padding: '14px',
  },
  category: {
    fontSize: '0.75rem',
    color: '#888',
    textTransform: 'uppercase',
    marginBottom: '4px',
  },
  name: {
    fontSize: '1rem',
    fontWeight: '600',
    color: '#2c3e50',
    marginBottom: '6px',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
  },
  rating: {
    fontSize: '0.85rem',
    marginBottom: '8px',
  },
  ratingCount: {
    color: '#888',
    marginLeft: '4px',
  },
  priceRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
  },
  price: {
    fontSize: '1.1rem',
    fontWeight: '700',
    color: '#e44d26',
  },
  originalPrice: {
    fontSize: '0.9rem',
    color: '#999',
    textDecoration: 'line-through',
  },
};

export default ProductCard;
