import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { cartAPI } from '../services/api';
import CartItem from '../components/CartItem';

const Cart = () => {
  const [cart, setCart] = useState({ items: [], total: 0 });
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const fetchCart = async () => {
    try {
      const res = await cartAPI.get();
      setCart(res.data);
    } catch (err) {
      toast.error('Failed to load cart.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchCart(); }, []);

  const handleUpdateQuantity = async (itemId, quantity) => {
    try {
      await cartAPI.update(itemId, { quantity });
      await fetchCart();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update cart.');
    }
  };

  const handleRemove = async (itemId) => {
    try {
      await cartAPI.remove(itemId);
      await fetchCart();
      toast.success('Item removed.');
    } catch (err) {
      toast.error('Failed to remove item.');
    }
  };

  const handleClear = async () => {
    if (!window.confirm('Clear all items from cart?')) return;
    try {
      await cartAPI.clear();
      setCart({ items: [], total: 0 });
      toast.success('Cart cleared.');
    } catch (err) {
      toast.error('Failed to clear cart.');
    }
  };

  if (loading) return <div className="loading">Loading cart...</div>;

  return (
    <div>
      <h1 className="page-title">🛒 Shopping Cart</h1>

      {cart.items.length === 0 ? (
        <div style={styles.empty}>
          <p style={styles.emptyIcon}>🛒</p>
          <h3>Your cart is empty</h3>
          <p>Discover amazing festival deals!</p>
          <Link to="/products" className="btn btn-primary" style={styles.shopBtn}>
            Start Shopping
          </Link>
        </div>
      ) : (
        <div style={styles.layout}>
          {/* Cart Items */}
          <div style={styles.itemsCard}>
            <div style={styles.itemsHeader}>
              <span>{cart.items.length} item(s)</span>
              <button style={styles.clearBtn} onClick={handleClear}>Clear Cart</button>
            </div>
            {cart.items.map((item) => (
              <CartItem
                key={item.id}
                item={item}
                onUpdateQuantity={handleUpdateQuantity}
                onRemove={handleRemove}
              />
            ))}
          </div>

          {/* Order Summary */}
          <div style={styles.summary}>
            <h3 style={styles.summaryTitle}>Order Summary</h3>
            <div style={styles.summaryRow}>
              <span>Subtotal ({cart.items.length} items)</span>
              <span>${cart.total}</span>
            </div>
            <div style={styles.summaryRow}>
              <span>Shipping</span>
              <span style={{ color: '#27ae60' }}>FREE</span>
            </div>
            <div style={styles.divider} />
            <div style={{ ...styles.summaryRow, ...styles.totalRow }}>
              <span>Total</span>
              <span>${cart.total}</span>
            </div>
            <button
              className="btn btn-primary"
              style={styles.checkoutBtn}
              onClick={() => navigate('/checkout')}
            >
              Proceed to Checkout →
            </button>
            <Link to="/products" style={styles.continueLink}>Continue Shopping</Link>
          </div>
        </div>
      )}
    </div>
  );
};

const styles = {
  layout: { display: 'grid', gridTemplateColumns: '1fr 360px', gap: '24px', alignItems: 'start' },
  itemsCard: { backgroundColor: '#fff', borderRadius: '12px', boxShadow: '0 2px 8px rgba(0,0,0,0.08)' },
  itemsHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '16px',
    borderBottom: '1px solid #eee',
    fontWeight: '600',
  },
  clearBtn: { background: 'none', border: 'none', color: '#e44d26', cursor: 'pointer', fontSize: '0.9rem' },
  summary: {
    backgroundColor: '#fff',
    borderRadius: '12px',
    padding: '24px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
  },
  summaryTitle: { fontSize: '1.2rem', fontWeight: '700', marginBottom: '16px', color: '#2c3e50' },
  summaryRow: { display: 'flex', justifyContent: 'space-between', marginBottom: '12px', color: '#555' },
  divider: { borderTop: '2px solid #eee', margin: '16px 0' },
  totalRow: { fontWeight: '700', fontSize: '1.2rem', color: '#2c3e50' },
  checkoutBtn: { width: '100%', padding: '14px', fontSize: '1rem', marginTop: '16px' },
  continueLink: { display: 'block', textAlign: 'center', marginTop: '12px', color: '#e44d26', fontSize: '0.9rem' },
  empty: { textAlign: 'center', padding: '80px 20px', backgroundColor: '#fff', borderRadius: '12px' },
  emptyIcon: { fontSize: '4rem', marginBottom: '16px' },
  shopBtn: { display: 'inline-block', marginTop: '20px', padding: '12px 32px' },
};

export default Cart;
