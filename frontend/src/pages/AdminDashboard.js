import React, { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import { adminAPI } from '../services/api';

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [recentOrders, setRecentOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('dashboard');

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const res = await adminAPI.getDashboard();
        setStats(res.data.stats);
        setRecentOrders(res.data.recentOrders);
      } catch (err) {
        toast.error('Failed to load dashboard.');
      } finally {
        setLoading(false);
      }
    };
    fetchDashboard();
  }, []);

  if (loading) return <div className="loading">Loading admin dashboard...</div>;

  const StatCard = ({ title, value, icon, color }) => (
    <div style={{ ...styles.statCard, borderTop: `4px solid ${color}` }}>
      <span style={styles.statIcon}>{icon}</span>
      <div>
        <p style={styles.statValue}>{value}</p>
        <p style={styles.statTitle}>{title}</p>
      </div>
    </div>
  );

  return (
    <div>
      <h1 className="page-title">🏠 Admin Dashboard</h1>

      {/* Tabs */}
      <div style={styles.tabs}>
        {['dashboard', 'orders'].map((tab) => (
          <button
            key={tab}
            style={{ ...styles.tab, ...(activeTab === tab ? styles.activeTab : {}) }}
            onClick={() => setActiveTab(tab)}
          >
            {tab.charAt(0).toUpperCase() + tab.slice(1)}
          </button>
        ))}
      </div>

      {activeTab === 'dashboard' && (
        <>
          {/* Stats Cards */}
          {stats && (
            <div style={styles.statsGrid}>
              <StatCard title="Total Users" value={stats.totalUsers} icon="👥" color="#3498db" />
              <StatCard title="Total Orders" value={stats.totalOrders} icon="📦" color="#e44d26" />
              <StatCard title="Total Products" value={stats.totalProducts} icon="🛍️" color="#9b59b6" />
              <StatCard title="Total Revenue" value={`$${stats.totalRevenue}`} icon="💰" color="#27ae60" />
            </div>
          )}

          {/* Recent Orders */}
          <div style={styles.card}>
            <h3 style={styles.cardTitle}>Recent Orders</h3>
            {recentOrders.length === 0 ? (
              <p style={{ color: '#888', textAlign: 'center', padding: '20px' }}>No orders yet.</p>
            ) : (
              <table style={styles.table}>
                <thead>
                  <tr style={styles.tableHeader}>
                    <th>Order ID</th>
                    <th>Amount</th>
                    <th>Status</th>
                    <th>Payment</th>
                    <th>Date</th>
                  </tr>
                </thead>
                <tbody>
                  {recentOrders.map((order) => (
                    <tr key={order.id} style={styles.tableRow}>
                      <td style={styles.cell}>#{order.id.substring(0, 8).toUpperCase()}</td>
                      <td style={styles.cell}>${parseFloat(order.totalAmount).toFixed(2)}</td>
                      <td style={styles.cell}>
                        <span style={{
                          ...styles.badge,
                          backgroundColor: order.status === 'delivered' ? '#e8f5e9' : '#fff3e0',
                          color: order.status === 'delivered' ? '#27ae60' : '#f57c00',
                        }}>
                          {order.status}
                        </span>
                      </td>
                      <td style={styles.cell}>{order.paymentStatus}</td>
                      <td style={styles.cell}>{new Date(order.createdAt).toLocaleDateString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </>
      )}

      {activeTab === 'orders' && (
        <AdminOrders />
      )}
    </div>
  );
};

const AdminOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminAPI.getOrders().then((res) => {
      setOrders(res.data.orders);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  if (loading) return <div className="loading">Loading orders...</div>;

  return (
    <div style={styles.card}>
      <h3 style={styles.cardTitle}>All Orders ({orders.length})</h3>
      {orders.length === 0 ? (
        <p style={{ color: '#888', textAlign: 'center', padding: '20px' }}>No orders found.</p>
      ) : (
        <table style={styles.table}>
          <thead>
            <tr style={styles.tableHeader}>
              <th>Order ID</th>
              <th>User</th>
              <th>Amount</th>
              <th>Status</th>
              <th>Date</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((order) => (
              <tr key={order.id} style={styles.tableRow}>
                <td style={styles.cell}>#{order.id.substring(0, 8).toUpperCase()}</td>
                <td style={styles.cell}>{order.userId.substring(0, 8)}</td>
                <td style={styles.cell}>${parseFloat(order.totalAmount).toFixed(2)}</td>
                <td style={styles.cell}>
                  <span style={styles.badge}>{order.status}</span>
                </td>
                <td style={styles.cell}>{new Date(order.createdAt).toLocaleDateString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
};

const styles = {
  tabs: { display: 'flex', gap: '4px', marginBottom: '24px', borderBottom: '2px solid #eee' },
  tab: {
    padding: '10px 20px',
    border: 'none',
    background: 'none',
    cursor: 'pointer',
    fontSize: '0.95rem',
    fontWeight: '500',
    color: '#888',
    borderBottom: '2px solid transparent',
    marginBottom: '-2px',
  },
  activeTab: { color: '#e44d26', borderBottom: '2px solid #e44d26', fontWeight: '700' },
  statsGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px', marginBottom: '28px' },
  statCard: {
    backgroundColor: '#fff',
    borderRadius: '12px',
    padding: '20px',
    display: 'flex',
    alignItems: 'center',
    gap: '16px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
  },
  statIcon: { fontSize: '2.5rem' },
  statValue: { fontSize: '1.8rem', fontWeight: '700', color: '#2c3e50' },
  statTitle: { color: '#888', fontSize: '0.9rem' },
  card: { backgroundColor: '#fff', borderRadius: '12px', padding: '24px', boxShadow: '0 2px 8px rgba(0,0,0,0.08)', marginBottom: '24px' },
  cardTitle: { fontSize: '1.2rem', fontWeight: '700', color: '#2c3e50', marginBottom: '16px' },
  table: { width: '100%', borderCollapse: 'collapse' },
  tableHeader: { backgroundColor: '#f5f5f5' },
  tableRow: { borderBottom: '1px solid #eee' },
  cell: { padding: '12px', fontSize: '0.9rem', color: '#555' },
  badge: {
    backgroundColor: '#e8f5e9',
    color: '#27ae60',
    padding: '4px 10px',
    borderRadius: '12px',
    fontSize: '0.8rem',
    fontWeight: '600',
  },
};

export default AdminDashboard;
