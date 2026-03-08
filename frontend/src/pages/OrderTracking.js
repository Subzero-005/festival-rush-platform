import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import { orderAPI } from '../services/api';

const STATUS_ICONS = {
  placed: '📦',
  packed: '📫',
  shipped: '🚚',
  delivered: '✅',
  cancelled: '❌',
};

const OrderTracking = () => {
  const { id } = useParams();
  const [tracking, setTracking] = useState(null);
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchTracking = async () => {
      try {
        const [trackRes, orderRes] = await Promise.all([
          orderAPI.track(id),
          orderAPI.getById(id),
        ]);
        setTracking(trackRes.data);
        setOrder(orderRes.data);
      } catch (err) {
        toast.error('Order not found.');
      } finally {
        setLoading(false);
      }
    };
    fetchTracking();
  }, [id]);

  if (loading) return <div className="loading">Loading order tracking...</div>;
  if (!tracking) return null;

  return (
    <div style={styles.container}>
      <h1 className="page-title">📦 Order Tracking</h1>

      <div style={styles.card}>
        <div style={styles.orderHeader}>
          <div>
            <h3 style={styles.orderId}>Order #{id.substring(0, 8).toUpperCase()}</h3>
            <p style={styles.orderDate}>
              Placed on {order && new Date(order.createdAt).toLocaleDateString()}
            </p>
          </div>
          <div style={styles.statusBadge}>
            {STATUS_ICONS[tracking.status]} {tracking.status.toUpperCase()}
          </div>
        </div>

        {/* Progress Steps */}
        <div style={styles.steps}>
          {tracking.progress.steps.map((step, index) => (
            <div key={step.step} style={styles.stepItem}>
              <div style={styles.stepLine}>
                <div style={{
                  ...styles.stepCircle,
                  ...(step.completed ? styles.stepCompleted : {}),
                  ...(tracking.status === step.step ? styles.stepCurrent : {}),
                }}>
                  {step.completed ? '✓' : index + 1}
                </div>
                {index < tracking.progress.steps.length - 1 && (
                  <div style={{
                    ...styles.connector,
                    ...(step.completed ? styles.connectorCompleted : {}),
                  }} />
                )}
              </div>
              <div style={styles.stepInfo}>
                <strong style={{ color: step.completed ? '#27ae60' : '#999' }}>
                  {STATUS_ICONS[step.step]} {step.step.charAt(0).toUpperCase() + step.step.slice(1)}
                </strong>
              </div>
            </div>
          ))}
        </div>

        {/* Order Items */}
        {order && order.OrderItems && (
          <div style={styles.itemsSection}>
            <h4 style={styles.itemsTitle}>Order Items</h4>
            {order.OrderItems.map((item) => (
              <div key={item.id} style={styles.item}>
                <span>{item.productName}</span>
                <span style={{ color: '#888' }}>× {item.quantity}</span>
                <span style={{ color: '#e44d26', fontWeight: '600' }}>
                  ${(parseFloat(item.price) * item.quantity).toFixed(2)}
                </span>
              </div>
            ))}
            <div style={styles.total}>
              <strong>Total: ${parseFloat(order.totalAmount).toFixed(2)}</strong>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

const styles = {
  container: {},
  card: {
    backgroundColor: '#fff',
    borderRadius: '12px',
    padding: '32px',
    boxShadow: '0 2px 16px rgba(0,0,0,0.08)',
  },
  orderHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: '32px',
    flexWrap: 'wrap',
    gap: '16px',
  },
  orderId: { fontSize: '1.2rem', fontWeight: '700', color: '#2c3e50' },
  orderDate: { color: '#888', marginTop: '4px' },
  statusBadge: {
    backgroundColor: '#e8f5e9',
    color: '#27ae60',
    padding: '8px 16px',
    borderRadius: '20px',
    fontWeight: '700',
  },
  steps: {
    display: 'flex',
    gap: '0',
    marginBottom: '32px',
    overflowX: 'auto',
    paddingBottom: '8px',
  },
  stepItem: { flex: 1, textAlign: 'center', minWidth: '80px' },
  stepLine: { display: 'flex', alignItems: 'center', marginBottom: '8px' },
  stepCircle: {
    width: '36px',
    height: '36px',
    borderRadius: '50%',
    backgroundColor: '#ddd',
    color: '#fff',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontWeight: '700',
    fontSize: '0.9rem',
    flex: 'none',
  },
  stepCompleted: { backgroundColor: '#27ae60' },
  stepCurrent: { backgroundColor: '#e44d26', boxShadow: '0 0 0 4px #ffddd5' },
  connector: { flex: 1, height: '3px', backgroundColor: '#ddd' },
  connectorCompleted: { backgroundColor: '#27ae60' },
  stepInfo: { fontSize: '0.8rem' },
  itemsSection: {
    borderTop: '2px solid #f5f5f5',
    paddingTop: '20px',
  },
  itemsTitle: { fontWeight: '700', marginBottom: '12px', color: '#2c3e50' },
  item: {
    display: 'flex',
    justifyContent: 'space-between',
    padding: '8px 0',
    borderBottom: '1px solid #f5f5f5',
    gap: '16px',
  },
  total: {
    textAlign: 'right',
    marginTop: '12px',
    fontSize: '1.1rem',
    color: '#e44d26',
  },
};

export default OrderTracking;
