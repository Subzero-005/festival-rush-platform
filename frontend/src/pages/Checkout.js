import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { cartAPI, orderAPI, paymentAPI } from '../services/api';

const STEPS = ['Cart Review', 'Shipping Address', 'Payment'];

const Checkout = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [cart, setCart] = useState({ items: [], total: 0 });
  const [loading, setLoading] = useState(true);
  const [placing, setPlacing] = useState(false);

  const [address, setAddress] = useState({
    fullName: '', phone: '', addressLine1: '', addressLine2: '',
    city: '', state: '', postalCode: '', country: 'US',
  });
  const [paymentMethod, setPaymentMethod] = useState('card');

  useEffect(() => {
    const fetchCart = async () => {
      try {
        const res = await cartAPI.get();
        setCart(res.data);
        if (res.data.items.length === 0) {
          toast.info('Your cart is empty.');
          navigate('/cart');
        }
      } catch {
        toast.error('Failed to load cart.');
      } finally {
        setLoading(false);
      }
    };
    fetchCart();
  }, [navigate]);

  const handleAddressChange = (e) =>
    setAddress({ ...address, [e.target.name]: e.target.value });

  const handlePlaceOrder = async () => {
    setPlacing(true);
    try {
      const res = await orderAPI.create({ shippingAddress: address, paymentMethod });
      toast.success(`Order placed! ID: ${res.data.orderId} 🎉`);
      navigate(`/orders/${res.data.orderId}/track`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to place order.');
    } finally {
      setPlacing(false);
    }
  };

  if (loading) return <div className="loading">Loading checkout...</div>;

  return (
    <div style={styles.container}>
      <h1 className="page-title">Checkout</h1>

      {/* Stepper */}
      <div style={styles.stepper}>
        {STEPS.map((s, i) => (
          <div key={s} style={styles.stepItem}>
            <div style={{ ...styles.stepCircle, ...(i <= step ? styles.stepActive : {}) }}>
              {i < step ? '✓' : i + 1}
            </div>
            <span style={{ ...styles.stepLabel, ...(i === step ? styles.stepLabelActive : {}) }}>{s}</span>
          </div>
        ))}
      </div>

      <div style={styles.layout}>
        <div style={styles.mainPanel}>
          {/* Step 0: Cart Review */}
          {step === 0 && (
            <div style={styles.card}>
              <h3 style={styles.cardTitle}>Review Your Cart</h3>
              {cart.items.map((item) => (
                <div key={item.id} style={styles.reviewItem}>
                  <span>{item.productName}</span>
                  <span>× {item.quantity}</span>
                  <span style={{ color: '#e44d26', fontWeight: '600' }}>
                    ${(parseFloat(item.productPrice) * item.quantity).toFixed(2)}
                  </span>
                </div>
              ))}
              <button className="btn btn-primary" style={styles.nextBtn} onClick={() => setStep(1)}>
                Continue to Shipping →
              </button>
            </div>
          )}

          {/* Step 1: Address */}
          {step === 1 && (
            <div style={styles.card}>
              <h3 style={styles.cardTitle}>Shipping Address</h3>
              <div style={styles.addressGrid}>
                {[
                  { name: 'fullName', label: 'Full Name', placeholder: 'John Doe' },
                  { name: 'phone', label: 'Phone', placeholder: '+1 234 567 8900' },
                  { name: 'addressLine1', label: 'Address Line 1', placeholder: '123 Main St' },
                  { name: 'addressLine2', label: 'Address Line 2 (Optional)', placeholder: 'Apt 4B' },
                  { name: 'city', label: 'City', placeholder: 'New York' },
                  { name: 'state', label: 'State', placeholder: 'NY' },
                  { name: 'postalCode', label: 'Postal Code', placeholder: '10001' },
                ].map((field) => (
                  <div key={field.name} className="form-group">
                    <label>{field.label}</label>
                    <input
                      name={field.name}
                      value={address[field.name]}
                      onChange={handleAddressChange}
                      placeholder={field.placeholder}
                    />
                  </div>
                ))}
              </div>
              <div style={{ display: 'flex', gap: '12px' }}>
                <button style={styles.backBtn} onClick={() => setStep(0)}>← Back</button>
                <button
                  className="btn btn-primary"
                  style={styles.nextBtn}
                  onClick={() => {
                    if (!address.fullName || !address.addressLine1 || !address.city) {
                      toast.error('Please fill in required address fields.');
                      return;
                    }
                    setStep(2);
                  }}
                >
                  Continue to Payment →
                </button>
              </div>
            </div>
          )}

          {/* Step 2: Payment */}
          {step === 2 && (
            <div style={styles.card}>
              <h3 style={styles.cardTitle}>Payment Method</h3>
              {['card', 'cod'].map((method) => (
                <label key={method} style={styles.paymentOption}>
                  <input
                    type="radio"
                    name="payment"
                    value={method}
                    checked={paymentMethod === method}
                    onChange={() => setPaymentMethod(method)}
                  />
                  <span>
                    {method === 'card' ? '💳 Credit / Debit Card (Stripe)' : '💵 Cash on Delivery'}
                  </span>
                </label>
              ))}
              <div style={{ display: 'flex', gap: '12px', marginTop: '20px' }}>
                <button style={styles.backBtn} onClick={() => setStep(1)}>← Back</button>
                <button
                  className="btn btn-primary"
                  style={styles.nextBtn}
                  onClick={handlePlaceOrder}
                  disabled={placing}
                >
                  {placing ? 'Placing Order...' : '🎉 Place Order'}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Order Summary Sidebar */}
        <div style={styles.summary}>
          <h4 style={styles.summaryTitle}>Order Summary</h4>
          {cart.items.map((item) => (
            <div key={item.id} style={styles.summaryItem}>
              <span style={{ flex: 1, fontSize: '0.9rem' }}>{item.productName}</span>
              <span style={{ color: '#888', fontSize: '0.85rem' }}>×{item.quantity}</span>
            </div>
          ))}
          <div style={styles.summaryDivider} />
          <div style={styles.summaryTotal}>
            <strong>Total: ${cart.total}</strong>
          </div>
        </div>
      </div>
    </div>
  );
};

const styles = {
  container: {},
  stepper: { display: 'flex', gap: '8px', marginBottom: '28px', alignItems: 'center' },
  stepItem: { display: 'flex', alignItems: 'center', gap: '8px', flex: 1 },
  stepCircle: {
    width: '32px', height: '32px', borderRadius: '50%',
    backgroundColor: '#ddd', display: 'flex', alignItems: 'center',
    justifyContent: 'center', fontWeight: '700', fontSize: '0.9rem', color: '#fff',
  },
  stepActive: { backgroundColor: '#e44d26' },
  stepLabel: { fontSize: '0.85rem', color: '#888' },
  stepLabelActive: { color: '#2c3e50', fontWeight: '600' },
  layout: { display: 'grid', gridTemplateColumns: '1fr 300px', gap: '24px', alignItems: 'start' },
  mainPanel: {},
  card: {
    backgroundColor: '#fff',
    borderRadius: '12px',
    padding: '28px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
  },
  cardTitle: { fontSize: '1.2rem', fontWeight: '700', color: '#2c3e50', marginBottom: '20px' },
  reviewItem: {
    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
    padding: '12px 0', borderBottom: '1px solid #eee',
  },
  addressGrid: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '8px 16px',
    marginBottom: '20px',
  },
  nextBtn: { flex: 1, padding: '12px', fontSize: '1rem' },
  backBtn: {
    padding: '12px 20px',
    backgroundColor: '#f5f5f5',
    border: '1px solid #ddd',
    borderRadius: '8px',
    cursor: 'pointer',
    fontWeight: '600',
  },
  paymentOption: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    padding: '16px',
    border: '2px solid #eee',
    borderRadius: '8px',
    cursor: 'pointer',
    marginBottom: '12px',
    fontSize: '1rem',
  },
  summary: {
    backgroundColor: '#fff',
    borderRadius: '12px',
    padding: '20px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
  },
  summaryTitle: { fontWeight: '700', marginBottom: '16px', color: '#2c3e50' },
  summaryItem: { display: 'flex', gap: '8px', marginBottom: '8px' },
  summaryDivider: { borderTop: '1px solid #eee', margin: '16px 0' },
  summaryTotal: { fontSize: '1.1rem', color: '#e44d26' },
};

export default Checkout;
