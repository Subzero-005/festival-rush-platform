import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { productAPI, cartAPI } from '../services/api';
import { useAuth } from '../App';

const ProductDetail = () => {
  const { id } = useParams();
  const { user, setCartCount } = useAuth();
  const navigate = useNavigate();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [adding, setAdding] = useState(false);

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const res = await productAPI.getById(id);
        setProduct(res.data);
      } catch (err) {
        toast.error('Product not found.');
        navigate('/products');
      } finally {
        setLoading(false);
      }
    };
    fetchProduct();
  }, [id, navigate]);

  const handleAddToCart = async () => {
    if (!user) {
      toast.info('Please login to add items to cart.');
      navigate('/login');
      return;
    }
    setAdding(true);
    try {
      await cartAPI.add({ productId: product._id, quantity });
      setCartCount((prev) => prev + quantity);
      toast.success('Added to cart! 🛒');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add to cart.');
    } finally {
      setAdding(false);
    }
  };

  if (loading) return <div className="loading">Loading product...</div>;
  if (!product) return null;

  const price = product.discountPrice || product.price;
  const hasDiscount = product.discountPrice && product.discountPrice < product.price;

  return (
    <div style={styles.container}>
      {/* Product Image */}
      <div style={styles.imageSection}>
        {product.images && product.images.length > 0 ? (
          <img src={product.images[0].url} alt={product.name} style={styles.image} />
        ) : (
          <div style={styles.placeholder}>🛍️</div>
        )}
      </div>

      {/* Product Info */}
      <div style={styles.infoSection}>
        <p style={styles.category}>{product.category}</p>
        <h1 style={styles.name}>{product.name}</h1>
        {product.brand && <p style={styles.brand}>Brand: <strong>{product.brand}</strong></p>}

        <div style={styles.rating}>
          {'⭐'.repeat(Math.round(product.ratings?.average || 0))}
          <span style={styles.ratingText}>
            {product.ratings?.average?.toFixed(1) || '0.0'} ({product.ratings?.count || 0} reviews)
          </span>
        </div>

        <div style={styles.priceRow}>
          <span style={styles.price}>${price.toFixed(2)}</span>
          {hasDiscount && (
            <>
              <span style={styles.originalPrice}>${product.price.toFixed(2)}</span>
              <span style={styles.discount}>
                {Math.round(((product.price - product.discountPrice) / product.price) * 100)}% OFF
              </span>
            </>
          )}
        </div>

        <p style={styles.stock}>
          {product.stock > 0 ? (
            <span style={{ color: '#27ae60' }}>✅ In Stock ({product.stock} available)</span>
          ) : (
            <span style={{ color: '#e74c3c' }}>❌ Out of Stock</span>
          )}
        </p>

        <p style={styles.description}>{product.description}</p>

        {product.stock > 0 && (
          <div style={styles.addToCart}>
            <div style={styles.qtySelector}>
              <button style={styles.qtyBtn} onClick={() => setQuantity(Math.max(1, quantity - 1))}>−</button>
              <span style={styles.qtyVal}>{quantity}</span>
              <button style={styles.qtyBtn} onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}>+</button>
            </div>
            <button
              className="btn btn-primary"
              style={styles.cartBtn}
              onClick={handleAddToCart}
              disabled={adding}
            >
              {adding ? 'Adding...' : '🛒 Add to Cart'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

const styles = {
  container: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '40px',
    backgroundColor: '#fff',
    borderRadius: '12px',
    padding: '32px',
    boxShadow: '0 2px 16px rgba(0,0,0,0.1)',
  },
  imageSection: {
    borderRadius: '8px',
    overflow: 'hidden',
    backgroundColor: '#f5f5f5',
    minHeight: '400px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  image: { width: '100%', height: '100%', objectFit: 'contain', maxHeight: '500px' },
  placeholder: { fontSize: '6rem' },
  infoSection: { display: 'flex', flexDirection: 'column', gap: '12px' },
  category: { color: '#888', textTransform: 'uppercase', fontSize: '0.85rem' },
  name: { fontSize: '1.8rem', fontWeight: '700', color: '#2c3e50' },
  brand: { color: '#666', fontSize: '0.95rem' },
  rating: { display: 'flex', alignItems: 'center', gap: '8px' },
  ratingText: { color: '#666', fontSize: '0.9rem' },
  priceRow: { display: 'flex', alignItems: 'center', gap: '12px' },
  price: { fontSize: '2rem', fontWeight: '800', color: '#e44d26' },
  originalPrice: { fontSize: '1.2rem', color: '#999', textDecoration: 'line-through' },
  discount: {
    backgroundColor: '#e44d26',
    color: '#fff',
    padding: '2px 8px',
    borderRadius: '4px',
    fontSize: '0.85rem',
    fontWeight: '700',
  },
  stock: { fontSize: '0.95rem' },
  description: { color: '#555', lineHeight: '1.7', fontSize: '0.95rem' },
  addToCart: { display: 'flex', alignItems: 'center', gap: '16px', marginTop: '8px' },
  qtySelector: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    border: '2px solid #ddd',
    borderRadius: '8px',
    padding: '4px 8px',
  },
  qtyBtn: {
    background: 'none',
    border: 'none',
    fontSize: '1.3rem',
    cursor: 'pointer',
    color: '#e44d26',
    fontWeight: '700',
  },
  qtyVal: { fontWeight: '700', fontSize: '1.1rem', minWidth: '24px', textAlign: 'center' },
  cartBtn: { flex: 1, padding: '12px 24px', fontSize: '1rem' },
};

export default ProductDetail;
